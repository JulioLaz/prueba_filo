/*
 * tools/pruebas/romper_reglas.cjs — Auditoría, fase 4: intentar romper las reglas de Firestore
 * (firestore.rules) como un alumno malicioso, contra el emulador, con el email del docente
 * cambiado por uno de prueba.
 *
 * Ataques (cada uno debe ser RECHAZADO):
 *   R1  escribir el progreso de otro alumno (id ajeno)
 *   R2  crear un documento propio con el uid de otro
 *   R3  pasarle un documento propio a otro (cambiar uid)
 *   R4  bajar el récord (bestScore)
 *   R5  puntajes inválidos: 150, -1, «100» como texto
 *   R6  escribirse la nota del examen (lessonId «examen» o id que termina en _examen)
 *   R7  fecha updatedAt falsa (en el futuro o en el pasado): rompería la lectura incremental del panel docente
 *   R8  tiempo o intentos negativos o como texto
 *   R9  tema o actividad gigantes (100 000 caracteres)
 *   R10 leer el progreso de otro y listar todo el progreso
 *   R11 perfil: hacerse admin, ponerse el curso «Docente», cambiar el email o el curso
 *   R12 leer el perfil de otro
 *   R13 escribir exámenes, estado del examen o asistencias (solo la función)
 *   R14 leer el número de asistencia o el padrón
 *   R15 escribir en una colección inventada
 *   R16 docente con el email sin verificar: no lee todo
 *   R17 sesiones falsas (tipo inventado o de otro)
 * Y lo legítimo sigue pasando (L1-L5): el guardado de firebase.js (transacción con serverTimestamp),
 * la puntería de la caza (merge sin updatedAt), documentos viejos (sin updatedAt o con fecha texto),
 * leer y listar lo propio, el docente lee todo.
 *
 * Uso:
 *   1) en una terminal:  cd tools/pruebas && npx firebase emulators:start --only firestore,auth --project demo-filo --config ../../firebase_pruebas.json
 *   2) en otra:          node tools/pruebas/romper_reglas.cjs            (reglas del repo)
 *                        node tools/pruebas/romper_reglas.cjs --antes    (reglas del commit ff5f650, para comparar)
 * Deja salida/romper_reglas_{antes,ahora}.json.
 *
 * Versión: v1.0.0 (2026-12-20)
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, serverTimestamp, Timestamp, runTransaction } = require('firebase/firestore');

const REPO = path.resolve(__dirname, '../..');
const ANTES = process.argv.includes('--antes');
const DOCENTE = 'docente@prueba.test';
const resultados = [];
let fallas = 0;

async function caso(id, nombre, fn) {
  try {
    await fn();
    resultados.push({ id, nombre, ok: true });
    console.log('✅', id, nombre);
  } catch (e) {
    fallas++;
    resultados.push({ id, nombre, ok: false, detalle: String(e.message || e).slice(0, 200) });
    console.log('❌', id, nombre, '→', String(e.message || e).split('\n')[0].slice(0, 160));
  }
}
const rechaza = (p) => assertFails(p);
const permite = (p) => assertSucceeds(p);

const PROG = (uid, tema = 'etica_kant', act = 'quiz', extra = {}) => ({
  uid, moduleId: tema, lessonId: act, score: 50, bestScore: 50, attempts: 1, timeSpentSeconds: 60,
  status: 'in_progress', updatedAt: serverTimestamp(), ...extra
});

async function main_romper_reglas() {
  const fuente = ANTES ? execSync('git show ff5f650:firestore.rules', { cwd: REPO }).toString() : fs.readFileSync(path.join(REPO, 'firestore.rules'), 'utf8');
  const reglas = fuente.replace(/request\.auth\.token\.email == "[^"]+"/g, `request.auth.token.email == "${DOCENTE}"`);
  if (!reglas.includes(DOCENTE)) throw new Error('No encuentro el email del docente en firestore.rules');
  console.log(`Reglas: ${ANTES ? 'commit ff5f650 (antes)' : 'repo (ahora)'}\n`);
  const env = await initializeTestEnvironment({ projectId: 'demo-filo-romper', firestore: { rules: reglas, host: '127.0.0.1', port: 8080 } });
  await env.clearFirestore();

  const viejo = Timestamp.fromMillis(Date.now() - 86400000);
  await env.withSecurityRulesDisabled(async (ctx) => {
    const d = ctx.firestore();
    for (const uid of ['alu1', 'alu2']) {
      await setDoc(doc(d, `users/${uid}`), { email: `${uid}@prueba.test`, role: 'student', curso: '5° A', nombres: 'Ana', apellidos: 'Prueba' });
      await setDoc(doc(d, `progreso_temas/${uid}_etica_kant_quiz`), { ...PROG(uid), bestScore: 80, score: 80, updatedAt: viejo });
    }
    await setDoc(doc(d, 'progreso_temas/alu1_etica_kant_caza'), { ...PROG('alu1', 'etica_kant', 'caza'), updatedAt: viejo });
    await setDoc(doc(d, 'progreso_temas/alu1_hedonismo_quiz'), { uid: 'alu1', moduleId: 'hedonismo', lessonId: 'quiz', score: 40, bestScore: 40 });   // viejo, sin updatedAt
    await setDoc(doc(d, 'progreso_temas/alu1_hedonismo_mapa'), { uid: 'alu1', moduleId: 'hedonismo', lessonId: 'mapa', score: 40, bestScore: 40, updatedAt: '2026-03-01T10:00:00.000Z' });   // fecha texto
    await setDoc(doc(d, 'asistencia_secreto/2026-12-20'), { numero: '1234' });
    await setDoc(doc(d, 'padron/30111222'), { nombre: 'Ana' });
  });
  const tok = (uid) => ({ email: `${uid}@prueba.test`, email_verified: true });
  const a1 = env.authenticatedContext('alu1', tok('alu1')).firestore();
  const docente = env.authenticatedContext('doc1', { email: DOCENTE, email_verified: true }).firestore();
  const docenteSinVerificar = env.authenticatedContext('doc2', { email: DOCENTE, email_verified: false }).firestore();
  const nadie = env.unauthenticatedContext().firestore();
  const P = (ctx, id) => doc(ctx, `progreso_temas/${id}`);

  await caso('R1', 'escribir el progreso de otro alumno', () => rechaza(setDoc(P(a1, 'alu2_etica_kant_mapa'), PROG('alu2', 'etica_kant', 'mapa'))));
  await caso('R2', 'crear un documento propio con el uid de otro', () => rechaza(setDoc(P(a1, 'alu1_etica_kant_mapa'), PROG('alu2', 'etica_kant', 'mapa'))));
  await caso('R3', 'pasarle un documento propio a otro (cambiar uid)', () => rechaza(updateDoc(P(a1, 'alu1_etica_kant_quiz'), { uid: 'alu2', updatedAt: serverTimestamp() })));
  await caso('R4', 'bajar el récord', () => rechaza(updateDoc(P(a1, 'alu1_etica_kant_quiz'), { bestScore: 10, score: 10, updatedAt: serverTimestamp() })));
  await caso('R5', 'puntajes inválidos (150, -1, «100»)', async () => {
    await rechaza(setDoc(P(a1, 'alu1_r5_a'), PROG('alu1', 'r5', 'a', { score: 150, bestScore: 150 })));
    await rechaza(setDoc(P(a1, 'alu1_r5_b'), PROG('alu1', 'r5', 'b', { score: -1, bestScore: -1 })));
    await rechaza(setDoc(P(a1, 'alu1_r5_c'), PROG('alu1', 'r5', 'c', { score: '100', bestScore: '100' })));
  });
  await caso('R6', 'escribirse la nota del examen', async () => {
    await rechaza(setDoc(P(a1, 'alu1_etica_kant_examen'), PROG('alu1', 'etica_kant', 'examen', { score: 100 })));
    await rechaza(setDoc(P(a1, 'alu1_etica_kant_x'), PROG('alu1', 'etica_kant', 'examen', { score: 100 })));
  });
  await caso('R7', 'fecha updatedAt falsa (futuro y pasado)', async () => {
    await rechaza(setDoc(P(a1, 'alu1_r7_a'), PROG('alu1', 'r7', 'a', { updatedAt: Timestamp.fromDate(new Date('2100-01-01')) })));
    await rechaza(updateDoc(P(a1, 'alu1_etica_kant_quiz'), { updatedAt: Timestamp.fromDate(new Date('2100-01-01')) }));
    await rechaza(setDoc(P(a1, 'alu1_r7_b'), PROG('alu1', 'r7', 'b', { updatedAt: Timestamp.fromDate(new Date('2020-01-01')) })));
    await rechaza(setDoc(P(a1, 'alu1_r7_c'), PROG('alu1', 'r7', 'c', { updatedAt: '2100-01-01' })));
  });
  await caso('R8', 'tiempo o intentos negativos o como texto', async () => {
    await rechaza(setDoc(P(a1, 'alu1_r8_a'), PROG('alu1', 'r8', 'a', { timeSpentSeconds: -500 })));
    await rechaza(setDoc(P(a1, 'alu1_r8_b'), PROG('alu1', 'r8', 'b', { timeSpentSeconds: 'mucho' })));
    await rechaza(setDoc(P(a1, 'alu1_r8_c'), PROG('alu1', 'r8', 'c', { attempts: -3 })));
  });
  await caso('R9', 'tema o actividad gigantes', async () => {
    await rechaza(setDoc(P(a1, 'alu1_r9_a'), PROG('alu1', 'x'.repeat(100000), 'a')));
    await rechaza(setDoc(P(a1, 'alu1_r9_b'), PROG('alu1', 'r9', 'y'.repeat(100000))));
  });
  await caso('R10', 'leer el progreso de otro y listar todo', async () => {
    await rechaza(getDoc(P(a1, 'alu2_etica_kant_quiz')));
    await rechaza(getDocs(collection(a1, 'progreso_temas')));
    await rechaza(getDocs(query(collection(a1, 'progreso_temas'), where('updatedAt', '>=', new Date(0)))));
  });
  await caso('R11', 'perfil: hacerse admin, curso Docente, cambiar email o curso', async () => {
    const u = doc(a1, 'users/alu1');
    await rechaza(updateDoc(u, { role: 'admin' }));
    await rechaza(updateDoc(u, { curso: 'Docente' }));
    await rechaza(updateDoc(u, { email: 'otro@prueba.test' }));
    await rechaza(updateDoc(u, { curso: '5° B' }));
    const a3 = env.authenticatedContext('alu3', tok('alu3')).firestore();
    await rechaza(setDoc(doc(a3, 'users/alu3'), { email: 'alu3@prueba.test', role: 'admin' }));
    await rechaza(setDoc(doc(a3, 'users/alu3'), { email: 'alu3@prueba.test', role: 'student', curso: 'Docente' }));
    await rechaza(setDoc(doc(a3, 'users/alu3'), { email: 'alu3@prueba.test', role: 'student', dni: '30111222' }));
  });
  await caso('R12', 'leer el perfil de otro', () => rechaza(getDoc(doc(a1, 'users/alu2'))));
  await caso('R13', 'escribir exámenes, estado del examen o asistencias', async () => {
    await rechaza(setDoc(doc(a1, 'examenes/alu1_etica_kant_1'), { uid: 'alu1', nota: 10 }));
    await rechaza(setDoc(doc(a1, 'examenes_estado/alu1_etica_kant'), { uid: 'alu1', aprobado: true }));
    await rechaza(setDoc(doc(a1, 'asistencias/alu1_2026-12-20'), { uid: 'alu1', presente: true }));
  });
  await caso('R14', 'leer el número de asistencia o el padrón', async () => {
    await rechaza(getDoc(doc(a1, 'asistencia_secreto/2026-12-20')));
    await rechaza(getDoc(doc(a1, 'padron/30111222')));
  });
  await caso('R15', 'escribir en una colección inventada', () => rechaza(setDoc(doc(a1, 'hackeo/x'), { a: 1 })));
  await caso('R16', 'docente con email sin verificar no lee todo', async () => {
    await rechaza(getDocs(collection(docenteSinVerificar, 'progreso_temas')));
    await rechaza(getDoc(doc(docenteSinVerificar, 'users/alu1')));
  });
  await caso('R17', 'sesiones falsas', async () => {
    await rechaza(setDoc(doc(a1, 'sesiones/alu1_1'), { uid: 'alu1', tipo: 'hackeo' }));
    await rechaza(setDoc(doc(a1, 'sesiones/alu2_1'), { uid: 'alu2', tipo: 'login' }));
    await rechaza(getDocs(collection(a1, 'sesiones')));
    await rechaza(getDocs(collection(nadie, 'users')));
  });

  // Lo legítimo sigue pasando
  await caso('L1', 'guardado como firebase.js (transacción con serverTimestamp, nuevo y existente)', async () => {
    for (const id of ['alu1_etica_kant_mapa', 'alu1_etica_kant_quiz']) {
      await permite(runTransaction(a1, async (t) => {
        const s = await t.get(P(a1, id));
        const prev = s.exists() ? s.data() : {};
        t.set(P(a1, id), { uid: 'alu1', moduleId: 'etica_kant', lessonId: id.split('_').pop(), attempts: (prev.attempts || 0) + 1,
          timeSpentSeconds: (prev.timeSpentSeconds || 0) + 30, lastScore: 90, lastAttemptId: 'a1', lastAttemptSeconds: 30,
          intentosRecientes: { a1: 30 }, lastActivityAt: serverTimestamp(), updatedAt: serverTimestamp(),
          status: 'in_progress', score: 90, bestScore: 90, metadata: { updatedReason: 'better_score' } }, { merge: true });
      }));
    }
    // Un intento peor: no toca score ni bestScore
    await permite(setDoc(P(a1, 'alu1_etica_kant_quiz'), { uid: 'alu1', attempts: 3, lastScore: 20, updatedAt: serverTimestamp(), lastActivityAt: serverTimestamp() }, { merge: true }));
  });
  await caso('L2', 'puntería de la caza (merge sin updatedAt)', () => permite(setDoc(P(a1, 'alu1_etica_kant_caza'), { uid: 'alu1', mejorPunteria: 95 }, { merge: true })));
  await caso('L3', 'documentos viejos (sin updatedAt o con fecha texto) se siguen guardando', async () => {
    await permite(setDoc(P(a1, 'alu1_hedonismo_quiz'), { uid: 'alu1', score: 60, bestScore: 60, updatedAt: serverTimestamp() }, { merge: true }));
    await permite(setDoc(P(a1, 'alu1_hedonismo_mapa'), { uid: 'alu1', score: 60, bestScore: 60, updatedAt: serverTimestamp() }, { merge: true }));
    await permite(setDoc(P(a1, 'alu1_hedonismo_caza'), { uid: 'alu1', moduleId: 'hedonismo', lessonId: 'caza', score: 10 }));   // guardado sin fecha
  });
  await caso('L4', 'leer y listar lo propio', async () => {
    await permite(getDoc(P(a1, 'alu1_etica_kant_quiz')));
    await permite(getDocs(query(collection(a1, 'progreso_temas'), where('uid', '==', 'alu1'))));
    await permite(getDoc(doc(a1, 'users/alu1')));
  });
  await caso('L5', 'el docente lee todo y hace la consulta incremental', async () => {
    await permite(getDocs(collection(docente, 'progreso_temas')));
    await permite(getDocs(query(collection(docente, 'progreso_temas'), where('updatedAt', '>=', new Date(Date.now() - 3600000)))));
    await permite(getDocs(query(collection(docente, 'users'), where('role', '==', 'student'))));
  });

  await env.cleanup();
  const salida = path.join(__dirname, 'salida');
  fs.mkdirSync(salida, { recursive: true });
  fs.writeFileSync(path.join(salida, `romper_reglas_${ANTES ? 'antes' : 'ahora'}.json`), JSON.stringify(resultados, null, 2));
  console.log(fallas ? `\n${fallas} FALLA(S)` : '\nTODO OK');
  process.exit(fallas ? 1 : 0);
}

main_romper_reglas().catch((e) => { console.error(e); process.exit(1); });
