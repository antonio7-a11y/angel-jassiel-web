document.addEventListener(
"DOMContentLoaded",
async function(){

    await Promise.all([
        listarPagos(),
        cargarAlquileres()
    ]);

}
);

async function registrarPago(){

    const campoAlquiler =
        document.getElementById("id_alquiler");

    const campoMonto =
        document.getElementById("monto");

    const campoMetodo =
        document.getElementById("metodo");

    const campoFecha =
        document.getElementById("fecha_pago");

    const boton =
        document.getElementById("btnRegistrarPago");

    if (
        !campoAlquiler.value ||
        !campoMonto.value ||
        Number(campoMonto.value) <= 0 ||
        !campoMetodo.value ||
        !campoFecha.value
    ) {
        mostrarMensaje(
            "Completa todos los campos con datos válidos.",
            false
        );
        return;
    }

    let datos=new FormData();

    datos.append("accion","registrar");

    datos.append(
    "id_alquiler",
    campoAlquiler.value
    );

    datos.append(
    "monto",
    campoMonto.value
    );

    datos.append(
    "metodo",
    campoMetodo.value
    );

    const fechaNormalizada =
        campoFecha.value.length === 16
            ? campoFecha.value.replace("T"," ") + ":00"
            : campoFecha.value.replace("T"," ");

    datos.append(
    "fecha_pago",
    fechaNormalizada
    );

    boton.disabled = true;
    boton.textContent = "Registrando...";

    try {

        const r=await fetch("php/pagos.php",{

            method:"POST",
            body:datos

        });

        const texto = await r.text();

        let res;

        try {
            res = JSON.parse(texto);
        } catch {
            throw new Error(
                "El servidor devolvió una respuesta no válida."
            );
        }

        mostrarMensaje(
            res.mensaje,
            r.ok && res.exito
        );

        if (r.ok && res.exito) {
            campoMonto.value = "";
            await listarPagos();
        }

    } catch (error) {

        mostrarMensaje(
            error.message ||
            "No se pudo conectar con el servidor.",
            false
        );

    } finally {

        boton.disabled = false;
        boton.textContent = "Registrar";

    }

}

async function listarPagos(){

    try {

        const r=await fetch(
        "php/pagos.php?accion=listar"
        );

        const res=await r.json();

        const tabla =
            document.getElementById("tablaPagos");

        tabla.innerHTML="";

        if (!r.ok || !res.exito) {
            throw new Error(
                res.mensaje ||
                "No se pudieron cargar los pagos."
            );
        }

        res.pagos.forEach(p=>{

            tabla.innerHTML+=`

            <tr>

            <td>${p.id_pago}</td>

            <td>${p.id_alquiler}</td>

            <td>
                <strong>#${p.id_cliente}</strong><br>
                ${p.cliente_nombre}<br>
                <small>DNI ${p.cliente_dni}</small>
            </td>

            <td>
                <strong>#${p.id_prenda}</strong><br>
                ${p.prenda_codigo} · ${p.prenda_nombre}
            </td>

            <td>S/. ${p.monto}</td>

            <td>${p.metodo}</td>

            <td>${p.fecha_pago}</td>

            </tr>

            `;

        });

    } catch (error) {

        mostrarMensaje(
            error.message,
            false
        );

    }

}

async function cargarAlquileres(){

    const selector =
        document.getElementById("id_alquiler");

    try {

        const [
            respuestaAlquileres,
            respuestaPagos
        ] = await Promise.all([
            fetch("php/alquileres.php?accion=listar"),
            fetch("php/pagos.php?accion=listar")
        ]);

        const [
            res,
            datosPagos
        ] = await Promise.all([
            respuestaAlquileres.json(),
            respuestaPagos.json()
        ]);

        if (
            !respuestaAlquileres.ok ||
            !res.exito ||
            !respuestaPagos.ok ||
            !datosPagos.exito
        ) {
            throw new Error(
                res.mensaje ||
                "No se pudieron cargar los alquileres."
            );
        }

        const alquileresPagados =
            new Set(
                datosPagos.pagos.map(
                    pago => String(pago.id_alquiler)
                )
            );

        const pendientes =
            res.alquileres.filter(
                alquiler =>
                    !alquileresPagados.has(
                        String(alquiler.id_alquiler)
                    )
            );

        pendientes.forEach(alquiler => {

            const opcion =
                document.createElement("option");

            opcion.value = alquiler.id_alquiler;
            opcion.textContent =
                `Alquiler #${alquiler.id_alquiler} · ` +
                `${alquiler.cliente_nombre} · ` +
                `${alquiler.prenda_codigo} · ` +
                `${alquiler.prenda_nombre} · ` +
                alquiler.estado;

            selector.appendChild(opcion);

        });

        if (pendientes.length === 0) {

            selector.options[0].textContent =
                "No hay alquileres pendientes de pago";

            selector.disabled = true;

            document
                .getElementById("btnRegistrarPago")
                .disabled = true;

            mostrarMensaje(
                "Todos los alquileres existentes ya tienen un pago. " +
                "Registra primero un nuevo alquiler.",
                false
            );
        }

    } catch (error) {

        selector.disabled = true;

        mostrarMensaje(
            error.message,
            false
        );

    }

}

function mostrarMensaje(texto, exito){

    const contenedor =
        document.getElementById("mensaje");

    contenedor.textContent = texto || "";
    contenedor.style.color =
        exito ? "#167447" : "#b42318";
    contenedor.style.fontWeight = "700";

}
