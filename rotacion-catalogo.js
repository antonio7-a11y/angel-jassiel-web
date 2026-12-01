(function () {
    "use strict";

    const SELECTOR_IMAGENES = ".catalogo .card img";
    const GRADOS_POR_PIXEL = 1;

    function prepararImagen(imagen) {
        if (
            !(imagen instanceof HTMLImageElement) ||
            imagen.closest(".producto-giratorio") ||
            imagen.closest("#visorImagen")
        ) {
            return;
        }

        const visor = document.createElement("div");
        visor.className = "producto-giratorio";
        visor.tabIndex = 0;
        visor.setAttribute("role", "group");
        visor.setAttribute(
            "aria-label",
            `Visor 360 grados. Arrastra horizontalmente para girar ${imagen.alt || "la prenda"}; usa las flechas izquierda y derecha para girar por pasos.`
        );

        const ayuda = document.createElement("span");
        ayuda.className = "producto-giratorio__ayuda";
        ayuda.setAttribute("aria-hidden", "true");
        ayuda.textContent = "↔ Arrastra para girar 360°";

        imagen.parentNode.insertBefore(visor, imagen);
        visor.append(imagen, ayuda);

        let angulo = 0;
        let arrastre = null;
        let suprimirClic = false;

        function aplicarGiro() {
            imagen.style.transform = `rotateY(${angulo}deg)`;
        }

        function girar(pasos) {
            angulo = (angulo + pasos) % 360;
            aplicarGiro();
        }

        visor.addEventListener("pointerdown", evento => {
            if (!evento.isPrimary || evento.button !== 0) {
                return;
            }

            arrastre = {
                id: evento.pointerId,
                x: evento.clientX,
                inicioX: evento.clientX,
                inicioY: evento.clientY,
                desplazado: false
            };
            visor.classList.add("girando");
            visor.setPointerCapture(evento.pointerId);

            if (evento.pointerType === "mouse") {
                evento.preventDefault();
            }
        });

        visor.addEventListener("pointermove", evento => {
            if (!arrastre || evento.pointerId !== arrastre.id) {
                return;
            }

            const dx = evento.clientX - arrastre.x;
            const dy = evento.clientY - arrastre.inicioY;
            const desplazamientoX = evento.clientX - arrastre.inicioX;

            if (!arrastre.desplazado) {
                if (
                    Math.abs(desplazamientoX) > 4 &&
                    Math.abs(desplazamientoX) > Math.abs(dy)
                ) {
                    arrastre.desplazado = true;
                } else if (Math.abs(dy) > 8 && Math.abs(dy) >= Math.abs(desplazamientoX)) {
                    // Permite el desplazamiento vertical normal en pantallas táctiles.
                    arrastre = null;
                    visor.classList.remove("girando");
                    return;
                }
            }

            if (arrastre.desplazado && Math.abs(dx) > 0) {
                angulo = (angulo + dx * GRADOS_POR_PIXEL) % 360;
                aplicarGiro();
                evento.preventDefault();
            }

            arrastre.x = evento.clientX;
        });

        function terminarArrastre(evento) {
            if (!arrastre || (evento && evento.pointerId !== arrastre.id)) {
                return;
            }

            suprimirClic = arrastre.desplazado;
            arrastre = null;
            visor.classList.remove("girando");
            if (suprimirClic) {
                window.setTimeout(() => {
                    suprimirClic = false;
                }, 0);
            }
        }

        visor.addEventListener("pointerup", terminarArrastre);
        visor.addEventListener("pointercancel", terminarArrastre);
        visor.addEventListener("lostpointercapture", terminarArrastre);

        visor.addEventListener("click", evento => {
            if (!suprimirClic) {
                return;
            }

            suprimirClic = false;
            evento.preventDefault();
            evento.stopPropagation();
        });

        visor.addEventListener("keydown", evento => {
            if (evento.key === "ArrowLeft") {
                evento.preventDefault();
                girar(-15);
            } else if (evento.key === "ArrowRight") {
                evento.preventDefault();
                girar(15);
            }
        });
    }

    function prepararCatalogo(contenedor = document) {
        contenedor.querySelectorAll(SELECTOR_IMAGENES).forEach(prepararImagen);
        if (contenedor.matches?.(SELECTOR_IMAGENES)) {
            prepararImagen(contenedor);
        }
    }

    prepararCatalogo();

    const observador = new MutationObserver(cambios => {
        cambios.forEach(cambio => {
            cambio.addedNodes.forEach(nodo => {
                if (nodo instanceof Element) {
                    prepararCatalogo(nodo);
                }
            });
        });
    });

    observador.observe(document.body, {
        childList: true,
        subtree: true
    });
})();
