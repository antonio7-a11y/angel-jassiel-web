if (localStorage.getItem("adminLogueado") !== "true") {
    window.location.href = "login.html";
}

const formatoSoles = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" });
const formularioFinanzas = document.getElementById("formMovimiento");
formularioFinanzas.elements.fecha.value = new Date().toLocaleDateString("en-CA");

document.getElementById("recargarFinanzas").addEventListener("click", cargarMovimientos);
formularioFinanzas.addEventListener("submit", async evento => {
    evento.preventDefault();
    const datos = new FormData(formularioFinanzas);
    datos.set("accion", "registrar");
    const mensaje = document.getElementById("mensajeFinanzas");
    mensaje.textContent = "Guardando…";

    try {
        const respuesta = await fetch("php/finanzas.php", { method: "POST", body: datos });
        const resultado = await respuesta.json();
        if (!respuesta.ok || !resultado.exito) throw new Error(resultado.mensaje || "No se pudo guardar el movimiento.");
        formularioFinanzas.reset();
        formularioFinanzas.elements.fecha.value = new Date().toLocaleDateString("en-CA");
        mensaje.textContent = "Movimiento guardado.";
        await cargarMovimientos();
    } catch (error) {
        mensaje.textContent = error.message || "No se pudo conectar con el servidor.";
    }
});

async function cargarMovimientos() {
    const filas = document.getElementById("filasFinanzas");
    filas.innerHTML = '<tr><td colspan="5">Cargando movimientos…</td></tr>';
    try {
        const respuesta = await fetch("php/finanzas.php?accion=listar");
        const resultado = await respuesta.json();
        if (!respuesta.ok || !resultado.exito) throw new Error(resultado.mensaje || "Error al cargar datos.");
        let ingresos = 0;
        let egresos = 0;
        if (!resultado.movimientos.length) {
            filas.innerHTML = '<tr><td colspan="5">Aún no hay movimientos registrados.</td></tr>';
        } else {
            filas.innerHTML = resultado.movimientos.map(movimiento => {
                const monto = Number(movimiento.monto);
                const ingreso = movimiento.tipo === "INGRESO";
                if (ingreso) ingresos += monto; else egresos += monto;
                return `<tr><td>${escapar(movimiento.fecha)}</td><td>${escapar(movimiento.concepto)}</td><td>${escapar(movimiento.categoria)}</td><td><span class="finanzas-tipo ${ingreso ? "ingreso" : "gasto"}">${ingreso ? "Ingreso" : "Egreso"}</span></td><td>${formatoSoles.format(monto)}</td></tr>`;
            }).join("");
        }
        document.getElementById("totalIngresos").textContent = formatoSoles.format(ingresos);
        document.getElementById("totalEgresos").textContent = formatoSoles.format(egresos);
        document.getElementById("balanceFinanciero").textContent = formatoSoles.format(ingresos - egresos);
    } catch (error) {
        filas.innerHTML = `<tr><td colspan="5">${escapar(error.message)}</td></tr>`;
    }
}

function escapar(valor) {
    const nodo = document.createElement("span");
    nodo.textContent = valor ?? "";
    return nodo.innerHTML;
}

cargarMovimientos();
