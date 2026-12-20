/*
 * tools/pruebas/shorts_reglas.cjs — reglas de Firestore del short filosófico (ficha mínima,
 * firestore.rules v1.5.0) contra el emulador, con el email del docente cambiado por uno de prueba.
 *
 * Revisa:
 *  - el alumno crea su ficha solo con su uid, el id «uid_tema», la unidad, estado «entregado»,
 *    alcance «curso», motivo vacío, las dos casillas, los largos y los compañeros opcionales (hasta 2 uids, sin el propio); no se marca hecho ni escala
 *    solo; no escribe la ficha de otro ni campos de más (videoId, revisado…);
 *  - al corregirla vuelve a «entregado», conserva el alcance y la fecha de creación; una vez
 *    hecha ya no la edita; un short de la versión vieja («pendiente») se puede pasar a la nueva;
 *  - el docente solo cambia estado (entregado, hecho, cambios), motivo, alcance (curso, escuela,
 *    redes) y revisado; puede escalar un short viejo «aprobado» sin tocar el estado;
 *  - lectura: el propio y el docente; uno ajeno no (aunque esté hecho); la consulta de los propios
 *    (claquetas) sí y la de todos no; sin sesión, nada; nadie borra;
 *  - reacciones_shorts quedó bloqueada.
 *
 * Uso:
 *   1) en una terminal:  cd tools/pruebas && npm run emulador
 *   2) en otra:          node tools/pruebas/shorts_reglas.cjs
 *
 * Versión: v2.2.0 (2026-12-20) — compañeros del grupo: lista de hasta 2 uids, sin el propio
 * v2.1.0 (2026-12-20) — compañeros del grupo opcional (hasta 120 caracteres)
 * v2.0.0 (2026-12-20) — ficha mínima con unidad, casillas y alcance; sin reacciones
 * v1.0.0 (2026-12-19)
 */
const fs = require('fs');
const path = require('path');
const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, query, where, getDocs, serverTimestamp, Timestamp } = require('firebase/firestore');

const REPO = path.resolve(__dirname, '../..');
const DOCENTE_EMAIL = 'docente@prueba.test';
let fallas = 0;
const check = (n, ok, det = '') => { console.log(ok ? '✅' : '❌', n, det); if (!ok) fallas++; };

const FICHA = (uid, tema = 'etica_kant', extra = {}) => ({
  uid, tema, unidad: 'UNIDAD_III', titulo: 'La dignidad no tiene precio',
  idea: 'Kant dice que las personas tienen dignidad y no precio: nunca hay que usarlas solo como un medio.',
  foco: 'la dignidad', compartido: true, consentimiento: true,
  estado: 'entregado', alcance: 'curso', motivo: '', creado: serverTimestamp(), actualizado: serverTimestamp(), ...extra
});

