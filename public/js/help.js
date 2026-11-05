window.currentTranslations = {};

async function applyLanguage2(lang) {
    try {
        const response2 = await fetch(`/public/lang/${lang}.json`);
        if (!response2.ok) throw new Error('Archivo de idioma no encontrado');
        const data = await response2.json();
        window.currentTranslations = data;
    } catch (error) {
        console.error("Error en traducción ayudas:", error);
    }
}

function changeLanguage(lang) {
    applyLanguage2(lang);
}

document.addEventListener('DOMContentLoaded', () => {
    // Prioridad: 1. Atributo lang del HTML (desde PHP), 2. LocalStorage, 3. 'es'
    const initialLang = document.documentElement.lang || localStorage.getItem('preferredLanguage') || 'es';
    applyLanguage2(initialLang);
});