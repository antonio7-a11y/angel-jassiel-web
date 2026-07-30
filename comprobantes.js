const comprobantesPorId = new Map();

document.addEventListener(
    "DOMContentLoaded",
    async function(){
        await listarComprobantes();
        await cargarPagos();
    }
);

document.addEventListener("keydown", evento => {
    if (evento.key === "Escape") {
        cerrarComprobante();
    }
});

async function registrarComprobante(){

    const campoPago =
        document.getElementById("id_pago");

    const campoNumero =
        document.getElementById("numero_comprobante");

    const campoFecha =
        document.getElementById("fecha_emision");

    const campoMonto =
        document.getElementById("monto_total");

    let datos=new FormData();

    datos.append("accion","registrar");
    datos.append("id_pago", campoPago.value);
    datos.append(
        "numero_comprobante",
        campoNumero.value
    );

    const fecha =
        campoFecha.value.length === 16
            ? campoFecha.value.replace("T"," ") + ":00"
            : campoFecha.value.replace("T"," ");

    datos.append("fecha_emision", fecha);
    datos.append("monto_total", campoMonto.value);

    try {

        const r=await fetch("php/comprobantes.php",{
            method:"POST",
            body:datos
        });

        const res=await r.json();

        mostrarMensaje(
            res.mensaje,
            r.ok && res.exito
        );

        if (r.ok && res.exito) {
            await listarComprobantes();
        }

    } catch {

        mostrarMensaje(
            "No se pudo conectar con el servidor.",
            false
        );

    }
}

async function listarComprobantes(){

    try {

        const r=await fetch(
            "php/comprobantes.php?accion=listar"
        );

        const res=await r.json();

        if (!r.ok || !res.exito) {
            throw new Error(
                res.mensaje ||
                "No se pudieron cargar los comprobantes."
            );
        }

        comprobantesPorId.clear();

        const tabla =
            document.getElementById("tablaComprobantes");

        tabla.replaceChildren();

        res.comprobantes.forEach(comprobante => {

            comprobantesPorId.set(
                String(comprobante.id_comprobante),
                comprobante
            );

            const fila =
                document.createElement("tr");

            [
                comprobante.id_comprobante,
                comprobante.id_pago,
                `#${comprobante.id_cliente} · ` +
                `${comprobante.cliente} · ` +
                `DNI ${comprobante.dni}`,
                `#${comprobante.id_prenda} · ` +
                `${comprobante.codigo_prenda} · ` +
                comprobante.prenda,
                comprobante.numero_comprobante,
                comprobante.fecha_emision,
                `S/. ${formatearMonto(
                    comprobante.monto_total
                )}`
            ].forEach(valor => {

                const celda =
                    document.createElement("td");

                celda.textContent = valor;
                fila.appendChild(celda);

            });

            const celdaAccion =
                document.createElement("td");

            const boton =
                document.createElement("button");

            boton.type = "button";
            boton.className = "btn-comprobante-virtual";
            boton.innerHTML =
                '<i class="fa-regular fa-file-lines"></i>' +
                "<span>Ver comprobante</span>";

            boton.addEventListener(
                "click",
                () => abrirComprobante(
                    comprobante.id_comprobante
                )
            );

            celdaAccion.appendChild(boton);
            fila.appendChild(celdaAccion);
            tabla.appendChild(fila);

        });

    } catch (error) {

        mostrarMensaje(
            error.message,
            false
        );

    }
}

