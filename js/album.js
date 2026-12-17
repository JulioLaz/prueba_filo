/**
 * js/album.js — Álbum de figuritas de filósofos (inicio, index.html).
 *
 * Cada tema de unidad aprobado pega la figurita de su filósofo (el del examen, EXAMEN_CONFIG;
 * un tema sin examen usaría el comienzo de su título). Con el tema completo
 * (100 % y examen aprobado) la figurita es «brillante». Usa el progreso que ya calcula
 * js/progreso-tarjetas.js (evento «progreso:listo»): no hace consultas ni guarda nada en Firebase.
 *
 * - Franja «Mi álbum de filósofos: N de M figuritas» con el botón «Ver álbum» (solo alumno,
 *   o el docente en «Vista: Como alumno»).
 * - Álbum en una ventana: figuritas por unidad, numeradas; las que faltan muestran el número,
 *   el tema y cuánto falta, y llevan al tema. Las pegadas desde la última vez que se abrió el
 *   álbum en este dispositivo dicen «¡Nueva!» (localStorage filosofia.album.vistas.<uid>).
 * - index.html?album=1 abre el álbum al cargar (lo usa el festejo de la página del tema).
 *
 * Figurita dorada (v1.1.0): 3 preguntas sorpresa acertadas de ese filósofo en días distintos
 * (js/sorpresa-datos.js). Las pegadas se ven doradas; en las demás se ve el avance («Dorada: 2 de 3»).
 *
 * Versión: v1.1.1 (2026-12-17) — con el álbum abierto, las doradas se actualizan al llegar la copia de Firebase
 * v1.1.0 (2026-12-17) — figuritas doradas
 * v1.0.0 (2026-12-16)
 */
import { ACIERTOS_DORADA, aciertosPorTema } from './sorpresa-datos.js';

const ES_UNIDAD = (t) => /^UNIDAD_/.test(t.difficulty || '');
const UNIDADES = [['UNIDAD_I', 'Unidad 1'], ['UNIDAD_II', 'Unidad 2'], ['UNIDAD_III', 'Unidad 3']];
const escaparHTML = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const leer = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

let estado = null;   // { modo, porTema } de progreso-tarjetas.js
let uid = null;

/** Las figuritas, en el orden de las tarjetas del inicio (numeradas del 1 en adelante). */
export function figuritas() {
  const examen = typeof EXAMEN_CONFIG !== 'undefined' ? EXAMEN_CONFIG : {};
  return AVAILABLE_THEMES.filter(ES_UNIDAD).map((t, i) => ({
    numero: i + 1,
    id: t.id,
    unidad: t.difficulty,
    nombre: examen[t.id]?.filosofo || t.title.split(':')[0],
    tema: t.title.includes(':') ? t.title.split(':').slice(1).join(':').trim() : t.title,
    icono: examen[t.id]?.icono || t.icon || '📘',
    fondo: t.gradient || 'linear-gradient(135deg, #805ad5 0%, #3182ce 100%)',
    epoca: t.epoca || '',
    lugar: t.lugar || ''
  }));
}

const enModoAlumno = () => estado?.modo === 'alumno';
const datosDe = (id) => estado?.porTema.get(id) || null;
const claveVistas = () => `filosofia.album.vistas.${uid || 'anonimo'}`;

const aciertosDe = (id) => (uid ? aciertosPorTema(uid).get(id) || 0 : 0);
const esDorada = (id) => aciertosDe(id) >= ACIERTOS_DORADA;

function conteo() {
  const lista = figuritas();
  const pegadas = lista.filter((f) => datosDe(f.id)?.aprobado);
  return { lista, pegadas: pegadas.length, brillantes: pegadas.filter((f) => datosDe(f.id)?.completo).length,
    doradas: pegadas.filter((f) => esDorada(f.id)).length };
}

// Avance hacia la figurita dorada (preguntas sorpresa acertadas en días distintos)
function htmlOro(id, pegada) {
  const n = aciertosDe(id);
  if (n >= ACIERTOS_DORADA) return pegada ? '<span class="fig-oro">★ Dorada</span>' : '<span class="fig-oro">Dorada lista: aprobá el tema</span>';
  return n ? `<span class="fig-oro">Dorada: ${n} de ${ACIERTOS_DORADA}</span>` : '';
}

