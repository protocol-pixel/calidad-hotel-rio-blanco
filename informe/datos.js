// Todas las cifras del informe se calculan aqui, desde dashboard.html, para que
// ninguna se transcriba a mano y no puedan divergir de la presentacion.
const fs = require('fs');
const REPO = require('path').join(__dirname, '..');
const D = JSON.parse(fs.readFileSync(REPO + '/dashboard.html', 'utf8').match(/window\.DATA=(\{.*?\});/s)[1]);

const dias = D.dias.length;
const prep = D.dias.reduce((s, d) => s + d.preparadas, 0);
const noConformes = D.dias.reduce((s, d) => s + d.no_conformes, 0);
const nc = D.dias.reduce((s, d) => s + d.no_conformidades, 0);
const p = noConformes / prep;

// --- Pareto ---
const CAT = {
  A: 'Faltante de artículos de aseo', B: 'Limpieza deficiente del baño',
  C: 'Habitación no lista al check-in', D: 'Ropa de cama con defectos',
  E: 'Desperfecto no reportado', F: 'Error de asignación en recepción',
  G: 'Reclamo no registrado',
};
const porCat = {};
D.fallas.forEach(f => porCat[f.codigo] = (porCat[f.codigo] || 0) + f.cantidad);
const pareto = Object.entries(porCat).sort((a, b) => b[1] - a[1]).map(([c, n]) => ({ codigo: c, nombre: CAT[c], n }));
let acum = 0;
pareto.forEach(r => { r.acum = (acum += r.n) / nc; });
const cum = pareto.map(r => r.acum);
let K = 0; cum.forEach((v, i) => { if (Math.abs(v - 0.8) < Math.abs(cum[K] - 0.8)) K = i; });
const vitales = pareto.slice(0, K + 1);

// --- Capacidad del proceso (tiempos) ---
const t = D.tiempos.map(x => x.minutos);
const media = t.reduce((a, b) => a + b, 0) / t.length;
const sigma = Math.sqrt(t.reduce((s, v) => s + (v - media) ** 2, 0) / (t.length - 1));
const LEI = 25, LES = 45;
const Cp = (LES - LEI) / (6 * sigma);
const Cpk = Math.min(LES - media, media - LEI) / (3 * sigma);
const fuera = t.filter(v => v < LEI || v > LES).length;

// --- Grafica p ---
const pbar = p;
const control = D.dias.map(d => {
  const n = d.preparadas, pi = d.no_conformes / n;
  const lcs = pbar + 3 * Math.sqrt(pbar * (1 - pbar) / n);
  return { ...d, pi, lcs, lci: Math.max(0, pbar - 3 * Math.sqrt(pbar * (1 - pbar) / n)), fuera: pi > lcs };
});
const s12 = control.find(d => d.fecha === '2026-09-12');
const sinS12 = D.dias.filter(d => d.fecha !== '2026-09-12');
const pbarSin = sinS12.reduce((s, d) => s + d.no_conformes, 0) / sinS12.reduce((s, d) => s + d.preparadas, 0);

