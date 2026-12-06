<?php
require_once "conexion.php";

$metodo = $_SERVER["REQUEST_METHOD"];
$datos  = json_decode(file_get_contents("php://input"), true);

if ($metodo === "GET") {
    $stmt = $pdo->query("SELECT id, titulo, descripcion, fecha, ubicacion, cupo, estado FROM actividades ORDER BY fecha ASC");
    echo json_encode(["exito" => true, "actividades" => $stmt->fetchAll()]);
    exit;
}

// Verificar que quien modifica sea maestro
$rol = $datos["rol"] ?? "";
if ($rol !== "maestro") {
    http_response_code(403);
    echo json_encode(["exito" => false, "mensaje" => "Solo los maestros pueden gestionar convocatorias."]);
    exit;
}

if ($metodo === "POST") {
    $titulo      = trim($datos["titulo"] ?? "");
    $descripcion = trim($datos["descripcion"] ?? "");
    $fecha       = $datos["fecha"] ?? "";
    $ubicacion   = trim($datos["ubicacion"] ?? "");
    $cupo        = intval($datos["cupo"] ?? 0);

    if (empty($titulo) || empty($descripcion) || empty($fecha) || empty($ubicacion) || $cupo <= 0) {
        http_response_code(400);
        echo json_encode(["exito" => false, "mensaje" => "Completa todos los campos y asegúrate de que el cupo sea mayor a 0."]);
        exit;
    }

    $sql = "INSERT INTO actividades (titulo, descripcion, fecha, ubicacion, cupo, estado) VALUES (?, ?, ?, ?, ?, 'activa')";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$titulo, $descripcion, $fecha, $ubicacion, $cupo]);

    echo json_encode(["exito" => true, "mensaje" => "Convocatoria creada correctamente.", "id" => $pdo->lastInsertId()]);
    exit;
}

if ($metodo === "PUT") {
    $id = intval($datos["id"] ?? 0);
    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(["exito" => false, "mensaje" => "ID de convocatoria inválido."]);
        exit;
    }

    // Marcar como completada
    if (($datos["accion"] ?? "") === "completar") {
        $stmt = $pdo->prepare("UPDATE actividades SET estado = 'completada' WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(["exito" => true, "mensaje" => "Convocatoria marcada como completada."]);
        exit;
    }

    // Editar datos de la convocatoria
    $titulo      = trim($datos["titulo"] ?? "");
    $descripcion = trim($datos["descripcion"] ?? "");
    $fecha       = $datos["fecha"] ?? "";
    $ubicacion   = trim($datos["ubicacion"] ?? "");
    $cupo        = intval($datos["cupo"] ?? 0);

    if (empty($titulo) || empty($descripcion) || empty($fecha) || empty($ubicacion) || $cupo <= 0) {
        http_response_code(400);
        echo json_encode(["exito" => false, "mensaje" => "Completa todos los campos correctamente."]);
        exit;
    }

    $sql = "UPDATE actividades SET titulo = ?, descripcion = ?, fecha = ?, ubicacion = ?, cupo = ? WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$titulo, $descripcion, $fecha, $ubicacion, $cupo, $id]);

    echo json_encode(["exito" => true, "mensaje" => "Convocatoria actualizada."]);
    exit;
}

if ($metodo === "DELETE") {
    $id = intval($datos["id"] ?? 0);
    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(["exito" => false, "mensaje" => "ID inválido."]);
        exit;
    }

    $pdo->prepare("DELETE FROM inscripciones WHERE actividad_id = ?")->execute([$id]);
    $pdo->prepare("DELETE FROM actividades WHERE id = ?")->execute([$id]);

    echo json_encode(["exito" => true, "mensaje" => "Convocatoria eliminada."]);
    exit;
}
