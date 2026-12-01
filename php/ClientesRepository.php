<?php

interface ClientesRepositoryInterface
{
    public function existeDni($dni);

    public function registrar(array $cliente);
}

/** Acceso a datos del módulo de clientes. Las entradas siempre se enlazan. */
final class ClientesRepository implements ClientesRepositoryInterface
{
    /** @var mysqli */
    private $conexion;

    public function __construct($conexion)
    {
        $this->conexion = $conexion;
    }

    public function existeDni($dni)
    {
        $sentencia = $this->conexion->prepare(
            'SELECT id_cliente FROM cliente WHERE dni = ? LIMIT 1'
        );

        if (!$sentencia) {
            throw new RuntimeException('No se pudo consultar el cliente.');
        }

        $sentencia->bind_param('s', $dni);
        $sentencia->execute();
        $sentencia->store_result();
        $existe = $sentencia->num_rows > 0;
        $sentencia->close();

        return $existe;
    }

    public function registrar(array $cliente)
    {
        $sentencia = $this->conexion->prepare(
            'INSERT INTO cliente (dni, nombre, direccion, celular) VALUES (?, ?, ?, ?)'
        );

        if (!$sentencia) {
            throw new RuntimeException('No se pudo registrar el cliente.');
        }

        $sentencia->bind_param(
            'ssss',
            $cliente['dni'],
            $cliente['nombre'],
            $cliente['direccion'],
            $cliente['celular']
        );

        if (!$sentencia->execute()) {
            $sentencia->close();
            throw new RuntimeException('No se pudo registrar el cliente.');
        }

        $idCliente = $sentencia->insert_id;
        $sentencia->close();

        return $idCliente;
    }
}
