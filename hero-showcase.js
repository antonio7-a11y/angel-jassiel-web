(function () {
    "use strict";

    const escena = document.querySelector(".hero-showcase");

    if (!escena) {
        return;
    }

    const movimientoReducido = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    if (movimientoReducido.matches) {
        return;
    }

    let rectangulo = null;
    let frameScroll = 0;

    function actualizarInclinacion(evento) {
        rectangulo = escena.getBoundingClientRect();
        const x = (evento.clientX - rectangulo.left) / rectangulo.width;
        const y = (evento.clientY - rectangulo.top) / rectangulo.height;
        const giroY = (x - 0.5) * 15;
        const giroX = (0.5 - y) * 12;

        escena.classList.add("is-interacting");
        escena.style.setProperty("--pointer-rotate-y", `${giroY}deg`);
        escena.style.setProperty("--pointer-rotate-x", `${giroX}deg`);
    }

    function reiniciarInclinacion() {
        escena.classList.remove("is-interacting");
        escena.style.setProperty("--pointer-rotate-y", "0deg");
        escena.style.setProperty("--pointer-rotate-x", "0deg");
    }

    function actualizarDesplazamiento() {
        if (frameScroll) {
            return;
        }

        frameScroll = window.requestAnimationFrame(() => {
            frameScroll = 0;
            rectangulo = escena.getBoundingClientRect();

            const distanciaCentro =
                window.innerHeight * 0.52 -
                (rectangulo.top + rectangulo.height * 0.5);
            const desplazamiento = Math.max(
                -34,
                Math.min(34, distanciaCentro * 0.055)
            );

            escena.style.setProperty(
                "--scroll-depth",
                `${desplazamiento}px`
            );
        });
    }

    escena.addEventListener("pointermove", evento => {
        if (evento.pointerType === "mouse") {
            actualizarInclinacion(evento);
        }
    });
    escena.addEventListener("pointerleave", reiniciarInclinacion);
    escena.addEventListener("pointercancel", reiniciarInclinacion);
    window.addEventListener("scroll", actualizarDesplazamiento, {
        passive: true
    });
    window.addEventListener("resize", actualizarDesplazamiento, {
        passive: true
    });

    actualizarDesplazamiento();
})();
