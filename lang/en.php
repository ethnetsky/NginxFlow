<?php
/**
 * Diccionario de idioma: Español
 */
$lang = [
    // Globales / Navegación
    'nav_title'         => 'IT Admin Panel',
    'nav_home'          => 'Home',
    'nav_config'        => 'Setting',
	'theme_title'       => 'Change appearance (Light/Dark)',
    'theme_light'       => 'Light',
    'theme_dark'        => 'Dark',
	'lang_title'        => 'Select system language',
    'btn_back_wizard'   => 'Back Wizard',
	'btn_back_home'     => 'Back to Home',
    'btn_cancel'        => 'Cancel',

    // Dashboard (index.php)
    'dash_title'        => 'Infraestructure Manager',
    'dash_subtitle'     => 'Nginx control and DNS records for',
    'dash_not_configured'=> 'Network Not Configured',
    
    // Estadísticas
    'stats_total'       => 'Total Sites',
    'stats_locales'     => 'Premises',
    'stats_proxies'     => 'Proxies',
    
    // Tarjetas de Acción
    'card_config_title' => 'Configuration',
    'card_config_text'  => 'Defines Nginx routes, Active Directory DNS, and system base hostnames',
    'card_config_btn'   => 'Adjust Parameters',
    
    'card_wizard_title' => 'New Site',
    'card_wizard_text'  => 'Step-by-step wizard to create Local Sites or Reverse Proxies with automatic DNS.',
    'card_wizard_btn'   => 'Start Wizard',
    'card_wizard_alert' => 'Please complete the initial configuration first.',

    // Alertas
    'alert_no_config'   => 'Attention: No initial configuration was detected. Please complete the information in the settings panel to enable the Wizard.',
    
    // Tabla de Últimos Sitios
    'table_recent_title'=> 'Latest Sites Created',
    'table_top_5'       => 'Top 5',
    'table_th_name'     => 'Name / URL',
    'table_th_type'     => 'Type',
    'table_th_action'   => 'Action',
    'table_no_data'     => 'There are no registered sites yet.',
    'badge_local'       => 'Local',
    'badge_proxy'       => 'Proxy',
	
	// Configuration Section (config.php)
    'config_title'        => 'Global System Parameters',
    'config_back_btn'     => 'Back to Wizard',
    'config_success'      => 'Success! The configuration parameters have been correctly stored in the IT database.',
    'config_infra_title'  => 'Network Infrastructure (AD)',
    'config_infra_dad'    => 'Active Directory Domain',
    'config_parce_dad'    => 'e.g., domain.local',
    'config_infra_srv'    => 'AD Hostname',
    'config_parce_srv'    => 'e.g., SRV-DC01',
    'config_infra_dns'    => 'DNS Servers (1-5)',
    'config_parce_dns1'   => 'Primary',
    'config_parce_dns2'   => 'Secondary',
    'config_parce_dns3'   => 'Tertiary',
    'config_parce_dns4'   => 'Quaternary',
    'config_parce_dns5'   => 'Quinary',
    'config_dns_aclara'   => 'Only the first DNS is mandatory. Others will be stored as NULL if left empty.',
    'config_web_title'    => 'Local Nginx Server',
    'config_web_name'     => 'Server Hostname',
    'config_web_root'     => 'Web Root',
    'config_web_pavai'    => 'Sites-Available Path',
    'config_web_penab'    => 'Sites-Enabled Path',
    'config_save_btn'     => 'Save Configuration',
    'config_help_modal'   => 'Help',
	
	// Wizard - General
    'wiz_title'         => 'Manage Nginx:',
    'wiz_step_1'        => 'Site Type',
    'wiz_step_2'        => 'General Configuration',
    'wiz_step_3'        => 'Nginx & DNS Deployment',
	'wiz_title_type'    => 'Select the operating mode:',
	'wiz_next_btn'      => 'Next',
    
    // Wizard - Step 1 (Types)
    'wiz_type_local'    => 'Local Site',
    'wiz_type_local_d'  => 'Standard PHP/HTML site hosted on this server.',
    'wiz_type_proxy'    => 'Reverse Proxy',
    'wiz_type_proxy_d'  => 'Forward requests to an external or internal server/IP.',
    
    // Wizard - Step 2 (Form)
    'wiz_site_name'     => 'Site Name',
	'wiz_site_placeholder' => 'ej: accounting',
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
	
	# // Dynamic Help (Modals)
	'help_title_type'      => 'Site Type',
	'help_body_type'       => 'Select the site configuration type: either a local web setup or via reverse proxy.',
	'help_title_ad_host'   => 'Domain Controller Hostname',
	'help_body_ad_host'    => 'NetBIOS name of the server with the Active Directory role (e.g., <strong>SRV-DC01</strong>).',
	'help_title_dns'       => 'Name Servers (DNS)',
	'help_body_dns'        => 'List of corporate DNS server IPs. The system will use the <strong>Primary</strong> one...',
	
	// Seccion Interno 
	'interno_title'        => 'Create Sites in Nginx Proxy',
	'interno_alert_part1'  => 'DNS AD:',
	'interno_alert_part2'  => ' Points the CNAME to ',
	'interno_alert_guide'   => '[ See CNAME Configuration Guide ]',
	'interno_guide_title'  => 'Instructions for CNAME registration in Active Directory DNS',
	'interno_guide_step1a'  => '1. In the AD DNS Manager, right-click -> ',
	'interno_guide_step1b'  => 'New Alias (CNAME)',
	'interno_guide_step2a'  => '2. ',
	'interno_guide_step2b'  => 'Alias name:',
	'interno_guide_step2c'  => ' name of your site.',
	'interno_guide_step2d'  => 'Destination:',
	'interno_btn_guide'     => 'Close Guide',
	
	

];