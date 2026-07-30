(function () {
    "use strict";

    const selectorImagenes =
        "img:not(#imagenPrevia):not([data-no-zoom])";

    let imagenes = [];
    let indiceActual = -1;
    let elementoOrigen = null;

    const visor = document.createElement("div");
    visor.id = "visorImagen";
    visor.className = "visor-imagen";
    visor.setAttribute("role", "dialog");
    visor.setAttribute("aria-modal", "true");
    visor.setAttribute("aria-hidden", "true");
    visor.setAttribute(
        "aria-label",
        "Vista ampliada de la imagen"
    );

    visor.innerHTML = `
        <div class="visor-imagen__contenido">
            <button
                type="button"
                class="visor-imagen__cerrar"
                aria-label="Cerrar imagen"
            >&times;</button>

            <button
                type="button"
                class="visor-imagen__anterior"
                aria-label="Ver imagen anterior"
            >&#10094;</button>

            <figure>
                <img
                    class="visor-imagen__foto"
                    data-no-zoom
                    src=""
                    alt=""
                >
                <figcaption
                    class="visor-imagen__titulo"
                ></figcaption>
            </figure>

            <button
                type="button"
                class="visor-imagen__siguiente"
                aria-label="Ver imagen siguiente"
            >&#10095;</button>

            <p class="visor-imagen__ayuda">
                Usa las flechas para recorrer las fotos · Esc para cerrar
            </p>
        </div>
    `;

    document.body.appendChild(visor);

    const fotoAmpliada =
        visor.querySelector(".visor-imagen__foto");
    const titulo =
        visor.querySelector(".visor-imagen__titulo");
    const botonCerrar =
        visor.querySelector(".visor-imagen__cerrar");
    const botonAnterior =
        visor.querySelector(".visor-imagen__anterior");
    const botonSiguiente =
        visor.querySelector(".visor-imagen__siguiente");

    function prepararImagen(imagen) {
        if (
            imagen.closest("#visorImagen") ||
            imagen.dataset.zoomPreparado === "true"
        ) {
            return;
        }

        imagen.dataset.zoomPreparado = "true";
        imagen.classList.add("imagen-ampliable");
        imagen.setAttribute("tabindex", "0");
        imagen.setAttribute("role", "button");
        imagen.setAttribute(
            "aria-label",
            `Ampliar imagen: ${obtenerTitulo(imagen)}`
        );
    }

    function prepararImagenes(contenedor = document) {
        contenedor
            .querySelectorAll(selectorImagenes)
            .forEach(prepararImagen);
    }

    function obtenerTitulo(imagen) {
        const tarjeta = imagen.closest(
            ".card, .producto-admin, tr"
        );
        const encabezado = tarjeta
            ? tarjeta.querySelector("h3, h2")
            : null;

        return (
            encabezado?.textContent?.trim() ||
            imagen.alt?.trim() ||
            "Fotografía del catálogo"
        );
    }

    function actualizarGaleria() {
        imagenes = Array.from(
            document.querySelectorAll(selectorImagenes)
        ).filter(imagen => {
            const estilo = window.getComputedStyle(imagen);

            return (
                !imagen.closest("#visorImagen") &&
                estilo.display !== "none" &&
                estilo.visibility !== "hidden" &&
                imagen.getClientRects().length > 0
            );
        });
    }

    function mostrarImagen(indice) {
        if (imagenes.length === 0) {
            return;
        }

        indiceActual =
            (indice + imagenes.length) % imagenes.length;

        const imagen = imagenes[indiceActual];
        const texto = obtenerTitulo(imagen);

        fotoAmpliada.src =
            imagen.currentSrc || imagen.src;
        fotoAmpliada.alt = texto;
        titulo.textContent = texto;

        const hayVarias = imagenes.length > 1;

        botonAnterior.hidden = !hayVarias;
        botonSiguiente.hidden = !hayVarias;
    }

    function abrirVisor(imagen) {
        actualizarGaleria();

        const indice = imagenes.indexOf(imagen);

        if (indice === -1) {
            return;
        }

        elementoOrigen = imagen;
        mostrarImagen(indice);

        visor.classList.add("activo");
        visor.setAttribute("aria-hidden", "false");
        document.body.classList.add("visor-abierto");
        botonCerrar.focus();
    }

    function cerrarVisor() {
        if (!visor.classList.contains("activo")) {
            return;
        }

        visor.classList.remove("activo");
        visor.setAttribute("aria-hidden", "true");
        document.body.classList.remove("visor-abierto");
        fotoAmpliada.src = "";

        if (elementoOrigen?.isConnected) {
            elementoOrigen.focus();
        }
    }

    document.addEventListener("click", function (evento) {
        const imagen = evento.target.closest(
            selectorImagenes
        );

        if (
            imagen &&
            !imagen.closest("#visorImagen")
        ) {
            abrirVisor(imagen);
        }
    });

    document.addEventListener("keydown", function (evento) {
        if (!visor.classList.contains("activo")) {
            const imagen = evento.target.closest?.(
                selectorImagenes
            );

            if (
                imagen &&
                (evento.key === "Enter" ||
                    evento.key === " ")
            ) {
                evento.preventDefault();
                abrirVisor(imagen);
            }

            return;
        }

        if (evento.key === "Escape") {
            cerrarVisor();
        } else if (evento.key === "ArrowLeft") {
            mostrarImagen(indiceActual - 1);
        } else if (evento.key === "ArrowRight") {
            mostrarImagen(indiceActual + 1);
        }
    });

    botonCerrar.addEventListener("click", cerrarVisor);
    botonAnterior.addEventListener(
        "click",
        () => mostrarImagen(indiceActual - 1)
    );
    botonSiguiente.addEventListener(
        "click",
        () => mostrarImagen(indiceActual + 1)
    );

    visor.addEventListener("click", function (evento) {
        if (evento.target === visor) {
            cerrarVisor();
        }
    });

    prepararImagenes();

    const observador = new MutationObserver(cambios => {
        cambios.forEach(cambio => {
            cambio.addedNodes.forEach(nodo => {
                if (!(nodo instanceof Element)) {
                    return;
                }

                if (nodo.matches?.(selectorImagenes)) {
                    prepararImagen(nodo);
                }

                prepararImagenes(nodo);
            });
        });
    });

    observador.observe(document.body, {
        childList: true,
        subtree: true
    });
})();
