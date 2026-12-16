/**
 * js/sorpresa.js — Pregunta sorpresa del día y racha semanal (inicio, index.html).
 *
 * Pregunta sorpresa (repaso espaciado):
 *  - una pregunta por día, de un tema de unidad que el alumno ya empezó, sacada del cuestionario
 *    del tema (themes/<id>/quiz.js, cargado aparte para no mezclar sus variables con el inicio);
 *  - el tema se sortea con más peso para los que trabajó hace más tiempo (lo que más se olvida);
 *    no repite el tema de la última sorpresa si hay otros, ni preguntas vistas hace poco;
 *  - la que se respondió mal vuelve a salir a partir de los 2 días (hasta acertarla);
 *  - al acertar: confeti y un mensaje al azar; siempre se ve la explicación.
 * Racha semanal (no diaria, para no castigar a quien falta un día): semanas seguidas (de lunes a
 * domingo) con algo hecho en la app: cualquier actividad guardada en Firebase (fechas de
 * progreso-tarjetas.js) o la pregunta sorpresa respondida. Si esta semana todavía no hay nada,
 * la racha sigue en juego hasta el domingo. Las vacaciones de verano (del 20 de diciembre a fines de
 * febrero) no la cortan.
 *
 * Todo se guarda en este dispositivo (localStorage filosofia.sorpresa.<uid>,
 * filosofia.sorpresa.historial.<uid> y filosofia.racha.<uid>); no escribe en Firebase.
 * Solo alumnos (y el docente en «Vista: Como alumno»), con al menos un tema empezado.
 *
 * Versión: v1.0.0 (2026-12-16)
 */

const ES_UNIDAD = (t) => /^UNIDAD_/.test(t.difficulty || '');
const DIAS_REPASO = 2;                  // una pregunta errada vuelve a salir desde estos días
const MAX_VISTAS = 80;                  // preguntas recordadas para no repetirlas
const DIA = 86400000;
const ELOGIOS = ['¡Bien ahí!', '¡Excelente!', '¡Muy bien!', '¡Lo recordaste!', '¡Genial!', '¡Impecable!', '¡Eso es!'];

const escaparHTML = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const leer = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const azar = (n) => Math.floor(Math.random() * n);

// Fechas locales como 'AAAA-MM-DD'
const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const hoy = () => fmt(new Date());
const aFecha = (s) => new Date(`${s}T12:00:00`);
const diasEntre = (a, b) => Math.round((aFecha(b) - aFecha(a)) / DIA);
/** Lunes de la semana de una fecha (ms o 'AAAA-MM-DD'), como 'AAAA-MM-DD'. */
export function lunesDe(x) {
  const d = typeof x === 'string' ? aFecha(x) : new Date(x);
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return fmt(d);
}
const semanaAntes = (lunes) => { const d = aFecha(lunes); d.setDate(d.getDate() - 7); return fmt(d); };
const semanaDespues = (lunes) => { const d = aFecha(lunes); d.setDate(d.getDate() + 7); return fmt(d); };
// Semana de vacaciones de verano (no corta la racha): su viernes cae del 20 de diciembre a fines de febrero
const esPausa = (lunes) => {
  const viernes = aFecha(lunes);
  viernes.setDate(viernes.getDate() + 4);
  const mes = viernes.getMonth();
  return mes === 0 || mes === 1 || (mes === 11 && viernes.getDate() >= 20);
};

/** Racha a partir de las semanas con actividad: { actual, mejor, estaSemana }. */
export function calcularRacha(semanas, hoyStr = hoy()) {
  const set = new Set(semanas);
  const esta = lunesDe(hoyStr);
  const estaSemana = set.has(esta);
  let w = estaSemana ? esta : semanaAntes(esta);
  let actual = 0;
  for (let i = 0; i < 400; i++) {
    if (set.has(w)) actual++;
    else if (!esPausa(w)) break;
    w = semanaAntes(w);
  }
  // Mejor racha: recorrer de la primera semana a esta
  const orden = [...set].sort();
  let mejor = 0;
  let corrida = 0;
  if (orden.length) {
    for (let s = orden[0], i = 0; s <= esta && i < 800; s = semanaDespues(s), i++) {
      if (set.has(s)) corrida++;
      else if (!esPausa(s)) corrida = 0;
      mejor = Math.max(mejor, corrida);
    }
  }
  return { actual, mejor: Math.max(mejor, actual), estaSemana };
}

