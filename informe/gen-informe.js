// Informe final del curso Gestión de la Calidad - Hotel Río Blanco
// Sigue la estructura y el formato exigidos por la plantilla del curso.
const fs = require('fs');
const path = require('path');
const REPO = require('path').join(__dirname, '..');
const d = require('./datos.js');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  Table, TableRow, TableCell, WidthType, ShadingType, ImageRun, Footer,
  PageNumber, TableOfContents, PageBreak, BorderStyle, NumberFormat, VerticalAlign,
} = require('docx');

const FIG = path.join(__dirname, 'figuras');
const ANCHO = 8788;               // ancho util en DXA (A4 menos margenes)
const CM = c => Math.round(c * 566.93);

// ---------- helpers ----------
const P = (texto, o = {}) => new Paragraph({
  alignment: o.align || AlignmentType.JUSTIFIED,
  spacing: { line: 360, lineRule: 'auto', after: o.after !== undefined ? o.after : 120 },
  indent: o.indent,
  children: (Array.isArray(texto) ? texto : [new TextRun({ text: texto, bold: o.bold, italics: o.italics, size: o.size, color: o.color })]),
});

const H1 = t => new Paragraph({ text: t, heading: HeadingLevel.HEADING_1 });
const H2 = t => new Paragraph({ text: t, heading: HeadingLevel.HEADING_2 });

const vinetas = (items) => items.map(it => new Paragraph({
  numbering: { reference: 'vinetas', level: 0 },
  alignment: AlignmentType.JUSTIFIED,
  spacing: { line: 360, lineRule: 'auto', after: 80 },
  children: Array.isArray(it) ? it : [new TextRun(it)],
}));

let nFig = 0, nTab = 0;
function figura(archivo, pie) {
  nFig++;
  const png = fs.readFileSync(path.join(FIG, archivo));
  const dim = (() => {
    // cabecera PNG: ancho y alto en los bytes 16-24
    return { w: png.readUInt32BE(16), h: png.readUInt32BE(20) };
  })();
  const ancho = 570;
  const alto = Math.round(ancho * dim.h / dim.w);
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER, spacing: { before: 160, after: 60 },
      children: [new ImageRun({ type: 'png', data: png, transformation: { width: ancho, height: alto } })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER, spacing: { after: 200 },
      children: [new TextRun({ text: `Figura ${nFig}. ${pie}`, size: 20, italics: true })],
    }),
  ];
}

function tabla(titulo, cabecera, filas, anchos, izq = [0]) {
  nTab++;
  const total = anchos.reduce((a, b) => a + b, 0);
  const cols = anchos.map(a => Math.round(a / total * ANCHO));
  cols[cols.length - 1] = ANCHO - cols.slice(0, -1).reduce((a, b) => a + b, 0);
  const celda = (txt, i, head, alin) => new TableCell({
    width: { size: cols[i], type: WidthType.DXA },
    shading: head ? { type: ShadingType.CLEAR, fill: '1F2622', color: 'auto' } : undefined,
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 60, bottom: 60, left: 80, right: 80 },
    children: [new Paragraph({
      // Centrar un texto largo lo vuelve ilegible; se alinea a la izquierda
      // cualquier celda que no sea una cifra o una etiqueta corta.
      alignment: alin || (izq.includes(i) || (!head && String(txt).length > 24)
        ? AlignmentType.LEFT : AlignmentType.CENTER),
      spacing: { line: 240, lineRule: 'auto', after: 0 },
      // La cabecera va un punto mas pequena para que no se parta en dos lineas.
      children: [new TextRun({ text: String(txt), bold: head, color: head ? 'FFFFFF' : undefined, size: head ? 18 : 20 })],
    })],
  });
  return [
    new Paragraph({
      spacing: { before: 200, after: 80 },
      children: [new TextRun({ text: `Tabla ${nTab}. ${titulo}`, size: 20, italics: true })],
    }),
    new Table({
      width: { size: ANCHO, type: WidthType.DXA },
      columnWidths: cols,
      rows: [
        new TableRow({ tableHeader: true, children: cabecera.map((c, i) => celda(c, i, true)) }),
        ...filas.map(f => new TableRow({ children: f.map((c, i) => celda(c, i, false)) })),
      ],
    }),
    new Paragraph({ spacing: { after: 200 }, children: [] }),
  ];
}

// ---------- portada ----------
const linea = t => new Paragraph({
  alignment: AlignmentType.CENTER, spacing: { after: 120, line: 276, lineRule: 'auto' },
  children: Array.isArray(t) ? t : [new TextRun({ text: t, bold: true })],
});

const portada = [
  new Paragraph({ spacing: { after: 240 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'UNIVERSIDAD PRIVADA ANTENOR ORREGO', bold: true, size: 28 })] }),
  linea('FACULTAD DE INGENIERÍA'),
  linea('PROGRAMA DE ESTUDIO DE INGENIERÍA INDUSTRIAL'),
  linea('SEMESTRE 2026-20'),
  new Paragraph({ spacing: { before: 480, after: 240 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'INFORME FINAL DEL CURSO GESTIÓN DE LA CALIDAD', bold: true, size: 26 })] }),
  new Paragraph({ spacing: { after: 240 }, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000' } }, children: [] }),
  new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: 160, line: 360, lineRule: 'auto' },
    children: [new TextRun({ text: 'Título del Informe: ', bold: true }), new TextRun({ text: 'Evaluación de la calidad del proceso de preparación de habitaciones del Hotel Río Blanco y propuesta de mejora', bold: true })],
  }),
  new Paragraph({ spacing: { after: 480 }, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000' } }, children: [] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [new TextRun({ text: 'Autores: ', bold: true }), new TextRun('Alarcón Chávez, Jopse · Olivos Reyes, Jhon')] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 }, children: [new TextRun({ text: 'Docente: ', bold: true }), new TextRun('Nicola, Jimmy')] }),
  linea('PIURA - PERÚ'),
  linea('2026'),
];

// ---------- indice ----------
const indice = [
  new Paragraph({ spacing: { after: 240 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'ÍNDICE', bold: true, size: 28 })] }),
  new TableOfContents('Contenido', { hyperlink: true, headingStyleRange: '1-2' }),
  P('', { after: 0 }),
  P([new TextRun({ text: 'Nota: para numerar el índice, abrir el documento y pulsar Ctrl+E y luego F9, o hacer clic derecho sobre el índice y elegir «Actualizar campos».', size: 18, italics: true })]),
];

// ---------- cuerpo ----------
const cuerpo = [];
const A = (...xs) => cuerpo.push(...xs.flat());

