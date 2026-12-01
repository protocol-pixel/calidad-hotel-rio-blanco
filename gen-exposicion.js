// Exposición condensada: cubre todo el trabajo (diagnóstico, propuesta e
// impacto) en menos diapositivas que la presentación completa.
//
// Las diapositivas compartidas se EXTRAEN de index.html, no se copian: así
// index.html sigue siendo la fuente única y los dos mazos no divergen.
// Para recortar más, basta con quitar nombres de la lista MAZO.
const fs = require('fs');
const path = require('path');
const REPO = __dirname;
const idx = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');

const seccion = id => {
  const m = idx.match(new RegExp('<section id="' + id + '"[\\s\\S]*?</section>\\r?\\n'));
  if (!m) throw new Error('no se encontró la sección ' + id);
  return m[0];
};

// ---------- diapositivas nuevas ----------

const portada = `<section id="cover" data-transition="fade">
<div class="slide" style="display:flex; flex-direction:column; gap:48px; justify-content:space-between; padding:128px 128px 160px; background:#1f2622">
  <p style="font-family:'DM Sans', Arial, sans-serif; font-size:24px; font-weight:600; letter-spacing:3px; text-transform:uppercase; color:#d9a441">UPAO · Ingeniería Industrial · Gestión de la Calidad</p>
  <div style="display:flex; flex-direction:column; gap:32px">
    <h1 style="font-family:Fraunces, Georgia, serif; font-size:112px; font-weight:600; line-height:1.05; color:#f4eee3">Calidad en la preparación de habitaciones</h1>
    <p style="font-family:'DM Sans', Arial, sans-serif; font-size:44px; line-height:1.3; color:#d8cdbb">Hotel Río Blanco · Piura, 2026</p>
  </div>
  <div style="display:flex; flex-direction:row; gap:64px">
    <div style="display:flex; flex-direction:column; gap:8px">
      <p style="font-family:'DM Sans', Arial, sans-serif; font-size:24px; font-weight:600; color:#d9a441">Autores</p>
      <p style="font-family:'DM Sans', Arial, sans-serif; font-size:32px; color:#f4eee3">Alarcón Chávez, Jopse</p>
      <p style="font-family:'DM Sans', Arial, sans-serif; font-size:32px; color:#f4eee3">Olivos Reyes, Jhon Kevin</p>
    </div>
    <div style="display:flex; flex-direction:column; gap:8px">
      <p style="font-family:'DM Sans', Arial, sans-serif; font-size:24px; font-weight:600; color:#d9a441">Docente</p>
      <p style="font-family:'DM Sans', Arial, sans-serif; font-size:32px; color:#f4eee3">Jimmy Nicola</p>
    </div>
  </div>
</div>
<aside class="notes">Analizamos la calidad del proceso de preparación de habitaciones del Hotel Río Blanco, un hotel pequeño de Piura, aplicando las herramientas del curso. Veremos el problema medido, sus causas, la propuesta de mejora y el impacto que tendría.</aside>
</section>
`;

const dato = (n, t) => `<div style="display:flex;flex-direction:column;gap:6px">
<p style="font-family:'Fraunces', Georgia, serif;font-size:60px;font-weight:600;line-height:1;color:#F4EEE3">${n}</p>
<p style="font-size:24px;color:#F6D9A8;line-height:1.3">${t}</p></div>`;

