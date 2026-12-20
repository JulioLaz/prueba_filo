/*
 * tools/pruebas/ver_vitrina.mjs — Vitrina de logros debajo del título del inicio (js/vitrina.js),
 * con Firebase simulado, progreso de prueba e historial de la sorpresa sembrado.
 *
 * Comprueba:
 *  - lugar (debajo del subtítulo), siete grupos en orden (laureles, coronas, medallas, claquetas,
 *    trofeos, relojes, estrellas) y cantidades iguales al progreso calculado por la página y a las sorpresas
 *    acertadas; los trofeos ya no cuentan los exámenes;
 *  - medallas del examen oral: oro (10), plata (8,5) y bronce (6,5), una por color; con 5 no hay
 *    medalla; una unidad completa da un laurel y sus 7 exámenes con 10, «oro ×7»;
 *  - relojes de arena: uno cada 30 min de estudio, con el tope de 45 min por intento de cada
 *    actividad (sin tope serían 8; con tope, 6 = uno grande y uno chico) y el detalle «3 h 17 min»;
 *  - niveles: 5 trofeos o 10 estrellas forman uno grande; con más de 3 grandes, uno solo con «×N»;
 *  - tamaños: corona > trofeo > estrella; grupo vacío en gris;
 *  - detalle al tocarla (y se cierra al volver a tocar);
 *  - la primera vez en el dispositivo sin animación; después, lo nuevo «se pega» (también al subir
 *    de nivel); al acertar la sorpresa y cerrarla se pega una estrella;
 *  - sin sesión y en la vista del docente no aparece; compu y celular sin desborde ni errores JS.
 *
 * Uso: node tools/pruebas/ver_vitrina.mjs
 *  - claquetas: una por short hecho y otra si llegó a la escuela o a las redes (los «aprobado»
 *    viejos cuentan como hechos; no cuentan los entregados, los para corregir ni los de otros
 *    alumnos); la nueva se pega;
 * Versión: v1.5.0 (2026-12-20) — claquetas: una por short hecho y otra si escala
 * v1.4.0 (2026-12-19) — claquetas por short filosófico aprobado
 * v1.3.0 (2026-12-19) — laureles por unidad y medallas por la nota del examen
 * v1.2.0 (2026-12-19) — relojes de arena por el tiempo de estudio
 * v1.1.0 (2026-12-18) — medallas de puntería de la caza de conceptos
 * v1.0.0 (2026-12-17)
 */
import fs from 'fs';
import path from 'path';
import { abrirNavegador, servirRepo, controles, BASE, SALIDA, REPO, STUB_FIREBASE, STUB_FIRESTORE, STUB_FUNCTIONS, STUB_AUTH } from './comun.mjs';

// shorts → window.__shorts (claquetas); el resto (progreso_temas, users) → window.__progreso
const GET_DOCS = `export async function getDocs(q){
     const fuente = q?.n === 'shorts' ? (window.__shorts || []) : (window.__progreso || []);
     const lista = fuente.filter((d) => (q?.f || []).every((w) => d[w.c] === w.v));
     const docs = lista.map((d) => ({ id: d.uid + '_' + (d.tema || d.moduleId + '_' + d.lessonId), data: () => d }));
     return { docs, size: docs.length, empty: !docs.length, forEach: (fn) => docs.forEach(fn) };
   }`;
const VACIO = 'export async function getDocs(){ return { docs: [], forEach(){} }; }';
const FIREBASE = STUB_FIREBASE.replace(VACIO, GET_DOCS);
const SIN_SESION = FIREBASE.replace("export const auth={currentUser:{uid:'alu1'}};", 'export const auth={currentUser:null};');
const DOCENTE = FIREBASE.replace('isCurrentUserAdmin(){ return false; }', 'isCurrentUserAdmin(){ return true; }');
const FIRESTORE = STUB_FIRESTORE.replace(VACIO, GET_DOCS);
const gstatic = (url) => (url.includes('firestore') ? FIRESTORE : url.includes('functions') ? STUB_FUNCTIONS
  : url.includes('firebase-app') ? 'export function initializeApp(){ return {}; } export function getApp(){ return {}; }' : STUB_AUTH);
