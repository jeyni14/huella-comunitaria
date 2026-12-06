<?php
require_once "conexion.php";

$datos = json_decode(file_get_contents("php://input"), true);

$correo   = trim($datos["correo"] ?? "");
$password = $datos["password"] ?? "";

$stmt = $pdo->prepare("SELECT id_usuario, nombre, correo, password_hash, rol, especialidad FROM usuarios WHERE correo = ?");
$stmt->execute([$correo]);
$usuario = $stmt->fetch();

if ($usuario && password_verify($password, $usuario["password_hash"])) {
    unset($usuario["password_hash"]);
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