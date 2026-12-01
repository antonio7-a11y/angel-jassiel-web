<?php

header("Content-Type: application/json; charset=utf-8");
require_once __DIR__ . "/requerir_admin.php";

require_once "conexion.php";

$accion = $_GET["accion"] ?? $_POST["accion"] ?? "";

if ($accion === "listar") {
    $resultado = $conn->query(
        "SELECT
            m.id_multa,
            m.id_devolucion,
            m.monto,
            m.motivo,
            m.fecha_generacion,
            m.pagada,
            c.id_cliente,
            c.nombre AS cliente_nombre,
            c.dni AS cliente_dni,
            p.id_prenda,
            p.nombre AS prenda_nombre,
            p.codigo AS prenda_codigo
         FROM multa m
         INNER JOIN devolucion d
            ON d.id_devolucion = m.id_devolucion
         INNER JOIN alquiler a
            ON a.id_alquiler = d.id_alquiler
         INNER JOIN cliente c
            ON c.id_cliente = a.id_cliente
         INNER JOIN prenda p
            ON p.id_prenda = a.id_prenda
         ORDER BY m.id_multa DESC"
    );

    $multas = [];

    while ($fila = $resultado->fetch_assoc()) {
        $multas[] = $fila;
    }

    echo json_encode([
        "exito" => true,
        "multas" => $multas
    ]);
} elseif ($accion === "registrar") {
    $idDevolucion = intval($_POST["id_devolucion"] ?? 0);
    $monto = $_POST["monto"] ?? "";
    $motivo = trim($_POST["motivo"] ?? "");
    $fecha = trim($_POST["fecha_generacion"] ?? "");
    $pagada = intval($_POST["pagada"] ?? 0);

    if ($idDevolucion <= 0 || !is_numeric($monto) || $monto < 0 ||
        $motivo === "" || $fecha === "" || !in_array($pagada, [0, 1], true)) {
        echo json_encode([
            "exito" => false,
            "mensaje" => "Completa correctamente todos los campos."
        ]);
        exit;
    }

    $verificar = $conn->prepare(
        "SELECT id_multa
         FROM multa
         WHERE id_devolucion = ?
         LIMIT 1"
    );

    if (!$verificar) {
        echo json_encode([
            "exito" => false,
            "mensaje" => "No se pudo verificar la devolución: " . $conn->error
        ]);
        exit;
    }

    $verificar->bind_param("i", $idDevolucion);
    $verificar->execute();
    $multaExistente = $verificar->get_result()->fetch_assoc();
    $verificar->close();

    if ($multaExistente) {
        echo json_encode([
            "exito" => false,
            "mensaje" =>
                "La devolución #{$idDevolucion} ya tiene registrada la multa #" .
                $multaExistente["id_multa"] . "."
        ]);
        exit;
    }

    $stmt = $conn->prepare(
        "INSERT INTO multa
        (id_devolucion, monto, motivo, fecha_generacion, pagada)
        VALUES (?, ?, ?, ?, ?)"
    );

    if (!$stmt) {
        echo json_encode([
            "exito" => false,
            "mensaje" => "No se pudo preparar el registro: " . $conn->error
        ]);
        exit;
    }

    $montoDecimal = floatval($monto);
    $stmt->bind_param(
        "idssi",
        $idDevolucion,
        $montoDecimal,
        $motivo,
        $fecha,
        $pagada
    );

    try {
        $guardado = $stmt->execute();

        echo json_encode([
            "exito" => $guardado && $stmt->affected_rows > 0,
            "mensaje" => $guardado && $stmt->affected_rows > 0
                ? "Multa registrada correctamente en MySQL."
                : "MySQL no pudo registrar la multa."
        ]);
    } catch (mysqli_sql_exception $error) {
        echo json_encode([
            "exito" => false,
            "mensaje" => "MySQL rechazó el registro: " . $error->getMessage()
        ]);
    }

    $stmt->close();
} else {
    echo json_encode([
        "exito" => false,
        "mensaje" => "Acción no válida."
    ]);
}

$conn->close();

?>
