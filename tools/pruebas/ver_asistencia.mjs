/*
 * tools/pruebas/ver_asistencia.mjs — asistencia en el navegador, con Firebase y las funciones
 * simulados (una base falsa en la página que avisa los cambios como onSnapshot).
 *
 * Comprueba:
 *  - asistencia.html del alumno: «Esperando al profesor»; al abrirse, campo para el número y
 *    cuenta regresiva; número equivocado (quedan intentos); número correcto → «Presente» con la
 *    hora; resumen por trimestre con el porcentaje y los días; tiempo terminado; sin DNI pide el
 *    DNI y lo guarda; sin sesión, cartel para iniciar sesión;
 *  - asistencia.html del docente: abrir (número grande y cuenta regresiva), presentes en vivo
 *    contra la lista, «Dar presente» y «Anular», cerrar con confirmación, «Reabrir con otro
 *    número», lista del curso (pegar con vista previa, agregar, cerrar), calendario (guardar
 *    trimestres y miércoles sin clase), resumen por alumno;
 *  - inicio: el registro pide DNI y no curso; DNI ya usado → mensaje con el email enmascarado y
 *    «Recuperar mi cuenta»; cuenta vieja sin DNI → ventana «Cargá tu DNI»; botón «Asistencia»
 *    con sesión; «Recuperá tu cuenta con tu DNI» en el ingreso;
 *  - botones violetas sin emojis, compu y celular sin desborde, sin errores JS.
 *
 * Uso:  node tools/pruebas/ver_asistencia.mjs
 * Versión: v1.1.0 (2026-12-17) — cuentas sin nombre (lo piden con el DNI) y botón «Mostrar» de la contraseña
 * v1.0.0 (2026-12-16)
 */
import path from 'path';
import { abrirNavegador, servirRepo, controles, BASE, SALIDA } from './comun.mjs';

const VIOLETA = 'rgb(128, 90, 213)';
const { check, fin } = controles();

// ── Firebase falso (base en window.__fake; onSnapshot vuelve a llamar en cada cambio)
const FIRESTORE = `
const F = () => window.__fake;
export function getFirestore(){ return {}; }
export function doc(db, ...p){ return { path: p.join('/') }; }
export function collection(db, ...p){ return { col: p.join('/') }; }
export function where(c, o, v){ return { c, v }; }
export function query(col, ...f){ return { ...col, f }; }
export function serverTimestamp(){ return Date.now(); }
function snapDoc(path){ const d = F().docs[path]; return { id: path.split('/').pop(), exists: () => d !== undefined, data: () => d }; }
function snapQuery(q){ const pref = q.col + '/';
  const docs = Object.keys(F().docs).filter((k) => k.startsWith(pref) && !k.slice(pref.length).includes('/'))
    .map((k) => ({ id: k.slice(pref.length), data: () => F().docs[k] })).filter((d) => (q.f || []).every((w) => d.data()[w.c] === w.v));
  return { docs, size: docs.length, empty: !docs.length, forEach: (fn) => docs.forEach(fn) }; }
export async function getDoc(r){ return snapDoc(r.path); }
export async function getDocs(q){ return snapQuery(q); }
export async function setDoc(r, d){ F().set(r.path, d); }
export async function updateDoc(r, d){ F().set(r.path, { ...(F().docs[r.path] || {}), ...d }); }
export function onSnapshot(ref, cb){ const run = () => cb(ref.path ? snapDoc(ref.path) : snapQuery(ref)); F().subs.push(run); setTimeout(run, 0);
  return () => { F().subs = F().subs.filter((x) => x !== run); }; }`;
const FUNCTIONS = `export function getFunctions(){ return {}; }
export function httpsCallable(f, nombre){ return async (data) => { (window.__llamadas ||= []).push({ nombre, data: JSON.parse(JSON.stringify(data || {})) });
  const h = window.__fn && window.__fn[nombre]; const r = h ? await h(data || {}) : {};
  if (r && r.__error) { const e = new Error(r.message); e.code = r.code; e.details = r.details; throw e; } return { data: r }; }; }`;
