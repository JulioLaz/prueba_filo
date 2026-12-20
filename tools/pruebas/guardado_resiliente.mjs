/*
 * tools/pruebas/guardado_resiliente.mjs — Guardado del progreso a prueba de concurrencia y red mala.
 *
 * Corre firebase.js REAL en Chromium contra el emulador (Auth + Firestore con las reglas reales)
 * y lo intenta romper:
 *   1. Dos pestañas guardan la misma actividad a la vez → no se pierde ningún intento ni tiempo.
 *   2. Doble envío en la misma pestaña (dos guardados simultáneos del mismo intento) → el tiempo
 *      no se cuenta dos veces (ni en la actividad ni en las estadísticas del alumno).
 *   3. Pestañas intercaladas (A, B, A) → el segundo guardado de A no cuenta un intento nuevo.
 *   4. Sin conexión → saveProgress responde enseguida, el puntaje queda en este dispositivo, aviso
 *      visible; se cierra la página; al volver la red y abrir otra página, se sube solo.
 *   5. Red intermitente (el servidor no contesta, el navegador cree que hay red) → responde en
 *      menos de 6 s como «pendiente» y se sube solo al volver el servidor, sin recargar.
 *   6. Reenvío del mismo pendiente (ya subido) → no suma de nuevo (idempotente).
 *   7. Permiso denegado (actividad «examen») → error como antes y NO queda en la cola.
 *   8. Documento viejo (sin intentosRecientes) → sigue contando bien; el récord nunca baja.
 *   9. Otro alumno en la misma compu → no sube los pendientes ajenos (ni los borra).
 *  10. Latencia: tiempo de un guardado con 150 ms de demora por pedido (antes/después).
 *  11. Ocho aperturas de la misma actividad: 8 intentos y solo 6 recordados en intentosRecientes.
 *
 * Uso (dos terminales, desde tools/pruebas):
 *   npx firebase emulators:start --only firestore,auth --project demo-filo --config ../../firebase_pruebas.json
 *   node guardado_resiliente.mjs
 * Versión: v1.0.0 (2026-12-20)
 */
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { build } from 'esbuild';
import { REPO, SALIDA } from './comun.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
// Chromium nuevo bloquea por defecto que una página de localhost llame al emulador (127.0.0.1)
const FLAGS = ['--no-proxy-server', '--disable-features=LocalNetworkAccessChecks'];

const PROYECTO = 'demo-filo';
const GS = 'https://www.gstatic.com/firebasejs/10.12.5';
const SDK = path.join(SALIDA, 'sdk_firebase');
const FS_URL = `http://127.0.0.1:8080/v1/projects/${PROYECTO}/databases/(default)/documents`;
const AUTH_URL = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';
const ADMIN = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' };
const BASE = 'http://localhost:5000/prueba_filo';

let fallas = 0;
const check = (nombre, ok, detalle = '') => { console.log(ok ? '✅' : '❌', nombre, detalle); if (!ok) fallas++; };

// ── SDK de Firebase para el navegador (igual que registro_completo.mjs) ──
async function armarSdk() {
  if (fs.existsSync(path.join(SDK, 'firebase-auth.js'))) return;
  const src = path.join(SALIDA, 'sdk_fuentes');
  fs.mkdirSync(src, { recursive: true });
  const mods = ['app', 'auth', 'firestore', 'functions', 'app-check'];
  for (const m of mods) fs.writeFileSync(path.join(src, `firebase-${m}.js`), `export * from 'firebase/${m}';\n`);
  await build({
    entryPoints: mods.map((m) => path.join(src, `firebase-${m}.js`)),
    bundle: true, splitting: true, format: 'esm', outdir: SDK, logLevel: 'warning',
    nodePaths: [path.join(REPO, 'tools/pruebas/node_modules')],
  });
}