// ─── Franja del inicio ───
function mostrarFranja() {
  let caja = document.getElementById('album-resumen');
  if (!enModoAlumno()) { caja?.remove(); return; }
  const { lista, pegadas } = conteo();
  const vistas = new Set(leer(claveVistas()) || []);
  const nuevas = lista.filter((f) => datosDe(f.id)?.aprobado && !vistas.has(f.id)).length;
  if (!caja) {
    caja = document.createElement('div');
    caja.id = 'album-resumen';
    (document.getElementById('seguir-tema') || document.querySelector('.search-container'))?.before(caja);
  }
  // Va después de «Seguí donde quedaste» (si está) y antes de los filtros
  const seguir = document.getElementById('seguir-tema');
  if (seguir && seguir.nextElementSibling !== caja) seguir.after(caja);
  const mensaje = pegadas === 0 ? 'Aprobá tu primer tema y pegá tu primera figurita.'
    : pegadas === lista.length ? '¡Álbum completo! Felicitaciones.'
      : `Te ${lista.length - pegadas === 1 ? 'falta 1' : `faltan ${lista.length - pegadas}`} para completarlo.`;
  caja.innerHTML = `
    <div class="album-mini" aria-hidden="true">${lista.map((f) => `<span class="${datosDe(f.id)?.aprobado ? 'pegada' : ''}"></span>`).join('')}</div>
    <div class="album-texto"><span class="album-titulo">Mi álbum de filósofos</span>
      <strong>${pegadas} de ${lista.length}</strong> figuritas. ${mensaje}${nuevas ? ` <span class="album-nuevas">${nuevas === 1 ? '¡1 nueva!' : `¡${nuevas} nuevas!`}</span>` : ''}</div>
    <button type="button" class="album-btn">Ver álbum</button>`;
  caja.querySelector('.album-btn').addEventListener('click', abrirAlbum);
}

// ─── Ventana del álbum ───
function htmlFigurita(f, vistas) {
  const d = datosDe(f.id);
  if (d?.aprobado) {
    const nueva = !vistas.has(f.id);
    return `<a class="figurita pegada${d.completo ? ' brillante' : ''}${esDorada(f.id) ? ' dorada' : ''}${nueva ? ' nueva' : ''}" href="tema.html?tema=${f.id}" data-tema="${f.id}" style="--fondo:${f.fondo}">
      <span class="fig-numero">N.º ${f.numero}</span>${nueva ? '<span class="fig-nueva">¡Nueva!</span>' : ''}
      <span class="fig-icono">${escaparHTML(f.icono)}</span>
      <span class="fig-nombre">${escaparHTML(f.nombre)}</span>
      <span class="fig-tema">${escaparHTML(f.tema)}</span>
      <span class="fig-pie">${escaparHTML([f.epoca, f.lugar].filter(Boolean).join(' · '))}</span>
      ${d.completo ? '<span class="fig-brillo">★ Brillante</span>' : ''}
      ${htmlOro(f.id, true)}
    </a>`;
  }
  const falta = !d || !d.empezado ? 'Sin empezar'
    : d.faltaExamen ? 'Falta el examen'
      : `Avance ${d.avance}%`;
  return `<a class="figurita vacia" href="tema.html?tema=${f.id}" data-tema="${f.id}">
    <span class="fig-numero">N.º ${f.numero}</span>
    <span class="fig-icono">${escaparHTML(f.icono)}</span>
    <span class="fig-nombre">${escaparHTML(f.nombre)}</span>
    <span class="fig-tema">${escaparHTML(f.tema)}</span>
    <span class="fig-falta">${falta}</span>
    ${htmlOro(f.id, false)}
  </a>`;
}

