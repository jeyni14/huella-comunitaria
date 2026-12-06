<?php
require_once "conexion.php";

$datos = json_decode(file_get_contents("php://input"), true);

$usuario_id   = $datos["id"] ?? $datos["id_usuario"] ?? null;
$actividad_id = $datos["id_actividad"] ?? null;
$correo       = trim($datos["correo"] ?? "");
$titulo       = trim($datos["actividad"] ?? "");

if (empty($titulo) || (empty($usuario_id) && empty($correo))) {
    http_response_code(400);
    echo json_encode(["exito" => false, "mensaje" => "Faltan datos del usuario o de la actividad."]);
    exit;
}

try {
    // 1. Obtener id del usuario si no venía en localStorage
    if (empty($usuario_id)) {
        $stmtUser = $pdo->prepare("SELECT id FROM usuarios WHERE correo = ?");
        $stmtUser->execute([$correo]);
        $user = $stmtUser->fetch();
        if (!$user) {
            http_response_code(404);
            echo json_encode(["exito" => false, "mensaje" => "Usuario no encontrado en la base de datos."]);
            exit;
        }
        $usuario_id = $user["id"];
    }

    // 2. Buscar id de la actividad por ID o por título (o crearla si es una brigada)
    if (empty($actividad_id)) {
        $stmtAct = $pdo->prepare("SELECT id FROM actividades WHERE titulo = ?");
        $stmtAct->execute([$titulo]);
        $act = $stmtAct->fetch();

        if ($act) {
            $actividad_id = $act["id"];
        } else {
            $stmtInsAct = $pdo->prepare("INSERT INTO actividades (titulo, descripcion, fecha, ubicacion, cupo, estado) VALUES (?, ?, CURDATE(), ?, 50, 'activa')");
            $stmtInsAct->execute([$titulo, "Actividad de Huella Comunitaria", "CBTa No. 197 / Cd. Obregón"]);
            $actividad_id = $pdo->lastInsertId();
        }
    }

    // 3. Verificar si ya estaba inscrito
    $stmtCheck = $pdo->prepare("SELECT id FROM inscripciones WHERE usuario_id = ? AND actividad_id = ?");
    $stmtCheck->execute([$usuario_id, $actividad_id]);
    if ($stmtCheck->fetch()) {
        http_response_code(409);
        echo json_encode(["exito" => false, "mensaje" => "Ya estás inscrito en esta actividad."]);
        exit;
    }

    // 4. Insertar inscripción en MySQL
    $stmtIns = $pdo->prepare("INSERT INTO inscripciones (usuario_id, actividad_id) VALUES (?, ?)");
    $stmtIns->execute([$usuario_id, $actividad_id]);

    echo json_encode([
        "exito" => true,
        "mensaje" => "¡Inscripción guardada en la base de datos para: $titulo!"
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["exito" => false, "mensaje" => "Error al guardar la inscripción: " . $e->getMessage()]);
}
