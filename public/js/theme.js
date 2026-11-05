function toggleTheme() {
    const htmlElement = document.documentElement;
    const themeIcon = document.getElementById('themeIcon');
    // Seleccionamos todos los logos que tengan la clase 'logo-theme'
    const logos = document.querySelectorAll('.logo-theme');

    const currentTheme = htmlElement.getAttribute('data-bs-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';

    htmlElement.setAttribute('data-bs-theme', newTheme);

    if (newTheme === 'dark') {
        themeIcon.classList.replace('bi-moon-stars-fill', 'bi-sun-fill');
        logos.forEach(logo => logo.src = '/public/img/logo_dark.png');
    } else {
        themeIcon.classList.replace('bi-sun-fill', 'bi-moon-stars-fill');
        logos.forEach(logo => logo.src = '/public/img/logo_light.png');
    }

    localStorage.setItem('theme', newTheme);
}

// Inicialización al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    const logos = document.querySelectorAll('.logo-theme');
    const themeIcon = document.getElementById('themeIcon');

    document.documentElement.setAttribute('data-bs-theme', savedTheme);

    if (savedTheme === 'dark') {
        if (themeIcon) themeIcon.classList.replace('bi-moon-stars-fill', 'bi-sun-fill');
        logos.forEach(logo => logo.src = '/public/img/logo_dark.png');
    } else {
        logos.forEach(logo => logo.src = '/public/img/logo_light.png');
    }
});
