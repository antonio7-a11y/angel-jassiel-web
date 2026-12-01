<?php

header("Content-Type: application/json; charset=utf-8");
require_once __DIR__ . "/requerir_admin.php";

require_once "conexion.php";

$accion = $_GET["accion"] ?? $_POST["accion"] ?? "";

if ($accion == "listar") {

    $sql = "SELECT
                c.id_comprobante,
                c.id_pago,
                c.numero_comprobante,
                c.fecha_emision,
                c.monto_total,
                p.id_alquiler,
                p.metodo,
                p.fecha_pago,
                a.fecha_inicio,
                a.fecha_limite,
                a.estado AS estado_alquiler,
                cl.id_cliente,
                cl.nombre AS cliente,
                cl.dni,
                cl.celular,
                pr.id_prenda,
                pr.codigo AS codigo_prenda,
                pr.nombre AS prenda,
                pr.talla,
                pr.color
            FROM comprobante c
            INNER JOIN pago p
                ON p.id_pago = c.id_pago
            INNER JOIN alquiler a
                ON a.id_alquiler = p.id_alquiler
            INNER JOIN cliente cl
                ON cl.id_cliente = a.id_cliente
            INNER JOIN prenda pr
                ON pr.id_prenda = a.id_prenda
            ORDER BY c.id_comprobante DESC";

    $resultado = $conn->query($sql);

    if (!$resultado) {
        http_response_code(500);
        echo json_encode([
            "exito" => false,
            "mensaje" =>
                "No se pudieron cargar los comprobantes."
        ]);
        exit;
    }

    $datos = [];

    while($fila = $resultado->fetch_assoc()){
        $datos[] = $fila;
    }

    echo json_encode([
        "exito"=>true,
        "comprobantes"=>$datos
    ]);

}

elseif($accion=="registrar"){

    $idPago=$_POST["id_pago"];
    $numero=$_POST["numero_comprobante"];
    $fecha=$_POST["fecha_emision"];
    $monto=$_POST["monto_total"];

    $sql="INSERT INTO comprobante
    (id_pago,numero_comprobante,fecha_emision,monto_total)
    VALUES (?,?,?,?)";

    $stmt=$conn->prepare($sql);

    $stmt->bind_param(
        "issd",
        $idPago,
        $numero,
        $fecha,
        $monto
    );

    if($stmt->execute()){

        echo json_encode([
            "exito"=>true,
            "mensaje"=>"Comprobante registrado."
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
