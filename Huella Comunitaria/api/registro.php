<?php
require_once "conexion.php";

$datos = json_decode(file_get_contents("php://input"), true);

$nombre   = trim($datos["nombre"] ?? "");
$correo   = trim($datos["correo"] ?? "");
$rol      = $datos["rol"] ?? "voluntario";
$password = $datos["password"] ?? "";

if (empty($nombre) || empty($correo) || empty($password)) {
    http_response_code(400);
    echo json_encode(["exito" => false, "mensaje" => "Todos los campos obligatorios deben llenarse."]);
    exit;
}

$stmt = $pdo->prepare("SELECT id FROM usuarios WHERE correo = ?");
$stmt->execute([$correo]);

if ($stmt->fetch()) {
    http_response_code(409);
    echo json_encode(["exito" => false, "mensaje" => "Ese correo ya está dado de alta."]);
    exit;
}

$passwordHash = password_hash($password, PASSWORD_DEFAULT);

$sql = "INSERT INTO usuarios (nombre, correo, password, rol) VALUES (?, ?, ?, ?)";
$stmt = $pdo->prepare($sql);
$stmt->execute([$nombre, $correo, $passwordHash, $rol]);

echo json_encode([
    "exito" => true,
    "mensaje" => "¡Gracias $nombre! Tu alta ha sido exitosa. Redirigiendo...",
    "usuario" => [
        "id"     => $pdo->lastInsertId(),
        "nombre" => $nombre,
        "correo" => $correo,
        "rol"    => $rol
    ]
]);
