/*
 * tools/pruebas/companeros_funcion.cjs — prueba la Cloud Function companerosCurso
 * (functions/companeros.js) contra el emulador de Firestore.
 *
 * Comprueba: sin sesión → unauthenticated; un alumno recibe solo los alumnos de su curso (sin él,
 * sin el docente ni alumnos de otro curso), ordenados por apellido, con solo uid y nombre
 * («Apellido, Nombre»; nada de email, DNI ni curso); un alumno sin curso o sin perfil recibe la
 * lista vacía; un perfil sin nombre no aparece.
 *
 * Uso:
 *   1) en una terminal:  cd tools/pruebas && npm run emulador
 *   2) en otra:          node tools/pruebas/companeros_funcion.cjs
 *
 * Versión: v1.0.0 (2026-12-20)
 */
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080';
process.env.GCLOUD_PROJECT = 'demo-filo';
const path = require('path');
const Module = require('module');

const REPO = path.resolve(__dirname, '../..');
const cargaOriginal = Module._load;
Module._load = function (req, ...a) {
  if (req === 'firebase-functions/params') return { defineSecret: (n) => ({ value: () => 'k-' + n }) };
  if (req === 'firebase-functions/logger') return { info() {}, warn() {}, error() {} };
  return cargaOriginal.call(this, req, ...a);
};
const fns = require(path.join(REPO, 'functions/index.js'));
const { getFirestore } = Module.createRequire(path.join(REPO, 'functions/index.js'))('firebase-admin/firestore');
const db = getFirestore();

let fallas = 0;
const check = (n, c, x = '') => { console.log(c ? '✅' : '❌', n, x); if (!c) fallas++; };
const llamar = (auth) => fns.companerosCurso.run({ auth, data: {} });
const alumno = (uid) => ({ uid, token: { email: `${uid}@prueba.test`, email_verified: true } });
const pedir = (method, url) => new Promise((res) => { const r = require('http').request(url, { method }, (x) => { x.resume(); x.on('end', res); }); r.on('error', res); r.end(); });

async function main_companeros_funcion() {
  await pedir('DELETE', 'http://127.0.0.1:8080/emulator/v1/projects/demo-filo/databases/(default)/documents');
  const U = (nombres, apellidos, curso, extra = {}) => ({ nombres, apellidos, curso, role: 'student', email: 'x@prueba.test', dni: '12345678', ...extra });
  await Promise.all([
    db.doc('users/alu1').set(U('Ana María', 'Pérez', '6A')),
    db.doc('users/alu2').set(U('Leo', 'Gómez', '6A')),
    db.doc('users/alu3').set(U('Sol', 'Álvarez', '6A')),
    db.doc('users/alu4').set(U('Juan', 'Díaz', '6B')),
    db.doc('users/alu5').set(U('', '', '6A')),
    db.doc('users/alu6').set(U('Sin', 'Curso', '')),
    db.doc('users/doc1').set(U('Profe', 'Docente', '6A', { role: 'admin' }))
  ]);

  let err = null;
  try { await llamar(null); } catch (e) { err = e.code; }
  check('sin sesión → unauthenticated', err === 'unauthenticated', String(err));

  const r = await llamar(alumno('alu1'));
  check('alumno de 6A: su curso', r.curso === '6A', JSON.stringify(r));
  check('solo los alumnos de su curso, sin él, sin el docente ni otro curso ni perfiles sin nombre',
    r.companeros.map((c) => c.uid).join(',') === 'alu3,alu2', JSON.stringify(r.companeros));
  check('ordenados por apellido, como «Apellido, Nombre»', r.companeros.map((c) => c.nombre).join('|') === 'Álvarez, Sol|Gómez, Leo', JSON.stringify(r.companeros));
  check('solo uid y nombre (nada de email, DNI ni curso)', r.companeros.every((c) => Object.keys(c).sort().join() === 'nombre,uid'));
  const sin = await llamar(alumno('alu6'));
  check('alumno sin curso: lista vacía', sin.companeros.length === 0 && sin.curso === '', JSON.stringify(sin));
  const nadie = await llamar(alumno('fantasma'));
  check('sin perfil: lista vacía', nadie.companeros.length === 0, JSON.stringify(nadie));

  console.log(fallas ? `\n${fallas} FALLA(S)` : '\nTODO OK');
  process.exit(fallas ? 1 : 0);
}

main_companeros_funcion().catch((e) => { console.error(e); process.exit(1); });
