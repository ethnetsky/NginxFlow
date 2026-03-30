/**
* Manejo de Ayuda (Modales dinámicos)
*/
window.showHelp = function(key) {
	if (typeof helpTranslations !== 'undefined' && helpTranslations[key]) {
		const data = helpTranslations[key];
		document.getElementById('helpTitle').innerText = data.title;
		document.getElementById('helpBody').innerHTML = data.body;
		const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('helpModal'));
		modal.show();
	}
};

// Inicializar tooltips de Bootstrap para los iconos de ayuda
document.addEventListener('DOMContentLoaded', function() {
    var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
});

// Usamos el objeto de Bootstrap para manejar modales
let bootstrapPreviewModal;

document.addEventListener('DOMContentLoaded', function() {
    bootstrapPreviewModal = new bootstrap.Modal(document.getElementById('previewModal'));
});

function previewConfig() {
    const url = document.getElementById('url').value || 'url.dominio.local';
    const proxy = document.getElementById('proxy_pass').value || 'http://127.0.0.1:8080';
    const maxBody = document.getElementById('max_body').value || '10M';
    const timeout = document.getElementById('timeout').value || '60';
    const logNombre = url.replace(/\./g, '_');

    const config = `server {
    listen 80;
    server_name ${url};

    access_log /var/log/nginx/${logNombre}_access.log;
    error_log /var/log/nginx/${logNombre}_error.log;

    location / {
        proxy_pass ${proxy};
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";

        client_max_body_size ${maxBody};
        proxy_connect_timeout ${timeout}s;
        proxy_send_timeout ${timeout}s;
        proxy_read_timeout ${timeout}s;
    }
}`;
    document.getElementById('previewTerminal').textContent = config;
    bootstrapPreviewModal.show();
}

function mostrarEspera() {
    // Usamos d-flex en lugar de display: flex para Bootstrap
    document.getElementById('loadingOverlay').classList.remove('d-none');
    document.getElementById('loadingOverlay').classList.add('d-flex');
}

document.getElementById('proxyForm').addEventListener('submit', function() {
    mostrarEspera();
});

/**
 * Lógica para detectar y mostrar el modal de logs automáticamente
 */
document.addEventListener('DOMContentLoaded', function() {
    // 1. Buscamos el elemento en el DOM
    const logModalEl = document.getElementById('logModal');

    // 2. Verificamos si el modal existe y si PHP indicó que debe mostrarse
    if (logModalEl && logModalEl.getAttribute('data-php-show') === 'true') {
        
        // Inicializamos el modal de Bootstrap
        const bootstrapLogModal = new bootstrap.Modal(logModalEl, {
            backdrop: 'static', // Obliga a usar los botones de cierre para limpiar la URL
            keyboard: false
        });

        // Lo mostramos automáticamente
        bootstrapLogModal.show();
    }
});

function confirmarEliminacion(url) {
    if (confirm('¿Estás seguro de eliminar ' + url + '?')) {
        mostrarEspera();
        window.location.href = '?eliminar=' + url;
    }
}
