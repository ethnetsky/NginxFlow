<?php
// Credenciales de Supabase
$host = 'aws-0-us-west-2.pooler.supabase.com';
$db = 'postgres';
$user = 'postgres.qhmfdqaicmuagxnpdwwy';
$pass = 'cjAn-%E!/R3cx_E';
$port = '6543';

$dsn = "pgsql:host=$host;port=$port;dbname=$db;sslmode=require";

try {
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
} catch (PDOException $e) {
    // En producción, evita mostrar el $e->getMessage() completo por seguridad
    die("Error de conexión a la base de datos remota.");
}
?>