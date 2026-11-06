const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const LoginManager = require('../services/loginManager');
const WizardManager = require('../services/wizardManager');
const InternoManager = require('../services/internoManager');
const PasswordResetService = require('../services/passwordResetService');
const TelegramService = require('../services/telegramService');
const SecurityHelper = require('../helpers/securityHelper');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Helper para cargar diccionario de idioma en el servidor (para modales de ayuda y alertas JS)
function loadLangDict(langCode = 'es') {
    const safeLang = ['es', 'en'].includes(langCode) ? langCode : 'es';
    const langPath = path.join(__dirname, '../../public/lang', `${safeLang}.json`);
    try {
        return JSON.parse(fs.readFileSync(langPath, 'utf8'));
    } catch (e) {
        return {};
    }
}

// Middleware de Control de Acceso (equivalente a index.php líneas 35-41)
const publicRoutes = [
    'login',
    'support',
    'auth',
    'register',
    'signup',
    'forgot-password',
    'forgot-password.php',
    'reset-password'
];

router.use((req, res, next) => {
    const cleanRoute = req.path.replace(/^\/+|\/+$/g, '') || 'home';
    res.locals.route = cleanRoute;
    res.locals.session = req.session || {};

    if (!req.session?.user_id && !publicRoutes.includes(cleanRoute) && !cleanRoute.startsWith('0x-include-x0/')) {
        return res.redirect('/login');
    }
    next();
});

// Raíz -> redirige a /home o /login según sesión
router.get('/', (req, res) => {
    if (!req.session?.user_id) {
        return res.redirect('/login');
    }
    return res.redirect('/home');
});

// GET /login
router.get('/login', async (req, res) => {
    const loginManager = await new LoginManager().loadConfiguration();
    const providers = await loginManager.getEnabledProviders();
    const metodoPrincipal = loginManager.primaryAuthMethod;
    const datosMetodo = providers.find(p => p.provider_name === metodoPrincipal) || null;

    res.render('login', {
        defaultLanguage: loginManager.defaultLanguage || 'es',
        metodoPrincipal,
        datosMetodo,
        error: req.query.error || null
    });
});

// POST /auth (equivalente a 0x-include-x0/auth.php)
router.post('/auth', async (req, res) => {
    const email = String(req.body.email || '').trim();
    const password = String(req.body.password || '');

    if (!email || !password) {
        return res.redirect('/login?error=empty_fields');
    }

    try {
        const userRes = await db.query(
            'SELECT id, username, password_hash, full_name, status FROM users WHERE email = $1 LIMIT 1',
            [email]
        );
        const user = userRes.rows[0];

        // Compatibilidad con hashes $2y$ generados por PHP password_hash(PASSWORD_BCRYPT)
        const normalizedHash = user?.password_hash
            ? String(user.password_hash).replace(/^\$2y\$/, '$2a$')
            : '';

        if (user && await bcrypt.compare(password, normalizedHash)) {
            if (!user.status) {
                TelegramService.sendAlert('login_failed', {
                    user: email,
                    ip: req.ip || req.socket.remoteAddress,
                    message: 'Intento de acceso con cuenta deshabilitada.'
                });
                return res.redirect('/login?error=account_disabled');
            }

            req.session.user_id = user.id;
            req.session.user_name = user.username;
            req.session.full_name = user.full_name;

            // Registro de auditoría en user_logins
            try {
                await db.query(
                    `INSERT INTO user_logins (user_id, ip_address, user_agent, provider) VALUES ($1, $2, $3, 'local')`,
                    [user.id, req.ip || req.socket.remoteAddress, req.headers['user-agent'] || '']
                );
                await db.query(
                    `UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1`,
                    [user.id]
                );
            } catch (auditErr) {
                console.warn('Advertencia al guardar auditoría de login:', auditErr.message);
            }

            return res.redirect('/home');
        } else {
            TelegramService.sendAlert('login_failed', {
                user: email,
                ip: req.ip || req.socket.remoteAddress,
                message: 'Credenciales inválidas en inicio de sesión.'
            });
            return res.redirect('/login?error=invalid_credentials');
        }
    } catch (err) {
        console.error('Error en /auth:', err.message);
        TelegramService.sendAlert('site_load_error', {
            url: 'POST /auth',
            user: email,
            ip: req.ip || req.socket.remoteAddress,
            message: 'Error interno durante la autenticación.',
            error: err.message
        });
        return res.redirect('/login?error=server_error');
    }
});