const problema = `<section id="problema" data-transition="fade">
<div class="slide" style="background:#B9482F;color:#F4EEE3;font-family:'DM Sans', Arial, sans-serif;padding:112px 128px 150px;display:flex;flex-direction:column;justify-content:space-between;gap:34px">
<div style="display:flex;flex-direction:column;gap:30px">
<p style="font-size:24px;color:#F6D9A8;letter-spacing:3px;text-transform:uppercase;font-weight:600">El caso y el problema</p>
<div style="display:flex;align-items:center;gap:72px">
<p style="font-family:'Fraunces', Georgia, serif;font-size:260px;font-weight:600;line-height:1;color:#F4EEE3">22,4%</p>
<h2 style="font-family:'Fraunces', Georgia, serif;font-size:58px;font-weight:500;line-height:1.15;color:#F4EEE3;width:680px">de las habitaciones llegó al huésped con algún defecto</h2>
</div>
<div style="display:flex;gap:56px">
<p style="font-size:30px;color:#F6E7D0"><b>36</b> de 161 habitaciones</p>
<p style="font-size:30px;color:#F6E7D0"><b>51</b> no conformidades</p>
<p style="font-size:30px;color:#F6E7D0"><b>14</b> días de observación censal</p>
</div>
</div>
<div style="display:flex;gap:64px;border-top:2px solid rgba(244,238,227,.3);padding-top:30px">
${dato('20', 'habitaciones')}
${dato('2 h', 'de ventana entre el check-out y el check-in')}
${dato('3', 'personas de limpieza, sin refuerzo en días pico')}
${dato('1', 'administradora que gestiona y además supervisa')}
</div>
<p style="position:absolute;left:128px;bottom:56px;width:1664px;font-size:24px;color:#F6D9A8"><b>Objetivo:</b> identificar las causas raíz de las no conformidades y proponer acciones que reduzcan la proporción de habitaciones entregadas con defectos</p>
</div>
<aside class="notes">Este es el dato central y el contexto en el que ocurre. El Hotel Río Blanco tiene veinte habitaciones y solo dos horas, entre las once y la una, para dejar listas las que cambian de huésped. Lo hacen tres personas de limpieza, supervisadas por la administradora, que además gestiona todo el hotel. Durante catorce días revisamos censalmente las ciento sesenta y una habitaciones que cambiaron de ocupante: treinta y seis llegaron al huésped con al menos un defecto, el veintidós coma cuatro por ciento. Casi una de cada cuatro. Son cincuenta y una no conformidades, porque una habitación pudo tener más de una.</aside>
</section>
`;

// Tabla de la hoja de verificación, tomada de la diapositiva correspondiente.
const tablaHoja = seccion('hoja').match(/<table[\s\S]*?<\/table>/)[0];

const herramienta = t => `<div style="background:#FBF7F0;border-radius:12px;padding:14px 18px;font-size:23px;font-weight:600;text-align:center">${t}</div>`;

const medimos = `<section id="medimos" data-transition="fade">
<div class="slide" style="background:#EAE1D2;color:#1F2622;font-family:'DM Sans', Arial, sans-serif;padding:104px 128px 140px;display:flex;flex-direction:column;gap:24px">
<div style="display:flex;flex-direction:column;gap:12px">
<p style="font-size:24px;color:#B9482F;letter-spacing:3px;text-transform:uppercase;font-weight:600">Metodología y hoja de verificación</p>
<h2 style="font-family:'Fraunces', Georgia, serif;font-size:56px;font-weight:600;line-height:1.1">161 habitaciones, 14 días y ocho herramientas de calidad</h2>
</div>
<div style="display:grid;grid-template-columns:repeat(8,1fr);gap:12px">
${['Hoja de verificación', 'Pareto', 'Histograma', 'Ishikawa', 'Dispersión', 'Gráfica p', 'Cp y Cpk', 'AMFE'].map(herramienta).join('\n')}
</div>
${tablaHoja}
<p style="position:absolute;left:128px;bottom:52px;width:1664px;font-size:22px;color:#7A6F60">Registro censal del 1 al 14 de septiembre de 2026 · cada habitación verificada con el checklist antes del check-in · columnas en rojo: viernes a domingo</p>
</div>
<aside class="notes">Así lo medimos. Revisamos todas las habitaciones que cambiaron de huésped durante catorce días, ciento sesenta y una en total, con una hoja de verificación antes de la entrega, y además cronometramos el tiempo de preparación de cada una. Las ocho herramientas siguen un orden: primero recolectar, luego priorizar, después encontrar causas, y al final evaluar estabilidad, capacidad y riesgo. La tabla es el registro completo: cada columna es un día y las rojas son los fines de semana. Se ve a simple vista dónde se concentra el problema.</aside>
</section>
`;

const conc = [
  ['1', 'Casi una de cada cuatro habitaciones sale con defectos', 'Y tres fallas explican el 74,5%: artículos de aseo, limpieza del baño y habitación no lista.'],
  ['2', 'La causa raíz es el método, no las personas', 'Sin procedimiento escrito ni inspección final. El proceso es estable en 18% de defectos y no es capaz: Cpk 0,54.'],
  ['3', 'La carga multiplica el problema, y es física', 'La ventana de dos horas alcanza para 10 habitaciones. En 9 de los 14 días se pidió más.'],
  ['4', 'La solución se paga sola y no recae sobre nadie', 'Los controles se recuperan en 10 meses, y ninguna de las seis acciones es una medida sobre las personas.'],
];