function firebaseJsEmulador() {
  let s = fs.readFileSync(path.join(REPO, 'firebase.js'), 'utf8');
  const marca = 'export const db = getFirestore(app);';
  if (!s.includes(marca)) throw new Error('firebase.js cambió: actualizar firebaseJsEmulador()');
  s = s.replace('projectId: "filosofia-quiz-prod"', `projectId: "${PROYECTO}"`).replace(marca, `${marca}
connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
connectFirestoreEmulator(db, "127.0.0.1", 8080);`);
  return `import { connectAuthEmulator } from "${GS}/firebase-auth.js";
import { connectFirestoreEmulator } from "${GS}/firebase-firestore.js";
${s}`;
}

const PAGINA = `<!doctype html><meta charset="utf-8"><body><p>prueba de guardado</p>
<script type="module">
import * as fb from '/prueba_filo/firebase.js';
import { signInWithEmailAndPassword, signOut } from '${GS}/firebase-auth.js';
window.__fb = fb;
window.__entrar = async (email) => { if (fb.auth.currentUser?.email !== email) { if (fb.auth.currentUser) await signOut(fb.auth); await signInWithEmailAndPassword(fb.auth, email, 'secreto123'); } return fb.auth.currentUser.uid; };
window.__guardar = async (p) => { const t0 = performance.now(); try { const r = await fb.saveProgress(p); return { ok: true, r: r ?? null, ms: performance.now() - t0 }; } catch (e) { return { ok: false, error: String(e.code || e.message), ms: performance.now() - t0 }; } };
window.__listo = true;
</script>`;

// Control de la red hacia Firestore desde el navegador
const red = { cortada: false, demoraMs: 0 };

async function rutas(page, fbJs) {
  await page.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.hostname === 'www.gstatic.com') {
      const f = path.join(SDK, path.basename(u.pathname));
      return fs.existsSync(f) ? r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(f) }) : r.abort();
    }
    if (u.hostname === '127.0.0.1') {
      if (u.port === '8080') {
        if (red.cortada) return r.abort('internetdisconnected');
        if (red.demoraMs) await new Promise((ok) => setTimeout(ok, red.demoraMs));
      }
      return r.continue().catch(() => {});
    }
    if (u.hostname === 'localhost' && u.pathname.startsWith('/prueba_filo/')) {
      const p = decodeURIComponent(u.pathname.slice('/prueba_filo'.length));
      if (p === '/__guardado.html') return r.fulfill({ contentType: 'text/html', body: PAGINA });
      if (p === '/firebase.js') return r.fulfill({ contentType: 'application/javascript', body: fbJs });
      const fp = path.join(REPO, p);
      if (fs.existsSync(fp) && fs.statSync(fp).isFile()) return r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(fp) });
    }
    return r.fulfill({ status: 404, body: '' });
  });
}

// ── Emulador: cuentas y lectura directa ──
async function crearAlumno(email) {
  const r = await fetch(`${AUTH_URL}/accounts:signUp?key=fake`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'secreto123', returnSecureToken: true }),
  });
  const { localId } = await r.json();
  const s = (v) => ({ stringValue: v });
  await fetch(`${FS_URL}/users/${localId}`, {
    method: 'PATCH', headers: ADMIN,
    body: JSON.stringify({ fields: { email: s(email), nombres: s('Ana'), apellidos: s('Prueba'), nickname: s('Ana'),
      role: s('student'), curso: s('6to A'), avatarType: s('emoji'), avatarValue: s('🦉'), dni: s('30111222'),
      estadisticas: { mapValue: { fields: { tiempoTotalSegundos: { integerValue: '0' }, temasCompletados: { integerValue: '0' } } } } } }),
  });
  return localId;
}
const valor = (f) => {
  if (!f) return undefined;
  if ('integerValue' in f) return Number(f.integerValue);
  if ('doubleValue' in f) return f.doubleValue;
  if ('stringValue' in f) return f.stringValue;
  if ('booleanValue' in f) return f.booleanValue;
  if ('nullValue' in f) return null;
  if ('mapValue' in f) return Object.fromEntries(Object.entries(f.mapValue.fields || {}).map(([k, v]) => [k, valor(v)]));
  if ('arrayValue' in f) return (f.arrayValue.values || []).map(valor);
  return '(otro)';
};
async function leer(ruta) {
  const r = await fetch(`${FS_URL}/${ruta}`, { headers: ADMIN });
  if (!r.ok) return null;
  return valor({ mapValue: { fields: (await r.json()).fields || {} } });
}
async function escribirViejo(ruta, campos) {
  const fields = {};
  for (const [k, v] of Object.entries(campos)) fields[k] = typeof v === 'number' ? { integerValue: String(v) } : v === null ? { nullValue: null } : { stringValue: v };
  await fetch(`${FS_URL}/${ruta}`, { method: 'PATCH', headers: ADMIN, body: JSON.stringify({ fields }) });
}