// GET /logout (equivalente a 0x-include-x0/logout.php)
router.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('connect.sid');
        res.redirect('/login');
    });
});

// GET /forgot-password (y alias /forgot-password.php)
const handleGetForgotPassword = async (req, res) => {
    const loginManager = await new LoginManager().loadConfiguration();
    res.render('forgot-password', {
        defaultLanguage: loginManager.defaultLanguage || 'es',
        sent: req.query.status === 'reset_sent',
        error: req.query.error || null
    });
};
router.get('/forgot-password', handleGetForgotPassword);
router.get('/forgot-password.php', (req, res) => res.redirect('/forgot-password'));

// POST /forgot-password
router.post('/forgot-password', async (req, res) => {
    const email = String(req.body.email || '').trim();
    if (!email) {
        return res.redirect('/forgot-password?error=empty_fields');
    }

    try {
        const baseUrl = `${req.protocol}://${req.get('host')}`;
        await PasswordResetService.requestPasswordReset(email, baseUrl);
        return res.redirect('/forgot-password?status=reset_sent');
    } catch (err) {
        console.error('Error en POST /forgot-password:', err.message);
        return res.redirect('/forgot-password?error=server_error');
    }
});

// GET /reset-password?token=...
router.get('/reset-password', async (req, res) => {
    const token = String(req.query.token || '').trim();
    const loginManager = await new LoginManager().loadConfiguration();

    if (!token) {
        return res.render('reset-password', {
            defaultLanguage: loginManager.defaultLanguage || 'es',
            tokenValid: false,
            token: '',
            userEmail: ''
        });
    }

    try {
        const record = await PasswordResetService.verifyToken(token);
        return res.render('reset-password', {
            defaultLanguage: loginManager.defaultLanguage || 'es',
            tokenValid: Boolean(record),
            token,
            userEmail: record ? record.email : ''
        });
    } catch (err) {
        console.error('Error verificando token de recuperación:', err.message);
        return res.render('reset-password', {
            defaultLanguage: loginManager.defaultLanguage || 'es',
            tokenValid: false,
            token: '',
            userEmail: ''
        });
    }
});

// POST /reset-password
router.post('/reset-password', async (req, res) => {
    const token = String(req.body.token || '').trim();
    const password = String(req.body.password || '');
    const confirmPassword = String(req.body.confirm_password || '');

    if (!token || !password || !confirmPassword) {
        return res.redirect(`/reset-password?token=${encodeURIComponent(token)}&error=empty_fields`);
    }

    if (password.length < 6) {
        return res.redirect(`/reset-password?token=${encodeURIComponent(token)}&error=password_short`);
    }

    if (password !== confirmPassword) {
        return res.redirect(`/reset-password?token=${encodeURIComponent(token)}&error=password_mismatch`);
    }

    try {
        const result = await PasswordResetService.resetPassword(token, password);
        if (!result.ok) {
            return res.redirect('/reset-password?error=invalid_token');
        }
        return res.redirect('/login?status=password_reset');
    } catch (err) {
        console.error('Error en POST /reset-password:', err.message);
        return res.redirect(`/reset-password?token=${encodeURIComponent(token)}&error=server_error`);
    }
});

// GET /signup (equivalente a views/signup.php)
router.get('/signup', (req, res) => {
    res.render('signup');
});