// 1
A(H1('1. Resumen ejecutivo'));
A(P(`El presente informe evalúa la calidad del proceso de preparación de habitaciones del Hotel Río Blanco, un establecimiento de hospedaje de ${20} habitaciones ubicado en Piura. El proceso analizado comprende las actividades que transcurren entre el check-out de un huésped, a las 11:00 horas, y el check-in del siguiente, desde las 13:00 horas; es decir, una ventana operativa de dos horas en la que tres personas de limpieza deben dejar lista cada habitación que cambia de ocupante.`));
A(P(`Se realizó un registro censal durante ${d.dias} días consecutivos, del 1 al 14 de septiembre de 2026, sobre la totalidad de las ${d.prep} habitaciones que cambiaron de huésped en ese periodo. Cada habitación fue verificada con una hoja de verificación antes de la entrega y se midió además su tiempo de preparación. El resultado central es que ${d.noConformes} habitaciones, el ${d.pct(d.p)} del total, se entregaron al huésped con al menos un defecto, acumulando ${d.nc} no conformidades, puesto que una misma habitación pudo presentar más de una.`));
A(P(`La aplicación sucesiva de ocho herramientas de gestión de la calidad permitió priorizar, explicar y acotar el problema. El diagrama de Pareto mostró que ${d.vitales.length} de las ${d.pareto.length} categorías de falla concentran el ${d.pct(d.vitales[d.vitales.length - 1].acum)} de las no conformidades. El diagrama de Ishikawa situó la causa raíz en la rama de Métodos: no existe un procedimiento escrito de limpieza ni una inspección final antes de liberar la habitación. El estudio de capacidad arrojó un Cp de ${d.n2(d.Cp)} y un Cpk de ${d.n2(d.Cpk)}, ambos inferiores a la unidad, lo que indica que el proceso no es capaz de cumplir el rango de tiempo definido por el hotel. La gráfica de control p mostró una única causa especial, el sábado 12, y confirmó que, excluido ese día, el proceso permanece estadísticamente estable en torno al ${d.pct(d.pbarSin)} de habitaciones no conformes: un nivel estable, pero inaceptable.`));
A(P(`El diagrama de dispersión reveló una correlación muy fuerte entre la carga diaria y los errores (r = ${d.n3(d.reg.r)}). El análisis de capacidad de la ventana operativa explica el mecanismo: tres personas durante dos horas ofrecen ${d.CAPWIN} persona-minuto, mientras que cada habitación consume ${d.n1(d.media)} minutos de media, de modo que la ventana alcanza para ${d.n1(d.techo)} habitaciones. En ${d.sobrecargados} de los ${d.dias} días observados se exigió más trabajo del que físicamente cabe en ella.`));
A(P(`Se propone un plan de seis acciones de bajo costo, encabezado por una hoja de verificación con inspección final obligatoria antes de liberar cada habitación. La evaluación económica estima el costo de falla externa actual en ${d.soles(d.fallaExterna)} anuales; los controles propuestos cuestan ${d.soles(d.invControles)} al año y evitarían ${d.soles(d.evitado)}, recuperándose en ${d.n1(d.paybackControles)} meses. La meta es reducir la proporción de habitaciones no conformes por debajo del 8% en tres meses, verificada semanalmente mediante la gráfica p.`));

// 2
A(H1('2. Descripción del proceso o unidad de análisis'));
A(H2('2.1. La empresa'));
A(P('El Hotel Río Blanco es una microempresa del sector hospedaje situada en la ciudad de Piura. Cuenta con 20 habitaciones distribuidas en 10 simples, 7 dobles y 3 familiares. Su plantilla operativa está compuesta por tres personas de limpieza, dos personas en recepción y una administradora que, además de gestionar el hotel, asume la supervisión de la limpieza. La demanda presenta un patrón semanal marcado: de lunes a jueves predominan los viajeros de negocios, mientras que de viernes a domingo la ocupación aumenta por turistas y grupos.'));
A(H2('2.2. Unidad de análisis y alcance'));
A(P('La unidad de análisis es la habitación preparada para entrega, entendida como cada habitación que cambia de huésped y debe quedar lista antes del check-in. El alcance del estudio comprende el proceso que va desde el check-out hasta la liberación de la habitación, e incluye la recepción de la ropa blanca procedente del servicio externo de lavandería. Quedan fuera del alcance el mantenimiento correctivo de instalaciones, la gestión de reservas y los servicios de alimentación.'));
A(tabla('Entradas, salidas y clientes del proceso analizado',
  ['Elemento', 'Descripción'],
  [
    ['Entradas', 'Habitación desocupada, ropa blanca lavada (proveedor externo), artículos de aseo, productos e insumos de limpieza, lista de llegadas previstas'],
    ['Actividades', 'Aviso a limpieza, recepción y verificación de ropa blanca, limpieza de baño y habitación, tendido de cama y reposición de artículos de aseo, liberación'],
    ['Salidas', 'Habitación limpia, equipada y verificada, disponible para el check-in'],
    ['Cliente externo', 'El huésped entrante, que evalúa la habitación en el momento mismo de ingresar'],
    ['Clientes internos', 'Recepción, que asigna la habitación; administración, que responde ante el reclamo'],
    ['Restricción crítica', 'Ventana de dos horas entre el check-out (11:00) y el check-in (13:00)'],
  ], [25, 75]));

// 3
A(H1('3. Planteamiento del problema de calidad'));
A(P(`En un establecimiento de hospedaje, la habitación constituye el producto que el cliente evalúa de forma directa e inmediata. A diferencia de un bien manufacturado, el defecto no se detecta en una inspección intermedia sino en el instante en que el huésped abre la puerta, de modo que toda no conformidad que escapa del proceso se convierte automáticamente en una falla externa.`));
A(P(`La situación observada es la siguiente: el proceso de preparación de habitaciones del Hotel Río Blanco no dispone de un procedimiento documentado ni de un punto de inspección previo a la entrega. La verificación depende del criterio individual de cada persona de limpieza y de la disponibilidad de la administradora, quien supervisa de forma intermitente porque atiende simultáneamente la gestión del hotel. Los reclamos se resuelven en el momento, pero no se registran ni se analizan, por lo que la organización carece de evidencia objetiva sobre la magnitud y la naturaleza del problema.`));
A(P(`El requisito de referencia aplicable es doble. Por un lado, la norma ISO 9001:2015 establece en su apartado 8.6 que la organización debe verificar que se han cumplido los requisitos del producto o servicio antes de su liberación al cliente, y en el 8.7 que debe controlar las salidas no conformes para impedir su uso o entrega no intencionados. Por otro, el Reglamento de Establecimientos de Hospedaje aprobado mediante D.S. N.° 001-2015-MINCETUR exige condiciones permanentes de limpieza, higiene y mantenimiento en las habitaciones.`));
A(P(`La medición realizada cuantifica el incumplimiento: ${d.noConformes} de ${d.prep} habitaciones, el ${d.pct(d.p)}, se entregaron con al menos un defecto. Dicho de otro modo, prácticamente una de cada cuatro habitaciones llegó al huésped sin cumplir el estándar. El impacto operativo se manifiesta en reprocesos urgentes realizados con el huésped ya presente, en compensaciones comerciales y, de forma diferida pero acumulativa, en la reputación del establecimiento a través de las reseñas públicas que condicionan las reservas futuras.`));
A(P(`La justificación técnica del estudio reside en que un problema de esta magnitud, en una microempresa con recursos limitados, solo puede abordarse si antes se traduce en datos. Medir el proceso con herramientas de calidad permite sustituir las impresiones por evidencia, distinguir las causas comunes de las especiales, localizar la causa raíz y dimensionar una propuesta que la organización pueda efectivamente sostener.`));