// ── Navegador ──
async function abrirPagina(ctx, fbJs, email) {
  const page = await ctx.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  await rutas(page, fbJs);
  await page.goto(`${BASE}/__guardado.html`);
  await page.waitForFunction(() => window.__listo, null, { timeout: 20000 });
  if (email) await page.evaluate((e) => window.__entrar(e), email);
  return { page, errores };
}
// Espera a que el reloj de tiempo activo de la página llegue a `seg` segundos (moviendo el mouse)
async function activar(page, seg) {
  for (let i = 0; i < 40; i++) {
    await page.mouse.move(20 + i, 20 + (i % 5));
    const s = await page.evaluate(() => window.__relojActivo?.segundos() ?? 0);
    if (s >= seg) return;
    await page.waitForTimeout(250);
  }
}
const guardar = (page, p) => page.evaluate((x) => window.__guardar(x), p);
const P = (lessonId, score, seconds, extra = {}) => ({ moduleId: 'etica_aristoteles', lessonId, status: score >= 100 ? 'completed' : 'in_progress', score, seconds, ...extra });
const pendientesLocales = (page) => page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('filo.pendiente.')).length);
async function esperar(cond, ms = 20000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { if (await cond()) return true; await new Promise((ok) => setTimeout(ok, 250)); }
  return false;
}

