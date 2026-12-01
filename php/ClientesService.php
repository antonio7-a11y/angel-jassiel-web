<?php

/** Reglas de negocio independientes de mysqli para facilitar pruebas unitarias. */
final class ClientesService
{
    /** @var ClientesRepositoryInterface */
    private $clientes;

    public function __construct(ClientesRepositoryInterface $clientes)
    {
        $this->clientes = $clientes;
    }

    public function registrar(array $entrada)
    {
        $cliente = [
            'dni' => trim(isset($entrada['dni']) ? (string) $entrada['dni'] : ''),
            'nombre' => trim(isset($entrada['nombre']) ? (string) $entrada['nombre'] : ''),
            'direccion' => trim(isset($entrada['direccion']) ? (string) $entrada['direccion'] : ''),
            'celular' => trim(isset($entrada['celular']) ? (string) $entrada['celular'] : ''),
        ];

        if ($cliente['dni'] === '' || $cliente['nombre'] === '') {
            throw new InvalidArgumentException('El DNI y el nombre son obligatorios.');
        }

        if (!preg_match('/^[0-9]{8}$/', $cliente['dni'])) {
            throw new InvalidArgumentException('El DNI debe contener exactamente 8 números.');
        }

        if ($cliente['celular'] !== '' && !preg_match('/^[0-9]{9}$/', $cliente['celular'])) {
            throw new InvalidArgumentException('El celular debe contener exactamente 9 números.');
        }

        if ($this->clientes->existeDni($cliente['dni'])) {
            throw new DomainException('Ya existe un cliente registrado con ese DNI.');
        }

        return $this->clientes->registrar($cliente);
    }
}
