<?php

require_once __DIR__ .'/config.php';
require_once __DIR__ .'/pgsql.php';

$mensaje = "";
$log_contenido = "";
$log_sitio_nombre = "";

class InternoManager {
	private $pdo;
	
	public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    // Obtener la configuración inicial para el formulario
    public function getConfig() {
        $stmt = $this->pdo->query("SELECT dominio_ad, dc_hostname, ip_dns_primario, ip_dns_secundario, ip_dns_terciario, ip_dns_cuaternario, ip_dns_quinternario, path_www_root, nginx_srv FROM configuracion_general LIMIT 1");
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
	
	
	
}

function url($path, $current_lang) {
	$path = ltrim($path, '/');
	return "/{$current_lang}/{$path}";
}

?>