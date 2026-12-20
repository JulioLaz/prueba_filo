/*
 * tools/pruebas/shorts_reglas.cjs — reglas de Firestore de los shorts filosóficos
 * (firestore.rules v1.4.0) contra el emulador, con el email del docente cambiado por uno de prueba.
 *
 * Revisa:
 *  - el alumno crea su short solo con su uid, el id «uid_tema», estado «pendiente», motivo vacío,
 *    la declaración «sin rostro» y los largos de la ficha; no puede aprobarse solo ni escribir
 *    el short de otro; al corregirlo vuelve a «pendiente» y no cambia la fecha de creación;
 *  - el docente solo cambia estado, motivo y revisado (no la ficha);
 *  - lectura: el propio, el docente y los aprobados; un pendiente ajeno no; la galería (tema +
 *    aprobado) sí y la consulta de todo no;
 *  - reacciones: solo en un short aprobado ajeno, con el id «shortId__uid__tipo» y tipos válidos;
 *    cada uno borra solo las suyas; no se reacciona al propio ni a uno pendiente; sin sesión, nada.
 *
 * Uso:
 *   1) en una terminal:  cd tools/pruebas && npm run emulador
 *   2) en otra:          node tools/pruebas/shorts_reglas.cjs
 *
 * Versión: v1.0.0 (2026-12-19)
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
  uid, tema, videoId: 'iR3IIIZZWbE', url: 'https://youtube.com/shorts/iR3IIIZZWbE', titulo: 'La dignidad no tiene precio',
  autor: 'Ana', idea: 'Kant dice que las personas tienen dignidad y no precio: nunca hay que usar a alguien solo como un medio para algo.',
  valor: 'dignidad', ejemplo: 'Cuando un amigo te cuenta un secreto, no lo usás para quedar bien con otros.',
  ia: 'La IA hizo la voz y las imágenes; yo escribí el guion y elegí la idea.', sinRostro: true, canal: false,
  estado: 'pendiente', motivo: '', creado: serverTimestamp(), actualizado: serverTimestamp(), ...extra
});

async function main_shorts_reglas() {
  const texto = fs.readFileSync(path.join(REPO, 'firestore.rules'), 'utf8')
    .replace(/request\.auth\.token\.email == "[^"]+"/, `request.auth.token.email == "${DOCENTE_EMAIL}"`);
  check('se reemplazó el email del docente por el de prueba', texto.includes(DOCENTE_EMAIL));
  const env = await initializeTestEnvironment({ projectId: 'demo-filo-shorts', firestore: { rules: texto, host: '127.0.0.1', port: 8080 } });
  await env.clearFirestore();
  const viejo = Timestamp.fromMillis(Date.now() - 86400000);
  await env.withSecurityRulesDisabled(async (ctx) => {
    const d = ctx.firestore();
    await setDoc(doc(d, 'shorts/alu2_etica_kant'), { ...FICHA('alu2'), creado: viejo, actualizado: viejo, estado: 'aprobado' });
    await setDoc(doc(d, 'shorts/alu3_etica_kant'), { ...FICHA('alu3'), creado: viejo, actualizado: viejo, estado: 'pendiente' });
  });
  const tok = (uid) => ({ email: `${uid}@prueba.test`, email_verified: true });
  const a1 = env.authenticatedContext('alu1', tok('alu1')).firestore();
  const a2 = env.authenticatedContext('alu2', tok('alu2')).firestore();
  const doc_ = env.authenticatedContext('doc1', { email: DOCENTE_EMAIL, email_verified: true }).firestore();
  const nadie = env.unauthenticatedContext().firestore();
  const ok = async (n, p) => { try { await assertSucceeds(p); check(n, true); } catch (e) { check(n, false, e.message); } };
  const no = async (n, p) => { try { await assertFails(p); check(n, true); } catch (e) { check(n, false, e.message); } };

  // ---------- Crear ----------
  await no('no se aprueba solo al crearlo', setDoc(doc(a1, 'shorts/alu1_etica_kant'), FICHA('alu1', 'etica_kant', { estado: 'aprobado' })));
  await no('sin la declaración «sin rostro», no', setDoc(doc(a1, 'shorts/alu1_etica_kant'), FICHA('alu1', 'etica_kant', { sinRostro: false })));
  await no('idea muy corta, no', setDoc(doc(a1, 'shorts/alu1_etica_kant'), FICHA('alu1', 'etica_kant', { idea: 'Corta.' })));
  await no('enlace sin id de YouTube válido, no', setDoc(doc(a1, 'shorts/alu1_etica_kant'), FICHA('alu1', 'etica_kant', { videoId: 'malo' })));
  await no('no escribe el motivo del docente', setDoc(doc(a1, 'shorts/alu1_etica_kant'), FICHA('alu1', 'etica_kant', { motivo: 'ok' })));
  await no('campos de más, no', setDoc(doc(a1, 'shorts/alu1_etica_kant'), FICHA('alu1', 'etica_kant', { revisado: serverTimestamp() })));
  await no('no crea el short de otro', setDoc(doc(a1, 'shorts/alu4_etica_kant'), FICHA('alu4')));
  await no('el id tiene que ser «uid_tema»', setDoc(doc(a1, 'shorts/alu1_hedonismo'), FICHA('alu1')));
  await ok('el alumno crea su short pendiente', setDoc(doc(a1, 'shorts/alu1_etica_kant'), FICHA('alu1')));
  await ok('lee el suyo', getDoc(doc(a1, 'shorts/alu1_etica_kant')));

  // ---------- Corregir ----------
  let creado = null;
  await env.withSecurityRulesDisabled(async (ctx) => { creado = (await getDoc(doc(ctx.firestore(), 'shorts/alu1_etica_kant'))).data().creado; });
  await ok('lo corrige (vuelve a pendiente, conserva la creación)', setDoc(doc(a1, 'shorts/alu1_etica_kant'), FICHA('alu1', 'etica_kant', { titulo: 'Personas, no cosas', creado })));
  await no('al corregir no cambia la fecha de creación', setDoc(doc(a1, 'shorts/alu1_etica_kant'), FICHA('alu1', 'etica_kant', { creado: viejo })));
  await no('no cambia su estado a aprobado', updateDoc(doc(a1, 'shorts/alu1_etica_kant'), { estado: 'aprobado' }));

  // ---------- Docente ----------
  await no('el docente no cambia la ficha', updateDoc(doc(doc_, 'shorts/alu1_etica_kant'), { titulo: 'Otro título' }));
  await no('el docente no pone un estado inventado', updateDoc(doc(doc_, 'shorts/alu1_etica_kant'), { estado: 'genial' }));
  await ok('el docente pide cambios con motivo', updateDoc(doc(doc_, 'shorts/alu1_etica_kant'), { estado: 'cambios', motivo: 'Falta el ejemplo.', revisado: serverTimestamp() }));
  await ok('el docente aprueba', updateDoc(doc(doc_, 'shorts/alu1_etica_kant'), { estado: 'aprobado', motivo: '', revisado: serverTimestamp() }));
  await ok('el docente lee un pendiente', getDoc(doc(doc_, 'shorts/alu3_etica_kant')));
  await ok('el docente consulta todos', getDocs(collection(doc_, 'shorts')));
  await no('otro alumno no aprueba', updateDoc(doc(a2, 'shorts/alu3_etica_kant'), { estado: 'aprobado' }));

  // ---------- Lectura ----------
  await ok('un alumno lee un short aprobado ajeno', getDoc(doc(a1, 'shorts/alu2_etica_kant')));
  await no('un alumno no lee un short pendiente ajeno', getDoc(doc(a1, 'shorts/alu3_etica_kant')));
  await ok('la galería (tema + aprobado) se puede consultar', getDocs(query(collection(a1, 'shorts'), where('tema', '==', 'etica_kant'), where('estado', '==', 'aprobado'))));
  await no('no se consultan todos los shorts', getDocs(query(collection(a1, 'shorts'), where('tema', '==', 'etica_kant'))));
  await ok('consulta los suyos (claquetas)', getDocs(query(collection(a1, 'shorts'), where('uid', '==', 'alu1'), where('estado', '==', 'aprobado'))));
  await no('sin sesión no se lee nada', getDoc(doc(nadie, 'shorts/alu2_etica_kant')));
  await no('nadie borra un short', deleteDoc(doc(a1, 'shorts/alu1_etica_kant')));

  // ---------- Reacciones ----------
  const R = (uid, shortId, de, tipo, extra = {}) => ({ uid, shortId, de, tema: 'etica_kant', tipo, ts: serverTimestamp(), ...extra });
  await ok('reacciona a un short aprobado ajeno', setDoc(doc(a1, 'reacciones_shorts/alu2_etica_kant__alu1__pensar'), R('alu1', 'alu2_etica_kant', 'alu2', 'pensar')));
  await ok('suma la otra reacción', setDoc(doc(a1, 'reacciones_shorts/alu2_etica_kant__alu1__aplicar'), R('alu1', 'alu2_etica_kant', 'alu2', 'aplicar')));
  await no('tipo inventado, no', setDoc(doc(a1, 'reacciones_shorts/alu2_etica_kant__alu1__amor'), R('alu1', 'alu2_etica_kant', 'alu2', 'amor')));
  await no('id que no coincide, no', setDoc(doc(a1, 'reacciones_shorts/x'), R('alu1', 'alu2_etica_kant', 'alu2', 'pensar')));
  await no('a nombre de otro, no', setDoc(doc(a1, 'reacciones_shorts/alu2_etica_kant__alu4__pensar'), R('alu4', 'alu2_etica_kant', 'alu2', 'pensar')));
  await no('a un short pendiente, no', setDoc(doc(a1, 'reacciones_shorts/alu3_etica_kant__alu1__pensar'), R('alu1', 'alu3_etica_kant', 'alu3', 'pensar')));
  await no('al propio, no', setDoc(doc(a2, 'reacciones_shorts/alu2_etica_kant__alu2__pensar'), R('alu2', 'alu2_etica_kant', 'alu2', 'pensar')));
  await no('con el autor cambiado, no', setDoc(doc(a1, 'reacciones_shorts/alu1_etica_kant__alu2__pensar'), R('alu2', 'alu1_etica_kant', 'alu9', 'pensar')));
  await ok('lee las reacciones del tema', getDocs(query(collection(a2, 'reacciones_shorts'), where('tema', '==', 'etica_kant'))));
  await no('no borra la reacción de otro', deleteDoc(doc(a2, 'reacciones_shorts/alu2_etica_kant__alu1__pensar')));
  await ok('saca la suya', deleteDoc(doc(a1, 'reacciones_shorts/alu2_etica_kant__alu1__pensar')));
  await no('sin sesión no lee reacciones', getDocs(query(collection(nadie, 'reacciones_shorts'), where('tema', '==', 'etica_kant'))));

  await env.cleanup();
  console.log(fallas ? `\n${fallas} FALLA(S)` : '\nTODO OK');
  process.exit(fallas ? 1 : 0);
}

main_shorts_reglas().catch((e) => { console.error(e); process.exit(1); });
