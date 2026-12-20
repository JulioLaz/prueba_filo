/**
 * js/vitrina.js — Vitrina de logros debajo del título del inicio (index.html).
 *
 * Siete grupos de íconos (dibujos propios en SVG, no emojis), de mayor a menor:
 *  - laureles:  unidades completas (todos los temas de la unidad aprobados): el gran premio;
 *  - coronas:   temas de unidad aprobados;
 *  - medallas:  exámenes orales aprobados, de bronce (aprobado), plata (8) u oro (9 o 10) según la
 *               mejor nota; se muestra una de cada color con «×N»;
 *  - claquetas: shorts filosóficos: una cuando el docente lo marca como hecho y otra si llega más
 *               allá del curso (a la escuela o a las redes) (short.html);
 *  - trofeos:   actividades aprobadas de todos los temas (sin los exámenes, que dan medalla);
 *  - relojes:   relojes de arena, uno cada 30 min de estudio (tiempo activo de todas las actividades,
 *               con el tope por intento de js/progreso-tarjetas.js);
 *  - estrellas: preguntas sorpresa acertadas (las más chicas).
 * Para que no se llene, se juntan por niveles: cada 5 coronas, 5 claquetas, 5 trofeos, 5 relojes o 10 estrellas
 * se convierten en un ícono grande con brillo; con muchos grandes se muestra uno solo con «×N».
 * Un grupo vacío muestra su ícono en gris (lo que se puede ganar).
 * Lo nuevo desde la última visita en este dispositivo «se pega» con una animación
 * (localStorage filosofia.vitrina.<uid>; sin animación la primera vez en el dispositivo y con
 * «reducir movimiento»). Al tocarla muestra el detalle («3 de 21 temas aprobados»…).
 *
 * Datos: el progreso de js/progreso-tarjetas.js y el historial de la sorpresa (js/sorpresa-datos.js),
 * que js/sorpresa.js ya trajo de Firebase cuando avisa «sorpresa:lista»; solo consulta la cantidad de
 * shorts hechos y escalados del alumno (js/shorts-datos.js). Solo alumnos (y el docente en «Vista: Como alumno»).
 *
 * Versión: v1.5.0 (2026-12-20) — claquetas: una por short hecho y otra si escala (escuela o redes)
 * v1.4.0 (2026-12-19) — claquetas por short filosófico aprobado, después de las medallas
 * v1.3.0 (2026-12-19) — laureles por unidad completa y medallas de bronce/plata/oro por la
 *   nota del examen oral (antes: medalla por puntería de la caza, que queda solo dentro de la caza);
 *   los exámenes ya no suman trofeos
 * v1.2.0 (2026-12-19) — relojes de arena por el tiempo invertido en estudiar (`segundos` de
 *   cada tema en js/progreso-tarjetas.js; uno cada MINUTOS_RELOJ), entre los trofeos y las medallas
 * v1.1.0 (2026-12-18) — medallas de puntería de la caza de conceptos (`medalla` de cada
 *   tema en js/progreso-tarjetas.js, que viene de progreso_temas …_caza.mejorPunteria)
 * v1.0.0 (2026-12-17)
 */
import { historial } from './sorpresa-datos.js';
import { contarClaquetas } from './shorts-datos.js';