// POST /register y /0x-include-x0/register_action.php
const handleRegister = async (req, res) => {
    const username = String(req.body.username || '').trim();
    const email = String(req.body.email || '').trim();
    const password = String(req.body.password || '');
    const full_name = String(req.body.full_name || '').trim();

    if (!email || !password || !username) {
        return res.status(400).send('Error: Todos los campos son obligatorios.');
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.query(
            `INSERT INTO users (username, email, password_hash, full_name, role, status) VALUES ($1, $2, $3, $4, 'admin', TRUE)`,
            [username, email, hashedPassword, full_name]
        );
        return res.send('Usuario creado con éxito. <a href="/login">Ir al Login</a>');
    } catch (err) {
        return res.status(500).send('Error al insertar: ' + err.message);
    }
};
router.post('/register', handleRegister);
router.post('/0x-include-x0/register_action.php', handleRegister);

// GET /home (equivalente a views/index.php)
router.get('/home', async (req, res) => {
    const config = await WizardManager.getConfig();
    const stats = await WizardManager.getEstadisticas();
    const ultimosSitios = await WizardManager.getUltimosSitios(5);
    const default_language = config?.default_language || 'es';
    const lang = loadLangDict(default_language);

    res.render('index', {
        config,
        stats,
        ultimosSitios,
        dominio: config?.dominio_ad || 'Red No Configurada',
        title: config?.site_title || 'Management service for Nginx',
        default_language,
        lang
    });
});

// GET /config (equivalente a views/config.php)
router.get('/config', async (req, res) => {
    const config = await WizardManager.getConfig();
    const clientes = await WizardManager.getClientes();
    const telegramConfig = await TelegramService.getConfig();
    const entorno = WizardManager.detectarEntorno();
    const default_language = config?.default_language || 'es';
    const activeTab = ['infra', 'clientes', 'smtp', 'telegram'].includes(req.query.tab) ? req.query.tab : 'infra';

    res.render('config', {
        config: config || {},
        clientes: clientes || [],
        telegramConfig: telegramConfig || {},
        entorno,
        title: config?.site_title || 'Management service for Nginx',
        default_language,
        status: req.query.status || null,
        error_msg: req.query.error_msg || null,
        records_count: req.query.count || null,
        client_name: req.query.client_name || null,
        activeTab
    });
});

// POST /config/telegram (Guardar ajustes de alertas por Telegram)
router.post('/config/telegram', async (req, res) => {
    const result = await TelegramService.saveConfig(req.body);
    if (result.ok) {
        return res.redirect('/config?tab=telegram&status=telegram_success');
    }
    return res.redirect('/config?tab=telegram&status=telegram_error&error_msg=' + encodeURIComponent(result.error || 'Error al guardar configuración de Telegram'));
});

// POST /config/telegram/test (Enviar mensaje de prueba a Telegram)
router.post('/config/telegram/test', async (req, res) => {
    const testChatId = String(req.body.test_chat_id || '').trim();
    const result = await TelegramService.sendTestAlert(testChatId);
    if (result.ok) {
        return res.redirect('/config?tab=telegram&status=telegram_test_ok');
    }
    return res.redirect('/config?tab=telegram&status=telegram_test_error&error_msg=' + encodeURIComponent(result.error || 'Fallo desconocido al conectar con Telegram'));
});

// POST /config/smtp (Guardar ajustes de motor SMTP en configuracion_general)
router.post('/config/smtp', async (req, res) => {
    const result = await WizardManager.guardarSmtpConfig(req.body);
    if (result === true) {
        return res.redirect('/config?tab=smtp&status=smtp_success');
    }
    return res.redirect('/config?tab=smtp&status=smtp_test_error&error_msg=' + encodeURIComponent(result));
});

// POST /config/smtp/test (Enviar correo de prueba SMTP)
router.post('/config/smtp/test', async (req, res) => {
    const testEmail = String(req.body.test_email || '').trim();
    if (!testEmail) {
        return res.redirect('/config?tab=smtp&status=smtp_test_error&error_msg=' + encodeURIComponent('Debes indicar un correo destinatario.'));
    }

    const result = await PasswordResetService.sendTestEmail(testEmail);
    if (result.ok) {
        return res.redirect('/config?tab=smtp&status=smtp_test_ok');
    }
    return res.redirect('/config?tab=smtp&status=smtp_test_error&error_msg=' + encodeURIComponent(result.error || 'Fallo desconocido'));
});

