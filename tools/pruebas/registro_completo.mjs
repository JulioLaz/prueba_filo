/*
 * registro_completo.mjs — v1.1.0 (2026-12-17): caso 6 (perfil vacío) y botón «Mostrar»
 * v1.0.0 (2026-12-17)
 * Prueba de punta a punta del registro con DNI y del ingreso: la página de inicio real,
 * firebase.js real y el emulador con Auth, Firestore (reglas reales) y las Cloud Functions reales.
 * Las demás pruebas usan Firebase simulado o llaman a las funciones directamente; esta recorre
 * el camino completo que hace un alumno en el navegador.
 *
 * Casos:
 *  1. Registro nuevo → abre el avatar; perfil con DNI y curso; dni/ y padron/ con su uid.
 *  2. El mismo email y el mismo DNI → «Ese DNI ya tiene cuenta» y botón «Recuperar mi cuenta».
 *  3. Otro email con el mismo DNI → el mismo aviso; no se crea la cuenta.
 *  4. El mismo email con otro DNI → «Este email ya está registrado»; el DNI nuevo queda libre.
 *  5. Cuenta vieja sin DNI → al ingresar aparece «Cargá tu DNI» y lo guarda.
 *  6. Cuenta vieja con el perfil vacío → «Cargá tu DNI» pide también nombre y apellido y la lista
 *     queda con el nombre (no con el DNI); el botón «Mostrar» deja ver la contraseña.
 *  7. Lista cerrada y DNI fuera de la lista → aviso y no se crea la cuenta.
 *
 * Usa firebase_pruebas.json (en la raíz del repo: el emulador exige que las reglas y las funciones
 * estén dentro de la carpeta de la configuración). No es el firebase.json con el que se publica.
 *
 * Uso (dos terminales, desde tools/pruebas):
 *   npx firebase emulators:start --project demo-filo --config ../../firebase_pruebas.json
 *   node registro_completo.mjs
 * La primera vez arma el SDK de Firebase para el navegador en salida/sdk_firebase (con esbuild):
 * el navegador de prueba no descarga nada de internet.
 */
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { build } from 'esbuild';
import { REPO, SALIDA } from './comun.mjs';

// require (y no import) para usar el Playwright ya instalado en la máquina (NODE_PATH), como comun.mjs
const { chromium } = createRequire(import.meta.url)('playwright');

const PROYECTO = 'demo-filo';
const GS = 'https://www.gstatic.com/firebasejs/10.12.5';
const SDK = path.join(SALIDA, 'sdk_firebase');
const FS_URL = `http://127.0.0.1:8080/v1/projects/${PROYECTO}/databases/(default)/documents`;
const AUTH_URL = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';
const ADMIN = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' };

let fallas = 0;
const ok = (cond, msg) => { console.log(`${cond ? '  OK ' : '  FALLA'} ${msg}`); if (!cond) fallas++; };

// ── SDK de Firebase para el navegador (una sola vez) ──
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

// firebase.js apuntando al emulador
function firebaseJsEmulador() {
  let s = fs.readFileSync(path.join(REPO, 'firebase.js'), 'utf8');
  const marca = 'export const db = getFirestore(app);';
  if (!s.includes(marca) || !s.includes('projectId: "filosofia-quiz-prod"')) throw new Error('firebase.js cambió: actualizar firebaseJsEmulador()');
  s = s.replace('projectId: "filosofia-quiz-prod"', `projectId: "${PROYECTO}"`).replace(marca, `${marca}
connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
connectFirestoreEmulator(db, "127.0.0.1", 8080);
connectFunctionsEmulator(getFunctions(app, "southamerica-east1"), "127.0.0.1", 5001);`);
  return `import { connectAuthEmulator } from "${GS}/firebase-auth.js";
import { connectFirestoreEmulator } from "${GS}/firebase-firestore.js";
import { connectFunctionsEmulator } from "${GS}/firebase-functions.js";
${s}`;
}

const TIPOS = { '.html': 'text/html', '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp' };

