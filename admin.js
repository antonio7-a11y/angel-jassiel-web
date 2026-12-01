document.addEventListener("DOMContentLoaded", () => {

    mostrarProductos();

    document.querySelector('a[href="#gestion-prendas"]')?.addEventListener("click", () => {
        document.getElementById("gestion-prendas").open = true;
    });

    const campoImagen =
        document.getElementById("imagenProducto");

    campoImagen.addEventListener(
        "input",
        mostrarVistaPrevia
    );
});

async function cerrarSesion() {
    try {
        await fetch("php/sesion.php?accion=cerrar", {
            method: "POST",
            credentials: "same-origin",
            headers: { Accept: "application/json" },
        });
    } finally {
        window.location.href = "index.html";
    }
}

async function agregarProducto() {

    const codigo = document
        .getElementById("codigoProducto")
        .value
        .trim();

    const nombre = document
        .getElementById("nombreProducto")
        .value
        .trim();

    const talla = document
        .getElementById("tallaProducto")
        .value
        .trim();

    const color = document
        .getElementById("colorProducto")
        .value
        .trim();

    const tipo = document
        .getElementById("categoriaProducto")
        .value;

    const precio = document
        .getElementById("precioProducto")
        .value
        .trim();

    const imagenUrl = document
        .getElementById("imagenProducto")
        .value
        .trim();

    const mensaje = document
        .getElementById("mensajeProducto");

    mensaje.innerText = "";

    if (
        codigo === "" ||
        nombre === "" ||
        precio === ""
    ) {
        mensaje.innerText =
            "Completa el código, nombre y precio.";

        return;
    }

    if (Number(precio) < 0) {

        mensaje.innerText =
            "El precio no puede ser negativo.";

        return;
    }

    if (
        imagenUrl !== "" &&
        !esUrlValida(imagenUrl)
    ) {
        mensaje.innerText =
            "La URL de la imagen no es válida.";

        return;
    }

    const datos = new FormData();

    datos.append("accion", "registrar");
    datos.append("codigo", codigo);
    datos.append("nombre", nombre);
    datos.append("talla", talla);
    datos.append("color", color);
    datos.append("tipo", tipo);
    datos.append("precio", precio);
    datos.append("imagen_url", imagenUrl);

    try {

        const respuesta = await fetch(
            "php/prendas.php",
            {
                method: "POST",
                body: datos
            }
        );

        const textoRespuesta =
            await respuesta.text();

        let resultado;

        try {

            resultado =
                JSON.parse(textoRespuesta);

        } catch (error) {

            console.error(
                "Respuesta del servidor:",
                textoRespuesta
            );

            throw new Error(
                "El servidor no devolvió un JSON válido."
            );
        }

        if (resultado.exito) {

            mensaje.innerText =
                "✅ Prenda guardada correctamente en MySQL.";

            limpiarFormulario();

            await mostrarProductos();

        } else {

            mensaje.innerText =
                "❌ " + resultado.mensaje;
        }

    } catch (error) {

        console.error(error);

        mensaje.innerText =
            "No se pudo conectar con el servidor.";
    }
}

async function mostrarProductos() {

    const contenedor = document
        .getElementById("listaProductos");

    contenedor.innerHTML =
        "<p>Cargando prendas desde MySQL...</p>";

    try {

        const respuesta = await fetch(
            "php/prendas.php?accion=listar"
        );

        const resultado =
            await respuesta.json();

        if (!resultado.exito) {

            contenedor.innerHTML =
                `<p>${resultado.mensaje}</p>`;

            return;
        }

        if (resultado.prendas.length === 0) {

            actualizarResumenDashboard([]);

            contenedor.innerHTML =
                "<p>No hay prendas registradas.</p>";

            return;
        }

        actualizarResumenDashboard(resultado.prendas);

        let contenido = `
            <table border="1">
                <thead>
                    <tr>
                        <th>Imagen</th>
                        <th>ID</th>
                        <th>Código</th>
                        <th>Nombre</th>
                        <th>Talla</th>
                        <th>Color</th>
                        <th>Tipo</th>
                        <th>Estado</th>
                        <th>Precio</th>
                    </tr>
                </thead>

                <tbody>
        `;

        resultado.prendas.forEach(prenda => {

            let imagen = `
                <span>Sin imagen</span>
            `;

            if (prenda.imagen_url) {

                imagen = `
                    <img
                        src="${escaparHTML(
                            prenda.imagen_url
                        )}"
                        alt="${escaparHTML(
                            prenda.nombre
                        )}"
                        width="90"
                        height="110"
                        style="
                            object-fit: cover;
                            border-radius: 8px;
                        "
                        onerror="
                            this.style.display='none';
                            this.nextElementSibling.style.display='inline';
                        "
                    >

                    <span style="display:none;">
                        Imagen no disponible
                    </span>
                `;
            }

            contenido += `
                <tr>
                    <td>${imagen}</td>

                    <td>
                        ${escaparHTML(
                            prenda.id_prenda
                        )}
                    </td>

                    <td>
                        ${escaparHTML(
                            prenda.codigo
                        )}
                    </td>

                    <td>
                        ${escaparHTML(
                            prenda.nombre
                        )}
                    </td>

                    <td>
                        ${escaparHTML(
                            prenda.talla ?? ""
                        )}
                    </td>

                    <td>
                        ${escaparHTML(
                            prenda.color ?? ""
                        )}
                    </td>

                    <td>
                        ${escaparHTML(
                            prenda.tipo
                        )}
                    </td>

                    <td>
                        ${escaparHTML(
                            prenda.estado
                        )}
                    </td>

                    <td>
                        S/ ${escaparHTML(
                            prenda.precio_alquiler
                        )}
                    </td>
                </tr>
            `;
        });

        contenido += `
                </tbody>
            </table>
        `;

        contenedor.innerHTML = contenido;

    } catch (error) {

        console.error(error);

        contenedor.innerHTML =
            "<p>Error al cargar las prendas desde MySQL.</p>";
    }
}