// 4
A(H1('4. Objetivos del informe'));
A(H2('4.1. Objetivo general'));
A(P('Evaluar la calidad del proceso de preparación de habitaciones del Hotel Río Blanco mediante herramientas de gestión de la calidad, con el fin de identificar las causas raíz de las principales no conformidades y formular una propuesta de mejora que reduzca la proporción de habitaciones entregadas con defectos.'));
A(H2('4.2. Objetivos específicos'));
A(vinetas([
  'Describir el proceso actual de preparación y entrega de habitaciones, identificando responsables, recursos y puntos críticos de control.',
  'Cuantificar y priorizar las no conformidades mediante hoja de verificación y diagrama de Pareto.',
  'Determinar las causas raíz de las no conformidades prioritarias mediante diagrama de Ishikawa y diagrama de dispersión.',
  'Evaluar la estabilidad y la capacidad del proceso mediante gráfica de control p e índices Cp y Cpk.',
  'Jerarquizar los modos de falla por nivel de riesgo mediante AMFE y formular un plan de mejora con responsables, plazos, recursos e indicadores de seguimiento.',
  'Evaluar el impacto económico, social, ambiental y normativo de la propuesta, así como su alineación con criterios de desarrollo sostenible y responsabilidad social.',
]));

// 5
A(H1('5. Marco conceptual y criterios de referencia'));
A(P('El análisis se apoya en los conceptos que se definen a continuación. Las definiciones relativas a calidad y conformidad se toman de la norma ISO 9000:2015 (Organización Internacional de Normalización, 2015); las referidas a variación, control estadístico y capacidad del proceso siguen a Montgomery (2019) y a Gutiérrez Pulido (2020), y se adaptan en cada caso a la unidad de análisis de este estudio.'));
A(tabla('Conceptos empleados en el informe',
  ['Concepto', 'Definición operativa adoptada'],
  [
    ['Calidad', 'Grado en que un conjunto de características inherentes de un objeto cumple con los requisitos (ISO 9000:2015). Aquí, el grado en que la habitación entregada cumple el estándar de limpieza, equipamiento y puntualidad.'],
    ['No conformidad', 'Incumplimiento de un requisito. En este estudio, cada defecto detectado en una habitación antes de su entrega.'],
    ['Habitación no conforme', 'Habitación que presenta al menos una no conformidad. Una habitación no conforme puede acumular varias no conformidades.'],
    ['Variación por causas comunes', 'Variación inherente al proceso, presente de forma estable y atribuible al sistema de trabajo (Montgomery, 2019).'],
    ['Variación por causas especiales', 'Variación atribuible a un factor identificable y ajeno al funcionamiento habitual del proceso.'],
    ['Capacidad del proceso', 'Aptitud del proceso para generar resultados dentro de los límites de especificación, medida por los índices Cp y Cpk; se considera capaz cuando ambos superan la unidad (Gutiérrez Pulido, 2020).'],
    ['Punto crítico de control', 'Etapa del proceso en la que puede aplicarse un control para prevenir, eliminar o reducir un riesgo a un nivel aceptable.'],
    ['Acción correctiva', 'Acción para eliminar la causa de una no conformidad detectada y evitar que vuelva a ocurrir.'],
    ['Acción preventiva', 'Acción para eliminar la causa de una no conformidad potencial antes de que se produzca.'],
    ['NPR', 'Número de prioridad del riesgo, producto de gravedad, ocurrencia y detección en el análisis modal de fallos y efectos (Gutiérrez Pulido, 2020).'],
  ], [22, 78]));
A(P('Los criterios normativos de referencia aplicables al caso son los siguientes:'));
A(vinetas([
  [new TextRun({ text: 'ISO 9001:2015. ', bold: true }), new TextRun('Apartados 8.1 (planificación y control operacional), 8.4 (control de procesos, productos y servicios suministrados externamente), 8.6 (liberación de productos y servicios), 8.7 (control de salidas no conformes) y 9.1.2 (satisfacción del cliente).')],
  [new TextRun({ text: 'D.S. N.° 001-2015-MINCETUR. ', bold: true }), new TextRun('Reglamento de Establecimientos de Hospedaje, que exige condiciones permanentes de limpieza, higiene y mantenimiento.')],
  [new TextRun({ text: 'Ley N.° 29783, de Seguridad y Salud en el Trabajo. ', bold: true }), new TextRun('Obligación del empleador de identificar y controlar los riesgos derivados de la organización del trabajo, incluida la carga laboral.')],
  [new TextRun({ text: 'D.L. N.° 1278, Ley de Gestión Integral de Residuos Sólidos. ', bold: true }), new TextRun('Principio de minimización en la fuente, aplicable a los reprocesos de lavado y a los artículos de aseo.')],
]));

// 6
A(H1('6. Descripción técnica del proceso'));
A(P('El proceso se desarrolla en ocho etapas sucesivas en las que intervienen tres roles: recepción, limpieza y supervisión. La Figura 1 presenta el flujograma del proceso propuesto, que incorpora los dos puntos críticos de control identificados.'));
A(figura('fig1-flujograma.png', 'Flujograma del proceso de preparación de habitaciones con los puntos críticos de control propuestos.'));
A(P('Los dos puntos críticos de control se definen del siguiente modo:'));
A(vinetas([
  [new TextRun({ text: 'PCC-1, recepción de la ropa blanca. ', bold: true }), new TextRun('Verificación de la ropa blanca en el momento de recibirla del proveedor de lavandería. El criterio de aceptación es la ausencia de manchas, roturas y humedad. La pieza rechazada se devuelve al proveedor con el motivo registrado.')],
  [new TextRun({ text: 'PCC-2, inspección final. ', bold: true }), new TextRun('Verificación de la habitación completa contra la hoja de verificación antes de liberarla. El criterio de aceptación es el cumplimiento de la totalidad de los ítems del checklist. La habitación que no lo cumple retorna a limpieza y no se libera hasta ser verificada de nuevo.')],
]));
A(P('En la situación actual el PCC-2 no existe, de modo que no hay ninguna barrera entre la ejecución de la limpieza y la entrega al huésped. Esta ausencia es la que convierte cualquier olvido en una falla externa.'));
A(tabla('Recursos y responsables por etapa',
  ['Etapa', 'Responsable', 'Recurso principal'],
  [
    ['Check-out y aviso a limpieza', 'Recepción', 'Sistema de registro de habitaciones'],
    ['Recepción de ropa blanca (PCC-1)', 'Limpieza', 'Ropa blanca del proveedor externo'],
    ['Limpieza de baño y habitación', 'Limpieza', 'Carro de limpieza, productos e insumos'],
    ['Tendido de cama y artículos de aseo', 'Limpieza', 'Ropa blanca verificada, kits de aseo'],
    ['Inspección final (PCC-2)', 'Supervisora', 'Hoja de verificación'],
    ['Liberación de la habitación', 'Supervisora', 'Registro de liberación firmado'],
    ['Check-in del huésped', 'Recepción', 'Lista de llegadas previstas'],
  ], [34, 24, 42]));

// 7
A(H1('7. Metodología de evaluación de la calidad'));
A(tabla('Ficha metodológica del estudio',
  ['Aspecto', 'Definición'],
  [
    ['Tipo de estudio', 'Cuantitativo, aplicado, no experimental y de corte transversal'],
    ['Unidad de análisis', 'Habitación preparada para entrega'],
    ['Población y muestra', `Registro censal: las ${d.prep} habitaciones que cambiaron de huésped en el periodo`],
    ['Periodo de observación', `${d.dias} días consecutivos, del 1 al 14 de septiembre de 2026`],
    ['Fuente de datos', 'Observación directa en campo por parte del equipo investigador'],
    ['Instrumentos', 'Hoja de verificación de siete categorías de no conformidad y registro de tiempos de preparación'],
    ['Variables medidas', 'Habitaciones preparadas, habitaciones no conformes, no conformidades por categoría y tiempo de preparación por habitación'],
    ['Procesamiento', 'Hoja de cálculo y tablero de análisis desarrollado por el equipo'],
  ], [26, 74]));
