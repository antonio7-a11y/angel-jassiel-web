<?php

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

if (empty($_SESSION["id_usuario"])) {
    http_response_code(401);
    header("Content-Type: application/json; charset=utf-8");
    header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");
    echo json_encode([
        "exito" => false,
        "mensaje" => "Debes iniciar sesión como administrador.",
    ]);
    exit;
}
