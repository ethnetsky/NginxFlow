const https = require('https');
const os = require('os');
const db = require('../config/db');
const SecurityHelper = require('../helpers/securityHelper');

class TelegramService {
    static tableInitialized = false;
    static cachedConfig = null;
    static lastCacheTime = 0;
    static CACHE_TTL_MS = 60 * 1000; // 1 minuto de caché en memoria (y fallback si cae la DB)
    static cooldownMap = new Map(); // Control anti-spam por tipo de alerta

    /**
     * Catálogo centralizado de tipos de alerta soportados.
     * Cualquier nueva alerta que se agregue en el futuro se registra aquí o en custom_events (JSONB).
     */
    static ALERT_TYPES = {
        site_load_error: {
            column: 'alert_site_load_error',
            default: true,
            emoji: '🚨',
            title: 'ERROR AL CARGAR EL SITIO'
        },
        db_connection: {
            column: 'alert_db_connection',
            default: true,
            emoji: '🗄️',
            title: 'ALERTA DE BASE DE DATOS'
        },
        site_created: {
            column: 'alert_site_created',
            default: true,
            emoji: '🌐',
            title: 'NUEVO SITIO DESPLEGADO'
        },
        login_failed: {
            column: 'alert_login_failed',
            default: false,
            emoji: '🔐',
            title: 'ALERTA DE SEGURIDAD (LOGIN)'
        },
        client_changes: {
            column: 'alert_client_changes',
            default: false,
            emoji: '🏢',
            title: 'CAMBIO EN GESTIÓN DE CLIENTES'
        },
        ssl_expiry: {
            column: 'alert_ssl_expiry',
            default: true,
            emoji: '🔒',
            title: 'ALERTA DE CERTIFICADO SSL'
        }
    };

    /**
     * Asegura que la tabla telegram_config exista en PostgreSQL / Supabase
     */
    static async ensureTable() {
        if (this.tableInitialized) return;
        try {
            const sql = `
                CREATE TABLE IF NOT EXISTS telegram_config (
                    id SERIAL PRIMARY KEY,
                    enabled BOOLEAN DEFAULT FALSE,
                    bot_token TEXT,
                    chat_id VARCHAR(100),
                    thread_id VARCHAR(100),
                    server_alias VARCHAR(150) DEFAULT 'interno.grupoamanus.local',
                    cooldown_seconds INTEGER DEFAULT 60,
                    alert_site_load_error BOOLEAN DEFAULT TRUE,
                    alert_db_connection BOOLEAN DEFAULT TRUE,
                    alert_site_created BOOLEAN DEFAULT TRUE,
                    alert_login_failed BOOLEAN DEFAULT FALSE,
                    alert_client_changes BOOLEAN DEFAULT FALSE,
                    alert_ssl_expiry BOOLEAN DEFAULT TRUE,
                    custom_events JSONB DEFAULT '{}'::jsonb,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `;
            await db.query(sql);
            this.tableInitialized = true;
        } catch (err) {
            console.warn('⚠️ [TelegramService]: No se pudo verificar/crear tabla telegram_config:', err.message);
        }
    }

    /**
     * Construye la configuración de respaldo desde variables de entorno (.env)
     */
    static getEnvFallbackConfig() {
        const envToken = process.env.TELEGRAM_BOT_TOKEN || '';
        const envChatId = process.env.TELEGRAM_CHAT_ID || '';
        const envEnabled = process.env.TELEGRAM_NOTIFY_ON_ERROR === 'true';

        return {
            id: null,
            enabled: envEnabled,
            bot_token: envToken,
            has_bot_token: Boolean(envToken),
            chat_id: envChatId,
            thread_id: '',
            server_alias: os.hostname() || 'interno.grupoamanus.local',
            cooldown_seconds: 60,
            alert_site_load_error: true,
            alert_db_connection: true,
            alert_site_created: true,
            alert_login_failed: false,
            alert_client_changes: false,
            alert_ssl_expiry: true,
            custom_events: {}
        };
    }

