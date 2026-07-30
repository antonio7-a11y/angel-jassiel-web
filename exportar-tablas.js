(function () {
    function obtenerFilas(tabla) {
        return Array.from(tabla.querySelectorAll("tr"))
            .map(fila =>
                Array.from(fila.querySelectorAll("th, td"))
                    .map(celda => celda.innerText.trim())
            )
            .filter(fila => fila.length > 0);
    }

    function escaparCsv(valor) {
        const texto = String(valor ?? "").replace(/\r?\n/g, " ");
        return `"${texto.replace(/"/g, '""')}"`;
    }

    window.descargarTablaExcel = function (idTabla, nombreArchivo) {
        const tabla = document.getElementById(idTabla);

        if (!tabla) {
            alert("No se encontró la tabla para exportar.");
            return;
        }

        const filas = obtenerFilas(tabla);

        if (filas.length <= 1) {
            alert("No hay registros para exportar.");
            return;
        }

        const contenido =
            "\uFEFF" +
            filas.map(fila => fila.map(escaparCsv).join(";")).join("\r\n");
        const archivo = new Blob([contenido], {
            type: "text/csv;charset=utf-8"
        });
        const enlace = document.createElement("a");

        enlace.href = URL.createObjectURL(archivo);
        enlace.download = `${nombreArchivo}.csv`;
        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();
        URL.revokeObjectURL(enlace.href);
    };

    window.descargarTablaPdf = function (idTabla, titulo) {
        const tabla = document.getElementById(idTabla);

        if (!tabla || tabla.querySelectorAll("tbody tr").length === 0) {
            alert("No hay registros para exportar.");
            return;
        }

        const ventana = window.open("", "_blank", "width=1100,height=750");

        if (!ventana) {
            alert("Permite las ventanas emergentes para generar el PDF.");
            return;
        }

        const fecha = new Date().toLocaleString("es-PE");

        ventana.document.write(`
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="UTF-8">
                <title>${titulo}</title>
                <style>
                    @page { size: landscape; margin: 14mm; }
                    body {
                        font-family: Arial, sans-serif;
                        color: #111d33;
                        margin: 0;
                    }
                    h1 { margin: 0 0 6px; font-size: 24px; }
                    p { margin: 0 0 20px; color: #596579; }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        font-size: 11px;
                    }
                    th {
                        background: #111d33;
                        color: #ffffff;
                        text-align: left;
                        padding: 9px;
                    }
                    td {
                        border: 1px solid #d7dce5;
                        padding: 8px;
                        vertical-align: top;
                    }
                    tr:nth-child(even) td { background: #f5f6f8; }
                </style>
            </head>
            <body>
                <h1>${titulo}</h1>
                <p>Generado: ${fecha}</p>
                ${tabla.outerHTML}
            </body>
            </html>
        `);
        ventana.document.close();
        ventana.focus();

        setTimeout(() => {
            ventana.print();
        }, 300);
    };
})();
