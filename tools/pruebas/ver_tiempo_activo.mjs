/*
 * tools/pruebas/ver_tiempo_activo.mjs — Tiempo ACTIVO de estudio (js/tiempo-activo.js) y su uso en
 * saveProgress (firebase.js real, con el SDK de Firebase simulado y el reloj del navegador falso).
 *
 * Comprueba:
 *  - reloj puro: cuenta con acciones seguidas; tras 90 s sin acciones se detiene; con la pestaña
 *    oculta no cuenta; con el foco en un iframe sigue hasta 15 min; al salir del iframe vuelve a 90 s;
 *  - en la página: 10 min moviendo el mouse = 600 s; la actividad dice 1 h pero se guardan 600 s;
 *    20 min más sin tocar nada suman solo 90 s; si la actividad dice menos que lo activo, se guarda
 *    lo que dice la actividad; con el foco en un iframe (video) cuenta hasta 15 min; con un audio
 *    sonando sigue contando; con la pestaña oculta no cuenta.
 *
 * Uso: node tools/pruebas/ver_tiempo_activo.mjs
 * Versión: v1.1.0 (2026-12-20) — el SDK simulado tiene runTransaction y deleteField (firebase.js v2.0.0)
 * v1.0.0 (2026-12-19)
 */
import { abrirNavegador, servirRepo, controles, BASE, REPO } from './comun.mjs';
import { pathToFileURL } from 'url';
import path from 'path';

const { crearReloj, INACTIVO_MS, ENFOCADO_MS } = await import(pathToFileURL(path.join(REPO, 'js/tiempo-activo.js')).href);
const MIN = 60000;

// SDK de Firebase simulado: setDoc/updateDoc anotan en window.__escrituras
const SDK = `
const anotar = (tipo, ref, datos) => (window.__escrituras ||= []).push({ tipo, ruta: ref.ruta, datos: JSON.parse(JSON.stringify(datos)) });
export function initializeApp(){ return {}; }
export function getAuth(){ return { currentUser: { uid: 'alu1', email: 'alu1@prueba' } }; }
export function onAuthStateChanged(){ return () => {}; }
export async function signInWithEmailAndPassword(){} export async function createUserWithEmailAndPassword(){}
export async function signOut(){} export async function updateProfile(){} export async function sendPasswordResetEmail(){}
export function getFirestore(){ return {}; }
export function doc(db, ...p){ return { ruta: p.join('/') }; }
export async function setDoc(ref, datos){ anotar('set', ref, datos); }
export async function updateDoc(ref, datos){ anotar('update', ref, datos); }
export async function getDoc(){ return { exists: () => false, data: () => ({}) }; }
export function serverTimestamp(){ return 'ts'; }
export function deleteField(){ return '__borrar'; }
export async function runTransaction(db, fn){ return fn({ get: getDoc, set: (ref, d) => anotar('set', ref, d), update: (ref, d) => anotar('update', ref, d) }); }
export function collection(){ return {}; } export function query(){ return {}; } export function where(){ return {}; }
export function orderBy(){ return {}; } export function limit(){ return {}; }
export async function getDocs(){ return { docs: [], forEach(){} }; }
export function initializeAppCheck(){} export class ReCaptchaEnterpriseProvider {}
export function getFunctions(){ return {}; } export function httpsCallable(){ return async () => ({ data: {} }); }`;

const PAGINA = `<!doctype html><meta charset="utf-8"><body>
<button id="b">tocar</button><iframe id="video" srcdoc="<button>play</button>" width="200" height="100"></iframe>
<script type="module">import { saveProgress } from '/prueba_filo/firebase.js'; window.__guardar = saveProgress; window.__listo = true;</script>`;

async function abrir(b) {
  const ctx = await b.newContext();
  const page = await ctx.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  await page.clock.install({ time: new Date('2026-12-19T10:00:00') });
  await servirRepo(page, { firebaseJs: null, gstatic: () => SDK });
  await page.route(`${BASE}/__reloj.html`, (r) => r.fulfill({ contentType: 'text/html', body: PAGINA }));
  await page.goto(`${BASE}/__reloj.html`);
  await page.waitForFunction(() => window.__listo);
  return { page, ctx, errores };
}
const activos = (page) => page.evaluate(() => window.__relojActivo.segundos());
// Mueve el mouse cada 30 s durante `min` minutos
async function trabajar(page, min) {
  for (let i = 0; i < min * 2; i++) { await page.mouse.move(10 + (i % 50), 10 + (i % 7)); await page.clock.runFor(30000); }
}
async function guardar(page, seconds) {
  await page.evaluate((s) => window.__guardar({ moduleId: 'etica_aristoteles', lessonId: 'quiz', score: 50, seconds: s }), seconds);
  return page.evaluate(() => window.__escrituras.filter((e) => e.ruta.startsWith('progreso_temas/')).at(-1)?.datos.timeSpentSeconds);
}
const cerca = (a, b, tol = 6) => Math.abs(a - b) <= tol;