export function abrirAlbum() {
  if (!enModoAlumno()) return;
  document.getElementById('album-modal')?.remove();
  const { lista, pegadas, brillantes, doradas } = conteo();
  const vistas = new Set(leer(claveVistas()) || []);
  const modal = document.createElement('div');
  modal.id = 'album-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'album-titulo');
  modal.innerHTML = `
    <div class="album-hoja">
      <header class="album-cabecera">
        <div>
          <h2 id="album-titulo">Mi álbum de filósofos</h2>
          <p><strong>${pegadas} de ${lista.length}</strong> figuritas${brillantes ? ` · <strong>${brillantes}</strong> ${brillantes === 1 ? 'brillante' : 'brillantes'}` : ''}${doradas ? ` · <strong>${doradas}</strong> ${doradas === 1 ? 'dorada' : 'doradas'}` : ''}. Cada tema aprobado pega su figurita; con el tema al 100 % brilla. Acertá ${ACIERTOS_DORADA} preguntas sorpresa de un filósofo, en días distintos, y su figurita se vuelve dorada.</p>
          <div class="album-barra"><div style="width:${Math.round((pegadas / lista.length) * 100)}%"></div></div>
        </div>
        <button type="button" class="album-cerrar">Cerrar</button>
      </header>
      ${UNIDADES.map(([u, nombre]) => {
        const deU = lista.filter((f) => f.unidad === u);
        if (!deU.length) return '';
        const ok = deU.filter((f) => datosDe(f.id)?.aprobado).length;
        return `<section class="album-unidad">
          <h3>${nombre} <span>${ok} de ${deU.length}</span></h3>
          <div class="album-grilla">${deU.map((f) => htmlFigurita(f, vistas)).join('')}</div>
        </section>`;
      }).join('')}
    </div>`;
  document.body.appendChild(modal);
  document.body.classList.add('album-abierto');
  const cerrar = () => { modal.remove(); document.body.classList.remove('album-abierto'); document.removeEventListener('keydown', teclas); mostrarFranja(); };
  const teclas = (e) => { if (e.key === 'Escape') cerrar(); };
  document.addEventListener('keydown', teclas);
  modal.querySelector('.album-cerrar').addEventListener('click', cerrar);
  modal.addEventListener('click', (e) => { if (e.target === modal) cerrar(); });
  modal.querySelectorAll('.figurita[data-tema]').forEach((a) => a.addEventListener('click', () => {
    try { localStorage.setItem('filosofia.inicio.ultimoTema', a.dataset.tema); } catch {}
  }));
  modal.querySelector('.album-cerrar').focus();
  // Las pegadas ya se vieron: la próxima vez no dicen «¡Nueva!»
  guardar(claveVistas(), lista.filter((f) => datosDe(f.id)?.aprobado).map((f) => f.id));
}

function alCargar(detalle) {
  estado = detalle?.estado || null;
  uid = detalle?.uid || null;
  mostrarFranja();
  const pedido = new URLSearchParams(location.search).get('album') === '1';
  if (pedido && enModoAlumno() && !document.getElementById('album-modal')) {
    abrirAlbum();
    // Que al recargar no se vuelva a abrir
    try {
      const params = new URLSearchParams(location.search);
      params.delete('album');
      history.replaceState(null, '', location.pathname + (params.toString() ? `?${params}` : '') + location.hash);
    } catch {}
  }
}

// La copia de Firebase de la sorpresa llega después (js/sorpresa.js): si el álbum está abierto,
// actualiza las doradas sin volver a dibujarlo (no se pierden los «¡Nueva!»)
document.addEventListener('sorpresa:lista', () => {
  const modal = document.getElementById('album-modal');
  if (!modal) return;
  modal.querySelectorAll('.figurita[data-tema]').forEach((a) => {
    const pegada = a.classList.contains('pegada');
    a.classList.toggle('dorada', pegada && esDorada(a.dataset.tema));
    a.querySelector('.fig-oro')?.remove();
    const oro = htmlOro(a.dataset.tema, pegada);
    if (oro) a.insertAdjacentHTML('beforeend', oro);
  });
});
document.addEventListener('progreso:listo', (e) => alCargar(e.detail));
if (window.__progresoListo) alCargar(window.__progresoListo);
window.abrirAlbum = abrirAlbum;
