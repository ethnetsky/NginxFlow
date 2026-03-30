document.addEventListener('DOMContentLoaded', function () {
    const steps = document.querySelectorAll('.wizard-step');
    const indicators = document.querySelectorAll('.step-indicator');
    let currentStep = 1;

    /**
     * Navegación entre pasos con lógica de bifurcación
     */
    window.goToStep = function (step) {
        // 1. Validación de campos obligatorios antes de avanzar
        if (step > currentStep && !validateCurrentStep()) return;

        // 2. Intercepción para Proxy Reverso (Redirección física)
        if (currentStep === 1 && step === 2) {
            const radioProxy = document.querySelector('input[name="tipo_sitio"]:checked');
            if (radioProxy && radioProxy.value === 'proxy') {
                // Obtenemos el idioma desde la URL amigable (ej: /es/wizard.php)
                const pathArray = window.location.pathname.split('/');
                const currentLang = pathArray[1] || 'es';
                
                // Redirección total: esto evita que se encimen las pantallas
                window.location.href = `/${currentLang}/interno.php`;
                return; 
            }
        }

        // 3. Navegación normal para Sitio Local
        steps.forEach(s => s.classList.add('d-none'));
        const nextStep = document.getElementById('step-' + step);
        if (nextStep) {
            nextStep.classList.remove('d-none');
        }

        // 4. Actualizar indicadores visuales de pasos
        indicators.forEach((ind, idx) => {
            const stepNum = idx + 1;
            ind.classList.remove('active', 'btn-primary', 'btn-success', 'btn-secondary');
            
            if (stepNum === step) {
                ind.classList.add('active', 'btn-primary');
            } else if (stepNum < step) {
                ind.classList.add('btn-success');
            } else {
                ind.classList.add('btn-secondary');
            }
        });

        currentStep = step;
        if (step === 3) updateSummary();
    };

    function validateCurrentStep() {
        const activeStep = document.getElementById('step-' + currentStep);
        const inputs = activeStep.querySelectorAll('input[required]');
        let valid = true;
        inputs.forEach(input => {
            if (!input.value.trim()) {
                input.classList.add('is-invalid');
                valid = false;
            } else {
                input.classList.remove('is-invalid');
            }
        });
        return valid;
    }

    function updateSummary() {
        const tipo = document.querySelector('input[name="tipo_sitio"]:checked').value;
        const nombre = document.querySelector('input[name="nombre_sitio"]').value;
        const dominio = document.getElementById('ad_domain_display').innerText;
        document.getElementById('summary-content').innerHTML = `
            <div class="alert alert-secondary">
                <ul class="mb-0">
                    <li><strong>Tipo:</strong> ${tipo.toUpperCase()}</li>
                    <li><strong>URL:</strong> ${nombre}${dominio}</li>
                    <li><strong>Destino:</strong> Directorio Local (/var/www/html/${nombre})</li>
                </ul>
            </div>`;
    }

    /**
     * Previsualización de Nginx (Solo para flujo Local)
     */
    window.showNginxPreview = function() {
        const tipo = document.querySelector('input[name="tipo_sitio"]:checked').value;
        const nombre = document.querySelector('input[name="nombre_sitio"]').value;
        const dominio = document.getElementById('ad_domain_display').innerText;
        const urlCompleta = nombre + dominio;
        let configText = `server {\n    listen 80;\n    server_name ${urlCompleta};\n\n`;
        if (tipo === 'local') {
            configText += `    root /var/www/html/${nombre};\n`;
            configText += `    index index.php index.html;\n\n`;
            configText += `    location / {\n`;
            configText += `        try_files $uri $uri/ =404;\n`;
            configText += `    }\n\n`;
            configText += `    location ~ \\.php$ {\n`;
            configText += `        include snippets/fastcgi-php.conf;\n`;
            configText += `        fastcgi_pass unix:/var/run/php/php8.4-fpm.sock;\n`;
            configText += `    }\n`;
        } else {
            const proxyUrl = document.querySelector('input[name="proxy_pass_url"]').value || 'http://127.0.0.1:8080';
            configText += `    location / {\n`;
            configText += `        proxy_pass ${proxyUrl};\n`;
            configText += `        include proxy_params;\n`;
            configText += `        proxy_http_version 1.1;\n`;
            configText += `        proxy_set_header Upgrade $http_upgrade;\n`;
            configText += `        proxy_set_header Connection "upgrade";\n`;
            configText += `    }\n`;
        }
		configText += `    access_log /var/log/nginx/${nombre}_access.log;\n`;
        configText += `    error_log /var/log/nginx/${nombre}_error.log;\n`;
        configText += `}`;
        document.getElementById('nginxConfigPreview').textContent = configText;
        const modalElement = document.getElementById('previewModal');
        const modalInstance = new bootstrap.Modal(modalElement);
        modalInstance.show();
    };

});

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