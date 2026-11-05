const translations = {
    es: {
        error_empty_fields: "Por favor, completa todos los campos.",
        error_account_disabled: "Tu cuenta está desactivada. Contacta al administrador.",
        error_invalid_credentials: "Correo o contraseña incorrectos.",
        error_server_error: "Error en el servidor. Intenta más tarde.",
        error_password_mismatch: "Las contraseñas no coinciden.",
        error_password_short: "La contraseña debe tener al menos 6 caracteres.",
        error_invalid_token: "El enlace de recuperación es inválido o ha expirado.",
        success_password_reset: "¡Contraseña actualizada con éxito! Ya puedes iniciar sesión.",
        success_reset_email_sent: "Si el correo existe, te hemos enviado el enlace de recuperación."
    },
    en: {
        error_empty_fields: "Please fill in all fields.",
        error_account_disabled: "Your account is disabled. Contact support.",
        error_invalid_credentials: "Invalid email or password.",
        error_server_error: "Server error. Please try again later.",
        error_password_mismatch: "Passwords do not match.",
        error_password_short: "Password must be at least 6 characters long.",
        error_invalid_token: "The recovery link is invalid or has expired.",
        success_password_reset: "Password updated successfully! You can now log in.",
        success_reset_email_sent: "If the email exists, we have sent a recovery link."
    }
};

window.currentTranslations = {}; // Variable global única

async function applyLanguage(lang) {
    try {
        const response = await fetch(`/public/lang/${lang}.json`);
        if (!response.ok) throw new Error('No se encontró el archivo');

        const data = await response.json();
        window.currentTranslations = data; // Guardamos para los modales de ayuda

        document.documentElement.lang = lang;
        localStorage.setItem('preferredLanguage', lang);

        // Traducir elementos estáticos
        const elements = document.querySelectorAll('[data-translate]');
        elements.forEach(element => {
            const key = element.getAttribute('data-translate');
            if (data[key]) {
                if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                    element.placeholder = data[key];
                } else {
                    element.innerHTML = data[key];
                }
            }
        });
    } catch (error) {
        console.error("Error crítico en traducción:", error);
    }
}

function changeLanguage(lang) {
    applyLanguage(lang);
}

// Función global para mostrar Toasts
function showToast(titleKey, messageKey, type = 'warning') {
    const title = (translations[document.documentElement.lang] && translations[document.documentElement.lang][titleKey]) || titleKey;
    const message = (translations[document.documentElement.lang] && translations[document.documentElement.lang][messageKey]) || messageKey;

    const container = document.querySelector('.toast-container');
    if (!container) return;

    const iconMap = {
        'success': 'bi-check-circle-fill',
        'warning': 'bi-exclamation-triangle-fill',
        'error': 'bi-x-circle-fill'
    };

    const icon = iconMap[type] || iconMap['warning'];
    const toastClass = `toast-${type}`;

    const toastHTML = `
        <div class="toast toast-glass ${toastClass} mb-3" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="toast-header bg-transparent border-0 text-reset d-flex align-items-center">
                <i class="bi ${icon} me-2"></i>
                <strong class="me-auto text-uppercase" style="letter-spacing: 1.5px; font-size: 0.75rem;">${title}</strong>
                <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
            <div class="toast-body py-3" style="font-weight: 500;">
                ${message}
            </div>
        </div>
    `;

    container.insertAdjacentHTML('beforeend', toastHTML);
    const toastElement = container.lastElementChild;
    toastElement.classList.remove('fade');

    const bsToast = new bootstrap.Toast(toastElement, {
        delay: 10000,
        autohide: true
    });
    bsToast.show();
}

document.addEventListener('DOMContentLoaded', () => {
    const savedLang = localStorage.getItem('preferredLanguage');
    const htmlLang = document.documentElement.lang;
    const initialLang = savedLang || htmlLang || 'es';
    applyLanguage(initialLang);

    const urlParams = new URLSearchParams(window.location.search);

    if (urlParams.has('error')) {
        const errorType = urlParams.get('error');

        const errorMap = {
            'invalid_credentials': 'error_invalid_credentials',
            'empty_fields': 'error_empty_fields',
            'account_disabled': 'error_account_disabled',
            'password_mismatch': 'error_password_mismatch',
            'password_short': 'error_password_short',
            'invalid_token': 'error_invalid_token'
        };

        const severityMap = {
            'invalid_credentials': 'error',
            'empty_fields': 'warning',
            'account_disabled': 'error',
            'password_mismatch': 'warning',
            'password_short': 'warning',
            'invalid_token': 'error'
        };

        const translationKey = errorMap[errorType] || 'error_server_error';
        const toastType = severityMap[errorType] || 'error';

        const activeLang = localStorage.getItem('preferredLanguage') || 'es';

        setTimeout(() => {
            const message = (translations[activeLang] && translations[activeLang][translationKey])
                ? translations[activeLang][translationKey]
                : "Ocurrió un error al procesar la solicitud.";

            showToast('ATENCIÓN', message, toastType);

            const cleanUrl = window.location.protocol + "//" + window.location.host + window.location.pathname +
                (urlParams.has('token') ? `?token=${encodeURIComponent(urlParams.get('token'))}` : '');
            window.history.replaceState({ path: cleanUrl }, '', cleanUrl);
        }, 500);
    }

    if (urlParams.has('status')) {
        const statusType = urlParams.get('status');
        const statusMap = {
            'password_reset': 'success_password_reset',
            'reset_sent': 'success_reset_email_sent'
        };
        const translationKey = statusMap[statusType];
        if (translationKey) {
            const activeLang = localStorage.getItem('preferredLanguage') || 'es';
            setTimeout(() => {
                const message = (translations[activeLang] && translations[activeLang][translationKey])
                    ? translations[activeLang][translationKey]
                    : "Operación completada con éxito.";
                showToast(activeLang === 'en' ? 'SUCCESS' : 'ÉXITO', message, 'success');
                const cleanUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
                window.history.replaceState({ path: cleanUrl }, '', cleanUrl);
            }, 500);
        }
    }
});