A(P('No se recurrió al muestreo porque el volumen diario del hotel permitía registrar la totalidad de las habitaciones que cambiaban de huésped, lo que elimina el error de muestreo y permite aplicar la gráfica de control p sobre la población completa.'));
A(P('La selección de las herramientas responde a una secuencia lógica: primero recolectar (hoja de verificación), luego priorizar (Pareto), después explicar (Ishikawa y dispersión), a continuación evaluar el comportamiento estadístico del proceso (gráfica p, Cp y Cpk) y, finalmente, jerarquizar el riesgo para decidir el orden de las acciones (AMFE). Cada herramienta responde a un objetivo específico declarado en la sección 4.'));

// 8
A(H1('8. Aplicación de herramientas de gestión de la calidad'));

A(H2('8.1. Hoja de verificación'));
A(P(`La hoja de verificación es el instrumento del que proceden todos los datos posteriores. Cada vez que se detectó un defecto antes de entregar una habitación, se registró en su categoría y en el día correspondiente. La Tabla ${nTab + 1} reproduce el registro completo.`));
{
  const dd = d.D.dias;
  const cell = (c, f) => d.D.fallas.filter(x => x.codigo === c && x.fecha === f).reduce((s, x) => s + x.cantidad, 0);
  const cab = ['Categoría', ...dd.map(x => x.fecha.slice(8)), 'Total'];
  const filas = Object.keys(d.CAT).map(c => [
    `${c} · ${d.CAT[c]}`, ...dd.map(x => cell(c, x.fecha) || '·'), d.porCat[c],
  ]);
  filas.push(['No conformidades del día', ...dd.map(x => x.no_conformidades), d.nc]);
  A(tabla('Hoja de verificación: no conformidades por categoría y día (1 al 14 de septiembre de 2026)',
    cab, filas, [28, ...dd.map(() => 4.6), 7.6]));
}
A(P(`En total se registraron ${d.nc} no conformidades distribuidas en ${d.noConformes} habitaciones. La diferencia entre ambas cifras se explica porque una misma habitación pudo presentar más de un defecto simultáneo.`));

A(H2('8.2. Diagrama de Pareto'));
A(P('El diagrama de Pareto ordena las categorías de no conformidad de mayor a menor frecuencia e incorpora la curva de porcentaje acumulado, lo que permite identificar el grupo de pocos vitales sobre el que concentrar el esfuerzo de mejora.'));
A(figura('fig2-pareto.png', 'Diagrama de Pareto de las no conformidades registradas.'));
A(tabla('Frecuencia y porcentaje acumulado por categoría de no conformidad',
  ['Código', 'Categoría', 'Frecuencia', 'Porcentaje', 'Acumulado'],
  d.pareto.map(r => [r.codigo, r.nombre, r.n, d.pct(r.n / d.nc), d.pct(r.acum)]),
  [10, 44, 14, 16, 16], [1]));
A(P(`Las categorías ${d.vitales.map(v => v.codigo).join(', ')} concentran el ${d.pct(d.vitales[d.vitales.length - 1].acum)} de las no conformidades. Conviene precisar el criterio de corte empleado: al tratarse de categorías discretas, el porcentaje acumulado no coincide exactamente con el umbral convencional del 80%, puesto que tres categorías acumulan el ${d.pct(d.vitales[2].acum)} y cuatro alcanzarían el ${d.pct(d.pareto[3].acum)}. Se adoptó el corte cuyo acumulado resulta más próximo al umbral, criterio que además coincide con las tres categorías que el AMFE clasificará como de atención inmediata.`));

A(H2('8.3. Histograma y capacidad del proceso'));
A(P(`El hotel considera aceptable preparar una habitación en un tiempo comprendido entre ${d.LEI} y ${d.LES} minutos, que constituyen los límites de especificación inferior y superior. Se midió el tiempo de preparación de las ${d.prep} habitaciones observadas.`));
A(figura('fig4-histograma.png', `Histograma de los tiempos de preparación frente a los límites de especificación (${d.LEI} y ${d.LES} minutos).`));
A(tabla('Resultados del estudio de capacidad',
  ['Indicador', 'Valor', 'Interpretación'],
  [
    ['Media', `${d.n1(d.media)} min`, 'Desplazada hacia el extremo superior del rango aceptable'],
    ['Desviación estándar', `${d.n2(d.sigma)} min`, 'Variabilidad elevada respecto a la amplitud de la especificación'],
    ['Cp', d.n2(d.Cp), 'Inferior a 1: la variación natural del proceso no cabe en la especificación'],
    ['Cpk', d.n2(d.Cpk), 'Inferior a Cp: además de amplia, la distribución está descentrada'],
    ['Fuera de especificación', `${d.fuera} de ${d.prep}`, 'Observaciones por debajo de 25 o por encima de 45 minutos'],
  ], [28, 18, 54]));
A(P(`Un Cp de ${d.n2(d.Cp)} indica que la dispersión natural del proceso excede la amplitud admitida: el proceso no es capaz. El hecho de que el Cpk (${d.n2(d.Cpk)}) sea menor que el Cp confirma además que la media se encuentra desplazada hacia los tiempos largos. La causa técnica de esta variabilidad es la ausencia de un método estandarizado: cada persona ejecuta la limpieza en una secuencia distinta, y el tiempo depende tanto del operario como de la cantidad de habitaciones pendientes.`));

A(H2('8.4. Diagrama de Ishikawa'));
A(P('Las causas potenciales se organizaron según las seis M. La Figura 3 presenta el resultado del análisis realizado por el equipo junto con el personal del hotel.'));
A(figura('fig3-ishikawa.png', 'Diagrama de Ishikawa de las causas de entrega de habitaciones con defectos.'));
A(P('La rama de Métodos concentra las causas de mayor peso: la inexistencia de un procedimiento escrito de limpieza y la ausencia de una inspección final antes de la entrega. Las causas situadas en las demás ramas agravan el problema, pero no serían determinantes si existiera una verificación previa a la liberación: un olvido de artículos de aseo o una limpieza deficiente del baño serían detectados y corregidos antes de que el huésped ingresara. La conclusión técnica del análisis es que el problema reside en el método de trabajo y no en el desempeño individual de las personas.'));

A(H2('8.5. Diagrama de dispersión'));
A(P('Para contrastar la hipótesis de que la carga de trabajo influye en la aparición de defectos, se relacionó el número de habitaciones preparadas cada día con el número de no conformidades registradas ese mismo día.'));
A(figura('fig5-dispersion.png', 'Diagrama de dispersión entre carga diaria y no conformidades.'));
A(P(`El coeficiente de correlación lineal es r = ${d.n3(d.reg.r)}, que corresponde a una asociación positiva muy fuerte, con una recta de ajuste y = ${d.n2(d.reg.m)}x − ${d.n2(-d.reg.b)}. Conviene anticipar una objeción razonable: podría sospecharse que la correlación la sostiene el sábado 12, día atípico que más adelante se identifica como causa especial. Al recalcular el coeficiente excluyendo esa observación, r asciende a ${d.n3(d.regSin.r)}, de modo que la relación entre carga y errores no depende del dato extremo sino que se refuerza sin él.`));

