/*
 * tools/pruebas/comun_emulador.mjs — funciones compartidas por las pruebas en navegador CONTRA EL
 * EMULADOR (Auth + Firestore con las reglas reales), con un email de docente de prueba.
 *
 *  - armarSdk(): SDK de Firebase para el navegador (esbuild, una vez).
 *  - firebaseJsEmulador(proyecto, docente): firebase.js apuntando al emulador, con el email del
 *    docente cambiado por el de prueba (el real nunca sale del repo).
 *  - paginaConConfigPropia(html, proyecto): páginas con su propio initializeApp (progress.html).
 *  - rutasEmulador(ctx, { fbJs, propios, firestoreJs }): sirve el repo y el SDK, deja pasar el emulador.
 *  - prepararEmulador(proyecto, docente): reglas reales (con el docente de prueba), base vacía y
 *    cuenta del docente con el email verificado. Devuelve su uid.
 *  - escritura(proyecto, ruta, campos, conFecha) y commit(proyecto, writes): sembrar datos como dueño.
 *
 * Versión: v1.0.0 (2026-12-20)
 */
import fs from 'fs';
import path from 'path';
import { build } from 'esbuild';
import { REPO, SALIDA } from './comun.mjs';

export const GS = 'https://www.gstatic.com/firebasejs/10.12.5';
export const BASE = 'http://localhost:5000/prueba_filo';
export const FLAGS = ['--no-proxy-server', '--disable-features=LocalNetworkAccessChecks'];
export const PROY_AUTH = 'demo-filo';   // el emulador de Auth atiende un solo proyecto
const SDK = path.join(SALIDA, 'sdk_firebase');
const AUTH_URL = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';
const OWNER = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' };

export async function emuladorVivo() {
  for (const [puerto, nombre] of [[9099, 'Auth'], [8080, 'Firestore']]) {
    try { await fetch(`http://127.0.0.1:${puerto}/`); } catch {
      console.error(`No responde el emulador de ${nombre} (puerto ${puerto}). Arrancalo desde tools/pruebas con:\n  npx firebase emulators:start --only firestore,auth --project ${PROY_AUTH} --config ../../firebase_pruebas.json`);
      process.exit(2);
    }
  }
}

export async function armarSdk() {
  if (fs.existsSync(path.join(SDK, 'firebase-auth.js'))) return;
  const src = path.join(SALIDA, 'sdk_fuentes');
  fs.mkdirSync(src, { recursive: true });
  const mods = ['app', 'auth', 'firestore', 'functions', 'app-check'];
  for (const m of mods) fs.writeFileSync(path.join(src, `firebase-${m}.js`), `export * from 'firebase/${m}';\n`);
  await build({ entryPoints: mods.map((m) => path.join(src, `firebase-${m}.js`)), bundle: true, splitting: true, format: 'esm',
    outdir: SDK, logLevel: 'warning', nodePaths: [path.join(REPO, 'tools/pruebas/node_modules')] });
}

export function firebaseJsEmulador(proyecto, docente) {
  let s = fs.readFileSync(path.join(REPO, 'firebase.js'), 'utf8').replace(/const ADMIN_EMAIL = "[^"]+"/, `const ADMIN_EMAIL = "${docente}"`);
  const marca = 'export const db = getFirestore(app);';
  if (!s.includes(marca) || !s.includes(docente)) throw new Error('firebase.js cambió: actualizar firebaseJsEmulador()');
  s = s.replace('projectId: "filosofia-quiz-prod"', `projectId: "${proyecto}"`).replace(marca, `${marca}
connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
connectFirestoreEmulator(db, "127.0.0.1", 8080);`);
  return `import { connectAuthEmulator } from "${GS}/firebase-auth.js";
import { connectFirestoreEmulator } from "${GS}/firebase-firestore.js";
${s}`;
}

export function paginaConConfigPropia(s, proyecto) {
  const marca = 'const db = getFirestore(app);';
  if (!s.includes(marca)) throw new Error('la página cambió: actualizar paginaConConfigPropia()');
  return s.replace('projectId: "filosofia-quiz-prod"', `projectId: "${proyecto}"`)
    .replace('import { initializeApp }', `import { connectAuthEmulator } from "${GS}/firebase-auth.js";
        import { connectFirestoreEmulator } from "${GS}/firebase-firestore.js";
        import { initializeApp }`)
    .replace(marca, `${marca}
        connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
        connectFirestoreEmulator(db, "127.0.0.1", 8080);`);
}

const ENTRAR = `<!doctype html><meta charset="utf-8"><script type="module">
import * as fb from '/prueba_filo/firebase.js';
import { signInWithEmailAndPassword } from '${GS}/firebase-auth.js';
window.__entrar = async (e) => { await signInWithEmailAndPassword(fb.auth, e, 'secreto123'); return fb.auth.currentUser.uid; };
window.__listo = true;
</script>`;

