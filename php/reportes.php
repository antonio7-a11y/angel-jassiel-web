<?php

header("Content-Type: application/json; charset=utf-8");
require_once __DIR__ . "/requerir_admin.php";

require_once "conexion.php";

$accion = $_GET["accion"] ?? $_POST["accion"] ?? "";

if ($accion == "listar") {

    $sql = "SELECT * FROM reporte ORDER BY id_reporte DESC";

    $resultado = $conn->query($sql);

    $datos = [];

    while($fila = $resultado->fetch_assoc()){
        $datos[] = $fila;
    }

    echo json_encode([
        "exito"=>true,
        "reportes"=>$datos
    ]);

}

elseif($accion=="registrar"){

    $tipo=$_POST["tipo"];

    $sql="INSERT INTO reporte(tipo)
    VALUES (?)";

    $stmt=$conn->prepare($sql);

    $stmt->bind_param(
        "s",
        $tipo
    );

    if($stmt->execute()){

        echo json_encode([
            "exito"=>true,
            "mensaje"=>"Reporte registrado."
        ]);

    }else{

        echo json_encode([
            "exito"=>false,
            "mensaje"=>"No se pudo registrar."
        ]);

    }

    $stmt->close();

}

$conn->close();

?>
