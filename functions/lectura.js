/**
 * functions/lectura.js — Transcripción de la lectura en voz alta (caza de conceptos).
 *
 * En los navegadores sin reconocimiento de voz (Firefox, Safari sin dictado, navegadores internos
 * de apps), la caza graba al alumno leyendo la definición de un concepto (WAV mono 16 kHz) y
 * llama a transcribirLectura. La función transcribe el audio con Gemini y devuelve el texto; el
 * navegador compara ese texto con la definición (70% de las palabras para que cuente).
 * A Gemini NO se le manda el texto esperado: así no puede «completar» una lectura que no se hizo.
 *
 * Límites: sesión iniciada, audio WAV de hasta ~45 s y LIMITE_DIARIO transcripciones por alumno
 * y por día (colección lectura_voz/{uid}, solo la escribe esta función).
 *
 * Versión: v1.0.0 (2026-12-18)
 */

const LIMITE_DIARIO = 400;            // una caza completa son ~50 conceptos, con reintentos
const MAX_BASE64 = 2200000;           // ~1,6 MB de WAV (45 s a 16 kHz, 16 bits, mono = 1,44 MB)
const TIMEOUT_MS = 20000;
const LIMITE_TOTAL_MS = 40000;
const INSTRUCCION = "Transcribí literalmente, en español, lo que dice la persona en este audio. " +
  "Devolvé solo las palabras que se escuchan, sin comillas, sin comentarios y sin corregir nada. " +
  "Si no se escucha a nadie hablar, devolvé exactamente: (silencio)";

function crearLectura({db, HttpsError, logger, modelos}) {
  function diaArgentina() {
    return new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
  }

  async function controlarCupo(uid) {
    const ref = db.collection("lectura_voz").doc(uid);
    const dia = diaArgentina();
    return db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const d = snap.exists ? snap.data() : {};
      const cantidad = d.dia === dia ? (d.cantidad || 0) : 0;
      if (cantidad >= LIMITE_DIARIO) {
        throw new HttpsError("resource-exhausted", "Llegaste al límite de lecturas grabadas de hoy. Seguí mañana.");
      }
      tx.set(ref, {uid, dia, cantidad: cantidad + 1, total: (d.total || 0) + 1});
    });
  }

  async function transcribirConGemini(modelo, clave, audio, timeoutMs) {
    const control = new AbortController();
    const timer = setTimeout(() => control.abort(), timeoutMs);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent?key=${clave}`,
        {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          signal: control.signal,
          body: JSON.stringify({
            contents: [{role: "user", parts: [
              {inline_data: {mime_type: "audio/wav", data: audio}},
              {text: INSTRUCCION},
            ]}],
            generationConfig: {maxOutputTokens: 2048},
          }),
        }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const datos = await res.json();
      const partes = datos.candidates?.[0]?.content?.parts || [];
      const texto = partes.filter((p) => !p.thought).map((p) => p.text || "").join(" ").trim();
      if (!texto) throw new Error(`respuesta vacía (${datos.candidates?.[0]?.finishReason || "sin candidatos"})`);
      return /^\(?silencio\)?\.?$/i.test(texto) ? "" : texto;
    } finally {
      clearTimeout(timer);
    }
  }

  async function transcribirLectura(request, clave) {
    if (!request.auth) throw new HttpsError("unauthenticated", "Iniciá sesión para que tu lectura cuente.");
    const audio = request.data?.audio;
    if (typeof audio !== "string" || audio.length < 1000 || audio.length > MAX_BASE64 || !/^UklGR/.test(audio)) {
      throw new HttpsError("invalid-argument", "La grabación no es válida (WAV de hasta 45 s).");
    }
    await controlarCupo(request.auth.uid);
    const inicio = Date.now();
    const errores = [];
    for (const modelo of modelos) {
      const restante = LIMITE_TOTAL_MS - (Date.now() - inicio);
      if (restante < 3000) break;
      try {
        const texto = await transcribirConGemini(modelo, clave, audio, Math.min(TIMEOUT_MS, restante));
        logger.info(`🎙️ transcribirLectura con ${modelo}: ${texto.split(/\s+/).filter(Boolean).length} palabras`);
        return {texto, modelo};
      } catch (e) {
        errores.push(`${modelo}: ${e.message}`);
      }
    }
    logger.error("❌ transcribirLectura sin modelo disponible", errores);
    throw new HttpsError("unavailable", "No se pudo revisar la lectura ahora. Probá de nuevo en un momento.");
  }

  return {transcribirLectura};
}

module.exports = {crearLectura, LIMITE_DIARIO};
