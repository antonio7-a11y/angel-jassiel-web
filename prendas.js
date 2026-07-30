document.addEventListener("DOMContentLoaded",listarPrendas);

async function registrarPrenda(){

    let datos=new FormData();

    datos.append("accion","registrar");
    datos.append("codigo",codigo.value);
    datos.append("nombre",nombre.value);
    datos.append("talla",talla.value);
    datos.append("color",color.value);
    datos.append("tipo",tipo.value);
    datos.append("precio",precio.value);

    const r=await fetch("php/prendas.php",{

        method:"POST",
        body:datos

    });

    const res=await r.json();

    mensaje.innerHTML=res.mensaje;

    listarPrendas();

}

async function listarPrendas(){

    const r=await fetch("php/prendas.php?accion=listar");

    const res=await r.json();

    tablaPrendas.innerHTML="";

    res.prendas.forEach(p=>{

        tablaPrendas.innerHTML+=`

        <tr>

        <td>${p.id_prenda}</td>

        <td>${p.codigo}</td>

        <td>${p.nombre}</td>

        <td>${p.talla}</td>

        <td>${p.color}</td>

        <td>${p.tipo}</td>

        <td>${p.estado}</td>

        <td>S/. ${p.precio_alquiler}</td>

        </tr>

        `;

    });

}