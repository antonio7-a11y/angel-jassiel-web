<?php

require_once __DIR__ . '/../php/ClientesRepository.php';
require_once __DIR__ . '/../php/ClientesService.php';

/** Repositorio falso: permite probar reglas sin servidor MySQL. */
final class ClientesRepositoryFalso implements ClientesRepositoryInterface
{
    public $dniExistente = false;
    public $clienteRegistrado;

    public function __construct() {}

    public function existeDni($dni)
    {
        return $this->dniExistente;
    }

    public function registrar(array $cliente)
    {
        $this->clienteRegistrado = $cliente;
        return 42;
    }
}

function comprobar($condicion, $mensaje)
{
    if (!$condicion) {
        throw new RuntimeException('FALLO: ' . $mensaje);
    }
}

function comprobarExcepcion($tipo, $operacion, $mensaje)
{
    try {
        $operacion();
    } catch (Exception $error) {
        comprobar($error instanceof $tipo, $mensaje . ' (tipo de excepción inesperado)');
        return;
    }

    throw new RuntimeException('FALLO: ' . $mensaje . ' (no se lanzó excepción)');
}

$repositorio = new ClientesRepositoryFalso();
$servicio = new ClientesService($repositorio);
$entrada = ['dni' => ' 12345678 ', 'nombre' => ' Ada Lovelace ', 'direccion' => ' Lima ', 'celular' => '987654321'];

comprobar($servicio->registrar($entrada) === 42, 'retorna el ID de registro');
comprobar($repositorio->clienteRegistrado['dni'] === '12345678', 'normaliza el DNI');
comprobar($repositorio->clienteRegistrado['nombre'] === 'Ada Lovelace', 'normaliza el nombre');

comprobarExcepcion(InvalidArgumentException::class, function () use ($servicio) {
    $servicio->registrar(['dni' => '123', 'nombre' => 'Ana']);
}, 'rechaza DNI inválido');

comprobarExcepcion(InvalidArgumentException::class, function () use ($servicio) {
    $servicio->registrar(['dni' => '12345678', 'nombre' => 'Ana', 'celular' => '123']);
}, 'rechaza celular inválido');

$repositorio->dniExistente = true;
comprobarExcepcion(DomainException::class, function () use ($servicio, $entrada) {
    $servicio->registrar($entrada);
}, 'rechaza DNI duplicado');

echo "OK: pruebas de ClientesService\n";