let estado = null;
let uid = null;
const K = {
  dia: () => `filosofia.sorpresa.${uid}`,
  hist: () => `filosofia.sorpresa.historial.${uid}`,
  racha: () => `filosofia.racha.${uid}`
};
const enModoAlumno = () => estado?.modo === 'alumno' && !!uid;
const temasEmpezados = () => AVAILABLE_THEMES.filter((t) => ES_UNIDAD(t) && estado?.porTema.get(t.id)?.empezado);

// ─── Racha ───
function semanasActivas() {
  const locales = leer(K.racha()) || [];
  const deFirebase = (estado?.fechas || []).map((ms) => lunesDe(ms));
  const todas = [...new Set([...locales, ...deFirebase])].sort();
  guardar(K.racha(), todas.slice(-200));   // se acumulan: Firebase solo guarda la última fecha de cada actividad
  return todas;
}
function sumarSemanaDeHoy() {
  const s = new Set(leer(K.racha()) || []);
  s.add(lunesDe(hoy()));
  guardar(K.racha(), [...s].sort().slice(-200));
}

// ─── Preguntas ───
const cacheQuiz = new Map();
/** Preguntas del cuestionario de un tema, cargado aislado (sin tocar las variables del inicio). */
export async function preguntasDe(tema) {
  if (cacheQuiz.has(tema)) return cacheQuiz.get(tema);
  let preguntas = [];
  try {
    const r = await fetch(`themes/${tema}/quiz.js`);
    if (r.ok) {
      const codigo = await r.text();
      const ventana = {};
      const callado = { log() {}, info() {}, warn() {}, error() {}, group() {}, groupEnd() {}, table() {} };
      new Function('window', 'console', codigo)(ventana, callado);
      const datos = Object.values(ventana).find((v) => v && Array.isArray(v.questions));
      preguntas = (datos?.questions || []).filter((q) => q?.id && q.question && Array.isArray(q.answers)
        && q.answers.filter((a) => a.correct).length === 1);
    }
  } catch (e) {
    console.warn('⚠️ Pregunta sorpresa: no se pudo cargar el cuestionario de', tema, e);
  }
  cacheQuiz.set(tema, preguntas);
  return preguntas;
}

function sortearTema(candidatos, evitar) {
  const lista = candidatos.length > 1 ? candidatos.filter((t) => t.id !== evitar) : candidatos;
  const ahora = Date.now();
  // Más peso a lo que se trabajó hace más tiempo (repaso espaciado)
  const pesos = lista.map((t) => {
    const ultimo = estado.porTema.get(t.id)?.ultimo || 0;
    const dias = ultimo ? Math.max(0, (ahora - ultimo) / DIA) : 30;
    return 1 + Math.min(dias, 60) / 5;
  });
  let r = Math.random() * pesos.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lista.length; i++) { r -= pesos[i]; if (r <= 0) return lista[i]; }
  return lista[lista.length - 1];
}

