<?php

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// 1. Detectar si la URI está vacía (acceso a la raíz /)
$uri = trim($_SERVER['REQUEST_URI'], '/');

if ($uri === '' || $uri === 'interno.php') {
    // 2. Intentar detectar el idioma del navegador
    $browser_lang = substr($_SERVER['HTTP_ACCEPT_LANGUAGE'] ?? 'es', 0, 2);
    $idiomas_soportados = ['es', 'en', 'pt', 'de'];
    
    // 3. Elegir el idioma de destino
    $target_lang = in_array($browser_lang, $idiomas_soportados) ? $browser_lang : 'es';
    
    // 4. Redirigir permanentemente a la URL amigable
    header("Location: /{$target_lang}/", true, 301);
    exit();
}

// --- Nueva Lógica de URLs Amigables para Idioma ---
$request_uri = explode('/', trim($_SERVER['REQUEST_URI'], '/'));
$segmento_1 = $request_uri[0] ?? 'es';

$idiomas_permitidos = ['es', 'en', 'pt', 'de'];

if (in_array($segmento_1, $idiomas_permitidos)) {
    $_SESSION['lang'] = $segmento_1;
    $sel_lang = $segmento_1;
} else {
    $sel_lang = $_SESSION['lang'] ?? 'es';
}

//require_once "lang/{$sel_lang}.php";
require_once __DIR__ . "/../lang/{$sel_lang}.php";