const AUTH = `export function getAuth(){ return { get currentUser(){ return window.__usuario || null; } }; }
export function onAuthStateChanged(a, cb){ setTimeout(() => cb(window.__usuario || null), 10); return () => {}; }
export async function setPersistence(){} export const browserLocalPersistence = {};`;
const FIREBASE_JS = `export * from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';
import { onAuthStateChanged as oasc } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js';
export const onAuthStateChanged = oasc;
export const app = {}; export const db = {};
export const auth = { get currentUser(){ return window.__usuario || null; } };
export async function isCurrentUserAdmin(){ return !!window.__usuario?.admin; }
export async function saveProgress(){}
export async function login(){} export async function logout(){} export async function resetPassword(){}
export function authErrorMessage(e, f){ return f; } export async function lockAvatar(){} export async function migrateLocalProgressToFirebase(){}
export async function perfilSinDni(){ return !!window.__sinDni; }
export async function faltaNombre(){ const d = window.__fake.docs['users/' + window.__usuario?.uid] || {}; return !d.nombres || !d.apellidos; }
export async function recuperarPorDni(dni){ (window.__llamadas ||= []).push({ nombre: 'recuperarPorDni', data: { dni } }); return { enviado: true, email: 'al•••@pr•••.test' }; }
export async function vincularDni(dni, nombre = null){ (window.__llamadas ||= []).push({ nombre: 'vincularDni', data: { dni, nombre } });
  const u = window.__usuario; window.__fake.set('users/' + u.uid, { ...(window.__fake.docs['users/' + u.uid] || {}), dni }); return { ok: true, dni }; }
export async function registerStudent(email, pass, datos){ (window.__llamadas ||= []).push({ nombre: 'registerStudent', data: { email, ...datos } });
  if (datos.dni === '30111222') { const e = new Error('Ese DNI ya tiene cuenta (al•••@pr•••.test). Si es tuya, recuperala con tu DNI.'); e.code = 'dni/usado'; throw e; }
  return { uid: 'nuevo1' }; }`;
const gstatic = (url) => (url.includes('firestore') ? FIRESTORE : url.includes('functions') ? FUNCTIONS
  : url.includes('firebase-app') ? 'export function initializeApp(){ return {}; } export function getApp(){ return {}; }' : AUTH);

// Base falsa y "servidor" simulado (corre en la página)
function preparar({ usuario, docs, numero }) {
  const hoy = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  window.__hoy = hoy;
  window.__usuario = usuario;
  const ts = (ms) => ({ toDate: () => new Date(ms), toMillis: () => ms });
  const fake = window.__fake = { docs: {}, subs: [],
    set(p, d) { if (d === undefined) delete this.docs[p]; else this.docs[p] = d; this.subs.slice().forEach((s) => s()); } };
  Object.entries(docs || {}).forEach(([k, v]) => { fake.docs[k.replace('HOY', hoy)] = JSON.parse(JSON.stringify(v).replaceAll('HOY', hoy)); });
  let quedan = 3;
  window.__fn = {
    asistenciaAlumno(d) {
      if (d.accion === 'estado') return { ahora: Date.now(), hoy };
      if (d.numero !== numero) { quedan--; return { ok: false, quedan }; }
      const dni = fake.docs[`users/${usuario.uid}`].dni;
      fake.set(`asistencias/${hoy}_${dni}`, { fecha: hoy, dni, uid: usuario.uid, estado: 'presente', hora: ts(Date.now()), origen: 'numero' });
      return { ok: true, hora: Date.now() };
    },
    asistenciaDocente(d) {
      if (d.accion === 'abrir') {
        const ronda = (fake.docs[`asistencia_dias/${hoy}`]?.rondas || 0) + 1;
        const r = { numero: ronda === 1 ? '4821' : '7310', ronda, vence: Date.now() + 30000, ahora: Date.now(), fecha: hoy };
        fake.set(`asistencia_secreto/${hoy}`, { fecha: hoy, numero: r.numero, ronda, vence: r.vence });
        fake.set('asistencia_estado/actual', { abierta: true, fecha: hoy, ronda, vence: r.vence });
        fake.set(`asistencia_dias/${hoy}`, { fecha: hoy, cerrada: false, rondas: ronda });
        return r;
      }
      if (d.accion === 'cerrar') { fake.set(`asistencia_dias/${d.fecha}`, { ...fake.docs[`asistencia_dias/${d.fecha}`], cerrada: true, presentes: 1, ausentes: 2 });
        fake.set('asistencia_estado/actual', { ...fake.docs['asistencia_estado/actual'], abierta: false }); return { presentes: 1, ausentes: 2 }; }
      if (d.accion === 'marcar') { const p = fake.docs[`padron/${d.dni}`];
        fake.set(`asistencias/${d.fecha}_${d.dni}`, { fecha: d.fecha, dni: d.dni, uid: p.uid, nombre: p.nombre, estado: d.estado, hora: d.estado === 'presente' ? ts(Date.now()) : null, origen: 'docente' }); return { ok: true }; }
      if (d.accion === 'padronCargar') { d.alumnos.forEach((a) => fake.set(`padron/${a.dni}`, { dni: a.dni, nombre: a.nombre, uid: null })); return { nuevos: d.alumnos.length, actualizados: 0 }; }
      if (d.accion === 'configurar') { const c = { ...(fake.docs['curso_config/general'] || {}) };
        ['curso', 'listaCerrada', 'calendario'].forEach((k) => { if (d[k] !== undefined) c[k] = d[k]; }); fake.set('curso_config/general', c); return { ok: true }; }
      return {};
    },
  };
}

