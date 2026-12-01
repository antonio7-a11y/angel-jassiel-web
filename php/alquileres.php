<?php

header("Content-Type: application/json; charset=utf-8");
require_once __DIR__ . "/requerir_admin.php";

require_once "conexion.php";

$accion = $_GET["accion"] ?? $_POST["accion"] ?? "";

if ($accion === "listar") {

    $sql = "SELECT
                a.id_alquiler,
                a.id_usuario,
                u.nombre AS usuario_nombre,
                a.id_cliente,
                c.nombre AS cliente_nombre,
                c.dni AS cliente_dni,
                a.id_prenda,
                p.nombre AS prenda_nombre,
                p.codigo AS prenda_codigo,
                a.fecha_inicio,
                a.fecha_limite,
                a.estado
            FROM alquiler a
            INNER JOIN usuario u
                ON u.id_usuario = a.id_usuario
            INNER JOIN cliente c
                ON c.id_cliente = a.id_cliente
            INNER JOIN prenda p
                ON p.id_prenda = a.id_prenda
            ORDER BY a.id_alquiler DESC";

    $resultado = $conn->query($sql);

    if (!$resultado) {
        echo json_encode([
            "exito" => false,
            "mensaje" => "Error al listar alquileres: " . $conn->error
        ]);
        exit;
    }

    $alquileres = [];

    while ($fila = $resultado->fetch_assoc()) {
        $alquileres[] = $fila;
    }

    echo json_encode([
        "exito" => true,
        "alquileres" => $alquileres
    ]);

} elseif ($accion === "registrar") {

    $idUsuario = intval($_POST["id_usuario"] ?? 0);
    $idCliente = intval($_POST["id_cliente"] ?? 0);
    $idPrenda = intval($_POST["id_prenda"] ?? 0);

    $fechaInicio = trim($_POST["fecha_inicio"] ?? "");
    $fechaLimite = trim($_POST["fecha_limite"] ?? "");

    $estado = trim($_POST["estado"] ?? "ACTIVO");

    if (
        $idUsuario <= 0 ||
        $idCliente <= 0 ||
        $idPrenda <= 0 ||
        $fechaInicio === "" ||
        $fechaLimite === ""
    ) {
        echo json_encode([
            "exito" => false,
            "mensaje" => "Completa todos los campos obligatorios."
        ]);
        exit;
    }

    $estadosPermitidos = [
        "ACTIVO",
        "CERRADO",
        "VENCIDO"
    ];

    if (!in_array($estado, $estadosPermitidos, true)) {
        echo json_encode([
            "exito" => false,
            "mensaje" => "El estado seleccionado no es válido."
        ]);
        exit;
    }

    $sql = "INSERT INTO alquiler (
                id_usuario,
                id_cliente,
                id_prenda,
                fecha_inicio,
                fecha_limite,
                estado
            )
            VALUES (?, ?, ?, ?, ?, ?)";

    $stmt = $conn->prepare($sql);

    if (!$stmt) {
        echo json_encode([
            "exito" => false,
            "mensaje" => "Error al preparar la consulta: " . $conn->error
        ]);
        exit;
    }

    $stmt->bind_param(
        "iiisss",
        $idUsuario,
        $idCliente,
        $idPrenda,
        $fechaInicio,
        $fechaLimite,
        $estado
    );

    if ($stmt->execute()) {
        echo json_encode([
            "exito" => true,
            "mensaje" => "Alquiler registrado correctamente."
        ]);
    } else {
        echo json_encode([
            "exito" => false,
            "mensaje" => "No se pudo registrar el alquiler: " . $stmt->error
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
