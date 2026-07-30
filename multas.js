document.addEventListener(
"DOMContentLoaded",
function(){
    listarMultas();
    cargarDevoluciones();
}
);

async function registrarMulta(){

    mensaje.textContent = "Guardando...";

    try {
    let datos=new FormData();

    datos.append("accion","registrar");

    datos.append(
    "id_devolucion",
    id_devolucion.value
    );

    datos.append(
    "monto",
    monto.value
    );

    datos.append(
    "motivo",
    motivo.value
    );

    datos.append(
    "fecha_generacion",
    fecha_generacion.value.replace("T"," ")+":00"
    );

    datos.append(
    "pagada",
    pagada.value
    );

    const r=await fetch("php/multas.php",{

        method:"POST",
        body:datos

    });

    const texto = await r.text();
    let res;

    try {
        res = JSON.parse(texto);
    } catch {
        throw new Error("El servidor devolvió una respuesta inválida.");
    }

    mensaje.textContent=res.mensaje;

    if (res.exito) {
        await listarMultas();
        await cargarDevoluciones();
    }

    } catch (error) {
        mensaje.textContent =
            "No se pudo completar el registro: " + error.message;
    }

}

async function listarMultas(){

    const r=await fetch(
    "php/multas.php?accion=listar"
    );

    const res=await r.json();

    tablaMultas.innerHTML="";

    res.multas.forEach(m=>{

        tablaMultas.innerHTML+=`

        <tr>

        <td>${m.id_multa}</td>

        <td>${m.id_devolucion}</td>

        <td>
            <strong>#${m.id_cliente}</strong><br>
            ${m.cliente_nombre}<br>
            <small>DNI ${m.cliente_dni}</small>
        </td>

        <td>
            <strong>#${m.id_prenda}</strong><br>
            ${m.prenda_codigo} · ${m.prenda_nombre}
        </td>

        <td>S/. ${m.monto}</td>

        <td>${m.motivo}</td>

        <td>${m.fecha_generacion}</td>

        <td>${m.pagada==1?"SI":"NO"}</td>

        </tr>

        `;

    });

}

async function cargarDevoluciones(){

    const selector =
        document.getElementById("id_devolucion");

    try {
        selector.innerHTML =
            '<option value="">Seleccione una devolución sin multa</option>';

        const [rDevoluciones, rMultas] = await Promise.all([
            fetch("php/devoluciones.php?accion=listar"),
            fetch("php/multas.php?accion=listar")
        ]);

        const res = await rDevoluciones.json();
        const resMultas = await rMultas.json();
        const devolucionesConMulta = new Set(
            (resMultas.multas || []).map(
                multa => String(multa.id_devolucion)
            )
        );

        res.devoluciones
        .filter(devolucion =>
            !devolucionesConMulta.has(String(devolucion.id_devolucion))
        )
        .forEach(devolucion => {

            const opcion =
                document.createElement("option");

            opcion.value = devolucion.id_devolucion;
            opcion.textContent =
                `#${devolucion.id_devolucion} · ` +
                `${devolucion.cliente_nombre} · ` +
                `${devolucion.prenda_codigo} · ` +
                devolucion.prenda_nombre;

            selector.appendChild(opcion);
        });

    } catch {

        selector.disabled = true;
    }
}