export const NIVELES = { coronas: 5, claquetas: 5, trofeos: 5, relojes: 5, estrellas: 10 };   // cuántos chicos forman uno grande
export const MINUTOS_RELOJ = 30;   // minutos de estudio por reloj de arena
export const NOTA_ORO = 9;         // medalla del examen: oro con 9 o 10, plata con 8, bronce al aprobar
export const NOTA_PLATA = 8;
const COLORES = ['oro', 'plata', 'bronce'];
const GRUPOS = ['laureles', 'coronas', 'medallas', 'claquetas', 'trofeos', 'relojes', 'estrellas'];
const SINGULAR = { laureles: 'laurel', coronas: 'corona', medallas: 'medalla', claquetas: 'claqueta', trofeos: 'trofeo', relojes: 'reloj', estrellas: 'estrella' };
const NOMBRE_UNIDAD = (u) => `Unidad ${String(u).replace(/^UNIDAD_/, '')}`;
const MAX_GRANDES = 3;   // con más grandes que esto se muestra uno solo con «×N»
const leer = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const ICONOS = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="vit-oro" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#f6c443"/><stop offset="1" stop-color="#c98a12"/>
    </linearGradient>
    <g id="vit-rama">
      <path d="M19 29.5C9.5 28.5 4.5 21 5.5 7" fill="none" stroke="#8a5a00" stroke-width="1.5" stroke-linecap="round"/>
      <g fill="currentColor" stroke="#8a5a00" stroke-width=".7">
        <ellipse cx="5.6" cy="5.5" rx="1.7" ry="3.4"/>
        <ellipse cx="3.6" cy="11.5" rx="1.6" ry="3.4" transform="rotate(-25 3.6 11.5)"/>
        <ellipse cx="8.6" cy="11" rx="1.5" ry="3.1" transform="rotate(30 8.6 11)"/>
        <ellipse cx="4.6" cy="18" rx="1.6" ry="3.4" transform="rotate(-45 4.6 18)"/>
        <ellipse cx="9.8" cy="17" rx="1.5" ry="3.1" transform="rotate(15 9.8 17)"/>
        <ellipse cx="8" cy="23.8" rx="1.6" ry="3.4" transform="rotate(-65 8 23.8)"/>
        <ellipse cx="12.6" cy="21.8" rx="1.5" ry="3" transform="rotate(-5 12.6 21.8)"/>
        <ellipse cx="13.6" cy="27.6" rx="1.5" ry="3.2" transform="rotate(-80 13.6 27.6)"/>
      </g>
    </g>
    <symbol id="vit-laurel" viewBox="0 0 40 32">
      <use href="#vit-rama"/>
      <use href="#vit-rama" transform="translate(40 0) scale(-1 1)"/>
      <path d="M15 28.5l5 2.5 5-2.5-1.5 3.5-3.5-1.4-3.5 1.4z" fill="#d6336c"/>
    </symbol>
    <symbol id="vit-claqueta" viewBox="0 0 30 28">
      <rect x="2" y="11" width="26" height="15" rx="2" fill="currentColor" stroke="#8a5a00" stroke-width="1.2"/>
      <path d="M2 7.2L26.4 2.4l1.1 4.8L3.1 12z" fill="currentColor" stroke="#8a5a00" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M7.2 6.2l3.1 4.4M13.2 5l3.1 4.4M19.2 3.8l3.1 4.4" stroke="#44337a" stroke-width="2.4"/>
      <path d="M2.6 15.5h24.8" stroke="#8a5a00" stroke-width="1"/>
      <path d="M12.5 18v5.5l4.8-2.75z" fill="#805ad5"/>
    </symbol>
    <symbol id="vit-corona" viewBox="0 0 32 26">
      <path d="M2 8l7 6 7-11 7 11 7-6-3 14H5z" fill="currentColor" stroke="#8a5a00" stroke-width="1.2" stroke-linejoin="round"/>
      <rect x="5" y="21" width="22" height="4" rx="1.5" fill="currentColor" stroke="#8a5a00" stroke-width="1.2"/>
      <circle cx="2" cy="7" r="2" fill="currentColor"/><circle cx="16" cy="2.5" r="2.2" fill="currentColor"/><circle cx="30" cy="7" r="2" fill="currentColor"/>
      <circle cx="16" cy="15" r="2.2" fill="#d6336c"/>
    </symbol>
    <symbol id="vit-trofeo" viewBox="0 0 32 32">
      <path d="M9 3h14v8a7 7 0 0 1-14 0z" fill="currentColor" stroke="#8a5a00" stroke-width="1.2"/>
      <path d="M9 6H4v2a6 6 0 0 0 6 6M23 6h5v2a6 6 0 0 1-6 6" fill="none" stroke="currentColor" stroke-width="2.2"/>
      <path d="M14 18h4v5h-4z" fill="currentColor"/>
      <rect x="9" y="23" width="14" height="6" rx="1.5" fill="currentColor" stroke="#8a5a00" stroke-width="1.2"/>
    </symbol>
    <symbol id="vit-reloj" viewBox="0 0 24 32">
      <rect x="2" y="1" width="20" height="4" rx="1.5" fill="currentColor" stroke="#8a5a00" stroke-width="1.2"/>
      <rect x="2" y="27" width="20" height="4" rx="1.5" fill="currentColor" stroke="#8a5a00" stroke-width="1.2"/>
      <path d="M5 5h14c0 6-5 8-5 11s5 5 5 11H5c0-6 5-8 5-11S5 11 5 5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M8 10h8c-1 2-3 3.5-4 4.5-1-1-3-2.5-4-4.5zM7 26c0-2.5 3-4.5 5-6 2 1.5 5 3.5 5 6z" fill="currentColor"/>
      <path d="M12 15v5" stroke="currentColor" stroke-width="1"/>
    </symbol>
    <symbol id="vit-medalla" viewBox="0 0 28 32">
      <path d="M7 1h6l-3 11H4zM21 1h-6l3 11h6z" fill="#805ad5" stroke="#44337a" stroke-width="1"/>
      <circle cx="14" cy="21" r="9.5" fill="currentColor" stroke="#8a5a00" stroke-width="1.2"/>
      <path d="M14 15.5l1.7 3.4 3.8.5-2.7 2.7.6 3.8-3.4-1.8-3.4 1.8.6-3.8-2.7-2.7 3.8-.5z" fill="#fff3b0" stroke="#8a5a00" stroke-width=".6"/>
    </symbol>
    <symbol id="vit-estrella" viewBox="0 0 24 24">
      <path d="M12 1.8l3 6.3 6.9.9-5 4.8 1.2 6.9L12 17.4l-6.1 3.3 1.2-6.9-5-4.8 6.9-.9z" fill="currentColor" stroke="#8a5a00" stroke-width="1" stroke-linejoin="round"/>
    </symbol>
  </defs>
