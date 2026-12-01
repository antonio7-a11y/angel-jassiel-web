<?php

header("Content-Type: application/json; charset=utf-8");

$accion = $_GET["accion"] ?? $_POST["accion"] ?? "";
if ($accion !== "listar") {
    require_once __DIR__ . "/requerir_admin.php";
}

require_once "conexion.php";

$columnaImagen = $conn->query(
    "SELECT COUNT(*) AS total
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'prenda'
       AND COLUMN_NAME = 'imagen_url'"
);

$tieneColumnaImagen =
    (int) $columnaImagen
        ->fetch_assoc()["total"] === 1;

if (!$tieneColumnaImagen) {
    $conn->query(
        "ALTER TABLE prenda
         ADD COLUMN imagen_url VARCHAR(2048) NULL
         AFTER precio_alquiler"
    );
}

if ($accion === "listar") {

    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_start();
    }
    $esAdmin = !empty($_SESSION["id_usuario"]);
    $filtroPublico = $esAdmin ? "" : "WHERE estado = 'DISPONIBLE'";

    $sql = "SELECT
                id_prenda,
                codigo,
                nombre,
                talla,
                color,
                tipo,
                estado,
                precio_alquiler,
                imagen_url
            FROM prenda
            $filtroPublico
            ORDER BY id_prenda DESC";

    $resultado = $conn->query($sql);

    if (!$resultado) {

        echo json_encode([
            "exito" => false,
            "mensaje" =>
                "No se pudieron cargar las prendas: " .
                $conn->error
        ]);

        exit;
    }

    $prendas = [];

    while ($fila = $resultado->fetch_assoc()) {
        $prendas[] = $fila;
    }

    echo json_encode([
        "exito" => true,
        "prendas" => $prendas
    ]);

} elseif ($accion === "registrar") {

    $codigo = trim(
        $_POST["codigo"] ?? ""
    );

    $nombre = trim(
        $_POST["nombre"] ?? ""
    );

    $talla = trim(
        $_POST["talla"] ?? ""
    );

    $color = trim(
        $_POST["color"] ?? ""
    );

    $tipo = trim(
        $_POST["tipo"] ?? ""
    );

    $precio = trim(
        $_POST["precio"] ?? ""
    );

    $imagenUrl = trim(
        $_POST["imagen_url"] ?? ""
    );

    if (
        $codigo === "" ||
        $nombre === "" ||
        $precio === ""
    ) {

        echo json_encode([
            "exito" => false,
            "mensaje" =>
                "El código, nombre y precio son obligatorios."
        ]);

        exit;
    }

    if (
        !is_numeric($precio) ||
        floatval($precio) < 0
    ) {

        echo json_encode([
            "exito" => false,
            "mensaje" =>
                "El precio ingresado no es válido."
        ]);

        exit;
    }

    $tiposPermitidos = [
        "TERNO",
        "VESTIDO",
        "CALZADO",
        "JOYA",
        "DECORACION"
    ];

    if (
        !in_array(
            $tipo,
            $tiposPermitidos,
            true
        )
    ) {

        echo json_encode([
            "exito" => false,
            "mensaje" =>
                "El tipo de prenda no es válido."
        ]);

        exit;
    }

    if (
        $imagenUrl !== "" &&
        !filter_var(
            $imagenUrl,
            FILTER_VALIDATE_URL
        )
    ) {

        echo json_encode([
            "exito" => false,
            "mensaje" =>
                "La URL de la imagen no es válida."
        ]);

        exit;
    }

    $sqlVerificar =
        "SELECT id_prenda
         FROM prenda
         WHERE codigo = ?
         LIMIT 1";

    $stmtVerificar =
        $conn->prepare($sqlVerificar);

    if (!$stmtVerificar) {

        echo json_encode([
            "exito" => false,
            "mensaje" =>
                "Error al preparar la verificación: " .
                $conn->error
        ]);

        exit;
    }

    $stmtVerificar->bind_param(
        "s",
        $codigo
    );

    $stmtVerificar->execute();

    $resultadoVerificar =
        $stmtVerificar->get_result();

    if ($resultadoVerificar->num_rows > 0) {

        echo json_encode([
            "exito" => false,
            "mensaje" =>
                "Ya existe una prenda con ese código."
        ]);

        $stmtVerificar->close();

        exit;
    }

    $stmtVerificar->close();

    $precioDecimal =
        floatval($precio);

    $sql = "INSERT INTO prenda (
                codigo,
                nombre,
                talla,
                color,
                tipo,
                estado,
                precio_alquiler,
                imagen_url
            )
            VALUES (
                ?,
                ?,
                ?,
                ?,
                ?,
                'DISPONIBLE',
                ?,
                ?
            )";

    $conn->begin_transaction();

    $stmt = $conn->prepare($sql);

    if (!$stmt) {

        $conn->rollback();

        echo json_encode([
            "exito" => false,
            "mensaje" =>
                "Error en la consulta: " .
                $conn->error
        ]);

        exit;
    }

    $stmt->bind_param(
        "sssssds",
        $codigo,
        $nombre,
        $talla,
        $color,
        $tipo,
        $precioDecimal,
        $imagenUrl
    );

    if (!$stmt->execute()) {

        $conn->rollback();

        echo json_encode([
            "exito" => false,
            "mensaje" =>
                "No se pudo registrar: " .
                $stmt->error
        ]);

        $stmt->close();
        $conn->close();
        exit;
    }

    $idPrenda = $stmt->insert_id;

    if (!$conn->commit()) {

        $conn->rollback();

        echo json_encode([
            "exito" => false,
            "mensaje" =>
                "MySQL no pudo confirmar el registro."
        ]);

        $stmt->close();
        $conn->close();
        exit;
    }

    $stmtVerificarGuardado = $conn->prepare(
        "SELECT id_prenda
         FROM prenda
         WHERE id_prenda = ?
         LIMIT 1"
    );

    $stmtVerificarGuardado->bind_param(
        "i",
        $idPrenda
    );

    $stmtVerificarGuardado->execute();

    $guardadoConfirmado =
        $stmtVerificarGuardado
            ->get_result()
            ->num_rows === 1;

    $stmtVerificarGuardado->close();

    if (!$guardadoConfirmado) {

        echo json_encode([
            "exito" => false,
            "mensaje" =>
                "La prenda no pudo verificarse después de guardarla."
        ]);

        $stmt->close();
        $conn->close();
        exit;
    }

    echo json_encode([
        "exito" => true,
        "mensaje" =>
            "Prenda registrada y confirmada en MySQL.",
        "id_prenda" =>
            $idPrenda
    ]);

    $stmt->close();

} else {

    echo json_encode([
        "exito" => false,
        "mensaje" =>
            "Acción no válida."
    ]);
}

$conn->close();

?>