const propios = (errores) => errores.filter((e) => !/does not provide an export named/.test(e));

const DIA = 86400000;
const doc = (moduleId, lessonId, score, dias = 1) => ({ uid: 'alu1', moduleId, lessonId, score, bestScore: score,
  timeSpentSeconds: 120, updatedAt: new Date(Date.now() - dias * DIA).toISOString() });
const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const haceDias = (n) => fmt(new Date(Date.now() - n * DIA));

// Ética de Aristóteles aprobada (todas las actividades y el examen) y Sartre a medias
const PROGRESO = [
  ...['material', 'caza', 'video', 'cruci', 'quiz', 'mapa'].map((a) => doc('etica_aristoteles', a, 100)),
  doc('etica_aristoteles', 'examen', 100),
  doc('sartre', 'material', 100, 20), doc('sartre', 'quiz', 90, 20), doc('sartre', 'caza', 30, 20)
];
// Medalla de oro en la caza de Ética (95%); Sartre con 80% no llega
// Exámenes: Ética 10 (oro), Hedonismo 8,5 (plata), Utilitarismo 6,5 (bronce), Kant 5 (sin medalla)
PROGRESO.push(doc('hedonismo', 'examen', 85), doc('utilitarismo', 'examen', 65), doc('etica_kant', 'examen', 50));
// Tiempo: material de Ética 2 h en 1 intento (tope 45 min) y cuestionario 2 h 10 min en 3 intentos (sin tope);
// el resto 2 min cada uno (11 × 120 s): 2700 + 7800 + 1320 = 11820 s = 197 min = 6 relojes (sin tope serían 8)
Object.assign(PROGRESO.find((d) => d.moduleId === 'etica_aristoteles' && d.lessonId === 'material'), { timeSpentSeconds: 7200, attempts: 1 });
Object.assign(PROGRESO.find((d) => d.moduleId === 'etica_aristoteles' && d.lessonId === 'quiz'), { timeSpentSeconds: 7800, attempts: 3 });
// Temas de la Unidad III (js/main.js): todos aprobados con 10 en el examen = un laurel y «oro ×7»
const UNIDAD_III = (() => {
  const src = fs.readFileSync(path.join(REPO, 'js/main.js'), 'utf8');
  const re = /id:\s*["']([^"']+)["'][\s\S]*?difficulty:\s*["']([^"']+)["']/g;
  const ids = [];
  for (let m; (m = re.exec(src));) {
    if (src.lastIndexOf('//', m.index) > src.lastIndexOf('\n', m.index)) continue;
    if (m[2] === 'UNIDAD_III') ids.push(m[1]);
  }
  return ids;
})();
const PROGRESO_UNIDAD = UNIDAD_III.flatMap((t) => ['material', 'caza', 'video', 'cruci', 'quiz', 'mapa', 'examen'].map((a) => doc(t, a, 100)));
const aciertos = (n) => ({ vistas: [], pendientes: [], aConfirmar: [], dominadas: [],
  aciertos: Array.from({ length: n }, (_, i) => ({ tema: 'etica_aristoteles', fecha: haceDias(i + 1) })) });
const HIST = 'filosofia.sorpresa.historial.alu1';
const VIT = 'filosofia.vitrina.alu1';

function preguntas(tema) {
  const ventana = {};
  const callado = { log() {}, info() {}, warn() {}, error() {}, group() {}, groupEnd() {}, table() {} };
  new Function('window', 'console', fs.readFileSync(path.join(REPO, `themes/${tema}/quiz.js`), 'utf8'))(ventana, callado);
  return Object.values(ventana).find((v) => v && Array.isArray(v.questions))?.questions || [];
}

// Shorts: uno hecho que llegó a la escuela (2), uno viejo «aprobado» (1), uno entregado y uno para
// corregir (0) y uno de otro alumno → 3 claquetas
const SHORTS = [{ uid: 'alu1', tema: 'etica_aristoteles', estado: 'hecho', alcance: 'escuela' }, { uid: 'alu1', tema: 'sartre', estado: 'aprobado' },
  { uid: 'alu1', tema: 'hedonismo', estado: 'entregado', alcance: 'curso' }, { uid: 'alu1', tema: 'etica_kant', estado: 'cambios', alcance: 'redes' },
  { uid: 'otro', tema: 'etica_aristoteles', estado: 'hecho', alcance: 'redes' }];

