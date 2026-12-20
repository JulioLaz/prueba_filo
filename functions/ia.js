/**
 * functions/ia.js — Cadena de modelos de IA de las Cloud Functions (Gemini y OpenRouter).
 *
 * Versión: v1.0.0 (2026-12-20) — sale de index.js (V8.15) y cambia el failover en serie por uno
 * que aprende y corre en paralelo cuando hace falta:
 *   - Memoria de salud por instancia: un modelo que falla (tiempo agotado, 5xx, 429, respuesta
 *     vacía o con formato inválido) pasa al final de la fila por 30 s, 1, 2, 4… hasta 10 min; uno
 *     dado de baja (404), por 6 h. Si un proveedor falla 2 veces en 2 minutos, sus modelos van
 *     después de los del otro. Al responder bien, se borra la falla.
 *   - Respaldo en paralelo: si el modelo que está respondiendo tarda más de lo normal (2,5 veces lo
 *     que suele tardar; sin datos, 8 s en el chat y el 60% del tiempo máximo en la corrección), se
 *     lanza otro, de preferencia del otro proveedor, y gana el primero que responde bien; el otro se
 *     cancela. Nunca hay más de 2 pedidos a la vez. Si el que tardaba pierde, cuenta como falla leve.
 *   - Caída general: si todos los modelos fallaron hace poco, una sola vuelta de espera (4 s) en lugar
 *     de dos (el aviso «no disponible» llega en ~11 s y no en 25 s; si la IA ya volvió, responde).
 *   - Lo demás igual que V8.5-V8.14: vueltas con espera para los saturados, límite de tiempo total,
 *     validar(texto), mismo resultado {texto, tokens, finishReason, proveedor, modelo, ms, valor} y
 *     HttpsError("unavailable") si ninguno responde.
 * Prueba: tools/pruebas/ia_failover.cjs (IA simulada, antes/después).
 */

// ═══════════════════════════════════════════════════════════════
// 🤖 MODELOS DE IA (en orden de preferencia — editar acá cuando cambien)
// ═══════════════════════════════════════════════════════════════
// Gemini: los alias *-latest apuntan siempre a la versión vigente.
// V8.7 (2026-11-26): flash-lite-latest → 3.5 Flash-Lite y flash-latest → 3.8 Flash; los 2.x
// fueron dados de baja en 2026 y se quitaron. Si alguno deja de existir, falla al instante
// (404) y se pasa al siguiente.
const MODELOS_GEMINI = [
  "gemini-flash-lite-latest",
  "gemini-3.5-flash-lite",
  "gemini-flash-latest",
  "gemini-3.8-flash",
  "gemini-3.1-flash-lite",
];
// OpenRouter: los modelos ":free" cambian seguido; ver la lista con
// GET https://openrouter.ai/api/v1/models y actualizar si hace falta.
const MODELOS_OPENROUTER = [
  "google/gemma-4-31b-it:free",
  "google/gemma-4-26b-a4b-it:free",
  "nvidia/nemotron-3.5-super-vl:free",
  "openrouter/free",   // V8.7: enrutador de OpenRouter que elige un modelo gratis disponible
];

const TIMEOUT_MODELO_MS = 20000;     // si un modelo tarda más, se lo da por perdido
const LIMITE_TOTAL_MS = 45000;       // la función tiene 60 s: después de 45 s deja de probar
const MAX_TOKENS_RESPUESTA = 1024;   // margen para modelos que "piensan" antes de responder
const ESPERAS_ENTRE_VUELTAS_MS = [4000, 10000];  // antes de la 2ª y de la 3ª vuelta (saturados)
const MIN_TIEMPO_INTENTO_MS = 4000;              // con menos tiempo restante no se empieza otro intento

