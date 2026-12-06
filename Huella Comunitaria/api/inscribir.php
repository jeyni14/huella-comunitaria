<?php
require_once "conexion.php";

$datos = json_decode(file_get_contents("php://input"), true);

$id_usuario = $datos["id_usuario"] ?? null;
$correo     = trim($datos["correo"] ?? "");
$titulo     = trim($datos["actividad"] ?? "");
$tipo       = ($datos["tipo"] ?? "convocatoria") === "brigada" ? "brigada" : "convocatoria";

if (empty($titulo) || (empty($id_usuario) && empty($correo))) {
    http_response_code(400);
    echo json_encode(["exito" => false, "mensaje" => "Faltan datos del usuario o de la actividad."]);
    exit;
}

try {
    // 1. Obtener id_usuario si no venía en localStorage
    if (empty($id_usuario)) {
        $stmtUser = $pdo->prepare("SELECT id_usuario FROM usuarios WHERE correo = ?");
        $stmtUser->execute([$correo]);
        $user = $stmtUser->fetch();
        if (!$user) {
            http_response_code(404);
            echo json_encode(["exito" => false, "mensaje" => "Usuario no encontrado en la base de datos."]);
            exit;
        }
        $id_usuario = $user["id_usuario"];
    }

    // 2. Buscar id_actividad por título (o crearla si es una brigada/actividad nueva)
    $stmtAct = $pdo->prepare("SELECT id_actividad FROM actividades WHERE titulo = ?");
    $stmtAct->execute([$titulo]);
    $act = $stmtAct->fetch();

    if ($act) {
        $id_actividad = $act["id_actividad"];
    } else {
        $stmtInsAct = $pdo->prepare("INSERT INTO actividades (titulo, tipo, descripcion, lugar) VALUES (?, ?, ?, ?)");
        $stmtInsAct->execute([$titulo, $tipo, "Actividad de Huella Comunitaria", "CBTa No. 197 / Cd. Obregón"]);
        $id_actividad = $pdo->lastInsertId();
    }

    // 3. Verificar si ya estaba inscrito
    $stmtCheck = $pdo->prepare("SELECT id_inscripcion FROM inscripciones WHERE id_usuario = ? AND id_actividad = ?");
    $stmtCheck->execute([$id_usuario, $id_actividad]);
    if ($stmtCheck->fetch()) {
        http_response_code(409);
        echo json_encode(["exito" => false, "mensaje" => "Ya estás inscrito en esta actividad."]);
        exit;
    }

    // 4. Insertar inscripción en MySQL
    $stmtIns = $pdo->prepare("INSERT INTO inscripciones (id_usuario, id_actividad, estado) VALUES (?, ?, 'inscrito')");
    $stmtIns->execute([$id_usuario, $id_actividad]);

    echo json_encode([
        "exito" => true,
        "mensaje" => "¡Inscripción guardada en la base de datos para: $titulo!"
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["exito" => false, "mensaje" => "Error al guardar la inscripción en MySQL."]);
}