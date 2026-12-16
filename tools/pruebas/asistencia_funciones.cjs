/*
 * tools/pruebas/asistencia_funciones.cjs — prueba el DNI, la lista del curso y la asistencia
 * contra los emuladores (Firestore + Auth), sin tocar datos reales.
 *
 * Revisa:
 *  - functions/asistencia.js (con el docente de prueba «docente@prueba.test»):
 *    dniConsultar, dniVincular (un DNI por cuenta, cuenta nueva que se borra si falla, lista
 *    cerrada, nombre de la lista oficial, presentes cargados antes de tener cuenta),
 *    dniRecuperar (email de nueva contraseña en el emulador y límite de pedidos),
 *    asistenciaAlumno (sin DNI, cerrada, número equivocado, 3 intentos por ronda, presente una
 *    sola vez, plazo de 30 s + 5 s) y asistenciaDocente (permisos, abrir, reabrir con otro número,
 *    marcar a mano, cerrar con ausentes, cierre automático de días viejos, lista, calendario,
 *    quitar, fin del ciclo);
 *  - functions/alumnos.js: borrar un alumno libera su DNI;
 *  - firestore.rules (con el email del docente cambiado por el de prueba): el alumno no cambia
 *    curso, DNI ni nombre de la lista; no lee el número, la lista ni la asistencia de otros;
 *    nadie escribe la asistencia desde el navegador; el docente lee todo.
 *
 * Uso:
 *   1) en una terminal:  cd tools/pruebas && npm run emulador
 *   2) en otra:          node tools/pruebas/asistencia_funciones.cjs
 *
 * Versión: v1.0.0 (2026-12-16)
 */
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099';
process.env.GCLOUD_PROJECT = 'demo-filo';
const fs = require('fs');
const path = require('path');
const Module = require('module');

const REPO = path.resolve(__dirname, '../..');
const reqF = Module.createRequire(path.join(REPO, 'functions/package.json'));
const { initializeApp } = reqF('firebase-admin/app');
const { getFirestore, Timestamp } = reqF('firebase-admin/firestore');
const { getAuth } = reqF('firebase-admin/auth');
const { HttpsError } = reqF('firebase-functions/v2/https');
initializeApp({ projectId: 'demo-filo' });
const db = getFirestore();
const authAdmin = getAuth();
const ASIS = require(path.join(REPO, 'functions/asistencia.js'));
const { borrarAlumno } = require(path.join(REPO, 'functions/alumnos.js'));

const DOCENTE_EMAIL = 'docente@prueba.test';
const esAdmin = (a) => a?.token?.email === DOCENTE_EMAIL && a?.token?.email_verified === true;
const logger = { info() {}, warn() {}, error() {} };
const F = ASIS.crearAsistencia({ db, getAuth, HttpsError, logger, esAdmin });

let fallas = 0;
const check = (nombre, ok, detalle = '') => { console.log(ok ? '✅' : '❌', nombre, ok ? '' : detalle); if (!ok) fallas++; };
const docente = { uid: 'docente01', token: { email: DOCENTE_EMAIL, email_verified: true } };
const como = (uid) => ({ uid, token: { email: `${uid.toLowerCase()}@prueba.test`, email_verified: true } });
let ipN = 0;
const llamar = (fn, auth, data, ip) => fn({ auth, data, rawRequest: { ip: ip || `10.0.0.${++ipN % 250}` } });
const fallo = (p) => p.then((r) => ({ code: 'sin error', r }), (e) => ({ code: e.code, message: e.message, details: e.details }));
const leer = async (ruta) => { const s = await db.doc(ruta).get(); return s.exists ? s.data() : null; };
const cuentaExiste = (uid) => authAdmin.getUser(uid).then(() => true, () => false);

