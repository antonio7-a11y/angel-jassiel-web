<?php

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");

$accion = $_GET["accion"] ?? $_POST["accion"] ?? "estado";

if ($accion === "cerrar") {
    if (($_SERVER["REQUEST_METHOD"] ?? "GET") !== "POST") {
        http_response_code(405);
        header("Allow: POST");
        echo json_encode(["exito" => false, "mensaje" => "Método no permitido."]);
        exit;
    }

    $_SESSION = [];

    if (ini_get("session.use_cookies")) {
        $parametros = session_get_cookie_params();
        setcookie(
            session_name(),
            "",
            time() - 42000,
            $parametros["path"],
            $parametros["domain"],
            $parametros["secure"],
            $parametros["httponly"]
        );
    }

    session_destroy();
    echo json_encode(["exito" => true, "autenticado" => false]);
    exit;
}

if ($accion !== "estado") {
    http_response_code(400);
    echo json_encode(["exito" => false, "mensaje" => "Acción no válida."]);
    exit;
}

$autenticado = !empty($_SESSION["id_usuario"]);
echo json_encode([
    "exito" => true,
    "autenticado" => $autenticado,
    "nombre" => $autenticado ? ($_SESSION["nombre"] ?? "") : null,
]);
