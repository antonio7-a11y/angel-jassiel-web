<?php

header("Content-Type: text/html; charset=utf-8");
require_once __DIR__ . "/requerir_admin.php";

require_once "conexion.php";

$sql = "SHOW TABLES";
$resultado = $conn->query($sql);

if (!$resultado) {
    die("Error al consultar las tablas: " . $conn->error);
}

echo "<h2>Tablas encontradas en la base de datos</h2>";

echo "<ul>";

while ($fila = $resultado->fetch_array()) {
    echo "<li>" . htmlspecialchars($fila[0]) . "</li>";
}

echo "</ul>";

echo "<p>Total de tablas: " . $resultado->num_rows . "</p>";

$conn->close();

?>