const COLECCIONES = ['users', 'sesiones', 'progreso_temas', 'curso_config', ...ASIS.COLECCIONES_CICLO];
async function limpiar() {
  for (const c of COLECCIONES) for (const d of (await db.collection(c).get()).docs) await d.ref.delete();
  const { users } = await authAdmin.listUsers();
  for (const u of users) await authAdmin.deleteUser(u.uid);
  await fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-filo/oobCodes', { method: 'DELETE' }).catch(() => {});
}

async function alumno(uid, apellidos, nombres, { perfil = true } = {}) {
  await authAdmin.createUser({ uid, email: `${uid.toLowerCase()}@prueba.test`, password: 'secreta123' });
  if (perfil) await db.doc(`users/${uid}`).set({ role: 'student', nombres, apellidos, email: `${uid.toLowerCase()}@prueba.test`, curso: '6to A' });
}

async function main_asistencia_funciones() {
  await limpiar();
  const hoy = ASIS.fechaArgentina();

  // ── utilidades
  check('enmascarar email', ASIS.enmascararEmail('juan.perez@gmail.com') === 'ju•••@gm•••.com');
  check('normalizar DNI', ASIS.normalizarDni('30.123.456') === '30123456' && ASIS.normalizarDni('123456') === null && ASIS.normalizarDni('123456789') === null);
  const pl = ASIS.parsearLista('DNI\tApellido y nombre\n1\tPérez, Ana\t30123456\n40.111.222;Gómez Luis\nGarcía, Juan, 41222333\nbasura\n30123456\tRepetido');
  check('lista pegada: 3 alumnos, número de orden fuera, 2 errores', pl.alumnos.length === 3 && pl.alumnos[0].nombre === 'Pérez, Ana' &&
    pl.alumnos[2].dni === '41222333' && pl.alumnos[2].nombre === 'García, Juan' && pl.errores.length === 2, JSON.stringify(pl));
  let errCal = '';
  try { ASIS.validarCalendario({ trimestres: [{ nombre: 'T1', desde: '2027-06-01', hasta: '2027-03-01' }] }); } catch (e) { errCal = e.message; }
  check('calendario: inicio después del fin es inválido', /Revisá las fechas/.test(errCal));

  // ── dniConsultar y dniVincular
  await alumno('alumnoA1', 'Pérez', 'Ana');
  check('consultar: DNI inválido', (await fallo(llamar(F.dniConsultar, undefined, { dni: '12' }))).code === 'invalid-argument');
  check('consultar: DNI libre', (await llamar(F.dniConsultar, undefined, { dni: '30.111.222' })).estado === 'libre');
  const v1 = await llamar(F.dniVincular, como('alumnoA1'), { dni: '30111222', nuevo: true });
  const u1 = await leer('users/alumnoA1');
  check('vincular: guarda DNI y curso en el perfil', v1.ok && u1.dni === '30111222' && u1.curso === '6to A', JSON.stringify(u1));
  const p1 = await leer('padron/30111222');
  check('vincular: el alumno queda en la lista con su nombre', p1?.uid === 'alumnoA1' && p1.nombre === 'Pérez, Ana' && p1.origen === 'registro', JSON.stringify(p1));
  check('vincular: índice dni', (await leer('dni/30111222'))?.uid === 'alumnoA1');
  const usado = await llamar(F.dniConsultar, undefined, { dni: '30111222' });
  check('consultar: DNI usado con email enmascarado', usado.estado === 'usado' && usado.email === 'al•••@pr•••.test', JSON.stringify(usado));

  await alumno('alumnoA2', 'Otro', 'Ana');
  const dup = await fallo(llamar(F.dniVincular, como('alumnoA2'), { dni: '30111222', nuevo: true }));
  check('vincular: DNI de otro → ya tiene cuenta (con email enmascarado)', dup.code === 'already-exists' && dup.details?.motivo === 'usado' && dup.details.email === 'al•••@pr•••.test', JSON.stringify(dup));
  check('vincular fallido de cuenta nueva: se borra la cuenta y el perfil', !(await cuentaExiste('alumnoA2')) && !(await leer('users/alumnoA2')));
  check('el dueño del DNI no se toca', await cuentaExiste('alumnoA1') && (await leer('users/alumnoA1')).dni === '30111222');
  check('vincular: otro DNI a una cuenta que ya tiene → no', (await fallo(llamar(F.dniVincular, como('alumnoA1'), { dni: '30999888' }))).code === 'failed-precondition');
  check('vincular: el mismo DNI otra vez → ok', (await llamar(F.dniVincular, como('alumnoA1'), { dni: '30111222' })).ok === true);
  check('vincular: sin sesión → no', (await fallo(llamar(F.dniVincular, undefined, { dni: '30111223' }))).code === 'unauthenticated');
  check('vincular: el docente no carga DNI', (await fallo(llamar(F.dniVincular, docente, { dni: '30111223' }))).code === 'failed-precondition');

  // ── permisos del docente
  check('alumno no puede usar las funciones del docente', (await fallo(llamar(F.asistenciaDocente, como('alumnoA1'), { accion: 'abrir' }))).code === 'permission-denied');
  check('sin sesión no puede usar las funciones del docente', (await fallo(llamar(F.asistenciaDocente, undefined, { accion: 'abrir' }))).code === 'permission-denied');
  check('email del docente sin verificar no alcanza', (await fallo(llamar(F.asistenciaDocente, { uid: 'x', token: { email: DOCENTE_EMAIL, email_verified: false } }, { accion: 'abrir' }))).code === 'permission-denied');

  // ── lista cerrada
  await llamar(F.asistenciaDocente, docente, { accion: 'configurar', listaCerrada: true });
  check('lista cerrada: DNI que no está → fuera de la lista', (await llamar(F.dniConsultar, undefined, { dni: '45000000' })).estado === 'fuera_de_lista');
  const carga = await llamar(F.asistenciaDocente, docente, { accion: 'padronCargar', alumnos: [{ dni: '40111222', nombre: 'Gómez, Luis' }, { dni: '30111222', nombre: 'PÉREZ, Ana María' }, { dni: '42000000', nombre: 'Sincuenta, Juan' }] });
  check('cargar lista: nuevos y actualizados', carga.nuevos === 2 && carga.actualizados === 1, JSON.stringify(carga));
  check('lista oficial: el nombre de la lista reemplaza y llega al perfil', (await leer('padron/30111222')).nombre === 'PÉREZ, Ana María' &&
    (await leer('padron/30111222')).uid === 'alumnoA1' && (await leer('users/alumnoA1')).nombreLista === 'PÉREZ, Ana María');
  check('lista cerrada: DNI de la lista → libre', (await llamar(F.dniConsultar, undefined, { dni: '40111222' })).estado === 'libre');
  await alumno('alumnoB1', 'Gomez', 'luis');
  await llamar(F.dniVincular, como('alumnoB1'), { dni: '40111222', nuevo: true });
  check('lista cerrada: se registra con el nombre de la lista', (await leer('users/alumnoB1')).nombreLista === 'Gómez, Luis' && (await leer('padron/40111222')).uid === 'alumnoB1');
  await alumno('alumnoC1', 'Fuera', 'Carla');
  const fuera = await fallo(llamar(F.dniVincular, como('alumnoC1'), { dni: '45000000', nuevo: true }));
  check('lista cerrada: DNI que no está → no se registra y se borra la cuenta nueva', fuera.details?.motivo === 'fuera_de_lista' && !(await cuentaExiste('alumnoC1')), JSON.stringify(fuera));
  check('cargar lista inválida → no', (await fallo(llamar(F.asistenciaDocente, docente, { accion: 'padronCargar', alumnos: [{ dni: '1', nombre: 'x' }] }))).code === 'invalid-argument');
  await llamar(F.asistenciaDocente, docente, { accion: 'configurar', listaCerrada: false });

  // ── asistencia
  await alumno('alumnoSinDni', 'Sin', 'Dni');
  check('marcar: sin DNI → pide el DNI', (await fallo(llamar(F.asistenciaAlumno, como('alumnoSinDni'), { accion: 'marcar', numero: '1234' }))).details?.motivo === 'sin_dni');
  check('marcar: cerrada → esperar al profesor', (await fallo(llamar(F.asistenciaAlumno, como('alumnoA1'), { accion: 'marcar', numero: '1234' }))).details?.motivo === 'cerrada');
  check('marcar: número inválido', (await fallo(llamar(F.asistenciaAlumno, como('alumnoA1'), { accion: 'marcar', numero: '12a4' }))).code === 'invalid-argument');
  const est = await llamar(F.asistenciaAlumno, como('alumnoA1'), { accion: 'estado' });
  check('estado: hora del servidor y fecha', Math.abs(est.ahora - Date.now()) < 5000 && est.hoy === hoy);

  // un día viejo que quedó abierto se cierra al abrir hoy
  await db.doc('asistencia_dias/2026-01-07').set({ fecha: '2026-01-07', cerrada: false, rondas: 1 });
  const r1 = await llamar(F.asistenciaDocente, docente, { accion: 'abrir' });
  check('abrir: número de 4 cifras, ronda 1, 30 s', /^\d{4}$/.test(r1.numero) && r1.ronda === 1 && r1.vence - r1.ahora === 30000 && r1.fecha === hoy, JSON.stringify(r1));
  const estado = await leer('asistencia_estado/actual');
  check('el estado público no tiene el número', estado.abierta === true && estado.fecha === hoy && !('numero' in estado) && !JSON.stringify(estado).includes(r1.numero));
  check('abrir: el día viejo abierto quedó cerrado con ausentes', (await leer('asistencia_dias/2026-01-07')).cerrada === true && (await leer('asistencias/2026-01-07_30111222'))?.estado === 'ausente');
  const otro = r1.numero === '1111' ? '2222' : '1111';
  const mal = await llamar(F.asistenciaAlumno, como('alumnoA1'), { accion: 'marcar', numero: otro });
  check('marcar: número equivocado → quedan 2', mal.ok === false && mal.quedan === 2, JSON.stringify(mal));
  const bien = await llamar(F.asistenciaAlumno, como('alumnoA1'), { accion: 'marcar', numero: r1.numero });
  const reg1 = await leer(`asistencias/${hoy}_30111222`);
  check('marcar: número correcto → presente con hora del servidor', bien.ok && reg1?.estado === 'presente' && reg1.hora instanceof Timestamp && reg1.uid === 'alumnoA1' && reg1.origen === 'numero', JSON.stringify(reg1));
  check('marcar otra vez: ya estaba (un solo presente por día)', (await llamar(F.asistenciaAlumno, como('alumnoA1'), { accion: 'marcar', numero: r1.numero })).yaEstaba === true &&
    (await db.collection('asistencias').where('fecha', '==', hoy).where('dni', '==', '30111222').get()).size === 1);
  for (let i = 0; i < 3; i++) await llamar(F.asistenciaAlumno, como('alumnoB1'), { accion: 'marcar', numero: otro });
  const agotado = await fallo(llamar(F.asistenciaAlumno, como('alumnoB1'), { accion: 'marcar', numero: r1.numero }));
  check('marcar: después de 3 errores no acepta ni el correcto', agotado.details?.motivo === 'intentos' && !(await leer(`asistencias/${hoy}_40111222`)), JSON.stringify(agotado));

  const r2 = await llamar(F.asistenciaDocente, docente, { accion: 'abrir' });
  check('reabrir: ronda 2 con otro número, sin borrar los presentes', r2.ronda === 2 && r2.numero !== r1.numero && (await leer(`asistencias/${hoy}_30111222`)).estado === 'presente');
  check('reabrir: el número viejo ya no sirve', (await llamar(F.asistenciaAlumno, como('alumnoB1'), { accion: 'marcar', numero: r1.numero === r2.numero ? otro : r1.numero })).ok === false);
  check('reabrir: intentos nuevos y el número nuevo sirve', (await llamar(F.asistenciaAlumno, como('alumnoB1'), { accion: 'marcar', numero: r2.numero })).ok === true);

  // plazo: 30 s + 5 s de tolerancia
  await alumno('alumnoD1', 'Demora', 'Dora');
  await llamar(F.asistenciaDocente, docente, { accion: 'padronCargar', alumnos: [{ dni: '43000000', nombre: 'Demora, Dora' }, { dni: '44000000', nombre: 'Tarde, Tito' }] });
  await llamar(F.dniVincular, como('alumnoD1'), { dni: '43000000' });
  await alumno('alumnoT1', 'Tarde', 'Tito');
  await llamar(F.dniVincular, como('alumnoT1'), { dni: '44000000' });
  await db.doc(`asistencia_secreto/${hoy}`).update({ vence: Date.now() - 3000 });
  check('plazo: 3 s tarde entra por la tolerancia', (await llamar(F.asistenciaAlumno, como('alumnoD1'), { accion: 'marcar', numero: r2.numero })).ok === true);
  await db.doc(`asistencia_secreto/${hoy}`).update({ vence: Date.now() - 6000 });
  check('plazo: 6 s tarde → se terminó el tiempo', (await fallo(llamar(F.asistenciaAlumno, como('alumnoT1'), { accion: 'marcar', numero: r2.numero }))).details?.motivo === 'vencida');

  // a mano: alumno sin cuenta, y después se registra
  check('a mano: día sin asistencia → no', (await fallo(llamar(F.asistenciaDocente, docente, { accion: 'marcar', fecha: '2026-02-04', dni: '42000000', estado: 'presente' }))).code === 'failed-precondition');
  check('a mano: DNI fuera de la lista → no', (await fallo(llamar(F.asistenciaDocente, docente, { accion: 'marcar', dni: '49999999', estado: 'presente' }))).code === 'not-found');
  await llamar(F.asistenciaDocente, docente, { accion: 'marcar', dni: '42000000', estado: 'presente' });
  const manual = await leer(`asistencias/${hoy}_42000000`);
  check('a mano: presente a un alumno sin cuenta', manual?.estado === 'presente' && manual.uid === null && manual.origen === 'docente');
  await alumno('alumnoS1', 'Sincuenta', 'Juan');
  await llamar(F.dniVincular, como('alumnoS1'), { dni: '42000000' });
  check('al registrarse, sus presentes anteriores quedan a su nombre', (await leer(`asistencias/${hoy}_42000000`)).uid === 'alumnoS1');

  // cerrar
  const cierre = await llamar(F.asistenciaDocente, docente, { accion: 'cerrar' });
  const ausT = await leer(`asistencias/${hoy}_44000000`);
  check('cerrar: los que no marcaron quedan ausentes', ausT?.estado === 'ausente' && ausT.origen === 'cierre' && cierre.presentes === 4 && cierre.ausentes === 1, JSON.stringify(cierre));
  check('cerrar: el día queda cerrado y la asistencia no abierta', (await leer(`asistencia_dias/${hoy}`)).cerrada === true && (await leer('asistencia_estado/actual')).abierta === false);
  check('marcar después de cerrar → no', (await fallo(llamar(F.asistenciaAlumno, como('alumnoT1'), { accion: 'marcar', numero: r2.numero }))).details?.motivo === 'cerrada');
  await llamar(F.asistenciaDocente, docente, { accion: 'marcar', dni: '30111222', estado: 'ausente' });
  await llamar(F.asistenciaDocente, docente, { accion: 'marcar', dni: '44000000', estado: 'presente' });
  const dia = await leer(`asistencia_dias/${hoy}`);
  check('anular y dar presente a mano después de cerrar (recuenta el día)', (await leer(`asistencias/${hoy}_30111222`)).estado === 'ausente' &&
    (await leer(`asistencias/${hoy}_44000000`)).estado === 'presente' && dia.presentes === 4 && dia.ausentes === 1, JSON.stringify(dia));

  // calendario y curso
  check('calendario inválido → no', (await fallo(llamar(F.asistenciaDocente, docente, { accion: 'configurar', calendario: { trimestres: [{ nombre: 'T1', desde: '2027-06-01', hasta: '2027-03-01' }] } }))).code === 'invalid-argument');
  check('curso «Docente» → no', (await fallo(llamar(F.asistenciaDocente, docente, { accion: 'configurar', curso: 'Docente' }))).code === 'invalid-argument');
  const conf = await llamar(F.asistenciaDocente, docente, { accion: 'configurar', curso: '6to A', calendario: { trimestres: [{ nombre: '1.º trimestre', desde: '2027-03-03', hasta: '2027-06-04' }], sinClase: ['2027-03-24', '2027-03-24'] } });
  check('calendario: se guarda (sin fechas repetidas)', conf.calendario.trimestres.length === 1 && conf.calendario.sinClase.length === 1 && (await leer('curso_config/general')).calendario.trimestres[0].desde === '2027-03-03');

  // quitar de la lista
  check('quitar: con cuenta → no', (await fallo(llamar(F.asistenciaDocente, docente, { accion: 'padronQuitar', dni: '30111222' }))).code === 'failed-precondition');
  await llamar(F.asistenciaDocente, docente, { accion: 'padronCargar', alumnos: [{ dni: '41999999', nombre: 'Error, Tipeo' }] });
  await llamar(F.asistenciaDocente, docente, { accion: 'cerrar' });
  const q = await llamar(F.asistenciaDocente, docente, { accion: 'padronQuitar', dni: '41999999' });
  check('quitar: sin cuenta → sale de la lista con su asistencia', !(await leer('padron/41999999')) && !(await leer(`asistencias/${hoy}_41999999`)) && q.asistenciasBorradas === 1);

  // recuperar por DNI
  const rec = await llamar(F.dniRecuperar, undefined, { dni: '30111222' }, '10.9.9.1');
  const codes = await (await fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-filo/oobCodes')).json();
  check('recuperar: manda el email de nueva contraseña a la cuenta del DNI', rec.enviado && rec.email === 'al•••@pr•••.test' &&
    (codes.oobCodes || []).some((c) => c.email === 'alumnoa1@prueba.test' && c.requestType === 'PASSWORD_RESET'), JSON.stringify(rec));
  check('recuperar: DNI sin cuenta → no envía', (await llamar(F.dniRecuperar, undefined, { dni: '39999999' }, '10.9.9.2')).enviado === false);
  await llamar(F.dniRecuperar, undefined, { dni: '30111222' }, '10.9.9.3');
  await llamar(F.dniRecuperar, undefined, { dni: '30111222' }, '10.9.9.4');
  check('recuperar: más de 3 por hora para el mismo DNI → esperar', (await fallo(llamar(F.dniRecuperar, undefined, { dni: '30111222' }, '10.9.9.5'))).code === 'resource-exhausted');

  // borrar un alumno libera su DNI
  await borrarAlumno(db, authAdmin, 'alumnoB1');
  check('borrar alumno: el DNI queda libre y en la lista sin cuenta', !(await leer('dni/40111222')) && (await leer('padron/40111222')).uid === null &&
    (await llamar(F.dniConsultar, undefined, { dni: '40111222' })).estado === 'libre');

  // fin del ciclo
  check('fin del ciclo sin BORRAR → no', (await fallo(llamar(F.asistenciaDocente, docente, { accion: 'finCiclo' }))).code === 'invalid-argument');
  const fin = await llamar(F.asistenciaDocente, docente, { accion: 'finCiclo', confirmar: 'BORRAR' });
  let vacias = true;
  for (const c of ASIS.COLECCIONES_CICLO) if ((await db.collection(c).get()).size) vacias = false;
  const cfin = await leer('curso_config/general');
  check('fin del ciclo: borra asistencia, lista y DNI; lista abierta y calendario vacío', vacias && fin.borrados.padron > 0 &&
    cfin.listaCerrada === false && cfin.calendario.trimestres.length === 0 && cfin.curso === '6to A', JSON.stringify(fin));
  check('fin del ciclo: los perfiles no se tocan', !!(await leer('users/alumnoA1')));

  await reglas();
  await limpiar();
  console.log(fallas ? `\n${fallas} FALLA(S)` : '\nTODO OK');
  process.exit(fallas ? 1 : 0);
}

// ─────────────────────────── reglas
async function reglas() {
  const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
  const { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs } = require('firebase/firestore');
  const texto = fs.readFileSync(path.join(REPO, 'firestore.rules'), 'utf8')
    .replace(/request\.auth\.token\.email == "[^"]+"/, `request.auth.token.email == "${DOCENTE_EMAIL}"`);
  check('reglas: se reemplazó el email del docente por el de prueba', texto.includes(DOCENTE_EMAIL));
  const env = await initializeTestEnvironment({ projectId: 'demo-filo-reglas', firestore: { rules: texto, host: '127.0.0.1', port: 8080 } });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const d = ctx.firestore();
    await setDoc(doc(d, 'users/alu1'), { role: 'student', email: 'alu1@prueba.test', curso: '6to A', dni: '30111222', nombres: 'Ana', lastLogin: 1 });
    await setDoc(doc(d, 'users/alu2'), { role: 'student', email: 'alu2@prueba.test', curso: '6to A', dni: null });
    await setDoc(doc(d, 'asistencias/2027-03-03_30111222'), { uid: 'alu1', dni: '30111222', estado: 'presente', fecha: '2027-03-03' });
    await setDoc(doc(d, 'asistencias/2027-03-03_40000000'), { uid: 'alu9', dni: '40000000', estado: 'ausente', fecha: '2027-03-03' });
    await setDoc(doc(d, 'padron/30111222'), { dni: '30111222', nombre: 'Pérez, Ana', uid: 'alu1' });
    await setDoc(doc(d, 'asistencia_secreto/2027-03-03'), { numero: '1234' });
    await setDoc(doc(d, 'asistencia_estado/actual'), { abierta: true, fecha: '2027-03-03', vence: 1 });
    await setDoc(doc(d, 'asistencia_dias/2027-03-03'), { cerrada: false });
    await setDoc(doc(d, 'curso_config/general'), { curso: '6to A' });
    await setDoc(doc(d, 'dni/30111222'), { uid: 'alu1' });
    await setDoc(doc(d, 'asistencia_intentos/x'), { uid: 'alu1', n: 1 });
  });
  const tok = (uid) => ({ email: `${uid}@prueba.test`, email_verified: true });
  const a1 = env.authenticatedContext('alu1', tok('alu1')).firestore();
  const a2 = env.authenticatedContext('alu2', tok('alu2')).firestore();
  const a3 = env.authenticatedContext('alu3', tok('alu3')).firestore();
  const doc_ = env.authenticatedContext('doc1', { email: DOCENTE_EMAIL, email_verified: true }).firestore();
  const nadie = env.unauthenticatedContext().firestore();
  const ok = async (n, p) => { try { await assertSucceeds(p); check(`reglas: ${n}`, true); } catch (e) { check(`reglas: ${n}`, false, e.message); } };
  const no = async (n, p) => { try { await assertFails(p); check(`reglas: ${n}`, true); } catch (e) { check(`reglas: ${n}`, false, e.message); } };

  await ok('el alumno lee su asistencia', getDoc(doc(a1, 'asistencias/2027-03-03_30111222')));
  await no('el alumno no lee la asistencia de otro', getDoc(doc(a1, 'asistencias/2027-03-03_40000000')));
  await ok('el alumno consulta sus asistencias (uid)', getDocs(query(collection(a1, 'asistencias'), where('uid', '==', 'alu1'))));
  await no('el alumno no consulta todas las asistencias', getDocs(collection(a1, 'asistencias')));
  await no('el alumno no lee el número', getDoc(doc(a1, 'asistencia_secreto/2027-03-03')));
  await no('el alumno no lee la lista del curso', getDoc(doc(a1, 'padron/30111222')));
  await no('el alumno no lee el índice de DNI', getDoc(doc(a1, 'dni/30111222')));
  await no('el alumno no lee los intentos', getDoc(doc(a1, 'asistencia_intentos/x')));
  await ok('el alumno lee el estado (abierta y vence)', getDoc(doc(a1, 'asistencia_estado/actual')));
  await ok('el alumno lee los días y la configuración', Promise.all([getDoc(doc(a1, 'asistencia_dias/2027-03-03')), getDoc(doc(a1, 'curso_config/general'))]));
  await no('sin sesión no lee el estado', getDoc(doc(nadie, 'asistencia_estado/actual')));
  await no('el alumno no escribe su asistencia', setDoc(doc(a1, 'asistencias/2027-03-10_30111222'), { uid: 'alu1', estado: 'presente' }));
  await no('el alumno no abre la asistencia', setDoc(doc(a1, 'asistencia_estado/actual'), { abierta: true }));
  await no('el alumno no se agrega a la lista', setDoc(doc(a1, 'padron/39999999'), { uid: 'alu1' }));
  await no('el alumno no cambia la configuración', setDoc(doc(a1, 'curso_config/general'), { listaCerrada: false }));
  await no('el docente tampoco escribe desde el navegador (todo por la función)', setDoc(doc(doc_, 'asistencias/2027-03-10_1'), { uid: 'x' }));
  await ok('el docente lee el número, la lista y todas las asistencias', Promise.all([getDoc(doc(doc_, 'asistencia_secreto/2027-03-03')),
    getDoc(doc(doc_, 'padron/30111222')), getDocs(collection(doc_, 'asistencias'))]));
  await no('el alumno no cambia su curso', updateDoc(doc(a1, 'users/alu1'), { curso: '6to B' }));
  await no('el alumno no cambia su DNI', updateDoc(doc(a1, 'users/alu1'), { dni: '30111223' }));
  await no('el alumno sin DNI no se lo pone solo', updateDoc(doc(a2, 'users/alu2'), { dni: '30111224' }));
  await no('el alumno no cambia el nombre de la lista', updateDoc(doc(a1, 'users/alu1'), { nombreLista: 'Otro' }));
  await ok('el alumno actualiza su último ingreso', updateDoc(doc(a1, 'users/alu1'), { lastLogin: 2 }));
  const nuevo = { role: 'student', email: 'alu3@prueba.test', curso: '6to A', nombres: 'Nuevo' };
  await no('perfil nuevo con DNI → no (lo pone la función)', setDoc(doc(a3, 'users/alu3'), { ...nuevo, dni: '30111225' }));
  await no('perfil nuevo como Docente → no', setDoc(doc(a3, 'users/alu3'), { ...nuevo, curso: 'Docente' }));
  await no('perfil nuevo con rol admin → no', setDoc(doc(a3, 'users/alu3'), { ...nuevo, role: 'admin' }));
  await ok('perfil nuevo de alumno → sí', setDoc(doc(a3, 'users/alu3'), nuevo));
  await env.clearFirestore();
  await env.cleanup();
}

main_asistencia_funciones().catch((e) => { console.error(e); process.exit(1); });