function abrirComprobante(idComprobante){

    const comprobante =
        comprobantesPorId.get(
            String(idComprobante)
        );

    if (!comprobante) {
        mostrarMensaje(
            "No se encontró el comprobante.",
            false
        );
        return;
    }

    asignarTexto(
        "voucherNumero",
        comprobante.numero_comprobante
    );

    asignarTexto(
        "voucherCliente",
        comprobante.cliente
    );

    asignarTexto(
        "voucherDni",
        comprobante.dni
    );

    asignarTexto(
        "voucherCelular",
        comprobante.celular || "No registrado"
    );

    asignarTexto(
        "voucherPrenda",
        `${comprobante.codigo_prenda} · ${comprobante.prenda}`
    );

    asignarTexto(
        "voucherCaracteristicas",
        `Talla ${comprobante.talla || "—"} · ` +
        `Color ${comprobante.color || "—"}`
    );

    asignarTexto(
        "voucherAlquiler",
        `Alquiler #${comprobante.id_alquiler}`
    );

    asignarTexto(
        "voucherPeriodo",
        `${formatearFecha(comprobante.fecha_inicio)} — ` +
        formatearFecha(comprobante.fecha_limite)
    );

    asignarTexto(
        "voucherMetodo",
        comprobante.metodo
    );

    asignarTexto(
        "voucherFechaPago",
        formatearFecha(comprobante.fecha_pago)
    );

    asignarTexto(
        "voucherMonto",
        `S/ ${formatearMonto(
            comprobante.monto_total
        )}`
    );

    asignarTexto(
        "voucherCodigo",
        `AJ-C${String(
            comprobante.id_comprobante
        ).padStart(6, "0")}-P${String(
            comprobante.id_pago
        ).padStart(6, "0")}`
    );

    const modal =
        document.getElementById("modalComprobante");

    modal.classList.add("activo");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("voucher-abierto");
}

function cerrarComprobante(){

    const modal =
        document.getElementById("modalComprobante");

    if (!modal) {
        return;
    }

    modal.classList.remove("activo");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("voucher-abierto");
}

function imprimirComprobante(){
    window.print();
}

function asignarTexto(id, valor){
    document.getElementById(id).textContent =
        valor ?? "—";
}

function formatearMonto(valor){

    return Number(valor).toLocaleString(
        "es-PE",
        {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    );
}

function formatearFecha(valor){

    if (!valor) {
        return "—";
    }

    const fecha =
        new Date(valor.replace(" ", "T"));

    if (Number.isNaN(fecha.getTime())) {
        return valor;
    }

    return new Intl.DateTimeFormat(
        "es-PE",
        {
            dateStyle: "medium",
            timeStyle: "short"
        }
    ).format(fecha);
}

function mostrarMensaje(texto, exito){

    const mensaje =
        document.getElementById("mensaje");

    mensaje.textContent = texto || "";
    mensaje.style.color =
        exito ? "#167447" : "#b42318";
    mensaje.style.fontWeight = "700";
}

async function cargarPagos(){

    const selector =
        document.getElementById("id_pago");

    try {

        const [
            respuestaPagos,
            respuestaComprobantes
        ] = await Promise.all([
            fetch("php/pagos.php?accion=listar"),
            fetch("php/comprobantes.php?accion=listar")
        ]);

        const [
            pagos,
            comprobantes
        ] = await Promise.all([
            respuestaPagos.json(),
            respuestaComprobantes.json()
        ]);

        const pagosConComprobante =
            new Set(
                comprobantes.comprobantes.map(
                    comprobante =>
                        String(comprobante.id_pago)
                )
            );

        const pendientes =
            pagos.pagos.filter(
                pago =>
                    !pagosConComprobante.has(
                        String(pago.id_pago)
                    )
            );

        pendientes.forEach(pago => {

            const opcion =
                document.createElement("option");

            opcion.value = pago.id_pago;
            opcion.textContent =
                `Pago #${pago.id_pago} · ` +
                `${pago.cliente_nombre} · ` +
                `${pago.prenda_codigo} · ` +
                `S/ ${formatearMonto(pago.monto)}`;

            opcion.dataset.monto = pago.monto;
            selector.appendChild(opcion);
        });

        selector.addEventListener("change", () => {
            const opcion =
                selector.selectedOptions[0];

            if (opcion?.dataset.monto) {
                document.getElementById(
                    "monto_total"
                ).value = opcion.dataset.monto;
            }
        });

        if (pendientes.length === 0) {
            selector.options[0].textContent =
                "No hay pagos pendientes de comprobante";
            selector.disabled = true;
        }

    } catch {
        selector.disabled = true;
    }
}
