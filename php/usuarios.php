<?php

session_start();
header("Content-Type: application/json; charset=utf-8");
require_once __DIR__ . "/requerir_admin.php";
require_once "conexion.php";

$accion = $_GET["accion"] ?? "";

if ($accion !== "listar") {
    echo json_encode([
        "exito" => false,
        "mensaje" => "Acción no válida."
    ]);
    exit;
}

$resultado = $conn->query(
    "SELECT id_usuario, nombre, usuario_login, fecha_creacion
     FROM usuario
     ORDER BY id_usuario DESC"
);

$usuarios = [];

while ($fila = $resultado->fetch_assoc()) {
    $usuarios[] = $fila;
}

echo json_encode([
    "exito" => true,
    "usuarios" => $usuarios
]);

$conn->close();

?>
