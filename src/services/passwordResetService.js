const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const WizardManager = require('./wizardManager');
const SecurityHelper = require('../helpers/securityHelper');

let nodemailer = null;
try {
    nodemailer = require('nodemailer');
} catch (err) {
    console.warn('⚠️ [Aviso]: El paquete "nodemailer" no está instalado aún. Ejecuta "npm install" para habilitar el envío SMTP.');
}

class PasswordResetService {
    static tableInitialized = false;

    /**
     * Asegura que la tabla password_resets exista en PostgreSQL
     */
    static async ensureTable() {
        if (this.tableInitialized) return;
        const sql = `
            CREATE TABLE IF NOT EXISTS password_resets (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL,
                email VARCHAR(255) NOT NULL,
                token_hash VARCHAR(64) NOT NULL,
                expires_at TIMESTAMP NOT NULL,
                used BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            CREATE INDEX IF NOT EXISTS idx_password_resets_token_hash ON password_resets(token_hash);
        `;
        await db.query(sql);
        this.tableInitialized = true;
    }

    /**
     * Obtiene la configuración SMTP desde configuracion_general (BD) con fallback a .env
     */
    static async getSmtpSettings() {
        const config = await WizardManager.getConfig();

        // Soportamos tanto SMTP autenticado como SMTP Relay por IP (donde smtp_user puede estar vacío, pero sí hay smtp_host y smtp_from_email)
        if (config && config.smtp_host && (config.smtp_user || config.smtp_from_email)) {
            let decryptedPass = '';
            if (config.smtp_pass) {
                try {
                    decryptedPass = SecurityHelper.decrypt(config.smtp_pass);
                } catch (e) {
                    decryptedPass = config.smtp_pass;
                }
            }

            const port = parseInt(config.smtp_port || '587', 10);
            const secureMode = String(config.smtp_secure || 'tls').toLowerCase();
            const isSsl = secureMode === 'ssl' || port === 465;

            const fromName = config.smtp_from_name || 'NginxFlow IT';
            const fromEmail = String(config.smtp_from_email || config.smtp_user || '').trim();
            const emailDomain = fromEmail.includes('@') ? fromEmail.split('@')[1].trim() : '';
            // Nos aseguramos de que el EHLO sea siempre un FQDN válido (no .local ni hostname sin punto)
            const ehloDomain = (emailDomain && !emailDomain.endsWith('.local'))
                ? emailDomain
                : 'gmail.com';

            return {
                configured: config.smtp_enabled !== false,
                host: String(config.smtp_host).trim(),
                port,
                secure: isSsl,
                requireTLS: secureMode === 'tls',
                name: ehloDomain,
                user: config.smtp_user ? String(config.smtp_user).trim() : '',
                pass: decryptedPass,
                from: `"${fromName}" <${fromEmail || 'no-reply@' + ehloDomain}>`
            };
        }

        // Fallback a variables de entorno (.env)
        const envHost = process.env.SMTP_HOST;
        const envUser = process.env.SMTP_USER;
        const envConfigured = Boolean(envHost && envUser && envUser !== 'tu_correo@dominio.com');
        const envPort = parseInt(process.env.SMTP_PORT || '587', 10);

        return {
            configured: envConfigured,
            host: envHost,
            port: envPort,
            secure: process.env.SMTP_SECURE === 'true' || envPort === 465,
            requireTLS: false,
            user: envUser,
            pass: process.env.SMTP_PASS,
            from: process.env.SMTP_FROM || '"NginxFlow IT" <no-reply@grupoamanus.local>'
        };
    }

    /**
     * Crea el transporter SMTP de Nodemailer a partir de los ajustes activos
     */
    static async createTransporter() {
        const settings = await this.getSmtpSettings();
        if (!nodemailer || !settings.configured) {
            return { transporter: null, settings };
        }

        const transporter = nodemailer.createTransport({
            host: settings.host,
            port: settings.port,
            name: settings.name || undefined,
            secure: settings.secure,
            requireTLS: settings.requireTLS,
            auth: settings.user && settings.pass ? { user: settings.user, pass: settings.pass } : undefined,
            tls: {
                rejectUnauthorized: false
            }
        });

        return { transporter, settings };
    }

    /**
     * Envía un correo de prueba para verificar la configuración desde /config
     */
    static async sendTestEmail(targetEmail) {
        if (!nodemailer) {
            return { ok: false, error: 'El módulo nodemailer no está instalado (ejecuta npm install).' };
        }
        const { transporter, settings } = await this.createTransporter();
        if (!transporter) {
            return { ok: false, error: 'El servidor SMTP no está habilitado o faltan datos de conexión.' };
        }

        try {
            console.log(`📡 [SMTP Test]: Conectando a ${settings.host}:${settings.port} (EHLO: ${settings.name}, AuthUser: ${settings.user || 'NONE/IP-Relay'}, From: ${settings.from})`);
            await transporter.sendMail({
                from: settings.from,
                to: targetEmail,
                subject: '✅ Prueba de Configuración SMTP - NginxFlow',
                html: `
                    <div style="font-family: 'Inter', Arial, sans-serif; max-width: 520px; margin: 0 auto; background-color: #0f172a; color: #f8fafc; padding: 28px; border-radius: 14px;">
                        <h3 style="color: #10b981; margin-top: 0;">¡Conexión SMTP Exitosa!</h3>
                        <p style="color: #cbd5e1; line-height: 1.5;">
                            Este es un correo de prueba enviado desde el panel de administración <strong>NginxFlow</strong>.
                        </p>
                        <ul style="color: #94a3b8; font-size: 13px;">
                            <li><strong>Servidor:</strong> ${settings.host}:${settings.port}</li>
                            <li><strong>Usuario:</strong> ${settings.user}</li>
                            <li><strong>Remitente:</strong> ${settings.from.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</li>
                        </ul>
                    </div>
                `
            });
            return { ok: true };
        } catch (err) {
            return { ok: false, error: err.message };
        }
    }

