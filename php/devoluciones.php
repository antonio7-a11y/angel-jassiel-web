<?php

header("Content-Type: application/json; charset=utf-8");
require_once __DIR__ . "/requerir_admin.php";

require_once "conexion.php";

$accion = $_GET["accion"] ?? $_POST["accion"] ?? "";

if ($accion === "listar") {

    $sql = "SELECT
                d.id_devolucion,
                d.id_alquiler,
                d.fecha_devolucion,
                d.estado_prenda,
                d.es_tardia,
                c.id_cliente,
                c.nombre AS cliente_nombre,
                c.dni AS cliente_dni,
                p.id_prenda,
                p.nombre AS prenda_nombre,
                p.codigo AS prenda_codigo
            FROM devolucion d
            INNER JOIN alquiler a
                ON a.id_alquiler = d.id_alquiler
            INNER JOIN cliente c
                ON c.id_cliente = a.id_cliente
            INNER JOIN prenda p
                ON p.id_prenda = a.id_prenda
            ORDER BY d.id_devolucion DESC";

    $resultado = $conn->query($sql);

    if (!$resultado) {
        echo json_encode([
            "exito" => false,
            "mensaje" => "Error al listar devoluciones: " . $conn->error
        ]);
        exit;
    }

    $devoluciones = [];

    while ($fila = $resultado->fetch_assoc()) {
        $devoluciones[] = $fila;
    }

    echo json_encode([
        "exito" => true,
        "devoluciones" => $devoluciones
    ]);

} elseif ($accion === "registrar") {

    $idAlquiler = intval($_POST["id_alquiler"] ?? 0);
    $fechaDevolucion = trim($_POST["fecha_devolucion"] ?? "");
    $estadoPrenda = trim($_POST["estado_prenda"] ?? "");
    $esTardia = intval($_POST["es_tardia"] ?? 0);

    if (
        $idAlquiler <= 0 ||
        $fechaDevolucion === "" ||
        $estadoPrenda === ""
    ) {
        echo json_encode([
            "exito" => false,
            "mensaje" => "Completa todos los campos obligatorios."
        ]);
        exit;
    }

    $estadosPermitidos = [
        "BUENO",
        "DAÑADO",
        "CON_REPOSICION"
    ];

    if (!in_array($estadoPrenda, $estadosPermitidos, true)) {
        echo json_encode([
            "exito" => false,
            "mensaje" => "El estado de la prenda no es válido."
        ]);
        exit;
    }

    if ($esTardia !== 0 && $esTardia !== 1) {
        echo json_encode([
            "exito" => false,
            "mensaje" => "El valor de devolución tardía no es válido."
        ]);
        exit;
    }

    $sql = "INSERT INTO devolucion (
                id_alquiler,
                fecha_devolucion,
                estado_prenda,
                es_tardia
            )
            VALUES (?, ?, ?, ?)";

    $stmt = $conn->prepare($sql);

    if (!$stmt) {
        echo json_encode([
            "exito" => false,
            "mensaje" => "Error al preparar la consulta: " . $conn->error
        ]);
        exit;
    }

    $stmt->bind_param(
        "issi",
        $idAlquiler,
        $fechaDevolucion,
        $estadoPrenda,
        $esTardia
    );

    if ($stmt->execute()) {

        echo json_encode([
            "exito" => true,
            "mensaje" => "Devolución registrada correctamente."
        ]);

    } else {

        echo json_encode([
            "exito" => false,
            "mensaje" => "No se pudo registrar la devolución: " . $stmt->error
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
