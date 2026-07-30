document.addEventListener("DOMContentLoaded", () => {
    listarAlquileres();
    cargarReferencias();
});

async function registrarAlquiler() {

    const idUsuario =
        document.getElementById("id_usuario").value;

    const idCliente =
        document.getElementById("id_cliente").value;

    const idPrenda =
        document.getElementById("id_prenda").value;

    const fechaInicio =
        document.getElementById("fecha_inicio").value;

    const fechaLimite =
        document.getElementById("fecha_limite").value;

    const estado =
        document.getElementById("estado").value;

    const mensaje =
        document.getElementById("mensajeAlquiler");

    mensaje.innerText = "";

    if (
        idUsuario === "" ||
        idCliente === "" ||
        idPrenda === "" ||
        fechaInicio === "" ||
        fechaLimite === ""
    ) {
        mensaje.innerText =
            "Completa todos los campos.";
        return;
    }

    if (fechaLimite <= fechaInicio) {
        mensaje.innerText =
            "La fecha límite debe ser posterior a la fecha de inicio.";
        return;
    }

    const datos = new FormData();

    datos.append("accion", "registrar");
    datos.append("id_usuario", idUsuario);
    datos.append("id_cliente", idCliente);
    datos.append("id_prenda", idPrenda);

    datos.append(
        "fecha_inicio",
        convertirFechaMySQL(fechaInicio)
    );

    datos.append(
        "fecha_limite",
        convertirFechaMySQL(fechaLimite)
    );

    datos.append("estado", estado);

    try {

        const respuesta = await fetch(
            "php/alquileres.php",
            {
                method: "POST",
                body: datos
            }
        );

        const resultado = await respuesta.json();

        mensaje.innerText = resultado.mensaje;

        if (resultado.exito) {

            document.getElementById("id_usuario").value = "";
            document.getElementById("id_cliente").value = "";
            document.getElementById("id_prenda").value = "";
            document.getElementById("fecha_inicio").value = "";
            document.getElementById("fecha_limite").value = "";
            document.getElementById("estado").value = "ACTIVO";

            listarAlquileres();
        }

    } catch (error) {

        console.error(error);

        mensaje.innerText =
            "No se pudo conectar con el servidor.";
    }
}

async function listarAlquileres() {

    const tabla =
        document.getElementById("tablaAlquileres");

    tabla.innerHTML = `
        <tr>
            <td colspan="7">
                Cargando alquileres...
            </td>
        </tr>
    `;

    try {

        const respuesta = await fetch(
            "php/alquileres.php?accion=listar"
        );

        const resultado = await respuesta.json();

        if (!resultado.exito) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="7">
                        ${resultado.mensaje}
                    </td>
                </tr>
            `;
            return;
        }

        if (resultado.alquileres.length === 0) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="7">
                        No hay alquileres registrados.
                    </td>
                </tr>
            `;
            return;
        }

        tabla.innerHTML = "";

        resultado.alquileres.forEach(alquiler => {

            const fila =
                document.createElement("tr");

            fila.innerHTML = `
                <td>${alquiler.id_alquiler}</td>
                <td>
                    <strong>#${alquiler.id_usuario}</strong><br>
                    ${alquiler.usuario_nombre}
                </td>
                <td>
                    <strong>#${alquiler.id_cliente}</strong><br>
                    ${alquiler.cliente_nombre}<br>
                    <small>DNI ${alquiler.cliente_dni}</small>
                </td>
                <td>
                    <strong>#${alquiler.id_prenda}</strong><br>
                    ${alquiler.prenda_codigo} ·
                    ${alquiler.prenda_nombre}
                </td>
                <td>${alquiler.fecha_inicio}</td>
                <td>${alquiler.fecha_limite}</td>
                <td>${alquiler.estado}</td>
            `;

            tabla.appendChild(fila);
        });

    } catch (error) {

        console.error(error);

        tabla.innerHTML = `
            <tr>
                <td colspan="7">
                    Error al conectar con el servidor.
                </td>
            </tr>
        `;
    }
}

async function cargarReferencias() {

    try {

        const respuestas = await Promise.all([
            fetch("php/usuarios.php?accion=listar"),
            fetch("php/clientes.php?accion=listar"),
            fetch("php/prendas.php?accion=listar")
        ]);

        const [
            usuarios,
            clientes,
            prendas
        ] = await Promise.all(
            respuestas.map(respuesta => respuesta.json())
        );

        llenarSelector(
            "id_usuario",
            usuarios.usuarios,
            usuario =>
                `#${usuario.id_usuario} · ${usuario.nombre}`,
            "id_usuario"
        );

        llenarSelector(
            "id_cliente",
            clientes.clientes,
            cliente =>
                `#${cliente.id_cliente} · ${cliente.nombre} · ` +
                `DNI ${cliente.dni}`,
            "id_cliente"
        );

        llenarSelector(
            "id_prenda",
            prendas.prendas,
            prenda =>
                `#${prenda.id_prenda} · ${prenda.codigo} · ` +
                prenda.nombre,
            "id_prenda"
        );

    } catch (error) {

        console.error(error);

        document.getElementById(
            "mensajeAlquiler"
        ).innerText =
            "No se pudieron cargar usuarios, clientes o prendas.";
    }
}

function llenarSelector(
    idSelector,
    elementos,
    crearEtiqueta,
    clave
) {

    const selector =
        document.getElementById(idSelector);

    elementos.forEach(elemento => {

        const opcion =
            document.createElement("option");

        opcion.value = elemento[clave];
        opcion.textContent =
            crearEtiqueta(elemento);

        selector.appendChild(opcion);
    });
}

function convertirFechaMySQL(fecha) {
    return fecha.replace("T", " ") + ":00";
}
