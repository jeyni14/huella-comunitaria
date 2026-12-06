<?php
header("Content-Type: application/json; charset=UTF-8");

$host = "bnp24d7ks3dkj6624nph-mysql.services.clever-cloud.com";
$db   = "bnp24d7ks3dkj6624nph";
$user = "ut7l5f94lehgyyr7";
$pass = "qq1smpYaNYWX3OLobokl";
$port = 3306;

try {
    $dsn = "mysql:host=$host;port=$port;dbname=$db;charset=utf8mb4";
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "exito" => false,
        "mensaje" => "Error de conexión a la base de datos: " . $e->getMessage()
    ]);
    exit;
}
?>
