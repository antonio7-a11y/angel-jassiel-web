<?php

session_start();

header("Content-Type: application/json; charset=utf-8");

require_once "conexion.php";

$accion = $_GET["accion"] ?? $_POST["accion"] ?? "";

if ($accion === "listar") {

    $sql = "SELECT id_cliente, dni, nombre, direccion, celular
            FROM cliente
            ORDER BY id_cliente DESC";

    $resultado = $conn->query($sql);

    $clientes = [];

    while ($fila = $resultado->fetch_assoc()) {
        $clientes[] = $fila;
    }

    echo json_encode([
        "exito" => true,
        "clientes" => $clientes
    ]);

} elseif ($accion === "registrar") {

    $dni = trim($_POST["dni"] ?? "");
    $nombre = trim($_POST["nombre"] ?? "");
    $direccion = trim($_POST["direccion"] ?? "");
    $celular = trim($_POST["celular"] ?? "");

    if ($dni === "" || $nombre === "") {
        echo json_encode([
            "exito" => false,
            "mensaje" => "El DNI y el nombre son obligatorios."
        ]);
        exit;
    }

    if (!preg_match("/^[0-9]{8}$/", $dni)) {
        echo json_encode([
            "exito" => false,
            "mensaje" => "El DNI debe contener exactamente 8 números."
        ]);
        exit;
    }

    if ($celular !== "" && !preg_match("/^[0-9]{9}$/", $celular)) {
        echo json_encode([
            "exito" => false,
            "mensaje" => "El celular debe contener exactamente 9 números."
        ]);
        exit;
    }

    $sqlVerificar = "SELECT id_cliente
                     FROM cliente
                     WHERE dni = ?
                     LIMIT 1";

    $stmtVerificar = $conn->prepare($sqlVerificar);
    $stmtVerificar->bind_param("s", $dni);
    $stmtVerificar->execute();

    $resultadoVerificar = $stmtVerificar->get_result();

    if ($resultadoVerificar->num_rows > 0) {
        echo json_encode([
            "exito" => false,
            "mensaje" => "Ya existe un cliente registrado con ese DNI."
        ]);

        $stmtVerificar->close();
        exit;
    }

    $stmtVerificar->close();

    $sql = "INSERT INTO cliente (
                dni,
                nombre,
                direccion,
                celular
            )
            VALUES (?, ?, ?, ?)";

    $stmt = $conn->prepare($sql);
    $stmt->bind_param(
        "ssss",
        $dni,
        $nombre,
        $direccion,
        $celular
    );

    if ($stmt->execute()) {
        echo json_encode([
            "exito" => true,
            "mensaje" => "Cliente registrado correctamente.",
            "id_cliente" => $stmt->insert_id
        ]);
    } else {
        echo json_encode([
            "exito" => false,
            "mensaje" => "No se pudo registrar el cliente."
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