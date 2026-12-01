<?php
header("Content-Type: application/json; charset=utf-8");
require_once __DIR__ . "/requerir_admin.php";
require_once "conexion.php";

$crearTabla = "CREATE TABLE IF NOT EXISTS movimiento_financiero (
    id_movimiento INT AUTO_INCREMENT PRIMARY KEY,
    tipo ENUM('INGRESO','GASTO') NOT NULL,
    concepto VARCHAR(120) NOT NULL,
    categoria VARCHAR(60) NOT NULL,
    monto DECIMAL(10,2) NOT NULL,
    fecha DATE NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_movimiento_fecha (fecha),
    INDEX idx_movimiento_tipo (tipo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";

if (!$conn->query($crearTabla)) {
    http_response_code(500);
    echo json_encode(["exito" => false, "mensaje" => "No se pudo preparar el registro financiero."]);
    exit;
}

$accion = $_GET["accion"] ?? $_POST["accion"] ?? "";

if ($accion === "listar") {
    $resultado = $conn->query("SELECT id_movimiento, tipo, concepto, categoria, monto, DATE_FORMAT(fecha, '%Y-%m-%d') AS fecha FROM movimiento_financiero ORDER BY fecha DESC, id_movimiento DESC");
    if (!$resultado) {
        http_response_code(500);
        echo json_encode(["exito" => false, "mensaje" => "No se pudieron cargar los movimientos."]);
        exit;
    }
    echo json_encode(["exito" => true, "movimientos" => $resultado->fetch_all(MYSQLI_ASSOC)]);
    exit;
}

if ($accion === "registrar") {
    $tipo = strtoupper(trim($_POST["tipo"] ?? ""));
    $concepto = trim($_POST["concepto"] ?? "");
    $categoria = trim($_POST["categoria"] ?? "");
    $monto = filter_var($_POST["monto"] ?? null, FILTER_VALIDATE_FLOAT);
    $fecha = trim($_POST["fecha"] ?? "");
    $fechaValida = DateTime::createFromFormat("!Y-m-d", $fecha);

    if (!in_array($tipo, ["INGRESO", "GASTO"], true) || $concepto === "" || $categoria === "" || $monto === false || $monto <= 0 || !$fechaValida || $fechaValida->format("Y-m-d") !== $fecha) {
        http_response_code(422);
        echo json_encode(["exito" => false, "mensaje" => "Revisa el tipo, concepto, categoría, monto y fecha."]);
        exit;
    }

    $stmt = $conn->prepare("INSERT INTO movimiento_financiero (tipo, concepto, categoria, monto, fecha) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("sssds", $tipo, $concepto, $categoria, $monto, $fecha);
    if (!$stmt->execute()) {
        http_response_code(500);
        echo json_encode(["exito" => false, "mensaje" => "No se pudo guardar el movimiento."]);
        exit;
    }
    echo json_encode(["exito" => true, "id" => $stmt->insert_id]);
    exit;
}

http_response_code(400);
echo json_encode(["exito" => false, "mensaje" => "Acción no válida."]);
