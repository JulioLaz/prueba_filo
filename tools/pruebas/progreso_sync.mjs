/*
 * tools/pruebas/progreso_sync.mjs — Prueba unitaria de js/progreso-sync.js (sin emulador ni navegador).
 *
 * Firestore simulado en memoria (con updatedAt y filtro where('updatedAt','>=',fecha)) y casos borde:
 *   1. Primera carga: lee todo; la segunda, solo lo nuevo; el resultado es igual a leer todo.
 *   2. Documento cambiado y documento nuevo: aparecen; uno con la misma fecha que el cursor no se pierde.
 *   3. Campos pesados (metadata, foundConcepts, planVocacional, intentosRecientes) fuera; fechas en ms.
 *   4. Dos llamadas a la vez comparten UNA lectura; pedir «completo» durante una incremental hace otra.
 *   5. Otro docente con la misma copia → lectura completa (no usa datos ajenos).
 *   6. Copia de más de 24 h → lectura completa.  7. { completo: true } → lectura completa.
 *   8. olvidarAlumnos saca sus documentos de la copia.
 *   9. Almacén que falla al leer o escribir → lee todo y no se rompe.
 *  10. IndexedDB que nunca contesta → sigue en ~3 s (tope), sin colgarse.
 *  11. Error de Firestore → la promesa falla (el panel muestra el error) y la siguiente llamada reintenta.
 *
 *   node tools/pruebas/progreso_sync.mjs
 *  12. Documento con updatedAt en el futuro (dato falso): no mueve el cursor; lo nuevo se sigue viendo.
 * Versión: v1.1.0 (2026-12-20) — caso 12 (fecha del futuro)
 * v1.0.0 (2026-12-20)
 */
import path from 'path';
import { pathToFileURL } from 'url';
import { REPO } from './comun.mjs';

const { crearSincronizadorProgreso, ESPERA_IDB_MS } = await import(pathToFileURL(path.join(REPO, 'js/progreso-sync.js')));

let fallas = 0;
const check = (n, ok, det = '') => { console.log(ok ? '✅' : '❌', n, det); if (!ok) fallas++; };

// ── Firestore simulado ──
const ts = (ms) => ({ toMillis: () => ms });
function crearFS() {
  const docs = new Map();
  let consultas = 0;
  let falla = null;
  let demora = 0;
  return {
    docs, poner: (id, d) => docs.set(id, d),
    get consultas() { return consultas; }, set falla(e) { falla = e; }, set demora(ms) { demora = ms; },
    sdk: {
      db: {},
      collection: (db, nombre) => ({ nombre }),
      where: (campo, op, valor) => ({ campo, op, valor }),
      query: (col, ...f) => ({ ...col, f }),
      getDocs: async (q) => {
        consultas++;
        if (demora) await new Promise((ok) => setTimeout(ok, demora));
        if (falla) throw falla;
        let lista = [...docs.entries()];
        (q.f || []).forEach((w) => {
          if (w.campo === 'updatedAt' && w.op === '>=') lista = lista.filter(([, d]) => d.updatedAt && d.updatedAt.toMillis() >= w.valor.getTime());
        });
        return { docs: lista.map(([id, d]) => ({ id, data: () => d })) };
      }
    }
  };
}
function almacenMem() { let v; return { leer: async () => v, escribir: async (x) => { v = structuredClone(x); }, borrar: async () => { v = undefined; }, get valor() { return v; } }; }
const orden = (docs) => JSON.stringify([...docs].sort((a, b) => `${a.uid}${a.moduleId}${a.lessonId}`.localeCompare(`${b.uid}${b.moduleId}${b.lessonId}`)));

