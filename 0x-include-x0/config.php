<?php
$ruta_staging = "/var/www/html/configuraciones_generadas/";
$ruta_nginx = "/etc/nginx/sites-available/"; 
$ruta_enabled = "/etc/nginx/sites-enabled/";
$host_solo = explode(':', $_SERVER['HTTP_HOST'])[0];
$sitio_protegido = str_replace(['.', '-'], '_', $host_solo);
?>