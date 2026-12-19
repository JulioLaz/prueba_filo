/*
 * tools/pruebas/ver_vitrina.mjs — Vitrina de logros debajo del título del inicio (js/vitrina.js),
 * con Firebase simulado, progreso de prueba e historial de la sorpresa sembrado.
 *
 * Comprueba:
 *  - lugar (debajo del subtítulo), cinco grupos en orden (coronas, trofeos, relojes, medallas,
 *    estrellas) y cantidades iguales al progreso calculado por la página, a las cazas con puntería
 *    de oro (mejorPunteria ≥ 90 en el documento de la caza) y a las sorpresas acertadas;
 *  - relojes de arena: uno cada 30 min de estudio, con el tope de 45 min por intento de cada
 *    actividad (sin tope serían 8; con tope, 6 = uno grande y uno chico) y el detalle «3 h 11 min»;
 *  - niveles: 5 trofeos o 10 estrellas forman uno grande; con más de 3 grandes, uno solo con «×N»;
 *  - tamaños: corona > trofeo > estrella; grupo vacío en gris;
 *  - detalle al tocarla (y se cierra al volver a tocar);
 *  - la primera vez en el dispositivo sin animación; después, lo nuevo «se pega» (también al subir
 *    de nivel); al acertar la sorpresa y cerrarla se pega una estrella;
 *  - sin sesión y en la vista del docente no aparece; compu y celular sin desborde ni errores JS.
 *
 * Uso: node tools/pruebas/ver_vitrina.mjs
 * Versión: v1.2.0 (2026-12-19) — relojes de arena por el tiempo de estudio
 * v1.1.0 (2026-12-18) — medallas de puntería de la caza de conceptos
 * v1.0.0 (2026-12-17)
 */
import fs from 'fs';
import path from 'path';
import { abrirNavegador, servirRepo, controles, BASE, SALIDA, REPO, STUB_FIREBASE, STUB_FIRESTORE, STUB_FUNCTIONS, STUB_AUTH } from './comun.mjs';