async function abrir(b, url, opciones, viewport = { width: 1280, height: 900 }) {
  const ctx = await b.newContext({ viewport });
  const page = await ctx.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('dialog', (d) => (d.type() === 'prompt' ? d.accept(opciones.prompt || '') : d.accept()));
  await page.addInitScript(preparar, opciones);
  await servirRepo(page, { firebaseJs: FIREBASE_JS, gstatic });
  await page.goto(`${BASE}/${url}`);
  await page.waitForTimeout(400);
  return { page, ctx, errores };
}

const desborde = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const llamadas = (page, nombre) => page.evaluate((n) => (window.__llamadas || []).filter((l) => l.nombre === n).map((l) => l.data), nombre);
const botonesOk = (page, sel) => page.evaluate(([s, v]) => [...document.querySelectorAll(s)].filter((b) => b.offsetParent)
  .map((b) => ({ t: b.textContent.trim(), ok: getComputedStyle(b).backgroundColor === v && !/\p{Extended_Pictographic}/u.test(b.textContent) })), [sel, VIOLETA]);

const CONFIG = { curso: '6to A', listaCerrada: false, calendario: { trimestres: [{ nombre: '1.º trimestre', desde: '2026-01-01', hasta: '2026-12-31' }], sinClase: [] } };
const ALUMNO = { uid: 'alu1', email: 'alu1@prueba.test' };
const DOCS_ALUMNO = {
  'users/alu1': { role: 'student', nombres: 'Ana', apellidos: 'Pérez', dni: '30111222', curso: '6to A' },
  'curso_config/general': CONFIG,
  'asistencias/2026-03-04_30111222': { fecha: '2026-03-04', dni: '30111222', uid: 'alu1', estado: 'presente' },
  'asistencias/2026-03-11_30111222': { fecha: '2026-03-11', dni: '30111222', uid: 'alu1', estado: 'ausente' },
};