A(H2('8.6. Gráfica de control p'));
A(P('Dado que el número de habitaciones preparadas varía de un día a otro, se empleó una gráfica de control p con límites variables, calculados para cada subgrupo en función de su tamaño.'));
A(figura('fig6-control.png', 'Gráfica de control p de la proporción diaria de habitaciones no conformes.'));
A(P(`La línea central se sitúa en p̄ = ${d.n3(d.pbar)}. Un único punto excede su límite de control superior: el sábado 12, con una proporción de ${d.n3(d.s12.pi)} frente a un límite de ${d.n3(d.s12.lcs)}. La investigación de ese día identificó una causa especial atribuible a la concurrencia de dos factores: el ingreso de un grupo de nueve huéspedes y la ausencia de una persona de limpieza.`));
A(P(`La interpretación relevante, sin embargo, no es la señal aislada sino lo que ocurre al excluirla. Descartado el sábado 12, ningún punto queda fuera de control y el proceso se comporta de forma estadísticamente estable en torno a una proporción de ${d.pct(d.pbarSin)} de habitaciones no conformes. Un proceso estable es aquel cuyo resultado es predecible, y lo que este proceso predice es que aproximadamente una de cada cinco habitaciones seguirá entregándose con defectos mientras no se modifique el sistema. El problema, por tanto, es de causas comunes, es decir, del método, y no se resolverá actuando sobre incidentes puntuales.`));

A(H2('8.7. Análisis modal de fallos y efectos (AMFE)'));
A(P('Las categorías de no conformidad se evaluaron según gravedad (G), ocurrencia (O) y detección (D), en escalas de 1 a 10, obteniéndose el número de prioridad del riesgo como producto de las tres.'));
A(tabla('Análisis modal de fallos y efectos',
  ['Modo de falla', 'G', 'O', 'D', 'NPR', 'Prioridad'],
  d.amfe.map(a => [a.modo, a.G, a.O, a.Dt, a.NPR, a.prioridad]),
  [42, 8, 8, 8, 12, 22]));
A(P(`El AMFE introduce un matiz que el Pareto por sí solo no permite ver. La falla «habitación no lista al check-in» ocupa el tercer lugar en frecuencia, pero el primero en riesgo, con un NPR de ${d.amfe[0].NPR}: el huésped la experimenta de forma directa y no existe ningún mecanismo que la detecte antes de que ocurra. La limpieza deficiente del baño recibe la gravedad más alta de la tabla por su implicación sanitaria. Las tres primeras filas coinciden con los pocos vitales del Pareto, lo que refuerza la decisión de concentrar en ellas las acciones inmediatas.`));

// 9
A(H1('9. Análisis e interpretación de resultados'));
A(P('Las siete herramientas aplicadas convergen en un diagnóstico coherente, que puede resumirse en cuatro afirmaciones sustentadas en evidencia.'));
A(P([new TextRun({ text: 'Primera: el incumplimiento es cuantitativamente relevante y está concentrado. ', bold: true }), new TextRun(`El ${d.pct(d.p)} de las habitaciones se entregó con defectos y tres categorías explican el ${d.pct(d.vitales[2].acum)} de las no conformidades. Esto significa que una intervención dirigida a esas tres categorías alcanza a tres de cada cuatro incidencias.`)]));
A(P([new TextRun({ text: 'Segunda: la causa raíz es el método, no las personas. ', bold: true }), new TextRun(`El Ishikawa sitúa el peso en la rama de Métodos, y el estudio de capacidad lo corrobora desde otro ángulo: un Cp de ${d.n2(d.Cp)} refleja que cada operario ejecuta la tarea de forma distinta. Cuando no existe un estándar, la variación entre personas es el resultado esperable del sistema, no una deficiencia individual.`)]));
A(P([new TextRun({ text: 'Tercera: el proceso es estable en un nivel inaceptable. ', bold: true }), new TextRun(`La gráfica p muestra una única causa especial. Excluida esta, el proceso permanece bajo control estadístico en el ${d.pct(d.pbarSin)}. Esta es la conclusión más importante del análisis, porque determina el tipo de acción procedente: ante causas comunes no cabe reaccionar incidente a incidente, sino rediseñar el sistema.`)]));
A(P([new TextRun({ text: 'Cuarta: la carga de trabajo multiplica el problema y tiene una explicación física. ', bold: true }), new TextRun(`La correlación entre carga y errores es muy fuerte (r = ${d.n3(d.reg.r)}; r = ${d.n3(d.regSin.r)} excluyendo el día atípico). El análisis de la ventana operativa aporta el mecanismo: ${d.PERSONAS} personas durante ${d.VENTANA} minutos ofrecen ${d.CAPWIN} persona-minuto, y a razón de ${d.n1(d.media)} minutos por habitación la ventana alcanza para ${d.n1(d.techo)} habitaciones. En ${d.sobrecargados} de los ${d.dias} días observados la demanda superó ese techo.`)]));
A(figura('fig7-capacidad.png', 'Carga diaria expresada como porcentaje de la capacidad de la ventana de dos horas.'));
A(P(`El sábado 12 resulta especialmente ilustrativo: ${d.s12.preparadas} habitaciones requerían ${Math.round(d.s12.preparadas * d.media)} persona-minuto frente a los ${d.CAPWIN} disponibles, un ${Math.round((d.s12.preparadas * d.media / d.CAPWIN - 1) * 100)}% más de trabajo del que cabe en la ventana. La señal fuera de control de ese día no fue, por tanto, un suceso fortuito, sino el resultado aritméticamente previsible de una asignación de carga superior a la capacidad instalada.`));
A(P(`Debe señalarse además una coincidencia que refuerza el diagnóstico: el techo de ${d.n1(d.techo)} habitaciones calculado a partir de la capacidad de la ventana coincide con el punto en que el diagrama de dispersión comienza a mostrar un aumento sostenido de errores. Dos herramientas independientes, una estadística y otra de capacidad, señalan el mismo valor.`));
A(H2('9.1. Limitaciones del estudio'));
A(P(`El periodo de observación comprende ${d.dias} días, lo que permite detectar el patrón semanal pero no captura la estacionalidad anual del destino. Los índices Cp y Cpk se calcularon sin verificar formalmente el supuesto de normalidad de la distribución de tiempos, por lo que sus valores deben interpretarse como indicativos. Finalmente, la estimación del costo de no calidad incorpora parámetros estimados que se declaran explícitamente en la sección 11.`));

// 10
A(H1('10. Propuesta de mejora'));
A(P('La propuesta se estructura en acciones de contención, correctivas y preventivas, ordenadas por plazo de implantación y vinculadas cada una al hallazgo que la justifica.'));
A(tabla('Plan de mejora: acciones, responsables, plazos y recursos',
  ['Acción', 'Tipo', 'Responsable', 'Plazo', 'Recurso', 'Hallazgo que la sustenta'],
  [
    ['Hoja de verificación e inspección final obligatoria antes de liberar (PCC-2)', 'Contención y correctiva', 'Administradora', 'Semana 1', 'S/ 60 en impresión y archivo', 'Ishikawa: ausencia de inspección final'],
    ['Verificación de la ropa blanca al recibirla del proveedor (PCC-1)', 'Preventiva', 'Limpieza', 'Semana 1', 'Sin costo adicional', 'Categoría D del Pareto; ISO 9001 ap. 8.4'],
    ['Procedimiento escrito de limpieza y capacitación del personal', 'Preventiva', 'Administradora', 'Mes 1', 'S/ 150 en elaboración y capacitación', 'Cp = ' + d.n2(d.Cp) + ': variación entre operarios'],
    ['Kits preensamblados de artículos de aseo', 'Preventiva', 'Administradora', 'Mes 1', 'S/ 200 en dotación inicial', 'Categoría A del Pareto: ' + d.pct(d.porCat.A / d.nc)],
    ['Regla de dotación según salidas previstas del día', 'Preventiva', 'Administradora', 'Meses 2-3', 'Personal de apoyo por horas', 'Dispersión y capacidad de la ventana'],
    ['Lista de llegadas compartida con limpieza y registro de reclamos', 'Preventiva', 'Recepción', 'Meses 2-3', 'Sin costo adicional', 'AMFE: NPR ' + d.amfe[0].NPR + ' y ap. 9.1.2 de ISO 9001'],
  ], [26, 13, 13, 10, 16, 22]));