const GET_DOCS = `export async function getDocs(q){
     const lista = (window.__progreso || []).filter((d) => (q?.f || []).every((w) => d[w.c] === w.v));
     const docs = lista.map((d) => ({ id: d.uid + '_' + d.moduleId + '_' + d.lessonId, data: () => d }));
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
PROGRESO.find((d) => d.moduleId === 'etica_aristoteles' && d.lessonId === 'caza').mejorPunteria = 95;
PROGRESO.find((d) => d.moduleId === 'sartre' && d.lessonId === 'caza').mejorPunteria = 80;
// Tiempo: material de Ética 2 h en 1 intento (tope 45 min) y cuestionario 2 h 10 min en 3 intentos (sin tope);
// el resto 2 min cada uno (8 × 120 s): 2700 + 7800 + 960 = 11460 s = 191 min = 6 relojes (sin tope serían 8)
Object.assign(PROGRESO.find((d) => d.moduleId === 'etica_aristoteles' && d.lessonId === 'material'), { timeSpentSeconds: 7200, attempts: 1 });
Object.assign(PROGRESO.find((d) => d.moduleId === 'etica_aristoteles' && d.lessonId === 'quiz'), { timeSpentSeconds: 7800, attempts: 3 });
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

async function abrir(b, { progreso = PROGRESO, viewport = { width: 1280, height: 900 }, firebase = FIREBASE, local = null } = {}) {
  const ctx = await b.newContext({ viewport });
  const page = await ctx.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  await page.addInitScript(([p, l]) => {
    window.__progreso = p;
    try { if (l && !localStorage.getItem('__sembrado')) { Object.entries(l).forEach(([k, v]) => localStorage.setItem(k, JSON.stringify(v))); localStorage.setItem('__sembrado', '1'); } } catch {}
  }, [progreso, local]);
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
  const est = window.__progresoListo?.estado;
  const temas = est ? [...est.porTema.values()] : [];
  return { orden: [...v.querySelectorAll('[data-grupo]')].map((g) => g.dataset.grupo).join(','),
    antes: v.parentElement.previousElementSibling?.className, coronas: grupo('coronas'), trofeos: grupo('trofeos'), relojes: grupo('relojes'), medallas: grupo('medallas'), estrellas: grupo('estrellas'),
    esperado: { coronas: temas.filter((t) => t.aprobado).length, trofeos: temas.reduce((s, t) => s + t.aprobadas, 0) },
    ancho: document.documentElement.scrollWidth, vista: innerWidth, dentro: v.getBoundingClientRect().right <= innerWidth + 1 };
});

async function main_ver_vitrina() {
  const { check, fin } = controles();
  const b = await abrirNavegador();

  // ---------- Primera vez en el dispositivo: cantidades, niveles, sin animación ----------
  for (const [nombre, viewport] of [['compu', { width: 1280, height: 900 }], ['celu', { width: 390, height: 844 }]]) {
    const { page, errores, ctx } = await abrir(b, { viewport, local: { [HIST]: aciertos(23) } });
    const v = await vitrina(page);
    check(`${nombre}: vitrina debajo del subtítulo con coronas, trofeos, relojes, medallas y estrellas`, v && v.antes === 'subtitle' && v.orden === 'coronas,trofeos,relojes,medallas,estrellas', JSON.stringify(v));
    check(`${nombre}: 191 min de estudio con tope = 6 relojes (uno grande y uno chico)`, v && v.relojes.grandes === 1 && v.relojes.chicos === 1, JSON.stringify(v?.relojes));
    check(`${nombre}: relojes entre la estrella y la corona en tamaño`, v && v.relojes.alto > v.estrellas.alto && v.relojes.alto < v.coronas.alto && v.relojes.altoGrande > v.relojes.alto, JSON.stringify(v?.relojes));
    check(`${nombre}: una medalla por caza con puntería de oro (95% sí, 80% no)`, v && v.medallas.chicos === 1 && v.medallas.grandes === 0, JSON.stringify(v?.medallas));
    check(`${nombre}: una corona por tema aprobado`, v && v.esperado.coronas === 1 && v.coronas.chicos === 1 && v.coronas.grandes === 0, JSON.stringify(v?.coronas));
    check(`${nombre}: trofeos = actividades aprobadas, cada 5 uno grande`, v && v.esperado.trofeos >= 9
      && v.trofeos.grandes === Math.floor(v.esperado.trofeos / 5) && v.trofeos.chicos === v.esperado.trofeos % 5, JSON.stringify([v?.esperado, v?.trofeos]));
    check(`${nombre}: 23 sorpresas acertadas = 2 estrellas grandes y 3 chicas`, v && v.estrellas.grandes === 2 && v.estrellas.chicos === 3, JSON.stringify(v?.estrellas));
    check(`${nombre}: tamaños corona > trofeo ≈ medalla > estrella y los grandes más grandes`, v && v.coronas.alto > v.trofeos.alto && v.trofeos.alto > v.estrellas.alto
      && v.medallas.alto > v.estrellas.alto && v.medallas.alto < v.coronas.alto
      && v.trofeos.altoGrande > v.trofeos.alto && v.estrellas.altoGrande > v.estrellas.alto, JSON.stringify([v?.coronas.alto, v?.trofeos.alto, v?.estrellas.alto, v?.trofeos.altoGrande, v?.estrellas.altoGrande]));
    check(`${nombre}: la primera vez en el dispositivo, sin animación`, v && v.coronas.nuevos + v.trofeos.nuevos + v.relojes.nuevos + v.medallas.nuevos + v.estrellas.nuevos === 0);
    check(`${nombre}: sin desborde horizontal`, v && v.ancho <= v.vista && v.dentro, JSON.stringify(v && [v.ancho, v.vista, v.dentro]));
    await page.screenshot({ path: path.join(SALIDA, `vitrina_${nombre}.png`), clip: { x: 0, y: 0, width: viewport.width, height: Math.min(420, viewport.height) } });
    if (nombre === 'compu') {
      await page.click('#vitrina');
      await page.waitForTimeout(200);
      const det = await page.evaluate(() => ({ visible: !document.getElementById('vitrina-detalle').hidden, texto: document.getElementById('vitrina-detalle').textContent.replace(/\s+/g, ' '),
        aria: document.getElementById('vitrina').getAttribute('aria-expanded') }));
      check('al tocarla muestra el detalle', det.visible && det.aria === 'true' && /Coronas: 1 de \d+ temas aprobados/.test(det.texto)
        && /Trofeos: \d+ de \d+ actividades aprobadas/.test(det.texto) && /Relojes de arena: 3 h 11 min invertidos en estudiar \(uno cada 30 minutos/.test(det.texto) && /Medallas: 1 de \d+ cazas de conceptos con puntería de oro/.test(det.texto) && /Estrellas: 23 preguntas sorpresa acertadas/.test(det.texto) && /se juntan en uno grande/.test(det.texto), JSON.stringify(det));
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
    const { page, errores, ctx } = await abrir(b, { local: { [HIST]: aciertos(23), [VIT]: { coronas: 0, trofeos: 5, estrellas: 19 } } });
    const v = await vitrina(page);
    check('corona nueva: se pega con animación', v && v.coronas.nuevos === 1, JSON.stringify(v?.coronas));
    check('estrellas de 19 a 23: la grande nueva y las chicas se pegan', v && v.estrellas.nuevosGrandes === 1 && v.estrellas.nuevos === 4, JSON.stringify(v?.estrellas));
    check('trofeos nuevos se pegan', v && v.trofeos.nuevos >= 1, JSON.stringify(v?.trofeos));
    check('relojes nuevos se pegan (el grande y el chico)', v && v.relojes.nuevos === 2 && v.relojes.nuevosGrandes === 1, JSON.stringify(v?.relojes));
    check('medalla nueva se pega', v && v.medallas.nuevos === 1, JSON.stringify(v?.medallas));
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

  // ---------- Vacía: íconos en gris ----------
  {
    const { page, errores, ctx } = await abrir(b, { progreso: [doc('sartre', 'material', 30)] });
    const v = await vitrina(page);
    check('sin logros: los cinco grupos en gris', v && v.coronas.vacio && v.trofeos.vacio && v.relojes.vacio && v.medallas.vacio && v.estrellas.vacio
      && v.coronas.chicos + v.trofeos.chicos + v.relojes.chicos + v.medallas.chicos + v.estrellas.chicos === 0, JSON.stringify(v));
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
