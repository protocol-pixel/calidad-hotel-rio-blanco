// Extrae de un PDF ya renderizado la página real de cada título y la guarda en
// indice.json, que gen-informe.js usa para fijar los números del índice.
//
// Por qué: un índice de campo de Word sale en blanco hasta que alguien pulsa
// F9. Para un documento que se sube a una plataforma, eso es una bomba de
// relojería. Fijar los números elimina el paso manual.
//
// Es una compilación en dos pasadas: se genera el .docx, se renderiza, se leen
// las páginas y se vuelve a generar. Funciona porque el cuerpo empieza en una
// sección nueva, de modo que la longitud del índice no desplaza su paginación.
const fs = require('fs');
const path = require('path');

const PRELIMINARES = 3;   // portada + las dos páginas del índice
const txt = process.argv[2] || path.join(__dirname, 'indice.txt');
const salida = path.join(__dirname, 'indice.json');

const paginas = fs.readFileSync(txt, 'utf8').split('\f');
const re = /^(\d{1,2}\.(?:\d\.)?\s+[A-ZÁÉÍÓÚÑ].*|Anexo [A-D]\.\s+.*)$/;

const vistos = new Set();
const out = [];
paginas.forEach((p, i) => {
  const pag = i + 1 - PRELIMINARES;
  if (pag < 1) return;
  p.split(/\r?\n/).forEach(l => {
    const t = l.trim();
    if (!re.test(t)) return;
    if (/\.{5,}/.test(t)) return;        // líneas del propio índice
    if (vistos.has(t)) return;
    vistos.add(t);
    out.push([t, pag]);
  });
});

fs.writeFileSync(salida, JSON.stringify(out, null, 1));
console.log(`${out.length} títulos → ${path.basename(salida)} (páginas ${out[0][1]} a ${out[out.length - 1][1]})`);