async function rutas(page, fbJs) {
  await page.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.hostname === 'www.gstatic.com') {
      const f = path.join(SDK, path.basename(u.pathname));
      return fs.existsSync(f) ? r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(f) }) : r.abort();
    }
    if (u.hostname === '127.0.0.1') return r.continue();
    if (u.hostname === 'localhost' && u.pathname.startsWith('/prueba_filo/')) {
      let p = decodeURIComponent(u.pathname.slice('/prueba_filo'.length));
      if (p.endsWith('/')) p += 'index.html';
      if (p === '/firebase.js') return r.fulfill({ contentType: 'application/javascript', body: fbJs });
      const fp = path.join(REPO, p);
      if (!fs.existsSync(fp)) return r.fulfill({ status: 404, body: '' });
      return r.fulfill({ contentType: TIPOS[path.extname(fp)] || 'application/octet-stream', body: fs.readFileSync(fp) });
    }
    return r.abort();
  });
}

// ── Lectura y escritura directa en el emulador (como administrador) ──
async function leerDoc(ruta) {
  const r = await fetch(`${FS_URL}/${ruta}`, { headers: ADMIN });
  return r.ok ? (await r.json()).fields || {} : null;
}
const str = (f, k) => f?.[k]?.stringValue ?? null;

async function escribirConfig(listaCerrada) {
  const r = await fetch(`${FS_URL}/curso_config/general?updateMask.fieldPaths=listaCerrada&updateMask.fieldPaths=curso`, {
    method: 'PATCH', headers: ADMIN,
    body: JSON.stringify({ fields: { listaCerrada: { booleanValue: listaCerrada }, curso: { stringValue: '6to A' } } }),
  });
  if (!r.ok) throw new Error(`No se pudo escribir curso_config: ${r.status}`);
}

async function cuentaExiste(email) {
  const r = await fetch(`${AUTH_URL}/projects/${PROYECTO}/accounts:lookup`, {
    method: 'POST', headers: ADMIN, body: JSON.stringify({ email: [email] }),
  });
  if (!r.ok) throw new Error(`No se pudo consultar la cuenta: ${r.status}`);
  return ((await r.json()).users || []).length > 0;
}

// Cuenta creada antes de que se pidiera el DNI: Auth + perfil sin dni
async function crearCuentaVieja(email, { sinNombre = false } = {}) {
  const r = await fetch(`${AUTH_URL}/accounts:signUp?key=fake`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'secreto123', returnSecureToken: true }),
  });
  const { localId } = await r.json();
  const s = (v) => ({ stringValue: v });
  await fetch(`${FS_URL}/users/${localId}`, {
    method: 'PATCH', headers: ADMIN,
    body: JSON.stringify({ fields: sinNombre
      ? { email: s(email), displayName: s(''), nombres: s(''), apellidos: s(''), nickname: s(''), role: s('student'), curso: s('6to A'), avatarType: { nullValue: null } }
      : { email: s(email), nombres: s('Ana'), apellidos: s('Vieja'), nickname: s('Ana'), role: s('student'), curso: s('6to A'), avatarType: s('emoji'), avatarValue: s('🦉') } }),
  });
  return localId;
}

// ── Navegador ──
async function abrirInicio(browser, fbJs) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('dialog', (d) => d.dismiss());
  await rutas(page, fbJs);
  await page.goto('http://localhost:5000/prueba_filo/index.html');
  await page.waitForFunction(() => document.querySelector('#openRegister'), null, { timeout: 15000 });
  await page.waitForTimeout(800);
  return { ctx, page, errores };
}

