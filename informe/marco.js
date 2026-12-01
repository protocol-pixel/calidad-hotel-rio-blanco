// Sección 5 del informe: marco conceptual y criterios de referencia.
// Va en su propio módulo porque es la sección más extensa y la única con
// ecuaciones; gen-informe.js le pasa sus propios helpers de maquetación.
const {
  Paragraph, TextRun, AlignmentType,
  Math: Mat, MathRun, MathFraction, MathRadical, MathSubScript, MathRoundBrackets,
} = require('docx');

// --- ecuaciones ---
const mr = t => new MathRun(t);
const frac = (num, den) => new MathFraction({ numerator: num, denominator: den });
const sub = (base, s) => new MathSubScript({ children: base, subScript: s });
const par = hijos => new MathRoundBrackets({ children: hijos });

// Ecuación centrada, con su numeración a la derecha.
let nEc = 0;
function ecuacion(hijos) {
  nEc++;
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 160, after: 160, line: 240, lineRule: 'auto' },
    children: [new Mat({ children: hijos }), new TextRun({ text: `          (${nEc})`, size: 22 })],
  });
}

// Raíz de p̄(1−p̄)/nᵢ, que se repite en los dos límites de control.
const raizP = () => new MathRadical({
  children: [frac(
    [mr('p̄'), par([mr('1 − p̄')])],
    [sub([mr('n')], [mr('i')])],
  )],
});