async function abrir(b, { progreso = PROGRESO, shorts = SHORTS, viewport = { width: 1280, height: 900 }, firebase = FIREBASE, local = null } = {}) {
  const ctx = await b.newContext({ viewport });
  const page = await ctx.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  await page.addInitScript(([p, l, s]) => {
    window.__progreso = p;
    window.__shorts = s;
    try { if (l && !localStorage.getItem('__sembrado')) { Object.entries(l).forEach(([k, v]) => localStorage.setItem(k, JSON.stringify(v))); localStorage.setItem('__sembrado', '1'); } } catch {}
  }, [progreso, local, shorts]);
  await servirRepo(page, { firebaseJs: firebase, gstatic });
  await page.goto(`${BASE}/index.html`);
  await page.waitForTimeout(3000);
  return { page, errores, ctx };
}

// Lo que muestra la vitrina, grupo por grupo
const vitrina = (page) => page.evaluate(() => {
  const v = document.getElementById('vitrina');
  if (!v || v.hidden || v.offsetParent === null) return null;
  const grupo = (g) => {
    const e = v.querySelector(`[data-grupo="${g}"]`);
    const ic = [...e.querySelectorAll('.vit-ico')];
    return { grandes: ic.filter((i) => i.classList.contains('vit-grande')).length, chicos: ic.filter((i) => !i.classList.contains('vit-grande') && !i.classList.contains('vit-vacio')).length,
      vacio: ic.some((i) => i.classList.contains('vit-vacio')), nuevos: ic.filter((i) => i.classList.contains('vit-nuevo')).length,
      nuevosGrandes: ic.filter((i) => i.classList.contains('vit-nuevo') && i.classList.contains('vit-grande')).length,
      por: e.querySelector('.vit-por')?.textContent || '',
      alto: ic.find((i) => !i.classList.contains('vit-grande'))?.getBoundingClientRect().height || 0,
      altoGrande: ic.find((i) => i.classList.contains('vit-grande'))?.getBoundingClientRect().height || 0 };
  };
  const medallas = () => {
    const e = v.querySelector('[data-grupo="medallas"]');
    const r = { vacio: !!e.querySelector('.vit-vacio'), alto: e.querySelector('.vit-ico')?.getBoundingClientRect().height || 0 };
    e.querySelectorAll('[data-color]').forEach((c) => { r[c.dataset.color] = { por: c.querySelector('.vit-por')?.textContent || '', nuevo: !!c.querySelector('.vit-nuevo'),
      color: getComputedStyle(c.querySelector('.vit-ico')).color }; });
    return r;
  };
  const est = window.__progresoListo?.estado;
  const temas = est ? [...est.porTema.values()] : [];
  return { orden: [...v.querySelectorAll('[data-grupo]')].map((g) => g.dataset.grupo).join(','),
    antes: v.parentElement.previousElementSibling?.className, laureles: grupo('laureles'), coronas: grupo('coronas'), claquetas: grupo('claquetas'), trofeos: grupo('trofeos'), relojes: grupo('relojes'), medallas: medallas(), estrellas: grupo('estrellas'),
    esperado: { coronas: temas.filter((t) => t.aprobado).length, trofeos: temas.reduce((s, t) => s + t.aprobadas - (t.examenAprobado ? 1 : 0), 0) },
    ancho: document.documentElement.scrollWidth, vista: innerWidth, dentro: v.getBoundingClientRect().right <= innerWidth + 1 };
});

