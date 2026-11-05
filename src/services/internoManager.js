const fs = require('fs');
const path = require('path');
const db = require('../config/db');

class InternoManager {
    static async getConfig() {
        try {
            const res = await db.query(`
                SELECT dominio_ad, dc_hostname, ip_dns_primario, ip_dns_secundario, ip_dns_terciario, 
                       ip_dns_cuaternario, ip_dns_quinternario, path_www_root, nginx_srv, site_title, default_language 
                FROM configuracion_general 
                LIMIT 1
            `);
            return res.rows[0] || null;
        } catch (err) {
            console.error('Error obteniendo getConfig en InternoManager:', err.message);
            return null;
        }
    }

    static getSitioProtegido(hostHeader = 'localhost') {
        const hostSolo = String(hostHeader).split(':')[0];
        return hostSolo.replace(/[.-]/g, '_');
    }

    static getSitiosActivos(rutaEnabled = '/etc/nginx/sites-enabled/') {
        try {
            if (fs.existsSync(rutaEnabled)) {
                return fs.readdirSync(rutaEnabled).filter(f => !f.startsWith('.'));
            }
        } catch (err) {
            console.error('Error leyendo sitios activos:', err.message);
        }
        return [];
    }

    static leerLogSitio(sitioNombre) {
        if (!sitioNombre) return '';
        const safeName = path.basename(sitioNombre).replace(/[^a-zA-Z0-9._-]/g, '_');
        const posiblesLogs = [
            `/var/log/nginx/${safeName}_error.log`,
            `/var/log/nginx/${safeName}_access.log`,
            path.join(__dirname, '../../../accesos.log')
        ];

        for (const logPath of posiblesLogs) {
            try {
                if (fs.existsSync(logPath)) {
                    return fs.readFileSync(logPath, 'utf8');
                }
            } catch (err) {
                // Continuar al siguiente
            }
        }
        return `No se encontraron archivos de log para ${safeName}.`;
    }
}

module.exports = InternoManager;
