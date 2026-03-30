<?php
require_once __DIR__ . '/wizard_class.php';
$manager = new WizardManager($pdo);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $datos = [
        'dominio_ad'           => $_POST['dominio_ad'],
        'dc_hostname'          => $_POST['dc_hostname'],
        'ip_dns_primario'      => $_POST['ip_dns_1'],
        'ip_dns_secundario'    => !empty($_POST['ip_dns_2']) ? $_POST['ip_dns_2'] : null,
        'ip_dns_terciario'     => !empty($_POST['ip_dns_3']) ? $_POST['ip_dns_3'] : null,
        'ip_dns_cuaternario'   => !empty($_POST['ip_dns_4']) ? $_POST['ip_dns_4'] : null,
        'ip_dns_quinternario'  => !empty($_POST['ip_dns_5']) ? $_POST['ip_dns_5'] : null,
        'path_nginx_available' => $_POST['path_nginx_available'],
        'path_nginx_enabled'   => $_POST['path_nginx_enabled'],
        'path_www_root'        => $_POST['path_www_root']
    ];

    $resultado = $manager->guardarConfiguracion($datos);

    if ($resultado === true) {
        header("Location: ../config.php?status=success");
    } else {
        echo "Error al guardar: " . $resultado;
    }
}