// --- Correlacion carga / errores ---
function corr(arr) {
  const n = arr.length, mx = arr.reduce((s, a) => s + a[0], 0) / n, my = arr.reduce((s, a) => s + a[1], 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  arr.forEach(a => { sxy += (a[0] - mx) * (a[1] - my); sxx += (a[0] - mx) ** 2; syy += (a[1] - my) ** 2; });
  return { r: sxy / Math.sqrt(sxx * syy), m: sxy / sxx, b: my - (sxy / sxx) * mx };
}
const pares = D.dias.map(d => [d.preparadas, d.no_conformidades]);
const reg = corr(pares);
const regSin = corr(pares.filter(a => !(a[0] === 17 && a[1] === 15)));

// --- Capacidad de la ventana ---
const PERSONAS = 3, VENTANA = 120, CAPWIN = PERSONAS * VENTANA;
const techo = CAPWIN / media;
const sobrecargados = D.dias.filter(d => d.preparadas * media > CAPWIN).length;
const dotacion = [];
for (let n = 8; n <= 17; n++) {
  const q = Math.ceil(n * media / VENTANA);
  const u = dotacion[dotacion.length - 1];
  if (u && u.q === q) u.hasta = n; else dotacion.push({ desde: n, hasta: n, q });
}

// --- Costo de no calidad ---
const C = {
  tarifa: 120, sueldoMes: 1200, cargas: 1.45, horasMes: 208,
  minRetrabajo: 15, pctCompensa: 0.15, pctDescuento: 0.20, minInspeccion: 5,
  meta: 0.08, controles: 410, apoyoMes: 600,
};
const habAno = (prep / dias) * 365, factor = habAno / prep;
const costoMin = (C.sueldoMes * C.cargas) / C.horasMes / 60;
const reproceso = nc * C.minRetrabajo * costoMin * factor;
const compensa = noConformes * C.pctCompensa * C.tarifa * C.pctDescuento * factor;
const fallaExterna = reproceso + compensa;
const evaluacion = habAno * C.minInspeccion * costoMin;
const apoyo = C.apoyoMes * 12;
const invControles = C.controles + evaluacion;
const invTotal = invControles + apoyo;
const residual = fallaExterna * (C.meta / p);
const evitado = fallaExterna - residual;
const paybackControles = invControles / (evitado / 12);
const brecha = Math.max(0, invTotal - evitado);
const nochesEq = brecha / C.tarifa;

// --- Reprocesos ambientales ---
const k = 365 / dias;
const relimpiezas = Math.round(porCat.B * k);
const relavados = Math.round(porCat.D * k);
const reprocesosAmb = relimpiezas + relavados;
const horasMerma = Math.round(nc * k * C.minRetrabajo / 60);

// --- AMFE (juicio del equipo, no derivado de los datos) ---
const amfe = [
  ['Habitación no lista al check-in', 7, 6, 6, 'Inmediata'],
  ['Faltan artículos de aseo', 5, 8, 6, 'Inmediata'],
  ['Limpieza deficiente del baño', 8, 6, 4, 'Inmediata'],
  ['Ropa de cama con defectos', 6, 4, 5, 'Corto plazo'],
  ['Desperfecto no reportado', 6, 3, 6, 'Corto plazo'],
  ['Reclamo no registrado', 4, 1, 9, 'Monitorear'],
  ['Error de asignación en recepción', 5, 2, 3, 'Monitorear'],
].map(a => ({ modo: a[0], G: a[1], O: a[2], Dt: a[3], NPR: a[1] * a[2] * a[3], prioridad: a[4] }))
  .sort((a, b) => b.NPR - a.NPR);

const n1 = x => x.toFixed(1).replace('.', ',');
const n2 = x => x.toFixed(2).replace('.', ',');
const n3 = x => x.toFixed(3).replace('.', ',');
const pct = x => n1(x * 100) + '%';
const miles = x => Math.round(x).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const soles = x => 'S/ ' + miles(x);

module.exports = {
  D, dias, prep, noConformes, nc, p, pareto, vitales, K, CAT, porCat,
  media, sigma, Cp, Cpk, fuera, LEI, LES,
  control, pbar, s12, pbarSin, reg, regSin,
  PERSONAS, VENTANA, CAPWIN, techo, sobrecargados, dotacion,
  C, habAno, costoMin, reproceso, compensa, fallaExterna, evaluacion, apoyo,
  invControles, invTotal, residual, evitado, paybackControles, brecha, nochesEq,
  relimpiezas, relavados, reprocesosAmb, horasMerma,
  amfe, n1, n2, n3, pct, miles, soles,
};

if (require.main === module) {
  console.log(`habitaciones ${prep} · no conformes ${noConformes} (${pct(p)}) · no conformidades ${nc}`);
  console.log(`vitales: ${vitales.map(v => v.codigo).join('+')} = ${pct(vitales[vitales.length - 1].acum)}`);
  console.log(`media ${n1(media)} min · sigma ${n2(sigma)} · Cp ${n2(Cp)} · Cpk ${n2(Cpk)} · fuera ${fuera}`);
  console.log(`pbar ${n3(pbar)} · sab12 p=${n3(s12.pi)} LCS=${n3(s12.lcs)} · sin sab12 pbar=${pct(pbarSin)}`);
  console.log(`r ${n3(reg.r)} · sin sab12 r=${n3(regSin.r)}`);
  console.log(`ventana: techo ${n1(techo)} hab · ${sobrecargados} dias sobrecargados`);
  console.log(`dotacion: ${dotacion.map(d => `${d.desde}-${d.hasta}→${d.q}`).join(' ')}`);
  console.log(`falla externa ${soles(fallaExterna)} · controles ${soles(invControles)} · payback ${n1(paybackControles)} m`);
  console.log(`evitado ${soles(evitado)} · brecha ${soles(brecha)} = ${Math.round(nochesEq)} noches`);
  console.log(`ambiental: ${relimpiezas} re-limpiezas + ${relavados} re-lavados = ${reprocesosAmb} · ${horasMerma} h`);
}
