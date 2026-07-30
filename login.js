async function iniciarSesion() {

    const usuario = document
        .getElementById("usuario")
        .value
        .trim();

    const password = document
        .getElementById("password")
        .value;

    const mensajeError =
        document.getElementById("mensajeError");

    mensajeError.innerText = "";

    if (usuario === "" || password === "") {
        mensajeError.innerText =
            "Completa el usuario y la contraseña.";
        return;
    }

    const datos = new FormData();

    datos.append("usuario_login", usuario);
    datos.append("password", password);

    try {

        const respuesta = await fetch("php/login.php", {
            method: "POST",
            body: datos
        });

        const resultado = await respuesta.json();

        if (resultado.exito) {

            // Guardar información del usuario
            localStorage.setItem("adminLogueado", "true");
            localStorage.setItem("nombreUsuario", resultado.nombre);

            // Redirigir al panel principal
            window.location.href = "admin.html";

        } else {

            mensajeError.innerText = resultado.mensaje;

        }

    } catch (error) {

        console.error(error);

        mensajeError.innerText =
            "Error al conectar con el servidor.";

    }
}

// Permitir iniciar sesión presionando la tecla Enter
document.addEventListener("DOMContentLoaded", () => {

    const usuario = document.getElementById("usuario");
    const password = document.getElementById("password");
    const togglePassword =
        document.getElementById("togglePassword");

    togglePassword.addEventListener("click", function () {
        const mostrar = password.type === "password";

        password.type = mostrar ? "text" : "password";
        togglePassword.textContent = mostrar ? "🙈" : "👁️";
        togglePassword.setAttribute(
            "aria-label",
            mostrar ? "Ocultar contraseña" : "Mostrar contraseña"
        );
        togglePassword.setAttribute(
            "aria-pressed",
            String(mostrar)
        );
        togglePassword.title =
            mostrar ? "Ocultar contraseña" : "Mostrar contraseña";
        password.focus();
    });

    usuario.addEventListener("keypress", function (e) {
        if (e.key === "Enter") {
            iniciarSesion();
        }
    });

    password.addEventListener("keypress", function (e) {
        if (e.key === "Enter") {
            iniciarSesion();
        }
    });

});