</svg>`;

const ESTILO = `
#vitrina{display:inline-flex;flex-wrap:wrap;align-items:flex-end;justify-content:center;gap:6px 14px;max-width:100%;
  margin:14px auto 4px;padding:8px 14px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(246,196,67,.25);
  cursor:pointer;font:inherit;color:inherit}
#vitrina:hover{border-color:rgba(246,196,67,.55)}
#vitrina:focus-visible{outline:3px solid #805ad5;outline-offset:2px}
#vitrina[hidden]{display:none}
.vit-grupo{display:inline-flex;align-items:flex-end;gap:3px;flex-wrap:wrap;justify-content:center}
.vit-grupo + .vit-grupo{padding-left:14px;border-left:1px solid rgba(255,255,255,.15)}
.vit-ico{display:inline-block;color:#f6c443;filter:drop-shadow(0 1px 2px rgba(0,0,0,.45))}
.vit-ico svg{display:block;width:100%;height:100%}
.vit-ico use{fill:url(#vit-oro)}
.vit-grande{filter:drop-shadow(0 0 6px rgba(255,214,92,.85)) drop-shadow(0 1px 2px rgba(0,0,0,.5))}
.vit-vacio{color:rgba(255,255,255,.22);filter:none}
.vit-vacio use{fill:currentColor}
.vit-laurel{width:46px;height:37px}
.vit-medalla.vit-plata{color:#d9e2ec}.vit-medalla.vit-bronce{color:#d08a4a}
.vit-medalla.vit-plata use,.vit-medalla.vit-bronce use{fill:currentColor}
.vit-claqueta{width:26px;height:24px}.vit-claqueta.vit-grande{width:38px;height:35px}
.vit-corona{width:34px;height:28px}.vit-corona.vit-grande{width:50px;height:41px}
.vit-trofeo{width:24px;height:24px}.vit-trofeo.vit-grande{width:36px;height:36px}
.vit-reloj{width:18px;height:24px}.vit-reloj.vit-grande{width:27px;height:36px}
.vit-medalla{width:22px;height:25px}
.vit-estrella{width:16px;height:16px}.vit-estrella.vit-grande{width:28px;height:28px}
.vit-color{display:inline-flex;align-items:flex-end}
.vit-por{font-size:.8rem;font-weight:700;color:#f6c443;margin:0 4px 2px 1px}
.vit-nuevo{animation:vit-pegar .9s cubic-bezier(.2,1.6,.4,1) both}
@keyframes vit-pegar{0%{transform:scale(2.6) rotate(-25deg);opacity:0}60%{opacity:1}100%{transform:none;opacity:1}}
@media (prefers-reduced-motion: reduce){.vit-nuevo{animation:none}}
#vitrina-detalle{max-width:520px;margin:6px auto 0;padding:10px 14px;border-radius:12px;background:rgba(0,0,0,.25);
  font-size:.9rem;line-height:1.5;text-align:left}
#vitrina-detalle[hidden]{display:none}
#vitrina-detalle ul{margin:0;padding-left:18px}
#vitrina-detalle .vit-regla{margin:6px 0 0;opacity:.8;font-size:.82rem}
@media (max-width:480px){#vitrina{gap:6px 16px;padding:6px 10px}.vit-grupo + .vit-grupo{padding-left:0;border-left:0}}
`;

/** Cuántos íconos grandes y chicos corresponden a una cantidad (cada `nivel` chicos, uno grande). */
export function niveles(n, nivel) {
  return { grandes: Math.floor(n / nivel), chicos: n % nivel };
}

/** Color de la medalla de un examen según la nota (null si no está aprobado). */
export function colorMedalla(t) {
  if (!t?.examenAprobado) return null;
  return t.notaExamen >= NOTA_ORO ? 'oro' : t.notaExamen >= NOTA_PLATA ? 'plata' : 'bronce';
}

/** Laureles, coronas, medallas, claquetas, trofeos, relojes y estrellas del alumno, con los totales posibles.
 *  shorts: { hechos, escalados } (o un número de hechos). */
export function contar(estado, uid, shorts = 0) {
  const sh = typeof shorts === 'number' ? { hechos: shorts, escalados: 0 } : { hechos: shorts?.hechos || 0, escalados: shorts?.escalados || 0 };
  const temas = [...(estado?.porTema?.values() || [])];
  const segundos = temas.reduce((s, t) => s + (t.segundos || 0), 0);
  const unidades = new Map();
  temas.forEach((t) => { if (t.unidad) unidades.set(t.unidad, [...(unidades.get(t.unidad) || []), t]); });
  const completas = [...unidades].filter(([, ts]) => ts.every((t) => t.aprobado)).map(([u]) => u);
  const medallas = { oro: 0, plata: 0, bronce: 0 };
  temas.forEach((t) => { const c = colorMedalla(t); if (c) medallas[c]++; });
  return {
    laureles: completas.length,
    unidadesCompletas: completas,
    totalUnidades: unidades.size,
    coronas: temas.filter((t) => t.aprobado).length,
    medallas,
    claquetas: sh.hechos + sh.escalados,
    shortsHechos: sh.hechos,
    shortsEscalados: sh.escalados,
    totalExamenes: temas.filter((t) => t.tieneExamen).length,
    trofeos: temas.reduce((s, t) => s + (t.aprobadas || 0) - (t.examenAprobado ? 1 : 0), 0),
    relojes: Math.floor(segundos / (MINUTOS_RELOJ * 60)),
    minutosEstudio: Math.floor(segundos / 60),
    estrellas: historial(uid).aciertos.length,
    totalTemas: temas.length,
    totalActividades: temas.reduce((s, t) => s + (t.total || 0) - (t.tieneExamen ? 1 : 0), 0)
  };
}

const ico = (tipo, { grande = false, vacio = false, nuevo = false, clase = '' } = {}) =>
  `<span class="vit-ico vit-${tipo}${clase ? ` ${clase}` : ''}${grande ? ' vit-grande' : ''}${vacio ? ' vit-vacio' : ''}${nuevo ? ' vit-nuevo' : ''}"><svg><use href="#vit-${tipo}"/></svg></span>`;

// Laureles: uno por unidad completa (pocos: no se juntan)
function htmlLaureles(n, antes) {
  if (!n) return `<span class="vit-grupo" data-grupo="laureles">${ico('laurel', { vacio: true })}</span>`;
  let html = '';
  for (let i = 0; i < n; i++) html += ico('laurel', { grande: true, nuevo: antes != null && i >= antes });
  return `<span class="vit-grupo" data-grupo="laureles">${html}</span>`;
}

// Medallas: una por color con «×N»; se pega la de un color que aumentó (también al pasar de bronce a oro)
function htmlMedallas(m, antes) {
  const total = COLORES.reduce((s, c) => s + m[c], 0);
  if (!total) return `<span class="vit-grupo" data-grupo="medallas">${ico('medalla', { vacio: true })}</span>`;
  const html = COLORES.filter((c) => m[c]).map((c) =>
    `<span class="vit-color" data-color="${c}">${ico('medalla', { clase: `vit-${c}`, nuevo: antes != null && m[c] > (antes[c] || 0) })}${m[c] > 1 ? `<span class="vit-por">×${m[c]}</span>` : ''}</span>`).join('');
  return `<span class="vit-grupo" data-grupo="medallas">${html}</span>`;
}

// Íconos de un grupo; marca como nuevos los que no estaban en la visita anterior (antes = cantidad vieja)
function htmlGrupo(tipo, n, antes) {
  const nivel = NIVELES[tipo];
  const nombre = SINGULAR[tipo];
  if (!n) return `<span class="vit-grupo" data-grupo="${tipo}">${ico(nombre, { vacio: true })}</span>`;
  const ahora = niveles(n, nivel);
  const previo = antes == null ? ahora : niveles(Math.min(antes, n), nivel);
  const subioNivel = ahora.grandes > previo.grandes;
  let html = '';
  if (ahora.grandes > MAX_GRANDES) {
    html += ico(nombre, { grande: true, nuevo: subioNivel }) + `<span class="vit-por">×${ahora.grandes}</span>`;
  } else {
    for (let i = 0; i < ahora.grandes; i++) html += ico(nombre, { grande: true, nuevo: subioNivel && i >= previo.grandes });
  }
  const chicosViejos = subioNivel ? 0 : previo.chicos;
  for (let i = 0; i < ahora.chicos; i++) html += ico(nombre, { nuevo: antes != null && i >= chicosViejos });
  return `<span class="vit-grupo" data-grupo="${tipo}">${html}</span>`;
}

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
// «4 h 20 min», «45 min», «2 h»
export function duracion(minutos) {
  const h = Math.floor(minutos / 60), m = minutos % 60;
  return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`;
}

function htmlDetalle(c) {
  const unidades = c.unidadesCompletas.length ? ` (${c.unidadesCompletas.map(NOMBRE_UNIDAD).join(', ')})` : '';
  return `<ul>
    <li><strong>Laureles:</strong> ${c.laureles} de ${plural(c.totalUnidades, 'unidad completa', 'unidades completas')}${unidades}: se gana con todos los temas de la unidad aprobados.</li>
    <li><strong>Coronas:</strong> ${c.coronas} de ${plural(c.totalTemas, 'tema aprobado', 'temas aprobados')}.</li>
    <li><strong>Medallas:</strong> ${c.medallas.oro} de oro, ${c.medallas.plata} de plata y ${c.medallas.bronce} de bronce en ${c.totalExamenes} exámenes orales (bronce al aprobar, plata con ${NOTA_PLATA}, oro con ${NOTA_ORO} o 10; si volvés a rendir, queda la mejor nota).</li>
    <li><strong>Claquetas:</strong> ${c.claquetas} por ${plural(c.shortsHechos, 'short filosófico hecho', 'shorts filosóficos hechos')}${c.shortsEscalados ? `, ${c.shortsEscalados} de ellos más allá del curso` : ''} (una por short hecho y otra si llega a la escuela o a las redes).</li>
    <li><strong>Trofeos:</strong> ${c.trofeos} de ${plural(c.totalActividades, 'actividad aprobada', 'actividades aprobadas')}.</li>
    <li><strong>Relojes de arena:</strong> ${duracion(c.minutosEstudio)} invertidos en estudiar (uno cada ${MINUTOS_RELOJ} minutos de trabajo).</li>
    <li><strong>Estrellas:</strong> ${plural(c.estrellas, 'pregunta sorpresa acertada', 'preguntas sorpresa acertadas')}.</li>
  </ul>
  <p class="vit-regla">Cada ${NIVELES.coronas} coronas, ${NIVELES.claquetas} claquetas, ${NIVELES.trofeos} trofeos, ${NIVELES.relojes} relojes o ${NIVELES.estrellas} estrellas se juntan en uno grande que brilla.</p>`;
}

function preparar() {
  if (!document.getElementById('vitrina-estilo')) {
    const st = document.createElement('style');
    st.id = 'vitrina-estilo';
    st.textContent = ESTILO;
    document.head.appendChild(st);
    document.body.insertAdjacentHTML('afterbegin', ICONOS);
  }
  let caja = document.getElementById('vitrina');
  if (!caja) {
    const sub = document.querySelector('.main-header .subtitle');
    if (!sub) return null;
    sub.insertAdjacentHTML('afterend', `<div class="vitrina-envoltura"><button type="button" id="vitrina" hidden aria-expanded="false" aria-controls="vitrina-detalle"></button><div id="vitrina-detalle" hidden></div></div>`);
    caja = document.getElementById('vitrina');
    caja.addEventListener('click', () => {
      const det = document.getElementById('vitrina-detalle');
      det.hidden = !det.hidden;
      caja.setAttribute('aria-expanded', String(!det.hidden));
    });
  }
  return caja;
}

// Shorts hechos y escalados del alumno (Firestore): se pide una vez por uid y por carga de página.
// Si falla la lectura, cuenta 0 y la vitrina igual se dibuja.
const shortsCache = new Map();
function claquetasDe(uid) {
  if (!shortsCache.has(uid)) {
    shortsCache.set(uid, contarClaquetas(uid).catch((e) => {
      console.warn('[vitrina] no se pudieron contar los shorts:', e?.message || e);
      return { hechos: 0, escalados: 0 };
    }));
  }
  return shortsCache.get(uid);
}

async function mostrar() {
  const { estado, uid } = window.__progresoListo || {};
  const caja = preparar();
  if (!caja) return;
  const det = document.getElementById('vitrina-detalle');
  if (estado?.modo !== 'alumno' || !uid) {
    caja.hidden = true;
    det.hidden = true;
    caja.setAttribute('aria-expanded', 'false');
    return;
  }
  const shorts = await claquetasDe(uid);
  const c = contar(estado, uid, shorts);
  const clave = `filosofia.vitrina.${uid}`;
  const antes = leer(clave);   // null la primera vez en este dispositivo: sin animación
  caja.innerHTML = GRUPOS.map((t) => (t === 'laureles' ? htmlLaureles(c.laureles, antes ? (antes.laureles ?? 0) : null)
    : t === 'medallas' ? htmlMedallas(c.medallas, antes ? (antes.medallasExamen || {}) : null)
    : htmlGrupo(t, c[t], antes ? (antes[t] ?? 0) : null))).join('');
  const nMed = COLORES.reduce((s, k) => s + c.medallas[k], 0);
  caja.setAttribute('aria-label', `Tu vitrina: ${plural(c.laureles, 'laurel', 'laureles')}, ${plural(c.coronas, 'corona', 'coronas')}, ${plural(nMed, 'medalla de examen', 'medallas de examen')}, ${plural(c.claquetas, 'claqueta', 'claquetas')}, ${plural(c.trofeos, 'trofeo', 'trofeos')}, ${plural(c.relojes, 'reloj de arena', 'relojes de arena')} y ${plural(c.estrellas, 'estrella', 'estrellas')}. Tocá para ver el detalle.`);
  caja.title = 'Tu vitrina de logros: tocá para ver el detalle';
  det.innerHTML = htmlDetalle(c);
  caja.hidden = false;
  guardar(clave, { laureles: c.laureles, coronas: c.coronas, medallasExamen: c.medallas, claquetas: c.claquetas, trofeos: c.trofeos, relojes: c.relojes, estrellas: c.estrellas });
}

// js/sorpresa.js avisa «sorpresa:lista» después de «progreso:listo» (con la copia de Firebase ya traída)
// y otra vez al cerrar la pregunta del día (una estrella nueva se pega al cerrar)
document.addEventListener('sorpresa:lista', mostrar);
if (window.__sorpresaLista) mostrar();
