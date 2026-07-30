import fs from "node:fs/promises";
import {
  Presentation,
  PresentationFile,
} from "@oai/artifact-tool";

const OUTPUT =
  "C:\\xampp\\htdocs\\Pagina web 2.0 ADS - copia respaldo\\Funcionamiento del Sistema Angel Jaasiel.pptx";
const PREVIEW_DIR =
  "C:\\xampp\\htdocs\\Pagina web 2.0 ADS - copia respaldo\\.ppt-sistema-build\\renders";
const ADMIN_IMAGE =
  "C:\\Users\\Asus\\AppData\\Local\\Temp\\codex-clipboard-ad66e2be-caa5-40ed-906f-5e76bb969e64.png";

const COLORS = {
  navy: "#101C31",
  navy2: "#1E2E4A",
  gold: "#D6A437",
  cream: "#F7F3EB",
  white: "#FFFFFF",
  ink: "#101C31",
  muted: "#5E6A7D",
  paleGold: "#F3E5BF",
  paleBlue: "#E9EEF6",
  line: "#D8DEE8",
};

function addText(slide, text, position, options = {}) {
  const shape = slide.shapes.add({
    geometry: "textbox",
    name: options.name,
    position,
    fill: options.fill ?? "none",
    line: {
      style: "solid",
      fill: options.line ?? "none",
      width: options.lineWidth ?? 0,
    },
  });
  shape.text = text;
  shape.text.style = {
    fontSize: options.fontSize ?? 24,
    typeface: options.typeface ?? "Aptos",
    bold: options.bold ?? false,
    color: options.color ?? COLORS.ink,
    alignment: options.alignment ?? "left",
    verticalAlignment: options.verticalAlignment ?? "top",
    autoFit: options.autoFit ?? "shrinkText",
    insets: options.insets ?? {
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
    },
  };
  return shape;
}

function addBox(slide, position, options = {}) {
  const geometry = options.geometry ?? "roundRect";
  const config = {
    geometry,
    name: options.name,
    position,
    fill: options.fill ?? COLORS.white,
    line: {
      style: "solid",
      fill: options.line ?? COLORS.line,
      width: options.lineWidth ?? 1,
    },
    shadow: options.shadow,
  };
  if (["rect", "textbox", "roundRect"].includes(geometry)) {
    config.borderRadius =
      options.borderRadius ?? "rounded-xl";
  }
  return slide.shapes.add(config);
}

function addTitle(slide, title, number) {
  addText(
    slide,
    title,
    { left: 64, top: 42, width: 1080, height: 72 },
    {
      name: `slide-${number}-title`,
      fontSize: 48,
      bold: true,
      color: COLORS.navy,
      typeface: "Aptos Display",
    },
  );
  addText(
    slide,
    String(number).padStart(2, "0"),
    { left: 1174, top: 53, width: 46, height: 28 },
    {
      fontSize: 18,
      bold: true,
      color: COLORS.gold,
      alignment: "right",
    },
  );
}

function addNotes(slide, notes, sources) {
  const block = [
    ...notes,
    "",
    "[Sources]",
    ...sources.map((source) => `- ${source}`),
    "[/Sources]",
  ];
  slide.speakerNotes.textFrame.setText(block);
}

async function addLocalImage(slide, path, position, alt) {
  const bytes = await fs.readFile(path);
  slide.images.add({
    blob: bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength,
    ),
    contentType: "image/png",
    alt,
    fit: "cover",
    position,
    geometry: "roundRect",
    borderRadius: "rounded-xl",
  });
}

