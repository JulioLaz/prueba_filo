/*
 * tools/pruebas/lectura_funcion.cjs — Prueba de functions/lectura.js (transcribirLectura) sin red:
 * base de datos y Gemini simulados. Comprueba: sin sesión y audio inválido se rechazan; si un
 * modelo falla usa el siguiente; quita el «pensamiento» del modelo; «(silencio)» devuelve vacío;
 * sin modelos → unavailable; cupo diario (400) → resource-exhausted; a Gemini no se le manda el
 * texto esperado.
 *
 * Uso: node tools/pruebas/lectura_funcion.cjs
 * Versión: v1.0.0 (2026-12-18)
 */
const {crearLectura} = require(require('path').join(__dirname, '../../functions/lectura.js'));
class HttpsError extends Error { constructor(c, m) { super(m); this.code = c; } }
const store = {};
const db = { collection: (c) => ({ doc: (id) => ({ k: c + '/' + id }) }),
  runTransaction: async (fn) => fn({ get: async (r) => ({ exists: !!store[r.k], data: () => store[r.k] }), set: (r, d) => { store[r.k] = d; } }) };
const logger = { info: () => {}, error: () => {} };
let respuestas = [];
global.fetch = async (url, op) => { const r = respuestas.shift(); const body = JSON.parse(op.body);
  if (!body.contents[0].parts[0].inline_data) throw new Error('sin audio');
  if (JSON.stringify(body).includes('felicidad')) throw new Error('mandó el texto esperado');
  return r; };
const ok = (t) => ({ ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: 'pienso', thought: true }, { text: t }] } }] }) });
const mal = { ok: false, status: 404, text: async () => 'no existe' };
const L = crearLectura({ db, HttpsError, logger, modelos: ['m1', 'm2'] });
const audio = 'UklGR' + 'A'.repeat(2000);
async function main_probar_lectura() {
  let fallas = 0;
  const chk = (n, c) => { if (!c) fallas++; console.log(c ? '✅' : '❌', n); };
  try { await L.transcribirLectura({ data: { audio } }, 'k'); chk('sin sesión', false); } catch (e) { chk('sin sesión rechaza', e.code === 'unauthenticated'); }
  try { await L.transcribirLectura({ auth: { uid: 'a' }, data: { audio: 'xxx' } }, 'k'); chk('audio malo', false); } catch (e) { chk('audio inválido rechaza', e.code === 'invalid-argument'); }
  respuestas = [mal, ok('La felicidad es el fin último')];
  const r = await L.transcribirLectura({ auth: { uid: 'a' }, data: { audio } }, 'k');
  chk('si un modelo falla usa el siguiente y quita el pensamiento: ' + r.texto, r.texto === 'La felicidad es el fin último' && r.modelo === 'm2');
  respuestas = [ok('(silencio)')];
  chk('silencio → texto vacío', (await L.transcribirLectura({ auth: { uid: 'a' }, data: { audio } }, 'k')).texto === '');
  respuestas = [mal, mal];
  try { await L.transcribirLectura({ auth: { uid: 'a' }, data: { audio } }, 'k'); chk('sin modelos', false); } catch (e) { chk('sin modelos → unavailable', e.code === 'unavailable'); }
  store['lectura_voz/a'].cantidad = 400;
  try { await L.transcribirLectura({ auth: { uid: 'a' }, data: { audio } }, 'k'); chk('cupo', false); } catch (e) { chk('cupo diario → resource-exhausted', e.code === 'resource-exhausted'); }
  process.exitCode = fallas ? 1 : 0;
  console.log(fallas ? `\n${fallas} FALLA(S)` : '\nTODO OK');
}

main_probar_lectura();