A(H2('10.1. Regla de dotación'));
A(P('La acción relativa al refuerzo de personal requiere una concreción que el análisis de capacidad permite establecer. En lugar de un criterio cualitativo, se propone la siguiente regla, obtenida dividiendo la carga prevista entre la capacidad individual dentro de la ventana:'));
A(tabla('Dotación requerida según las salidas previstas del día',
  ['Salidas previstas', 'Personas necesarias', 'Refuerzo sobre la dotación actual'],
  d.dotacion.map(r => [
    r.desde === r.hasta ? `${r.desde}` : `${r.desde} a ${r.hasta}`,
    r.q, r.q > d.PERSONAS ? `+${r.q - d.PERSONAS}` : 'Ninguno',
  ]), [34, 33, 33]));
A(H2('10.2. Indicadores y criterios de verificación de la eficacia'));
A(tabla('Indicadores de seguimiento',
  ['Indicador', 'Situación actual', 'Meta a tres meses', 'Frecuencia'],
  [
    ['Proporción de habitaciones no conformes', d.pct(d.p), 'Menos del 8%', 'Semanal'],
    ['Habitaciones listas antes del check-in', d.pct(1 - d.porCat.C / d.prep), '98% o más', 'Semanal'],
    ['Capacidad del proceso (Cpk)', d.n2(d.Cpk), '1,0 o más', 'Mensual'],
    ['Hojas de verificación firmadas', '0%', '100%', 'Diaria'],
    ['Reclamos registrados', 'No se registran', '100% registrados', 'Diaria'],
  ], [36, 20, 24, 20]));
A(P('La acción se considerará eficaz únicamente si durante cuatro semanas consecutivas la proporción de habitaciones no conformes se mantiene por debajo del 8% y ningún día presenta una señal fuera de control en la gráfica p. Este criterio evita dar por resuelto el problema ante una mejora transitoria.'));

// 11
A(H1('11. Consideraciones éticas, sociales y ambientales'));

A(H2('11.1. Impacto económico: costo de no calidad'));
A(P('La evaluación económica parte de una distinción estructural: puesto que el proceso actual carece de inspección final, no existe costo de falla interna, es decir, el que se produce cuando el defecto se detecta y corrige antes de llegar al cliente. La totalidad del costo de falla es externa, que es la categoría más onerosa porque el defecto ya ha alcanzado al huésped.'));
A(tabla('Costo anual de no calidad y evaluación de la propuesta',
  ['Concepto', 'Importe anual'],
  [
    ['Falla interna (situación actual)', 'S/ 0'],
    ['Reproceso urgente con el huésped presente', d.soles(d.reproceso)],
    ['Compensaciones comerciales', d.soles(d.compensa)],
    ['Costo total de falla externa', d.soles(d.fallaExterna)],
    ['Costo de los controles (prevención y evaluación)', d.soles(d.invControles)],
    ['Costo del personal de apoyo', d.soles(d.apoyo)],
    ['Costo evitado al alcanzar la meta del 8%', d.soles(d.evitado)],
  ], [62, 38]));
A(P(`El resultado debe presentarse con precisión. Los controles, es decir, la hoja de verificación, la inspección final, el procedimiento escrito y los kits, cuestan ${d.soles(d.invControles)} anuales y evitan ${d.soles(d.evitado)}, de modo que se recuperan en ${d.n1(d.paybackControles)} meses y se justifican por sí mismos. El personal de apoyo, en cambio, cuesta ${d.soles(d.apoyo)} anuales que el reproceso evitado no llega a cubrir. Su justificación no es el ahorro directo sino la reputación y la salud laboral: basta con que la mejora evite la pérdida de ${Math.round(d.nochesEq)} habitaciones-noche al año, equivalentes al ${d.n1(d.nochesEq / d.habAno * 100)}% de la ocupación, para que la inversión se equilibre.`));
A(P([new TextRun({ text: 'Supuestos empleados. ', bold: true }), new TextRun(`Son datos reales del hotel la tarifa (S/ ${d.C.tarifa} por noche), el sueldo del personal de limpieza (S/ ${d.miles(d.C.sueldoMes)} mensuales, sobre el que se aplica un 45% de cargas sociales) y el volumen anual estimado (${d.miles(d.habAno)} habitaciones). Son estimaciones del equipo los ${d.C.minRetrabajo} minutos de corrección por no conformidad, la proporción del ${d.pct(d.C.pctCompensa).replace(',0', '')} de habitaciones con defecto que derivan en compensación, el descuento medio del ${d.pct(d.C.pctDescuento).replace(',0', '')} de la tarifa y los ${d.C.minInspeccion} minutos que añade la inspección final. Un análisis de sensibilidad con tarifas comprendidas entre S/ 80 y S/ 200 arroja periodos de recuperación de los controles de entre 7 y 13 meses, por lo que la conclusión no depende de los valores concretos adoptados.`)]));

A(H2('11.2. Impacto social: carga de trabajo y salud laboral'));
A(P(`El análisis de la capacidad de la ventana operativa, presentado en la sección 9, tiene una lectura social directa. Exigir de forma recurrente una carga superior a la que cabe en el tiempo disponible, como ocurrió en ${d.sobrecargados} de los ${d.dias} días observados y de manera extrema el sábado 12, obliga al personal a trabajar con prisa sostenida. Esa prisa es, precisamente, el mecanismo por el que se omiten pasos del procedimiento, de modo que la sobrecarga no solo afecta al bienestar de las trabajadoras sino que realimenta el problema de calidad.`));
A(P('La regla de dotación propuesta en la sección 10.1 convierte el refuerzo en días de alta ocupación en una norma verificable y no en una decisión discrecional, lo que responde al deber de identificar y controlar los riesgos derivados de la organización del trabajo establecido en la Ley N.° 29783.'));

A(H2('11.3. Impacto ambiental y ecoeficiencia'));
A(P('Un defecto corregido tardíamente no solo consume tiempo: vuelve a consumir recursos materiales. Se cuantificaron los reprocesos que implican un nuevo consumo de agua, energía o productos químicos.'));
A(tabla('Reprocesos con consumo de recursos, en base anual',
  ['Concepto', 'Cantidad anual', 'Recurso que vuelve a consumirse'],
  [
    ['Re-limpiezas de baño', `${d.miles(d.relimpiezas)}`, 'Agua y producto químico de limpieza'],
    ['Ciclos de lavado de ropa de cama rechazada tras su colocación', `${d.miles(d.relavados)}`, 'Agua, detergente y energía de secado'],
    ['Total de reprocesos con consumo de recursos', `${d.miles(d.reprocesosAmb)}`, '—'],
    ['Horas de trabajo que no agregan valor', `${d.miles(d.horasMerma)} h`, 'Merma de proceso'],
  ], [48, 20, 32]));
