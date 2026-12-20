/*
 * tools/pruebas/panel_docente.mjs — Paneles del docente: lecturas de Firestore antes/después.
 *
 * Corre en Chromium, contra el emulador (Auth + Firestore con las reglas reales y un email
 * de docente de prueba), dos versiones de los paneles del docente:
 *   - ANTES:   index.html, js/progreso-tarjetas.js y progress.html del commit e083c2a
 *              (releen TODO progreso_temas en cada carga);
 *   - DESPUÉS: los del repo (copia en el navegador + solo lo que cambió: js/progreso-sync.js).
 * Siembra un curso de N_ALUMNOS alumnos × temas de las unidades × 6 actividades y mide, en cada
 * paso (cada página por separado), los documentos de progreso_temas que devuelve Firestore (lo que se cobra: mínimo 1 por
 * consulta) y el tiempo:
 *   1. Inicio por primera vez (tarjetas del docente)       4. Alumnos guardan (6 cambios, 2 nuevos);
 *   2. «Cargar» en la tarjeta «Progreso de alumnos»            recargar el inicio y «Cargar»
 *   3. Recargar el inicio y «Cargar» (sin cambios)          5. Respaldo CSV (lectura completa)
 *                                                           6. progress.html: abrir y cargar, dos veces
 * Y controla que las dos versiones muestren EXACTAMENTE lo mismo (tarjetas, tabla, CSV y
 * progress.html), que lo nuevo aparezca, y que ande sin IndexedDB y con la copia vencida (> 24 h).
 * Deja salida/panel_docente.json y una captura salida/panel_docente.png.
 *
 * Uso (dos terminales, desde tools/pruebas):
 *   npx firebase emulators:start --only firestore,auth --project demo-filo --config ../../firebase_pruebas.json
 *   node panel_docente.mjs            (N_ALUMNOS=30 por defecto; N_ALUMNOS=60 node panel_docente.mjs)
 * Versión: v1.1.0 (2026-12-20) — DESPUÉS el panel del inicio se carga solo (fase 5): el paso «inicio»
 *   espera también esa carga y cuenta sus lecturas; «sin IndexedDB» se mide en la recarga del inicio
 * v1.0.0 (2026-12-20)
 */
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { createRequire } from 'module';
import { build } from 'esbuild';
import { REPO, SALIDA } from './comun.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const FLAGS = ['--no-proxy-server', '--disable-features=LocalNetworkAccessChecks'];
const COMMIT_ANTES = 'e083c2a';
const N_ALUMNOS = Number(process.env.N_ALUMNOS) || 30;
const ACTS = ['material', 'caza', 'mapa', 'cruci', 'quiz', 'video'];

const PROY_AUTH = 'demo-filo';          // el emulador de Auth atiende un solo proyecto
const PROY_FS = 'demo-filo-panel';      // Firestore aparte: datos y reglas propias de esta prueba
const GS = 'https://www.gstatic.com/firebasejs/10.12.5';
const SDK = path.join(SALIDA, 'sdk_firebase');
const FS_BASE = `http://127.0.0.1:8080/v1/projects/${PROY_FS}/databases/(default)/documents`;
const AUTH_URL = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';
const OWNER = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' };
const BASE = 'http://localhost:5000/prueba_filo';
const DOCENTE = `docente_${Date.now().toString(36)}@prueba.test`;

let fallas = 0;
const check = (nombre, ok, detalle = '') => { console.log(ok ? '✅' : '❌', nombre, detalle); if (!ok) fallas++; };

