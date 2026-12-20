/**
 * js/short.js — Página del short filosófico del alumno (short.html?tema=<id>).
 *
 * - Lee themes/<tema>/examen.json: la unidad (enfoque de la misión y nombre del campo de la
 *   ficha) y los títulos de los ejes (ideas del tema para elegir).
 * - Muestra el estado del short: sin entregar, entregado, para corregir (con el motivo del
 *   docente) o hecho (con hasta dónde llegó: el curso, la escuela o las redes). Hecho ya no se edita.
 * - Ficha mínima: título, idea, campo de la unidad, compañeros del grupo (opcional: dos selectores
 *   con los alumnos del curso, de la Cloud Function companerosCurso), «Lo compartí en el grupo» y
 *   «aceptaron aparecer». Si la lista no carga, se puede enviar igual y se conservan los guardados. Contadores de caracteres y errores claros antes de enviar.
 * - El docente ve el enlace «Ver los shorts del curso».
 *
 * Versión: v2.3.0 (2026-12-20) — el segundo selector aparece al elegir el primero y no repite al compañero
 * v2.2.0 (2026-12-20) — los compañeros se eligen de la lista del curso
 * v2.1.0 (2026-12-20) — campo opcional «Compañeros del grupo»
 * v2.0.0 (2026-12-20) — guía por unidad y ficha mínima (sin YouTube ni galería)
 * v1.0.0 (2026-12-19) — enlace de YouTube, ficha de autoría, galería y reacciones
 */
import { auth, onAuthStateChanged, isCurrentUserAdmin } from '/prueba_filo/firebase.js';
import { companerosDelCurso, LIMITES, ESTADOS, ALCANCES, UNIDADES, escalo, validarFicha, escapar, leerMiShort, guardarShort } from './shorts-datos.js';

const TEMA = new URLSearchParams(location.search).get('tema') || '';
const $ = (id) => document.getElementById(id);
const CAMPOS = ['titulo', 'idea', 'foco'];
const SELECTORES = ['comp1', 'comp2'];
let listaCompaneros = null;   // null: todavía no cargó (o falló)
let usuario = null;
let miShort = null;
let unidad = null;

// ---------- Encabezado ----------
const info = (typeof TOPICS !== 'undefined' && TOPICS[TEMA]) || {};
const examen = (typeof EXAMEN_CONFIG !== 'undefined' && EXAMEN_CONFIG[TEMA]) || null;
$('subtitulo').textContent = [...new Set([info.name || TEMA, examen?.filosofo].filter(Boolean))].join(' · ');   // sin repetir (Aristóteles · Aristóteles)
$('volver').href = TEMA ? `tema.html?tema=${encodeURIComponent(TEMA)}` : 'index.html';
document.title = `Short filosófico · ${info.name || TEMA}`;

// ---------- Misión según la unidad e ideas del tema (examen.json) ----------
const listoTema = fetch(`/prueba_filo/themes/${encodeURIComponent(TEMA)}/examen.json`, { cache: 'no-cache' })
  .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
  .then((banco) => {
    unidad = UNIDADES[banco.unidad] ? banco.unidad : null;
    const u = UNIDADES[unidad];
    $('unidadNombre').textContent = u?.nombre || '';
    $('enfoque').textContent = u?.enfoque || 'Tu video tiene que transmitir una idea filosófica de este tema.';
    if (u) { $('focoNombre').textContent = u.campo; $('focoAyuda').textContent = u.ayuda; }
    const ideas = (banco.ejes || []).map((e) => e.titulo).filter(Boolean);
    $('ideas').innerHTML = ideas.map((t) => `<li>${escapar(t)}</li>`).join('');
    $('panelIdeas').classList.toggle('oculto', !ideas.length);
  })
  .catch((err) => {
    console.error('No se pudo leer el tema', err);
    $('enfoque').textContent = 'No se pudo cargar la guía de este tema. Volvé a intentar más tarde.';
    $('panelIdeas').classList.add('oculto');
  });

// ---------- Contadores ----------
function contar(campo) {
  const el = document.querySelector(`.cuenta[data-para="${campo}"]`);
  if (!el) return;
  const n = $(campo).value.trim().length;
  const [min, max] = LIMITES[campo];
  el.textContent = n < min ? `${n} / mínimo ${min}` : `${n} / ${max}`;
  el.classList.toggle('falta', n < min);
}
CAMPOS.forEach((c) => { $(c).addEventListener('input', () => contar(c)); contar(c); });

// ---------- Estado ----------
function mostrarEstado() {
  const est = miShort?.estado;
  const sello = $('sello');
  sello.className = `sello ${est || ''}`;
  sello.textContent = est ? (ESTADOS[est] || est) : 'Sin entregar';
  const textos = {
    entregado: 'Lo recibió el profe. Podés corregir la ficha mientras tanto.',
    cambios: 'El profe te pidió cambios: corregí la ficha y volvé a enviarla.',
    hecho: miShort && escalo(miShort)
      ? `¡Tu short llegó a ${ALCANCES[miShort.alcance]}! Ganaste dos claquetas en tu vitrina.`
      : 'El profe lo marcó como hecho: ganaste una claqueta en tu vitrina. Si el curso lo valora, puede llegar a la escuela o a las redes.'
  };
  $('estadoTexto').textContent = textos[est] || 'Hacé un video corto con tu celular que transmita una idea de este tema. Es el cierre antes del examen oral.';
  const motivo = $('motivo');
  motivo.textContent = est === 'cambios' && miShort.motivo ? `Lo que pidió el profe: ${miShort.motivo}` : '';
  motivo.classList.toggle('oculto', !motivo.textContent);
  const cerrada = est === 'hecho';
  $('campos').disabled = cerrada;
  $('filaEnviar').classList.toggle('oculto', cerrada);
  $('cerrada').classList.toggle('oculto', !cerrada);
  $('enviar').textContent = miShort ? 'Guardar los cambios' : 'Enviar la ficha';
  ['pautas', 'cuidados', 'entrega'].forEach((id) => { $(id).open = !miShort; });
}