// POST /config y /0x-include-x0/procesar_config.php
const handleSaveConfig = async (req, res) => {
    const result = await WizardManager.guardarConfiguracion(req.body);
    if (result === true) {
        return res.redirect('/config?status=success');
    }
    return res.status(500).send(result);
};
router.post('/config', handleSaveConfig);
router.post('/0x-include-x0/procesar_config.php', handleSaveConfig);

// POST /0x-include-x0/procesar_cliente.php y /config/clientes/guardar (Crear o Editar cliente)
const handleSaveCliente = async (req, res) => {
    const result = await WizardManager.guardarCliente(req.body);
    if (result.ok) {
        const statusParam = result.mode === 'updated' ? 'client_updated' : 'client_created';
        TelegramService.sendAlert('client_changes', {
            user: req.session?.user_name || 'admin',
            url: req.body.dominio_principal,
            message: `Cliente "${req.body.nombre_empresa}" ${result.mode === 'updated' ? 'actualizado' : 'registrado'} correctamente.`
        });
        return res.redirect(`/config?tab=clientes&status=${statusParam}`);
    }
    return res.redirect('/config?tab=clientes&status=client_error&error_msg=' + encodeURIComponent(result.error || 'Error al guardar cliente'));
};
router.post('/0x-include-x0/procesar_cliente.php', handleSaveCliente);
router.post('/config/clientes/guardar', handleSaveCliente);

// POST /config/clientes/estado (Activar / Desactivar cliente manualmente)
router.post('/config/clientes/estado', async (req, res) => {
    const { id_cliente, estado } = req.body;
    const result = await WizardManager.cambiarEstadoCliente(id_cliente, estado);
    if (result.ok) {
        TelegramService.sendAlert('client_changes', {
            user: req.session?.user_name || 'admin',
            message: `El cliente ID #${id_cliente} cambió su estado a "${result.estado}".`
        });
        return res.redirect('/config?tab=clientes&status=client_status_changed');
    }
    return res.redirect('/config?tab=clientes&status=client_error&error_msg=' + encodeURIComponent(result.error || 'No se pudo cambiar el estado'));
});

// POST /config/clientes/eliminar (Eliminar si no tiene registros asociados; desactivar + alertar si tiene registros)
router.post('/config/clientes/eliminar', async (req, res) => {
    const { id_cliente } = req.body;
    const result = await WizardManager.eliminarCliente(id_cliente);

    if (!result.ok) {
        return res.redirect('/config?tab=clientes&status=client_error&error_msg=' + encodeURIComponent(result.error || 'Error al eliminar cliente'));
    }

    if (result.action === 'deactivated') {
        TelegramService.sendAlert('client_changes', {
            user: req.session?.user_name || 'admin',
            message: `Intento de borrado de "${result.nombre_empresa}": fue desactivada automáticamente por poseer ${result.count || 1} registro(s) asociado(s).`
        });
        const nameParam = encodeURIComponent(result.nombre_empresa || '');
        return res.redirect(`/config?tab=clientes&status=client_deactivated_has_records&count=${result.count || 1}&client_name=${nameParam}`);
    }

    TelegramService.sendAlert('client_changes', {
        user: req.session?.user_name || 'admin',
        message: `El cliente "${result.nombre_empresa}" fue eliminado definitivamente.`
    });
    return res.redirect('/config?tab=clientes&status=client_deleted');
});

// GET /wizard (equivalente a views/wizard.php)
router.get('/wizard', async (req, res) => {
    const config = await WizardManager.getConfig();
    const entorno = WizardManager.detectarEntorno();
    const default_language = config?.default_language || 'es';
    const lang = loadLangDict(default_language);

    res.render('wizard', {
        config: config || {},
        entorno,
        dominio: config?.dominio_ad || 'dominio.local',
        title: config?.site_title || 'Management service for Nginx',
        default_language,
        lang
    });
});