// Salud de los modelos y respaldo en paralelo
const ENFRIAR_BASE_MS = 30000;          // 1ª falla: 30 s al final de la fila; después se duplica
const ENFRIAR_MAX_MS = 10 * 60000;
const DADO_DE_BAJA_MS = 6 * 3600000;    // 404: el modelo no existe más
const VENTANA_PROVEEDOR_MS = 120000;    // 2 fallas de un proveedor en 2 min → sus modelos van después
const FALLAS_PROVEEDOR = 2;
const RESPALDO_SIN_DATOS_MS = 8000;     // chat: si no hay datos de cuánto tarda el modelo
const RESPALDO_MIN_MS = 6000;
const RESPALDO_MAX_CHAT_MS = 15000;
const MAX_EN_PARALELO = 2;

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const esSaturado = (error) => [429, 500, 503].includes(error.status);

// fetch con tiempo máximo; opciones.signal (opcional) también lo corta (respaldo que ganó)
async function fetchConTimeout(url, opciones = {}, timeoutMs = TIMEOUT_MODELO_MS) {
  const control = new AbortController();
  const externo = opciones.signal;
  const alAbortar = () => control.abort();
  if (externo) {
    if (externo.aborted) control.abort();
    else externo.addEventListener("abort", alAbortar, {once: true});
  }
  const timer = setTimeout(() => control.abort(), timeoutMs);
  try {
    return await fetch(url, {...opciones, signal: control.signal});
  } finally {
    clearTimeout(timer);
    if (externo) externo.removeEventListener("abort", alAbortar);
  }
}

function errorModelo(motivo, status) {
  const e = new Error(motivo);
  e.status = status;
  return e;
}

// opciones: {maxTokens, temperature, json, timeoutMs, signal}
// V8.7: los Gemini 3.x (y los alias *-latest, que apuntan a ellos) «piensan» antes de
// responder y ese pensamiento consume tokens de salida: se les da al menos 2048. Google
// recomienda no cambiarles la temperatura (con menos de 1.0 pueden repetirse).
const esGemini3 = (modelo) => /^gemini-(3|flash-latest|flash-lite-latest)/.test(modelo);

