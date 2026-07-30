document.addEventListener(
"DOMContentLoaded",
listarReportes
);

async function registrarReporte(){

    let datos=new FormData();

    datos.append("accion","registrar");

    datos.append(
    "tipo",
    tipo.value
    );

    const r=await fetch("php/reportes.php",{

        method:"POST",
        body:datos

    });

    const res=await r.json();

    mensaje.innerHTML=res.mensaje;

    listarReportes();

}

async function listarReportes(){

    const r=await fetch(
    "php/reportes.php?accion=listar"
    );

    const res=await r.json();

    tablaReportes.innerHTML="";

    res.reportes.forEach(rep=>{

        tablaReportes.innerHTML+=`

        <tr>

        <td>${rep.id_reporte}</td>

        <td>${rep.tipo}</td>

        <td>${rep.fecha_generacion}</td>

        </tr>

        `;

    });

}