// POST /procesar.php y /wizard (creación de sitio local desde el Wizard)
const handleWizardSubmit = async (req, res) => {
    const config = await WizardManager.getConfig();
    const dominio = config?.dominio_ad || 'dominio.local';
    const wwwRoot = config?.path_www_root || '/var/www/html';
    const nombre_sitio = String(req.body.nombre_sitio || '').trim();
    const tipo_sitio = req.body.tipo_sitio || 'local';
    const url_completa = `${nombre_sitio}.${dominio}`;

    const resultado = await WizardManager.registrarSitio({
        nombre_sitio,
        url_completa,
        tipo_sitio,
        path: `${wwwRoot}/${nombre_sitio}`,
        proxy: req.body.proxy_pass_url || null
    });

    if (resultado === true) {
        TelegramService.sendAlert('site_created', {
            url: url_completa,
            user: req.session?.user_name || 'admin',
            message: `Sitio (${tipo_sitio}) registrado desde el Wizard.`
        });
    } else {
        TelegramService.sendAlert('site_load_error', {
            url: url_completa,
            user: req.session?.user_name || 'admin',
            message: 'Error al registrar sitio desde el Wizard.',
            error: resultado
        });
    }

    return res.redirect('/home');
};
router.post('/procesar.php', handleWizardSubmit);
router.post('/wizard', handleWizardSubmit);

// GET /interno (equivalente a views/interno.php)
router.get('/interno', async (req, res) => {
    const config = await InternoManager.getConfig();
    const default_language = config?.default_language || 'es';
    const lang = loadLangDict(default_language);
    const sitio_protegido = InternoManager.getSitioProtegido(req.headers.host);
    const sitios_activos = InternoManager.getSitiosActivos();

    let log_sitio_nombre = '';
    let log_contenido = '';
    if (req.query.ver_log) {
        log_sitio_nombre = String(req.query.ver_log);
        log_contenido = InternoManager.leerLogSitio(log_sitio_nombre);
    }

    res.render('interno', {
        config: config || {},
        dominio: config?.dominio_ad || 'dominio.local',
        webserver: config?.nginx_srv || 'localhost',
        title: config?.site_title || 'Management service for Nginx',
        default_language,
        lang,
        sitio_protegido,
        sitios_activos,
        mensaje: req.query.mensaje || '',
        tipo: req.query.tipo || 'info',
        log_sitio_nombre,
        log_contenido
    });
});

// POST /interno (generación de Proxy Reverso)
router.post('/interno', async (req, res) => {
    const { url, proxy_pass } = req.body;
    const nombre_sitio = String(url || '').split('.')[0] || url;

    const resultado = await WizardManager.registrarSitio({
        nombre_sitio,
        url_completa: url,
        tipo_sitio: 'proxy',
        path: null,
        proxy: proxy_pass
    });

    if (resultado === true) {
        TelegramService.sendAlert('site_created', {
            url,
            user: req.session?.user_name || 'admin',
            message: `Proxy Reverso registrado hacia ${proxy_pass}`
        });
        return res.redirect('/interno?mensaje=' + encodeURIComponent(`Sitio proxy ${url} registrado correctamente.`) + '&tipo=success');
    }
    TelegramService.sendAlert('site_load_error', {
        url,
        user: req.session?.user_name || 'admin',
        message: 'Fallo al intentar crear Proxy Reverso en /interno.',
        error: resultado
    });
    return res.redirect('/interno?mensaje=' + encodeURIComponent(resultado) + '&tipo=danger');
});

// GET /support (equivalente a views/support.php)
router.get('/support', async (req, res) => {
    const loginManager = await new LoginManager().loadConfiguration();
    const config = await WizardManager.getConfig();
    const stats = await WizardManager.getEstadisticas();
    const providers = await loginManager.getEnabledProviders();
    const metodoPrincipal = loginManager.primaryAuthMethod;
    const datosMetodo = providers.find(p => p.provider_name === metodoPrincipal) || null;

    res.render('support', {
        config: config || {},
        stats,
        dominio: config?.dominio_ad || 'Red No Configurada',
        title: config?.site_title || 'Management service for Nginx',
        defaultLanguage: loginManager.defaultLanguage || 'es',
        metodoPrincipal,
        datosMetodo
    });
});

// POST /procesar_soporte.php
router.post('/procesar_soporte.php', (req, res) => {
    return res.redirect('/support?status=sent');
});

module.exports = router;
