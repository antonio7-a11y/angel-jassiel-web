function filtrarCategoria(categoria, evento) {

    const buscador =
        document.getElementById("buscador");

    if (buscador) {
        buscador.value = "";
    }

    document
        .getElementById("catalogo")
        ?.classList
        .remove("modo-busqueda");

    const categorias =
        document.querySelectorAll(".categoria");

    categorias.forEach(item => {

        item.classList.remove("sin-resultados");

        if (categoria === "todos") {

            item.style.display = "grid";

        } else if (
            item.classList.contains(categoria)
        ) {

            item.style.display = "grid";

        } else {

            item.style.display = "none";

        }

        item.querySelectorAll(".card").forEach(card => {
            card.style.display = "";

            if (
                card.classList.contains("card-extra")
            ) {
                card.hidden =
                    item.dataset.expandida !== "true";
            }
        });

    });

    document
        .querySelectorAll(".btn-ver-mas")
        .forEach(boton => {
            boton.hidden =
                boton.previousElementSibling
                    ?.style.display === "none";
        });

    /*
        También filtramos las prendas
        que vienen desde MySQL.
    */

    const productosDinamicos =
        document.querySelectorAll(
            "#productos-dinamicos .card"
        );

    productosDinamicos.forEach(card => {

        if (categoria === "todos") {

            card.style.display = "";

        } else {

            if (
                card.classList.contains(categoria)
            ) {

                card.style.display = "";

            } else {

                card.style.display = "none";

            }

        }

    });

    const botones =
        document.querySelectorAll(".filtro-btn");

    botones.forEach(btn => {

        btn.classList.remove("active");
        btn.setAttribute("aria-pressed", "false");

    });

    if (
        evento &&
        evento.currentTarget
    ) {

        evento.currentTarget
            .classList
            .add("active");

        evento.currentTarget
            .setAttribute("aria-pressed", "true");

    }

    actualizarPresentacionCatalogo();

}


/* ===============================
        BUSCAR PRODUCTOS
================================ */

function buscarProducto() {

    const filtro =
        document
            .getElementById("buscador")
            .value
            .toUpperCase();

    const buscando =
        filtro.trim() !== "";

    document
        .getElementById("catalogo")
        ?.classList
        .toggle(
            "modo-busqueda",
            buscando
        );

    const tarjetas =
        document.querySelectorAll(".card");

    document
        .querySelectorAll(".categoria")
        .forEach(categoria => {
            categoria.classList.remove("sin-resultados");
            categoria.style.display = "grid";
        });

    document
        .querySelectorAll(".filtro-btn")
        .forEach((boton, indice) => {
            boton.classList.toggle("active", indice === 0);
            boton.setAttribute(
                "aria-pressed",
                indice === 0 ? "true" : "false"
            );
        });

    document
        .querySelectorAll(".btn-ver-mas")
        .forEach(boton => {
            boton.hidden = buscando;
        });

    tarjetas.forEach(card => {

        if (
            card.classList.contains("card-extra")
        ) {
            const seccion =
                card.closest(".categoria");

            card.hidden =
                !buscando &&
                seccion?.dataset.expandida !== "true";
        }

        const titulo =
            card.querySelector("h3");

        if (!titulo) {

            return;

        }

        const texto =
            titulo.textContent ||
            titulo.innerText;

        if (
            texto
                .toUpperCase()
                .includes(filtro)
        ) {

            card.style.display = "";

        } else {

            card.style.display = "none";

        }

    });

    actualizarPresentacionCatalogo();

}


/* ===============================
   OCULTAR CATEGORÍAS SIN RESULTADOS
================================ */

function actualizarPresentacionCatalogo() {

    let hayResultados = false;

    document
        .querySelectorAll(".categoria")
        .forEach(seccion => {

            seccion.classList.remove("sin-resultados");

            const titulo =
                seccion.previousElementSibling;

            const categoriaSeleccionada =
                seccion.style.display !== "none";

            const tieneTarjetasVisibles =
                Array.from(
                    seccion.querySelectorAll(".card")
                ).some(
                    card =>
                        !card.hidden &&
                        card.style.display !== "none"
                );

            const mostrar =
                categoriaSeleccionada &&
                tieneTarjetasVisibles;

            if (
                titulo &&
                titulo.classList.contains(
                    "categoria-titulo"
                )
            ) {
                titulo.hidden = !mostrar;
            }

            if (
                categoriaSeleccionada &&
                !tieneTarjetasVisibles
            ) {
                seccion.classList.add(
                    "sin-resultados"
                );
            }

            if (mostrar) {
                hayResultados = true;
            }

        });

    const tarjetasDinamicas =
        Array.from(
            document.querySelectorAll(
                "#productos-dinamicos .card"
            )
        );

    const seccionDinamica =
        document.getElementById("catalogo-admin");

    const hayDinamicasVisibles =
        tarjetasDinamicas.some(
            card =>
                !card.hidden &&
                card.style.display !== "none"
        );

    if (seccionDinamica) {
        seccionDinamica.hidden =
            tarjetasDinamicas.length === 0 ||
            !hayDinamicasVisibles;
    }

    hayResultados =
        hayResultados ||
        hayDinamicasVisibles;

    const mensajeVacio =
        document.getElementById(
            "catalogoSinResultados"
        );

    if (mensajeVacio) {
        mensajeVacio.hidden = hayResultados;
    }

}