async function main_guardado_resiliente() {
  for (const [puerto, nombre] of [[9099, 'Auth'], [8080, 'Firestore']]) {
    try { await fetch(`http://127.0.0.1:${puerto}/`); } catch {
      console.error(`No responde el emulador de ${nombre} (puerto ${puerto}). Arrancalo desde tools/pruebas con:\n  npx firebase emulators:start --only firestore,auth --project ${PROYECTO} --config ../../firebase_pruebas.json`);
      process.exit(2);
    }
  }
  await armarSdk();
  const fbJs = firebaseJsEmulador();
  const browser = await chromium.launch({ args: FLAGS });
  const sufijo = Date.now().toString(36);
  const resultados = {};

  // 1. Dos pestañas a la vez (3 rondas, cada una en una actividad distinta)
  {
    const email = `dos_${sufijo}@prueba.ar`;
    const uid = await crearAlumno(email);
    const ctx = await browser.newContext();
    let perdidas = 0;
    for (let ronda = 1; ronda <= 3; ronda++) {
      const a = await abrirPagina(ctx, fbJs, email);
      const b = await abrirPagina(ctx, fbJs, email);
      await Promise.all([activar(a.page, 5), activar(b.page, 5)]);
      await Promise.all([guardar(a.page, P(`dos${ronda}`, 40, 3)), guardar(b.page, P(`dos${ronda}`, 60, 4))]);
      const d = await leer(`progreso_temas/${uid}_etica_aristoteles_dos${ronda}`);
      if (!(d?.attempts === 2 && d?.timeSpentSeconds === 7 && d?.bestScore === 60)) perdidas++;
      console.log(`   ronda ${ronda}: intentos=${d?.attempts} tiempo=${d?.timeSpentSeconds}s récord=${d?.bestScore}`);
      await a.page.close(); await b.page.close();
    }
    const u = await leer(`users/${uid}`);
    check('1. Dos pestañas a la vez: no se pierde ningún intento ni tiempo (3 rondas)', perdidas === 0, `rondas con pérdida: ${perdidas}/3`);
    check('1b. Estadísticas del alumno: suman 7 s por ronda (21 s)', u?.estadisticas?.tiempoTotalSegundos === 21, `tiempoTotal=${u?.estadisticas?.tiempoTotalSegundos}`);
    resultados.dosPestanas = perdidas;
    await ctx.close();
  }

  // 2. Doble envío en la misma pestaña
  {
    const email = `doble_${sufijo}@prueba.ar`;
    const uid = await crearAlumno(email);
    const ctx = await browser.newContext();
    const a = await abrirPagina(ctx, fbJs, email);
    await activar(a.page, 5);
    await Promise.all([guardar(a.page, P('doble', 30, 3)), guardar(a.page, P('doble', 50, 4))]);
    const d = await leer(`progreso_temas/${uid}_etica_aristoteles_doble`);
    const u = await leer(`users/${uid}`);
    check('2. Doble envío: un intento, 4 s, récord 50', d?.attempts === 1 && d?.timeSpentSeconds === 4 && d?.bestScore === 50,
      `intentos=${d?.attempts} tiempo=${d?.timeSpentSeconds} récord=${d?.bestScore}`);
    check('2b. Doble envío: las estadísticas suman 4 s (no 7)', u?.estadisticas?.tiempoTotalSegundos === 4, `tiempoTotal=${u?.estadisticas?.tiempoTotalSegundos}`);
    await ctx.close();
  }

  // 3. Pestañas intercaladas A, B, A
  {
    const email = `inter_${sufijo}@prueba.ar`;
    const uid = await crearAlumno(email);
    const ctx = await browser.newContext();
    const a = await abrirPagina(ctx, fbJs, email);
    const b = await abrirPagina(ctx, fbJs, email);
    await Promise.all([activar(a.page, 6), activar(b.page, 4)]);
    await guardar(a.page, P('inter', 20, 3));
    await guardar(b.page, P('inter', 20, 3));
    await guardar(a.page, P('inter', 20, 5));
    const d = await leer(`progreso_temas/${uid}_etica_aristoteles_inter`);
    check('3. Intercaladas A,B,A: 2 intentos y 8 s', d?.attempts === 2 && d?.timeSpentSeconds === 8, `intentos=${d?.attempts} tiempo=${d?.timeSpentSeconds}`);
    await ctx.close();
  }

  // 4. Sin conexión, se cierra la página y se reabre con red
  {
    const email = `offline_${sufijo}@prueba.ar`;
    const uid = await crearAlumno(email);
    const ctx = await browser.newContext();
    const a = await abrirPagina(ctx, fbJs, email);
    await activar(a.page, 4);
    await ctx.setOffline(true);
    const r = await guardar(a.page, P('offline', 90, 3));
    const pend = await pendientesLocales(a.page);
    const aviso = await a.page.evaluate(() => document.querySelector('#filo-guardado-aviso')?.innerText || '');
    await a.page.screenshot({ path: path.join(SALIDA, 'guardado_sin_red.png') });
    check('4. Sin red: responde rápido y sin error (< 1 s)', r.ok && r.ms < 1000, `ok=${r.ok} ${r.error || ''} ${Math.round(r.ms)} ms`);
    check('4b. Sin red: el puntaje queda en este dispositivo y se avisa', pend === 1 && /sin conexi/i.test(aviso), `pendientes=${pend} aviso="${aviso}"`);
    resultados.sinRedMs = Math.round(r.ms);
    await a.page.close();
    await ctx.setOffline(false);
    const b = await abrirPagina(ctx, fbJs, null);   // otra página, la sesión sigue abierta
    const subio = await esperar(async () => (await leer(`progreso_temas/${uid}_etica_aristoteles_offline`))?.bestScore === 90);
    check('4c. Al volver la red, otra página sube el pendiente sola', subio);
    check('4d. Y la cola queda vacía', await esperar(async () => (await pendientesLocales(b.page)) === 0, 5000));
    await ctx.close();
  }

  // 5. Red intermitente: el servidor no contesta pero el navegador cree que hay red
  {
    const email = `inter2_${sufijo}@prueba.ar`;
    const uid = await crearAlumno(email);
    const ctx = await browser.newContext();
    const a = await abrirPagina(ctx, fbJs, email);
    await activar(a.page, 4);
    red.cortada = true;
    const r = await guardar(a.page, P('intermitente', 70, 3));
    check('5. Servidor caído: responde como pendiente en menos de 6 s', r.ok && r.ms < 6000, `ok=${r.ok} ${r.error || ''} ${Math.round(r.ms)} ms`);
    resultados.servidorCaidoMs = Math.round(r.ms);
    // copia del pendiente tal como quedó en el dispositivo (para el caso 6)
    const copia = await a.page.evaluate(() => {
      const k = Object.keys(localStorage).find((x) => x.startsWith('filo.pendiente.'));
      return k ? [k, localStorage.getItem(k)] : null;
    });
    red.cortada = false;
    const subio = await esperar(async () => (await leer(`progreso_temas/${uid}_etica_aristoteles_intermitente`))?.bestScore === 70, 40000);
    check('5b. Vuelve el servidor: se sube solo, sin recargar la página', subio);
    let aviso = '';
    await esperar(async () => /subi/i.test(aviso = await a.page.evaluate(() => document.querySelector('#filo-guardado-aviso')?.innerText || '')), 10000);
    check('5c. Aviso de «subido» al sincronizar', /subi/i.test(aviso), `aviso="${aviso}"`);

    // 6. Reenvío del mismo pendiente ya subido: no suma de nuevo
    if (copia) {
      const antes = await leer(`progreso_temas/${uid}_etica_aristoteles_intermitente`);
      await a.page.evaluate(([k, v]) => localStorage.setItem(k, v), copia);
      await a.page.evaluate(() => window.__fb.sincronizarPendientes?.());
      await esperar(async () => (await pendientesLocales(a.page)) === 0, 10000);
      const despues = await leer(`progreso_temas/${uid}_etica_aristoteles_intermitente`);
      check('6. Reenvío del mismo pendiente: no suma intentos ni tiempo', despues.attempts === antes.attempts && despues.timeSpentSeconds === antes.timeSpentSeconds,
        `intentos ${antes.attempts}→${despues.attempts}, tiempo ${antes.timeSpentSeconds}→${despues.timeSpentSeconds}`);
    } else check('6. Reenvío del mismo pendiente: no suma intentos ni tiempo', false, '(no hay cola de pendientes)');
    await ctx.close();
  }

  // 7. Permiso denegado: error como antes y no queda en la cola
  {
    const email = `perm_${sufijo}@prueba.ar`;
    await crearAlumno(email);
    const ctx = await browser.newContext();
    const a = await abrirPagina(ctx, fbJs, email);
    const r = await guardar(a.page, P('examen', 100, 1));
    check('7. Permiso denegado: devuelve error', !r.ok && /permission/i.test(r.error), r.error);
    check('7b. Y no queda en la cola (no reintenta para siempre)', (await pendientesLocales(a.page)) === 0);
    await ctx.close();
  }

  // 8. Documento viejo (sin intentosRecientes) y récord que no baja
  {
    const email = `viejo_${sufijo}@prueba.ar`;
    const uid = await crearAlumno(email);
    await escribirViejo(`progreso_temas/${uid}_etica_aristoteles_quiz`, { uid, moduleId: 'etica_aristoteles', lessonId: 'quiz',
      attempts: 1, timeSpentSeconds: 10, score: 70, bestScore: 70, lastScore: 70, status: 'in_progress', lastAttemptId: '1700000000000_viejo', lastAttemptSeconds: 10 });
    const ctx = await browser.newContext();
    const a = await abrirPagina(ctx, fbJs, email);
    await activar(a.page, 4);
    const r = await guardar(a.page, P('quiz', 40, 3));
    const d = await leer(`progreso_temas/${uid}_etica_aristoteles_quiz`);
    check('8. Documento viejo: 2 intentos, 13 s, récord 70, último 40', r.ok && d.attempts === 2 && d.timeSpentSeconds === 13 && d.bestScore === 70 && d.lastScore === 40,
      `intentos=${d.attempts} tiempo=${d.timeSpentSeconds} récord=${d.bestScore} último=${d.lastScore}`);
    await ctx.close();
  }

  // 9. Otro alumno en la misma compu: no sube ni borra pendientes ajenos
  {
    const e1 = `compu1_${sufijo}@prueba.ar`, e2 = `compu2_${sufijo}@prueba.ar`;
    const uid1 = await crearAlumno(e1);
    await crearAlumno(e2);
    const ctx = await browser.newContext();
    const a = await abrirPagina(ctx, fbJs, e1);
    await activar(a.page, 4);
    await ctx.setOffline(true);
    await guardar(a.page, P('compu', 80, 3));
    // Vuelve la red pero el servidor todavía no contesta; mientras, entra otro alumno en la misma pestaña
    red.cortada = true;
    await ctx.setOffline(false);
    await a.page.evaluate((e) => window.__entrar(e), e2).catch(() => {});
    await a.page.waitForTimeout(6000);
    red.cortada = false;
    await a.page.evaluate(() => window.__fb.sincronizarPendientes?.());
    await a.page.waitForTimeout(3000);
    const ajenos = await pendientesLocales(a.page);
    const d1 = await leer(`progreso_temas/${uid1}_etica_aristoteles_compu`);
    check('9. Otro alumno: el pendiente ajeno no se sube con su cuenta y sigue guardado', ajenos === 1 && !d1, `pendientes=${ajenos} doc del primero=${d1 ? 'sí' : 'no'}`);
    await a.page.evaluate((e) => window.__entrar(e), e1);
    const subio = await esperar(async () => (await leer(`progreso_temas/${uid1}_etica_aristoteles_compu`))?.bestScore === 80);
    check('9b. Vuelve el primer alumno: se sube su pendiente', subio);
    await ctx.close();
  }

  // 11. Muchas aperturas: se recuerdan solo los últimos 6 intentos y los conteos siguen bien
  {
    const email = `muchos_${sufijo}@prueba.ar`;
    const uid = await crearAlumno(email);
    const ctx = await browser.newContext();
    for (let i = 0; i < 8; i++) {
      const a = await abrirPagina(ctx, fbJs, email);
      await guardar(a.page, P('muchos', 10 + i, 0));
      await a.page.close();
    }
    const d = await leer(`progreso_temas/${uid}_etica_aristoteles_muchos`);
    const n = Object.keys(d?.intentosRecientes || {}).length;
    check('11. 8 aperturas: 8 intentos, récord 17 y solo 6 intentos recordados', d?.attempts === 8 && d?.bestScore === 17 && n === 6,
      `intentos=${d?.attempts} récord=${d?.bestScore} recordados=${n}`);
    await ctx.close();
  }

  // 10. Latencia con 150 ms de demora por pedido a Firestore
  {
    const email = `lat_${sufijo}@prueba.ar`;
    await crearAlumno(email);
    const ctx = await browser.newContext();
    const a = await abrirPagina(ctx, fbJs, email);
    await activar(a.page, 4);
    await guardar(a.page, P('calentar', 10, 1));
    red.demoraMs = 150;
    const tiempos = [];
    for (let i = 0; i < 5; i++) tiempos.push((await guardar(a.page, P(`lat${i}`, 50, 2))).ms);
    red.demoraMs = 0;
    tiempos.sort((x, y) => x - y);
    resultados.latenciaMedianaMs = Math.round(tiempos[2]);
    console.log(`   10. Latencia con 150 ms por pedido: mediana ${Math.round(tiempos[2])} ms (de ${tiempos.map(Math.round).join(', ')})`);
    await ctx.close();
  }

  await browser.close();
  fs.writeFileSync(path.join(SALIDA, 'guardado_resiliente.json'), JSON.stringify(resultados, null, 2));
  console.log('\nResultados:', JSON.stringify(resultados));
  console.log(fallas ? `\n${fallas} FALLA(S)` : '\nTODO OK');
  process.exit(fallas ? 1 : 0);
}

main_guardado_resiliente();
