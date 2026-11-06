require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');
const db = require('./src/config/db');
const TelegramService = require('./src/services/telegramService');
const routes = require('./src/routes');

const app = express();
const PORT = process.env.PORT;
const APP_URL = process.env.APP_URL;

// Motor de plantillas EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middlewares de parseo de formularios y JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Archivos estáticos (soportando tanto /public/... como rutas directas a /css, /js, /img, /lang)
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname, 'public')));

// Manejo de sesiones (equivalente a session_start() de PHP)
app.use(session({
    secret: process.env.SESSION_SECRET || 'NginxFlow_SuperSecret_Session_Key_2026',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 8 // 8 horas
    }
}));

// Rutas de la aplicación
app.use('/', routes);

// Manejador 404 (equivalente al else final de index.php)
app.use((req, res) => {
    res.status(404).send('Página no encontrada (404)');
});

// Manejador global de errores al cargar el sitio / rutas (500)
app.use((err, req, res, next) => {
    console.error('❌ [Error al cargar el sitio]:', err.message);
    TelegramService.sendAlert('site_load_error', {
        url: `${req.method} ${req.originalUrl}`,
        ip: req.ip || req.socket?.remoteAddress,
        user: req.session?.user_name || 'Anónimo',
        message: 'Excepción no controlada al cargar la vista o ruta.',
        error: err.message
    });
    if (!res.headersSent) {
        res.status(500).send('Error interno al cargar el sitio (500)');
    }
});

app.listen(PORT, async () => {
    console.log(`🚀 NginxFlow (Node.js) ejecutándose en ${APP_URL}`);
    const connected = await db.testConnection();
    if (connected) {
        await TelegramService.getConfig(true);
    }
});
