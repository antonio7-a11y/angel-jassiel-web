<?php

header("Content-Type: application/json; charset=utf-8");
require_once __DIR__ . "/requerir_admin.php";
require_once "conexion.php";

$accion = $_GET["accion"] ?? $_POST["accion"] ?? "";

if ($accion === "listar") {
    $resultado = $conn->query(
        "SELECT
            dn.id_dano,
            dn.id_devolucion,
            dn.tipo_dano,
            dn.reposicion_acordada,
            dn.fecha_registro,
            c.id_cliente,
            c.nombre AS cliente_nombre,
            c.dni AS cliente_dni,
            p.id_prenda,
            p.nombre AS prenda_nombre,
            p.codigo AS prenda_codigo
         FROM dano dn
         INNER JOIN devolucion d
            ON d.id_devolucion = dn.id_devolucion
         INNER JOIN alquiler a
            ON a.id_alquiler = d.id_alquiler
         INNER JOIN cliente c
            ON c.id_cliente = a.id_cliente
         INNER JOIN prenda p
            ON p.id_prenda = a.id_prenda
         ORDER BY dn.id_dano DESC"
    );

    $danos = [];
    while ($fila = $resultado->fetch_assoc()) {
        $danos[] = $fila;
    }

    echo json_encode(["exito" => true, "danos" => $danos]);
} elseif ($accion === "registrar") {
    $idDevolucion = intval($_POST["id_devolucion"] ?? 0);
    $tipoDano = trim($_POST["tipo_dano"] ?? "");
    $reposicion = trim($_POST["reposicion_acordada"] ?? "");
    $fecha = trim($_POST["fecha_registro"] ?? "");

    if ($idDevolucion <= 0 || $tipoDano === "" || $fecha === "") {
        echo json_encode([
            "exito" => false,
            "mensaje" => "Devolución, tipo de daño y fecha son obligatorios."
        ]);
        exit;
    }

    $stmt = $conn->prepare(
        "INSERT INTO dano
        (id_devolucion, tipo_dano, reposicion_acordada, fecha_registro)
        VALUES (?, ?, ?, ?)"
    );
    $stmt->bind_param("isss", $idDevolucion, $tipoDano, $reposicion, $fecha);

    if ($stmt->execute()) {
        echo json_encode([
            "exito" => true,
            "mensaje" => "Daño registrado correctamente."
        ]);
    } else {
        echo json_encode([
            "exito" => false,
            "mensaje" => "No se pudo registrar el daño."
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
