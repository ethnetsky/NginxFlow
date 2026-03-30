document.addEventListener('DOMContentLoaded', function () {
    const steps = document.querySelectorAll('.wizard-step');
    const indicators = document.querySelectorAll('.step-indicator');
    let currentStep = 1;
    window.goToStep = function (step) {
        if (step > currentStep && !validateCurrentStep()) return;

        steps.forEach(s => s.classList.add('d-none'));
        document.getElementById('step-' + step).classList.remove('d-none');
        indicators.forEach((ind, idx) => {
            if (idx + 1 === step) ind.classList.add('active', 'btn-primary');
            else if (idx + 1 < step) ind.classList.replace('btn-primary', 'btn-success');
        });
        currentStep = step;
        updateSummary();
    };
    function validateCurrentStep() {
        const activeStep = document.getElementById('step-' + currentStep);
        const inputs = activeStep.querySelectorAll('input[required]');
        let valid = true;
        inputs.forEach(input => {
            if (!input.value) {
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
            <ul class="list-group list-group-flush">
                <li class="list-group-item"><strong>Tipo:</strong> ${tipo.toUpperCase()}</li>
                <li class="list-group-item"><strong>URL:</strong> ${nombre}${dominio}</li>
                <li class="list-group-item"><strong>Destino:</strong> ${tipo === 'proxy' ? document.querySelector('input[name="proxy_pass_url"]').value : 'Directorio Local'}</li>
            </ul>`;
    }
    document.querySelectorAll('input[name="tipo_sitio"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            const isProxy = e.target.value === 'proxy';
            document.getElementById('section-proxy').classList.toggle('d-none', !isProxy);
            document.getElementById('section-local').classList.toggle('d-none', isProxy);
        });
    });
});
document.addEventListener('DOMContentLoaded', function () {
    const steps = document.querySelectorAll('.wizard-step');
    const indicators = document.querySelectorAll('.step-indicator');
    let currentStep = 1;
    window.goToStep = function (step) {
        steps.forEach(s => s.classList.add('d-none'));
        document.getElementById('step-' + step).classList.remove('d-none');
        indicators.forEach((ind, idx) => {
            if (idx + 1 === step) {
                ind.classList.add('btn-primary');
                ind.classList.remove('btn-secondary');
            } else if (idx + 1 < step) {
                ind.classList.add('btn-success');
                ind.classList.remove('btn-primary', 'btn-secondary');
            }
        });
        currentStep = step;
        if(step === 3) updateSummary();
    };
    function updateSummary() {
        const tipo = document.querySelector('input[name="tipo_sitio"]:checked').value;
        const nombre = document.querySelector('input[name="nombre_sitio"]').value;
        const dominio = document.getElementById('ad_domain_display').innerText;
        document.getElementById('summary-content').innerHTML = `
            <div class="alert alert-secondary">
                <strong>Tipo:</strong> ${tipo.toUpperCase()}<br>
                <strong>URL:</strong> ${nombre}${dominio}<br>
                <strong>Destino:</strong> ${tipo === 'proxy' ? document.querySelector('input[name="proxy_pass_url"]').value : 'Directorio Local'}
            </div>`;
    }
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
    document.querySelectorAll('input[name="tipo_sitio"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            const isProxy = e.target.value === 'proxy';
            document.getElementById('section-proxy').classList.toggle('d-none', !isProxy);
            document.getElementById('section-local').classList.toggle('d-none', isProxy);
        });
    });
});

function showHelp(key) {
    const data = helpTranslations[key];
    if (data) {
        document.getElementById('helpTitle').innerText = data.title;
        document.getElementById('helpBody').innerHTML = data.body;
        const modalElement = document.getElementById('helpModal');
        const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
        modal.show();
    }
}
function irAlSiguientePaso() {
    const tipoSitio = document.querySelector('input[name="tipo_sitio"]:checked').value;
    if (tipoSitio === 'proxy') {
        window.location.href = `/${currentLang}/interno.php`;
    } else {
        mostrarStep(2); 
    }
}