async function main() {
  await fs.mkdir(PREVIEW_DIR, { recursive: true });

  const deck = Presentation.create({
    slideSize: { width: 1280, height: 720 },
  });

  // 1. Portada — composición basada en Codex Grid slide 01.
  {
    const slide = deck.slides.add();
    slide.background.fill = COLORS.cream;

    addBox(
      slide,
      { left: 918, top: 0, width: 362, height: 720 },
      {
        geometry: "rect",
        fill: COLORS.navy,
        line: COLORS.navy,
        lineWidth: 0,
      },
    );
    addBox(
      slide,
      { left: 996, top: 110, width: 160, height: 160 },
      {
        geometry: "ellipse",
        fill: COLORS.gold,
        line: COLORS.gold,
        lineWidth: 0,
      },
    );
    addText(
      slide,
      "ANGEL JAASIEL",
      { left: 64, top: 54, width: 560, height: 40 },
      {
        fontSize: 22,
        bold: true,
        color: COLORS.gold,
      },
    );
    addText(
      slide,
      "Funcionamiento\ndel sistema",
      { left: 64, top: 180, width: 790, height: 238 },
      {
        name: "deck-title",
        fontSize: 72,
        bold: true,
        color: COLORS.navy,
        typeface: "Aptos Display",
        verticalAlignment: "bottom",
      },
    );
    addText(
      slide,
      "Gestión integrada de clientes, prendas, alquileres y pagos",
      { left: 64, top: 488, width: 760, height: 84 },
      {
        fontSize: 30,
        color: COLORS.muted,
      },
    );
    addText(
      slide,
      "Presentación breve",
      { left: 64, top: 624, width: 360, height: 32 },
      {
        fontSize: 19,
        bold: true,
        color: COLORS.navy2,
      },
    );
    addNotes(
      slide,
      [
        "Presentar el sistema como una solución web para administrar el alquiler de prendas y servicios para eventos.",
        "La idea principal es que todos los módulos comparten información mediante una sola base de datos.",
      ],
      ["Proyecto local Angel Jaasiel: archivos HTML, JavaScript, PHP y base de datos MySQL."],
    );
  }

  // 2. Propósito y módulos — composición basada en Codex Grid slide 08.
  {
    const slide = deck.slides.add();
    slide.background.fill = COLORS.white;
    addTitle(slide, "El sistema centraliza toda la operación", 2);

    addText(
      slide,
      "¿Qué permite hacer?",
      { left: 64, top: 166, width: 510, height: 46 },
      {
        fontSize: 30,
        bold: true,
        color: COLORS.gold,
      },
    );
    addText(
      slide,
      "• Registrar usuarios y clientes\n• Administrar prendas y disponibilidad\n• Crear alquileres y controlar fechas\n• Registrar pagos y comprobantes\n• Gestionar devoluciones, daños y multas\n• Generar reportes para la administración",
      { left: 64, top: 232, width: 520, height: 350 },
      {
        fontSize: 27,
        color: COLORS.ink,
        autoFit: "shrinkText",
      },
    );
    addBox(
      slide,
      { left: 638, top: 150, width: 574, height: 474 },
      {
        fill: COLORS.paleBlue,
        line: COLORS.line,
        lineWidth: 1,
        shadow: "shadow-md",
      },
    );
    await addLocalImage(
      slide,
      ADMIN_IMAGE,
      { left: 656, top: 168, width: 538, height: 438 },
      "Panel administrador del sistema Angel Jaasiel",
    );
    addNotes(
      slide,
      [
        "Explicar que el panel reúne los módulos administrativos en un solo lugar.",
        "Cada módulo cumple una función, pero todos consultan o actualizan la misma información.",
      ],
      [
        "Captura del panel administrador del proyecto Angel Jaasiel proporcionada durante el desarrollo.",
      ],
    );
  }

  // 3. Arquitectura — composición basada en Codex Grid slide 07.
  {
    const slide = deck.slides.add();
    slide.background.fill = COLORS.cream;
    addTitle(slide, "Tres capas trabajan como un solo sistema", 3);

    const columns = [
      {
        x: 64,
        label: "1",
        title: "Interfaz web",
        body: "HTML, CSS y JavaScript muestran el catálogo, formularios y panel administrativo.",
        fill: COLORS.white,
      },
      {
        x: 448,
        label: "2",
        title: "Servidor",
        body: "Apache recibe las solicitudes y PHP procesa validaciones, sesiones y operaciones.",
        fill: COLORS.paleGold,
      },
      {
        x: 832,
        label: "3",
        title: "Base de datos",
        body: "MySQL conserva clientes, prendas, alquileres, pagos, comprobantes y devoluciones.",
        fill: COLORS.paleBlue,
      },
    ];

    for (const item of columns) {
      addBox(
        slide,
        { left: item.x, top: 192, width: 336, height: 376 },
        {
          fill: item.fill,
          line: COLORS.line,
          lineWidth: 1,
          shadow: "shadow-sm",
        },
      );
      addBox(
        slide,
        { left: item.x + 28, top: 220, width: 62, height: 62 },
        {
          geometry: "ellipse",
          fill: COLORS.navy,
          line: COLORS.navy,
          lineWidth: 0,
        },
      );
      addText(
        slide,
        item.label,
        { left: item.x + 28, top: 229, width: 62, height: 40 },
        {
          fontSize: 28,
          bold: true,
          color: COLORS.white,
          alignment: "center",
          verticalAlignment: "middle",
        },
      );
      addText(
        slide,
        item.title,
        { left: item.x + 28, top: 316, width: 280, height: 54 },
        {
          fontSize: 31,
          bold: true,
          color: COLORS.navy,
        },
      );
      addText(
        slide,
        item.body,
        { left: item.x + 28, top: 388, width: 280, height: 142 },
        {
          fontSize: 23,
          color: COLORS.muted,
        },
      );
    }
    addNotes(
      slide,
      [
        "El navegador no se conecta directamente con MySQL.",
        "La interfaz envía solicitudes a Apache; Apache ejecuta PHP; PHP consulta o modifica MySQL y devuelve el resultado.",
      ],
      [
        "Arquitectura observada en el proyecto local: frontend HTML/JS, endpoints PHP y conexión MySQL.",
      ],
    );
  }

  // 4. Flujo — composición basada en Codex Grid slide 17.
  {
    const slide = deck.slides.add();
    slide.background.fill = COLORS.white;
    addTitle(slide, "La información acompaña todo el alquiler", 4);

    // Conectores primero para que permanezcan detrás de los nodos.
    for (const x of [360, 760]) {
      slide.shapes.add({
        geometry: "rightArrow",
        position: { left: x, top: 302, width: 112, height: 54 },
        fill: COLORS.gold,
        line: { style: "solid", fill: COLORS.gold, width: 0 },
      });
    }

    const steps = [
      {
        x: 72,
        n: "01",
        title: "Registro",
        body: "Se registra al cliente y se selecciona una prenda disponible.",
      },
      {
        x: 472,
        n: "02",
        title: "Operación",
        body: "El alquiler vincula cliente, prenda, fechas y usuario administrador.",
      },
      {
        x: 872,
        n: "03",
        title: "Seguimiento",
        body: "Pago, comprobante y devolución conservan la misma relación.",
      },
    ];

    for (const step of steps) {
      addBox(
        slide,
        { left: step.x, top: 196, width: 320, height: 324 },
        {
          fill: step.n === "02" ? COLORS.navy : COLORS.cream,
          line: step.n === "02" ? COLORS.navy : COLORS.line,
          lineWidth: 1,
          shadow: "shadow-sm",
        },
      );
      addText(
        slide,
        step.n,
        { left: step.x + 28, top: 226, width: 76, height: 42 },
        {
          fontSize: 24,
          bold: true,
          color: COLORS.gold,
        },
      );
      addText(
        slide,
        step.title,
        { left: step.x + 28, top: 294, width: 264, height: 54 },
        {
          fontSize: 32,
          bold: true,
          color:
            step.n === "02" ? COLORS.white : COLORS.navy,
        },
      );
      addText(
        slide,
        step.body,
        { left: step.x + 28, top: 370, width: 264, height: 112 },
        {
          fontSize: 22,
          color:
            step.n === "02" ? COLORS.white : COLORS.muted,
        },
      );
    }
    addText(
      slide,
      "Resultado: menos duplicación, identificación clara y datos consistentes.",
      { left: 128, top: 584, width: 1024, height: 46 },
      {
        fontSize: 26,
        bold: true,
        color: COLORS.navy,
        alignment: "center",
      },
    );
    addNotes(
      slide,
      [
        "Usar un ejemplo: un cliente alquila una prenda; el ID del alquiler conecta después el pago, el comprobante y la devolución.",
        "Los nombres se muestran junto a los IDs para facilitar la identificación sin perder precisión.",
      ],
      [
        "Relaciones implementadas en los módulos de alquileres, pagos, comprobantes, devoluciones, daños y multas del proyecto.",
      ],
    );
  }

  // 5. XAMPP y Apache — composición basada en Codex Grid slide 11.
  {
    const slide = deck.slides.add();
    slide.background.fill = COLORS.cream;
    addTitle(slide, "XAMPP simplifica el entorno local", 5);

    addText(
      slide,
      "Se utiliza XAMPP porque reúne en una sola instalación las herramientas necesarias para ejecutar y probar el sistema en una computadora.",
      { left: 64, top: 146, width: 1150, height: 88 },
      {
        fontSize: 27,
        color: COLORS.muted,
      },
    );

    addBox(
      slide,
      { left: 64, top: 278, width: 546, height: 250 },
      {
        fill: COLORS.paleGold,
        line: COLORS.gold,
        lineWidth: 1,
      },
    );
    addText(
      slide,
      "XAMPP",
      { left: 94, top: 310, width: 470, height: 48 },
      {
        fontSize: 34,
        bold: true,
        color: COLORS.navy,
      },
    );
    addText(
      slide,
      "• Instala Apache, PHP y MariaDB/MySQL\n• Facilita iniciar y detener servicios\n• Permite desarrollar sin publicar en Internet",
      { left: 94, top: 380, width: 462, height: 124 },
      {
        fontSize: 23,
        color: COLORS.ink,
      },
    );

    addBox(
      slide,
      { left: 670, top: 278, width: 546, height: 250 },
      {
        fill: COLORS.navy,
        line: COLORS.navy,
        lineWidth: 1,
      },
    );
    addText(
      slide,
      "Apache",
      { left: 700, top: 310, width: 470, height: 48 },
      {
        fontSize: 34,
        bold: true,
        color: COLORS.gold,
      },
    );
    addText(
      slide,
      "• Atiende las solicitudes del navegador\n• Entrega páginas y ejecuta PHP\n• Hace posible acceder mediante localhost",
      { left: 700, top: 380, width: 462, height: 124 },
      {
        fontSize: 23,
        color: COLORS.white,
      },
    );
    addText(
      slide,
      "XAMPP es el paquete de herramientas; Apache es el servidor web que atiende la página.",
      { left: 128, top: 582, width: 1024, height: 54 },
      {
        fontSize: 26,
        bold: true,
        color: COLORS.navy,
        alignment: "center",
      },
    );
    addNotes(
      slide,
      [
        "Aclarar que XAMPP no es la página: es el entorno local que reúne los componentes.",
        "Apache recibe la dirección localhost:8080, localiza los archivos y permite que PHP procese la información.",
      ],
      [
        "Apache Friends — XAMPP Download: https://www.apachefriends.org/download.html",
        "Apache HTTP Server Project: https://httpd.apache.org/",
      ],
    );
  }

  // 6. Cierre — composición basada en Codex Grid slide 26.
  {
    const slide = deck.slides.add();
    slide.background.fill = COLORS.navy;

    addText(
      slide,
      "CONCLUSIÓN",
      { left: 64, top: 54, width: 260, height: 36 },
      {
        fontSize: 22,
        bold: true,
        color: COLORS.gold,
      },
    );
    addText(
      slide,
      "Un sistema conectado,\nclaro y trazable",
      { left: 64, top: 180, width: 920, height: 214 },
      {
        name: "closing-title",
        fontSize: 68,
        bold: true,
        color: COLORS.white,
        typeface: "Aptos Display",
      },
    );
    addText(
      slide,
      "La base de datos mantiene la coherencia; PHP aplica la lógica; Apache permite el acceso; y la interfaz facilita el trabajo diario.",
      { left: 64, top: 486, width: 950, height: 104 },
      {
        fontSize: 28,
        color: "#DCE3EE",
      },
    );
    addBox(
      slide,
      { left: 1090, top: 86, width: 102, height: 502 },
      {
        geometry: "rect",
        fill: COLORS.gold,
        line: COLORS.gold,
        lineWidth: 0,
      },
    );
    addNotes(
      slide,
      [
        "Cerrar destacando que el valor del sistema no está solo en cada pantalla, sino en cómo todos los módulos comparten y mantienen la información.",
      ],
      ["Síntesis del funcionamiento del proyecto Angel Jaasiel."],
    );
  }

  for (const [index, slide] of deck.slides.items.entries()) {
    const png = await deck.export({
      slide,
      format: "png",
      scale: 1,
    });
    await fs.writeFile(
      `${PREVIEW_DIR}\\slide-${index + 1}.png`,
      new Uint8Array(await png.arrayBuffer()),
    );
  }

  const pptx = await PresentationFile.exportPptx(deck);
  await pptx.save(OUTPUT);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
