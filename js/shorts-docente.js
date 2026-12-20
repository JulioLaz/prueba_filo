/**
 * js/shorts-docente.js — Shorts filosóficos del curso (shorts_docente.html, solo el docente).
 *
 * Trae todos los shorts y los alumnos (nombre real y curso), muestra un resumen (entregados, para
 * corregir, hechos, llegaron a la escuela, llegaron a las redes), filtra por estado y tema y deja:
 *  - «Marcar como hecho» (estado, motivo y revisado);
 *  - «Pedir cambios» con un motivo (estado, motivo y revisado);
 *  - en los hechos, hasta dónde llegó: el curso, la escuela o las redes (alcance y revisado).
 * Las reglas no dejan tocar más. Los shorts de la versión anterior se muestran con el estado nuevo
 * («pendiente» como entregado, «aprobado» como hecho).
 *
 * Versión: v2.2.0 (2026-12-20) — compañeros del grupo por uid (nombre real desde users)
 * v2.1.0 (2026-12-20) — muestra los compañeros del grupo
 * v2.0.0 (2026-12-20) — ficha mínima: hecho, pedir cambios y alcance (sin video)
 * v1.0.0 (2026-12-19) — revisión con el video de YouTube, aprobar o pedir cambios
 */
import { auth, db, onAuthStateChanged, isCurrentUserAdmin, collection, query, where, getDocs, doc, updateDoc, serverTimestamp } from '/prueba_filo/firebase.js';
import { ESTADOS, ALCANCES, UNIDADES, normalizar, escapar } from './shorts-datos.js';

