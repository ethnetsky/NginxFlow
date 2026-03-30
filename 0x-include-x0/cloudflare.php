<?php

include_once 'pgsql.php';

function createCloudflareRecord($name, $content, $type = 'A', $proxied = true) {
    $apiToken = 'TU_API_TOKEN_AQUI';
    $zoneId   = 'TU_ZONE_ID_AQUI';
    $url      = "https://api.cloudflare.com/client/v4/zones/{$zoneId}/dns_records";

    $data = [
        'type'    => $type,
        'name'    => $name,    // Ej: 'subdominio' o 'subdominio.tudominio.com'
        'content' => $content, // Ej: la IP de tu servidor Ubuntu
        'ttl'     => 1,        // 1 es 'Auto'
        'proxied' => $proxied  // true para usar el proxy (nube naranja)
    ];

    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        "Authorization: Bearer {$apiToken}",
        "Content-Type: application/json"
    ]);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    return [
        'success' => ($httpCode === 200),
        'response' => json_decode($response, true)
    ];
}

?>