/**
 * js/short.js — Página del short filosófico del alumno (short.html?tema=<id>).
 *
 * - Muestra el estado de su short (sin entregar, en revisión, aprobado o para corregir con el
 *   motivo del docente) y carga la ficha guardada para corregirla.
 * - Formulario: enlace de YouTube con vista previa, título, firma, idea, valor, ejemplo, qué hizo
 *   la IA, declaración «sin rostro» (obligatoria) y canal del curso (opcional). Contadores de
 *   caracteres y errores claros antes de enviar. Al enviar vuelve a «En revisión».
 * - Galería: shorts aprobados del tema (miniatura que se convierte en el video al tocarla) con
 *   las reacciones «Me hizo pensar» / «Lo voy a aplicar»; en el propio no se reacciona.
 * - El docente ve el enlace «Revisar los shorts».
 *
 * Versión: v1.0.0 (2026-12-19)
 */
import { auth, onAuthStateChanged, isCurrentUserAdmin, getCurrentUserData } from '/prueba_filo/firebase.js';
import { LIMITES, ESTADOS, REACCIONES, VALORES, idDeYoutube, urlEmbed, urlMiniatura, validarFicha, escapar,
  leerMiShort, guardarShort, galeria, reaccionar } from './shorts-datos.js';

const TEMA = new URLSearchParams(location.search).get('tema') || '';
const $ = (id) => document.getElementById(id);
const CAMPOS = ['url', 'titulo', 'autor', 'idea', 'valor', 'ejemplo', 'ia'];
let usuario = null;
let miShort = null;

// ---------- Encabezado ----------
const info = (typeof TOPICS !== 'undefined' && TOPICS[TEMA]) || {};
const examen = (typeof EXAMEN_CONFIG !== 'undefined' && EXAMEN_CONFIG[TEMA]) || null;
$('subtitulo').textContent = [...new Set([info.name || TEMA, examen?.filosofo].filter(Boolean))].join(' · ');   // sin repetir (Aristóteles · Aristóteles)
$('volver').href = TEMA ? `tema.html?tema=${encodeURIComponent(TEMA)}` : 'index.html';
document.title = `Short filosófico · ${info.name || TEMA}`;
$('valores').innerHTML = VALORES.map((v) => `<option value="${v}">`).join('');