// ── SDK para el navegador (igual que guardado_resiliente.mjs) ──
async function armarSdk() {
  if (fs.existsSync(path.join(SDK, 'firebase-auth.js'))) return;
  const src = path.join(SALIDA, 'sdk_fuentes');
  fs.mkdirSync(src, { recursive: true });
  const mods = ['app', 'auth', 'firestore', 'functions', 'app-check'];
  for (const m of mods) fs.writeFileSync(path.join(src, `firebase-${m}.js`), `export * from 'firebase/${m}';\n`);
  await build({ entryPoints: mods.map((m) => path.join(src, `firebase-${m}.js`)), bundle: true, splitting: true, format: 'esm',
    outdir: SDK, logLevel: 'warning', nodePaths: [path.join(REPO, 'tools/pruebas/node_modules')] });
}

// firebase.js y progress.html apuntan al emulador; el email del docente se cambia por el de prueba
const conDocente = (s) => s.replace(/const ADMIN_EMAIL = "[^"]+"/, `const ADMIN_EMAIL = "${DOCENTE}"`);
function firebaseJsEmulador() {
  let s = conDocente(fs.readFileSync(path.join(REPO, 'firebase.js'), 'utf8'));
  const marca = 'export const db = getFirestore(app);';
  if (!s.includes(marca) || !s.includes(DOCENTE)) throw new Error('firebase.js cambió: actualizar firebaseJsEmulador()');
  s = s.replace('projectId: "filosofia-quiz-prod"', `projectId: "${PROY_FS}"`).replace(marca, `${marca}
connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
connectFirestoreEmulator(db, "127.0.0.1", 8080);`);
  return `import { connectAuthEmulator } from "${GS}/firebase-auth.js";
import { connectFirestoreEmulator } from "${GS}/firebase-firestore.js";
${s}`;
}
function progressHtmlEmulador(s) {
  const marca = 'const db = getFirestore(app);';
  if (!s.includes(marca)) throw new Error('progress.html cambió: actualizar progressHtmlEmulador()');
  return s.replace('projectId: "filosofia-quiz-prod"', `projectId: "${PROY_FS}"`)
    .replace('import { initializeApp }', `import { connectAuthEmulator } from "${GS}/firebase-auth.js";
        import { connectFirestoreEmulator } from "${GS}/firebase-firestore.js";
        import { initializeApp }`)
    .replace(marca, `${marca}
        connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
        connectFirestoreEmulator(db, "127.0.0.1", 8080);`);
}

// Firestore del navegador con getDocs contado: anota colección, si tenía filtros y documentos devueltos
const FIRESTORE_CONTADO = `import { getDocs as real } from '${GS}/firebase-firestore-real.js';
export * from '${GS}/firebase-firestore-real.js';
export async function getDocs(q) {
  const s = await real(q);
  const col = q?._query?.path?.canonicalString?.() ?? q?.path ?? '?';
  (window.__lecturas ||= []).push({ col, filtros: q?._query?.filters?.length || 0, n: s.docs.length });
  return s;
}`;

const ENTRAR = `<!doctype html><meta charset="utf-8"><script type="module">
import * as fb from '/prueba_filo/firebase.js';
import { signInWithEmailAndPassword } from '${GS}/firebase-auth.js';
window.__entrar = async (e) => { await signInWithEmailAndPassword(fb.auth, e, 'secreto123'); return fb.auth.currentUser.uid; };
window.__listo = true;
</script>`;

// Archivos de cada versión
const git = (f) => execSync(`git show ${COMMIT_ANTES}:${f}`, { cwd: REPO, maxBuffer: 64 << 20 }).toString();
function archivos(version) {
  const leer = (f) => (version === 'antes' ? git(f) : fs.readFileSync(path.join(REPO, f), 'utf8'));
  return {
    '/index.html': leer('index.html'),
    '/js/progreso-tarjetas.js': leer('js/progreso-tarjetas.js'),
    '/progress.html': progressHtmlEmulador(leer('progress.html')),
  };
}

