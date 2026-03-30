<?php
// --- CONFIGURACIÓN DEL LOG ---
$archivo_log = './accesos.log';
$ip_cliente = $_SERVER['REMOTE_ADDR'] ?? 'Ejecución vía VSC / CLI';
$ip_cliente = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
//$hostname = gethostbyaddr($ip_cliente);
if (filter_var($ip_cliente, FILTER_VALIDATE_IP)) {
    $hostname = @gethostbyaddr($ip_cliente); // El símbolo @ silencia el warning si falla
} else {
    $hostname = "localhost";
}
$fecha = date('Y-m-d H:i:s');
$user_agent = $_SERVER['HTTP_USER_AGENT'] ?? 'Ejecución vía VSC / CLI';

// Formateamos la línea del log
$linea_log = "[$fecha] IP: $ip_cliente | Host: $hostname | Navegador: $user_agent" . PHP_EOL;

// Guardamos en el archivo (FILE_APPEND evita que se borre lo anterior)
file_put_contents($archivo_log, $linea_log, FILE_APPEND);
?>