/**
 * js/vitrina.js — Vitrina de logros debajo del título del inicio (index.html).
 *
 * Cinco grupos de íconos dorados (dibujos propios en SVG, no emojis):
 *  - coronas:   temas de unidad aprobados (los íconos más grandes);
 *  - trofeos:   actividades aprobadas (y exámenes) de todos los temas;
 *  - relojes:   relojes de arena, uno cada 30 min de estudio (tiempo activo de todas las actividades,
 *               con el tope por intento de js/progreso-tarjetas.js);
 *  - medallas:  cazas de conceptos terminadas con 90% de puntería o más (medalla de oro);
 *  - estrellas: preguntas sorpresa acertadas (las más chicas).
 * Para que no se llene, se juntan por niveles: cada 5 coronas, 5 trofeos, 5 relojes, 5 medallas o 10
 * estrellas se convierten en un ícono grande con brillo; con muchos grandes se muestra uno solo con «×N».
 * Un grupo vacío muestra su ícono en gris (lo que se puede ganar).
 * Lo nuevo desde la última visita en este dispositivo «se pega» con una animación
 * (localStorage filosofia.vitrina.<uid>; sin animación la primera vez en el dispositivo y con
 * «reducir movimiento»). Al tocarla muestra el detalle («3 de 21 temas aprobados»…).
 *
 * Datos: el progreso de js/progreso-tarjetas.js y el historial de la sorpresa (js/sorpresa-datos.js),
 * que js/sorpresa.js ya trajo de Firebase cuando avisa «sorpresa:lista». No consulta ni guarda nada
 * en Firebase. Solo alumnos (y el docente en «Vista: Como alumno»).
 *
 * Versión: v1.2.0 (2026-12-19) — relojes de arena por el tiempo invertido en estudiar (`segundos` de
 *   cada tema en js/progreso-tarjetas.js; uno cada MINUTOS_RELOJ), entre los trofeos y las medallas
 * v1.1.0 (2026-12-18) — medallas de puntería de la caza de conceptos (`medalla` de cada
 *   tema en js/progreso-tarjetas.js, que viene de progreso_temas …_caza.mejorPunteria)
 * v1.0.0 (2026-12-17)
 */
import { historial } from './sorpresa-datos.js';

export const NIVELES = { coronas: 5, trofeos: 5, relojes: 5, medallas: 5, estrellas: 10 };
export const MINUTOS_RELOJ = 30;   // minutos de estudio por reloj de arena
const GRUPOS = ['coronas', 'trofeos', 'relojes', 'medallas', 'estrellas'];
const SINGULAR = { coronas: 'corona', trofeos: 'trofeo', relojes: 'reloj', medallas: 'medalla', estrellas: 'estrella' };   // cuántos chicos forman uno grande
const MAX_GRANDES = 3;   // con más grandes que esto se muestra uno solo con «×N»
const leer = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const ICONOS = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="vit-oro" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#f6c443"/><stop offset="1" stop-color="#c98a12"/>
    </linearGradient>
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
.vit-corona{width:34px;height:28px}.vit-corona.vit-grande{width:50px;height:41px}
.vit-trofeo{width:24px;height:24px}.vit-trofeo.vit-grande{width:36px;height:36px}
.vit-reloj{width:18px;height:24px}.vit-reloj.vit-grande{width:27px;height:36px}
.vit-medalla{width:20px;height:23px}.vit-medalla.vit-grande{width:31px;height:35px}
.vit-estrella{width:16px;height:16px}.vit-estrella.vit-grande{width:28px;height:28px}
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

/** Coronas, trofeos, relojes, medallas y estrellas del alumno, con los totales posibles. */
export function contar(estado, uid) {
  const temas = [...(estado?.porTema?.values() || [])];
  const segundos = temas.reduce((s, t) => s + (t.segundos || 0), 0);
  return {
    coronas: temas.filter((t) => t.aprobado).length,
    trofeos: temas.reduce((s, t) => s + (t.aprobadas || 0), 0),
    relojes: Math.floor(segundos / (MINUTOS_RELOJ * 60)),
    minutosEstudio: Math.floor(segundos / 60),
    medallas: temas.filter((t) => t.medalla).length,
    estrellas: historial(uid).aciertos.length,
    totalTemas: temas.length,
    totalActividades: temas.reduce((s, t) => s + (t.total || 0), 0)
  };
}

const ico = (tipo, { grande = false, vacio = false, nuevo = false } = {}) =>
  `<span class="vit-ico vit-${tipo}${grande ? ' vit-grande' : ''}${vacio ? ' vit-vacio' : ''}${nuevo ? ' vit-nuevo' : ''}"><svg><use href="#vit-${tipo}"/></svg></span>`;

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
  return `<ul>
    <li><strong>Coronas:</strong> ${c.coronas} de ${plural(c.totalTemas, 'tema aprobado', 'temas aprobados')}.</li>
    <li><strong>Trofeos:</strong> ${c.trofeos} de ${plural(c.totalActividades, 'actividad aprobada', 'actividades aprobadas')} (con los exámenes).</li>
    <li><strong>Relojes de arena:</strong> ${duracion(c.minutosEstudio)} invertidos en estudiar (uno cada ${MINUTOS_RELOJ} minutos de trabajo).</li>
    <li><strong>Medallas:</strong> ${c.medallas} de ${plural(c.totalTemas, 'caza de conceptos', 'cazas de conceptos')} con puntería de oro (90% o más).</li>
    <li><strong>Estrellas:</strong> ${plural(c.estrellas, 'pregunta sorpresa acertada', 'preguntas sorpresa acertadas')}.</li>
  </ul>
  <p class="vit-regla">Cada ${NIVELES.coronas} coronas, ${NIVELES.trofeos} trofeos, ${NIVELES.relojes} relojes, ${NIVELES.medallas} medallas o ${NIVELES.estrellas} estrellas se juntan en uno grande que brilla.</p>`;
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

function mostrar() {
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
  const c = contar(estado, uid);
  const clave = `filosofia.vitrina.${uid}`;
  const antes = leer(clave);   // null la primera vez en este dispositivo: sin animación
  caja.innerHTML = GRUPOS.map((t) => htmlGrupo(t, c[t], antes ? (antes[t] ?? 0) : null)).join('');
  caja.setAttribute('aria-label', `Tu vitrina: ${plural(c.coronas, 'corona', 'coronas')}, ${plural(c.trofeos, 'trofeo', 'trofeos')}, ${plural(c.relojes, 'reloj de arena', 'relojes de arena')}, ${plural(c.medallas, 'medalla', 'medallas')} y ${plural(c.estrellas, 'estrella', 'estrellas')}. Tocá para ver el detalle.`);
  caja.title = 'Tu vitrina de logros: tocá para ver el detalle';
  det.innerHTML = htmlDetalle(c);
  caja.hidden = false;
  guardar(clave, { coronas: c.coronas, trofeos: c.trofeos, relojes: c.relojes, medallas: c.medallas, estrellas: c.estrellas });
}

// js/sorpresa.js avisa «sorpresa:lista» después de «progreso:listo» (con la copia de Firebase ya traída)
// y otra vez al cerrar la pregunta del día (una estrella nueva se pega al cerrar)
document.addEventListener('sorpresa:lista', mostrar);
if (window.__sorpresaLista) mostrar();