const TIPOS = { '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.html': 'text/html',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
async function rutas(ctx, propios, fbJs) {
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.hostname === 'www.gstatic.com') {
      const base = path.basename(u.pathname);
      if (base === 'firebase-firestore.js') return r.fulfill({ contentType: 'application/javascript', body: FIRESTORE_CONTADO });
      const f = path.join(SDK, base === 'firebase-firestore-real.js' ? 'firebase-firestore.js' : base);
      return fs.existsSync(f) ? r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(f) }) : r.abort();
    }
    if (u.hostname === '127.0.0.1') return r.continue().catch(() => {});
    if (u.hostname === 'localhost' && u.pathname.startsWith('/prueba_filo/')) {
      const p = decodeURIComponent(u.pathname.slice('/prueba_filo'.length));
      if (p === '/__entrar.html') return r.fulfill({ contentType: 'text/html', body: ENTRAR });
      if (p === '/firebase.js') return r.fulfill({ contentType: 'application/javascript', body: fbJs });
      if (propios[p] != null) return r.fulfill({ contentType: TIPOS[path.extname(p)], body: propios[p] });
      const fp = path.join(REPO, p);
      if (fs.existsSync(fp) && fs.statSync(fp).isFile()) return r.fulfill({ contentType: TIPOS[path.extname(fp)] || 'application/octet-stream', body: fs.readFileSync(fp) });
    }
    return r.fulfill({ status: 404, body: '' });
  });
}

// ── Emulador ──
async function prepararEmulador() {
  const reglas = fs.readFileSync(path.join(REPO, 'firestore.rules'), 'utf8')
    .replace(/request\.auth\.token\.email == "[^"]+"/g, `request.auth.token.email == "${DOCENTE}"`);
  if (!reglas.includes(DOCENTE)) throw new Error('firestore.rules cambió: no encuentro el email del docente');
  const r = await fetch(`http://127.0.0.1:8080/emulator/v1/projects/${PROY_FS}:securityRules`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content: reglas }] } }) });
  if (!r.ok) throw new Error(`no se pudieron cargar las reglas: ${await r.text()}`);
  await fetch(`http://127.0.0.1:8080/emulator/v1/projects/${PROY_FS}/databases/(default)/documents`, { method: 'DELETE' });
  const alta = await (await fetch(`${AUTH_URL}/accounts:signUp?key=fake`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: DOCENTE, password: 'secreto123', returnSecureToken: true }) })).json();
  await fetch(`${AUTH_URL}/projects/${PROY_AUTH}/accounts:update`, { method: 'POST', headers: OWNER, body: JSON.stringify({ localId: alta.localId, emailVerified: true }) });
  return alta.localId;
}

const v = (x) => (x instanceof Date ? { timestampValue: x.toISOString() } : typeof x === 'number' ? (Number.isInteger(x) ? { integerValue: String(x) } : { doubleValue: x })
  : Array.isArray(x) ? { arrayValue: { values: x.map(v) } } : { stringValue: String(x) });