    /**
     * Obtiene la configuración activa desde la BD (con caché en memoria y fallback a .env)
     */
    static async getConfig(forceRefresh = false) {
        const now = Date.now();
        if (!forceRefresh && this.cachedConfig && (now - this.lastCacheTime < this.CACHE_TTL_MS)) {
            return this.cachedConfig;
        }

        try {
            await this.ensureTable();
            const res = await db.query('SELECT * FROM telegram_config ORDER BY id ASC LIMIT 1');
            const row = res.rows[0];

            if (!row) {
                const fallback = this.getEnvFallbackConfig();
                this.cachedConfig = fallback;
                this.lastCacheTime = now;
                return fallback;
            }

            let decryptedToken = '';
            if (row.bot_token) {
                try {
                    decryptedToken = SecurityHelper.decrypt(row.bot_token);
                } catch (e) {
                    decryptedToken = row.bot_token;
                }
            } else if (process.env.TELEGRAM_BOT_TOKEN) {
                decryptedToken = process.env.TELEGRAM_BOT_TOKEN;
            }

            const configObj = {
                id: row.id,
                enabled: Boolean(row.enabled),
                bot_token: decryptedToken ? String(decryptedToken).trim() : '',
                has_bot_token: Boolean(row.bot_token || process.env.TELEGRAM_BOT_TOKEN),
                chat_id: row.chat_id ? String(row.chat_id).trim() : (process.env.TELEGRAM_CHAT_ID || ''),
                thread_id: row.thread_id ? String(row.thread_id).trim() : '',
                server_alias: row.server_alias || os.hostname() || 'interno.grupoamanus.local',
                cooldown_seconds: typeof row.cooldown_seconds === 'number' ? row.cooldown_seconds : 60,
                alert_site_load_error: row.alert_site_load_error !== false,
                alert_db_connection: row.alert_db_connection !== false,
                alert_site_created: row.alert_site_created !== false,
                alert_login_failed: Boolean(row.alert_login_failed),
                alert_client_changes: Boolean(row.alert_client_changes),
                alert_ssl_expiry: row.alert_ssl_expiry !== false,
                custom_events: row.custom_events && typeof row.custom_events === 'object' ? row.custom_events : {}
            };

            this.cachedConfig = configObj;
            this.lastCacheTime = now;
            return configObj;
        } catch (err) {
            console.warn('⚠️ [TelegramService]: Usando configuración en caché/.env por fallo al consultar BD:', err.message);
            if (this.cachedConfig) return this.cachedConfig;
            return this.getEnvFallbackConfig();
        }
    }

