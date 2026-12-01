(function () {
    "use strict";

    fetch("php/sesion.php?accion=estado", {
        credentials: "same-origin",
        headers: { Accept: "application/json" },
        cache: "no-store",
    })
        .then(respuesta => respuesta.ok ? respuesta.json() : null)
        .then(resultado => {
            if (!resultado?.autenticado) {
                window.location.replace("login.html");
                return;
            }

            document.documentElement.classList.remove("verificando-sesion-admin");
        })
        .catch(() => window.location.replace("login.html"));
})();