/* ===============================
        RESERVA POR WHATSAPP
================================ */

function enviarReserva() {

    const nombre =
        document
            .getElementById("nombre")
            .value;

    const telefono =
        document
            .getElementById("telefono")
            .value;

    const producto =
        document
            .getElementById("producto")
            .value;

    const fecha =
        document
            .getElementById("fechaEvento")
            .value;

    const comentario =
        document
            .getElementById("comentario")
            .value;

    if (
        nombre.trim() === "" ||
        telefono.trim() === "" ||
        producto.trim() === "" ||
        fecha.trim() === ""
    ) {

        alert(
            "Complete los datos obligatorios de la reserva."
        );

        return;

    }

    const mensaje =
`Hola, deseo realizar una reserva.

Nombre: ${nombre}
Teléfono: ${telefono}
Producto: ${producto}
Fecha del evento: ${fecha}

Comentarios:
${comentario}`;

    /*
        Cambia este número si deseas usar
        otro WhatsApp.
    */

    const numero = "51939736403";

    const url =
        `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;

    window.open(
        url,
        "_blank"
    );

}


/* ===============================
     SELECCIONAR PRODUCTO
================================ */

function reservarProducto(nombreProducto) {

    const campoProducto =
        document.getElementById("producto");

    if (campoProducto) {

        campoProducto.value =
            nombreProducto;

    }

    const seccionReservas =
        document.getElementById("reservas");

    if (seccionReservas) {

        seccionReservas.scrollIntoView({

            behavior: "smooth"

        });

    }

}


/* ===============================
    CARGAR PRODUCTOS DESDE MYSQL
================================ */

async function cargarProductosAdmin() {

    const contenedor =
        document.getElementById(
            "productos-dinamicos"
        );

    if (!contenedor) {

        return;

    }

    contenedor.innerHTML =
        "<p>Cargando prendas desde MySQL...</p>";

    try {

        const respuesta =
            await fetch(
                "php/prendas.php?accion=listar"
            );

        const texto =
            await respuesta.text();

        let resultado;

        try {

            resultado =
                JSON.parse(texto);

        } catch (error) {

            console.error(
                "Respuesta recibida del PHP:",
                texto
            );

            contenedor.innerHTML =
                "<p>El servidor devolvió una respuesta incorrecta.</p>";

            return;

        }

        if (!resultado.exito) {

            contenedor.innerHTML =
                `<p>${escaparHTML(
                    resultado.mensaje
                )}</p>`;

            return;

        }

        contenedor.innerHTML = "";

        const prendasConFoto =
            (resultado.prendas || []).filter(
                prenda =>
                    prenda.imagen_url &&
                    prenda.imagen_url.trim() !== ""
            );

        if (
            prendasConFoto.length === 0
        ) {

            contenedor.innerHTML =
                "<p>No hay prendas agregadas recientemente.</p>";

            return;

        }

        prendasConFoto.forEach(prenda => {

            const categoriaCss =
                convertirCategoriaCss(
                    prenda.tipo
                );

            const imagen =
                escaparAtributo(
                    prenda.imagen_url
                );

            const nombre =
                escaparHTML(
                    prenda.nombre
                );

            const precio =
                Number(
                    prenda.precio_alquiler
                ).toFixed(2);

            contenedor.insertAdjacentHTML(
                "beforeend",
                `
                <div class="card ${categoriaCss}">

                    <img
                        src="${imagen}"
                        alt="${nombre}"
                        onerror="this.onerror=null; this.closest('.card').remove()"
                    >

                    <h3>
                        ${nombre}
                    </h3>

                    <button
                        type="button"
                        class="btn-reservar"
                        onclick='reservarProducto(${JSON.stringify(
                            prenda.nombre
                        )})'
                    >

                        Reservar

                    </button>

                    <p>

                        Categoría:
                        ${escaparHTML(
                            nombreCategoria(
                                prenda.tipo
                            )
                        )}

                    </p>

                    <span>

                        S/ ${precio}

                    </span>

                </div>
                `
            );

        });

    } catch (error) {

        console.error(error);

        contenedor.innerHTML =
            "<p>No se pudieron cargar las prendas desde MySQL.</p>";

    }

}


/* ===============================
       VERIFICAR ADMIN
================================ */

async function verificarAdministrador() {
    let esAdmin = false;

    try {
        const respuesta = await fetch("php/sesion.php?accion=estado", {
            credentials: "same-origin",
            headers: { Accept: "application/json" },
            cache: "no-store",
        });
        const sesion = respuesta.ok ? await respuesta.json() : null;
        esAdmin = sesion?.autenticado === true;
    } catch (error) {
        esAdmin = false;
    }

    const boton =
        document.getElementById(
            "btnAdmin"
        );

    const cerrar =
        document.getElementById(
            "cerrarSesionItem"
        );

    const cerrarAdmin =
        document.getElementById(
            "btnCerrarAdmin"
        );

    const panelAdmin =
        document.getElementById(
            "btnPanelAdmin"
        );

    const enlaceAdmin =
        document.getElementById(
            "enlaceAdmin"
        );
    const accesoAdmin = document.getElementById("enlaceAdminItem");

    if (boton) {

        boton.style.display =
            esAdmin
                ? "block"
                : "none";

    }

    if (cerrar) {

        cerrar.style.display =
            esAdmin
                ? "block"
                : "none";

    }

    if (cerrarAdmin) {

        cerrarAdmin.style.display =
            esAdmin
                ? "block"
                : "none";

    }

    if (panelAdmin) {

        panelAdmin.style.display =
            esAdmin
                ? "flex"
                : "none";

    }

    if (enlaceAdmin) {
        enlaceAdmin.href = "admin.html";
        enlaceAdmin.textContent = "Panel Admin";
    }

    if (accesoAdmin) {
        accesoAdmin.style.display = esAdmin ? "" : "none";
    }

}


/* ===============================
          CERRAR SESIÓN
================================ */

async function cerrarSesion() {
    try {
        await fetch("php/sesion.php?accion=cerrar", {
            method: "POST",
            credentials: "same-origin",
            headers: { Accept: "application/json" },
        });
    } finally {
        window.location.reload();
    }
}


/* ===============================
          ABRIR MODAL
================================ */

function abrirModal() {

    const modal =
        document.getElementById(
            "modalProducto"
        );

    const mensaje =
        document.getElementById(
            "mensajeProducto"
        );

    if (mensaje) {

        mensaje.textContent = "";

    }

    if (modal) {

        modal.style.display =
            "block";

    }

}


/* ===============================
          CERRAR MODAL
================================ */

function cerrarModal() {

    const modal =
        document.getElementById(
            "modalProducto"
        );

    if (modal) {

        modal.style.display =
            "none";

    }

}
/* ===============================
      GUARDAR PRODUCTO EN MYSQL
================================ */
async function guardarProducto() {

    const codigo =
        document.getElementById("nuevoCodigo")
        .value
        .trim();

    const nombre =
        document.getElementById("nuevoNombre")
        .value
        .trim();

    const talla =
        document.getElementById("nuevaTalla")
        .value
        .trim();

    const color =
        document.getElementById("nuevoColor")
        .value
        .trim();

    const tipo =
        document.getElementById("nuevaCategoria")
        .value;

    const precio =
        document.getElementById("nuevoPrecio")
        .value
        .trim();

    const imagen =
        document.getElementById("nuevaImagen")
        .value
        .trim();

    const mensaje =
        document.getElementById("mensajeProducto");

    mensaje.textContent = "";

    if (
        codigo === "" ||
        nombre === "" ||
        talla === "" ||
        color === "" ||
        precio === "" ||
        imagen === ""
    ) {
        mensaje.style.color = "red";
        mensaje.textContent = "Complete todos los campos.";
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
    datos.append("imagen_url", imagen);
    try {

        mensaje.style.color =
            "#d4af37";

        mensaje.textContent =
            "Guardando prenda...";

        const respuesta =
            await fetch(
                "php/prendas.php",
                {
                    method: "POST",
                    body: datos
                }
            );

        const texto =
            await respuesta.text();

        let resultado;

        try {

            resultado =
                JSON.parse(texto);

        } catch (error) {

            console.error(
                "Respuesta recibida del PHP:",
                texto
            );

            mensaje.style.color =
                "red";

            mensaje.textContent =
                "El servidor devolvió una respuesta incorrecta.";

            return;

        }

        if (!resultado.exito) {

            mensaje.style.color =
                "red";

            mensaje.textContent =
                "❌ " + resultado.mensaje;

            return;

        }

        mensaje.style.color =
            "green";

        mensaje.textContent =
            "✅ Prenda guardada correctamente en MySQL.";

       document.getElementById("nuevoCodigo").value = "";
document.getElementById("nuevoNombre").value = "";
document.getElementById("nuevaTalla").value = "";
document.getElementById("nuevoColor").value = "";
document.getElementById("nuevoPrecio").value = "";
document.getElementById("nuevaCategoria").value = "TERNO";
document.getElementById("nuevaImagen").value = "";

        await cargarProductosAdmin();

        setTimeout(() => {

            cerrarModal();

        }, 1000);

    } catch (error) {

        console.error(error);

        mensaje.style.color =
            "red";

        mensaje.textContent =
            "No se pudo conectar con el servidor.";

    }

}


/* ===============================
        GENERAR CÓDIGO
================================ */

function generarCodigo(tipo) {

    const prefijos = {

        TERNO: "TER",

        VESTIDO: "VES",

        CALZADO: "CAL",

        JOYA: "JOY",

        DECORACION: "DEC"

    };

    const fecha =
        new Date();

    const marcaTiempo =

        fecha
            .getFullYear()
            .toString()
            .slice(-2)

        +

        String(
            fecha.getMonth() + 1
        ).padStart(2, "0")

        +

        String(
            fecha.getDate()
        ).padStart(2, "0")

        +

        String(
            fecha.getHours()
        ).padStart(2, "0")

        +

        String(
            fecha.getMinutes()
        ).padStart(2, "0")

        +

        String(
            fecha.getSeconds()
        ).padStart(2, "0");

    const aleatorio =
        Math.floor(
            100 +
            Math.random() * 900
        );

    return (
        `${prefijos[tipo] || "PRE"}-` +
        `${marcaTiempo}-` +
        `${aleatorio}`
    );

}


/* ===============================
    CONVERTIR CATEGORÍA A CSS
================================ */

function convertirCategoriaCss(tipo) {

    const categorias = {

        TERNO: "ternos",

        VESTIDO: "vestidos",

        CALZADO: "calzado",

        JOYA: "joyas",

        DECORACION: "decoraciones"

    };

    return categorias[tipo] || "";

}


/* ===============================
    MOSTRAR NOMBRE CATEGORÍA
================================ */

function nombreCategoria(tipo) {

    const nombres = {

        TERNO: "Ternos",

        VESTIDO: "Vestidos",

        CALZADO: "Calzado",

        JOYA: "Joyas",

        DECORACION: "Decoraciones"

    };

    return nombres[tipo] || tipo;

}


/* ===============================
       VALIDAR URL
================================ */

function esUrlValida(valor) {

    try {

        const url =
            new URL(valor);

        return (

            url.protocol === "http:" ||

            url.protocol === "https:"

        );

    } catch (error) {

        return false;

    }

}


/* ===============================
     PROTEGER TEXTO HTML
================================ */

function escaparHTML(valor) {

    const elemento =
        document.createElement("div");

    if (
        valor === null ||
        valor === undefined
    ) {

        elemento.textContent = "";

    } else {

        elemento.textContent =
            String(valor);

    }

    return elemento.innerHTML;

}


/* ===============================
   PROTEGER ATRIBUTOS HTML
================================ */

function escaparAtributo(valor) {

    return escaparHTML(valor)
        .replace(
            /"/g,
            "&quot;"
        );

}


/* ===============================
     PRENDAS ADICIONALES Y VER MÁS
================================ */

const productosAdicionales = {
    ternos: [
        { nombre: "Terno Negro Clásico", descripcion: "Elegancia sobria para ceremonias y eventos formales.", precio: 100, imagen: "imagenes/catalogo/ternos-nuevos/terno-negro-clasico.jpg" },
        { nombre: "Terno Azul Royal", descripcion: "Azul intenso con corte moderno y distinguido.", precio: 105, imagen: "imagenes/catalogo/ternos-nuevos/terno-azul-royal.jpg" },
        { nombre: "Terno Gris Oxford", descripcion: "Tono gris versátil para reuniones y matrimonios.", precio: 95, imagen: "imagenes/catalogo/ternos-nuevos/terno-gris-oxford.webp" },
        { nombre: "Esmoquin de Novio", descripcion: "Esmoquin refinado para una ceremonia inolvidable.", precio: 135, imagen: "imagenes/catalogo/ternos-nuevos/esmoquin-novio.jpg?v=20260730-2" },
        { nombre: "Terno Beige Elegante", descripcion: "Ideal para bodas de día y celebraciones al aire libre.", precio: 100, imagen: "imagenes/catalogo/ternos-nuevos/terno-beige-elegante.jpg?v=20260730-3" },
        { nombre: "Terno Slim Fit", descripcion: "Silueta entallada para un estilo joven y actual.", precio: 110, imagen: "imagenes/catalogo/ternos-nuevos/terno-slim-fit.png" },
        { nombre: "Terno Borgoña", descripcion: "Color especial para destacar en eventos nocturnos.", precio: 120, imagen: "imagenes/catalogo/ternos-nuevos/terno-borgona.jpg" },
        { nombre: "Terno Ejecutivo Premium", descripcion: "Presencia profesional con acabado de alta calidad.", precio: 115, imagen: "imagenes/catalogo/ternos-nuevos/terno-ejecutivo-premium.jpg?v=20260730-2" },
        { nombre: "Terno Tres Piezas", descripcion: "Conjunto completo con chaleco para máxima elegancia.", precio: 130, imagen: "imagenes/catalogo/ternos-nuevos/terno-tres-piezas.jpg" },
        { nombre: "Terno Ceremonia Azul", descripcion: "Diseñado para novios, padrinos y ocasiones especiales.", precio: 125, imagen: "imagenes/catalogo/ternos-nuevos/terno-ceremonia-azul.jpg" }
    ],
    vestidos: [
        { nombre: "Vestido Sirena de Novia", descripcion: "Silueta sirena que realza la figura con elegancia.", precio: 220, imagen: "imagenes/catalogo/vestidos-nuevos/vestido-sirena-novia.jpg" },
        { nombre: "Vestido Quinceañera Azul", descripcion: "Falda amplia y estilo de princesa para quince años.", precio: 180, imagen: "imagenes/catalogo/vestidos-nuevos/vestido-quinceanera-azul.jpg" },
        { nombre: "Vestido Princesa Blanco", descripcion: "Diseño voluminoso para una boda de ensueño.", precio: 250, imagen: "imagenes/catalogo/vestidos-nuevos/vestido-princesa-blanco.jpg" },
        { nombre: "Vestido Encaje Romántico", descripcion: "Encaje delicado para bodas y ceremonias especiales.", precio: 190, imagen: "imagenes/catalogo/vestidos-nuevos/vestido-encaje-romantico.jpg" },
        { nombre: "Vestido Novia Clásico", descripcion: "Vestido blanco tradicional con acabado sofisticado.", precio: 240, imagen: "imagenes/catalogo/vestidos-nuevos/vestido-novia-clasico.jpg" },
        { nombre: "Vestido Gala Rojo", descripcion: "Color intenso y presencia para celebraciones nocturnas.", precio: 150, imagen: "imagenes/catalogo/vestidos-nuevos/vestido-gala-rojo.jpg" },
        { nombre: "Vestido Noche Azul", descripcion: "Diseño largo y elegante para fiestas formales.", precio: 145, imagen: "imagenes/catalogo/vestidos-nuevos/vestido-noche-azul.jpg" },
        { nombre: "Vestido Quinceañera Rosa", descripcion: "Estilo romántico con falda amplia y delicada.", precio: 175, imagen: "imagenes/catalogo/vestidos-nuevos/vestido-quinceanera-rosa.jpg" },
        { nombre: "Vestido Novia Minimalista", descripcion: "Líneas limpias y modernas para una boda elegante.", precio: 210, imagen: "imagenes/catalogo/vestidos-nuevos/vestido-novia-minimalista.jpg" },
        { nombre: "Vestido Gala Esmeralda", descripcion: "Tono esmeralda para destacar en eventos exclusivos.", precio: 160, imagen: "imagenes/catalogo/vestidos-nuevos/vestido-gala-esmeralda.jpg" }
    ],
    calzado: [
        { nombre: "Zapato Oxford Negro", descripcion: "Calzado formal clásico para ternos oscuros.", precio: 60, imagen: "imagenes/catalogo/calzado-nuevo/zapato-oxford-negro.jpg" },
        { nombre: "Zapato Oxford Marrón", descripcion: "Cuero marrón para combinar con ternos azules y beige.", precio: 60, imagen: "imagenes/catalogo/calzado-nuevo/zapato-oxford-marron.jpg" },
        { nombre: "Zapato Charol Premium", descripcion: "Brillo elegante para bodas y eventos de gala.", precio: 70, imagen: "imagenes/catalogo/calzado-nuevo/zapato-charol-premium.jpg?v=20260730-2" },
        { nombre: "Zapato Ejecutivo Negro", descripcion: "Diseño cómodo y sobrio para ocasiones formales.", precio: 55, imagen: "imagenes/catalogo/calzado-nuevo/zapato-ejecutivo-negro.jpg" },
        { nombre: "Tacones Negros Clásicos", descripcion: "Tacos versátiles para vestidos de noche.", precio: 65, imagen: "imagenes/catalogo/calzado-nuevo/tacones-negros-clasicos.jpg" },
        { nombre: "Tacones Rojos de Gala", descripcion: "Color vibrante para un look elegante y atrevido.", precio: 70, imagen: "imagenes/catalogo/calzado-nuevo/tacones-rojos-gala.jpg" },
        { nombre: "Tacones Dorados", descripcion: "Acabado dorado para bodas y celebraciones especiales.", precio: 75, imagen: "imagenes/catalogo/calzado-nuevo/tacones-dorados.jpg" },
        { nombre: "Sandalias Plateadas", descripcion: "Sandalias de taco fino para vestidos de fiesta.", precio: 65, imagen: "imagenes/catalogo/calzado-nuevo/sandalias-plateadas.jpg" },
        { nombre: "Zapatos de Novia", descripcion: "Calzado blanco delicado para completar el vestido.", precio: 80, imagen: "imagenes/catalogo/calzado-nuevo/zapatos-novia.jpg" },
        { nombre: "Tacones Nude Elegantes", descripcion: "Tono neutro que combina con cualquier vestido.", precio: 60, imagen: "imagenes/catalogo/calzado-nuevo/tacones-nude-elegantes.jpg" }
    ],
    joyas: [
        { nombre: "Collar Dorado Clásico", descripcion: "Detalle dorado para realzar cualquier vestido.", precio: 75, imagen: "imagenes/catalogo/joyas-nuevas/collar-dorado-clasico.jpg" },
        { nombre: "Collar de Diamantes", descripcion: "Brillo sofisticado para vestidos de gala.", precio: 120, imagen: "imagenes/catalogo/joyas-nuevas/collar-diamantes.jpg" },
        { nombre: "Aretes de Perlas", descripcion: "Perlas elegantes para bodas y ceremonias.", precio: 55, imagen: "imagenes/catalogo/joyas-nuevas/aretes-perlas.jpg" },
        { nombre: "Pulsera Dorada", descripcion: "Accesorio fino con acabado cálido y elegante.", precio: 60, imagen: "imagenes/catalogo/joyas-nuevas/pulsera-dorada.jpg" },
        { nombre: "Set de Joyería Cristal", descripcion: "Conjunto luminoso para ocasiones especiales.", precio: 85, imagen: "imagenes/catalogo/joyas-nuevas/set-joyeria-cristal.jpg" },
        { nombre: "Tiara de Cristales", descripcion: "Corona delicada para novias y quinceañeras.", precio: 90, imagen: "imagenes/catalogo/joyas-nuevas/tiara-cristales.jpg" },
        { nombre: "Collar de Plata", descripcion: "Diseño moderno y sutil para eventos elegantes.", precio: 65, imagen: "imagenes/catalogo/joyas-nuevas/collar-plata.jpg" },
        { nombre: "Collar Esmeralda", descripcion: "Piedra verde que aporta color y distinción.", precio: 110, imagen: "imagenes/catalogo/joyas-nuevas/collar-esmeralda.jpg" },
        { nombre: "Aretes Dorados", descripcion: "Aretes finos para complementar vestidos de fiesta.", precio: 50, imagen: "imagenes/catalogo/joyas-nuevas/aretes-dorados.jpg" },
        { nombre: "Pulsera de Diamantes", descripcion: "Brillo exclusivo para una ocasión inolvidable.", precio: 100, imagen: "imagenes/catalogo/joyas-nuevas/pulsera-diamantes.jpg" }
    ],
    decoraciones: [
        { nombre: "Arco Floral de Boda", descripcion: "Arco con flores para ceremonias y sesiones fotográficas.", precio: 150, imagen: "imagenes/catalogo/decoraciones-nuevas/arco-floral-boda.jpg" },
        { nombre: "Mesa Floral Elegante", descripcion: "Arreglo completo para una recepción sofisticada.", precio: 120, imagen: "imagenes/catalogo/decoraciones-nuevas/mesa-floral-elegante.jpg" },
        { nombre: "Centros de Mesa Florales", descripcion: "Conjunto decorativo para mesas de invitados.", precio: 90, imagen: "imagenes/catalogo/decoraciones-nuevas/centros-mesa-florales.jpg" },
        { nombre: "Cortina de Luces", descripcion: "Iluminación cálida para crear un ambiente romántico.", precio: 110, imagen: "imagenes/catalogo/decoraciones-nuevas/cortina-luces.jpg" },
        { nombre: "Fondo Floral Romántico", descripcion: "Panel de flores para fotografías y mesa principal.", precio: 140, imagen: "imagenes/catalogo/decoraciones-nuevas/fondo-floral-romantico.jpg" },
        { nombre: "Recepción Floral Premium", descripcion: "Ambientación floral para matrimonios y aniversarios.", precio: 160, imagen: "imagenes/catalogo/decoraciones-nuevas/recepcion-floral-premium.jpg" },
        { nombre: "Mesa con Velas", descripcion: "Decoración íntima con velas y detalles florales.", precio: 100, imagen: "imagenes/catalogo/decoraciones-nuevas/mesa-velas.jpg" },
        { nombre: "Boda Jardín Natural", descripcion: "Ambientación exterior con flores y elementos naturales.", precio: 180, imagen: "imagenes/catalogo/decoraciones-nuevas/boda-jardin-natural.jpg" },
        { nombre: "Salón de Boda Elegante", descripcion: "Decoración integral para recepciones formales.", precio: 220, imagen: "imagenes/catalogo/decoraciones-nuevas/salon-boda-elegante.jpg" },
        { nombre: "Decoración Dorada de Gala", descripcion: "Acabados dorados para una celebración de lujo.", precio: 200, imagen: "imagenes/catalogo/decoraciones-nuevas/decoracion-dorada-gala.jpg" }
    ]
};

function crearTarjetaAdicional(producto, categoria) {

    const tarjeta = document.createElement("div");
    tarjeta.className = "card card-extra";
    tarjeta.hidden = true;

    const imagen = document.createElement("img");
    imagen.src = producto.imagen.replace("/all?lock=", "?lock=");
    imagen.alt = producto.nombre;
    imagen.addEventListener("error", function() {
        tarjeta.remove();
    }, { once: true });

    const titulo = document.createElement("h3");
    titulo.textContent = producto.nombre;

    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "btn-reservar";
    boton.textContent = "Reservar";
    boton.addEventListener(
        "click",
        () => reservarProducto(producto.nombre)
    );

    const descripcion = document.createElement("p");
    descripcion.textContent = producto.descripcion;

    const precio = document.createElement("span");
    precio.textContent = `S/ ${producto.precio}`;

    tarjeta.append(
        imagen,
        titulo,
        boton,
        descripcion,
        precio
    );

    return tarjeta;
}

function actualizarBotonVerMas(seccion, boton) {

    const expandida =
        seccion.dataset.expandida === "true";

    const cantidad =
        seccion.querySelectorAll(
            ".card-extra"
        ).length;

    boton.innerHTML = expandida
        ? `<i class="fa-solid fa-chevron-up"></i>
           <span>Ver menos</span>`
        : `<i class="fa-solid fa-plus"></i>
           <span>Ver más</span>
           <small>${cantidad} prendas</small>`;

    boton.setAttribute(
        "aria-expanded",
        String(expandida)
    );
}

function configurarCatalogoExpandible() {

    Object.entries(productosAdicionales)
        .forEach(([categoria, productos]) => {

            const seccion =
                document.querySelector(
                    `.categoria.${categoria}`
                );

            if (!seccion) {
                return;
            }

            productos.forEach(producto => {
                seccion.appendChild(
                    crearTarjetaAdicional(producto, categoria)
                );
            });

            seccion.dataset.expandida = "false";

            const boton =
                document.createElement("button");

            boton.type = "button";
            boton.className = "btn-ver-mas";
            boton.setAttribute(
                "aria-label",
                `Mostrar más prendas de ${categoria}`
            );

            actualizarBotonVerMas(
                seccion,
                boton
            );

            boton.addEventListener("click", () => {

                const expandir =
                    seccion.dataset.expandida !== "true";

                seccion.dataset.expandida =
                    String(expandir);

                seccion
                    .querySelectorAll(".card-extra")
                    .forEach(card => {
                        card.hidden = !expandir;
                    });

                actualizarBotonVerMas(
                    seccion,
                    boton
                );

            });

            seccion.insertAdjacentElement(
                "afterend",
                boton
            );

        });

}


/* ===============================
  CERRAR MODAL HACIENDO CLIC FUERA
================================ */

window.onclick =
    function(evento) {

        const modal =
            document.getElementById(
                "modalProducto"
            );

        if (
            modal &&
            evento.target === modal
        ) {

            cerrarModal();

        }

    };


function configurarCarruselPortada() {

    const portada = document.querySelector(".hero");

    if (!portada) {
        return;
    }

    const diapositivas = Array.from(
        portada.querySelectorAll(".hero-slide")
    );
    const contenedorPuntos =
        portada.querySelector(".hero-carousel-dots");
    const botonAnterior =
        portada.querySelector(".hero-carousel-prev");
    const botonSiguiente =
        portada.querySelector(".hero-carousel-next");

    if (
        diapositivas.length < 2 ||
        !contenedorPuntos ||
        !botonAnterior ||
        !botonSiguiente
    ) {
        return;
    }

    let indiceActual = 0;
    let temporizador = null;

    const movimientoReducido =
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

    const puntos = diapositivas.map(
        (diapositiva, indice) => {

            const punto =
                document.createElement("button");

            punto.type = "button";
            punto.className = "hero-carousel-dot";
            punto.setAttribute(
                "aria-label",
                `Mostrar imagen ${indice + 1}`
            );

            punto.addEventListener("click", () => {
                mostrarDiapositiva(indice);
                iniciarCarrusel();
            });

            contenedorPuntos.appendChild(punto);

            return punto;
        }
    );

    function mostrarDiapositiva(indice) {

        indiceActual =
            (indice + diapositivas.length) %
            diapositivas.length;

        diapositivas.forEach(
            (diapositiva, posicion) => {

                const activa =
                    posicion === indiceActual;

                diapositiva.classList.toggle(
                    "is-active",
                    activa
                );

                puntos[posicion].classList.toggle(
                    "is-active",
                    activa
                );

                puntos[posicion].setAttribute(
                    "aria-current",
                    activa ? "true" : "false"
                );
            }
        );
    }

    function detenerCarrusel() {

        if (temporizador) {
            window.clearInterval(temporizador);
            temporizador = null;
        }
    }

    function iniciarCarrusel() {

        detenerCarrusel();

        if (movimientoReducido) {
            return;
        }

        temporizador = window.setInterval(
            () => mostrarDiapositiva(
                indiceActual + 1
            ),
            6000
        );
    }

    botonAnterior.addEventListener("click", () => {
        mostrarDiapositiva(indiceActual - 1);
        iniciarCarrusel();
    });

    botonSiguiente.addEventListener("click", () => {
        mostrarDiapositiva(indiceActual + 1);
        iniciarCarrusel();
    });

    portada.addEventListener(
        "mouseenter",
        detenerCarrusel
    );
    portada.addEventListener(
        "mouseleave",
        iniciarCarrusel
    );
    portada.addEventListener(
        "focusin",
        detenerCarrusel
    );
    portada.addEventListener(
        "focusout",
        iniciarCarrusel
    );

    portada.addEventListener("keydown", evento => {

        if (evento.key === "ArrowLeft") {
            mostrarDiapositiva(indiceActual - 1);
            iniciarCarrusel();
        }

        if (evento.key === "ArrowRight") {
            mostrarDiapositiva(indiceActual + 1);
            iniciarCarrusel();
        }
    });

    mostrarDiapositiva(0);
    iniciarCarrusel();
}

function configurarCarruselAutomatico() {

    const diapositivas = Array.from(
        document.querySelectorAll(
            ".hero .hero-slide"
        )
    );

    if (diapositivas.length < 2) {
        return;
    }

    let indiceActual = 0;

    function mostrarSiguienteImagen() {

        diapositivas[indiceActual]
            .classList.remove("is-active");

        indiceActual =
            (indiceActual + 1) %
            diapositivas.length;

        diapositivas[indiceActual]
            .classList.add("is-active");
    }

    window.setInterval(
        mostrarSiguienteImagen,
        5000
    );
}

function configurarAccesoCatalogo() {

    const catalogo = document.getElementById("catalogo");
    const navbar = document.querySelector(".navbar");
    const enlaces = document.querySelectorAll('a[href="#catalogo"]');

    if (!catalogo || enlaces.length === 0) {
        return;
    }

    const mostrarCatalogo = (desplazar = true) => {
        catalogo.classList.add("is-visible");
        catalogo.setAttribute("aria-hidden", "false");
        navbar?.classList.add("catalogo-activo");

        enlaces.forEach(enlace => {
            enlace.setAttribute("aria-expanded", "true");
        });

        if (window.location.hash !== "#catalogo") {
            window.history.pushState(null, "", "#catalogo");
        }

        if (desplazar) {
            requestAnimationFrame(() => {
                catalogo.scrollIntoView({ behavior: "smooth", block: "start" });
            });
        }
    };

    enlaces.forEach(enlace => {
        enlace.addEventListener("click", evento => {
            if (catalogo.classList.contains("is-visible")) {
                return;
            }

            evento.preventDefault();
            mostrarCatalogo();
        });
    });

    // La portada siempre inicia sin el catálogo, incluso si quedó un hash guardado.
    if (window.location.hash === "#catalogo") {
        window.history.replaceState(
            null,
            "",
            `${window.location.pathname}${window.location.search}`
        );
    }
}


/* ===============================
       INICIAR LA PÁGINA
================================ */

document.addEventListener(
    "DOMContentLoaded",
    function() {

        configurarCarruselAutomatico();

        configurarAccesoCatalogo();

        configurarCatalogoExpandible();

        verificarAdministrador();

        cargarProductosAdmin();

    }
);