async function llamarGemini(modelo, clave, sistema, conversacion, opciones = {}) {
  const pedidos = opciones.maxTokens || MAX_TOKENS_RESPUESTA;
  const generationConfig = esGemini3(modelo) ?
    {maxOutputTokens: Math.max(pedidos, 2048)} :
    {maxOutputTokens: pedidos, temperature: opciones.temperature ?? 0.7};
  if (opciones.json) generationConfig.responseMimeType = "application/json";
  const res = await fetchConTimeout(
    `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent?key=${clave}`,
    {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        contents: conversacion.map((t) => ({
          role: t.rol === "assistant" ? "model" : "user",
          parts: [{text: t.texto}],
        })),
        systemInstruction: {parts: [{text: sistema}]},
        generationConfig,
      }),
      signal: opciones.signal,
    },
    opciones.timeoutMs
  );
  if (!res.ok) throw errorModelo(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`, res.status);
  const datos = await res.json();
  const candidato = datos.candidates?.[0];
  const texto = (candidato?.content?.parts || []).map((p) => p.text || "").join("").trim();
  if (!texto) throw errorModelo(`respuesta vacía (${candidato?.finishReason || "sin candidatos"})`, "vacia");
  return {
    texto,
    tokens: (datos.usageMetadata?.promptTokenCount || 0) + (datos.usageMetadata?.candidatesTokenCount || 0),
    finishReason: candidato.finishReason === "MAX_TOKENS" ? "length" : "stop",
  };
}

async function llamarOpenRouter(modelo, clave, sistema, conversacion, opciones = {}) {
  const res = await fetchConTimeout("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${clave}`,
      "HTTP-Referer": "https://juliolaz.github.io/prueba_filo/",
      "X-Title": "Filosofia App",
    },
    body: JSON.stringify({
      model: modelo,
      messages: [
        {role: "system", content: sistema},
        ...conversacion.map((t) => ({role: t.rol, content: t.texto})),
      ],
      max_tokens: opciones.maxTokens || MAX_TOKENS_RESPUESTA,
      temperature: opciones.temperature ?? 0.7,
      // V8.5: los modelos que «piensan» (p. ej. Nemotron) gastaban todo en razonar y
      // devolvían vacío; con esfuerzo bajo y sin devolver el razonamiento llegan a responder.
      reasoning: {effort: "low", exclude: true},
    }),
    signal: opciones.signal,
  }, opciones.timeoutMs);
  if (!res.ok) throw errorModelo(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`, res.status);
  const datos = await res.json();
  const eleccion = datos.choices?.[0];
  const texto = (eleccion?.message?.content || "").trim();
  if (!texto) throw errorModelo(`respuesta vacía (${eleccion?.finish_reason || "sin opciones"})`, "vacia");
  return {
    texto,
    tokens: datos.usage?.total_tokens || 0,
    finishReason: eleccion.finish_reason === "length" ? "length" : "stop",
  };
}

/**
 * crearIA({logger, HttpsError}) → {llamarIA, estadoSalud}
 * La memoria de salud vive mientras viva la instancia de la función (se comparte entre los
 * pedidos que atiende; una instancia nueva empieza sin datos y se comporta como antes).
 */
function crearIA({logger, HttpsError}) {
  const salud = new Map();      // "proveedor/modelo" → {fallas, hasta}
  const demoras = new Map();    // "proveedor/modelo|C|L" → promedio móvil de ms al responder
  const fallasProveedor = {gemini: [], openrouter: []};
  const ahora = () => Date.now();

  const clave = ({proveedor, modelo}) => `${proveedor}/${modelo}`;

  function registrarExito(c, ms, largo) {
    salud.delete(clave(c));
    const k = `${clave(c)}|${largo ? "L" : "C"}`;
    const previo = demoras.get(k);
    demoras.set(k, previo == null ? ms : Math.round(previo * 0.7 + ms * 0.3));
  }

  function registrarFalla(c, tipo) {
    const k = clave(c);
    const s = salud.get(k) || {fallas: 0, hasta: 0};
    s.fallas++;
    s.hasta = ahora() + (tipo === 404 ?
      DADO_DE_BAJA_MS :
      Math.min(ENFRIAR_BASE_MS * 2 ** (s.fallas - 1), ENFRIAR_MAX_MS));
    s.dadoDeBaja = tipo === 404;
    salud.set(k, s);
    if (tipo !== 404 && tipo !== "formato") {
      const lista = fallasProveedor[c.proveedor];
      lista.push(ahora());
      while (lista.length && ahora() - lista[0] > VENTANA_PROVEEDOR_MS) lista.shift();
    }
  }

  // Orden: sanos (de un proveedor sin problemas) → sanos de un proveedor con fallas → enfriando →
  // dados de baja. Dentro de cada grupo, el orden de preferencia de las listas.
  function ordenar(candidatos) {
    const t = ahora();
    const degradado = (p) => fallasProveedor[p].filter((x) => t - x <= VENTANA_PROVEEDOR_MS).length >= FALLAS_PROVEEDOR;
    const rango = (c) => {
      const s = salud.get(clave(c));
      if (s && s.hasta > t) return s.dadoDeBaja ? 3 : 2;
      return degradado(c.proveedor) ? 1 : 0;
    };
    return candidatos.map((c, i) => ({c, i, r: rango(c)})).sort((a, b) => a.r - b.r || a.i - b.i).map((x) => x.c);
  }

  function esperaRespaldo(c, opciones) {
    if (opciones.respaldoMs) return opciones.respaldoMs;
    const timeout = opciones.timeoutMs || TIMEOUT_MODELO_MS;
    const largo = timeout > TIMEOUT_MODELO_MS;
    const media = demoras.get(`${clave(c)}|${largo ? "L" : "C"}`);
    const base = media != null ? 2.5 * media : (largo ? 0.6 * timeout : RESPALDO_SIN_DATOS_MS);
    return Math.round(Math.min(Math.max(base, RESPALDO_MIN_MS), largo ? 0.75 * timeout : RESPALDO_MAX_CHAT_MS));
  }

  /**
   * Prueba los modelos hasta que uno responda (ver la reseña del archivo).
   * opciones: {maxTokens, temperature, json, timeoutMs, limiteMs, validar, respaldoMs}.
   *   validar(texto) → valor o null: si devuelve null, la respuesta se descarta
   *   (formato inválido) y se prueba otro modelo; el valor queda en r.valor.
   */
  async function llamarIA({sistema, conversacion, claveGemini, claveOpenRouter, opciones = {}}) {
    const todos = [
      ...(claveGemini ? MODELOS_GEMINI.map((m) => ({proveedor: "gemini", modelo: m})) : []),
      ...(claveOpenRouter ? MODELOS_OPENROUTER.map((m) => ({proveedor: "openrouter", modelo: m})) : []),
    ];
    const claves = {gemini: claveGemini, openrouter: claveOpenRouter};
    const fallas = [];
    const limite = opciones.limiteMs || LIMITE_TOTAL_MS;
    const largo = (opciones.timeoutMs || TIMEOUT_MODELO_MS) > TIMEOUT_MODELO_MS;
    const inicioTotal = ahora();
    const restante = () => limite - (ahora() - inicioTotal);

    async function ejecutar(c, opcionesIntento) {
      const r = c.proveedor === "gemini" ?
        await llamarGemini(c.modelo, claves.gemini, sistema, conversacion, opcionesIntento) :
        await llamarOpenRouter(c.modelo, claves.openrouter, sistema, conversacion, opcionesIntento);
      if (opciones.validar) {
        r.valor = opciones.validar(r.texto);
        if (r.valor == null) throw errorModelo("formato de respuesta inválido", "formato");
      }
      return r;
    }

    // Una vuelta: hasta MAX_EN_PARALELO pedidos a la vez; gana el primero que responde bien.
    const carrera = (lista, vuelta) => new Promise((resolver) => {
      const cola = [...lista];
      const activos = new Set();
      const saturados = [];
      let terminado = false;
      let timerRespaldo = null;

      const cerrar = (resultado) => {
        if (terminado) return;
        terminado = true;
        clearTimeout(timerRespaldo);
        for (const a of activos) {
          a.cancelado = true;
          if (ahora() - a.inicio > a.respaldoMs) registrarFalla(a, "lento");   // perdió por lento
          a.control.abort();
        }
        resolver(resultado);
      };

      const siguiente = () => {
        if (!cola.length) return null;
        const ocupados = new Set([...activos].map((a) => a.proveedor));
        let i = activos.size ? cola.findIndex((c) => !ocupados.has(c.proveedor)) : 0;
        if (i < 0) i = 0;
        return cola.splice(i, 1)[0];
      };

      const programarRespaldo = () => {
        clearTimeout(timerRespaldo);
        if (terminado || activos.size !== 1 || !cola.length) return;
        const [a] = activos;
        timerRespaldo = setTimeout(() => {
          if (terminado || activos.size !== 1 || !cola.length || restante() < MIN_TIEMPO_INTENTO_MS) return;
          logger.info(`🏁 ${a.proveedor}/${a.modelo} tarda más de ${Math.round(a.respaldoMs / 1000)} s: respaldo en paralelo`);
          lanzar();
        }, Math.max(0, a.inicio + a.respaldoMs - ahora()));
      };

      const lanzar = () => {
        if (terminado) return;
        if (restante() < MIN_TIEMPO_INTENTO_MS) {
          if (!activos.size) {
            fallas.push("límite de tiempo total alcanzado");
            cerrar({saturados});
          }
          return;
        }
        const c = siguiente();
        if (!c) {
          if (!activos.size) cerrar({saturados});
          return;
        }
        const intento = {...c, inicio: ahora(), control: new AbortController(), cancelado: false,
          respaldoMs: esperaRespaldo(c, opciones)};
        activos.add(intento);
        const opcionesIntento = {...opciones, timeoutMs: Math.min(opciones.timeoutMs || TIMEOUT_MODELO_MS, restante()),
          signal: intento.control.signal};
        ejecutar(c, opcionesIntento).then((r) => {
          activos.delete(intento);
          if (terminado) return;
          const ms = ahora() - intento.inicio;
          registrarExito(c, ms, largo);
          if (fallas.length || activos.size) logger.info(`↪️ Respondió ${c.proveedor}/${c.modelo} (${fallas.length} falla(s) antes)`);
          cerrar({ganador: {...r, proveedor: c.proveedor, modelo: c.modelo, ms}});
        }, (error) => {
          activos.delete(intento);
          if (intento.cancelado) return;
          const motivo = error.name === "AbortError" ? "timeout" : error.message;
          logger.warn(`⚠️ ${c.proveedor}/${c.modelo} no respondió (vuelta ${vuelta + 1}): ${motivo}`);
          fallas.push(`${c.modelo}: ${motivo}`);
          registrarFalla(c, error.name === "AbortError" ? "timeout" : error.status);
          if (esSaturado(error)) saturados.push(c);
          if (terminado) return;
          lanzar();
          programarRespaldo();
        });
        programarRespaldo();
      };

      lanzar();
    });

    let pendientes = ordenar(todos);
    // Si TODOS los modelos fallaron hace poco (caída general), una sola vuelta de espera (4 s) en lugar
    // de dos: el alumno recibe el aviso en ~11 s y no en 25-45 s, y si la IA ya volvió, responde.
    const t0 = ahora();
    const caidaGeneral = todos.length > 0 && todos.every((c) => (salud.get(clave(c))?.hasta || 0) > t0);
    const maxVueltas = caidaGeneral ? 1 : ESPERAS_ENTRE_VUELTAS_MS.length;
    if (caidaGeneral) logger.warn("🧯 Todos los modelos fallaron hace poco: una sola vuelta de espera");
    for (let vuelta = 0; pendientes.length && vuelta <= maxVueltas; vuelta++) {
      if (vuelta > 0) {
        const espera = ESPERAS_ENTRE_VUELTAS_MS[vuelta - 1];
        if (restante() - espera < MIN_TIEMPO_INTENTO_MS) break;
        logger.info(`🔁 Modelos saturados: vuelta ${vuelta + 1} en ${espera / 1000} s (${pendientes.length} modelo/s)`);
        await esperar(espera);
      }
      const r = await carrera(pendientes, vuelta);
      if (r.ganador) return r.ganador;
      pendientes = todos.filter((c) => r.saturados.some((s) => s.proveedor === c.proveedor && s.modelo === c.modelo));
    }
    logger.error(`❌ Ningún modelo respondió: ${fallas.join(" | ")}`);
    throw new HttpsError("unavailable", "El filósofo no está disponible en este momento. Probá de nuevo en un minuto.");
  }

  // Para las pruebas y los registros: estado de la memoria de salud
  const estadoSalud = () => ({
    modelos: Object.fromEntries([...salud].map(([k, s]) => [k, {...s, restanteMs: Math.max(0, s.hasta - ahora())}])),
    demoras: Object.fromEntries(demoras),
  });

  return {llamarIA, estadoSalud};
}

module.exports = {
  crearIA, fetchConTimeout, llamarGemini, llamarOpenRouter, esGemini3,
  MODELOS_GEMINI, MODELOS_OPENROUTER, TIMEOUT_MODELO_MS, LIMITE_TOTAL_MS, MAX_TOKENS_RESPUESTA,
};