function cargarFicha(s) {
  CAMPOS.forEach((c) => { $(c).value = s?.[c] || ''; });
  $('compartido').checked = s?.compartido === true;
  $('consentimiento').checked = s?.consentimiento === true;
  CAMPOS.forEach(contar);
}

// ---------- Enviar ----------
$('ficha').addEventListener('submit', async (e) => {
  e.preventDefault();
  await listoTema;
  const ficha = Object.fromEntries(CAMPOS.map((c) => [c, $(c).value]));
  // Si la lista del curso no cargó, se conservan los compañeros ya guardados
  ficha.companeros = listaCompaneros ? ($('comp1').value ? SELECTORES.map((id) => $(id).value).filter(Boolean) : []) : (miShort?.companeros || []);
  ficha.compartido = $('compartido').checked;
  ficha.consentimiento = $('consentimiento').checked;
  const errores = validarFicha(ficha, unidad);
  if (!unidad) errores.push('No se pudo cargar la guía de este tema: volvé a intentar más tarde.');
  $('errores').innerHTML = errores.map((x) => `<li>${escapar(x)}</li>`).join('');
  $('listo').classList.add('oculto');
  if (errores.length) { $('errores').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  if (!usuario) { $('errores').innerHTML = '<li>Iniciá sesión para enviar tu ficha.</li>'; return; }
  const btn = $('enviar');
  btn.disabled = true;
  try {
    miShort = await guardarShort(usuario.uid, TEMA, unidad, ficha, miShort);
    // Se vuelve a leer para tener las fechas reales (la de creación se conserva al corregir)
    try { miShort = (await leerMiShort(usuario.uid, TEMA)) || miShort; } catch {}
    mostrarEstado();
    $('listo').textContent = 'Listo: el profe ya puede ver tu ficha.';
    $('listo').classList.remove('oculto');
  } catch (err) {
    console.error(err);
    $('errores').innerHTML = '<li>No se pudo enviar. Revisá tu conexión y volvé a intentar.</li>';
  } finally {
    btn.disabled = false;
  }
});

// ---------- Compañeros del grupo (lista del curso) ----------
function opciones(lista, elegidos, primera) {
  const conocidos = new Set(lista.map((c) => c.uid));
  // Un compañero guardado que ya no está en la lista (cambió de curso) se mantiene visible
  const extra = elegidos.filter((u) => u && !conocidos.has(u)).map((uid) => ({ uid, nombre: 'Compañero que ya no está en el curso' }));
  return `<option value="">${primera}</option>` + [...lista, ...extra].map((c) => `<option value="${escapar(c.uid)}">${escapar(c.nombre)}</option>`).join('');
}
async function cargarCompaneros() {
  const elegidos = miShort?.companeros || [];
  const aviso = $('compAviso');
  try {
    const { companeros } = await companerosDelCurso();
    listaCompaneros = companeros || [];
    const primeras = ['Lo hice solo', 'Nadie más (somos 2)'];
    SELECTORES.forEach((id, i) => { $(id).innerHTML = opciones(listaCompaneros, elegidos, primeras[i]); $(id).value = elegidos[i] || ''; });
    aviso.textContent = listaCompaneros.length ? '' : 'Todavía no hay compañeros de tu curso registrados en la app.';
  } catch (err) {
    console.warn('No se pudo cargar la lista del curso', err);
    listaCompaneros = null;
    aviso.textContent = 'No se pudo cargar la lista de tu curso. Podés enviar la ficha igual y elegirlos después.';
  }
  SELECTORES.forEach((id) => { $(id).disabled = !listaCompaneros?.length; });
  aviso.classList.toggle('oculto', !aviso.textContent);
  ajustarSegundo();
}
// El segundo selector aparece recién con el primero elegido y no ofrece al mismo compañero
function ajustarSegundo() {
  const [c1, c2] = SELECTORES.map($);
  if (!c1.value || c2.value === c1.value) c2.value = '';
  [...c2.options].forEach((o) => { o.disabled = !!o.value && o.value === c1.value; });
  c2.classList.toggle('oculto', !c1.value);
}
$('comp1').addEventListener('change', ajustarSegundo);

// ---------- Inicio ----------
onAuthStateChanged(auth, async (user) => {
  usuario = user || null;
  if (!user) { mostrarEstado(); return; }
  try {
    if (await isCurrentUserAdmin()) $('revisar').classList.remove('oculto');
  } catch {}
  try {
    miShort = await leerMiShort(user.uid, TEMA);
  } catch (err) { console.error(err); }
  if (miShort) cargarFicha(miShort);
  cargarCompaneros();
  mostrarEstado();
});