async function main_ver_asistencia() {
  const b = await abrirNavegador();

  // ───────────── alumno
  for (const [pantalla, viewport] of [['compu', { width: 1280, height: 900 }], ['celular', { width: 390, height: 800 }]]) {
    const { page, ctx, errores } = await abrir(b, 'asistencia.html', { usuario: ALUMNO, docs: DOCS_ALUMNO, numero: '4821' }, viewport);
    const et = `alumno (${pantalla})`;
    check(`${et}: «Esperando al profesor»`, /Esperando al profesor/.test(await page.textContent('#cardEstado')));
    check(`${et}: sin el DNI pedido (ya lo tiene)`, await page.isHidden('#cardDni'));
    check(`${et}: curso y nombre en el subtítulo`, /6to A · Ana Pérez/.test(await page.textContent('#subtitulo')));
    const res = await page.textContent('#miResumen');
    check(`${et}: resumen por trimestre (1 de 2 → 50 %, por debajo del 80 %)`, /1\.º trimestre/.test(res) && /50 %/.test(res) && /1 de 2 clases/.test(res) && /por debajo del 80/.test(res), res);
    check(`${et}: los días con P y A`, (await page.locator('#misDias .chip').count()) === 2);

    await page.evaluate(() => window.__fake.set('asistencia_estado/actual', { abierta: true, fecha: window.__hoy, ronda: 1, vence: Date.now() + 30000 }));
    await page.waitForSelector('#numeroAlumno');
    const cuenta = await page.textContent('#cuentaAlumno');
    check(`${et}: al abrirse, campo y cuenta regresiva`, /^(30|29|28) s$/.test(cuenta), cuenta);
    check(`${et}: botón «Enviar» violeta sin emojis`, (await botonesOk(page, '#btnEnviar')).every((x) => x.ok));
    await page.fill('#numeroAlumno', '1111');
    await page.click('#btnEnviar');
    await page.waitForTimeout(150);
    check(`${et}: número equivocado → quedan 2 intentos`, /quedan 2 intentos/.test(await page.textContent('#msgNumero')));
    await page.fill('#numeroAlumno', '4821');
    await page.click('#btnEnviar');
    await page.waitForTimeout(300);
    const estado = await page.textContent('#cardEstado');
    check(`${et}: número correcto → «Presente» con la hora`, /Presente/.test(estado) && /a las \d{2}:\d{2}/.test(estado), estado);
    check(`${et}: el resumen suma el presente (2 de 3)`, /2 de 3 clases/.test(await page.textContent('#miResumen')));
    const enviados = await llamadas(page, 'asistenciaAlumno');
    check(`${et}: manda solo el número a la función`, enviados.filter((d) => d.accion === 'marcar').every((d) => Object.keys(d).sort().join() === 'accion,numero'));
    check(`${et}: sin desborde`, (await desborde(page)) <= 0);
    check(`${et}: sin errores JS`, errores.length === 0, errores.join(' | '));
    await page.screenshot({ path: path.join(SALIDA, `asistencia_alumno_${pantalla}.png`), fullPage: true });
    await ctx.close();
  }

  // tiempo terminado
  {
    const { page, ctx } = await abrir(b, 'asistencia.html', { usuario: ALUMNO, numero: '4821',
      docs: { ...DOCS_ALUMNO, 'asistencia_estado/actual': { abierta: true, fecha: 'HOY', ronda: 1, vence: 1 } } });
    check('alumno: tiempo terminado → avisar al profesor', /Se terminó el tiempo/.test(await page.textContent('#cardEstado')));
    await ctx.close();
  }
  // sin DNI
  {
    const docs = { ...DOCS_ALUMNO, 'users/alu1': { role: 'student', nombres: 'Ana', apellidos: 'Pérez', curso: '6to A' } };
    const { page, ctx, errores } = await abrir(b, 'asistencia.html', { usuario: ALUMNO, docs, numero: '4821' });
    check('alumno sin DNI: pide el DNI', await page.isVisible('#cardDni') && /Falta tu DNI/.test(await page.textContent('#cardEstado')));
    await page.fill('#dniAlumno', '30.111.222');
    await page.click('#formDni button');
    await page.waitForTimeout(200);
    check('alumno sin DNI: lo guarda y pasa a esperar', await page.isHidden('#cardDni') && /Esperando al profesor/.test(await page.textContent('#cardEstado')) &&
      (await llamadas(page, 'vincularDni'))[0]?.dni === '30.111.222');
    check('alumno sin DNI: sin errores JS', errores.length === 0, errores.join(' | '));
    await ctx.close();
  }
  // sin DNI y sin nombre (cuenta vieja con el perfil vacío)
  {
    const docs = { ...DOCS_ALUMNO, 'users/alu1': { role: 'student', curso: '6to A' } };
    const { page, ctx, errores } = await abrir(b, 'asistencia.html', { usuario: ALUMNO, docs, numero: '4821' });
    check('alumno sin DNI ni nombre: pide nombres, apellidos y DNI', await page.isVisible('#dniNombresAlu') && await page.isVisible('#dniApellidosAlu') && await page.isVisible('#dniAlumno'));
    await page.fill('#dniNombresAlu', 'Viviana');
    await page.fill('#dniApellidosAlu', 'Fuentes');
    await page.fill('#dniAlumno', '23232323');
    await page.click('#formDni button');
    await page.waitForTimeout(200);
    const v = (await llamadas(page, 'vincularDni'))[0];
    check('alumno sin DNI ni nombre: manda el nombre con el DNI', await page.isHidden('#cardDni') && v?.nombre?.nombres === 'Viviana' && v?.nombre?.apellidos === 'Fuentes', JSON.stringify(v));
    check('alumno sin DNI ni nombre: sin errores JS', errores.length === 0, errores.join(' | '));
    await ctx.close();
  }
  // sin sesión
  {
    const { page, ctx } = await abrir(b, 'asistencia.html', { usuario: null, docs: {} });
    check('sin sesión: cartel con «Iniciar sesión» que vuelve a la asistencia', await page.isVisible('#sinSesion') &&
      /volver=\/prueba_filo\/asistencia\.html/.test(await page.getAttribute('#sinSesion a', 'href')));
    await ctx.close();
  }

  // ───────────── docente
  const DOCS_DOCENTE = {
    'curso_config/general': CONFIG,
    'padron/30111222': { dni: '30111222', nombre: 'Pérez, Ana', uid: 'alu1' },
    'padron/40111222': { dni: '40111222', nombre: 'Gómez, Luis', uid: 'alu2' },
    'padron/42000000': { dni: '42000000', nombre: 'Sincuenta, Juan', uid: null },
  };
  for (const [pantalla, viewport] of [['compu', { width: 1280, height: 900 }], ['celular', { width: 390, height: 800 }]]) {
    const { page, ctx, errores } = await abrir(b, 'asistencia.html', { usuario: { uid: 'doc1', admin: true }, docs: DOCS_DOCENTE, prompt: 'BORRAR' }, viewport);
    const et = `docente (${pantalla})`;
    check(`${et}: vista docente`, await page.isVisible('#vistaDocente') && /Vista docente/.test(await page.textContent('#subtitulo')));
    check(`${et}: 3 en la lista, 0 presentes, sin número todavía`, (await page.textContent('#totLista')) === '3' && (await page.textContent('#totPresentes')) === '0' && await page.isHidden('#numeroBox'));
    check(`${et}: la tabla del día lista a los 3 (sin botones antes de abrir)`, (await page.locator('#tablaDia tr').count()) === 4 && (await page.locator('#tablaDia button').count()) === 0);
    await page.click('#btnAbrir');
    await page.waitForTimeout(300);
    check(`${et}: abrir → número grande y cuenta regresiva`, (await page.textContent('#numeroDocente')) === '4821' && /Ronda 1 · quedan (30|29|28) s/.test(await page.textContent('#cuentaDocente')));
    check(`${et}: el botón pasa a «Reabrir con otro número»`, (await page.textContent('#btnAbrir')) === 'Reabrir con otro número');
    await page.evaluate(() => window.__fake.set(`asistencias/${window.__hoy}_30111222`, { fecha: window.__hoy, dni: '30111222', uid: 'alu1', nombre: 'Pérez, Ana', estado: 'presente', hora: { toDate: () => new Date() }, origen: 'numero' }));
    await page.waitForTimeout(100);
    check(`${et}: presentes en vivo`, (await page.textContent('#totPresentes')) === '1' && /Presente \d{2}:\d{2}/.test(await page.textContent('#tablaDia')));
    await page.click('#tablaDia button[data-dni="42000000"]');
    await page.waitForTimeout(150);
    const marc = (await llamadas(page, 'asistenciaDocente')).find((d) => d.accion === 'marcar');
    check(`${et}: «Dar presente» a mano (alumno sin cuenta)`, marc?.dni === '42000000' && marc.estado === 'presente' && marc.fecha && (await page.textContent('#totPresentes')) === '2');
    await page.click('#tablaDia button[data-dni="42000000"]');
    await page.waitForTimeout(150);
    check(`${et}: «Anular» lo vuelve ausente`, (await llamadas(page, 'asistenciaDocente')).filter((d) => d.accion === 'marcar').pop()?.estado === 'ausente');
    await page.click('#btnAbrir');
    await page.waitForTimeout(200);
    check(`${et}: reabrir → otro número, ronda 2`, (await page.textContent('#numeroDocente')) === '7310' && /Ronda 2/.test(await page.textContent('#cuentaDocente')));
    await page.click('#btnCerrar');
    await page.waitForTimeout(200);
    check(`${et}: cerrar (con confirmación) → mensaje`, /1 presentes y 2 ausentes/.test(await page.textContent('#msgDocente')) && await page.isDisabled('#btnCerrar'));
    check(`${et}: con el día cerrado, los que no marcaron figuran ausentes`, (await page.locator('#tablaDia .chip.bad').count()) >= 2);

    // lista del curso
    await page.click('#cardLista summary');
    check(`${et}: lista abierta con botón «Cerrar lista»`, /Lista abierta/.test(await page.textContent('#estadoLista')) && (await page.textContent('#btnLista')) === 'Cerrar lista');
    await page.fill('#textoLista', 'DNI\tAlumno\n43000000\tDemora, Dora\n44.000.000;Tarde, Tito\nbasura');
    check(`${et}: vista previa de la lista pegada`, /2 alumnos listos · revisá la línea 4/.test(await page.textContent('#previaLista')), await page.textContent('#previaLista'));
    await page.click('#btnCargarLista');
    await page.waitForTimeout(200);
    const carga = (await llamadas(page, 'asistenciaDocente')).find((d) => d.accion === 'padronCargar');
    check(`${et}: cargar lista manda los 2 alumnos`, carga?.alumnos?.length === 2 && carga.alumnos[1].dni === '44000000' && carga.alumnos[1].nombre === 'Tarde, Tito', JSON.stringify(carga));
    check(`${et}: la lista se ve con «Quitar» solo para los sin cuenta`, (await page.locator('#tablaLista tr').count()) === 5 && (await page.locator('#tablaLista button[data-quitar]').count()) === 3);
    await page.fill('#agregarDni', '45000000');
    await page.fill('#agregarNombre', 'Nuevo, Nico');
    await page.click('#formAgregar button');
    await page.waitForTimeout(150);
    check(`${et}: agregar un alumno`, /Nuevo, Nico quedó en la lista/.test(await page.textContent('#msgLista')));
    await page.click('#btnLista');
    await page.waitForTimeout(150);
    check(`${et}: cerrar la lista`, /Lista cerrada/.test(await page.textContent('#estadoLista')) && (await page.textContent('#btnLista')) === 'Reabrir lista');

    // calendario
    await page.click('#cardCalendario summary');
    check(`${et}: calendario con 3 trimestres para completar`, (await page.locator('#trimestresEdit [data-tri]').count()) === 3);
    await page.fill('#trimestresEdit [data-tri="1"] [data-campo="desde"]', '2027-06-07');
    await page.fill('#trimestresEdit [data-tri="1"] [data-campo="hasta"]', '2027-09-10');
    await page.fill('#sinClaseFecha', '2027-03-24');
    await page.click('#btnSinClase');
    check(`${et}: miércoles sin clase agregado`, /mié 24\/3/.test(await page.textContent('#sinClaseLista')));
    await page.click('#btnGuardarCal');
    await page.waitForTimeout(150);
    const cal = (await llamadas(page, 'asistenciaDocente')).find((d) => d.accion === 'configurar' && d.calendario)?.calendario;
    check(`${et}: guardar calendario (2 trimestres con fechas y 1 sin clase)`, cal?.trimestres?.length === 2 && cal.trimestres[1].desde === '2027-06-07' && cal.sinClase[0] === '2027-03-24', JSON.stringify(cal));

    // resumen
    await page.click('#cardResumen summary');
    await page.waitForTimeout(200);
    check(`${et}: resumen por alumno`, /Pérez, Ana/.test(await page.textContent('#resumenDocente')) && /100 %/.test(await page.textContent('#resumenDocente')));

    const botones = await botonesOk(page, '#vistaDocente .btn-violeta, header .btn-violeta');
    check(`${et}: botones violetas sin emojis`, botones.length >= 8 && botones.every((x) => x.ok), JSON.stringify(botones.filter((x) => !x.ok)));
    check(`${et}: sin desborde`, (await desborde(page)) <= 0);
    check(`${et}: sin errores JS`, errores.length === 0, errores.join(' | '));
    await page.screenshot({ path: path.join(SALIDA, `asistencia_docente_${pantalla}.png`), fullPage: true });
    await ctx.close();
  }

  // ───────────── inicio: registro con DNI, DNI de cuentas viejas, botón Asistencia
  {
    const { page, ctx, errores } = await abrir(b, 'index.html', { usuario: null, docs: {} });
    check('inicio: el registro pide DNI y no curso', (await page.locator('#regDni').count()) === 1 && (await page.locator('#regCurso').count()) === 0);
    check('inicio: «Recuperá tu cuenta con tu DNI» en el ingreso', (await page.locator('#recuperarDni').count()) === 1);
    await page.click('#openRegister');
    await page.fill('#regNombres', 'Ana');
    await page.fill('#regApellidos', 'Pérez');
    await page.fill('#regFechaNac', '2009-05-05');
    await page.fill('#regNickname', 'anita');
    await page.fill('#regDni', '30111222');
    await page.fill('#regEmail', 'otra@prueba.test');
    await page.fill('#regPass', 'secreta123');
    await page.evaluate(() => { document.getElementById('regTerms').checked = true; });
    await page.click('#regSubmitBtn');
    await page.waitForTimeout(200);
    const err = await page.textContent('#regErrors');
    check('registro: DNI usado → mensaje con email enmascarado y «Recuperar mi cuenta»', /Ese DNI ya tiene cuenta \(al•••@pr•••\.test\)/.test(err) && await page.isVisible('#regRecuperar'), err);
    check('registro: manda el DNI (sin curso)', (await llamadas(page, 'registerStudent'))[0]?.dni === '30111222' && !('curso' in ((await llamadas(page, 'registerStudent'))[0] || {})));
    page.removeAllListeners('dialog');
    page.on('dialog', (d) => d.accept(d.type() === 'prompt' ? d.defaultValue() : undefined));
    await page.click('#regRecuperar');
    await page.waitForTimeout(200);
    check('registro: «Recuperar mi cuenta» pide el email por DNI', (await llamadas(page, 'recuperarPorDni'))[0]?.dni === '30111222');
    check('inicio sin sesión: sin botón «Asistencia»', await page.isHidden('#btnAsistencia'));
    // cuenta vieja sin DNI que ingresa
    await page.evaluate(() => { window.__sinDni = true; window.__usuario = { uid: 'viejo1' }; window.__fake.docs['users/viejo1'] = { role: 'student' };
      document.getElementById('registerModal').style.display = 'none'; document.documentElement.setAttribute('data-logged', '1'); });
    await page.waitForTimeout(300);
    check('cuenta vieja sin DNI: ventana «Cargá tu DNI»', await page.isVisible('#dniModal'));
    check('cuenta vieja sin nombre: pide nombres y apellidos', await page.isVisible('#dniNombres') && await page.isVisible('#dniApellidos'));
    check('con sesión: botón «Asistencia» violeta', await page.isVisible('#btnAsistencia') && (await botonesOk(page, '#btnAsistencia'))[0]?.ok);
    await page.fill('#dniInput', '30999888');
    await page.click('#dniGuardar');
    await page.waitForTimeout(200);
    check('cuenta vieja sin nombre: no guarda sin nombre', await page.isVisible('#dniModal') && (await llamadas(page, 'vincularDni')).length === 0);
    await page.fill('#dniNombres', 'Viviana');
    await page.fill('#dniApellidos', 'Fuentes');
    await page.click('#dniGuardar');
    await page.waitForTimeout(200);
    const v = (await llamadas(page, 'vincularDni'))[0];
    check('cuenta vieja: guarda el DNI con el nombre y cierra la ventana', await page.isHidden('#dniModal') && v?.dni === '30999888' &&
      v?.nombre?.nombres === 'Viviana' && v?.nombre?.apellidos === 'Fuentes', JSON.stringify(v));
    // ver la contraseña mientras se escribe
    await page.evaluate(() => { document.getElementById('loginModal').style.display = 'flex'; });
    await page.fill('#loginPass', 'abc"123');
    await page.click('.ver-pass[data-pass="#loginPass"]');
    check('ingreso: «Mostrar» deja ver la contraseña', await page.getAttribute('#loginPass', 'type') === 'text' && (await page.textContent('.ver-pass[data-pass="#loginPass"]')) === 'Ocultar');
    await page.click('.ver-pass[data-pass="#loginPass"]');
    check('ingreso: «Ocultar» la vuelve a tapar', await page.getAttribute('#loginPass', 'type') === 'password');
    await page.mouse.move(0, 0);   // sin hover (al pasar el mouse se oscurece)
    check('ingreso: botón «Mostrar» violeta y sin emojis', (await botonesOk(page, '.ver-pass[data-pass="#loginPass"]'))[0]?.ok);
    check('inicio: sin errores JS', errores.length === 0, errores.join(' | '));
    await ctx.close();
  }

  await b.close();
  process.exit(fin());
}

main_ver_asistencia().catch((e) => { console.error(e); process.exit(1); });
