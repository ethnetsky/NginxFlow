// js/config.js

function showHelp(key) {
    const translations = window.currentTranslations || {};

    const titleText = translations[`config_help_${key}_title`] || `Ayuda: ${key}`;
    const bodyContent = translations[`config_help_${key}_body`] || "Error: No se pudieron cargar las traducciones.";

    const modalElement = document.getElementById('helpModal');
    const modalTitle = document.getElementById('helpModalLabel');
    const modalBody = modalElement ? modalElement.querySelector('.modal-body') : null;

    if (modalTitle && modalBody) {
        modalTitle.innerHTML = `<i class="bi bi-info-circle me-2"></i>${titleText}`;
        modalBody.innerHTML = bodyContent;

        modalElement.removeAttribute('aria-hidden');
        modalElement.removeAttribute('inert');

        let bsModal = bootstrap.Modal.getInstance(modalElement);
        if (!bsModal) {
            bsModal = new bootstrap.Modal(modalElement);
        }
        bsModal.show();
    }
}

function toggleKeyVisibility() {
    const keyArea = document.getElementById('ssl_key_content');
    const btn = document.getElementById('btn-toggle-key');
    if (!keyArea.classList.contains('text-security-blur')) {
        keyArea.classList.add('text-security-blur');
        btn.innerHTML = '<i class="bi bi-eye me-1" data-translate="config_c_regis_cert_origin_hide"></i>';
    } else {
        keyArea.classList.remove('text-security-blur');
        btn.innerHTML = '<i class="bi bi-eye-slash me-1" data-translate="config_c_regis_cert_origin_hide"></i>';
    }
}

function toggleSmtpPass() {
    const passInput = document.getElementById('smtp_pass');
    const icon = document.getElementById('smtpPassIcon');
    if (!passInput) return;

    if (passInput.type === 'password') {
        passInput.type = 'text';
        if (icon) icon.classList.replace('bi-eye', 'bi-eye-slash');
    } else {
        passInput.type = 'password';
        if (icon) icon.classList.replace('bi-eye-slash', 'bi-eye');
    }
}

function toggleTelegramToken() {
    const tokenInput = document.getElementById('telegram_bot_token');
    const icon = document.getElementById('telegramTokenIcon');
    if (!tokenInput) return;

    if (tokenInput.type === 'password') {
        tokenInput.type = 'text';
        if (icon) icon.classList.replace('bi-eye', 'bi-eye-slash');
    } else {
        tokenInput.type = 'password';
        if (icon) icon.classList.replace('bi-eye-slash', 'bi-eye');
    }
}

function applySmtpPreset(preset) {
    const hostInput = document.getElementById('smtp_host');
    const portInput = document.getElementById('smtp_port');
    const secureSelect = document.getElementById('smtp_secure');

    if (!hostInput || !portInput || !secureSelect) return;

    if (preset === 'gmail') {
        hostInput.value = 'smtp.gmail.com';
        portInput.value = '587';
        secureSelect.value = 'tls';
    } else if (preset === 'gmail_relay') {
        hostInput.value = 'smtp-relay.gmail.com';
        portInput.value = '587';
        secureSelect.value = 'tls';
    } else if (preset === 'office365') {
        hostInput.value = 'smtp.office365.com';
        portInput.value = '587';
        secureSelect.value = 'tls';
    } else if (preset === 'ses') {
        portInput.value = '587';
        secureSelect.value = 'tls';
    }
}

function updateCloudflareVisibility() {
    const dnsSelect = document.getElementById('proveedor_dns_select');
    const cfFields = document.getElementById('cloudflare_fields');
    if (!dnsSelect || !cfFields) return;

    if (dnsSelect.value === 'cloudflare') {
        cfFields.style.display = 'block';
    } else {
        cfFields.style.display = 'none';
    }
}

function openNewClientModal() {
    const form = document.getElementById('formAddClient');
    if (form) form.reset();

    const idInput = document.getElementById('client_id_input');
    if (idInput) idInput.value = '';

    const titleText = document.getElementById('modalClienteTitleText');
    const icon = document.getElementById('modalClienteIcon');
    const translations = window.currentTranslations || {};

    if (titleText) {
        titleText.textContent = translations.config_c_register_title || '  Registrar Nuevo Cliente';
    }
    if (icon) {
        icon.className = 'bi bi-building-add me-2';
    }

    const estadoSelect = document.getElementById('client_estado_select');
    if (estadoSelect) estadoSelect.value = 'activo';

    const dnsSelect = document.getElementById('proveedor_dns_select');
    if (dnsSelect) dnsSelect.value = 'local';

    const cdnCheck = document.getElementById('usar_cdn');
    if (cdnCheck) cdnCheck.checked = true;

    const tokenHint = document.getElementById('cf_token_saved_hint');
    const keyHint = document.getElementById('ssl_key_saved_hint');
    if (tokenHint) tokenHint.classList.add('d-none');
    if (keyHint) keyHint.classList.add('d-none');

    updateCloudflareVisibility();

    const modalEl = document.getElementById('modalNuevoCliente');
    if (modalEl) {
        const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
        modal.show();
    }
}