const conclusiones = `<section id="conclusiones" data-transition="fade">
<div class="slide" style="background:#1F2622;color:#F4EEE3;font-family:'DM Sans', Arial, sans-serif;padding:104px 128px 140px;display:flex;flex-direction:column;gap:30px">
<div style="display:flex;flex-direction:column;gap:12px">
<p style="font-size:24px;color:#D9A441;letter-spacing:3px;text-transform:uppercase;font-weight:600">Conclusiones</p>
<h2 style="font-family:'Fraunces', Georgia, serif;font-size:54px;font-weight:600;line-height:1.1;color:#F4EEE3">Medir permitió pasar de impresiones a datos, y de datos a un plan</h2>
</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px 36px">
${conc.map(([n, t, d]) => `<div style="display:flex;gap:20px;align-items:flex-start">
<p style="font-family:'Fraunces', Georgia, serif;font-size:56px;font-weight:600;color:#D9A441;line-height:1;min-width:44px">${n}</p>
<div style="display:flex;flex-direction:column;gap:5px">
<h3 style="font-size:28px;font-weight:600;color:#F4EEE3;line-height:1.2">${t}</h3>
<p style="font-size:23px;color:#C9BEAB;line-height:1.4">${d}</p></div></div>`).join('\n')}
</div>
<p style="font-size:26px;color:#E6DCCB;line-height:1.45;border-top:1px solid #3A443D;padding-top:22px"><b style="color:#F4EEE3">Meta a tres meses:</b> bajar del 22,4% a menos del 8% de habitaciones no conformes, con la gráfica p revisada cada semana. La mejora solo se da por eficaz si se sostiene cuatro semanas seguidas sin ningún día fuera de control.</p>
<p style="position:absolute;left:128px;bottom:52px;font-family:'Fraunces', Georgia, serif;font-size:52px;font-weight:600;color:#F4EEE3">Gracias. ¿Preguntas?</p>
</div>
<aside class="notes">Cerramos con cuatro ideas. Primera: casi una de cada cuatro habitaciones sale con defectos, y tres fallas explican tres cuartas partes del problema. Segunda: la causa raíz es el método; el proceso es estable, pero estable en un nivel inaceptable, y no es capaz. Tercera: la carga lo multiplica, y eso tiene una explicación física, no es mala suerte. Y cuarta, la que más nos importa: la solución se paga sola donde importa y ninguna de las seis acciones recae sobre las trabajadoras; las seis cambian el sistema. La meta es bajar del veintidós coma cuatro a menos del ocho por ciento en tres meses, y solo la daremos por buena si se sostiene cuatro semanas seguidas. Gracias.</aside>
</section>
`;

const NUEVAS = { cover: portada, problema, medimos, conclusiones };

// Orden del mazo. Quitar nombres de esta lista para recortarlo más.
const MAZO = [
  'cover',              // nueva
  'problema',           // nueva: funde el contexto del hotel con el dato central
  'flujo',
  'medimos',            // nueva: metodología + hoja de verificación
  'pareto',
  'ishikawa',
  'control',
  'capacidad',
  'dispersion',
  'amfe',
  'raiz',
  'propuesta',
  'impacto-economico',
  'impacto-social',
  'impacto-ambiental',
  'sostenibilidad',
  'conclusiones',       // nueva: incorpora las metas
];

const cabeza = idx.slice(0, idx.indexOf('<div class="reveal">'));
const cola = idx.slice(idx.lastIndexOf('</div></div>'));
const mazo = MAZO.map(id => NUEVAS[id] || seccion(id)).join('');

const salida = cabeza.replace(
  '<title>Calidad en la preparación de habitaciones · Hotel Río Blanco</title>',
  '<title>Exposición · Calidad en la preparación de habitaciones · Hotel Río Blanco</title>',
) + '<div class="reveal"><div class="slides">\n' + mazo + cola;

fs.writeFileSync(path.join(REPO, 'exposicion.html'), salida);
const n = (salida.match(/<section id=/g) || []).length;
const notas = (salida.match(/aside class="notes"/g) || []).length;
console.log(`exposicion.html: ${n} diapositivas, ${notas} con notas`);
console.log(MAZO.map((s, i) => `${String(i + 1).padStart(2)}. ${s}${NUEVAS[s] ? '  (nueva)' : ''}`).join('\n'));
