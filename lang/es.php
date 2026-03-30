<?php
/**
 * Diccionario de idioma: Español
 */
$lang = [
    // Globales / Navegación
    'nav_title'           => 'Panel de Administración IT',	##
    'nav_home'            => 'Inicio',
    'nav_config'          => 'Configuración',
	'theme_title'         => 'Cambiar apariencia (Claro/Oscuro)', #
    'theme_light'         => 'Claro',							#
    'theme_dark'          => 'Oscuro',						#
	'lang_title'          => 'Seleccionar idioma del sistema',						#
    'btn_back_wizard'     => 'Volver al Wizard',
	'btn_back_home'       => 'Volver al Inicio',
    'btn_cancel'          => 'Cancelar',

    // Dashboard (index.php)
    'dash_title'          => 'Gestión de Infraestructura',	##
    'dash_subtitle'       => 'Control de Nginx y registros DNS para',	##
    'dash_not_configured' => 'Red No Configurada',
    
    // Estadísticas
    'stats_total'         => 'Total Sitios',				#
    'stats_locales'       => 'Locales',
    'stats_proxies'       => 'Proxies',
    
    // Tarjetas de Acción
    'card_config_title'   => 'Configuración',   #
    'card_config_text'    => 'Define rutas de Nginx, DNS de Active Directory y hostnames base del sistema.',  #
    'card_config_btn'     => 'Ajustar Parámetros',  #
    
    'card_wizard_title'   => 'Nuevo Sitio', #
    'card_wizard_text'    => 'Asistente paso a paso para crear Sitios Locales o Proxies Reversos con DNS automático.',  #
    'card_wizard_btn'     => 'Iniciar Wizard',  #
    'card_wizard_alert'   => 'Debe realizar la configuración inicial primero',

    // Alertas
    'alert_no_config'     => 'Atención: No se detectó configuración inicial. Por favor, complete los datos en el panel de configuración para habilitar el Wizard.',
    
    // Tabla de Últimos Sitios
    'table_recent_title'  => 'Últimos Sitios Creados',
    'table_top_5'         => 'Top 5',
    'table_th_name'       => 'Nombre / URL',
    'table_th_type'       => 'Tipo',
    'table_th_action'     => 'Acción',
    'table_no_data'       => 'No hay sitios registrados aún.',
    'badge_local'         => 'Local',
    'badge_proxy'         => 'Proxy',
	
	// Seccion configuracion.php
	'config_title'        => 'Parámetros Globales del Sistema',
	'config_back_btn'     => 'Volver al Wizard',
	'config_success'      => '¡Éxito! Los parámetros de configuración han sido almacenados correctamente en la base de datos IT.',
	'config_infra_title'  => 'Infraestructura de Red (AD)',
	'config_infra_dad'    => 'Dominio Active Directory',
	'config_parce_dad'    => 'ej: dominio.local',
	'config_infra_srv'    => 'Hostname del AD',
	'config_parce_srv'    => 'ej: SRV-DC01',
	'config_infra_dns'    => 'Servidores DNS (1-5)',
	'config_parce_dns1'   => 'Primario',
	'config_parce_dns2'   => 'Sec',
	'config_parce_dns3'   => 'Ter',
	'config_parce_dns4'   => 'Cuar',
	'config_parce_dns5'   => 'Quin',
	'config_dns_aclara'   => 'Solo el primer DNS es obligatorio. Los demás se guardarán como NULL si quedan vacíos.',
	'config_web_title'    => 'Servidor Nginx Local',
	'config_web_name'     => 'Hostname del Servidor',
	'config_web_root'     => 'Web Root',
	'config_web_pavai'    => 'Path Sites-Available',
	'config_web_penab'    => 'Path Sites-Enabled',
	'config_save_btn'     => 'Guardar Configuración',
	'config_help_modal'   => 'Ayuda',
	
	// Wizard - General
    'wiz_title'         => 'Administrar Nginx:',
    'wiz_step_1'        => 'Tipo de sitio',
    'wiz_step_2'        => 'Configuración general',
    'wiz_step_3'        => 'Implementación de Nginx y DNS',
	'wiz_title_type'    => 'Seleccione el modo de operación:',
	'wiz_next_btn'      => 'Siguiente',
    
    // Wizard - Step 1 (Types)
    'wiz_type_local'    => 'Sitio Local',
    'wiz_type_local_d'  => 'Standard PHP/HTML site hosted on this server.',
    'wiz_type_proxy'    => 'Proxy Reverso',
    'wiz_type_proxy_d'  => 'Forward requests to an external or internal server/IP.',
    
    // Wizard - Step 2 (Form)
    'wiz_site_name'     => 'Nombre del sitio',
	'wiz_site_placeholder' => 'ej: contabilidad',
    'wiz_site_url'      => 'Full URL (FQDN)',
    'wiz_proxy_target'  => 'Proxy Pass URL',
    'wiz_proxy_placeholder' => 'http://192.168.1.50:8080',
    'wiz_local_path'    => 'Document Root Path',
    
    // Wizard - Buttons
    'wiz_btn_next'      => 'Next Step',
    'wiz_btn_prev'      => 'Previous',
    'wiz_btn_finish'    => 'Deploy Site',
    
    // System & Database Errors
    'err_db_conn'       => 'Database Connection Failed:',
    'err_save_site'     => 'An error occurred while saving the site to the database.',
    'err_nginx_perm'    => 'Permission denied: Could not write Nginx configuration file.',
    'err_dns_exists'    => 'Conflict: This DNS record already exists in Active Directory.',
    'err_folder_create' => 'Failed to create the local directory in /var/www/html/.',
    
    // Success Messages
    'msg_wiz_success'   => 'Site deployed successfully! Nginx reloaded and DNS registered.',
    'msg_nginx_conf'    => 'Nginx configuration generated in sites-available.',
    'msg_dns_ok'        => 'DNS record successfully added to the Domain Controller.',
	
	
	# Ayudas en wizard.
	'help_title_type'      => 'Tipo de sitio',
	'help_body_type'       => 'Selecciona el tipo de configuración del sitio, si debe tener configuración como web local o ser vía proxy reverso.',
	'help_title_ad_host'   => 'Hostname del Controlador de Dominio',
	'help_body_ad_host'    => 'Nombre NetBIOS del servidor que tiene el rol de Active Directory (ej: <strong>SRV-DC01</strong>).',
	'help_title_dns'       => 'Servidores de Nombres (DNS)',
	'help_body_dns'        => 'Listado de IPs de los servidores DNS de la empresa. El sistema utilizará el <strong>Primario</strong>...',
	
	// Seccion Interno 
	'interno_title'        => 'Crear Sitios en Proxy Nginx',
	'interno_alert_part1'  => 'DNS AD:',
	'interno_alert_part2'  => ' Apunta el CNAME a ',
	'interno_alert_guide'  => '[ Ver Guía de Configuración CNAME ]',
	'interno_guide_title'  => 'Instrucciones registro CNAME en DNS Active Directory',
	'interno_guide_step1a'  => '1. En el Administrador de DNS del AD, clic derecho -> ',
	'interno_guide_step1b'  => 'New Alias (CNAME)',
	'interno_guide_step2a'  => '2. ',
	'interno_guide_step2b'  => 'Alias name:',
	'interno_guide_step2c'  => 'nombre de tu sitio.',
	'interno_guide_step2d'  => 'Destino:',
	'interno_btn_guide'     => 'Cerrar Guia',
	
	
	

];