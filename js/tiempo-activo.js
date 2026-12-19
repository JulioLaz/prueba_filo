/**
 * js/tiempo-activo.js — Reloj del tiempo ACTIVO de una página (tiempo de estudio real).
 *
 * Cuenta solo mientras la página está visible y el alumno hace algo (tocar, escribir, desplazar,
 * mover el mouse). Si pasan 90 s sin ninguna acción, se detiene (esos 90 s sí cuentan) hasta la
 * próxima acción. Con la pestaña oculta no cuenta.
 * Excepciones, para no cortar a quien mira o escucha:
 *  - con un video o audio de la página sonando, o con la lectura en voz alta del navegador
 *    (speechSynthesis), cuenta como acción;
 *  - con el foco dentro de un iframe (video de YouTube, material en el panel del hub), sigue
 *    contando hasta 15 min desde la última acción en esta página.
 *
 * firebase.js lo instala en cada página y saveProgress no guarda más segundos que los activos
 * (así el tiempo de estudio y los relojes de arena de la vitrina no suben con la página abierta
 * sin usar). crearReloj es una función pura (recibe el tiempo) para probarla sin navegador.
 *
 * Versión: v1.0.0 (2026-12-19)
 */
export const INACTIVO_MS = 90 * 1000;
export const ENFOCADO_MS = 15 * 60 * 1000;
const CADA_MS = 5000;   // revisión de video/audio sonando y del foco en un iframe

/** Reloj puro: `t` es la hora en ms (Date.now() en el navegador). */
export function crearReloj({ ahora = 0, visible = true } = {}) {
  let activo = 0;          // ms activos acumulados
  let marca = ahora;       // hasta dónde ya se contó
  let ultima = ahora;      // última acción del alumno
  let limite = INACTIVO_MS;
  let vis = visible;
  const avanzar = (t) => {
    if (vis) {
      const hasta = Math.min(t, ultima + limite);
      if (hasta > marca) activo += hasta - marca;
    }
    marca = Math.max(marca, t);
  };
  return {
    accion(t) { avanzar(t); ultima = Math.max(ultima, t); },
    enfocado(t, si) { avanzar(t); limite = si ? ENFOCADO_MS : INACTIVO_MS; },
    visibilidad(t, v) { avanzar(t); if (v && !vis) ultima = Math.max(ultima, t); vis = v; },
    segundos(t) { avanzar(t); return Math.floor(activo / 1000); }
  };
}

/** Instala el reloj en la página (una sola vez) y devuelve { segundos() }. */
export function instalarReloj(win = window) {
  if (win.__relojActivo) return win.__relojActivo;
  const doc = win.document;
  const ahora = () => Date.now();
  const reloj = crearReloj({ ahora: ahora(), visible: doc.visibilityState !== 'hidden' });
  let previa = 0;
  const onAccion = () => {
    const t = ahora();
    if (t - previa < 1000) return;   // basta una marca por segundo
    previa = t;
    reloj.accion(t);
  };
  const op = { capture: true, passive: true };
  ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'input'].forEach((e) => win.addEventListener(e, onAccion, op));
  doc.addEventListener('scroll', onAccion, op);
  doc.addEventListener('visibilitychange', () => reloj.visibilidad(ahora(), doc.visibilityState !== 'hidden'));
  win.setInterval(() => {
    const t = ahora();
    const sonando = [...doc.querySelectorAll('video, audio')].some((m) => !m.paused && !m.ended)
      || !!win.speechSynthesis?.speaking;
    if (sonando) reloj.accion(t);
    reloj.enfocado(t, doc.activeElement?.tagName === 'IFRAME');
  }, CADA_MS);
  win.__relojActivo = { segundos: () => reloj.segundos(ahora()) };
  return win.__relojActivo;
}