async function main_shorts_reglas() {
  const texto = fs.readFileSync(path.join(REPO, 'firestore.rules'), 'utf8')
    .replace(/request\.auth\.token\.email == "[^"]+"/, `request.auth.token.email == "${DOCENTE_EMAIL}"`);
  check('se reemplazó el email del docente por el de prueba', texto.includes(DOCENTE_EMAIL));
  const env = await initializeTestEnvironment({ projectId: 'demo-filo-shorts', firestore: { rules: texto, host: '127.0.0.1', port: 8080 } });
  await env.clearFirestore();
  const viejo = Timestamp.fromMillis(Date.now() - 86400000);
  const VIEJA = (uid, estado) => ({ uid, tema: 'etica_kant', videoId: 'iR3IIIZZWbE', url: 'https://youtube.com/shorts/iR3IIIZZWbE', titulo: 'Viejo',
    autor: 'Ana', idea: 'x'.repeat(90), valor: 'dignidad', ejemplo: 'y'.repeat(30), ia: 'z'.repeat(30), sinRostro: true, canal: false,
    estado, motivo: '', creado: viejo, actualizado: viejo });
  await env.withSecurityRulesDisabled(async (ctx) => {
    const d = ctx.firestore();
    await setDoc(doc(d, 'shorts/alu2_etica_kant'), { ...FICHA('alu2'), creado: viejo, actualizado: viejo, estado: 'hecho' });
    await setDoc(doc(d, 'shorts/alu3_etica_kant'), { ...FICHA('alu3'), creado: viejo, actualizado: viejo });
    await setDoc(doc(d, 'shorts/alu5_etica_kant'), { ...FICHA('alu5'), creado: viejo, actualizado: viejo, estado: 'cambios', alcance: 'escuela', motivo: 'Falta la idea.' });
    await setDoc(doc(d, 'shorts/alu6_etica_kant'), VIEJA('alu6', 'pendiente'));
    await setDoc(doc(d, 'shorts/alu7_etica_kant'), VIEJA('alu7', 'aprobado'));
    await setDoc(doc(d, 'reacciones_shorts/alu2_etica_kant__alu1__pensar'), { uid: 'alu1', shortId: 'alu2_etica_kant', de: 'alu2', tema: 'etica_kant', tipo: 'pensar' });
  });
  const tok = (uid) => ({ email: `${uid}@prueba.test`, email_verified: true });
  const ctxDe = (uid) => env.authenticatedContext(uid, tok(uid)).firestore();
  const [a1, a2, a5, a6, a7] = ['alu1', 'alu2', 'alu5', 'alu6', 'alu7'].map(ctxDe);
  const doc_ = env.authenticatedContext('doc1', { email: DOCENTE_EMAIL, email_verified: true }).firestore();
  const nadie = env.unauthenticatedContext().firestore();
  const ok = async (n, p) => { try { await assertSucceeds(p); check(n, true); } catch (e) { check(n, false, e.message); } };
  const no = async (n, p) => { try { await assertFails(p); check(n, true); } catch (e) { check(n, false, e.message); } };
  const mio = (extra) => setDoc(doc(a1, 'shorts/alu1_etica_kant'), FICHA('alu1', 'etica_kant', extra));

  // ---------- Crear ----------
  await no('no se marca hecho solo al crearla', mio({ estado: 'hecho' }));
  await no('no escala solo (alcance escuela)', mio({ alcance: 'escuela' }));
  await no('sin «lo compartí», no', mio({ compartido: false }));
  await no('sin «aceptaron aparecer», no', mio({ consentimiento: false }));
  await no('unidad inventada, no', mio({ unidad: 'UNIDAD_IV' }));
  await no('idea muy corta, no', mio({ idea: 'Corta.' }));
  await no('sin foco, no', mio({ foco: '' }));
  await no('no escribe el motivo del docente', mio({ motivo: 'ok' }));
  await no('campos de más (enlace de video), no', mio({ videoId: 'iR3IIIZZWbE' }));
  await no('campos de más (revisado), no', mio({ revisado: serverTimestamp() }));
  await no('no crea la ficha de otro', setDoc(doc(a1, 'shorts/alu4_etica_kant'), FICHA('alu4')));
  await no('el id tiene que ser «uid_tema»', setDoc(doc(a1, 'shorts/alu1_hedonismo'), FICHA('alu1')));
  await no('más de 2 compañeros, no', mio({ companeros: ['alu2', 'alu3', 'alu5'] }));
  await no('ponerse a sí mismo como compañero, no', mio({ companeros: ['alu1'] }));
  await no('compañeros que no son una lista, no', mio({ companeros: 'alu2' }));
  await ok('el alumno crea su ficha «entregado» (sin compañeros)', mio());
  await ok('lee la suya', getDoc(doc(a1, 'shorts/alu1_etica_kant')));

  // ---------- Corregir ----------
  let creado = null;
  await env.withSecurityRulesDisabled(async (ctx) => { creado = (await getDoc(doc(ctx.firestore(), 'shorts/alu1_etica_kant'))).data().creado; });
  await ok('la corrige (vuelve a entregado, conserva la creación)', mio({ titulo: 'Personas, no cosas', creado }));
  await ok('la corrige con 2 compañeros del grupo', mio({ companeros: ['alu2', 'alu3'], creado }));
  await ok('la lista de compañeros puede quedar vacía', mio({ companeros: [], creado }));
  await no('al corregir no cambia la fecha de creación', mio({ creado: viejo }));
  await no('no cambia su estado a hecho', updateDoc(doc(a1, 'shorts/alu1_etica_kant'), { estado: 'hecho' }));
  await no('no cambia su alcance', updateDoc(doc(a1, 'shorts/alu1_etica_kant'), { alcance: 'redes' }));
  await no('al corregir no puede bajar el alcance que puso el docente', setDoc(doc(a5, 'shorts/alu5_etica_kant'), FICHA('alu5', 'etica_kant', { creado: viejo })));
  await ok('al corregir conserva el alcance que puso el docente', setDoc(doc(a5, 'shorts/alu5_etica_kant'), FICHA('alu5', 'etica_kant', { creado: viejo, alcance: 'escuela' })));
  await no('una vez hecha, el alumno ya no la edita', setDoc(doc(a2, 'shorts/alu2_etica_kant'), FICHA('alu2', 'etica_kant', { creado: viejo })));
  await ok('un short viejo «pendiente» se pasa a la ficha nueva', setDoc(doc(a6, 'shorts/alu6_etica_kant'), FICHA('alu6', 'etica_kant', { creado: viejo })));
  await no('un short viejo «aprobado» (hecho) ya no se edita', setDoc(doc(a7, 'shorts/alu7_etica_kant'), FICHA('alu7', 'etica_kant', { creado: viejo })));

  // ---------- Docente ----------
  const rev = (extra) => updateDoc(doc(doc_, 'shorts/alu1_etica_kant'), { ...extra, revisado: serverTimestamp() });
  await no('el docente no cambia la ficha', rev({ titulo: 'Otro título' }));
  await no('el docente no pone un estado inventado', rev({ estado: 'genial' }));
  await no('el docente no pone un alcance inventado', rev({ alcance: 'mundo' }));
  await ok('el docente pide cambios con motivo', rev({ estado: 'cambios', motivo: 'Falta el valor.' }));
  await ok('el docente lo marca como hecho', rev({ estado: 'hecho', motivo: '' }));
  await ok('el docente lo escala a la escuela', rev({ alcance: 'escuela' }));
  await ok('el docente lo escala a las redes', rev({ alcance: 'redes' }));
  await ok('el docente escala un short viejo «aprobado» sin tocar el estado', updateDoc(doc(doc_, 'shorts/alu7_etica_kant'), { alcance: 'escuela', revisado: serverTimestamp() }));
  await ok('el docente lee una ficha ajena', getDoc(doc(doc_, 'shorts/alu3_etica_kant')));
  await ok('el docente consulta todas', getDocs(collection(doc_, 'shorts')));
  await no('otro alumno no marca hecho', updateDoc(doc(a2, 'shorts/alu3_etica_kant'), { estado: 'hecho' }));

  // ---------- Lectura ----------
  await no('un alumno no lee un short ajeno hecho', getDoc(doc(a1, 'shorts/alu2_etica_kant')));
  await no('un alumno no lee un short ajeno entregado', getDoc(doc(a1, 'shorts/alu3_etica_kant')));
  await ok('consulta los suyos (claquetas)', getDocs(query(collection(a1, 'shorts'), where('uid', '==', 'alu1'))));
  await no('no consulta los del tema', getDocs(query(collection(a1, 'shorts'), where('tema', '==', 'etica_kant'))));
  await no('no consulta los hechos de todos', getDocs(query(collection(a1, 'shorts'), where('estado', '==', 'hecho'))));
  await no('sin sesión no se lee nada', getDoc(doc(nadie, 'shorts/alu1_etica_kant')));
  await no('nadie borra un short', deleteDoc(doc(a1, 'shorts/alu1_etica_kant')));

  // ---------- Reacciones (ya no existen) ----------
  await no('reacciones_shorts: no se lee', getDoc(doc(a1, 'reacciones_shorts/alu2_etica_kant__alu1__pensar')));
  await no('reacciones_shorts: no se crea', setDoc(doc(a1, 'reacciones_shorts/alu3_etica_kant__alu1__pensar'), { uid: 'alu1', shortId: 'alu3_etica_kant', de: 'alu3', tema: 'etica_kant', tipo: 'pensar', ts: serverTimestamp() }));

  await env.cleanup();
  console.log(fallas ? `\n${fallas} FALLA(S)` : '\nTODO OK');
  process.exit(fallas ? 1 : 0);
}

main_shorts_reglas().catch((e) => { console.error(e); process.exit(1); });
