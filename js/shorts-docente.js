/**
 * js/shorts-docente.js — Revisión de los shorts filosóficos (shorts_docente.html, solo el docente).
 *
 * Trae todos los shorts y los alumnos (nombre real y curso), muestra un resumen (en revisión,
 * para corregir, aprobados, aceptan el canal), filtra por estado y tema y deja aprobar o pedir
 * cambios con un motivo (updateDoc de estado, motivo y revisado; las reglas no dejan tocar más).
 *
 * Versión: v1.0.0 (2026-12-19)
 */
import { auth, db, onAuthStateChanged, isCurrentUserAdmin, collection, query, where, getDocs, doc, updateDoc, serverTimestamp } from '/prueba_filo/firebase.js';
import { ESTADOS, urlEmbed, urlMiniatura, escapar } from './shorts-datos.js';

const $ = (id) => document.getElementById(id);
const nombreTema = (t) => (typeof TOPICS !== 'undefined' && TOPICS[t]?.name) || t;
const ms = (v) => (v && typeof v.toMillis === 'function') ? v.toMillis() : (Date.parse(v) || 0);
const fecha = (v) => { const m = ms(v); return m ? new Date(m).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' }) : ''; };
let shorts = [];
let alumnos = new Map();

const temaInicial = new URLSearchParams(location.search).get('tema');

function resumen() {
  const n = (f) => shorts.filter(f).length;
  const datos = [
    [n((s) => s.estado === 'pendiente'), 'En revisión'],
    [n((s) => s.estado === 'cambios'), 'Para corregir'],
    [n((s) => s.estado === 'aprobado'), 'Aprobados'],
    [n((s) => s.canal), 'Aceptan el canal del curso']
  ];
  $('resumen').innerHTML = datos.map(([v, l]) => `<div class="dato"><div class="n">${v}</div><div class="l">${l}</div></div>`).join('');
}

function htmlShort(s) {
  const a = alumnos.get(s.uid) || {};
  const nombre = `${a.apellidos || ''}${a.apellidos && a.nombres ? ', ' : ''}${a.nombres || ''}`.trim() || s.autor;
  return `<article class="short" data-id="${escapar(s.id)}">
    <button type="button" class="miniatura" data-video="${escapar(s.videoId)}" style="background-image:url('${urlMiniatura(s.videoId)}')" aria-label="Ver el video"><span>Ver</span></button>
    <div>
      <div class="cab"><h2>${escapar(s.titulo)}</h2><span class="sello ${s.estado}">${ESTADOS[s.estado] || s.estado}</span></div>
      <p class="meta">${escapar(nombre)}${a.curso ? ` · ${escapar(a.curso)}` : ''} · firma «${escapar(s.autor)}» · ${escapar(nombreTema(s.tema))} · ${fecha(s.actualizado)}
        · <a href="${escapar(s.url)}" target="_blank" rel="noopener">abrir en YouTube</a></p>
      <dl>
        <dt>Idea del filósofo</dt><dd>${escapar(s.idea)}</dd>
        <dt>Valor universal</dt><dd>${escapar(s.valor)}</dd>
        <dt>Ejemplo</dt><dd>${escapar(s.ejemplo)}</dd>
        <dt>IA y trabajo propio</dt><dd>${escapar(s.ia)}</dd>
        <dt>Sin rostro ni voz</dt><dd>${s.sinRostro ? 'Lo declaró' : 'No lo declaró'}</dd>
        <dt>Canal del curso</dt><dd>${s.canal ? 'Acepta que se publique' : 'No'}</dd>
        ${s.estado === 'cambios' && s.motivo ? `<dt>Cambios pedidos</dt><dd>${escapar(s.motivo)}</dd>` : ''}
      </dl>
      <div class="acciones">
        <button type="button" class="btn-primary" data-accion="aprobar"${s.estado === 'aprobado' ? ' disabled' : ''}>Aprobar</button>
        <button type="button" data-accion="cambios">Pedir cambios</button>
        <div class="pedido oculto">
          <textarea maxlength="300" placeholder="Qué tiene que corregir (lo ve el alumno en su página)"></textarea>
          <div><button type="button" class="btn-primary" data-accion="enviar-cambios">Enviar el pedido</button></div>
        </div>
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

async function cambiarEstado(id, estado, motivo = '') {
  await updateDoc(doc(db, 'shorts', id), { estado, motivo, revisado: serverTimestamp() });
  const s = shorts.find((x) => x.id === id);
  Object.assign(s, { estado, motivo });
  dibujar();
}

$('lista').addEventListener('click', async (e) => {
  const mini = e.target.closest('.miniatura');
  if (mini) {
    const marco = document.createElement('div');
    marco.className = 'marco';
    marco.innerHTML = `<iframe src="${urlEmbed(mini.dataset.video)}&autoplay=1" title="Short" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    mini.replaceWith(marco);
    return;
  }
  const btn = e.target.closest('button[data-accion]');
  if (!btn) return;
  const art = btn.closest('.short');
  const id = art.dataset.id;
  const accion = btn.dataset.accion;
  if (accion === 'cambios') { art.querySelector('.pedido').classList.toggle('oculto'); art.querySelector('textarea').focus(); return; }
  btn.disabled = true;
  try {
    if (accion === 'aprobar') await cambiarEstado(id, 'aprobado');
    if (accion === 'enviar-cambios') {
      const motivo = art.querySelector('textarea').value.trim();
      if (!motivo) { art.querySelector('textarea').focus(); btn.disabled = false; return; }
      await cambiarEstado(id, 'cambios', motivo.slice(0, 300));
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
    shorts = sh.docs.map((d) => ({ ...d.data(), id: d.id }));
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
