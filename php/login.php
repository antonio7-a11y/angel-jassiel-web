<?php

session_start();

header("Content-Type: application/json; charset=utf-8");

require_once "conexion.php";

$usuarioLogin = trim(
    $_POST["usuario_login"] ?? ""
);

$password = $_POST["password"] ?? "";

if ($usuarioLogin === "" || $password === "") {

    echo json_encode([
        "exito" => false,
        "mensaje" => "Completa el usuario y la contraseña."
    ]);

    exit;
}

$sql = "SELECT
            id_usuario,
            nombre,
            usuario_login,
            password
        FROM usuario
        WHERE usuario_login = ?
        LIMIT 1";

$stmt = $conn->prepare($sql);

if (!$stmt) {

    echo json_encode([
        "exito" => false,
        "mensaje" => "Error al preparar la consulta."
    ]);

    exit;
}

$stmt->bind_param("s", $usuarioLogin);
$stmt->execute();

$resultado = $stmt->get_result();
$usuario = $resultado->fetch_assoc();

$passwordValido = false;
$passwordRequiereMigracion = false;

if ($usuario) {
    $passwordGuardado = $usuario["password"];
    $infoHash = password_get_info($passwordGuardado);

    if ($infoHash["algoName"] !== "unknown") {
        $passwordValido = password_verify($password, $passwordGuardado);
    } else {
        // Compatibilidad con las cuentas antiguas guardadas en texto plano.
        $passwordValido = hash_equals($passwordGuardado, $password);
        $passwordRequiereMigracion = $passwordValido;
    }
}

if ($passwordValido) {

    if ($passwordRequiereMigracion) {
        $nuevoHash = password_hash($password, PASSWORD_DEFAULT);
        $stmtMigracion = $conn->prepare(
            "UPDATE usuario SET password = ? WHERE id_usuario = ?"
        );

        if ($stmtMigracion) {
            $stmtMigracion->bind_param(
                "si",
                $nuevoHash,
                $usuario["id_usuario"]
            );
            $stmtMigracion->execute();
            $stmtMigracion->close();
        }
    }

    session_regenerate_id(true);

    $_SESSION["id_usuario"] =
        $usuario["id_usuario"];

    $_SESSION["nombre"] =
        $usuario["nombre"];

    $_SESSION["usuario_login"] =
        $usuario["usuario_login"];

    echo json_encode([
        "exito" => true,
        "mensaje" => "Inicio de sesión correcto.",
        "nombre" => $usuario["nombre"]
    ]);

} else {

    echo json_encode([
        "exito" => false,
        "mensaje" => "Usuario o contraseña incorrectos."
    ]);
}

$stmt->close();
$conn->close();

?>
