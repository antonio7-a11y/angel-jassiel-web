<?php

// Copia este archivo como "conexion.php" y completa los datos localmente.
// Nunca publiques contraseñas reales en GitHub.

$host = "localhost";
$usuario = "TU_USUARIO";
$password = "TU_CONTRASENA";
$baseDatos = "angel_jaasiel_db";
$puerto = 3306;

$conn = new mysqli(
    $host,
    $usuario,
    $password,
    $baseDatos,
    $puerto
);

if ($conn->connect_error) {
    die("Error de conexión: " . $conn->connect_error);
}

$conn->set_charset("utf8mb4");

?>