const escritura = (ruta, campos, conFecha = true) => ({
  update: { name: `projects/${PROY_FS}/databases/(default)/documents/${ruta}`, fields: Object.fromEntries(Object.entries(campos).map(([k, x]) => [k, v(x)])) },
  ...(conFecha ? { updateTransforms: [{ fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' }] } : {}),
});
async function commit(writes) {
  for (let i = 0; i < writes.length; i += 400) {
    const r = await fetch(`${FS_BASE}:commit`, { method: 'POST', headers: OWNER, body: JSON.stringify({ writes: writes.slice(i, i + 400) }) });
    if (!r.ok) throw new Error(`commit: ${await r.text()}`);
  }
}

function temasDeUnidad() {
  const main = fs.readFileSync(path.join(REPO, 'js/main.js'), 'utf8');
  return [...main.matchAll(/id:\s*'([^']+)'[^{}]*?difficulty:\s*'UNIDAD_/g)].map((m) => m[1]);
}

const puntaje = (i, j, k) => [0, 35, 60, 72, 85, 100][(i * 7 + j * 3 + k) % 6];
async function sembrar(temas) {
  const w = [];
  for (let i = 0; i < N_ALUMNOS; i++) {
    const uid = `alu${String(i).padStart(3, '0')}`;
    w.push(escritura(`users/${uid}`, { role: 'student', nombres: `Nombre${i}`, apellidos: `Apellido${String(i).padStart(3, '0')}`,
      curso: i % 2 ? '5° A' : '5° B', email: `${uid}@prueba.test` }, false));
    temas.forEach((t, j) => {
      // Cada alumno hizo ~2/3 de los temas (como un curso real a mitad de año)
      if ((i + j) % 3 === 2) return;
      ACTS.forEach((a, k) => {
        const s = puntaje(i, j, k);
        // Guardados de días anteriores (fecha fija en el pasado), como un curso real
        w.push(escritura(`progreso_temas/${uid}_${t}_${a}`, { uid, moduleId: t, lessonId: a, score: s, bestScore: s, attempts: 1 + (k % 3),
          timeSpentSeconds: 120 + 30 * k, status: s >= 100 ? 'completed' : 'in_progress', foundConcepts: ['logos', 'ethos', 'pathos', 'virtud', 'felicidad'],
          updatedAt: new Date(Date.now() - (2 + ((i + j + k) % 70)) * 3600 * 1000) }, false));
      });
    });
  }
  await commit(w);
  return w.length - N_ALUMNOS;
}

// Paso 4: seis cambios y dos documentos nuevos (como alumnos guardando)
const CAMBIOS = (temas) => [
  ...[0, 1, 2, 3, 4, 5].map((i) => [`alu00${i}`, temas[i * 2], ACTS[i % 6], 97]),
  ['alu010', temas[2], 'material', 100], ['alu011', temas[0], 'quiz', 100],
];
async function alumnosGuardan(temas) {
  await commit(CAMBIOS(temas).map(([uid, t, a, s]) => escritura(`progreso_temas/${uid}_${t}_${a}`,
    { uid, moduleId: t, lessonId: a, score: s, bestScore: s, attempts: 4, timeSpentSeconds: 600, status: s >= 100 ? 'completed' : 'in_progress' })));
}

// ── Pasos en el navegador ──
const lecturas = (page) => page.evaluate(() => {
  const l = window.__lecturas || [];
  const de = (c) => l.filter((x) => x.col === c);
  return { progreso: de('progreso_temas').reduce((s, x) => s + Math.max(1, x.n), 0), consultasProgreso: de('progreso_temas').length,
    users: de('users').reduce((s, x) => s + Math.max(1, x.n), 0) };
});
async function abrirInicio(page) {
  const t0 = Date.now();
  await page.goto(`${BASE}/index.html`);
  try {
    await page.waitForFunction(() => window.__progresoListo?.estado?.modo === 'admin', null, { timeout: 60000 });
    // v1.1.0: la versión nueva carga sola el panel después de las tarjetas
    if (page.__autocarga) await page.waitForFunction(() => document.querySelector('#adminTableContainer')?.style.display === 'block' && !document.querySelector('#adminLoadBtn').disabled, null, { timeout: 60000 });
  } catch (e) {
    console.log('   (diagnóstico)', JSON.stringify(await page.evaluate(() => ({ listo: window.__progresoListo ? { modo: window.__progresoListo.estado?.modo, uid: window.__progresoListo.uid } : null, lecturas: window.__lecturas }))));
    throw e;
  }
  return Date.now() - t0;
}
async function cargarPanel(page) {
  const antes = await lecturas(page);
  const t0 = Date.now();
  await page.click('#adminLoadBtn');
  await page.waitForFunction(() => document.querySelector('#adminTableContainer')?.style.display === 'block' && !document.querySelector('#adminLoadBtn').disabled, null, { timeout: 60000 });
  const ms = Date.now() - t0;
  const desp = await lecturas(page);
  return { ms, progreso: desp.progreso - antes.progreso };
}
const tarjetas = (page) => page.$$eval('.theme-card[data-theme-id]', (cs) => cs.map((c) => `${c.dataset.themeId}:${[...c.querySelectorAll('[data-stat]')].map((x) => x.textContent.trim()).join('/')}`).join('\n'));
const tabla = (page) => page.$eval('#adminTableBody', (b) => b.innerText);
async function descargarCSV(page) {
  if (!(await page.locator('#adminRespaldoBtn').isVisible())) await page.click('#adminFinCiclo summary');
  await page.selectOption('#adminCursoSelect', '__todos');
  const antes = await lecturas(page);
  const [d] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.click('#adminRespaldoBtn')]);
  const csv = fs.readFileSync(await d.path(), 'utf8');
  return { csv, progreso: (await lecturas(page)).progreso - antes.progreso };
}
async function abrirProgressHtml(page) {
  await page.goto(`${BASE}/progress.html`);
  await page.waitForFunction(() => typeof window !== 'undefined', null);
  await page.waitForTimeout(800);   // onAuthStateChanged de la página
  const antes = await lecturas(page);
  const t0 = Date.now();
  await page.click('#loadDataBtn');
  await page.waitForFunction(() => document.querySelectorAll('#tableBody tr').length > 0 && !document.getElementById('loadDataBtn').disabled, null, { timeout: 60000 });
  return { ms: Date.now() - t0, progreso: (await lecturas(page)).progreso - antes.progreso, texto: await page.$eval('#tableBody', (b) => b.innerText) };
}

