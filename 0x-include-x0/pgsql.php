<?php
// Credenciales de Supabase
$host = 'qhmfdqaicmuagxnpdwwy.supabase.co'; // Ej: db.abcdefghjkl.supabase.co
$db = 'postgres';                       // Por defecto en Supabase es 'postgres'
$user = 'postgres';                     // Usuario por defecto
$pass = 'cjAn-%E!/R3cx_E';        // La que configuraste al crear el proyecto
$port = '5432';                         // Puerto estándar de PostgreSQL

$dsn = "pgsql:host=$host;port=$port;dbname=$db";

try {
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        // Opcional: Forzar SSL si tu hosting lo requiere para conexiones externas
        PDO::MYSQL_ATTR_SSL_CA => true,
    ]);
} catch (PDOException $e) {
    // En producción, evita mostrar el $e->getMessage() completo por seguridad
    die("Error de conexión a la base de datos remota.");
}
?>