async function main_ver_tiempo_activo() {
  const { check, fin } = controles();

  // ---------- Reloj puro ----------
  {
    const r = crearReloj({ ahora: 0 });
    for (let t = 0; t <= 10 * MIN; t += 30000) r.accion(t);
    check('puro: 10 min con acciones = 600 s', r.segundos(10 * MIN) === 600, r.segundos(10 * MIN));
    check('puro: 20 min más sin acciones suman solo 90 s', r.segundos(30 * MIN) === 600 + INACTIVO_MS / 1000, r.segundos(30 * MIN));
    r.accion(30 * MIN); r.visibilidad(31 * MIN, false);
    check('puro: con la pestaña oculta no cuenta', r.segundos(40 * MIN) === 750, r.segundos(40 * MIN));
    r.visibilidad(40 * MIN, true);
    check('puro: al volver a la pestaña cuenta de nuevo (hasta 90 s)', r.segundos(45 * MIN) === 840, r.segundos(45 * MIN));
    const f = crearReloj({ ahora: 0 });
    f.accion(0); f.enfocado(1000, true);
    check('puro: con el foco en un iframe sigue 10 min', f.segundos(10 * MIN) === 600, f.segundos(10 * MIN));
    check('puro: en el iframe se detiene a los 15 min', f.segundos(30 * MIN) === ENFOCADO_MS / 1000, f.segundos(30 * MIN));
    const g = crearReloj({ ahora: 0 });
    g.accion(0); g.enfocado(0, true); g.enfocado(3 * MIN, false);
    check('puro: al salir del iframe vuelve el límite de 90 s', g.segundos(20 * MIN) === 180, g.segundos(20 * MIN));
  }

  const b = await abrirNavegador();

  // ---------- Página: trabajo, inactividad y tope de lo que dice la actividad ----------
  {
    const { page, ctx, errores } = await abrir(b);
    await trabajar(page, 10);
    check('página: 10 min moviendo el mouse = ~600 s activos', cerca(await activos(page), 600), await activos(page));
    const g1 = await guardar(page, 3600);
    check('saveProgress: la actividad dice 1 h y se guardan ~600 s', cerca(g1, 600), g1);
    await page.clock.runFor(20 * MIN);
    const g2 = await guardar(page, 4800);
    // La última acción fue a los 9:30 (después corrió 30 s): 570 s + 90 s de gracia = 660 s
    check('saveProgress: 20 min sin tocar nada suman solo 90 s desde la última acción', cerca(g2, 660), g2);
    check('página: sin errores JS', errores.length === 0, errores.join(' | '));
    await ctx.close();
  }
  {
    const { page, ctx } = await abrir(b);
    await trabajar(page, 5);
    const g = await guardar(page, 60);
    check('saveProgress: si la actividad dice menos que lo activo, se guarda lo de la actividad', g === 60, g);
    await ctx.close();
  }

  // ---------- Foco en un iframe (video), audio sonando y pestaña oculta ----------
  {
    const { page, ctx } = await abrir(b);
    await page.mouse.move(5, 5);
    await page.focus('#video');
    await page.clock.runFor(10 * MIN);
    check('iframe con el foco: 10 min sin acciones siguen contando', cerca(await activos(page), 600), await activos(page));
    await page.clock.runFor(20 * MIN);
    check('iframe con el foco: se detiene a los 15 min', cerca(await activos(page), 900), await activos(page));
    await ctx.close();
  }
  {
    const { page, ctx } = await abrir(b);
    await page.evaluate(() => { const a = document.createElement('audio'); Object.defineProperty(a, 'paused', { get: () => false }); document.body.append(a); document.activeElement?.blur(); });
    await page.mouse.move(5, 5);
    await page.clock.runFor(10 * MIN);
    check('audio sonando: 10 min sin acciones siguen contando', cerca(await activos(page), 600), await activos(page));
    await ctx.close();
  }
  {
    const { page, ctx } = await abrir(b);
    await page.mouse.move(5, 5);
    await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); });
    await page.clock.runFor(10 * MIN);
    check('pestaña oculta: no cuenta', (await activos(page)) <= 2, await activos(page));
    await ctx.close();
  }

  await b.close();
  process.exit(fin());
}

main_ver_tiempo_activo();
