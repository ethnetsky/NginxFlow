const db = require('../config/db');

class LoginManager {
    constructor() {
        this.defaultLanguage = 'es';
        this.primaryAuthMethod = 'local';
        this.dbProvider = 'local';
    }

    async loadConfiguration() {
        try {
            const res = await db.query(
                'SELECT default_language, primary_auth_method, db_provider FROM configuracion_general LIMIT 1'
            );
            const config = res.rows[0];
            if (config) {
                this.defaultLanguage = config.default_language || 'es';
                this.primaryAuthMethod = config.primary_auth_method || 'local';
                this.dbProvider = config.db_provider || 'local';
            } else {
                this.defaultLanguage = 'es';
                this.primaryAuthMethod = 'local';
                this.dbProvider = 'local';
            }
        } catch (err) {
            console.error('Error cargando configuración en LoginManager:', err.message);
            this.defaultLanguage = 'es';
            this.primaryAuthMethod = 'local';
            this.dbProvider = 'local';
        }
        return this;
    }

    async getEnabledProviders() {
        try {
            const res = await db.query(
                'SELECT provider_name, display_name, icon_class FROM auth_providers WHERE is_enabled = TRUE'
            );
            return res.rows;
        } catch (err) {
            console.error('Error obteniendo auth_providers:', err.message);
            return [
                { provider_name: 'local', display_name: 'Local', icon_class: 'bi-person-lock' }
            ];
        }
    }
}

module.exports = LoginManager;
