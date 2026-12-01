// Genera las figuras del informe a partir de los mismos graficos del repo.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { render } = require('./svg-shim.js');

const REPO = require('path').join(__dirname, '..');
const OUT = path.join(__dirname, 'figuras');
fs.mkdirSync(OUT, { recursive: true });

const figuras = [
  // La leyenda (cy 458 / y 466) explica los circulos que se mueven en la
  // animacion; en una figura estatica no hay circulos y solo confunde.
  ['fig1-flujograma', 'anim/flujo.html', {
    extra: 'setMode(1);', alto: 430,
    filtrar: n => n.attrs.cy === '458' || n.attrs.y === '466',
  }],
  ['fig2-pareto', 'anim/pareto.html', {}],
  // En el Ishikawa el tamano del texto y el rojo de la rama dominante venian
  // del CSS, no de atributos: sin esto los textos salen a 16 px y en negro.
  ['fig3-ishikawa', 'anim/ishikawa.html', {
    raizAttrs: { 'font-size': 24, fill: '#1F2622' },
    clases: {
      cat: { 'font-weight': 700, 'font-size': 26 },
      m: { 'font-weight': 700, fill: '#B9482F' },
    },
  }],
  ['fig4-histograma', 'anim/capacidad.html', { fondo: '#EAE1D2' }],
  ['fig5-dispersion', 'anim/dispersion.html', {}],
  ['fig6-control', 'anim/control.html', {}],
];

(async () => {
  for (const [nombre, rel, opts] of figuras) {
    try {
      const svg = render(path.join(REPO, rel), opts);
      fs.writeFileSync(path.join(OUT, nombre + '.svg'), svg);
      const info = await sharp(Buffer.from(svg), { density: 200 })
        .resize({ width: 2400, fit: 'inside', withoutEnlargement: false })
        .png().toFile(path.join(OUT, nombre + '.png'));
      console.log(nombre.padEnd(18), 'OK', info.width + 'x' + info.height,
        '(' + Math.round(svg.length / 1024) + ' KB de SVG)');
    } catch (e) {
      console.log(nombre.padEnd(18), 'FALLA:', e.message.split('\n')[0]);
    }
  }

  // La septima figura no vive en anim/ sino incrustada como SVG dentro de la
  // diapositiva de impacto social de index.html, asi que se extrae de alli.
  try {
    const html = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');
    const m = html.match(/<svg viewBox="0 0 1664 300"[\s\S]*?<\/svg>/);
    if (!m) throw new Error('no se encontró el SVG de carga vs capacidad en index.html');
    const svg = m[0]
      .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
      .replace(/style="font-family:[^"]*"/, 'font-family="Arial, Helvetica, sans-serif"')
      .replace('>', '><rect width="1664" height="300" fill="#F4EEE3"/>');
    fs.writeFileSync(path.join(OUT, 'fig7-capacidad.svg'), svg);
    const info = await sharp(Buffer.from(svg), { density: 200 })
      .resize({ width: 2400 }).png().toFile(path.join(OUT, 'fig7-capacidad.png'));
    console.log('fig7-capacidad'.padEnd(18), 'OK', info.width + 'x' + info.height);
  } catch (e) {
    console.log('fig7-capacidad'.padEnd(18), 'FALLA:', e.message.split('\n')[0]);
  }
})();