async function recorrido(browser, version, fbJs, temas, { sinIndexedDB = false } = {}) {
  const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 1000 } });
  // IndexedDB que no abre (como algunos modos privados): toda apertura termina en error
  if (sinIndexedDB) await ctx.addInitScript(() => { Object.defineProperty(window, 'indexedDB', { value: { open() { const r = {}; setTimeout(() => { r.error = new Error('IndexedDB bloqueada'); r.onerror?.({ target: r }); }); return r; } } }); });
  await rutas(ctx, archivos(version), fbJs);
  const page = await ctx.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errores.push(m.text()); if (process.env.VER_CONSOLA) console.log('   [consola]', m.text().slice(0, 300)); });
  page.on('dialog', (d) => d.dismiss());
  await page.goto(`${BASE}/__entrar.html`);
  await page.waitForFunction(() => window.__listo);
  await page.evaluate((e) => window.__entrar(e), DOCENTE);
  const R = { version };
  page.__autocarga = version === 'después';

  // 1. Inicio por primera vez
  let ms = await abrirInicio(page);
  R.inicio1 = { ms, ...(await lecturas(page)) };
  // 2. «Cargar» en la tarjeta del panel
  R.panel1 = await cargarPanel(page);
  // 3. Recargar el inicio y «Cargar», sin cambios
  ms = await abrirInicio(page);
  R.inicio2 = { ms, ...(await lecturas(page)) };
  R.panel2 = await cargarPanel(page);
  // 4. Alumnos guardan; recargar el inicio y «Cargar»
  await alumnosGuardan(temas);
  ms = await abrirInicio(page);
  R.inicio3 = { ms, ...(await lecturas(page)) };
  R.panel3 = await cargarPanel(page);
  R.tarjetas = await tarjetas(page);
  R.tabla = await tabla(page);
  if (version === 'después' && !sinIndexedDB) await page.locator('#adminDashboardCard').screenshot({ path: path.join(SALIDA, 'panel_docente.png') });
  // 5. Respaldo CSV
  const c = await descargarCSV(page);
  R.respaldo = { progreso: c.progreso };
  R.csv = c.csv;
  // 6. progress.html dos veces
  const p1 = await abrirProgressHtml(page);
  const p2 = await abrirProgressHtml(page);
  R.progress1 = { ms: p1.ms, progreso: p1.progreso };
  R.progress2 = { ms: p2.ms, progreso: p2.progreso };
  R.progressTexto = p2.texto;
  // 7. Copia vencida (> 24 h): la próxima carga lee todo
  if (version === 'después' && !sinIndexedDB) {
    await page.evaluate(() => new Promise((ok, mal) => {
      const p = indexedDB.open('filo-docente', 1);
      p.onsuccess = () => {
        const tx = p.result.transaction('progreso', 'readwrite');
        const s = tx.objectStore('progreso');
        const g = s.get('curso');
        g.onsuccess = () => { s.put({ ...g.result, completoEn: Date.now() - 25 * 3600 * 1000 }, 'curso'); };
        tx.oncomplete = () => { p.result.close(); ok(); };
        tx.onerror = () => mal(tx.error);
      };
      p.onerror = () => mal(p.error);
    }));
    await abrirInicio(page);
    R.vencida = await lecturas(page);
  }
  R.errores = errores;
  await ctx.close();
  return R;
}

