async function iniciarSesion() {
    const usuario = document
        .getElementById("usuario")
        .value
        .trim();
    const password = document.getElementById("password").value;
    const mensajeError = document.getElementById("mensajeError");
    const botonIngresar =
        document.getElementById("botonIngresar") ||
        document.querySelector(
            ".login-box button[type='submit'], " +
            ".login-box button[onclick*='iniciarSesion']"
        );

    mensajeError.textContent = "";

    if (usuario === "" || password === "") {
        mensajeError.textContent =
            "Completa el usuario y la contraseña.";
        return;
    }

    const datos = new FormData();
    datos.append("usuario_login", usuario);
    datos.append("password", password);

    try {
        if (botonIngresar) {
            botonIngresar.disabled = true;
            botonIngresar.textContent = "Verificando...";
        }

        const respuesta = await fetch(
            new URL("php/login.php", window.location.href),
            {
                method: "POST",
                body: datos,
                credentials: "same-origin",
                headers: {
                    Accept: "application/json"
                }
            }
        );

        const texto = await respuesta.text();
        let resultado;

        try {
            resultado = JSON.parse(texto);
        } catch (error) {
            console.error("Respuesta inesperada del servidor:", texto);
            throw new Error(
                "El servidor no devolvió una respuesta válida."
            );
        }

        if (!respuesta.ok) {
            throw new Error(
                resultado.mensaje ||
                `Error del servidor (${respuesta.status}).`
            );
        }

        if (resultado.exito) {
            localStorage.setItem("adminLogueado", "true");
            localStorage.setItem(
                "nombreUsuario",
                resultado.nombre
            );
            window.location.assign("admin.html");
            return;
        }

        mensajeError.textContent =
            resultado.mensaje ||
            "Usuario o contraseña incorrectos.";
    } catch (error) {
        console.error(error);
        mensajeError.textContent =
            error.message ||
            "No se pudo iniciar sesión. Verifica que Apache y MySQL estén activos.";
    } finally {
        if (botonIngresar) {
            botonIngresar.disabled = false;
            botonIngresar.textContent = "Ingresar";
        }
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const password = document.getElementById("password");
    const togglePassword =
        document.getElementById("togglePassword");
    const formulario =
        document.getElementById("formularioLogin");

    if (formulario) {
        formulario.addEventListener("submit", event => {
            event.preventDefault();
            iniciarSesion();
        });
    }

    if (togglePassword && password) {
        togglePassword.addEventListener("click", () => {
        const mostrar = password.type === "password";

        password.type = mostrar ? "text" : "password";
        togglePassword.textContent = mostrar ? "🙈" : "👁️";
        togglePassword.setAttribute(
            "aria-label",
            mostrar
                ? "Ocultar contraseña"
                : "Mostrar contraseña"
        );
        togglePassword.setAttribute(
            "aria-pressed",
            String(mostrar)
        );
        togglePassword.title = mostrar
            ? "Ocultar contraseña"
            : "Mostrar contraseña";
        password.focus();
        });
    }
});