A(P(`Estos reprocesos se expresan deliberadamente en número de eventos y no en litros o kilovatios-hora. La conversión a unidades físicas exigiría conocer el consumo por ciclo del servicio de lavandería, dato que el hotel no registra actualmente; declarar la limitación resulta técnicamente más defendible que presentar una estimación que no puede sustentarse. Alcanzada la meta del 8%, estos ${d.miles(d.reprocesosAmb)} reprocesos anuales se reducirían a aproximadamente ${d.miles(d.reprocesosAmb * 0.08 / d.p)}.`));
A(P('El análisis permite además precisar una distinción relevante entre las acciones propuestas. La inspección final protege al huésped, pero no al recurso: cuando el defecto se detecta en la habitación ya terminada, el agua y el ciclo de lavado se han consumido. La acción que verdaderamente evita el consumo es la verificación de la ropa blanca en su recepción (PCC-1), porque desplaza la detección aguas arriba, antes de que el recurso se gaste. Esta acción, que en una lectura puramente de calidad parecería menor, es la única con efecto ambiental preventivo real, y responde al principio de minimización en la fuente del D.L. N.° 1278.'));

A(H2('11.4. Cumplimiento normativo'));
A(tabla('Correspondencia entre requisitos normativos y acciones propuestas',
  ['Norma y apartado', 'Requisito', 'Acción que lo satisface'],
  [
    ['ISO 9001:2015, 8.4', 'Control de los procesos, productos y servicios suministrados externamente', 'PCC-1: verificación de la ropa blanca al recibirla'],
    ['ISO 9001:2015, 8.6', 'Verificar el cumplimiento de los requisitos antes de la liberación', 'PCC-2: inspección final con hoja de verificación'],
    ['ISO 9001:2015, 8.7', 'Control de las salidas no conformes', 'La habitación con defecto retorna a limpieza y no se libera'],
    ['ISO 9001:2015, 9.1.2', 'Seguimiento de la percepción del cliente', 'Registro sistemático de reclamos'],
    ['D.S. 001-2015-MINCETUR', 'Condiciones permanentes de limpieza e higiene', 'Procedimiento escrito y capacitación'],
    ['Ley N.° 29783', 'Identificación y control de riesgos laborales', 'Regla de dotación según carga prevista'],
    ['D.L. N.° 1278', 'Minimización de residuos en la fuente', 'Kits de aseo y reducción de reprocesos'],
  ], [22, 38, 40]));

A(H2('11.5. Desarrollo sostenible y responsabilidad social'));
A(P('La propuesta integra las tres dimensiones del desarrollo sostenible sin que ninguna mejore a costa de las demás: el ahorro económico no se obtiene incrementando la carga del personal, y la reducción de la carga no se consigue aumentando el consumo de recursos. Las tres dimensiones se midieron de forma independiente en los apartados anteriores.'));
A(P('Para situar el alcance de la propuesta en un marco reconocido, se contrastó con los Objetivos de Desarrollo Sostenible de la Agenda 2030 (Organización de las Naciones Unidas, 2015). Cuatro de ellos guardan relación directa con los hallazgos de este estudio.'));
A(tabla('Alineación con los Objetivos de Desarrollo Sostenible',
  ['ODS', 'Denominación', 'Vínculo con la propuesta'],
  [
    ['8', 'Trabajo decente y crecimiento económico', `Elimina la exigencia recurrente de una carga superior a la capacidad de la ventana`],
    ['12', 'Producción y consumo responsables', 'Reduce reprocesos de lavado y mermas de proceso'],
    ['6', 'Agua limpia y saneamiento', `Evita re-limpiezas y ciclos de lavado en una región de escasez hídrica`],
    ['3', 'Salud y bienestar', 'Atiende la limpieza del baño, modo de falla de mayor gravedad sanitaria en el AMFE'],
  ], [10, 32, 58]));
A(P('En cuanto a la responsabilidad hacia los grupos de interés, la propuesta se evaluó del siguiente modo. Para las trabajadoras de limpieza, el procedimiento escrito sustituye la dependencia de la memoria individual y la regla de dotación elimina la exigencia de trabajar con prisa. Para los huéspedes, ninguna habitación se entrega sin verificación previa. Para el proveedor de lavandería, la devolución de una pieza con el motivo registrado constituye información útil para su propio proceso y no una sanción, en línea con el apartado 8.4 de ISO 9001. Para la comunidad, la propuesta reduce el consumo de agua y productos químicos y establece un registro de reclamos que permite a la organización rendir cuentas de su desempeño.'));
A(P([new TextRun({ text: 'Compromiso ético. ', bold: true }), new TextRun('Conviene hacer explícita una característica del plan que se desprende del diagnóstico: ninguna de las seis acciones propuestas recae sobre las personas. Las seis modifican el método, los materiales, la información disponible o la dotación. No se incorpora ninguna medida disciplinaria, de control individual ni de evaluación del desempeño personal, porque el análisis demostró que el origen del problema está en el sistema de trabajo y no en el esfuerzo de quienes lo ejecutan. Atribuir a las trabajadoras un resultado determinado por el método habría sido, además de técnicamente incorrecto, éticamente injustificable.')]));

// 12
A(H1('12. Conclusiones y recomendaciones'));
A(H2('12.1. Conclusiones'));
A(vinetas([
  `El proceso de preparación de habitaciones del Hotel Río Blanco entrega el ${d.pct(d.p)} de las habitaciones con al menos un defecto, lo que supone ${d.noConformes} habitaciones no conformes y ${d.nc} no conformidades sobre ${d.prep} habitaciones observadas de forma censal durante ${d.dias} días.`,
  `Las no conformidades están concentradas: ${d.vitales.length} de las ${d.pareto.length} categorías registradas explican el ${d.pct(d.vitales[2].acum)} del total, y coinciden con las tres de mayor número de prioridad del riesgo en el AMFE.`,
  `La causa raíz se sitúa en el método de trabajo. El diagrama de Ishikawa la localiza en la ausencia de procedimiento escrito y de inspección final, y el estudio de capacidad la corrobora: con un Cp de ${d.n2(d.Cp)} y un Cpk de ${d.n2(d.Cpk)}, el proceso no es capaz de cumplir el rango de tiempo establecido.`,
  `El proceso se encuentra bajo control estadístico una vez excluida la única causa especial detectada, estabilizándose en el ${d.pct(d.pbarSin)} de habitaciones no conformes. Al tratarse de variación por causas comunes, la mejora exige rediseñar el sistema y no reaccionar ante incidentes aislados.`,
  `La carga de trabajo multiplica el problema por una razón física verificable: la ventana de dos horas con tres personas alcanza para ${d.n1(d.techo)} habitaciones, y en ${d.sobrecargados} de los ${d.dias} días se exigió una carga superior.`,
  `La propuesta es económicamente viable en su componente principal: los controles se recuperan en ${d.n1(d.paybackControles)} meses con el reproceso que evitan, y el refuerzo de personal queda justificado por la reputación y la salud laboral antes que por el ahorro directo.`,
]));
A(H2('12.2. Recomendaciones'));
A(P('Se formulan en orden de prioridad, atendiendo a la relación entre impacto esperado y esfuerzo requerido.'));
A(vinetas([
  [new TextRun({ text: 'Implantar de inmediato la hoja de verificación con inspección final. ', bold: true }), new TextRun('Es la acción que ataca la causa raíz, puede aplicarse en una semana y representa el menor desembolso del plan. Ninguna habitación debería liberarse sin registro firmado de verificación.')],
  [new TextRun({ text: 'Iniciar el registro de reclamos desde el primer día. ', bold: true }), new TextRun('Sin registro no existe seguimiento posible, y sin seguimiento ninguna de las mejoras sobrevivirá al impulso inicial. Es además el requisito del apartado 9.1.2 de ISO 9001 con menor costo de implantación.')],
  [new TextRun({ text: 'Documentar el procedimiento de limpieza y capacitar al personal. ', bold: true }), new TextRun('Es la vía para reducir la variación del tiempo de preparación y elevar el Cpk hacia la unidad.')],
  [new TextRun({ text: 'Aplicar la regla de dotación a partir de las salidas previstas. ', bold: true }), new TextRun('Requiere que recepción comparta con limpieza la lista de llegadas con antelación suficiente, lo que no supone costo alguno.')],
  [new TextRun({ text: 'Incorporar al registro el consumo por ciclo del servicio de lavandería. ', bold: true }), new TextRun('Permitiría convertir los reprocesos contabilizados en consumo físico de agua y energía, y completar la evaluación ambiental que este informe deja declarada como limitación.')],
  [new TextRun({ text: 'Reevaluar la capacidad del proceso transcurridos tres meses. ', bold: true }), new TextRun('Con los datos posteriores a la implantación, recalcular Cp, Cpk y la gráfica p para verificar objetivamente la eficacia de las acciones.')],
]));