module.exports = function marco({ P, H1, H2, tabla, vinetas }, d) {
  const B = [];
  const A = (...xs) => B.push(...xs.flat());

  A(H1('5. Marco conceptual y criterios de referencia'));
  A(P('Esta sección desarrolla los conceptos mínimos necesarios para sustentar el análisis. Las definiciones relativas a calidad y conformidad proceden de la norma ISO 9000:2015 (Organización Internacional de Normalización, 2015), mientras que las referidas a variación, control estadístico, capacidad y costos de la calidad siguen a Montgomery (2019) y a Gutiérrez Pulido (2020). En cada caso se indica además cómo se traduce el concepto a la unidad de análisis de este estudio.'));

  // 5.1
  A(H2('5.1. Calidad, conformidad y no conformidad'));
  A(P('La norma ISO 9000:2015 define la calidad como el grado en que un conjunto de características inherentes de un objeto cumple con los requisitos. La definición es relacional: la calidad no es una propiedad absoluta del objeto, sino la distancia entre lo que el objeto es y lo que se había establecido que debía ser. De ahí se derivan los dos términos que estructuran la medición de este informe: la conformidad, es decir, el cumplimiento de un requisito, y la no conformidad, su incumplimiento.'));
  A(P('En un proceso de manufactura esa distancia puede evaluarse en una inspección intermedia y corregirse antes de que el producto avance. En un servicio de hospedaje, en cambio, el requisito se verifica en el mismo acto de consumo: el huésped abre la puerta y evalúa la habitación en ese instante. Esta particularidad es determinante para el presente estudio, porque significa que toda no conformidad que no se detecte antes de la entrega se convierte necesariamente en una falla percibida por el cliente.'));
  A(P('Para este informe se adoptan dos unidades de conteo distintas y complementarias, cuya diferencia conviene precisar porque recorre todo el análisis. La no conformidad es cada defecto individual detectado; la habitación no conforme es aquella que presenta al menos una no conformidad. Una misma habitación puede acumular varios defectos, de modo que el número de no conformidades es siempre mayor o igual que el de habitaciones no conformes. El primer dato mide el volumen de trabajo defectuoso y alimenta el diagrama de Pareto; el segundo mide la proporción de clientes afectados y alimenta la gráfica de control.'));

  // 5.2
  A(H2('5.2. Variación: causas comunes y causas especiales'));
  A(P('Todo proceso presenta variación: dos repeticiones de la misma tarea nunca arrojan exactamente el mismo resultado. El control estadístico de la calidad distingue dos orígenes para esa variación, y la distinción no es académica sino que determina qué tipo de acción corresponde (Montgomery, 2019).'));
  A(vinetas([
    [new TextRun({ text: 'Causas comunes. ', bold: true }), new TextRun('Variación inherente al sistema de trabajo, presente de forma estable y permanente. Procede del diseño del proceso, de los métodos establecidos, de los materiales habituales y de las condiciones normales de operación. Un proceso afectado únicamente por causas comunes es predecible: se sabe, dentro de un rango, qué resultado producirá.')],
    [new TextRun({ text: 'Causas especiales. ', bold: true }), new TextRun('Variación atribuible a un factor identificable y ajeno al funcionamiento habitual del proceso, como una avería, una ausencia imprevista de personal o un pico de demanda extraordinario. Son esporádicas y, al ser identificables, pueden eliminarse actuando sobre el suceso concreto.')],
  ]));
  A(P('La consecuencia práctica es la que más importa a este informe. Ante una causa especial procede investigar el suceso y corregirlo. Ante una causa común, en cambio, actuar incidente a incidente no mejora el proceso y puede incluso empeorarlo, porque introduce ajustes reactivos sobre un sistema que estaba funcionando según su propio diseño. La mejora de un proceso dominado por causas comunes exige modificar el sistema: el método, los recursos o la organización del trabajo. Confundir ambos tipos de variación conduce, por tanto, a corregir personas cuando lo que debía corregirse era el procedimiento.'));

  // 5.3
  A(H2('5.3. Control estadístico del proceso y gráfica p'));
  A(P('La gráfica de control es el instrumento que permite distinguir empíricamente ambos tipos de variación. Representa en el tiempo el valor de una característica del proceso junto con una línea central y dos límites de control situados a tres desviaciones estándar de ella. Mientras los puntos se mantengan dentro de los límites y no exhiban patrones sistemáticos, se atribuye la variación observada a causas comunes y se dice que el proceso se encuentra bajo control estadístico. Un punto fuera de los límites constituye una señal de causa especial que debe investigarse.'));
  A(P('Cuando la característica medida es la proporción de unidades no conformes se emplea la gráfica p, apropiada para atributos. La línea central es la proporción media del periodo, calculada como el cociente entre el total de unidades no conformes y el total de unidades inspeccionadas:'));
  A(ecuacion([mr('p̄ = '), frac(
    [mr('Σ '), sub([mr('d')], [mr('i')])],
    [mr('Σ '), sub([mr('n')], [mr('i')])],
  )]));
  A(P('donde dᵢ es el número de unidades no conformes y nᵢ el número de unidades inspeccionadas en el subgrupo i. Los límites de control se obtienen a partir del error estándar de una proporción binomial:'));
  A(ecuacion([sub([mr('LCS')], [mr('i')]), mr(' = p̄ + 3'), raizP()]));
  A(ecuacion([sub([mr('LCI')], [mr('i')]), mr(' = máx'), par([mr('0 ; p̄ − 3'), raizP()])]));
  A(P('Obsérvese que ambos límites dependen de nᵢ, el tamaño del subgrupo. Cuando el número de unidades inspeccionadas varía de un periodo a otro, como ocurre en este estudio porque el número de habitaciones que cambian de huésped cambia cada día, los límites deben calcularse individualmente para cada subgrupo y la gráfica presenta límites escalonados en lugar de rectos. Un subgrupo pequeño produce límites más amplios, porque la incertidumbre sobre la proporción es mayor.'));
  A(P('Conviene subrayar una distinción que suele pasarse por alto: que un proceso esté bajo control estadístico no significa que sea aceptable. Significa únicamente que es estable y predecible. Un proceso puede estar perfectamente bajo control y producir de forma sistemática un nivel de defectos inadmisible para el cliente; en tal caso el problema no está en la variación sino en el nivel medio, y su solución pasa por rediseñar el sistema, no por vigilarlo mejor.'));

  // 5.4
  A(H2('5.4. Capacidad del proceso: índices Cp y Cpk'));
  A(P('Mientras la gráfica de control responde a la pregunta de si el proceso es estable, los índices de capacidad responden a una pregunta distinta: si el proceso, siendo estable, es capaz de cumplir las especificaciones establecidas. El índice Cp compara la amplitud de la especificación con la variación natural del proceso, convencionalmente estimada en seis desviaciones estándar:'));
  A(ecuacion([mr('Cp = '), frac([mr('LES − LEI')], [mr('6σ')])]));
  A(P('donde LES y LEI son los límites de especificación superior e inferior y σ es la desviación estándar del proceso. Un Cp inferior a la unidad indica que la dispersión natural del proceso no cabe dentro de la especificación, de modo que resulta imposible cumplirla de forma sistemática por muy bien centrado que esté.'));
  A(P('El Cp, sin embargo, ignora dónde se sitúa la media: un proceso puede tener una dispersión reducida y aun así producir fuera de especificación si está descentrado. El índice Cpk corrige esa limitación tomando la distancia menor entre la media y cada límite:'));
  A(ecuacion([mr('Cpk = mín'), par([
    frac([mr('LES − μ')], [mr('3σ')]), mr(' ; '), frac([mr('μ − LEI')], [mr('3σ')]),
  ])]));
  A(P('Por construcción el Cpk nunca supera al Cp, y ambos coinciden solo cuando el proceso está perfectamente centrado. La diferencia entre uno y otro mide, por tanto, el descentrado. Un proceso se considera capaz cuando ambos índices superan la unidad, y la práctica industrial suele exigir valores de 1,33 o superiores para conceder un margen de seguridad (Gutiérrez Pulido, 2020).'));
  A(P('Dos advertencias metodológicas acompañan a estos índices. La primera es que su cálculo presupone que la característica medida sigue una distribución aproximadamente normal. La segunda, más importante, es que la capacidad solo tiene sentido sobre un proceso estable: calcular el Cpk de un proceso fuera de control produce un número sin valor predictivo, porque la desviación estándar estimada mezcla variación común con variación especial. Por este motivo el presente informe evalúa primero la estabilidad y después la capacidad, y no al revés.'));

  // 5.5
  A(H2('5.5. Principio de Pareto y pocos vitales'));
  A(P('El principio de Pareto, aplicado a la gestión de la calidad, sostiene que en la mayoría de los problemas una minoría de las causas explica la mayor parte de los efectos. Su utilidad práctica es de priorización: permite separar los pocos vitales, el grupo reducido de categorías que concentra la mayor parte de las incidencias, de los muchos útiles, el conjunto numeroso de categorías de escasa frecuencia individual.'));
  A(P('El diagrama de Pareto representa esas categorías ordenadas de mayor a menor frecuencia, junto con la curva de porcentaje acumulado, y permite leer directamente cuántas categorías hay que atacar para cubrir una proporción determinada del problema. Es importante precisar que el umbral habitual del 80% es una convención orientativa y no una ley: con categorías discretas el acumulado rara vez coincide con esa cifra, de manera que el corte debe situarse en la categoría cuyo acumulado resulte más próximo al umbral, criterio que es el adoptado en la sección 8.2 de este informe.'));

  // 5.6
  A(H2('5.6. Costos de la calidad'));
  A(P('La evaluación económica de la calidad se organiza habitualmente en cuatro categorías de costo, agrupadas a su vez en dos bloques de naturaleza opuesta (Gutiérrez Pulido, 2020).'));
  A(tabla('Categorías de costo de la calidad',
    ['Bloque', 'Categoría', 'Definición'],
    [
      ['Costos de conformidad', 'Prevención', 'Inversión destinada a evitar que los defectos se produzcan: procedimientos, capacitación, diseño del proceso.'],
      ['Costos de conformidad', 'Evaluación', 'Recursos dedicados a verificar el cumplimiento: inspecciones, verificaciones, auditorías.'],
      ['Costos de no conformidad', 'Falla interna', 'Costo de los defectos detectados antes de que el producto o servicio llegue al cliente: reproceso, descarte, repetición de la tarea.'],
      ['Costos de no conformidad', 'Falla externa', 'Costo de los defectos que alcanzan al cliente: compensaciones, reprocesos de urgencia, pérdida de reputación y de ventas futuras.'],
    ], [22, 16, 62]));
  A(P('La relación entre las cuatro categorías obedece a una asimetría bien establecida: el costo de un defecto crece a medida que este avanza por el proceso sin ser detectado. Corregir en origen es más barato que corregir al final, y corregir al final es más barato que corregir una vez que el cliente ha recibido el producto. La falla externa es, con diferencia, la categoría más onerosa, y además la peor estimada, porque incorpora componentes intangibles y diferidos como el deterioro de la reputación, cuyo efecto sobre las ventas futuras es difícil de cuantificar pero no por ello menor.'));
  A(P('De este esquema se desprende una lectura que resulta central en la sección 11.1 de este informe. Un proceso que carece de inspección final no presenta costos de falla interna, pero esa ausencia no indica eficiencia sino todo lo contrario: significa que no existe ningún mecanismo de detección y que, en consecuencia, la totalidad del costo de los defectos se desplaza a la categoría más cara. Incorporar una verificación previa a la entrega no elimina los defectos de inmediato, pero traslada su costo de falla externa a falla interna, que es un paso intermedio imprescindible antes de reducirlos en origen mediante la prevención.'));

  // 5.7
  A(H2('5.7. Análisis modal de fallos y efectos'));
  A(P('El análisis modal de fallos y efectos, conocido por sus siglas AMFE, es un método sistemático para identificar las formas en que un proceso puede fallar, valorar las consecuencias de cada una y jerarquizarlas por nivel de riesgo. Para cada modo de falla se valoran tres dimensiones en escalas de 1 a 10: la gravedad (G) del efecto sobre el cliente, la ocurrencia (O) o probabilidad de que se produzca, y la detección (D), entendida como la dificultad de detectar la falla antes de que alcance al cliente, de modo que una puntuación alta indica que la falla pasaría inadvertida. El número de prioridad del riesgo resulta de su producto:'));
  A(ecuacion([mr('NPR = G × O × D')]));
  A(P('El valor del método reside en que el NPR no coincide con la frecuencia. Una falla poco frecuente pero grave y difícil de detectar puede presentar un riesgo superior al de otra muy frecuente pero leve y evidente. El AMFE complementa así al diagrama de Pareto: este prioriza por volumen y aquel por riesgo, y la comparación entre ambos ordenamientos aporta información que ninguno de los dos ofrece por separado.'));

  // 5.8
  A(H2('5.8. Criterios normativos de referencia'));
  A(P('Los requisitos normativos y técnicos aplicables al proceso estudiado son los siguientes:'));
  A(vinetas([
    [new TextRun({ text: 'ISO 9001:2015. ', bold: true }), new TextRun('Apartados 8.1 (planificación y control operacional), 8.4 (control de procesos, productos y servicios suministrados externamente), 8.6 (liberación de productos y servicios), 8.7 (control de salidas no conformes) y 9.1.2 (satisfacción del cliente). El apartado 8.6 es el directamente incumplido por el proceso actual, al no existir verificación previa a la entrega.')],
    [new TextRun({ text: 'D.S. N.° 001-2015-MINCETUR. ', bold: true }), new TextRun('Reglamento de Establecimientos de Hospedaje, que exige condiciones permanentes de limpieza, higiene y mantenimiento en las habitaciones.')],
    [new TextRun({ text: 'Ley N.° 29783, de Seguridad y Salud en el Trabajo. ', bold: true }), new TextRun('Obligación del empleador de identificar y controlar los riesgos derivados de la organización del trabajo, incluida la carga laboral.')],
    [new TextRun({ text: 'D.L. N.° 1278, Ley de Gestión Integral de Residuos Sólidos. ', bold: true }), new TextRun('Principio de minimización en la fuente, aplicable a los reprocesos de lavado y a los artículos de aseo.')],
  ]));

  // Sintesis
  A(H2('5.9. Síntesis de conceptos'));
  A(P('La tabla siguiente recoge, a modo de referencia rápida, las definiciones operativas adoptadas en este informe.'));
  A(tabla('Conceptos empleados en el informe',
    ['Concepto', 'Definición operativa adoptada'],
    [
      ['Calidad', 'Grado en que un conjunto de características inherentes de un objeto cumple con los requisitos (ISO 9000:2015). Aquí, el grado en que la habitación entregada cumple el estándar de limpieza, equipamiento y puntualidad.'],
      ['No conformidad', 'Incumplimiento de un requisito. En este estudio, cada defecto detectado en una habitación antes de su entrega.'],
      ['Habitación no conforme', 'Habitación que presenta al menos una no conformidad. Puede acumular varias.'],
      ['Causa común', 'Variación inherente al proceso, estable y atribuible al sistema de trabajo (Montgomery, 2019).'],
      ['Causa especial', 'Variación atribuible a un factor identificable y ajeno al funcionamiento habitual del proceso.'],
      ['Bajo control estadístico', 'Estado en que la variación observada procede únicamente de causas comunes, de modo que el proceso es predecible. No implica que su nivel sea aceptable.'],
      ['Capacidad del proceso', 'Aptitud del proceso para generar resultados dentro de los límites de especificación, medida por Cp y Cpk; se considera capaz cuando ambos superan la unidad (Gutiérrez Pulido, 2020).'],
      ['Pocos vitales', 'Grupo reducido de categorías que concentra la mayor parte de las no conformidades.'],
      ['Falla interna', 'Costo del defecto detectado antes de que el servicio llegue al cliente.'],
      ['Falla externa', 'Costo del defecto que alcanza al cliente, incluidos los efectos diferidos sobre la reputación.'],
      ['Punto crítico de control', 'Etapa del proceso en la que puede aplicarse un control para prevenir, eliminar o reducir un riesgo a un nivel aceptable.'],
      ['Acción correctiva', 'Acción para eliminar la causa de una no conformidad detectada y evitar que vuelva a ocurrir.'],
      ['Acción preventiva', 'Acción para eliminar la causa de una no conformidad potencial antes de que se produzca.'],
      ['NPR', 'Número de prioridad del riesgo, producto de gravedad, ocurrencia y detección (Gutiérrez Pulido, 2020).'],
    ], [24, 76]));

  return B;
};
