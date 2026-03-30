<?php
require_once 'config.php';
require_once 'pgsql.php';
$mensaje = "";
$log_contenido = "";
$log_sitio_nombre = "";

// --- LÓGICA DE ELIMINACION DE SITIOS ---
if (isset($_GET['eliminar'])) {
    $sitio_a_borrar = preg_replace('/[^a-zA-Z0-9_.-]/', '', $_GET['eliminar']);
    
    // Bloqueo de seguridad para el sitio del panel
    if ($sitio_a_borrar === $sitio_protegido) {
        $_SESSION['flash_mensaje'] = "🛑 Acción Bloqueada: No puedes eliminar el sitio base del panel.";
    } else {
        // Escapado de argumentos para el shell
        $arg_accion = "borrar";
        $arg_sitio = $sitio_a_borrar;
        
        // Ejecución pasando explícitamente los dos parámetros
        $comando = "sudo /usr/local/bin/borrar_nginx.sh $arg_accion $arg_sitio";
        echo $comando;
        shell_exec($comando);
        
        $_SESSION['flash_mensaje'] = "Solicitud de eliminación enviada para: <b>$sitio_a_borrar</b>";
    }
    header("Location: /");
    exit();
}

// --- LÓGICA DE LECTURA DE LOGS ---
$log_contenido = "";
$log_sitio_nombre = "";
if (isset($_GET['ver_log'])) {
    $sitio_log = preg_replace('/[^a-zA-Z0-9_.-]/', '', $_GET['ver_log']);
    $ruta_log = "/var/log/nginx/{$sitio_log}_error.log";
    if (file_exists($ruta_log)) {
        $log_contenido = shell_exec("tail -n 20 " . escapeshellarg($ruta_log));
        $log_sitio_nombre = $sitio_log;
    } else {
        $log_contenido = "Aún no hay registros de errores para este sitio.";
    }
}

// --- LÓGICA DE CREACIÓN/EDICIÓN ---
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $url = preg_replace('/[^a-zA-Z0-9.-]/', '', $_POST['url']);
    $proxy_pass = filter_var($_POST['proxy_pass'], FILTER_SANITIZE_URL);
	//$puerto = filter_var($_POST['puerto'], FILTER_VALIDATE_INT) ?: 80;
	$puerto = 80;
    $client_max_body = preg_replace('/[^a-zA-Z0-9]/', '', $_POST['max_body']) ?: '10M';
    $timeout = preg_replace('/[^0-9]/', '', $_POST['timeout']) ?: '60';
    $forzar = isset($_POST['forzar_sobrescritura']);

    $archivo_nombre = str_replace(['.', '-'], '_', $url);
    $log_nombre = str_replace('.', '_', $url);

    $tiene_protocolo = (strpos($proxy_pass, 'http://') === 0 || strpos($proxy_pass, 'https://') === 0);
    $host_limpio = str_replace(['.', '-'], '_', $_SERVER['HTTP_HOST']);
    if ($archivo_nombre === $host_limpio) {
        // Usamos SESSION para que el mensaje sobreviva a la redirección o recarga
        $_SESSION['flash_mensaje'] = "🛑 <b>Seguridad:</b> No está permitido editar la configuración base (<i>$host_limpio</i>).";
        $_SESSION['flash_tipo'] = "danger";
        header("Location: /");
        exit();
    }
    //if ($archivo_nombre === $sitio_protegido) {
     //   $mensaje = "<div class='alert error'>🛑 <b>Seguridad:</b> No está permitido editar ni sobrescribir la configuración base (<i>$sitio_protegido</i>).</div>";
    //} 
    elseif (empty($url) || empty($proxy_pass)) {
        $mensaje = "<div class='alert error'>Error: URL y Proxy Pass son obligatorios.</div>";
        $_SESSION['flash_tipo'] = "danger";
    } 
    elseif (!$tiene_protocolo) {
        $mensaje = "<div class='alert error'>⚠️ <b>Sintaxis Incorrecta:</b> El Proxy Pass debe comenzar con <b>http://</b> o <b>https://</b></div>";
        $_SESSION['flash_tipo'] = "warning";
    }
    else {
        $existe = (file_exists($ruta_staging . $archivo_nombre) || file_exists($ruta_nginx . $archivo_nombre));

        if ($existe && !$forzar) {
            $mensaje = "<div class='alert error'>⚠️ <b>Error:</b> El sitio <b>$url</b> ya existe. Marca 'Actualizar' si deseas aplicar cambios.</div>";
            $_SESSION['flash_tipo'] = "warning";
        } else {
            $configuracion = "server {
    listen $puerto;
    server_name $url;

    access_log /var/log/nginx/{$log_nombre}_access.log;
    error_log /var/log/nginx/{$log_nombre}_error.log;

    location / {
        proxy_pass $proxy_pass;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;

        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection \"upgrade\";

        client_max_body_size $client_max_body;
        proxy_connect_timeout {$timeout}s;
        proxy_send_timeout {$timeout}s;
        proxy_read_timeout {$timeout}s;
    }
}";

            if (!is_dir($ruta_staging)) mkdir($ruta_staging, 0755, true);
            
            if (file_put_contents($ruta_staging . $archivo_nombre, $configuracion)) {
                $accion = $forzar ? "actualizado" : "creado";
				// 1. Guardamos el mensaje en la sesión para que no se pierda al redirigir
				//session_start();
				$_SESSION['flash_mensaje'] = "<div class='alert success'>Archivo <b>" . htmlspecialchars($archivo_nombre) . "</b> $accion con éxito.</div>";
                $_SESSION['flash_tipo'] = "success";
				$comando = escapeshellcmd('sudo /usr/local/bin/publicar_nginx.sh');
				shell_exec($comando);
				// 2. REDIRECCIÓN MÁGICA: Limpia el POST y evita el error al refrescar
				sleep(5);
				header("Location: / ");
				exit();
            } else {
                $mensaje = "<div class='alert error'>Error al escribir el archivo. Revisa permisos.</div>";
                $_SESSION['flash_tipo'] = "danger";
            }
        }
    }
}

// LEER SITIOS PUBLICADOS
$sitios_activos = [];
if (is_dir($ruta_enabled)) {
    $archivos = scandir($ruta_enabled);
    foreach ($archivos as $archivo) {
        if ($archivo !== '.' && $archivo !== '..' && $archivo !== 'default') {
            $sitios_activos[] = $archivo;
        }
    }
}

?>