async function main_ver_vitrina() {
  const { check, fin } = controles();
  const b = await abrirNavegador();

  // ---------- Primera vez en el dispositivo: cantidades, niveles, sin animación ----------
  for (const [nombre, viewport] of [['compu', { width: 1280, height: 900 }], ['celu', { width: 390, height: 844 }]]) {
    const { page, errores, ctx } = await abrir(b, { viewport, local: { [HIST]: aciertos(23) } });
    const v = await vitrina(page);
    check(`${nombre}: vitrina debajo del subtítulo con laureles, coronas, medallas, claquetas, trofeos, relojes y estrellas`, v && v.antes === 'subtitle' && v.orden === 'laureles,coronas,medallas,claquetas,trofeos,relojes,estrellas', JSON.stringify(v));
    check(`${nombre}: 2 shorts hechos, uno en la escuela = 3 claquetas (no cuentan el entregado, el para corregir ni el de otro alumno)`, v && v.claquetas.chicos === 3 && v.claquetas.grandes === 0 && !v.claquetas.vacio, JSON.stringify(v?.claquetas));
    check(`${nombre}: claqueta entre la estrella y la corona en tamaño`, v && v.claquetas.alto > v.estrellas.alto && v.claquetas.alto < v.coronas.alto, JSON.stringify(v?.claquetas));
    check(`${nombre}: medallas de examen: una de oro, una de plata y una de bronce (Kant con 5, sin medalla)`, v && v.medallas.oro && v.medallas.plata && v.medallas.bronce
      && !v.medallas.oro.por && !v.medallas.plata.por && !v.medallas.bronce.por && new Set([v.medallas.oro.color, v.medallas.plata.color, v.medallas.bronce.color]).size === 3, JSON.stringify(v?.medallas));
    check(`${nombre}: sin unidad completa, el laurel en gris`, v && v.laureles.vacio && v.laureles.chicos + v.laureles.grandes === 0, JSON.stringify(v?.laureles));
    check(`${nombre}: 197 min de estudio con tope = 6 relojes (uno grande y uno chico)`, v && v.relojes.grandes === 1 && v.relojes.chicos === 1, JSON.stringify(v?.relojes));
    check(`${nombre}: relojes entre la estrella y la corona en tamaño`, v && v.relojes.alto > v.estrellas.alto && v.relojes.alto < v.coronas.alto && v.relojes.altoGrande > v.relojes.alto, JSON.stringify(v?.relojes));
    check(`${nombre}: una corona por tema aprobado`, v && v.esperado.coronas === 1 && v.coronas.chicos === 1 && v.coronas.grandes === 0, JSON.stringify(v?.coronas));
    check(`${nombre}: trofeos = actividades aprobadas, cada 5 uno grande`, v && v.esperado.trofeos >= 8
      && v.trofeos.grandes === Math.floor(v.esperado.trofeos / 5) && v.trofeos.chicos === v.esperado.trofeos % 5, JSON.stringify([v?.esperado, v?.trofeos]));
    check(`${nombre}: 23 sorpresas acertadas = 2 estrellas grandes y 3 chicas`, v && v.estrellas.grandes === 2 && v.estrellas.chicos === 3, JSON.stringify(v?.estrellas));
    check(`${nombre}: tamaños laurel > corona > trofeo ≈ medalla > estrella y los grandes más grandes`, v && v.laureles.alto > v.coronas.alto && v.coronas.alto > v.trofeos.alto && v.trofeos.alto > v.estrellas.alto
      && v.medallas.alto > v.estrellas.alto && v.medallas.alto < v.coronas.alto
      && v.trofeos.altoGrande > v.trofeos.alto && v.estrellas.altoGrande > v.estrellas.alto, JSON.stringify([v?.coronas.alto, v?.trofeos.alto, v?.estrellas.alto, v?.trofeos.altoGrande, v?.estrellas.altoGrande]));
    check(`${nombre}: la primera vez en el dispositivo, sin animación`, v && v.coronas.nuevos + v.claquetas.nuevos + v.trofeos.nuevos + v.relojes.nuevos + v.estrellas.nuevos === 0 && !v.medallas.oro?.nuevo && !v.medallas.plata?.nuevo);
    check(`${nombre}: sin desborde horizontal`, v && v.ancho <= v.vista && v.dentro, JSON.stringify(v && [v.ancho, v.vista, v.dentro]));
    await page.screenshot({ path: path.join(SALIDA, `vitrina_${nombre}.png`), clip: { x: 0, y: 0, width: viewport.width, height: Math.min(420, viewport.height) } });
    if (nombre === 'compu') {
      await page.click('#vitrina');
      await page.waitForTimeout(200);
      const det = await page.evaluate(() => ({ visible: !document.getElementById('vitrina-detalle').hidden, texto: document.getElementById('vitrina-detalle').textContent.replace(/\s+/g, ' '),
        aria: document.getElementById('vitrina').getAttribute('aria-expanded') }));
      check('al tocarla muestra el detalle', det.visible && det.aria === 'true' && /Coronas: 1 de \d+ temas aprobados/.test(det.texto)
        && /Trofeos: \d+ de \d+ actividades aprobadas/.test(det.texto) && /Laureles: 0 de 3 unidades completas/.test(det.texto) && /Medallas: 1 de oro, 1 de plata y 1 de bronce en \d+ exámenes orales/.test(det.texto) && /Claquetas: 3 por 2 shorts filosóficos hechos, 1 de ellos más allá del curso/.test(det.texto)
        && !/con los exámenes/.test(det.texto) && /Relojes de arena: 3 h 17 min invertidos en estudiar \(uno cada 30 minutos/.test(det.texto)  && /Estrellas: 23 preguntas sorpresa acertadas/.test(det.texto) && /se juntan en uno grande/.test(det.texto), JSON.stringify(det));
      await page.screenshot({ path: path.join(SALIDA, 'vitrina_detalle.png'), clip: { x: 0, y: 0, width: 1280, height: 520 } });
      await page.click('#vitrina');
      await page.waitForTimeout(200);
      check('al volver a tocarla se cierra el detalle', await page.evaluate(() => document.getElementById('vitrina-detalle').hidden));
      // Al recargar ya no hay nada nuevo
      await page.reload();
      await page.waitForTimeout(3000);
      const r = await vitrina(page);
      check('al recargar no se repite la animación', r && r.coronas.nuevos + r.trofeos.nuevos + r.estrellas.nuevos === 0, JSON.stringify(r));
    }
    check(`${nombre}: sin errores JS`, propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }

  // ---------- Lo nuevo se pega (también al subir de nivel) ----------
  {
    const { page, errores, ctx } = await abrir(b, { local: { [HIST]: aciertos(23), [VIT]: { coronas: 0, claquetas: 2, trofeos: 5, estrellas: 19, medallasExamen: { plata: 1, bronce: 1 } } } });
    const v = await vitrina(page);
    check('corona nueva: se pega con animación', v && v.coronas.nuevos === 1, JSON.stringify(v?.coronas));
    check('estrellas de 19 a 23: la grande nueva y las chicas se pegan', v && v.estrellas.nuevosGrandes === 1 && v.estrellas.nuevos === 4, JSON.stringify(v?.estrellas));
    check('trofeos nuevos se pegan', v && v.trofeos.nuevos >= 1, JSON.stringify(v?.trofeos));
    check('claqueta nueva (el short llegó a la escuela): se pega', v && v.claquetas.nuevos === 1, JSON.stringify(v?.claquetas));
    check('relojes nuevos se pegan (el grande y el chico)', v && v.relojes.nuevos === 2 && v.relojes.nuevosGrandes === 1, JSON.stringify(v?.relojes));
    check('medalla de oro nueva se pega; plata y bronce ya estaban', v && v.medallas.oro?.nuevo && !v.medallas.plata?.nuevo && !v.medallas.bronce?.nuevo, JSON.stringify(v?.medallas));
    check('nuevos: sin errores JS', propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }

  // ---------- Al acertar la sorpresa y cerrarla, se pega una estrella ----------
  {
    const { page, errores, ctx } = await abrir(b, { local: { [HIST]: aciertos(2), [VIT]: { coronas: 1, trofeos: 99, estrellas: 2 } } });
    await page.click('#sorpresa-dia .sorpresa-btn');
    await page.waitForTimeout(500);
    const dia = await page.evaluate(() => JSON.parse(localStorage.getItem('filosofia.sorpresa.alu1') || 'null'));
    const q = preguntas(dia.tema).find((x) => x.id === dia.id);
    await page.click(`#sorpresa-modal .sorpresa-opcion[data-i="${q.answers.findIndex((a) => a.correct)}"]`);
    await page.waitForTimeout(800);
    await page.click('#sorpresa-modal .sorpresa-cerrar');
    await page.waitForTimeout(400);
    const v = await vitrina(page);
    check('al cerrar la sorpresa acertada se pega la estrella nueva', v && v.estrellas.chicos === 3 && v.estrellas.nuevos === 1, JSON.stringify(v?.estrellas));
    check('sorpresa: sin errores JS', propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }

  // ---------- Muchas estrellas: una grande con «×N» ----------
  {
    const { page, ctx } = await abrir(b, { local: { [HIST]: aciertos(47) } });
    const v = await vitrina(page);
    check('47 estrellas: una grande con «×4» y 7 chicas', v && v.estrellas.grandes === 1 && v.estrellas.por === '×4' && v.estrellas.chicos === 7, JSON.stringify(v?.estrellas));
    await ctx.close();
  }

  // ---------- Unidad III completa: un laurel (se pega) y «oro ×7» ----------
  {
    const { page, errores, ctx } = await abrir(b, { progreso: PROGRESO_UNIDAD, local: { [HIST]: aciertos(0), [VIT]: { laureles: 0, coronas: 0 } } });
    const v = await vitrina(page);
    check(`Unidad III completa (${UNIDAD_III.length} temas): un laurel que se pega`, UNIDAD_III.length === 7 && v && v.laureles.grandes === 1 && v.laureles.nuevos === 1, JSON.stringify(v?.laureles));
    check('Unidad III: siete exámenes con 10 = «oro ×7» y sin plata ni bronce', v && v.medallas.oro?.por === '×7' && !v.medallas.plata && !v.medallas.bronce, JSON.stringify(v?.medallas));
    check('Unidad III: 7 coronas = una grande y dos chicas', v && v.coronas.grandes === 1 && v.coronas.chicos === 2, JSON.stringify(v?.coronas));
    await page.click('#vitrina');
    await page.waitForTimeout(200);
    const det = await page.evaluate(() => document.getElementById('vitrina-detalle').textContent.replace(/\s+/g, ' '));
    check('Unidad III: el detalle nombra la unidad completa', /Laureles: 1 de 3 unidades completas \(Unidad III\)/.test(det) && /Medallas: 7 de oro, 0 de plata y 0 de bronce/.test(det), det);
    await page.screenshot({ path: path.join(SALIDA, 'vitrina_unidad.png'), clip: { x: 0, y: 0, width: 1280, height: 560 } });
    check('Unidad III: sin errores JS', propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }

  // ---------- Vacía: íconos en gris ----------
  {
    const { page, errores, ctx } = await abrir(b, { progreso: [doc('sartre', 'material', 30)], shorts: [] });
    const v = await vitrina(page);
    check('sin logros: los siete grupos en gris', v && v.laureles.vacio && v.coronas.vacio && v.claquetas.vacio && v.trofeos.vacio && v.relojes.vacio && v.medallas.vacio && v.estrellas.vacio
      && v.laureles.chicos + v.laureles.grandes + v.coronas.chicos + v.trofeos.chicos + v.relojes.chicos + v.estrellas.chicos === 0, JSON.stringify(v));
    check('vacía: sin errores JS', propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }

  // ---------- Sin sesión / docente ----------
  {
    const { page, ctx } = await abrir(b, { firebase: SIN_SESION });
    check('sin sesión: sin vitrina', !(await vitrina(page)));
    await ctx.close();
    const { page: p2, errores, ctx: c2 } = await abrir(b, { firebase: DOCENTE });
    check('vista del docente: sin vitrina', !(await vitrina(p2)));
    check('docente: sin errores JS', propios(errores).length === 0, propios(errores).join(' | '));
    await c2.close();
  }

  await b.close();
  process.exitCode = fin();
}

main_ver_vitrina();
