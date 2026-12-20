/*
 * tools/pruebas/ia_failover.cjs — Cadena de modelos de IA de las Cloud Functions, con la IA simulada
 * (sin red, sin claves, sin emulador). Mide cuánto espera el alumno por turno cuando los modelos
 * fallan de distintas maneras, y comprueba que el respaldo no rompa nada.
 *
 * Compara dos versiones de llamarIA con los mismos escenarios:
 *   --antes  la del commit 8ccc65c (functions/index.js V8.14, failover en serie)
 *   (sin flag) la actual de functions/ia.js
 * El reloj corre 10 veces más rápido (setTimeout y Date.now escalados): los tiempos que se
 * muestran son los «reales» que viviría el alumno.
 *
 * Escenarios (4 turnos seguidos en la misma instancia de la función, como un examen):
 *   A. Todo sano (el primer modelo responde en 1,5 s)
 *   B. El primer modelo se cuelga (no responde nunca)
 *   C. Todo Gemini lento (25 s) y OpenRouter sano (2 s)
 *   D. El primer modelo fue dado de baja (404) y el segundo responde
 *   E. Gemini saturado (429) y OpenRouter sano
 *   F. Todos caídos (500): debe fallar con «unavailable» sin pasarse del límite
 *   G. El primero responde con formato inválido (validar → null)
 *   H. Corrección (timeoutMs 40 s, límite 200 s) con el primer modelo colgado
 *   I. Primer modelo lento pero dentro de lo normal (5 s): no se dispara el respaldo de más
 *   K. Caída general que se recupera: al volver la IA, el turno siguiente responde
 *   J. Cinco alumnos a la vez en la misma instancia con el primer modelo colgado
 * En todos: nunca más de 2 pedidos a la vez por alumno; el pedido que pierde se cancela.
 *
 * Uso: node tools/pruebas/ia_failover.cjs [--antes] [--json]
 * Versión: v1.0.0 (2026-12-20)
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const REPO = path.resolve(__dirname, '../..');
const ANTES = process.argv.includes('--antes');
const ESCALA = 10;

// ---------- Reloj acelerado ----------
const realSetTimeout = global.setTimeout;
const realNow = Date.now;
const base = realNow();
global.setTimeout = (fn, ms = 0, ...a) => realSetTimeout(fn, Math.max(0, ms) / ESCALA, ...a);
Date.now = () => Math.round(base + (realNow() - base) * ESCALA);

// ---------- Implementación a probar ----------
class HttpsError extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const logger = process.env.IA_LOG ? { info: (...a) => console.log('     ·', ...a), warn: (...a) => console.log('     ·', ...a), error: (...a) => console.log('     ·', ...a) } : { info() {}, warn() {}, error() {} };

function cargarAntes() {
  const fuente = execFileSync('git', ['show', '8ccc65c:functions/index.js'], { cwd: REPO, encoding: 'utf8' });
  const tramo = (desde, hasta) => {
    const i = fuente.indexOf(desde); const j = fuente.indexOf(hasta, i);
    if (i < 0 || j < 0) throw new Error(`No se encontró el tramo ${desde}`);
    return fuente.slice(i, j);
  };
  const codigo = [
    tramo('const MODELOS_GEMINI = [', 'const MAX_MENSAJES_HISTORIAL'),
    tramo('const TIMEOUT_MODELO_MS', '// ═'),
    tramo('async function fetchConTimeout', '// ═══════════════════════════════════════════════════════════════\n// 🎓'),
    'return { llamarIA, MODELOS_GEMINI, MODELOS_OPENROUTER };',
  ].join('\n');
  return () => new Function('logger', 'HttpsError', codigo)(logger, HttpsError);
}
function cargarAhora() {
  const { crearIA, MODELOS_GEMINI, MODELOS_OPENROUTER } = require(path.join(REPO, 'functions/ia.js'));
  return () => ({ ...crearIA({ logger, HttpsError }), MODELOS_GEMINI, MODELOS_OPENROUTER });
}
const nuevaInstancia = ANTES ? cargarAntes() : cargarAhora();
const { MODELOS_GEMINI, MODELOS_OPENROUTER } = nuevaInstancia();

// ---------- IA simulada ----------
// comportamiento(modelo) → { ms, status, colgado, texto }
let comportamiento = () => ({ ms: 1500 });
let turnoActual = 0;
let llamadas = [];
const red = { enCurso: 0, maxEnCurso: 0, cancelados: 0 };
global.fetch = (url, op = {}) => new Promise((ok0, mal0) => {
  const body = JSON.parse(op.body || '{}');
  const modelo = url.includes('openrouter') ? body.model : (url.match(/models\/([^:]+):/) || [])[1];
  llamadas.push(modelo);
  red.enCurso++; red.maxEnCurso = Math.max(red.maxEnCurso, red.enCurso);
  let listo = false;
  const fin = () => { if (!listo) { listo = true; red.enCurso--; } };
  const ok = (v) => { fin(); ok0(v); };
  const mal = (e) => { fin(); mal0(e); };
  const c = comportamiento(modelo) || {};
  const abortar = () => { if (!listo) red.cancelados++; const e = new Error('This operation was aborted'); e.name = 'AbortError'; mal(e); };
  if (op.signal?.aborted) return abortar();
  op.signal?.addEventListener('abort', abortar);
  if (c.colgado) return;
  setTimeout(() => {
    if (listo) return;
    const status = c.status || 200;
    const texto = c.texto ?? `Respuesta de ${modelo}`;
    const json = url.includes('openrouter')
      ? { choices: [{ message: { content: texto }, finish_reason: 'stop' }], usage: { total_tokens: 10 } }
      : { candidates: [{ content: { parts: [{ text: texto }] }, finishReason: 'STOP' }], usageMetadata: { promptTokenCount: 5, candidatesTokenCount: 5 } };
    ok({ ok: status < 400, status, json: async () => json, text: async () => `error ${status}` });
  }, c.ms ?? 1500);
});

const G = MODELOS_GEMINI, O = MODELOS_OPENROUTER;
const esGemini = (m) => G.includes(m);
const ESCENARIOS = [
  { id: 'A', nombre: 'Todo sano', c: () => ({ ms: 1500 }) },
  { id: 'B', nombre: 'Primer modelo colgado', c: (m) => (m === G[0] ? { colgado: true } : { ms: 1500 }) },
  { id: 'C', nombre: 'Gemini lento (25 s), OpenRouter sano', c: (m) => (esGemini(m) ? { ms: 25000 } : { ms: 2000 }) },
  { id: 'D', nombre: 'Primer modelo dado de baja (404)', c: (m) => (m === G[0] ? { ms: 150, status: 404 } : { ms: 1500 }) },
  { id: 'E', nombre: 'Gemini saturado (429), OpenRouter sano', c: (m) => (esGemini(m) ? { ms: 300, status: 429 } : { ms: 2000 }) },
  { id: 'F', nombre: 'Todos caídos (500)', c: () => ({ ms: 400, status: 500 }), falla: true },
  { id: 'G', nombre: 'Formato inválido en el primero', c: (m) => (m === G[0] ? { ms: 1500, texto: 'no es json' } : { ms: 1500, texto: '{"ok":true}' }),
    opciones: { validar: (t) => { try { return JSON.parse(t); } catch { return null; } } } },
  { id: 'H', nombre: 'Corrección con el primero colgado', c: (m) => (m === G[0] ? { colgado: true } : { ms: 12000 }),
    opciones: { maxTokens: 8192, json: true, timeoutMs: 40000, limiteMs: 200000 } },
  { id: 'I', nombre: 'Primero lento pero normal (5 s)', c: () => ({ ms: 5000 }) },
  { id: 'K', nombre: 'Caída general y vuelve (turnos 3 y 4 sanos)', c: () => (turnoActual < 2 ? { ms: 400, status: 500 } : { ms: 1500 }), recupera: true },
];

let fallas = 0;
const check = (nombre, ok, detalle = '') => { console.log(ok ? '  ✅' : '  ❌', nombre, detalle); if (!ok) fallas++; };

async function main_ia_failover() {
  console.log(`Versión: ${ANTES ? 'ANTES (8ccc65c, failover en serie)' : 'AHORA (functions/ia.js)'} · reloj ×${ESCALA}\n`);
  const resumen = {};
  for (const e of ESCENARIOS) {
    const ia = nuevaInstancia();
    comportamiento = e.c;
    const turnos = [];
    red.maxEnCurso = 0; red.cancelados = 0;
    for (let t = 0; t < 4; t++) {
      turnoActual = t;
      llamadas = [];
      const t0 = Date.now();
      let r = null, err = null;
      try {
        r = await ia.llamarIA({ sistema: 'Sos Aristóteles.', conversacion: [{ rol: 'user', texto: 'Hola' }],
          claveGemini: 'g', claveOpenRouter: 'o', opciones: { maxTokens: 512, ...(e.opciones || {}) } });
      } catch (x) { err = x; }
      turnos.push({ ms: Date.now() - t0, modelo: r?.modelo || null, error: err?.code || (err && err.message) || null, pedidos: llamadas.length, valor: r?.valor });
    }
    // esperar a que terminen los pedidos colgados o perdedores (no deben afectar al siguiente escenario)
    await new Promise((ok) => realSetTimeout(ok, 50));
    const s = (x) => (x / 1000).toFixed(1).padStart(5);
    console.log(`${e.id}. ${e.nombre}`);
    turnos.forEach((t, i) => console.log(`   turno ${i + 1}: ${s(t.ms)} s · ${t.pedidos} pedido(s) · ${t.modelo || 'ERROR ' + t.error}`));
    check('nunca más de 2 pedidos a la vez', red.maxEnCurso <= 2, `máximo ${red.maxEnCurso}`);
    resumen[e.id] = { nombre: e.nombre, turnosMs: turnos.map((t) => t.ms), totalMs: turnos.reduce((a, t) => a + t.ms, 0),
      pedidos: turnos.reduce((a, t) => a + t.pedidos, 0), errores: turnos.filter((t) => t.error).length };
    if (e.recupera) {
      check('turnos 1 y 2: «unavailable»; 3 y 4: responde', turnos[0].error === 'unavailable' && turnos[1].error === 'unavailable' && turnos[2].modelo && turnos[3].modelo,
        turnos.map((t) => t.modelo || t.error).join(', '));
    } else if (e.falla) {
      check('falla con «unavailable» en los 4 turnos', turnos.every((t) => t.error === 'unavailable'));
      check('no se pasa del límite de 45 s', turnos.every((t) => t.ms <= 46000), turnos.map((t) => s(t.ms)).join(' '));
    } else {
      check('responde en los 4 turnos', turnos.every((t) => t.modelo), turnos.map((t) => t.modelo || t.error).join(', '));
    }
    if (e.id === 'G') check('el valor validado llega', turnos.every((t) => t.valor?.ok === true));
    if (e.id === 'A') check('con todo sano, un solo pedido por turno', turnos.every((t) => t.pedidos === 1));
    if (e.id === 'B' && !ANTES) check('el pedido colgado se cancela al ganar el respaldo', red.cancelados >= 1 && red.enCurso === 0, `cancelados=${red.cancelados} en curso=${red.enCurso}`);
    if (e.id === 'I') check('primero lento normal: no se duplican pedidos', turnos.every((t) => t.pedidos === 1), turnos.map((t) => t.pedidos).join(' '));
    console.log(`   total ${s(resumen[e.id].totalMs)} s, ${resumen[e.id].pedidos} pedidos\n`);
  }
  // J. Cinco alumnos a la vez en la misma instancia, con el primer modelo colgado
  {
    const ia = nuevaInstancia();
    comportamiento = (m) => (m === G[0] ? { colgado: true } : { ms: 1500 });
    red.maxEnCurso = 0; llamadas = [];
    const t0 = Date.now();
    const rs = await Promise.allSettled([0, 1, 2, 3, 4].map(() => ia.llamarIA({ sistema: 's', conversacion: [{ rol: 'user', texto: 'x' }],
      claveGemini: 'g', claveOpenRouter: 'o', opciones: { maxTokens: 512 } })));
    const ms = Date.now() - t0;
    console.log(`J. Cinco alumnos a la vez, primer modelo colgado: ${(ms / 1000).toFixed(1)} s, ${llamadas.length} pedidos, máximo ${red.maxEnCurso} a la vez`);
    check('los 5 reciben respuesta', rs.every((r) => r.status === 'fulfilled'), rs.map((r) => r.value?.modelo || r.reason?.code).join(', '));
    check('como mucho 2 pedidos por alumno a la vez (10 en total)', red.maxEnCurso <= 10, `máximo ${red.maxEnCurso}`);
    resumen.J = { nombre: 'Cinco alumnos a la vez, primer modelo colgado', totalMs: ms, pedidos: llamadas.length };
    console.log('');
  }
  const salida = path.join(__dirname, 'salida', `ia_failover_${ANTES ? 'antes' : 'ahora'}.json`);
  fs.mkdirSync(path.dirname(salida), { recursive: true });
  fs.writeFileSync(salida, JSON.stringify(resumen, null, 2));
  if (process.argv.includes('--json')) console.log(JSON.stringify(resumen));
  console.log(fallas ? `${fallas} FALLA(S)` : 'TODO OK');
  process.exit(fallas ? 1 : 0);
}

main_ia_failover();