function openEditClientModal(btn) {
    if (!btn) return;
    const d = btn.dataset;

    const idInput = document.getElementById('client_id_input');
    const nombreInput = document.getElementById('client_nombre_empresa');
    const cuitInput = document.getElementById('client_cuit_tax_id');
    const estadoSelect = document.getElementById('client_estado_select');
    const emailInput = document.getElementById('client_email_contacto');
    const telInput = document.getElementById('client_telefono');
    const domInput = document.getElementById('client_dominio_principal');
    const dnsSelect = document.getElementById('proveedor_dns_select');
    const cdnCheck = document.getElementById('usar_cdn');
    const tokenInput = document.getElementById('client_cf_api_token');
    const zoneInput = document.getElementById('client_cf_zone_id');
    const certInput = document.getElementById('client_ssl_cert_content');
    const keyInput = document.getElementById('ssl_key_content');
    const tokenHint = document.getElementById('cf_token_saved_hint');
    const keyHint = document.getElementById('ssl_key_saved_hint');

    if (idInput) idInput.value = d.id || '';
    if (nombreInput) nombreInput.value = d.nombre || '';
    if (cuitInput) cuitInput.value = d.cuit || '';
    if (estadoSelect) estadoSelect.value = d.estado === 'inactivo' ? 'inactivo' : 'activo';
    if (emailInput) emailInput.value = d.email || '';
    if (telInput) telInput.value = d.telefono || '';
    if (domInput) domInput.value = d.dominio || '';
    if (dnsSelect) dnsSelect.value = d.proveedor === 'cloudflare' ? 'cloudflare' : 'local';
    if (cdnCheck) cdnCheck.checked = d.cdn === '1';
    if (zoneInput) zoneInput.value = d.zone || '';
    if (certInput) certInput.value = d.cert || '';

    if (tokenInput) tokenInput.value = '';
    if (keyInput) keyInput.value = '';

    if (tokenHint) {
        tokenHint.classList.toggle('d-none', d.hastoken !== '1');
    }
    if (keyHint) {
        keyHint.classList.toggle('d-none', d.haskey !== '1');
    }

    const titleText = document.getElementById('modalClienteTitleText');
    const icon = document.getElementById('modalClienteIcon');
    const translations = window.currentTranslations || {};

    if (titleText) {
        titleText.textContent = translations.config_c_edit_title || '  Editar Cliente';
    }
    if (icon) {
        icon.className = 'bi bi-pencil-square me-2';
    }

    updateCloudflareVisibility();

    const modalEl = document.getElementById('modalNuevoCliente');
    if (modalEl) {
        const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
        modal.show();
    }
}

function openDeleteClientModal(btn) {
    if (!btn) return;
    const d = btn.dataset;
    const sitiosCount = parseInt(d.sitios || '0', 10);

    const idInput = document.getElementById('delete_client_id');
    const nameEl = document.getElementById('delete_client_name');
    const domEl = document.getElementById('delete_client_domain');
    const countEl = document.getElementById('delete_client_records_count');
    const warnHasRecords = document.getElementById('delete_warning_has_records');
    const confirmNoRecords = document.getElementById('delete_confirm_no_records');
    const headerEl = document.getElementById('deleteModalHeader');
    const titleEl = document.getElementById('deleteModalTitle');
    const submitBtn = document.getElementById('deleteModalSubmitBtn');

    if (idInput) idInput.value = d.id || '';
    if (nameEl) nameEl.textContent = d.nombre || '';
    if (domEl) domEl.textContent = d.dominio || '';
    if (countEl) countEl.textContent = String(sitiosCount);

    if (sitiosCount > 0) {
        if (warnHasRecords) warnHasRecords.classList.remove('d-none');
        if (confirmNoRecords) confirmNoRecords.classList.add('d-none');
        if (headerEl) {
            headerEl.classList.remove('bg-danger', 'text-white');
            headerEl.classList.add('bg-warning', 'text-dark');
        }
        if (titleEl) {
            titleEl.innerHTML = '<i class="bi bi-exclamation-triangle-fill me-2"></i>Desactivar Empresa con Registros';
        }
        if (submitBtn) {
            submitBtn.className = 'btn btn-warning text-dark fw-bold btn-sm';
            submitBtn.innerHTML = '<i class="bi bi-pause-circle-fill me-1"></i>Entendido, Desactivar Empresa';
        }
    } else {
        if (warnHasRecords) warnHasRecords.classList.add('d-none');
        if (confirmNoRecords) confirmNoRecords.classList.remove('d-none');
        if (headerEl) {
            headerEl.classList.remove('bg-warning', 'text-dark');
            headerEl.classList.add('bg-danger', 'text-white');
        }
        if (titleEl) {
            titleEl.innerHTML = '<i class="bi bi-trash3-fill me-2"></i>Eliminar Cliente';
        }
        if (submitBtn) {
            submitBtn.className = 'btn btn-danger btn-sm';
            submitBtn.innerHTML = '<i class="bi bi-trash-fill me-1"></i>Eliminar Definitivamente';
        }
    }

    const modalEl = document.getElementById('modalEliminarCliente');
    if (modalEl) {
        const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
        modal.show();
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const alertElement = document.getElementById('status-alert');
    
    if (alertElement) {
        setTimeout(function() {
            const bsAlert = new bootstrap.Alert(alertElement);
            bsAlert.close();
            
            const urlParams = new URLSearchParams(window.location.search);
            const tabParam = urlParams.get('tab');
            const cleanUrl = window.location.protocol + "//" + window.location.host + window.location.pathname +
                (tabParam ? `?tab=${encodeURIComponent(tabParam)}` : '');
            window.history.replaceState({ path: cleanUrl }, '', cleanUrl);
        }, 7000);
    }
    
    const dnsSelect = document.getElementById('proveedor_dns_select');
    if (dnsSelect) {
        dnsSelect.addEventListener('change', updateCloudflareVisibility);
    }
});
