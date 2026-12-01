// Ejecuta los generadores de anim/*.html en Node con un DOM minimo y serializa
// el SVG resultante. Asi las figuras del informe salen del MISMO codigo que
// dibuja los graficos de la presentacion, sin pasar por el navegador.
//
// Las animaciones son CSS, que aqui no existe, de modo que cada elemento queda
// en su estado final: justo lo que queremos para una figura estatica.
const fs = require('fs');
const vm = require('vm');

function nodo(tag) {
  const n = {
    tag, attrs: {}, children: [], _text: '', raw: undefined,
    setAttribute(k, v) { this.attrs[k] = String(v); },
    getAttribute(k) { return this.attrs[k]; },
    removeAttribute(k) { delete this.attrs[k]; },
    appendChild(c) { this.children.push(c); return c; },
    remove() { },
    querySelectorAll() { return []; },
    querySelector() { return null; },
    addEventListener() { },
    style: {},
    get textContent() { return this._text; },
    set textContent(v) { this._text = String(v); },
    get innerHTML() { return this.raw || ''; },
    set innerHTML(v) { this.raw = v; },
  };
  return n;
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Las clases apuntan a CSS que aqui no existe, pero algunas no son solo
// animacion: en el Ishikawa .cat y .m llevan el peso y el color que distinguen
// la rama dominante. Se traducen a atributos para no perder ese significado.
let CLASES = {};

function serializa(n) {
  const extras = {};
  for (const c of (n.attrs.class || '').split(/\s+/)) Object.assign(extras, CLASES[c] || {});
  const todos = { ...n.attrs, ...extras };
  const at = Object.entries(todos)
    // El atributo style solo lleva retardos de animacion.
    .filter(([k, v]) => !(k === 'style' && /animation/.test(v)) && k !== 'class')
    .map(([k, v]) => `${k}="${esc(v)}"`).join(' ');
  const abre = `<${n.tag}${at ? ' ' + at : ''}`;
  const dentro = (n.raw || '') + esc(n._text) + n.children.map(serializa).join('');
  return dentro ? `${abre}>${dentro}</${n.tag}>` : `${abre}/>`;
}

function render(htmlPath, { fondo = '#F4EEE3', extra = '', clases = {}, raizAttrs = {}, filtrar = null, alto = null } = {}) {
  CLASES = clases;
  const html = fs.readFileSync(htmlPath, 'utf8');
  const svgTag = html.match(/<svg\b([^>]*)>/)[1];
  const attr = n => (svgTag.match(new RegExp(n + '="([^"]*)"')) || [])[1];
  const W = +attr('width'), H = +attr('height');

  const raiz = nodo('svg');
  const extras = {};
  for (const id of ['mode', 'cnt', 'msg', 'v', 'k1', 'k2', 'k3', 'k4', 'k5']) extras[id] = nodo('div');

  const documento = {
    getElementById: id => (id === 's' ? raiz : extras[id] || nodo('div')),
    createElementNS: (ns, t) => nodo(t),
    createElement: t => nodo(t),
    querySelectorAll: () => [],
    addEventListener() { },
  };

  const guion = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');
  const caja = {
    document: documento, console,
    requestAnimationFrame() { }, setInterval() { }, setTimeout() { },
    performance: { now: () => 0 },
    window: { addEventListener() { } },
  };
  vm.createContext(caja);
  vm.runInContext(guion + '\n' + extra, caja, { timeout: 5000 });

  const hijos = filtrar ? raiz.children.filter(c => !filtrar(c)) : raiz.children;
  const cuerpo = hijos.map(serializa).join('');
  const Hf = alto || H;
  const vb = attr('viewBox').split(/\s+/);
  const extraRaiz = Object.entries(raizAttrs).map(([k, v]) => ` ${k}="${v}"`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hf}" `
    + `viewBox="${vb[0]} ${vb[1]} ${vb[2]} ${Hf}" font-family="Arial, Helvetica, sans-serif"${extraRaiz}>`
    + `<rect width="${W}" height="${Hf}" fill="${fondo}"/>${cuerpo}</svg>`;
}

module.exports = { render };
