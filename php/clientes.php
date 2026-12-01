<?php

session_start();

header("Content-Type: application/json; charset=utf-8");
require_once __DIR__ . "/requerir_admin.php";

require_once "conexion.php";
require_once "ClientesRepository.php";
require_once "ClientesService.php";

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
    try {
        $servicio = new ClientesService(new ClientesRepository($conn));
        $idCliente = $servicio->registrar($_POST);
        echo json_encode([
            "exito" => true,
            "mensaje" => "Cliente registrado correctamente.",
            "id_cliente" => $idCliente
        ]);
    } catch (InvalidArgumentException $error) {
        echo json_encode([
            "exito" => false,
            "mensaje" => $error->getMessage()
        ]);
    } catch (DomainException $error) {
        echo json_encode([
            "exito" => false,
            "mensaje" => $error->getMessage()
        ]);
    } catch (Throwable $error) {
        error_log("Error en el registro de clientes: " . $error->getMessage());
        http_response_code(500);
        echo json_encode([
            "exito" => false,
            "mensaje" => "No se pudo registrar el cliente."
        ]);
    }

} else {

    echo json_encode([
        "exito" => false,
        "mensaje" => "Acción no válida."
    ]);
}

$conn->close();

?>