// 13
A(H1('13. Referencias'));
const refs = [
  'Decreto Legislativo N.° 1278. (2016). Ley de Gestión Integral de Residuos Sólidos. Diario Oficial El Peruano.',
  'Decreto Supremo N.° 001-2015-MINCETUR. (2015). Reglamento de Establecimientos de Hospedaje. Ministerio de Comercio Exterior y Turismo.',
  'Gutiérrez Pulido, H. (2020). Calidad y productividad (5.ª ed.). McGraw-Hill Interamericana.',
  'Ley N.° 29783. (2011). Ley de Seguridad y Salud en el Trabajo. Diario Oficial El Peruano.',
  'Montgomery, D. C. (2019). Introduction to statistical quality control (8th ed.). Wiley.',
  'Organización de las Naciones Unidas. (2015). Transformar nuestro mundo: la Agenda 2030 para el Desarrollo Sostenible. ONU.',
  'Organización Internacional de Normalización. (2015). ISO 9000:2015. Sistemas de gestión de la calidad — Fundamentos y vocabulario.',
  'Organización Internacional de Normalización. (2015). ISO 9001:2015. Sistemas de gestión de la calidad — Requisitos.',
];
refs.forEach(r => A(new Paragraph({
  alignment: AlignmentType.JUSTIFIED,
  spacing: { line: 360, lineRule: 'auto', after: 140 },
  indent: { left: 567, hanging: 567 },
  children: [new TextRun(r)],
})));

// 14
A(H1('14. Anexos'));
A(H2('Anexo A. Registro diario del periodo observado'));
A(tabla('Registro diario: habitaciones preparadas, no conformes y no conformidades',
  ['Fecha', 'Día', 'Tipo de día', 'Preparadas', 'No conformes', 'Proporción', 'No conformid.'],
  d.D.dias.map(x => [
    x.fecha, x.dia, x.tipo, x.preparadas, x.no_conformes,
    d.pct(x.no_conformes / x.preparadas), x.no_conformidades,
  ]), [15, 8, 18, 14, 15, 13, 17], [0, 2]));
A(H2('Anexo B. Límites de control de la gráfica p'));
A(tabla('Cálculo de los límites de control por subgrupo',
  ['Fecha', 'n', 'p', 'LC', 'LCS', 'LCI', 'Estado'],
  d.control.map(x => [
    x.fecha.slice(5), x.preparadas, d.n3(x.pi), d.n3(d.pbar), d.n3(x.lcs), d.n3(x.lci),
    x.fuera ? 'Fuera de control' : 'Bajo control',
  ]), [13, 8, 12, 12, 12, 12, 31]));
A(H2('Anexo C. Carga diaria frente a la capacidad de la ventana'));
A(tabla('Carga requerida y capacidad disponible por día',
  ['Fecha', 'Habitaciones', 'Persona-minuto requeridos', 'Capacidad', '% de la capacidad'],
  d.D.dias.map(x => {
    const nec = x.preparadas * d.media;
    return [x.fecha.slice(5), x.preparadas, Math.round(nec), d.CAPWIN, Math.round(nec / d.CAPWIN * 100) + '%'];
  }), [16, 20, 28, 18, 18]));
A(H2('Anexo D. Material complementario'));
A(P('El conjunto completo de datos, los gráficos interactivos y el tablero de análisis desarrollado para este estudio se encuentran disponibles en el repositorio del proyecto: https://protocol-pixel.github.io/calidad-hotel-rio-blanco/'));
A(P('El tablero permite filtrar los resultados por tipo de día o por día concreto y recalcula en tiempo real los indicadores, la gráfica de control, el diagrama de Pareto, el histograma y el diagrama de dispersión.'));

// ---------- documento ----------
const pieRomano = new Footer({
  children: [new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ children: [PageNumber.CURRENT], size: 20 })],
  })],
});

const doc = new Document({
  creator: 'Alarcón Chávez, Jopse · Olivos Reyes, Jhon',
  title: 'Informe final del curso Gestión de la Calidad — Hotel Río Blanco',
  description: 'Evaluación de la calidad del proceso de preparación de habitaciones',
  numbering: {
    config: [{
      reference: 'vinetas',
      levels: [{
        level: 0, format: 'bullet', text: '\u2022', alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 567, hanging: 283 } } },
      }],
    }],
  },
  styles: {
    default: {
      document: {
        run: { font: 'Arial', size: 24, color: '000000' },
        paragraph: { spacing: { line: 360, lineRule: 'auto', after: 120 }, alignment: AlignmentType.JUSTIFIED },
      },
      heading1: {
        run: { font: 'Arial', size: 28, bold: true, color: '000000' },
        paragraph: { spacing: { before: 360, after: 160, line: 300, lineRule: 'auto' }, keepNext: true, alignment: AlignmentType.LEFT },
      },
      heading2: {
        run: { font: 'Arial', size: 24, bold: true, color: '000000' },
        paragraph: { spacing: { before: 280, after: 120, line: 300, lineRule: 'auto' }, keepNext: true, alignment: AlignmentType.LEFT },
      },
    },
  },
  sections: [
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: CM(2.5), bottom: CM(2.5), left: CM(3.0), right: CM(2.5) },
          pageNumbers: { start: 1, formatType: NumberFormat.LOWER_ROMAN },
        },
      },
      footers: { default: pieRomano },
      children: [...portada, new Paragraph({ children: [new PageBreak()] }), ...indice],
    },
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: CM(2.5), bottom: CM(2.5), left: CM(3.0), right: CM(2.5) },
          pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL },
        },
      },
      footers: { default: pieRomano },
      children: cuerpo,
    },
  ],
});

Packer.toBuffer(doc).then(buf => {
  const salida = process.argv[2] || path.join(REPO, 'Informe_Final_Gestion_de_la_Calidad_Hotel_Rio_Blanco.docx');
  fs.writeFileSync(salida, buf);
  console.log('Generado:', salida);
  console.log(`${Math.round(buf.length / 1024)} KB · ${nFig} figuras · ${nTab} tablas · ${cuerpo.length} bloques`);
});