async function registrar(browser, fbJs, { email, dni }) {
  const { ctx, page, errores } = await abrirInicio(browser, fbJs);
  await page.click('#openRegister');
  await page.fill('#regNombres', 'Viviana');
  await page.fill('#regApellidos', 'Prueba');
  await page.fill('#regFechaNac', '2008-05-10');
  await page.fill('#regNickname', 'Vivi');
  await page.fill('#regDni', dni);
  await page.fill('#regEmail', email);
  await page.fill('#regPass', 'secreto123');
  await page.evaluate(() => { document.querySelector('#regTerms').checked = true; });
  await page.click('#regSubmitBtn');
  await page.waitForFunction(() =>
    document.querySelector('#avatarModal')?.style.display === 'flex' ||
    document.querySelector('#regErrors')?.style.display === 'block', null, { timeout: 90000 }).catch(() => {});
  const r = await page.evaluate(() => ({
    avatar: document.querySelector('#avatarModal')?.style.display === 'flex',
    error: document.querySelector('#regErrors')?.style.display === 'block' ? document.querySelector('#regErrors').innerText : '',
    botonRecuperar: !!document.querySelector('#regRecuperar'),
    dniModal: document.querySelector('#dniModal')?.style.display === 'flex',
  }));
  await ctx.close();
  return { ...r, errores };
}

