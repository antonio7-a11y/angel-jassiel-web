document.addEventListener("DOMContentLoaded", cargarUsuarios);

async function cargarUsuarios() {
    const tabla = document.getElementById("tablaUsuarios");
    const mensaje = document.getElementById("mensajeUsuarios");

    try {
        const respuesta = await fetch("php/usuarios.php?accion=listar");
        const resultado = await respuesta.json();

        if (!resultado.exito) {
            throw new Error(resultado.mensaje);
        }

        tabla.innerHTML = resultado.usuarios.map(usuario => `
            <tr>
                <td>${escapar(usuario.id_usuario)}</td>
                <td>${escapar(usuario.nombre)}</td>
                <td>${escapar(usuario.usuario_login)}</td>
                <td>${escapar(usuario.fecha_creacion)}</td>
            </tr>
        `).join("");

        mensaje.textContent = `${resultado.usuarios.length} usuario(s) encontrado(s).`;
    } catch (error) {
        console.error(error);
        mensaje.textContent = "No se pudieron cargar los usuarios.";
    }
}

function escapar(valor) {
    const elemento = document.createElement("div");
    elemento.textContent = valor ?? "";
    return elemento.innerHTML;
}
