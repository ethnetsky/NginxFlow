// js/config.js

const helpContent = {
    'dominio': {
        title: 'Dominio de Active Directory',
        body: 'Es el nombre de la zona DNS interna (ej: <strong>grupoamanus.local</strong>). Se utiliza para conformar las URLs de los nuevos sitios.'
    },
    'hostname_ad': {
        title: 'Hostname del Controlador de Dominio',
        body: 'Nombre NetBIOS del servidor que tiene el rol de Active Directory (ej: <strong>SRV-DC01</strong>). Es necesario para la ejecución de comandos remotos de gestión.'
    },
    'dns_servidores': {
        title: 'Servidores de Nombres (DNS)',
        body: 'Listado de IPs de los servidores DNS de la empresa. El sistema utilizará el <strong>Primario</strong> para registrar nuevos nombres de host. Puede agregar hasta 4 servidores adicionales para redundancia.'
    },
	'hostname_srv': {
        title: 'Hostname del Servidor Local',
        body: 'Es el nombre identificador de este servidor Ubuntu en la red. Por defecto, el sistema intenta detectarlo automáticamente, pero puede ser modificado si se requiere una identificación distinta para los logs.'
    },
    'web_root': {
        title: 'Ruta Raíz Web (Web Root)',
        body: 'Directorio base donde se almacenarán las carpetas físicas de los sitios locales (ej: <strong>/var/www/html</strong>). Asegúrese de que el usuario de Nginx tenga permisos de escritura en esta ruta.'
    },
    'sites_available': {
        title: 'Directorio Sites-Available',
        body: 'Carpeta de Nginx donde se guardan los archivos de configuración originales de cada sitio. En Ubuntu suele ser <strong>/etc/nginx/sites-available</strong>.'
    },
    'sites_enabled': {
        title: 'Directorio Sites-Enabled',
        body: 'Carpeta donde Nginx busca las configuraciones activas. El sistema creará un <strong>enlace simbólico</strong> desde "Available" hacia esta ruta para publicar el sitio.'
    }
};

function showHelp(key) {
    const data = helpContent[key];
    if (data) {
        document.getElementById('helpTitle').innerText = data.title;
        document.getElementById('helpBody').innerHTML = data.body;
        
        const modalElement = document.getElementById('helpModal');
        const modal = new bootstrap.Modal(modalElement);
        modal.show();
    }
}

function toggleKeyVisibility() {
	const keyArea = document.getElementById('ssl_key_content');
	const btn = document.getElementById('btn-toggle-key');
	// Si está visible (clase normal), lo ocultamos usando un filtro CSS
	if (!keyArea.classList.contains('text-security-blur')) {
		keyArea.classList.add('text-security-blur');
		btn.innerHTML = '<i class="bi bi-eye me-1"></i>Ver';
	} else {
		keyArea.classList.remove('text-security-blur');
		btn.innerHTML = '<i class="bi bi-eye-slash me-1"></i>Ocultar';
	}
}

document.addEventListener('DOMContentLoaded', function() {
    // Buscar la alerta por su ID
    const alertElement = document.getElementById('status-alert');
    
    if (alertElement) {
        // Esperar 5 segundos antes de iniciar el cierre
        setTimeout(function() {
            // Usar el constructor de Bootstrap para cerrar la alerta con la animación 'fade'
            const bsAlert = new bootstrap.Alert(alertElement);
            bsAlert.close();
            
            // Limpiar la URL para que no aparezca el ?status=success al recargar
            const cleanUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
            window.history.replaceState({path: cleanUrl}, '', cleanUrl);
            
        }, 5000);
    }
	
	const dnsSelect = document.getElementById('proveedor_dns_select');
    const cfFields = document.getElementById('cloudflare_fields');

    // Función para mostrar/ocultar
    function toggleCloudflareFields() {
        if (dnsSelect.value === 'cloudflare') {
            cfFields.style.display = 'block';
        } else {
            cfFields.style.display = 'none';
            // Opcional: limpiar los campos si se ocultan
            document.querySelector('input[name="cf_api_token"]').value = '';
            document.querySelector('input[name="cf_zone_id"]').value = '';
        }
    }

    // Escuchar cambios en el selector
    dnsSelect.addEventListener('change', toggleCloudflareFields);
	
});