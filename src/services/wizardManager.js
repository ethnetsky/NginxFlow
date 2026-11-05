const os = require('os');
const fs = require('fs');
const db = require('../config/db');
const SecurityHelper = require('../helpers/securityHelper');

class WizardManager {
    static smtpColsEnsured = false;
    static clientColsEnsured = false;

    static async ensureClientRelations() {
        if (this.clientColsEnsured) return;
        try {
            await db.query(`
                ALTER TABLE sitios
                    ADD COLUMN IF NOT EXISTS cliente_id INTEGER REFERENCES clientes(id);
            `);
            this.clientColsEnsured = true;
        } catch (err) {
            console.warn('Aviso verificando columna cliente_id en sitios:', err.message);
        }
    }

    static async getClientes() {
        try {
            await this.ensureClientRelations();
            const res = await db.query(`
                SELECT 
                    c.id,
                    c.uuid,
                    c.nombre_empresa,
                    c.cuit_tax_id,
                    c.email_contacto,
                    c.telefono,
                    c.dominio_principal,
                    c.ip_servidor_nginx,
                    c.proveedor_dns,
                    c.usar_cdn,
                    c.cf_zone_id,
                    c.estado,
                    c.ssl_cert_content,
                    c.ssl_issuer,
                    c.ssl_expiracion,
                    c.ssl_activo,
                    (c.cf_api_token IS NOT NULL AND c.cf_api_token <> '') AS has_cf_token,
                    (c.ssl_key_content IS NOT NULL AND c.ssl_key_content <> '') AS has_ssl_key,
                    (
                        SELECT COUNT(*)::int
                        FROM sitios s
                        WHERE s.cliente_id = c.id
                           OR LOWER(s.url_completa) = LOWER(c.dominio_principal)
                           OR LOWER(s.url_completa) LIKE ('%.' || LOWER(c.dominio_principal))
                    ) AS sitios_count
                FROM clientes c
                ORDER BY c.id DESC
            `);
            return res.rows;
        } catch (err) {
            console.error('Error obteniendo clientes en WizardManager:', err.message);
            return [];
        }
    }