async function main_registro_completo() {
  for (const [puerto, nombre] of [[9099, 'Auth'], [8080, 'Firestore'], [5001, 'Functions']]) {
    const vivo = await fetch(`http://127.0.0.1:${puerto}/`).then(() => true).catch(() => false);
    if (!vivo) {
      console.error(`No responde el emulador de ${nombre} (puerto ${puerto}). Arrancalo desde tools/pruebas con:\n  npx firebase emulators:start --project ${PROYECTO} --config ../../firebase_pruebas.json`);
      process.exit(2);
    }
  }
  await armarSdk();
  const fbJs = firebaseJsEmulador();
  const browser = await chromium.launch({
    // el navegador bloquea por defecto los pedidos de una página a 127.0.0.1 (red local)
    args: ['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests,PrivateNetworkAccessSendPreflights,PrivateNetworkAccessRespectPreflightResults'],
  });

  const t = Date.now().toString().slice(-6);
  const dni = `4${t}1`;                 // 8 cifras, distinto en cada corrida
  const dniOtro = `3${t}2`;
  const email = `reg${t}@prueba.test`;
  await escribirConfig(false);

  console.log('1) Registro nuevo');
  let r = await registrar(browser, fbJs, { email, dni });
  ok(r.avatar && !r.error, `se crea la cuenta y abre el avatar ${r.error ? `(error: ${r.error})` : ''}`);
  ok(!r.dniModal, 'no aparece «Cargá tu DNI» después de registrarse');
  const dDni = await leerDoc(`dni/${dni}`);
  const pad = await leerDoc(`padron/${dni}`);
  const uid = str(dDni, 'uid');
  const perfil = uid ? await leerDoc(`users/${uid}`) : null;
  ok(!!uid, 'dni/ queda con el uid de la cuenta');
  ok(str(pad, 'uid') === uid && str(pad, 'origen') === 'registro' && str(pad, 'nombre') === 'Prueba, Viviana', 'padron/ con uid, origen «registro» y nombre');
  ok(str(perfil, 'dni') === dni && str(perfil, 'curso') === '6to A' && str(perfil, 'email') === email, 'perfil con DNI, curso «6to A» y email');
  ok(await cuentaExiste(email), 'la cuenta existe en Auth (control de la consulta)');

  console.log('2) El mismo email y el mismo DNI');
  r = await registrar(browser, fbJs, { email, dni });
  ok(/Ese DNI ya tiene cuenta/.test(r.error) && r.botonRecuperar, `aviso de DNI usado con «Recuperar mi cuenta» (${r.error.split('\n')[0]})`);

  console.log('3) Otro email con el mismo DNI');
  const email3 = `otro${t}@prueba.test`;
  r = await registrar(browser, fbJs, { email: email3, dni });
  ok(/Ese DNI ya tiene cuenta/.test(r.error), 'aviso de DNI usado');
  ok(!(await cuentaExiste(email3)), 'no se crea la cuenta del otro email');

  console.log('4) El mismo email con otro DNI');
  r = await registrar(browser, fbJs, { email, dni: dniOtro });
  ok(/Este email ya está registrado/.test(r.error), `aviso de email registrado (${r.error.split('\n')[0]})`);
  ok((await leerDoc(`dni/${dniOtro}`)) === null, 'el otro DNI queda libre');

  console.log('5) Cuenta vieja sin DNI');
  const emailViejo = `vieja${t}@prueba.test`;
  const dniViejo = `2${t}3`;
  const uidViejo = await crearCuentaVieja(emailViejo);
  {
    const { ctx, page, errores } = await abrirInicio(browser, fbJs);
    await page.click('#openLogin');
    await page.fill('#loginEmail', emailViejo);
    await page.fill('#loginPass', 'secreto123');
    await page.click('#loginSubmitBtn');
    const aparece = await page.waitForFunction(() => document.querySelector('#dniModal')?.style.display === 'flex', null, { timeout: 30000 }).then(() => true).catch(() => false);
    ok(aparece, 'al ingresar aparece «Cargá tu DNI»');
    if (aparece) {
      await page.fill('#dniInput', dniViejo);
      await page.click('#dniGuardar');
      await page.waitForFunction(() => document.querySelector('#dniModal')?.style.display === 'none', null, { timeout: 30000 }).catch(() => {});
      const p = await leerDoc(`users/${uidViejo}`);
      ok(str(p, 'dni') === dniViejo, 'el DNI queda guardado en el perfil');
      ok(str(await leerDoc(`padron/${dniViejo}`), 'uid') === uidViejo, 'y en la lista del curso');
    }
    ok(errores.length === 0, `sin errores JS ${errores.join(' | ')}`);
    await ctx.close();
  }

  console.log('6) Cuenta vieja con el perfil vacío (sin nombre)');
  const emailVacio = `vacia${t}@prueba.test`;
  const dniVacio = `6${t}5`;
  const uidVacio = await crearCuentaVieja(emailVacio, { sinNombre: true });
  {
    const { ctx, page, errores } = await abrirInicio(browser, fbJs);
    await page.click('#openLogin');
    await page.fill('#loginEmail', emailVacio);
    await page.fill('#loginPass', 'secreto123');
    await page.click('.ver-pass[data-pass="#loginPass"]');
    ok(await page.getAttribute('#loginPass', 'type') === 'text', '«Mostrar» deja ver la contraseña al ingresar');
    await page.click('#loginSubmitBtn');
    const aparece = await page.waitForFunction(() => document.querySelector('#dniModal')?.style.display === 'flex', null, { timeout: 30000 }).then(() => true).catch(() => false);
    ok(aparece && await page.isVisible('#dniNombres') && await page.isVisible('#dniApellidos'), '«Cargá tu DNI» pide también nombres y apellidos');
    if (aparece) {
      await page.fill('#dniNombres', 'Viviana');
      await page.fill('#dniApellidos', 'Fuentes');
      await page.fill('#dniInput', dniVacio);
      await page.click('#dniGuardar');
      await page.waitForFunction(() => document.querySelector('#dniModal')?.style.display === 'none', null, { timeout: 30000 }).catch(() => {});
      const p = await leerDoc(`users/${uidVacio}`);
      ok(str(p, 'dni') === dniVacio && str(p, 'nombres') === 'Viviana' && str(p, 'apellidos') === 'Fuentes', 'el perfil queda con DNI, nombres y apellidos (las reglas lo permiten)');
      ok(str(await leerDoc(`padron/${dniVacio}`), 'nombre') === 'Fuentes, Viviana', 'en la lista del curso figura «Fuentes, Viviana» (no el DNI)');
    }
    ok(errores.length === 0, `sin errores JS ${errores.join(' | ')}`);
    await ctx.close();
  }

  console.log('7) Lista cerrada y DNI fuera de la lista');
  await escribirConfig(true);
  const email6 = `fuera${t}@prueba.test`;
  r = await registrar(browser, fbJs, { email: email6, dni: `5${t}4` });
  await escribirConfig(false);
  ok(/no está en la lista del curso/.test(r.error), `aviso de fuera de la lista (${r.error.split('\n')[0]})`);
  ok(!(await cuentaExiste(email6)), 'no se crea la cuenta');

  await browser.close();
  console.log(fallas ? `\n${fallas} FALLA(S)` : '\nTODO OK');
  process.exit(fallas ? 1 : 0);
}

main_registro_completo().catch((e) => { console.error(e); process.exit(1); });