const $ = (id) => document.getElementById(id);
const nombreTema = (t) => (typeof TOPICS !== 'undefined' && TOPICS[t]?.name) || t;
const NUMERO_UNIDAD = { UNIDAD_I: 'Unidad I', UNIDAD_II: 'Unidad II', UNIDAD_III: 'Unidad III' };
const ms = (v) => (v && typeof v.toMillis === 'function') ? v.toMillis() : (Date.parse(v) || 0);
const fecha = (v) => { const m = ms(v); return m ? new Date(m).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' }) : ''; };
const sino = (v) => (v === true ? 'Sí' : 'No');
let shorts = [];
let alumnos = new Map();

const temaInicial = new URLSearchParams(location.search).get('tema');

function resumen() {
  const n = (f) => shorts.filter(f).length;
  const hecho = (s) => s.estado === 'hecho';
  const datos = [
    [n((s) => s.estado === 'entregado'), 'Entregados'],
    [n((s) => s.estado === 'cambios'), 'Para corregir'],
    [n(hecho), 'Hechos'],
    [n((s) => hecho(s) && s.alcance === 'escuela'), 'Llegaron a la escuela'],
    [n((s) => hecho(s) && s.alcance === 'redes'), 'Llegaron a las redes']
  ];
  $('resumen').innerHTML = datos.map(([v, l]) => `<div class="dato"><div class="n">${v}</div><div class="l">${l}</div></div>`).join('');
}

const nombreAlumno = (a) => `${a.apellidos || ''}${a.apellidos && a.nombres ? ', ' : ''}${a.nombres || ''}`.trim();
function companerosDe(s) {
  const lista = (s.companeros || []).map((uid) => escapar(nombreAlumno(alumnos.get(uid) || {}) || 'alumno que ya no está'));
  return lista.length ? lista.join(' y ') : 'Lo hizo solo';
}

function htmlShort(s) {
  const a = alumnos.get(s.uid) || {};
  const nombre = `${a.apellidos || ''}${a.apellidos && a.nombres ? ', ' : ''}${a.nombres || ''}`.trim() || s.autor || 'Alumno sin nombre';
  const hecho = s.estado === 'hecho';
  const campo = UNIDADES[s.unidad]?.campo || 'Campo de la unidad';
  const alcances = Object.entries(ALCANCES).map(([k, t]) =>
    `<button type="button" data-accion="alcance" data-alcance="${k}" aria-pressed="${s.alcance === k}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('');
  return `<article class="short" data-id="${escapar(s.id)}">
    <div class="cab"><h2>${escapar(s.titulo)}</h2><span class="sello ${s.estado}">${ESTADOS[s.estado] || escapar(s.estado)}</span>
      ${hecho && s.alcance !== 'curso' ? `<span class="sello alcance">Llegó a ${ALCANCES[s.alcance]}</span>` : ''}</div>
    <p class="meta">${escapar(nombre)}${a.curso ? ` · ${escapar(a.curso)}` : ''} · ${escapar(nombreTema(s.tema))}${NUMERO_UNIDAD[s.unidad] ? ` (${NUMERO_UNIDAD[s.unidad]})` : ''} · ${fecha(s.actualizado)}</p>
    <dl>
      <dt>Idea del tema</dt><dd>${escapar(s.idea)}</dd>
      <dt>${escapar(campo)}</dt><dd>${escapar(s.foco)}</dd>
      <dt>Compañeros del grupo</dt><dd>${companerosDe(s)}</dd>
      <dt>Lo compartió en el grupo</dt><dd>${sino(s.compartido)}</dd>
      <dt>Los que aparecen aceptaron</dt><dd>${sino(s.consentimiento)}</dd>
      ${s.estado === 'cambios' && s.motivo ? `<dt>Cambios pedidos</dt><dd>${escapar(s.motivo)}</dd>` : ''}
    </dl>
    <div class="acciones">
      ${hecho ? `<div class="alcances"><span>Llegó a:</span>${alcances}</div>`
        : '<button type="button" class="btn-primary" data-accion="hecho">Marcar como hecho</button>'}
      <button type="button" data-accion="cambios">Pedir cambios</button>
      <div class="pedido oculto">
        <textarea maxlength="300" placeholder="Qué tiene que corregir (lo ve el alumno en su página)"></textarea>
        <div><button type="button" class="btn-primary" data-accion="enviar-cambios">Enviar el pedido</button></div>
      </div>
    </div>
  </article>`;
}

function dibujar() {
  const est = $('fEstado').value;
  const tema = $('fTema').value;
  const vista = shorts.filter((s) => (!est || s.estado === est) && (!tema || s.tema === tema))
    .sort((a, b) => ms(b.actualizado) - ms(a.actualizado));
  $('lista').innerHTML = vista.length ? vista.map(htmlShort).join('') : '<p class="aviso">No hay shorts con este filtro.</p>';
  resumen();
}

async function guardar(id, cambios) {
  await updateDoc(doc(db, 'shorts', id), { ...cambios, revisado: serverTimestamp() });
  Object.assign(shorts.find((x) => x.id === id), cambios);
  dibujar();
}

$('lista').addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-accion]');
  if (!btn) return;
  const art = btn.closest('.short');
  const id = art.dataset.id;
  const accion = btn.dataset.accion;
  if (accion === 'cambios') { art.querySelector('.pedido').classList.toggle('oculto'); art.querySelector('textarea').focus(); return; }
  if (accion === 'alcance' && btn.getAttribute('aria-pressed') === 'true') return;
  btn.disabled = true;
  try {
    if (accion === 'hecho') await guardar(id, { estado: 'hecho', motivo: '' });
    if (accion === 'alcance') await guardar(id, { alcance: btn.dataset.alcance });
    if (accion === 'enviar-cambios') {
      const motivo = art.querySelector('textarea').value.trim();
      if (!motivo) { art.querySelector('textarea').focus(); btn.disabled = false; return; }
      await guardar(id, { estado: 'cambios', motivo: motivo.slice(0, 300) });
    }
  } catch (err) {
    console.error(err);
    alert('No se pudo guardar. Volvé a intentar.');
    btn.disabled = false;
  }
});
$('fEstado').addEventListener('change', dibujar);
$('fTema').addEventListener('change', dibujar);

onAuthStateChanged(auth, async (user) => {
  if (!user || !(await isCurrentUserAdmin())) { $('sinPermiso').classList.remove('oculto'); $('contenido').classList.add('oculto'); return; }
  $('sinPermiso').classList.add('oculto');
  $('contenido').classList.remove('oculto');
  try {
    const [sh, us] = await Promise.all([
      getDocs(collection(db, 'shorts')),
      getDocs(query(collection(db, 'users'), where('role', '==', 'student')))
    ]);
    shorts = sh.docs.map((d) => ({ ...normalizar(d.data()), id: d.id }));
    alumnos = new Map(us.docs.map((d) => [d.id, d.data()]));
    const temas = [...new Set(shorts.map((s) => s.tema))].sort((a, b) => nombreTema(a).localeCompare(nombreTema(b)));
    $('fTema').innerHTML = '<option value="">Todos los temas</option>' + temas.map((t) => `<option value="${escapar(t)}">${escapar(nombreTema(t))}</option>`).join('');
    if (temaInicial && temas.includes(temaInicial)) { $('fTema').value = temaInicial; $('fEstado').value = ''; }
    dibujar();
  } catch (err) {
    console.error(err);
    $('lista').innerHTML = '<p class="aviso">No se pudieron cargar los shorts.</p>';
  }
});
