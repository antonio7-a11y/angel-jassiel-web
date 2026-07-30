document.addEventListener("DOMContentLoaded", () => {
    listarDevoluciones();
    cargarAlquileres();
});

async function registrarDevolucion() {

    const idAlquiler =
        document.getElementById("id_alquiler").value;

    const fechaDevolucion =
        document.getElementById("fecha_devolucion").value;

    const estadoPrenda =
        document.getElementById("estado_prenda").value;

    const esTardia =
        document.getElementById("es_tardia").value;

    const mensaje =
        document.getElementById("mensajeDevolucion");

    mensaje.innerText = "";

    if (
        idAlquiler === "" ||
        fechaDevolucion === ""
    ) {
        mensaje.innerText =
            "Completa todos los campos obligatorios.";
        return;
    }

    const datos = new FormData();

    datos.append("accion", "registrar");
    datos.append("id_alquiler", idAlquiler);

    datos.append(
        "fecha_devolucion",
        convertirFechaMySQL(fechaDevolucion)
    );

    datos.append("estado_prenda", estadoPrenda);
    datos.append("es_tardia", esTardia);

    try {

        const respuesta = await fetch(
            "php/devoluciones.php",
            {
                method: "POST",
                body: datos
            }
        );

        const resultado = await respuesta.json();

        mensaje.innerText = resultado.mensaje;

        if (resultado.exito) {

            document.getElementById("id_alquiler").value = "";
            document.getElementById("fecha_devolucion").value = "";
            document.getElementById("estado_prenda").value = "BUENO";
            document.getElementById("es_tardia").value = "0";

            listarDevoluciones();
        }

    } catch (error) {

        console.error(error);

        mensaje.innerText =
            "No se pudo conectar con el servidor.";
    }
}

async function listarDevoluciones() {

    const tabla =
        document.getElementById("tablaDevoluciones");

    tabla.innerHTML = `
        <tr>
            <td colspan="7">
                Cargando devoluciones...
            </td>
        </tr>
    `;

    try {

        const respuesta = await fetch(
            "php/devoluciones.php?accion=listar"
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

        if (resultado.devoluciones.length === 0) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="7">
                        No hay devoluciones registradas.
                    </td>
                </tr>
            `;
            return;
        }

        tabla.innerHTML = "";

        resultado.devoluciones.forEach(devolucion => {

            const fila =
                document.createElement("tr");

            const tardia =
                devolucion.es_tardia == 1
                    ? "Sí"
                    : "No";

            fila.innerHTML = `
                <td>${devolucion.id_devolucion}</td>
                <td>
                    <strong>#${devolucion.id_alquiler}</strong>
                </td>
                <td>
                    <strong>#${devolucion.id_cliente}</strong><br>
                    ${devolucion.cliente_nombre}<br>
                    <small>DNI ${devolucion.cliente_dni}</small>
                </td>
                <td>
                    <strong>#${devolucion.id_prenda}</strong><br>
                    ${devolucion.prenda_codigo} ·
                    ${devolucion.prenda_nombre}
                </td>
                <td>${devolucion.fecha_devolucion}</td>
                <td>${devolucion.estado_prenda}</td>
                <td>${tardia}</td>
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

async function cargarAlquileres() {

    const selector =
        document.getElementById("id_alquiler");

    try {

        const respuesta = await fetch(
            "php/alquileres.php?accion=listar"
        );

        const resultado =
            await respuesta.json();

        resultado.alquileres.forEach(alquiler => {

            const opcion =
                document.createElement("option");

            opcion.value = alquiler.id_alquiler;
            opcion.textContent =
                `#${alquiler.id_alquiler} · ` +
                `${alquiler.cliente_nombre} · ` +
                `${alquiler.prenda_codigo} · ` +
                alquiler.prenda_nombre;

            selector.appendChild(opcion);
        });

    } catch (error) {

        console.error(error);
        selector.disabled = true;
    }
}

function convertirFechaMySQL(fecha) {
    return fecha.replace("T", " ") + ":00";
}