    /**
     * Guarda la configuración de Telegram desde el formulario de /config
     */
    static async saveConfig(d) {
        try {
            await this.ensureTable();
            const existingRes = await db.query('SELECT id, bot_token, custom_events FROM telegram_config ORDER BY id ASC LIMIT 1');
            const existing = existingRes.rows[0];

            const tokenInput = d.bot_token ? String(d.bot_token).trim() : '';
            let finalEncryptedToken = existing?.bot_token || null;

            if (tokenInput) {
                finalEncryptedToken = SecurityHelper.encrypt(tokenInput);
            } else if (!finalEncryptedToken && process.env.TELEGRAM_BOT_TOKEN) {
                finalEncryptedToken = SecurityHelper.encrypt(String(process.env.TELEGRAM_BOT_TOKEN).trim());
            }

            const enabled = Boolean(d.telegram_enabled);
            const chatId = d.chat_id ? String(d.chat_id).trim() : null;
            const threadId = d.thread_id ? String(d.thread_id).trim() : null;
            const serverAlias = d.server_alias ? String(d.server_alias).trim() : (os.hostname() || 'interno.grupoamanus.local');
            const cooldownSeconds = Math.max(0, parseInt(d.cooldown_seconds ?? '60', 10) || 0);

            const alertSiteLoadError = Boolean(d.alert_site_load_error);
            const alertDbConnection = Boolean(d.alert_db_connection);
            const alertSiteCreated = Boolean(d.alert_site_created);
            const alertLoginFailed = Boolean(d.alert_login_failed);
            const alertClientChanges = Boolean(d.alert_client_changes);
            const alertSslExpiry = Boolean(d.alert_ssl_expiry);

            if (existing) {
                await db.query(
                    `UPDATE telegram_config SET
                        enabled = $1,
                        bot_token = $2,
                        chat_id = $3,
                        thread_id = $4,
                        server_alias = $5,
                        cooldown_seconds = $6,
                        alert_site_load_error = $7,
                        alert_db_connection = $8,
                        alert_site_created = $9,
                        alert_login_failed = $10,
                        alert_client_changes = $11,
                        alert_ssl_expiry = $12,
                        updated_at = CURRENT_TIMESTAMP
                     WHERE id = $13`,
                    [
                        enabled,
                        finalEncryptedToken,
                        chatId,
                        threadId,
                        serverAlias,
                        cooldownSeconds,
                        alertSiteLoadError,
                        alertDbConnection,
                        alertSiteCreated,
                        alertLoginFailed,
                        alertClientChanges,
                        alertSslExpiry,
                        existing.id
                    ]
                );
            } else {
                await db.query(
                    `INSERT INTO telegram_config (
                        enabled, bot_token, chat_id, thread_id, server_alias, cooldown_seconds,
                        alert_site_load_error, alert_db_connection, alert_site_created,
                        alert_login_failed, alert_client_changes, alert_ssl_expiry
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
                    [
                        enabled,
                        finalEncryptedToken,
                        chatId,
                        threadId,
                        serverAlias,
                        cooldownSeconds,
                        alertSiteLoadError,
                        alertDbConnection,
                        alertSiteCreated,
                        alertLoginFailed,
                        alertClientChanges,
                        alertSslExpiry
                    ]
                );
            }

            // Refrescamos caché inmediatamente
            await this.getConfig(true);
            return { ok: true };
        } catch (err) {
            console.error('Error guardando configuración de Telegram:', err.message);
            return { ok: false, error: err.message };
        }
    }

    /**
     * Verifica si una alerta específica debe enviarse de acuerdo con la configuración de /config.
     * Toda nueva alerta en el sistema depende de este método.
     * @param {string} eventKey Clave del evento (ej: 'site_load_error', 'db_connection', 'site_created', etc.)
     * @param {object} [cfg] Configuración ya cargada (opcional)
     */
    static isAlertEnabled(eventKey, cfg = null) {
        const config = cfg || this.cachedConfig || this.getEnvFallbackConfig();
        if (!config || !config.enabled) return false;
        if (!config.bot_token || !config.chat_id) return false;

        const knownType = this.ALERT_TYPES[eventKey];
        if (knownType) {
            return Boolean(config[knownType.column]);
        }

        // Si es una nueva alerta personalizada guardada en custom_events (JSONB)
        if (config.custom_events && Object.prototype.hasOwnProperty.call(config.custom_events, eventKey)) {
            return Boolean(config.custom_events[eventKey]);
        }

        // Por defecto, si el interruptor maestro de Telegram está activo y el evento no está deshabilitado explícitamente
        return true;
    }

    /**
     * Envía un mensaje HTTP POST a la API de Telegram
     */
    static sendRawTelegramRequest({ botToken, chatId, threadId, text }) {
        return new Promise((resolve) => {
            if (!botToken || !chatId || !text) {
                return resolve({ ok: false, error: 'Faltan credenciales (Bot Token o Chat ID).' });
            }

            const payloadObj = {
                chat_id: chatId,
                text,
                parse_mode: 'HTML',
                disable_web_page_preview: true
            };

            if (threadId) {
                payloadObj.message_thread_id = threadId;
            }

            const body = JSON.stringify(payloadObj);

            const req = https.request(
                {
                    hostname: 'api.telegram.org',
                    port: 443,
                    path: `/bot${botToken}/sendMessage`,
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Content-Length': Buffer.byteLength(body)
                    },
                    timeout: 6000
                },
                (res) => {
                    let rawData = '';
                    res.on('data', (chunk) => { rawData += chunk; });
                    res.on('end', () => {
                        try {
                            const parsed = JSON.parse(rawData);
                            if (parsed.ok) {
                                resolve({ ok: true, result: parsed.result });
                            } else {
                                resolve({ ok: false, error: parsed.description || `Error HTTP ${res.statusCode}` });
                            }
                        } catch (e) {
                            resolve({ ok: res.statusCode === 200, error: `Respuesta inválida (${res.statusCode})` });
                        }
                    });
                }
            );

            req.on('error', (err) => {
                resolve({ ok: false, error: err.message });
            });

            req.on('timeout', () => {
                req.destroy();
                resolve({ ok: false, error: 'Tiempo de espera agotado conectando con api.telegram.org' });
            });

            req.write(body);
            req.end();
        });
    }

    /**
     * Escapa caracteres especiales para formato HTML de Telegram
     */
    static escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    /**
     * Punto de entrada único para disparar cualquier alerta del sistema.
     * Verifica automáticamente la configuración en /config, aplica anti-spam y formatea el mensaje.
     *
     * @param {string} eventKey Tipo de alerta ('site_load_error', 'db_connection', 'site_created', 'login_failed', 'client_changes', 'ssl_expiry', etc.)
     * @param {object} details Datos contextuales de la alerta ({ title, message, url, ip, user, error, extra })
     * @param {object} [options] Opciones adicionales ({ skipDbQuery: false, bypassCooldown: false })
     */
    static async sendAlert(eventKey, details = {}, options = {}) {
        try {
            const cfg = options.skipDbQuery
                ? (this.cachedConfig || this.getEnvFallbackConfig())
                : await this.getConfig();

            if (!this.isAlertEnabled(eventKey, cfg)) {
                return { ok: false, skipped: true, reason: 'disabled_in_config' };
            }

            // Control Anti-Spam (Cooldown por eventKey + detalle clave)
            const cooldownMs = Math.max(0, Number(cfg.cooldown_seconds || 0)) * 1000;
            const dedupeKey = `${eventKey}:${details.url || details.error || 'general'}`;
            const now = Date.now();

            if (!options.bypassCooldown && cooldownMs > 0) {
                const lastSent = this.cooldownMap.get(dedupeKey) || 0;
                if (now - lastSent < cooldownMs) {
                    return { ok: false, skipped: true, reason: 'cooldown_active' };
                }
            }

            this.cooldownMap.set(dedupeKey, now);

            const meta = this.ALERT_TYPES[eventKey] || {
                emoji: '🔔',
                title: details.title || `ALERTA DEL SISTEMA (${eventKey.toUpperCase()})`
            };

            const timestamp = new Date().toLocaleString('es-AR', { hour12: false });
            const lines = [
                `${meta.emoji} <b>${this.escapeHtml(details.title || meta.title)}</b>`,
                ``,
                `<b>Servidor:</b> <code>${this.escapeHtml(cfg.server_alias)}</code>`,
                `<b>Fecha/Hora:</b> ${this.escapeHtml(timestamp)}`
            ];

            if (details.url) {
                lines.push(`<b>Recurso / URL:</b> <code>${this.escapeHtml(details.url)}</code>`);
            }
            if (details.user) {
                lines.push(`<b>Usuario:</b> <code>${this.escapeHtml(details.user)}</code>`);
            }
            if (details.ip) {
                lines.push(`<b>IP Origen:</b> <code>${this.escapeHtml(details.ip)}</code>`);
            }
            if (details.message) {
                lines.push(`<b>Detalle:</b> ${this.escapeHtml(details.message)}`);
            }
            if (details.error) {
                const cleanErr = String(details.error).substring(0, 350);
                lines.push(`<b>Error:</b> <code>${this.escapeHtml(cleanErr)}</code>`);
            }

            return await this.sendRawTelegramRequest({
                botToken: cfg.bot_token,
                chatId: cfg.chat_id,
                threadId: cfg.thread_id,
                text: lines.join('\n')
            });
        } catch (err) {
            console.error('[TelegramService.sendAlert Error]:', err.message);
            return { ok: false, error: err.message };
        }
    }

    /**
     * Envía un mensaje de prueba desde la pestaña de /config
     */
    static async sendTestAlert(overrideChatId = '') {
        const cfg = await this.getConfig(true);
        const targetChatId = overrideChatId ? String(overrideChatId).trim() : cfg.chat_id;

        if (!cfg.bot_token) {
            return { ok: false, error: 'No se ha configurado un Bot Token de Telegram. Guarda los cambios primero.' };
        }
        if (!targetChatId) {
            return { ok: false, error: 'Debes indicar un Chat ID de destino.' };
        }

        const activeAlerts = Object.entries(this.ALERT_TYPES)
            .filter(([, meta]) => Boolean(cfg[meta.column]))
            .map(([, meta]) => `${meta.emoji} ${meta.title}`)
            .join('\n• ');

        const text = [
            `✅ <b>PRUEBA DE CONEXIÓN TELEGRAM — NGINXFLOW</b>`,
            ``,
            `El motor de notificaciones de <b>NginxFlow</b> está vinculado correctamente.`,
            ``,
            `<b>Servidor:</b> <code>${this.escapeHtml(cfg.server_alias)}</code>`,
            `<b>Estado Maestro:</b> ${cfg.enabled ? '🟢 Habilitado' : '⚪ Deshabilitado (Modo Prueba)'}`,
            `<b>Chat ID:</b> <code>${this.escapeHtml(targetChatId)}</code>`,
            `<b>Alertas Suscritas:</b>`,
            activeAlerts ? `• ${activeAlerts}` : '• <i>Ninguna alerta individual marcada</i>'
        ].join('\n');

        return await this.sendRawTelegramRequest({
            botToken: cfg.bot_token,
            chatId: targetChatId,
            threadId: cfg.thread_id,
            text
        });
    }
}

// Registramos el callback de errores de conexión en db.js para evitar dependencias circulares
if (typeof db.setTelegramNotifier === 'function') {
    db.setTelegramNotifier((errorMessage, activeProvider) => {
        TelegramService.sendAlert(
            'db_connection',
            {
                message: `Fallo de conexión a PostgreSQL (${activeProvider}).`,
                error: errorMessage
            },
            { skipDbQuery: true }
        );
    });
}

module.exports = TelegramService;

