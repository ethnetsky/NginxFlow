const { Pool } = require('pg');
const https = require('https');

const provider = (process.env.DB_PROVIDER || 'supabase').toLowerCase();
const allowFallback = process.env.DB_FALLBACK === 'true';

function createPoolConfig(type) {
    if (type === 'supabase') {
        return {
            host: process.env.SUPABASE_DB_HOST || 'aws-0-us-west-2.pooler.supabase.com',
            port: parseInt(process.env.SUPABASE_DB_PORT || '6543', 10),
            database: process.env.SUPABASE_DB_NAME || 'postgres',
            user: process.env.SUPABASE_DB_USER || 'postgres.qhmfdqaicmuagxnpdwwy',
            password: process.env.SUPABASE_DB_PASS || 'NginDB26ac3soo',
            ssl: { rejectUnauthorized: false },
            connectionTimeoutMillis: 5000
        };
    }
    return {
        host: process.env.LOCAL_DB_HOST || '172.32.0.24',
        port: parseInt(process.env.LOCAL_DB_PORT || '5432', 10),
        database: process.env.LOCAL_DB_NAME || 'IT',
        user: process.env.LOCAL_DB_USER || 'usuario_it',
        password: process.env.LOCAL_DB_PASS || 'P4s$-C0nn_DBs!',
        connectionTimeoutMillis: 5000
    };
}

const primaryPool = new Pool(createPoolConfig(provider));
const secondaryProvider = provider === 'supabase' ? 'local' : 'supabase';
const secondaryPool = allowFallback ? new Pool(createPoolConfig(secondaryProvider)) : null;

let activePool = primaryPool;
let activeProvider = provider;
let customTelegramNotifier = null;

function notifyTelegramError(errorMessage) {
    if (typeof customTelegramNotifier === 'function') {
        customTelegramNotifier(errorMessage, activeProvider);
        return;
    }

    if (process.env.TELEGRAM_NOTIFY_ON_ERROR !== 'true') return;
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!botToken || !chatId) return;

    const mensaje = `🚨 *ALERTA DE INFRAESTRUCTURA*\n\n` +
        `*Servidor:* interno.grupoamanus.local (Node.js)\n` +
        `*Error:* Fallo de conexión a PostgreSQL (${activeProvider}).\n` +
        `*Detalle:* ${String(errorMessage).substring(0, 100)}`;

    const url = `https://api.telegram.org/bot${botToken}/sendMessage?chat_id=${chatId}&text=${encodeURIComponent(mensaje)}&parse_mode=Markdown`;
    https.get(url, () => {}).on('error', () => {});
}

function isConnectionError(err) {
    if (!err) return false;
    // Códigos de error de red/conexión en Node.js y PostgreSQL (Clase 08 = Connection Exception, 57P = Operator Intervention, 28 = Invalid Auth)
    const netCodes = ['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'EHOSTUNREACH', 'ECONNRESET', '57P01', '57P02', '57P03'];
    if (err.code && (netCodes.includes(err.code) || String(err.code).startsWith('08') || String(err.code).startsWith('28'))) {
        return true;
    }
    const msg = String(err.message || '').toLowerCase();
    return msg.includes('connect') || msg.includes('timeout') || msg.includes('terminated') || msg.includes('tenant or user not found');
}

async function query(text, params = []) {
    try {
        return await activePool.query(text, params);
    } catch (err) {
        console.error(`[DB Error - ${activeProvider}]:`, err.message);

        // Solo notificamos a Telegram y hacemos fallback de servidor si es un fallo real de conexión/red
        if (isConnectionError(err)) {
            notifyTelegramError(err.message);

            if (allowFallback && secondaryPool && activePool === primaryPool) {
                try {
                    console.warn(`[DB Fallback]: Intentando conectar con proveedor secundario (${secondaryProvider})...`);
                    const res = await secondaryPool.query(text, params);
                    activePool = secondaryPool;
                    activeProvider = secondaryProvider;
                    return res;
                } catch (fallbackErr) {
                    console.error(`[DB Fallback Error - ${secondaryProvider}]:`, fallbackErr.message);
                }
            }
        }
        throw err;
    }
}

module.exports = {
    query,
    getActiveProvider: () => activeProvider,
    setTelegramNotifier: (fn) => { customTelegramNotifier = fn; },
    testConnection: async () => {
        try {
            const res = await activePool.query('SELECT current_database() AS db, inet_server_addr() AS ip');
            console.log(`✅ [DB Conectada - ${activeProvider.toUpperCase()}]: Base "${res.rows[0].db}" lista.`);
            return true;
        } catch (err) {
            console.error(`❌ [Fallo de conexión inicial a ${activeProvider.toUpperCase()}]:`, err.message);
            return false;
        }
    }
};