const TIPOS = { '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.html': 'text/html',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.pdf': 'application/pdf' };

export async function rutasEmulador(ctx, { fbJs, propios = {}, firestoreJs = null }) {
  await ctx.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.hostname === 'www.gstatic.com') {
      const base = path.basename(u.pathname);
      if (base === 'firebase-firestore.js' && firestoreJs) return r.fulfill({ contentType: 'application/javascript', body: firestoreJs });
      const f = path.join(SDK, base === 'firebase-firestore-real.js' ? 'firebase-firestore.js' : base);
      return fs.existsSync(f) ? r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(f) }) : r.abort();
    }
    if (u.hostname === '127.0.0.1') return r.continue().catch(() => {});
    if (u.hostname === 'localhost' && u.pathname.startsWith('/prueba_filo/')) {
      const p = decodeURIComponent(u.pathname.slice('/prueba_filo'.length));
      if (p === '/__entrar.html') return r.fulfill({ contentType: 'text/html', body: ENTRAR });
      if (p === '/firebase.js') return r.fulfill({ contentType: 'application/javascript', body: fbJs });
      if (propios[p] != null) return r.fulfill({ contentType: TIPOS[path.extname(p)] || 'text/html', body: propios[p] });
      const fp = path.join(REPO, p);
      if (fs.existsSync(fp) && fs.statSync(fp).isFile()) return r.fulfill({ contentType: TIPOS[path.extname(fp)] || 'application/octet-stream', body: fs.readFileSync(fp) });
    }
    return r.fulfill({ status: 404, body: '' });
  });
}

// Entra con la cuenta indicada en una página del contexto (queda la sesión para las demás)
export async function entrar(page, email) {
  await page.goto(`${BASE}/__entrar.html`);
  await page.waitForFunction(() => window.__listo);
  return page.evaluate((e) => window.__entrar(e), email);
}

export async function prepararEmulador(proyecto, docente) {
  const reglas = fs.readFileSync(path.join(REPO, 'firestore.rules'), 'utf8')
    .replace(/request\.auth\.token\.email == "[^"]+"/g, `request.auth.token.email == "${docente}"`);
  if (!reglas.includes(docente)) throw new Error('firestore.rules cambió: no encuentro el email del docente');
  const r = await fetch(`http://127.0.0.1:8080/emulator/v1/projects/${proyecto}:securityRules`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content: reglas }] } }) });
  if (!r.ok) throw new Error(`no se pudieron cargar las reglas: ${await r.text()}`);
  await fetch(`http://127.0.0.1:8080/emulator/v1/projects/${proyecto}/databases/(default)/documents`, { method: 'DELETE' });
  return crearCuenta(docente, true);
}

export async function crearCuenta(email, verificado = false) {
  const alta = await (await fetch(`${AUTH_URL}/accounts:signUp?key=fake`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'secreto123', returnSecureToken: true }) })).json();
  if (verificado && alta.localId) {
    await fetch(`${AUTH_URL}/projects/${PROY_AUTH}/accounts:update`, { method: 'POST', headers: OWNER, body: JSON.stringify({ localId: alta.localId, emailVerified: true }) });
  }
  return alta.localId;
}

const valor = (x) => (x === null ? { nullValue: null } : x instanceof Date ? { timestampValue: x.toISOString() }
  : typeof x === 'boolean' ? { booleanValue: x }
  : typeof x === 'number' ? (Number.isInteger(x) ? { integerValue: String(x) } : { doubleValue: x })
  : Array.isArray(x) ? { arrayValue: { values: x.map(valor) } }
  : typeof x === 'object' ? { mapValue: { fields: Object.fromEntries(Object.entries(x).map(([k, v]) => [k, valor(v)])) } }
  : { stringValue: String(x) });

export const escritura = (proyecto, ruta, campos, conFecha = true) => ({
  update: { name: `projects/${proyecto}/databases/(default)/documents/${ruta}`, fields: Object.fromEntries(Object.entries(campos).map(([k, x]) => [k, valor(x)])) },
  ...(conFecha ? { updateTransforms: [{ fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' }] } : {}),
});

export async function commit(proyecto, writes) {
  for (let i = 0; i < writes.length; i += 400) {
    const r = await fetch(`http://127.0.0.1:8080/v1/projects/${proyecto}/databases/(default)/documents:commit`,
      { method: 'POST', headers: OWNER, body: JSON.stringify({ writes: writes.slice(i, i + 400) }) });
    if (!r.ok) throw new Error(`commit: ${await r.text()}`);
  }
}