// ---------- Contadores y vista previa ----------
function contar(campo) {
  const el = document.querySelector(`.cuenta[data-para="${campo}"]`);
  if (!el) return;
  const n = $(campo).value.trim().length;
  const [min, max] = LIMITES[campo];
  el.textContent = n < min ? `${n} / mínimo ${min}` : `${n} / ${max}`;
  el.classList.toggle('falta', n < min);
}
function previa() {
  const id = idDeYoutube($('url').value);
  const marco = $('previa');
  if (!id) { marco.classList.add('oculto'); marco.innerHTML = ''; marco.dataset.id = ''; return; }
  if (marco.dataset.id === id) return;
  marco.dataset.id = id;
  marco.innerHTML = `<iframe src="${urlEmbed(id)}" title="Vista previa de tu short" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  marco.classList.remove('oculto');
}
Object.keys(LIMITES).forEach((c) => { $(c).addEventListener('input', () => contar(c)); contar(c); });
$('url').addEventListener('input', previa);

// ---------- Estado ----------
function mostrarEstado() {
  const est = miShort?.estado;
  const sello = $('sello');
  sello.className = `sello ${est || ''}`;
  sello.textContent = est ? ESTADOS[est] : 'Sin entregar';
  const textos = {
    pendiente: 'Lo recibió el profe. Cuando lo apruebe, aparece en la galería del curso. Podés corregirlo mientras tanto.',
    aprobado: 'Ya está en la galería del curso. Si lo cambiás, vuelve a revisión.',
    cambios: 'El profe te pidió cambios: corregilo y volvé a enviarlo.'
  };
  $('estadoTexto').textContent = textos[est] || 'Hacé un video corto que transmita una idea de este tema. Es el cierre antes del examen oral.';
  const motivo = $('motivo');
  motivo.textContent = est === 'cambios' && miShort.motivo ? `Lo que pidió el profe: ${miShort.motivo}` : '';
  motivo.classList.toggle('oculto', !motivo.textContent);
  $('enviar').textContent = miShort ? 'Enviar la corrección' : 'Enviar para revisión';
  $('pautas').open = !miShort;
}

function cargarFicha(s) {
  CAMPOS.forEach((c) => { $(c).value = s?.[c] || ''; });
  $('sinRostro').checked = s?.sinRostro === true;
  $('canal').checked = s?.canal === true;
  Object.keys(LIMITES).forEach(contar);
  previa();
}

// ---------- Enviar ----------
$('ficha').addEventListener('submit', async (e) => {
  e.preventDefault();
  const ficha = Object.fromEntries(CAMPOS.map((c) => [c, $(c).value]));
  ficha.sinRostro = $('sinRostro').checked;
  ficha.canal = $('canal').checked;
  const errores = validarFicha(ficha);
  $('errores').innerHTML = errores.map((x) => `<li>${escapar(x)}</li>`).join('');
  $('listo').classList.add('oculto');
  if (errores.length) { $('errores').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  if (!usuario) { $('errores').innerHTML = '<li>Iniciá sesión para enviar tu short.</li>'; return; }
  const btn = $('enviar');
  btn.disabled = true;
  try {
    miShort = await guardarShort(usuario.uid, TEMA, ficha, miShort);
    // Se vuelve a leer para tener las fechas reales (la de creación se conserva al corregir)
    try { miShort = (await leerMiShort(usuario.uid, TEMA)) || miShort; } catch {}
    mostrarEstado();
    $('listo').textContent = 'Enviado: quedó en revisión.';
    $('listo').classList.remove('oculto');
    $('panelEstado').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    console.error(err);
    $('errores').innerHTML = '<li>No se pudo enviar. Revisá tu conexión y volvé a intentar.</li>';
  } finally {
    btn.disabled = false;
  }
});

// ---------- Galería ----------
function htmlTarjeta(s) {
  const propio = s.uid === usuario?.uid;
  const reac = Object.entries(REACCIONES).map(([tipo, texto]) =>
    `<button type="button" class="btn btn-sec reac" data-id="${escapar(s.id)}" data-tipo="${tipo}" aria-pressed="${s.mias.has(tipo)}"${propio ? ' disabled title="Es tu short"' : ''}>${texto} · <span>${s.reacciones[tipo]}</span></button>`).join('');
  return `<article class="tarjeta" data-id="${escapar(s.id)}">
    <button type="button" class="miniatura" data-video="${escapar(s.videoId)}" style="background-image:url('${urlMiniatura(s.videoId)}')" aria-label="Ver el short «${escapar(s.titulo)}»"><span>Ver</span></button>
    <div class="cuerpo">
      <h3>${escapar(s.titulo)}</h3>
      <div class="meta">${escapar(s.autor)}${propio ? ' (vos)' : ''} · ${escapar(s.valor)}</div>
      <p class="idea">${escapar(s.idea)}</p>
      <div class="reacciones">${reac}</div>
    </div>
  </article>`;
}

let lista = [];
async function cargarGaleria() {
  const g = $('galeria');
  if (!usuario) { g.innerHTML = '<p class="vacio">Iniciá sesión para ver los shorts del curso.</p>'; return; }
  try {
    lista = await galeria(TEMA, usuario.uid);
    g.innerHTML = lista.length ? lista.map(htmlTarjeta).join('')
      : '<p class="vacio">Todavía no hay shorts aprobados en este tema. ¡El tuyo puede ser el primero!</p>';
  } catch (err) {
    console.error(err);
    g.innerHTML = '<p class="vacio">No se pudo cargar la galería. Volvé a intentar más tarde.</p>';
  }
}

$('galeria').addEventListener('click', async (e) => {
  const mini = e.target.closest('.miniatura');
  if (mini) {
    const marco = document.createElement('div');
    marco.className = 'marco';
    marco.innerHTML = `<iframe src="${urlEmbed(mini.dataset.video)}&autoplay=1" title="Short" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    mini.replaceWith(marco);
    return;
  }
  const btn = e.target.closest('.reac');
  if (!btn || btn.disabled || !usuario) return;
  const s = lista.find((x) => x.id === btn.dataset.id);
  const tipo = btn.dataset.tipo;
  const poner = !s.mias.has(tipo);
  btn.disabled = true;
  try {
    await reaccionar(s, usuario.uid, tipo, poner);
    if (poner) { s.mias.add(tipo); s.reacciones[tipo]++; } else { s.mias.delete(tipo); s.reacciones[tipo]--; }
    btn.setAttribute('aria-pressed', String(poner));
    btn.querySelector('span').textContent = s.reacciones[tipo];
  } catch (err) {
    console.error(err);
  } finally {
    btn.disabled = false;
  }
});

// ---------- Inicio ----------
onAuthStateChanged(auth, async (user) => {
  usuario = user || null;
  if (!user) { mostrarEstado(); cargarGaleria(); return; }
  try {
    if (await isCurrentUserAdmin()) $('revisar').classList.remove('oculto');
  } catch {}
  try {
    miShort = await leerMiShort(user.uid, TEMA);
  } catch (err) { console.error(err); }
  if (miShort) cargarFicha(miShort);
  else {
    try {
      const perfil = await getCurrentUserData();
      $('autor').value = String(perfil?.nombres || '').trim().split(/\s+/)[0] || '';
      contar('autor');
    } catch {}
  }
  mostrarEstado();
  cargarGaleria();
});