    /**
     * Genera un token único, guarda su hash SHA-256 en BD y envía el correo con el enlace
     */
    static async requestPasswordReset(email, baseUrl) {
        await this.ensureTable();

        const userRes = await db.query(
            'SELECT id, username, full_name, email, status FROM users WHERE email = $1 LIMIT 1',
            [email]
        );
        const user = userRes.rows[0];

        if (!user || !user.status) {
            return { sent: true, simulated: true };
        }

        await db.query(
            'UPDATE password_resets SET used = TRUE WHERE user_id = $1 AND used = FALSE',
            [user.id]
        );

        const rawToken = crypto.randomBytes(32).toString('hex');
        const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
        const expiryMinutes = parseInt(process.env.RESET_TOKEN_EXPIRY_MINUTES || '30', 10);

        await db.query(
            `INSERT INTO password_resets (user_id, email, token_hash, expires_at)
             VALUES ($1, $2, $3, CURRENT_TIMESTAMP + ($4 || ' minutes')::interval)`,
            [user.id, user.email, tokenHash, String(expiryMinutes)]
        );

        const appUrl = (process.env.APP_URL || baseUrl || 'http://localhost:3000').replace(/\/+$/, '');
        const resetUrl = `${appUrl}/reset-password?token=${rawToken}`;

        await this.sendResetEmail(user, resetUrl, expiryMinutes);

        return { sent: true, resetUrl };
    }

    /**
     * Envía el correo HTML de recuperación con el estilo de NginxFlow
     */
    static async sendResetEmail(user, resetUrl, expiryMinutes) {
        const { transporter, settings } = await this.createTransporter();

        const htmlContent = `
            <div style="font-family: 'Inter', Arial, sans-serif; max-width: 560px; margin: 0 auto; background-color: #0f172a; color: #f8fafc; padding: 32px; border-radius: 16px; border: 1px solid rgba(255,255,255,0.1);">
                <h2 style="color: #0d6efd; margin-top: 0;">NginxFlow - Recuperación de Contraseña</h2>
                <p>Hola <strong>${user.full_name || user.username}</strong>,</p>
                <p style="color: #94a3b8; line-height: 1.6;">
                    Hemos recibido una solicitud para restablecer la contraseña de tu cuenta en el panel de administración <strong>NginxFlow</strong>.
                </p>
                <div style="text-align: center; margin: 28px 0;">
                    <a href="${resetUrl}" style="background-color: #0d6efd; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: bold; display: inline-block;">
                        Restablecer mi Contraseña
                    </a>
                </div>
                <p style="color: #94a3b8; font-size: 13px;">
                    Este enlace es de un solo uso y expirará en <strong>${expiryMinutes} minutos</strong>.<br>
                    Si el botón no funciona, copia y pega la siguiente URL en tu navegador:
                </p>
                <p style="word-break: break-all; font-size: 12px; color: #38bdf8; background: rgba(255,255,255,0.05); padding: 10px; border-radius: 6px;">
                    ${resetUrl}
                </p>
                <hr style="border: none; border-top: 1px solid rgba(255,255,255,0.1); margin: 24px 0;">
                <p style="color: #64748b; font-size: 12px; margin-bottom: 0;">
                    Si no solicitaste este cambio, puedes ignorar este correo de forma segura. Tu contraseña actual no será modificada.
                </p>
            </div>
        `;

        if (!transporter) {
            console.log('\n======================================================');
            console.log(!nodemailer
                ? '📧 [MODO DESARROLLO - FALTA EJECUTAR "npm install" PARA NODEMAILER]'
                : '📧 [MODO DESARROLLO - CONFIGURA EL MOTOR SMTP EN /config]');
            console.log(`Para: ${user.email}`);
            console.log(`Enlace de recuperación (${expiryMinutes} min):`);
            console.log(resetUrl);
            console.log('======================================================\n');
            return;
        }

        await transporter.sendMail({
            from: settings.from,
            to: user.email,
            subject: 'Recuperación de Contraseña - NginxFlow',
            html: htmlContent
        });
    }

    /**
     * Verifica si un token en texto plano es válido, no fue usado y no expiró
     */
    static async verifyToken(rawToken) {
        if (!rawToken) return null;
        await this.ensureTable();

        const tokenHash = crypto.createHash('sha256').update(String(rawToken)).digest('hex');
        const res = await db.query(
            `SELECT pr.id, pr.user_id, pr.email, u.username, u.full_name
             FROM password_resets pr
             JOIN users u ON u.id = pr.user_id
             WHERE pr.token_hash = $1
               AND pr.used = FALSE
               AND pr.expires_at > CURRENT_TIMESTAMP
             LIMIT 1`,
            [tokenHash]
        );
        return res.rows[0] || null;
    }

    /**
     * Consume el token y actualiza la contraseña del usuario con hash bcrypt
     */
    static async resetPassword(rawToken, newPassword) {
        const record = await this.verifyToken(rawToken);
        if (!record) {
            return { ok: false, reason: 'invalid_or_expired' };
        }

        const hashedPassword = await bcrypt.hash(String(newPassword), 10);

        await db.query('UPDATE users SET password_hash = $1 WHERE id = $2', [
            hashedPassword,
            record.user_id
        ]);

        await db.query('UPDATE password_resets SET used = TRUE WHERE id = $1', [
            record.id
        ]);

        return { ok: true };
    }
}

module.exports = PasswordResetService;
