document.addEventListener("DOMContentLoaded", () => {
    listarClientes();
});

async function registrarCliente() {

    const dni = document.getElementById("dni").value.trim();
    const nombre = document.getElementById("nombre").value.trim();
    const direccion = document.getElementById("direccion").value.trim();
    const celular = document.getElementById("celular").value.trim();

    const mensaje = document.getElementById("mensajeCliente");

    mensaje.innerText = "";

    const datos = new FormData();

    datos.append("accion", "registrar");
    datos.append("dni", dni);
    datos.append("nombre", nombre);
    datos.append("direccion", direccion);
    datos.append("celular", celular);

    try {

        const respuesta = await fetch("php/clientes.php", {
            method: "POST",
            body: datos
        });

        const resultado = await respuesta.json();

        mensaje.innerText = resultado.mensaje;

        if (resultado.exito) {

            document.getElementById("dni").value = "";
            document.getElementById("nombre").value = "";
            document.getElementById("direccion").value = "";
            document.getElementById("celular").value = "";

            listarClientes();
        }

    } catch (error) {

        console.error(error);

        mensaje.innerText =
            "No se pudo conectar con el servidor.";
    }
}

async function listarClientes() {

    const tabla = document.getElementById("tablaClientes");

    tabla.innerHTML = `
        <tr>
            <td colspan="5">Cargando clientes...</td>
        </tr>
    `;

    try {

        const respuesta = await fetch(
            "php/clientes.php?accion=listar"
        );

        const resultado = await respuesta.json();

        if (!resultado.exito) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="5">
                        No se pudieron cargar los clientes.
                    </td>
                </tr>
            `;
            return;
        }

        if (resultado.clientes.length === 0) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="5">
                        No hay clientes registrados.
                    </td>
                </tr>
            `;
            return;
        }

        tabla.innerHTML = "";

        resultado.clientes.forEach(cliente => {

            const fila = document.createElement("tr");

            fila.innerHTML = `
                <td>${cliente.id_cliente}</td>
                <td>${cliente.dni}</td>
                <td>${cliente.nombre}</td>
                <td>${cliente.direccion ?? ""}</td>
                <td>${cliente.celular ?? ""}</td>
            `;

            tabla.appendChild(fila);
        });

    } catch (error) {

        console.error(error);

        tabla.innerHTML = `
            <tr>
                <td colspan="5">
                    Error al conectar con el servidor.
                </td>
            </tr>
        `;
    }
}