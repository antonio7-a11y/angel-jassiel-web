<?php

header("Content-Type: application/json; charset=utf-8");
require_once __DIR__ . "/requerir_admin.php";

require_once "conexion.php";

$accion = $_GET["accion"] ?? $_POST["accion"] ?? "";

if ($accion == "listar") {

    $sql = "SELECT
                pg.id_pago,
                pg.id_alquiler,
                pg.monto,
                pg.metodo,
                pg.fecha_pago,
                c.id_cliente,
                c.nombre AS cliente_nombre,
                c.dni AS cliente_dni,
                pr.id_prenda,
                pr.nombre AS prenda_nombre,
                pr.codigo AS prenda_codigo
            FROM pago pg
            INNER JOIN alquiler a
                ON a.id_alquiler = pg.id_alquiler
            INNER JOIN cliente c
                ON c.id_cliente = a.id_cliente
            INNER JOIN prenda pr
                ON pr.id_prenda = a.id_prenda
            ORDER BY pg.id_pago DESC";

    $resultado = $conn->query($sql);

    if (!$resultado) {
        http_response_code(500);
        echo json_encode([
            "exito" => false,
            "mensaje" => "No se pudieron cargar los pagos."
        ]);
        exit;
    }

    $datos = [];

    while($fila = $resultado->fetch_assoc()){
        $datos[] = $fila;
    }

    echo json_encode([
        "exito"=>true,
        "pagos"=>$datos
    ]);

}

elseif($accion == "registrar"){

    $idAlquiler = intval($_POST["id_alquiler"] ?? 0);
    $monto = floatval($_POST["monto"] ?? 0);
    $metodo = strtoupper(trim($_POST["metodo"] ?? ""));
    $fecha = trim($_POST["fecha_pago"] ?? "");

    if (
        $idAlquiler <= 0 ||
        $monto <= 0 ||
        $fecha === ""
    ) {
        http_response_code(422);
        echo json_encode([
            "exito" => false,
            "mensaje" => "Completa todos los campos con datos válidos."
        ]);
        exit;
    }

    $metodosPermitidos = [
        "EFECTIVO",
        "YAPE"
    ];

    if (!in_array($metodo, $metodosPermitidos, true)) {
        http_response_code(422);
        echo json_encode([
            "exito" => false,
            "mensaje" => "El método de pago no es válido."
        ]);
        exit;
    }

    $fechaValida = DateTime::createFromFormat(
        "Y-m-d H:i:s",
        $fecha
    );

    if (
        !$fechaValida ||
        $fechaValida->format("Y-m-d H:i:s") !== $fecha
    ) {
        http_response_code(422);
        echo json_encode([
            "exito" => false,
            "mensaje" => "La fecha del pago no es válida."
        ]);
        exit;
    }

    $consultaAlquiler = $conn->prepare(
        "SELECT id_alquiler
         FROM alquiler
         WHERE id_alquiler = ?"
    );

    $consultaAlquiler->bind_param(
        "i",
        $idAlquiler
    );

    $consultaAlquiler->execute();
    $consultaAlquiler->store_result();

    if ($consultaAlquiler->num_rows === 0) {
        $consultaAlquiler->close();
        http_response_code(422);
        echo json_encode([
            "exito" => false,
            "mensaje" =>
                "El alquiler seleccionado no existe. " .
                "Regístralo primero en Gestión de Alquileres."
        ]);
        exit;
    }

    $consultaAlquiler->close();

    $consultaPago = $conn->prepare(
        "SELECT id_pago
         FROM pago
         WHERE id_alquiler = ?"
    );

    $consultaPago->bind_param(
        "i",
        $idAlquiler
    );

    $consultaPago->execute();
    $consultaPago->store_result();

    if ($consultaPago->num_rows > 0) {
        $consultaPago->close();
        http_response_code(409);
        echo json_encode([
            "exito" => false,
            "mensaje" =>
                "Este alquiler ya tiene un pago registrado."
        ]);
        exit;
    }

    $consultaPago->close();

    $sql = "INSERT INTO pago
    (id_alquiler,monto,metodo,fecha_pago)
    VALUES (?,?,?,?)";

    $stmt = $conn->prepare($sql);

    if (!$stmt) {
        http_response_code(500);
        echo json_encode([
            "exito" => false,
            "mensaje" => "No se pudo preparar el registro del pago."
        ]);
        exit;
    }

    $stmt->bind_param(
        "idss",
        $idAlquiler,
        $monto,
        $metodo,
        $fecha
    );

    try {

        if($stmt->execute()){

            echo json_encode([
                "exito"=>true,
                "mensaje"=>"Pago registrado correctamente."
            ]);

        }

    } catch (mysqli_sql_exception $error) {

        http_response_code(500);
        echo json_encode([
            "exito" => false,
            "mensaje" =>
                "No se pudo registrar el pago. " .
                "Verifica los datos e inténtalo nuevamente."
        ]);
    }

    $stmt->close();

}

else {

    http_response_code(400);
    echo json_encode([
        "exito" => false,
        "mensaje" => "Acción no válida."
    ]);
}

$conn->close();

?>