async function main_panel_docente() {
  for (const [puerto, nombre] of [[9099, 'Auth'], [8080, 'Firestore']]) {
    try { await fetch(`http://127.0.0.1:${puerto}/`); } catch {
      console.error(`No responde el emulador de ${nombre} (puerto ${puerto}). Arrancalo desde tools/pruebas con:\n  npx firebase emulators:start --only firestore,auth --project ${PROY_AUTH} --config ../../firebase_pruebas.json`);
      process.exit(2);
    }
  }
  await armarSdk();
  const temas = temasDeUnidad();
  check('temas de las unidades leídos de js/main.js', temas.length >= 15, `${temas.length} temas`);
  const fbJs = firebaseJsEmulador();
  const browser = await chromium.launch({ args: FLAGS });
  const res = {};
  for (const version of (process.env.SOLO ? [process.env.SOLO] : ['antes', 'después'])) {
    await prepararEmulador();
    const n = await sembrar(temas);
    console.log(`\n── ${version.toUpperCase()}: ${N_ALUMNOS} alumnos, ${n} documentos de progreso ──`);
    res[version] = await recorrido(browser, version, fbJs, temas);
    res[version].documentos = n;
  }
  // Sin IndexedDB (modo privado o bloqueado): igual funciona, leyendo todo
  await prepararEmulador();
  await sembrar(temas);
  const sinIdb = await recorrido(browser, 'después', fbJs, temas, { sinIndexedDB: true });
  await browser.close();

  const A = res.antes;
  const D = res['después'];
  const N = A.documentos;
  const fila = (paso, a, d) => console.log(`${paso.padEnd(44)} ${String(a.progreso).padStart(6)} → ${String(d.progreso).padStart(6)} lecturas   ${a.ms != null ? `${String(a.ms).padStart(5)} → ${String(d.ms).padStart(5)} ms` : ''}`);
  console.log('\nLecturas de progreso_temas (documentos devueltos, mínimo 1 por consulta) y tiempo:');
  fila('1. Inicio, primera vez', A.inicio1, D.inicio1);
  fila('2. «Cargar» en el panel', A.panel1, D.panel1);
  fila('3. Recargar inicio (sin cambios)', A.inicio2, D.inicio2);
  fila('   y «Cargar»', A.panel2, D.panel2);
  const delta = (R) => R.inicio3.progreso;
  fila('4. Alumnos guardan 8; recargar inicio', A.inicio3, D.inicio3);
  fila('   y «Cargar»', A.panel3, D.panel3);
  fila('5. Respaldo CSV', A.respaldo, D.respaldo);
  fila('6. progress.html, primera vez', A.progress1, D.progress1);
  fila('   progress.html, segunda vez', A.progress2, D.progress2);
  const total = (R) => ['inicio1', 'panel1', 'inicio2', 'panel2', 'inicio3', 'panel3', 'respaldo', 'progress1', 'progress2'].reduce((s, k) => s + R[k].progreso, 0);
  console.log(`${'TOTAL del recorrido'.padEnd(44)} ${String(total(A)).padStart(6)} → ${String(total(D)).padStart(6)} lecturas`);

  // Controles
  check('ANTES: cada carga relee toda la colección (punto de partida)', A.panel2.progreso >= N && A.progress2.progreso >= N, `${A.panel2.progreso} y ${A.progress2.progreso}`);
  check('DESPUÉS: la primera carga del inicio (tarjetas y panel) lee todo una sola vez', D.inicio1.progreso >= N && D.inicio1.progreso <= N + 10, `${D.inicio1.progreso} de ${N}`);
  check('DESPUÉS: «Cargar» en la misma página no relee la colección', D.panel1.progreso <= 10, `${D.panel1.progreso}`);
  check('DESPUÉS: recargar sin cambios lee casi nada', D.inicio2.progreso <= 10 && D.panel2.progreso <= 10, `${D.inicio2.progreso} y ${D.panel2.progreso}`);
  check('DESPUÉS: con 8 guardados nuevos lee solo esos (y el margen de 1 min)', delta(D) >= 8 && delta(D) <= 8 + 10 && D.panel3.progreso <= 10, `${delta(D)} y ${D.panel3.progreso}`);
  check('DESPUÉS: el respaldo CSV lee todo de nuevo', D.respaldo.progreso >= N, `${D.respaldo.progreso}`);
  check('DESPUÉS: progress.html usa la copia (no relee todo)', D.progress1.progreso <= 10 + 8 && D.progress2.progreso <= 10, `${D.progress1.progreso} y ${D.progress2.progreso}`);
  check('DESPUÉS: con la copia vencida (> 24 h) vuelve a leer todo', D.vencida?.progreso >= N, `${D.vencida?.progreso}`);
  check('MISMAS tarjetas del inicio antes y después', A.tarjetas === D.tarjetas && A.tarjetas.length > 100);
  check('MISMA tabla del panel antes y después', A.tabla === D.tabla && A.tabla.length > 100);
  check('MISMO respaldo CSV antes y después', A.csv === D.csv && A.csv.split('\n').length > N, `${A.csv.split('\n').length} filas`);
  check('MISMA tabla de progress.html antes y después', A.progressTexto === D.progressTexto && A.progressTexto.length > 100);
  const cambio = CAMBIOS(temas)[0];
  check('lo que guardó un alumno aparece en el respaldo (cambio)', D.csv.includes(`${cambio[0]};`) && D.csv.includes(`;${cambio[1]};${cambio[2]};97;4;10`));
  const nuevo = CAMBIOS(temas)[7];
  check('lo que guardó un alumno aparece en el respaldo (documento nuevo)', D.csv.includes(`;${nuevo[1]};${nuevo[2]};100;4;10`));
  check('sin IndexedDB funciona igual (lee todo cada vez)', sinIdb.tarjetas === D.tarjetas && sinIdb.tabla === D.tabla && sinIdb.csv === D.csv && sinIdb.inicio2.progreso >= N,
    `recargar el inicio: ${sinIdb.inicio2.progreso}`);
  check('sin errores en las páginas', !A.errores.length && !D.errores.length && !sinIdb.errores.length, JSON.stringify([...A.errores, ...D.errores, ...sinIdb.errores]).slice(0, 300));

  const quitar = ({ tarjetas, tabla, csv, progressTexto, ...r }) => r;
  fs.writeFileSync(path.join(SALIDA, 'panel_docente.json'), JSON.stringify({ alumnos: N_ALUMNOS, documentos: N, antes: quitar(A), despues: quitar(D), sinIndexedDB: quitar(sinIdb) }, null, 2));
  console.log(fallas ? `\n${fallas} FALLA(S)` : '\nTODO OK');
  process.exit(fallas ? 1 : 0);
}

main_panel_docente().catch((e) => { console.error(e); process.exit(1); });