    static async guardarCliente(d) {
        try {
            await this.ensureClientRelations();
            const idCliente = d.id_cliente ? parseInt(d.id_cliente, 10) : null;
            const nombre_empresa = String(d.nombre_empresa || '').trim();
            const cuit_tax_id = String(d.cuit_tax_id || '').trim();
            const email_contacto = d.email_contacto ? String(d.email_contacto).trim() : null;
            const telefono = d.telefono ? String(d.telefono).trim() : null;
            const dominio_principal = String(d.dominio_principal || '').trim().toLowerCase();
            const proveedor_dns = d.proveedor_dns === 'cloudflare' ? 'cloudflare' : 'local';
            const estado = d.estado === 'inactivo' ? 'inactivo' : 'activo';

            if (!nombre_empresa || !cuit_tax_id || !dominio_principal) {
                return { ok: false, error: 'Nombre de empresa, CUIT y Dominio Principal son obligatorios.' };
            }

            const isCloudflare = proveedor_dns === 'cloudflare';
            const usar_cdn = isCloudflare ? Boolean(d.usar_cdn) : false;
            const cf_zone_id = isCloudflare && d.cf_zone_id ? String(d.cf_zone_id).trim() : null;
            const ssl_cert_trimmed = isCloudflare && d.ssl_cert_content ? String(d.ssl_cert_content).trim() : '';
            const ssl_key_trimmed = isCloudflare && d.ssl_key_content ? String(d.ssl_key_content).trim() : '';
            const cf_token_trimmed = isCloudflare && d.cf_api_token ? String(d.cf_api_token).trim() : '';

            if (idCliente) {
                const existingRes = await db.query(
                    'SELECT id, cf_api_token, ssl_cert_content, ssl_key_content FROM clientes WHERE id = $1 LIMIT 1',
                    [idCliente]
                );
                const existing = existingRes.rows[0];
                if (!existing) {
                    return { ok: false, error: 'El cliente que intenta editar no existe.' };
                }

                let finalToken = null;
                let finalCert = null;
                let finalKey = null;

                if (isCloudflare) {
                    finalToken = cf_token_trimmed
                        ? SecurityHelper.encrypt(cf_token_trimmed)
                        : existing.cf_api_token;
                    finalCert = ssl_cert_trimmed || existing.ssl_cert_content || null;
                    finalKey = ssl_key_trimmed
                        ? SecurityHelper.encrypt(ssl_key_trimmed)
                        : existing.ssl_key_content;
                }

                const ssl_activo = Boolean(finalCert && finalKey);

                await db.query(
                    `UPDATE clientes SET
                        nombre_empresa = $1,
                        cuit_tax_id = $2,
                        email_contacto = $3,
                        telefono = $4,
                        dominio_principal = $5,
                        proveedor_dns = $6,
                        usar_cdn = $7,
                        cf_api_token = $8,
                        cf_zone_id = $9,
                        ssl_cert_content = $10,
                        ssl_key_content = $11,
                        ssl_activo = $12,
                        estado = $13,
                        actualizado_el = CURRENT_TIMESTAMP
                     WHERE id = $14`,
                    [
                        nombre_empresa,
                        cuit_tax_id,
                        email_contacto,
                        telefono,
                        dominio_principal,
                        proveedor_dns,
                        usar_cdn,
                        finalToken,
                        cf_zone_id,
                        finalCert,
                        finalKey,
                        ssl_activo,
                        estado,
                        idCliente
                    ]
                );

                return { ok: true, mode: 'updated' };
            } else {
                const encryptedToken = cf_token_trimmed ? SecurityHelper.encrypt(cf_token_trimmed) : null;
                const encryptedKey = ssl_key_trimmed ? SecurityHelper.encrypt(ssl_key_trimmed) : null;
                const finalCert = ssl_cert_trimmed || null;
                const ssl_activo = Boolean(finalCert && encryptedKey);

                await db.query(
                    `INSERT INTO clientes 
                        (nombre_empresa, cuit_tax_id, email_contacto, telefono, dominio_principal, proveedor_dns, usar_cdn, cf_api_token, cf_zone_id, ssl_cert_content, ssl_key_content, ssl_activo, estado)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
                    [
                        nombre_empresa,
                        cuit_tax_id,
                        email_contacto,
                        telefono,
                        dominio_principal,
                        proveedor_dns,
                        usar_cdn,
                        encryptedToken,
                        cf_zone_id,
                        finalCert,
                        encryptedKey,
                        ssl_activo,
                        estado
                    ]
                );

                return { ok: true, mode: 'created' };
            }
        } catch (err) {
            console.error('Error guardando cliente en WizardManager:', err.message);
            if (err.code === '23505') {
                return { ok: false, error: 'Ya existe un cliente registrado con ese CUIT/TAX ID o Dominio Principal.' };
            }
            return { ok: false, error: err.message };
        }
    }

    static async cambiarEstadoCliente(id, nuevoEstado) {
        try {
            const clientId = parseInt(id, 10);
            const estadoValido = nuevoEstado === 'inactivo' ? 'inactivo' : 'activo';
            await db.query(
                `UPDATE clientes SET estado = $1, actualizado_el = CURRENT_TIMESTAMP WHERE id = $2`,
                [estadoValido, clientId]
            );
            return { ok: true, estado: estadoValido };
        } catch (err) {
            console.error('Error cambiando estado de cliente:', err.message);
            return { ok: false, error: err.message };
        }
    }

    static async eliminarCliente(id) {
        try {
            await this.ensureClientRelations();
            const clientId = parseInt(id, 10);
            if (!clientId) {
                return { ok: false, error: 'ID de cliente inválido.' };
            }

            const clientRes = await db.query(
                'SELECT id, nombre_empresa, dominio_principal, estado FROM clientes WHERE id = $1 LIMIT 1',
                [clientId]
            );
            const cliente = clientRes.rows[0];
            if (!cliente) {
                return { ok: false, error: 'El cliente no existe.' };
            }

            // Verificamos si existen registros asociados a esta empresa en la DB (sitios por cliente_id o por dominio)
            const countRes = await db.query(
                `SELECT COUNT(*)::int AS total
                 FROM sitios
                 WHERE cliente_id = $1
                    OR LOWER(url_completa) = LOWER($2)
                    OR LOWER(url_completa) LIKE ('%.' || LOWER($2))`,
                [clientId, cliente.dominio_principal]
            );
            const registrosAsociados = countRes.rows[0]?.total || 0;

            if (registrosAsociados > 0) {
                await db.query(
                    `UPDATE clientes SET estado = 'inactivo', actualizado_el = CURRENT_TIMESTAMP WHERE id = $1`,
                    [clientId]
                );
                return {
                    ok: true,
                    action: 'deactivated',
                    count: registrosAsociados,
                    nombre_empresa: cliente.nombre_empresa
                };
            }

            try {
                await db.query('DELETE FROM clientes WHERE id = $1', [clientId]);
                return {
                    ok: true,
                    action: 'deleted',
                    nombre_empresa: cliente.nombre_empresa
                };
            } catch (delErr) {
                // Si alguna otra tabla con FK referencia a clientes (código PG 23503 = foreign_key_violation), desactivamos en lugar de borrar
                if (delErr.code === '23503') {
                    await db.query(
                        `UPDATE clientes SET estado = 'inactivo', actualizado_el = CURRENT_TIMESTAMP WHERE id = $1`,
                        [clientId]
                    );
                    return {
                        ok: true,
                        action: 'deactivated',
                        count: 1,
                        nombre_empresa: cliente.nombre_empresa
                    };
                }
                throw delErr;
            }
        } catch (err) {
            console.error('Error en eliminarCliente:', err.message);
            return { ok: false, error: err.message };
        }
    }

    static async ensureSmtpColumns() {
        if (this.smtpColsEnsured) return;
        try {
            await db.query(`
                ALTER TABLE configuracion_general
                    ADD COLUMN IF NOT EXISTS smtp_host VARCHAR(255),
                    ADD COLUMN IF NOT EXISTS smtp_port INTEGER DEFAULT 587,
                    ADD COLUMN IF NOT EXISTS smtp_secure VARCHAR(20) DEFAULT 'tls',
                    ADD COLUMN IF NOT EXISTS smtp_user VARCHAR(255),
                    ADD COLUMN IF NOT EXISTS smtp_pass TEXT,
                    ADD COLUMN IF NOT EXISTS smtp_from_email VARCHAR(255),
                    ADD COLUMN IF NOT EXISTS smtp_from_name VARCHAR(255) DEFAULT 'NginxFlow IT',
                    ADD COLUMN IF NOT EXISTS smtp_enabled BOOLEAN DEFAULT TRUE;
            `);
            this.smtpColsEnsured = true;
        } catch (err) {
            console.warn('Aviso verificando columnas SMTP en configuracion_general:', err.message);
        }
    }

    static async getConfig() {
        try {
            await this.ensureSmtpColumns();
            const res = await db.query(`
                SELECT *
                FROM configuracion_general 
                LIMIT 1
            `);
            return res.rows[0] || null;
        } catch (err) {
            console.error('Error obteniendo getConfig en WizardManager:', err.message);
            return null;
        }
    }

    static async guardarSmtpConfig(d) {
        try {
            await this.ensureSmtpColumns();
            const checkRes = await db.query('SELECT id, smtp_pass FROM configuracion_general LIMIT 1');
            const check = checkRes.rows[0];

            const userTrimmed = d.smtp_user ? String(d.smtp_user).trim() : '';

            // Si no hay usuario (ej: SMTP Relay por IP), limpiamos la clave.
            // Si hay usuario y dejó el campo de password en blanco, conservamos la actual.
            let encryptedPass = userTrimmed ? (check?.smtp_pass || null) : null;
            if (userTrimmed && d.smtp_pass && String(d.smtp_pass).trim() !== '') {
                encryptedPass = SecurityHelper.encrypt(String(d.smtp_pass).trim());
            }

            const smtpPort = parseInt(d.smtp_port || '587', 10);
            const smtpSecure = d.smtp_secure || 'tls';
            const smtpEnabled = Boolean(d.smtp_enabled);

            if (check) {
                const sql = `
                    UPDATE configuracion_general SET
                        smtp_host = $1,
                        smtp_port = $2,
                        smtp_secure = $3,
                        smtp_user = $4,
                        smtp_pass = $5,
                        smtp_from_email = $6,
                        smtp_from_name = $7,
                        smtp_enabled = $8
                    WHERE id = $9
                `;
                await db.query(sql, [
                    d.smtp_host ? String(d.smtp_host).trim() : null,
                    smtpPort,
                    smtpSecure,
                    userTrimmed || null,
                    encryptedPass,
                    d.smtp_from_email ? String(d.smtp_from_email).trim() : (userTrimmed || null),
                    d.smtp_from_name || 'NginxFlow IT',
                    smtpEnabled,
                    check.id
                ]);
            } else {
                const sql = `
                    INSERT INTO configuracion_general
                        (smtp_host, smtp_port, smtp_secure, smtp_user, smtp_pass, smtp_from_email, smtp_from_name, smtp_enabled)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                `;
                await db.query(sql, [
                    d.smtp_host ? String(d.smtp_host).trim() : null,
                    smtpPort,
                    smtpSecure,
                    userTrimmed || null,
                    encryptedPass,
                    d.smtp_from_email ? String(d.smtp_from_email).trim() : (userTrimmed || null),
                    d.smtp_from_name || 'NginxFlow IT',
                    smtpEnabled
                ]);
            }
            return true;
        } catch (err) {
            return 'Error: ' + err.message;
        }
    }

    static async getEstadisticas() {
        try {
            const sql = `
                SELECT 
                    COUNT(*)::int as total, 
                    COUNT(*) FILTER (WHERE tipo_sitio = 'local')::int as locales, 
                    COUNT(*) FILTER (WHERE tipo_sitio = 'proxy')::int as proxies 
                FROM sitios
            `;
            const res = await db.query(sql);
            return res.rows[0] || { total: 0, locales: 0, proxies: 0 };
        } catch (err) {
            return { total: 0, locales: 0, proxies: 0 };
        }
    }

    static async getUltimosSitios(limite = 5) {
        try {
            // Obtenemos todas las columnas con SELECT * y ordenamos por id DESC (compatible aunque no exista 'creado_el')
            const sql = `
                SELECT * 
                FROM sitios 
                ORDER BY id DESC 
                LIMIT $1
            `;
            const res = await db.query(sql, [parseInt(limite, 10)]);
            return res.rows;
        } catch (err) {
            return [];
        }
    }

    static async registrarSitio(datos) {
        try {
            const sql = `
                INSERT INTO sitios (nombre_sitio, url_completa, tipo_sitio, directorio_path, proxy_pass_url) 
                VALUES ($1, $2, $3, $4, $5)
            `;
            const pathVal = datos.tipo_sitio === 'local' ? datos.path : null;
            const proxyVal = datos.tipo_sitio === 'proxy' ? datos.proxy : null;
            await db.query(sql, [
                datos.nombre_sitio,
                datos.url_completa,
                datos.tipo_sitio,
                pathVal,
                proxyVal
            ]);
            return true;
        } catch (err) {
            return 'Error: ' + err.message;
        }
    }

    static async guardarConfiguracion(d) {
        try {
            const checkRes = await db.query('SELECT id FROM configuracion_general LIMIT 1');
            const check = checkRes.rows[0];

            const params = [
                d.dominio_ad || null,
                d.dc_hostname || null,
                d.ip_dns_primario || d.ip_dns_1 || null,
                d.ip_dns_secundario || d.ip_dns_2 || null,
                d.ip_dns_terciario || d.ip_dns_3 || null,
                d.ip_dns_cuaternario || d.ip_dns_4 || null,
                d.ip_dns_quinternario || d.ip_dns_5 || null,
                d.path_nginx_available || null,
                d.path_nginx_enabled || null,
                d.path_www_root || null
            ];

            if (check) {
                const sql = `
                    UPDATE configuracion_general SET 
                        dominio_ad = $1, dc_hostname = $2, ip_dns_primario = $3, 
                        ip_dns_secundario = $4, ip_dns_terciario = $5, 
                        ip_dns_cuaternario = $6, ip_dns_quinternario = $7,
                        path_nginx_available = $8, path_nginx_enabled = $9, path_www_root = $10 
                    WHERE id = $11
                `;
                await db.query(sql, [...params, check.id]);
            } else {
                const sql = `
                    INSERT INTO configuracion_general 
                    (dominio_ad, dc_hostname, ip_dns_primario, ip_dns_secundario, ip_dns_terciario, 
                     ip_dns_cuaternario, ip_dns_quinternario, path_nginx_available, path_nginx_enabled, path_www_root) 
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
                `;
                await db.query(sql, params);
            }
            return true;
        } catch (err) {
            return 'Error: ' + err.message;
        }
    }

    static detectarEntorno() {
        return {
            hostname: os.hostname(),
            available: fs.existsSync('/etc/nginx/sites-available') ? '/etc/nginx/sites-available' : '/etc/nginx/conf.d',
            enabled: fs.existsSync('/etc/nginx/sites-enabled') ? '/etc/nginx/sites-enabled' : '/etc/nginx/conf.d',
            www: fs.existsSync('/var/www/html') ? '/var/www/html' : '/var/www'
        };
    }
}

module.exports = WizardManager;
