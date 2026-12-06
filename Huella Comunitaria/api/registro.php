<?php
require_once "conexion.php";

$datos = json_decode(file_get_contents("php://input"), true);

$nombre       = trim($datos["nombre"] ?? "");
$correo       = trim($datos["correo"] ?? "");
$rol          = $datos["rol"] ?? "voluntario";
$especialidad = trim($datos["especialidad"] ?? "");
$password     = $datos["password"] ?? "";

if (empty($nombre) || empty($correo) || empty($password)) {
    http_response_code(400);
    echo json_encode(["exito" => false, "mensaje" => "Todos los campos obligatorios deben llenarse."]);
    exit;
}

// Verificar si el correo ya está registrado
$stmt = $pdo->prepare("SELECT id_usuario FROM usuarios WHERE correo = ?");
$stmt->execute([$correo]);

if ($stmt->fetch()) {
    http_response_code(409);
    echo json_encode(["exito" => false, "mensaje" => "Ese correo ya está dado de alta."]);
    exit;
}

$passwordHash = password_hash($password, PASSWORD_DEFAULT);
$espFinal = ($rol === "maestro" && !empty($especialidad)) ? $especialidad : null;

$sql = "INSERT INTO usuarios (nombre, correo, password_hash, rol, especialidad) VALUES (?, ?, ?, ?, ?)";
$stmt = $pdo->prepare($sql);
$stmt->execute([$nombre, $correo, $passwordHash, $rol, $espFinal]);

echo json_encode([
    "exito" => true,
    "mensaje" => "¡Gracias $nombre! Tu alta ha sido exitosa. Redirigiendo...",
    "usuario" => [
        "id_usuario"   => $pdo->lastInsertId(),
        "nombre"       => $nombre,
        "correo"       => $correo,
        "rol"          => $rol,
        "especialidad" => $espFinal
    ]
]);