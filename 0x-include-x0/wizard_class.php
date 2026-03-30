<?php
require_once __DIR__ .'/pgsql.php';

class WizardManager {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    // Obtener la configuración inicial para el formulario
    public function getConfig() {
        $stmt = $this->pdo->query("SELECT dominio_ad, dc_hostname, ip_dns_primario, ip_dns_secundario, ip_dns_terciario, ip_dns_cuaternario, ip_dns_quinternario, path_www_root, site_title FROM configuracion_general LIMIT 1");
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
	
	// Obtener estadísticas para el Dashboard
    public function getEstadisticas() {
        try {
            $sql = "SELECT 
                        COUNT(*) as total,
                        COUNT(*) FILTER (WHERE tipo_sitio = 'local') as locales,
                        COUNT(*) FILTER (WHERE tipo_sitio = 'proxy') as proxies
                    FROM sitios";
            return $this->pdo->query($sql)->fetch(PDO::FETCH_ASSOC);
        } catch (Exception $e) {
            return ['total' => 0, 'locales' => 0, 'proxies' => 0];
        }
    }
	
	// Obtener los últimos 5 sitios para el Dashboard
    public function getUltimosSitios($limite = 5) {
        try {
            $sql = "SELECT nombre_sitio, url_completa, tipo_sitio, creado_el 
                    FROM sitios 
                    ORDER BY creado_el DESC 
                    LIMIT :limite";
            $stmt = $this->pdo->prepare($sql);
            $stmt->bindValue(':limite', (int)$limite, PDO::PARAM_INT);
            $stmt->execute();
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        } catch (Exception $e) {
            return [];
        }
    }

    // Guardar el nuevo sitio
    public function registrarSitio($datos) {
        try {
            $sql = "INSERT INTO sitios (nombre_sitio, url_completa, tipo_sitio, directorio_path, proxy_pass_url) 
                    VALUES (:nombre, :url, :tipo, :path, :proxy)";
            
            $stmt = $this->pdo->prepare($sql);
            return $stmt->execute([
                ':nombre' => $datos['nombre_sitio'],
                ':url'    => $datos['url_completa'],
                ':tipo'   => $datos['tipo_sitio'],
                ':path'   => ($datos['tipo_sitio'] === 'local') ? $datos['path'] : null,
                ':proxy'  => ($datos['tipo_sitio'] === 'proxy') ? $datos['proxy'] : null
            ]);
        } catch (Exception $e) {
            return "Error: " . $e->getMessage();
        }
    }
	// Guardar o Actualizar la configuración inicial
    public function guardarConfiguracion($d) {
        try {
            // Verificamos si ya existe un registro
            $check = $this->pdo->query("SELECT id FROM configuracion_general LIMIT 1")->fetch();
            
            if ($check) {
                // UPDATE: Aquí SÍ usamos :id porque queremos actualizar ese registro específico
                $sql = "UPDATE configuracion_general SET 
                        dominio_ad = :dom, dc_hostname = :dc, ip_dns_primario = :p, 
                        ip_dns_secundario = :s, ip_dns_terciario = :t, 
                        ip_dns_cuaternario = :c, ip_dns_quinternario = :q,
                        path_nginx_available = :pna, path_nginx_enabled = :pne, path_www_root = :pwr 
                        WHERE id = :id";
                
                $params = [
                    ':dom' => $d['dominio_ad'],
                    ':dc'  => $d['dc_hostname'],
                    ':p'   => $d['ip_dns_primario'],
                    ':s'   => $d['ip_dns_secundario'],
                    ':t'   => $d['ip_dns_terciario'],
                    ':c'   => $d['ip_dns_cuaternario'],
                    ':q'   => $d['ip_dns_quinternario'],
                    ':pna' => $d['path_nginx_available'],
                    ':pne' => $d['path_nginx_enabled'],
                    ':pwr' => $d['path_www_root'],
                    ':id'  => $check['id'] // Pasamos el ID solo para el UPDATE
                ];
            } else {
                // INSERT: Aquí NO usamos :id, el SERIAL de Postgres lo genera solo
                $sql = "INSERT INTO configuracion_general 
                        (dominio_ad, dc_hostname, ip_dns_primario, ip_dns_secundario, ip_dns_terciario, ip_dns_cuaternario, ip_dns_quinternario, path_nginx_available, path_nginx_enabled, path_www_root) 
                        VALUES (:dom, :dc, :p, :s, :t, :c, :q, :pna, :pne, :pwr)";
                
                $params = [
                    ':dom' => $d['dominio_ad'],
                    ':dc'  => $d['dc_hostname'],
                    ':p'   => $d['ip_dns_primario'],
                    ':s'   => $d['ip_dns_secundario'],
                    ':t'   => $d['ip_dns_terciario'],
                    ':c'   => $d['ip_dns_cuaternario'],
                    ':q'   => $d['ip_dns_quinternario'],
                    ':pna' => $d['path_nginx_available'],
                    ':pne' => $d['path_nginx_enabled'],
                    ':pwr' => $d['path_www_root']
                    // Sin :id aquí, para evitar el error HY093
                ];
            }

            $stmt = $this->pdo->prepare($sql);
            return $stmt->execute($params);
            
        } catch (Exception $e) { 
            return "Error: " . $e->getMessage(); 
        }
    }
	
	// Método para detectar datos del sistema automáticamente
    public static function detectarEntorno() {
        return [
            'hostname' => gethostname(), // Detecta el nombre del server
            'available' => is_dir('/etc/nginx/sites-available') ? '/etc/nginx/sites-available' : '/etc/nginx/conf.d',
            'enabled' => is_dir('/etc/nginx/sites-enabled') ? '/etc/nginx/sites-enabled' : '/etc/nginx/conf.d',
            'www' => is_dir('/var/www/html') ? '/var/www/html' : '/var/www'
        ];
    }
}

/**
 * Genera una URL absoluta incluyendo el idioma actual
 * @param string $path El archivo al que quieres ir (ej: 'config.php')
 * @param string $current_lang El idioma activo (variable $sel_lang)
 * @return string URL formateada
 */
function url($path, $current_lang) {
    // Limpiamos el path por si viene con barras iniciales
    $path = ltrim($path, '/');
    return "/{$current_lang}/{$path}";
}

?>