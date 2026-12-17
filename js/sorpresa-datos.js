/**
 * js/sorpresa-datos.js — Datos de la pregunta sorpresa que comparten el inicio (js/sorpresa.js) y
 * el álbum (js/album.js). Todo vive en este dispositivo (localStorage), como la sorpresa.
 *
 * Historial (filosofia.sorpresa.historial.<uid>):
 *  - vistas:      preguntas ya mostradas (para no repetirlas pronto)
 *  - pendientes:  respondidas mal; vuelven como repaso a los 2 días
 *  - aConfirmar:  acertadas una vez; vuelven a la semana para confirmarlas
 *  - dominadas:   'tema/id' acertadas también en la confirmación («ideas que ya dominás»)
 *  - aciertos:    {tema, fecha} de cada sorpresa acertada (figurita dorada: 3 días distintos)
 *  - proxima:     la pregunta que se anunció para mañana (intriga)
 *
 * Versión: v1.0.0 (2026-12-17)
 */

export const ACIERTOS_DORADA = 3;       // sorpresas acertadas en días distintos para la figurita dorada
export const DIAS_CONFIRMAR = 7;        // una acertada vuelve a la semana; si se acierta otra vez, queda dominada

const leer = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
export const claveHistorial = (uid) => `filosofia.sorpresa.historial.${uid}`;

/** Historial con todos los campos (los historiales viejos no tienen los nuevos). */
export function historial(uid) {
  const h = (uid && leer(claveHistorial(uid))) || {};
  return {
    vistas: h.vistas || [],
    pendientes: h.pendientes || [],
    aConfirmar: h.aConfirmar || [],
    dominadas: h.dominadas || [],
    aciertos: h.aciertos || [],
    ultimoTema: h.ultimoTema || null,
    proxima: h.proxima || null
  };
}

/** Días distintos con la sorpresa acertada, por tema: Map tema → cantidad. */
export function aciertosPorTema(uid) {
  const dias = new Map();
  for (const a of historial(uid).aciertos) {
    if (!dias.has(a.tema)) dias.set(a.tema, new Set());
    dias.get(a.tema).add(a.fecha);
  }
  return new Map([...dias].map(([tema, s]) => [tema, s.size]));
}

/** { dominadas, enCamino }: ideas confirmadas y acertadas una vez (esperando la confirmación). */
export function dominio(uid) {
  const h = historial(uid);
  return { dominadas: h.dominadas.length, enCamino: h.aConfirmar.length };
}
