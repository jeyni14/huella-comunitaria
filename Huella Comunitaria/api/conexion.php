<?php
$host = "bnp24d7ks3dkj6624nph-mysql.services.clever-cloud.com";
$db   = "bnp24d7ks3dkj6624nph";
$user = "ut7l5f94lehgyyr7";
$pass = "qq1smpYaNYWX3OLobokl";
$port = 3306;

$conn = new mysqli($host, $user, $pass, $db, $port);

if ($conn->connect_error) {
    die("Error de conexión: " . $conn->connect_error);
}
$conn->set_charset("utf8mb4");
?>
