<?php
require_once "conexion.php";

$datos = json_decode(file_get_contents("php://input"), true);

$correo   = trim($datos["correo"] ?? "");
$password = $datos["password"] ?? "";

$stmt = $pdo->prepare("SELECT id, nombre, correo, password, rol FROM usuarios WHERE correo = ?");
$stmt->execute([$correo]);
$usuario = $stmt->fetch();

if ($usuario && password_verify($password, $usuario["password"])) {
    unset($usuario["password"]);
    echo json_encode([
        "exito" => true,
        "mensaje" => "¡Bienvenido de nuevo, {$usuario['nombre']}! Redirigiendo...",
        "usuario" => $usuario
    ]);
} else {
    http_response_code(401);
    echo json_encode([
        "exito" => false,
        "mensaje" => "Correo o contraseña incorrectos, o aún no te has dado de alta."
    ]);
}
}