function actualizarResumenDashboard(prendas) {
    const categorias = [
        { clave: "TERNO", nombre: "Ternos" },
        { clave: "VESTIDO", nombre: "Vestidos" },
        { clave: "CALZADO", nombre: "Calzado" },
        { clave: "JOYA", nombre: "Joyas" },
        { clave: "DECORACION", nombre: "Decoración" }
    ];

    const total = prendas.length;
    const disponibles = prendas.filter(prenda => /disponible|libre/i.test(prenda.estado || "")).length;
    const alquiladas = prendas.filter(prenda => /alquil|reserv/i.test(prenda.estado || "")).length;

    document.getElementById("totalPrendas").textContent = total;
    document.getElementById("prendasDisponibles").textContent = disponibles;
    document.getElementById("prendasAlquiladas").textContent = alquiladas;

    const barras = categorias.map(categoria => {
        const cantidad = prendas.filter(prenda => (prenda.tipo || "").toUpperCase() === categoria.clave).length;
        const ancho = total ? Math.round(cantidad / total * 100) : 0;

        return `<div class="barra-categoria"><div><span>${categoria.nombre}</span><b>${cantidad}</b></div><span class="barra-fondo"><i style="width:${ancho}%"></i></span></div>`;
    }).join("");

    document.getElementById("graficoCategorias").innerHTML = total
        ? barras
        : '<p class="grafico-vacio">Aún no hay prendas para mostrar.</p>';

    const otros = Math.max(0, total - disponibles - alquiladas);
    const pctDisponibles = total ? Math.round(disponibles / total * 100) : 0;
    const pctAlquiladas = total ? Math.round(alquiladas / total * 100) : 0;
    const pctOtros = Math.max(0, 100 - pctDisponibles - pctAlquiladas);
    const donut = document.getElementById("graficoEstados");
    donut.style.setProperty("--disponibles", `${pctDisponibles}%`);
    donut.style.setProperty("--alquiladas", `${pctDisponibles + pctAlquiladas}%`);
    document.getElementById("porcentajeDisponibles").textContent = `${pctDisponibles}%`;
    document.getElementById("leyendaEstados").innerHTML = `
        <p><i class="leyenda-punto disponible"></i><span>Disponibles</span><b>${disponibles}</b></p>
        <p><i class="leyenda-punto alquilada"></i><span>En alquiler</span><b>${alquiladas}</b></p>
        <p><i class="leyenda-punto otros"></i><span>Otros estados</span><b>${otros}</b></p>
    `;
}

function mostrarVistaPrevia() {

    const imagenUrl = document
        .getElementById("imagenProducto")
        .value
        .trim();

    const contenedor = document
        .getElementById("vistaPreviaImagen");

    const imagen = document
        .getElementById("imagenPrevia");

    if (
        imagenUrl === "" ||
        !esUrlValida(imagenUrl)
    ) {
        contenedor.style.display = "none";
        imagen.src = "";

        return;
    }

    imagen.src = imagenUrl;
    contenedor.style.display = "block";

    imagen.onerror = function () {

        contenedor.style.display = "none";
    };
}

function limpiarFormulario() {

    document.getElementById(
        "codigoProducto"
    ).value = "";

    document.getElementById(
        "nombreProducto"
    ).value = "";

    document.getElementById(
        "tallaProducto"
    ).value = "";

    document.getElementById(
        "colorProducto"
    ).value = "";

    document.getElementById(
        "precioProducto"
    ).value = "";

    document.getElementById(
        "imagenProducto"
    ).value = "";

    document.getElementById(
        "categoriaProducto"
    ).value = "VESTIDO";

    document.getElementById(
        "vistaPreviaImagen"
    ).style.display = "none";

    document.getElementById(
        "imagenPrevia"
    ).src = "";
}

function esUrlValida(valor) {

    try {

        const url = new URL(valor);

        return (
            url.protocol === "http:" ||
            url.protocol === "https:"
        );

    } catch (error) {

        return false;
    }
}

function escaparHTML(valor) {

    const elemento =
        document.createElement("div");

    elemento.textContent =
        valor === null ||
        valor === undefined
            ? ""
            : String(valor);

    return elemento.innerHTML;
}
