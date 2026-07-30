document.addEventListener("DOMContentLoaded", () => {
    cargarDanos();
    cargarDevoluciones();
});

async function registrarDano() {
    const datos = new FormData();
    datos.append("accion", "registrar");
    datos.append("id_devolucion", document.getElementById("id_devolucion").value);
    datos.append("tipo_dano", document.getElementById("tipo_dano").value.trim());
    datos.append("reposicion_acordada", document.getElementById("reposicion_acordada").value.trim());
    datos.append("fecha_registro", document.getElementById("fecha_registro").value);

    const mensaje = document.getElementById("mensajeDano");

    try {
        const respuesta = await fetch("php/danos.php", {method: "POST", body: datos});
        const resultado = await respuesta.json();
        mensaje.textContent = resultado.mensaje;

        if (resultado.exito) {
            document.getElementById("tipo_dano").value = "";
            document.getElementById("reposicion_acordada").value = "";
            await cargarDanos();
        }
    } catch (error) {
        console.error(error);
        mensaje.textContent = "No se pudo conectar con el servidor.";
    }
}

async function cargarDanos() {
    const tabla = document.getElementById("tablaDanos");
    try {
        const respuesta = await fetch("php/danos.php?accion=listar");
        const resultado = await respuesta.json();
        tabla.innerHTML = resultado.danos.map(dano => `
            <tr>
                <td>${escapar(dano.id_dano)}</td>
                <td>
                    <strong>#${escapar(dano.id_devolucion)}</strong>
                </td>
                <td>
                    <strong>#${escapar(dano.id_cliente)}</strong><br>
                    ${escapar(dano.cliente_nombre)}<br>
                    <small>DNI ${escapar(dano.cliente_dni)}</small>
                </td>
                <td>
                    <strong>#${escapar(dano.id_prenda)}</strong><br>
                    ${escapar(dano.prenda_codigo)} ·
                    ${escapar(dano.prenda_nombre)}
                </td>
                <td>${escapar(dano.tipo_dano)}</td>
                <td>${escapar(dano.reposicion_acordada)}</td>
                <td>${escapar(dano.fecha_registro)}</td>
            </tr>
        `).join("");
    } catch (error) {
        console.error(error);
        tabla.innerHTML = '<tr><td colspan="7">No se pudieron cargar los daños.</td></tr>';
    }
}

async function cargarDevoluciones() {

    const selector =
        document.getElementById("id_devolucion");

    try {

        const respuesta = await fetch(
            "php/devoluciones.php?accion=listar"
        );

        const resultado =
            await respuesta.json();

        resultado.devoluciones.forEach(devolucion => {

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

    } catch (error) {

        console.error(error);
        selector.disabled = true;
    }
}

function escapar(valor) {
    const elemento = document.createElement("div");
    elemento.textContent = valor ?? "";
    return elemento.innerHTML;
}
