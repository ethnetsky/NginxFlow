const crypto = require('crypto');

const ENCRYPTION_METHOD = 'aes-256-cbc';

function getKey() {
    const rawKey = process.env.ENCRYPTION_KEY || 'TU_LLAVE_GENERADA_AQUÍ';
    // Aseguramos 32 bytes exactos para AES-256-CBC mediante hash SHA-256
    return crypto.createHash('sha256').update(String(rawKey)).digest();
}

class SecurityHelper {
    static encrypt(data) {
        if (!data) return '';
        const key = getKey();
        const ivLength = 16;
        const iv = crypto.randomBytes(ivLength);
        const cipher = crypto.createCipheriv(ENCRYPTION_METHOD, key, iv);
        const encrypted = Buffer.concat([cipher.update(String(data), 'utf8'), cipher.final()]);
        // Retornamos IV + datos encriptados codificados en Base64 (igual que en PHP)
        return Buffer.concat([iv, encrypted]).toString('base64');
    }

    static decrypt(data) {
        if (!data) return '';
        const key = getKey();
        const raw = Buffer.from(String(data), 'base64');
        const ivLength = 16;
        const iv = raw.subarray(0, ivLength);
        const encrypted = raw.subarray(ivLength);
        const decipher = crypto.createDecipheriv(ENCRYPTION_METHOD, key, iv);
        const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
        return decrypted.toString('utf8');
    }
}

module.exports = SecurityHelper;