async function main_progreso_sync() {
  let ahora = 1_800_000_000_000;
  const reloj = () => ahora;
  const fs = crearFS();
  for (let i = 0; i < 40; i++) {
    fs.poner(`alu${i}_t_quiz`, { uid: `alu${i}`, moduleId: 't', lessonId: 'quiz', score: i, updatedAt: ts(ahora - (40 - i) * 120_000),
      metadata: { x: 'y'.repeat(500) }, foundConcepts: ['a', 'b'], planVocacional: { p: 1 }, intentosRecientes: { a: 1 }, mejorPunteria: 90 });
  }
  const alm = almacenMem();
  const mk = (uid = 'doc1', almacen = alm) => crearSincronizadorProgreso({ ...fs.sdk, uidDocente: uid, almacen, ahora: reloj });

  // 1
  const s1 = mk();
  const r1 = await s1.cargar();
  check('1. primera carga: completa, 40 documentos', r1.modo === 'completa' && r1.docs.length === 40 && r1.lecturas === 40, `${r1.modo} ${r1.lecturas}`);
  ahora += 120_000;
  const r2 = await mk().cargar();
  check('1. segunda carga (otra página): incremental, solo el último minuto (1), mismo resultado', r2.modo === 'incremental' && r2.lecturas === 1 && orden(r2.docs) === orden(r1.docs), `${r2.modo} ${r2.lecturas}`);

  // 2
  const cursor = alm.valor.cursor;
  fs.poner('alu3_t_quiz', { ...fs.docs.get('alu3_t_quiz'), score: 99, updatedAt: ts(ahora) });
  fs.poner('nuevo_t_mapa', { uid: 'nuevo', moduleId: 't', lessonId: 'mapa', score: 50, updatedAt: ts(ahora) });
  fs.poner('empate_t_cruci', { uid: 'empate', moduleId: 't', lessonId: 'cruci', score: 10, updatedAt: ts(cursor) });   // misma fecha que el cursor
  ahora += 1000;
  const r3 = await mk().cargar();
  const completo = [...fs.docs.values()].length;
  check('2. cambio, nuevo y empate con el cursor aparecen', r3.docs.length === completo && r3.docs.find((d) => d.uid === 'alu3').score === 99 &&
    r3.docs.some((d) => d.uid === 'nuevo') && r3.docs.some((d) => d.uid === 'empate'), `${r3.docs.length}/${completo}, ${r3.lecturas} lecturas`);
  const r3b = await mk('doc1', almacenMem()).cargar();
  check('2. incremental == leer todo', orden(r3.docs) === orden(r3b.docs));

  // 3
  const d0 = r3.docs[0];
  check('3. sin campos pesados y con fechas en ms', !('metadata' in d0) && !('foundConcepts' in d0) && !('planVocacional' in d0) && !('intentosRecientes' in d0) &&
    typeof d0.updatedAt === 'number' && d0.mejorPunteria === 90);

  // 4
  fs.demora = 50;
  const s4 = mk();
  const antes = fs.consultas;
  const [a, b] = await Promise.all([s4.cargar(), s4.cargar()]);
  check('4. dos llamadas a la vez: una sola consulta', fs.consultas - antes === 1 && a === b, `${fs.consultas - antes} consultas`);
  const antes2 = fs.consultas;
  const [c, d] = await Promise.all([s4.cargar(), s4.cargar({ completo: true })]);
  check('4. «completo» durante una incremental hace su propia lectura completa', fs.consultas - antes2 === 2 && c.modo === 'incremental' && d.modo === 'completa');
  fs.demora = 0;

  // 5
  const r5 = await mk('otroDocente').cargar();
  check('5. otro docente con la misma copia: lectura completa', r5.modo === 'completa');
  const r5b = await mk('doc1').cargar();
  check('5. y de vuelta el primero: completa (la copia es del último)', r5b.modo === 'completa');

  // 6
  ahora += 25 * 3600_000;
  const r6 = await mk().cargar();
  check('6. copia de más de 24 h: completa', r6.modo === 'completa');

  // 7
  const r7 = await mk().cargar({ completo: true });
  check('7. { completo: true }: completa', r7.modo === 'completa' && r7.lecturas === fs.docs.size);

  // 8
  const s8 = mk();
  await s8.olvidarAlumnos(['alu1', 'alu2']);
  check('8. olvidarAlumnos los saca de la copia', !Object.values(alm.valor.docs).some((x) => ['alu1', 'alu2'].includes(x.uid)) && Object.keys(alm.valor.docs).length === fs.docs.size - 2);

  // 9
  const roto = { leer: async () => { throw new Error('quota'); }, escribir: async () => { throw new Error('quota'); }, borrar: async () => {} };
  const s9 = mk('doc1', roto);
  const r9 = await s9.cargar();
  check('9. almacén que falla: lee todo sin romperse', r9.modo === 'completa' && r9.docs.length === fs.docs.size);
  const r9b = await s9.cargar();
  check('9. y en la misma página sigue con la copia en memoria', r9b.modo === 'incremental' && r9b.docs.length === fs.docs.size);

  // 10
  const idbOriginal = globalThis.indexedDB;
  globalThis.indexedDB = { open() { return {}; } };   // nunca contesta
  const t0 = Date.now();
  const r10 = await crearSincronizadorProgreso({ ...fs.sdk, uidDocente: 'doc1', ahora: reloj }).cargar();
  const ms10 = Date.now() - t0;
  check(`10. IndexedDB colgada: sigue en ~${ESPERA_IDB_MS / 1000} s con lectura completa`, r10.modo === 'completa' && ms10 < ESPERA_IDB_MS + 1500, `${ms10} ms`);
  globalThis.indexedDB = idbOriginal;

  // 11
  const s11 = mk();
  fs.falla = Object.assign(new Error('unavailable'), { code: 'unavailable' });
  let error = null;
  try { await s11.cargar(); } catch (e) { error = e; }
  fs.falla = null;
  const r11 = await s11.cargar();
  check('11. error de Firestore: falla la llamada y la siguiente reintenta', error?.code === 'unavailable' && r11.docs.length > 0);

  // 12
  const alm12 = almacenMem();
  await mk('doc1', alm12).cargar({ completo: true });
  fs.poner('trampa_t_quiz', { uid: 'trampa', moduleId: 't', lessonId: 'quiz', score: 100, updatedAt: ts(ahora + 100 * 365 * 86400_000) });
  ahora += 1000;
  await mk('doc1', alm12).cargar();
  fs.poner('honesto_t_quiz', { uid: 'honesto', moduleId: 't', lessonId: 'quiz', score: 70, updatedAt: ts(ahora) });
  ahora += 1000;
  const r12 = await mk('doc1', alm12).cargar();
  check('12. fecha del futuro: no mueve el cursor y lo nuevo se ve', alm12.valor.cursor <= ahora && r12.docs.some((x) => x.uid === 'honesto') && r12.docs.some((x) => x.uid === 'trampa'),
    `cursor ${alm12.valor.cursor - ahora} ms respecto de ahora`);

  console.log(fallas ? `\n${fallas} FALLA(S)` : '\nTODO OK');
  process.exit(fallas ? 1 : 0);
}

main_progreso_sync().catch((e) => { console.error(e); process.exit(1); });