function mezclar(n) {
  const a = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = azar(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** La sorpresa de hoy (la misma todo el día en este dispositivo), o null si no hay temas empezados. */
async function sorpresaDeHoy() {
  const guardada = leer(K.dia());
  if (guardada?.fecha === hoy()) return guardada;
  const candidatos = temasEmpezados();
  if (!candidatos.length) return null;
  const hist = leer(K.hist()) || { vistas: [], pendientes: [], ultimoTema: null };

  // Primero, una que se respondió mal hace al menos DIAS_REPASO días
  const debida = (hist.pendientes || []).find((p) => diasEntre(p.fecha, hoy()) >= DIAS_REPASO && candidatos.some((t) => t.id === p.tema));
  let tema = debida?.tema || sortearTema(candidatos, hist.ultimoTema).id;
  let preguntas = await preguntasDe(tema);
  if (!preguntas.length) {
    const otro = candidatos.find((t) => t.id !== tema);
    if (!otro) return null;
    tema = otro.id;
    preguntas = await preguntasDe(tema);
    if (!preguntas.length) return null;
  }
  let pregunta = debida && preguntas.find((q) => q.id === debida.id);
  if (!pregunta) {
    const vistas = new Set((hist.vistas || []).map((v) => `${v.tema}/${v.id}`));
    const libres = preguntas.filter((q) => !vistas.has(`${tema}/${q.id}`));
    const pool = libres.length ? libres : preguntas;
    pregunta = pool[azar(pool.length)];
  }
  const dia = { fecha: hoy(), tema, id: pregunta.id, orden: mezclar(pregunta.answers.length), repaso: !!(debida && debida.id === pregunta.id), respondida: false };
  guardar(K.dia(), dia);
  hist.vistas = [...(hist.vistas || []), { tema, id: pregunta.id }].slice(-MAX_VISTAS);
  hist.ultimoTema = tema;
  guardar(K.hist(), hist);
  return dia;
}

function anotarRespuesta(dia, correcta) {
  const hist = leer(K.hist()) || { vistas: [], pendientes: [] };
  const otras = (hist.pendientes || []).filter((p) => !(p.tema === dia.tema && p.id === dia.id));
  hist.pendientes = correcta ? otras : [...otras, { tema: dia.tema, id: dia.id, fecha: hoy() }].slice(-30);
  guardar(K.hist(), hist);
  sumarSemanaDeHoy();
}

// ─── Franja del inicio ───
const tituloTema = (id) => AVAILABLE_THEMES.find((t) => t.id === id)?.title || id;

function textoRacha(r) {
  if (!r.actual) return 'Empezá tu racha: hacé algo en la app esta semana.';
  const n = `<strong>${r.actual} ${r.actual === 1 ? 'semana' : 'semanas'}</strong>`;
  const mejor = r.mejor > r.actual ? ` · tu mejor: ${r.mejor}` : '';
  return r.estaSemana ? `Racha: ${n}${r.actual > 1 ? ' seguidas' : ''}${mejor}.`
    : `Racha: ${n}${mejor}. <span class="racha-aviso">Esta semana todavía no sumaste: respondé la pregunta para no perderla.</span>`;
}

async function mostrarFranja() {
  let caja = document.getElementById('sorpresa-dia');
  if (!enModoAlumno()) { caja?.remove(); return; }
  const dia = await sorpresaDeHoy();
  if (!dia) { caja?.remove(); return; }
  const racha = calcularRacha(semanasActivas());
  if (!caja) {
    caja = document.createElement('div');
    caja.id = 'sorpresa-dia';
  }
  // Después del álbum (o de «Seguí donde quedaste»), antes de los filtros
  const antes = document.getElementById('album-resumen') || document.getElementById('seguir-tema');
  if (antes) antes.after(caja); else document.querySelector('.search-container')?.before(caja);
  const estadoHoy = !dia.respondida
    ? `${dia.repaso ? 'Repaso de una que se te complicó' : 'Una pregunta para repasar'}: <strong>${escaparHTML(tituloTema(dia.tema))}</strong>.`
    : dia.correcta ? '¡Hoy acertaste! Mañana hay otra.' : 'Hoy no salió: en unos días vuelve para que la repases.';
  caja.innerHTML = `
    <div class="sorpresa-racha" aria-hidden="true"><span class="racha-num">${racha.actual}</span><span class="racha-sem">${racha.actual === 1 ? 'semana' : 'semanas'}</span></div>
    <div class="sorpresa-texto"><span class="sorpresa-titulo">Pregunta sorpresa del día</span>${estadoHoy}
      <span class="sorpresa-racha-texto">${textoRacha(racha)}</span></div>
    <button type="button" class="sorpresa-btn">${dia.respondida ? 'Ver respuesta' : 'Responder'}</button>`;
  caja.querySelector('.sorpresa-btn').addEventListener('click', () => abrirPregunta());
}

// ─── Ventana de la pregunta ───
export async function abrirPregunta() {
  const dia = await sorpresaDeHoy();
  if (!dia) return;
  const pregunta = (await preguntasDe(dia.tema)).find((q) => q.id === dia.id);
  if (!pregunta) return;
  document.getElementById('sorpresa-modal')?.remove();
  const modal = document.createElement('div');
  modal.id = 'sorpresa-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'sorpresa-pregunta');
  modal.innerHTML = `
    <div class="sorpresa-hoja">
      <div class="sorpresa-cabecera"><span class="sorpresa-tema">${escaparHTML(tituloTema(dia.tema))}${dia.repaso ? ' · repaso' : ''}</span>
        <button type="button" class="sorpresa-x" aria-label="Cerrar">×</button></div>
      <h2 id="sorpresa-pregunta">${escaparHTML(pregunta.question)}</h2>
      <div class="sorpresa-opciones">${dia.orden.map((i) => `<button type="button" class="sorpresa-opcion" data-i="${i}">${escaparHTML(pregunta.answers[i].text)}</button>`).join('')}</div>
      <div class="sorpresa-resultado" aria-live="polite"></div>
      <div class="sorpresa-pie">
        <a class="sorpresa-ir" href="tema.html?tema=${encodeURIComponent(dia.tema)}">Ir al tema</a>
        <button type="button" class="sorpresa-cerrar">Cerrar</button>
      </div>
    </div>`;
  document.body.appendChild(modal);
  document.body.classList.add('sorpresa-abierta');

  const resultado = modal.querySelector('.sorpresa-resultado');
  const mostrarResultado = (elegida, recien) => {
    const correcta = pregunta.answers.findIndex((a) => a.correct);
    modal.querySelectorAll('.sorpresa-opcion').forEach((b) => {
      const i = Number(b.dataset.i);
      b.disabled = true;
      b.classList.toggle('es-correcta', i === correcta);
      b.classList.toggle('es-errada', i === elegida && i !== correcta);
      b.classList.toggle('elegida', i === elegida);
    });
    const acerto = elegida === correcta;
    const elogio = recien ? ELOGIOS[azar(ELOGIOS.length)] : '¡Acertaste!';
    resultado.innerHTML = acerto
      ? `<strong class="ok">${elogio}</strong> ${escaparHTML((pregunta.answers[correcta].explanation || '').replace(/^¡?(correcto|exacto|muy bien)[!.]?\s*/i, ''))}`
      : `<strong class="mal">No era esa.</strong> ${escaparHTML(pregunta.answers[elegida]?.explanation || '')}
         <span class="sorpresa-correcta"><strong>La correcta:</strong> ${escaparHTML(pregunta.answers[correcta].explanation || pregunta.answers[correcta].text)}</span>
         <span class="sorpresa-vuelve">La vas a volver a ver en unos días.</span>`;
    if (recien) {
      const r = calcularRacha(semanasActivas());
      resultado.insertAdjacentHTML('beforeend', `<span class="sorpresa-sumaste">Esta semana sumaste a tu racha: <strong>${r.actual} ${r.actual === 1 ? 'semana' : 'semanas'}</strong>.</span>`);
      if (acerto) window.celebrar?.confeti(40 + azar(80));   // premio variable
    }
  };
  if (dia.respondida) mostrarResultado(dia.elegida, false);

  modal.querySelectorAll('.sorpresa-opcion').forEach((b) => b.addEventListener('click', () => {
    if (dia.respondida) return;
    const elegida = Number(b.dataset.i);
    dia.respondida = true;
    dia.elegida = elegida;
    dia.correcta = !!pregunta.answers[elegida]?.correct;
    guardar(K.dia(), dia);
    anotarRespuesta(dia, dia.correcta);
    mostrarResultado(elegida, true);
  }));

  const cerrar = () => { modal.remove(); document.body.classList.remove('sorpresa-abierta'); document.removeEventListener('keydown', teclas); mostrarFranja(); };
  const teclas = (e) => { if (e.key === 'Escape') cerrar(); };
  document.addEventListener('keydown', teclas);
  modal.querySelector('.sorpresa-x').addEventListener('click', cerrar);
  modal.querySelector('.sorpresa-cerrar').addEventListener('click', cerrar);
  modal.addEventListener('click', (e) => { if (e.target === modal) cerrar(); });
  modal.querySelector('.sorpresa-ir').addEventListener('click', () => {
    try { localStorage.setItem('filosofia.inicio.ultimoTema', dia.tema); } catch {}
  });
  (modal.querySelector('.sorpresa-opcion:not([disabled])') || modal.querySelector('.sorpresa-cerrar')).focus();
}

function alCargar(detalle) {
  estado = detalle?.estado || null;
  uid = detalle?.uid || null;
  mostrarFranja();
}

document.addEventListener('progreso:listo', (e) => alCargar(e.detail));
if (window.__progresoListo) alCargar(window.__progresoListo);
window.abrirPreguntaSorpresa = abrirPregunta;
