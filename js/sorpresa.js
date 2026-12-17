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
 * Enganche con contenido (v1.1.0):
 *  - intriga: al responder se anuncia la pregunta de mañana (sin las opciones) y mañana sale esa;
 *  - dominio: una acertada vuelve a la semana para confirmarla; si se acierta otra vez queda
 *    dominada («Ideas que ya dominás: N»); si se erra, vuelve a repaso;
 *  - figurita dorada: 3 sorpresas acertadas de un filósofo en días distintos (se ve en el álbum).
 * Racha semanal (no diaria, para no castigar a quien falta un día): semanas seguidas (de lunes a
 * domingo) con algo hecho en la app: cualquier actividad guardada en Firebase (fechas de
 * progreso-tarjetas.js) o la pregunta sorpresa respondida. Si esta semana todavía no hay nada,
 * la racha sigue en juego hasta el domingo. Las vacaciones de verano (del 20 de diciembre a fines de
 * febrero) no la cortan.
 *
 * Se guarda en el dispositivo (localStorage filosofia.sorpresa.<uid>,
 * filosofia.sorpresa.historial.<uid> — ver js/sorpresa-datos.js — y filosofia.racha.<uid>) y una
 * copia en Firebase (users/{uid}.sorpresa, v1.2.0): en otro dispositivo se sigue igual.
 * Solo alumnos (y el docente en «Vista: Como alumno»), con al menos un tema empezado.
 *
 * Versión: v1.2.1 (2026-12-17) — avisa «sorpresa:lista» también al cerrar la pregunta (vitrina, js/vitrina.js)
 * v1.2.0 (2026-12-17) — copia en Firebase (users/{uid}.sorpresa): cualquier dispositivo
 * v1.1.0 (2026-12-17) — intriga (pregunta de mañana), ideas dominadas y figurita dorada
 * v1.0.0 (2026-12-16)
 */
import { ACIERTOS_DORADA, DIAS_CONFIRMAR, claveHistorial, historial, aciertosPorTema, dominio } from './sorpresa-datos.js';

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
  hist: () => claveHistorial(uid),
  racha: () => `filosofia.racha.${uid}`
};
const enModoAlumno = () => estado?.modo === 'alumno' && !!uid;
const temasEmpezados = () => AVAILABLE_THEMES.filter((t) => ES_UNIDAD(t) && estado?.porTema.get(t.id)?.empezado);
const clave = (p) => `${p.tema}/${p.id}`;
const manana = () => { const d = new Date(); d.setDate(d.getDate() + 1); return fmt(d); };

// ─── Firebase (v1.2.0): copia en users/{uid}.sorpresa para verla en cualquier dispositivo ───
// localStorage sigue siendo la copia de trabajo; al abrir el inicio gana la copia más nueva
// (campo «actualizado») y las semanas de la racha se unen. Las reglas ya permiten que cada
// alumno escriba en su perfil campos que no sean rol, email, curso, DNI ni avatar.
let fb = null;
async function firebase() {
  if (!fb) { try { fb = await import('/prueba_filo/firebase.js'); } catch { fb = {}; } }
  return fb;
}
const kActualizado = () => `filosofia.sorpresa.actualizado.${uid}`;
let subida = null;
function marcarCambio() {
  guardar(kActualizado(), Date.now());
  clearTimeout(subida);
  subida = setTimeout(subir, 300);
}
async function subir() {
  const f = await firebase();
  if (!uid || !f.updateDoc || !f.doc || !f.db) return;
  const sorpresa = { dia: leer(K.dia()), hist: leer(K.hist()), racha: leer(K.racha()) || [], actualizado: leer(kActualizado()) || Date.now() };
  try {
    await f.updateDoc(f.doc(f.db, 'users', uid), { sorpresa });
  } catch (e) {
    console.warn('⚠️ Pregunta sorpresa: no se pudo guardar en Firebase', e?.code || e);
  }
}
/** Trae la copia de Firebase y se queda con la más nueva (la racha se une). */
async function bajar() {
  const f = await firebase();
  if (!uid || !f.getDoc || !f.doc || !f.db) return;
  let remoto = null;
  try {
    const snap = await Promise.race([f.getDoc(f.doc(f.db, 'users', uid)),
      new Promise((_, no) => setTimeout(() => no(new Error('sin respuesta')), 5000))]);
    remoto = snap?.exists?.() ? snap.data()?.sorpresa || null : null;
  } catch (e) {
    console.warn('⚠️ Pregunta sorpresa: no se pudo leer de Firebase', e?.code || e?.message || e);
    return;
  }
  const local = Number(leer(kActualizado())) || 0;
  const delRemoto = Number(remoto?.actualizado) || 0;
  const racha = [...new Set([...(leer(K.racha()) || []), ...(remoto?.racha || [])])].sort().slice(-200);
  const faltanSemanas = racha.length !== (remoto?.racha || []).length;
  if (remoto && delRemoto > local) {
    if (remoto.dia) guardar(K.dia(), remoto.dia);
    if (remoto.hist) guardar(K.hist(), remoto.hist);
    guardar(K.racha(), racha);
    guardar(kActualizado(), delRemoto);
    if (faltanSemanas) await subir();
  } else if ((leer(K.dia()) || leer(K.hist())) && (!remoto || local > delRemoto || faltanSemanas)) {
    guardar(K.racha(), racha);
    if (!local) guardar(kActualizado(), Date.now());
    await subir();
  }
}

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
const buscarPregunta = async (p) => (await preguntasDe(p.tema)).find((q) => q.id === p.id) || null;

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

/**
 * Elige la pregunta para una fecha: {tema, id, tipo}. Orden: una errada hace 2 días o más (repaso),
 * una acertada hace una semana o más (confirmación), y si no, una nueva de un tema empezado.
 * `excluir` evita repetir la de hoy al elegir la de mañana.
 */
async function elegir(hist, fecha, excluir = null) {
  const candidatos = temasEmpezados();
  if (!candidatos.length) return null;
  const sirve = (p) => candidatos.some((t) => t.id === p.tema) && !(excluir && clave(p) === clave(excluir));
  const repaso = hist.pendientes.find((p) => diasEntre(p.fecha, fecha) >= DIAS_REPASO && sirve(p));
  if (repaso && await buscarPregunta(repaso)) return { tema: repaso.tema, id: repaso.id, tipo: 'repaso' };
  const confirmar = hist.aConfirmar.find((p) => diasEntre(p.fecha, fecha) >= DIAS_CONFIRMAR && sirve(p));
  if (confirmar && await buscarPregunta(confirmar)) return { tema: confirmar.tema, id: confirmar.id, tipo: 'confirmar' };

  let tema = sortearTema(candidatos, hist.ultimoTema).id;
  let preguntas = await preguntasDe(tema);
  if (!preguntas.length) {
    const otro = candidatos.find((t) => t.id !== tema);
    if (!otro) return null;
    tema = otro.id;
    preguntas = await preguntasDe(tema);
    if (!preguntas.length) return null;
  }
  // Nueva: ni vista hace poco, ni dominada, ni esperando repaso o confirmación
  const ocupadas = new Set([...hist.vistas, ...hist.pendientes, ...hist.aConfirmar].map(clave).concat(hist.dominadas));
  if (excluir) ocupadas.add(clave(excluir));
  const dominadas = new Set(hist.dominadas);
  const libres = preguntas.filter((q) => !ocupadas.has(`${tema}/${q.id}`));
  const sinDominar = preguntas.filter((q) => !dominadas.has(`${tema}/${q.id}`) && !(excluir && `${tema}/${q.id}` === clave(excluir)));
  const pool = libres.length ? libres : sinDominar.length ? sinDominar : preguntas;
  return { tema, id: pool[azar(pool.length)].id, tipo: 'nueva' };
}

/** La sorpresa de hoy (la misma todo el día en este dispositivo), o null si no hay temas empezados. */
async function sorpresaDeHoy() {
  const guardada = leer(K.dia());
  if (guardada?.fecha === hoy()) return guardada;
  if (!temasEmpezados().length) return null;
  const hist = historial(uid);
  // La que se anunció ayer (intriga) tiene prioridad, si su tema sigue empezado
  const prometida = hist.proxima && temasEmpezados().some((t) => t.id === hist.proxima.tema) && await buscarPregunta(hist.proxima)
    ? hist.proxima : null;
  const elegida = prometida || await elegir(hist, hoy());
  if (!elegida) return null;
  const pregunta = await buscarPregunta(elegida);
  if (!pregunta) return null;
  const tipo = elegida.tipo || 'nueva';
  const dia = { fecha: hoy(), tema: elegida.tema, id: elegida.id, tipo, repaso: tipo === 'repaso',
    orden: mezclar(pregunta.answers.length), respondida: false };
  guardar(K.dia(), dia);
  hist.vistas = [...hist.vistas, { tema: dia.tema, id: dia.id }].slice(-MAX_VISTAS);
  hist.ultimoTema = dia.tema;
  hist.proxima = null;
  guardar(K.hist(), hist);
  marcarCambio();
  return dia;
}

/**
 * Anota la respuesta: repaso, confirmación, idea dominada y aciertos para la figurita dorada; elige
 * la pregunta de mañana (intriga). Devuelve { logro: 'dominada' | 'enCamino' | null, proxima }.
 */
async function anotarRespuesta(dia, correcta) {
  const hist = historial(uid);
  const k = clave(dia);
  hist.pendientes = hist.pendientes.filter((p) => clave(p) !== k);
  hist.aConfirmar = hist.aConfirmar.filter((p) => clave(p) !== k);
  let logro = null;
  if (correcta) {
    hist.aciertos = [...hist.aciertos.filter((a) => !(a.tema === dia.tema && a.fecha === hoy())), { tema: dia.tema, fecha: hoy() }].slice(-400);
    if (dia.tipo === 'confirmar' || hist.dominadas.includes(k)) {
      if (!hist.dominadas.includes(k)) hist.dominadas = [...hist.dominadas, k].slice(-500);
      logro = 'dominada';
    } else {
      hist.aConfirmar = [...hist.aConfirmar, { tema: dia.tema, id: dia.id, fecha: hoy() }].slice(-60);
      logro = 'enCamino';
    }
  } else {
    hist.dominadas = hist.dominadas.filter((x) => x !== k);
    hist.pendientes = [...hist.pendientes, { tema: dia.tema, id: dia.id, fecha: hoy() }].slice(-30);
  }
  hist.proxima = null;
  const proxima = await elegir(hist, manana(), dia);
  if (proxima) hist.proxima = { ...proxima, fecha: manana() };
  guardar(K.hist(), hist);
  sumarSemanaDeHoy();
  marcarCambio();
  return { logro, proxima: hist.proxima };
}

// ─── Textos ───
const tituloTema = (id) => AVAILABLE_THEMES.find((t) => t.id === id)?.title || id;
const filosofoDe = (id) => (typeof EXAMEN_CONFIG !== 'undefined' && EXAMEN_CONFIG[id]?.filosofo) || tituloTema(id).split(':')[0];
const recortar = (t, n) => (t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t);

function textoRacha(r) {
  if (!r.actual) return 'Empezá tu racha: hacé algo en la app esta semana.';
  const n = `<strong>${r.actual} ${r.actual === 1 ? 'semana' : 'semanas'}</strong>`;
  const mejor = r.mejor > r.actual ? ` · tu mejor: ${r.mejor}` : '';
  return r.estaSemana ? `Racha: ${n}${r.actual > 1 ? ' seguidas' : ''}${mejor}.`
    : `Racha: ${n}${mejor}. <span class="racha-aviso">Esta semana todavía no sumaste: respondé la pregunta para no perderla.</span>`;
}

function textoDominio() {
  const d = dominio(uid);
  if (!d.dominadas && !d.enCamino) return '';
  return `<span class="sorpresa-dominio">Ideas que ya dominás: <strong>${d.dominadas}</strong>${d.enCamino ? ` · ${d.enCamino} en camino` : ''}</span>`;
}

/** Anuncio de la pregunta de mañana (sin las opciones): deja la pregunta dando vueltas. */
async function htmlIntriga(proxima, corto = false) {
  if (!proxima) return '';
  const q = await buscarPregunta(proxima);
  if (!q) return '';
  if (corto) return ` Mañana: <em>«${escaparHTML(recortar(q.question, 90))}»</em>`;
  return `<span class="sorpresa-intriga"><strong>Mañana te espera:</strong> «${escaparHTML(q.question)}»
    <em>Pensalo hasta mañana: ¿qué responderías?</em></span>`;
}

/** Avance de la figurita dorada del filósofo del tema, después de acertar. */
function htmlDorada(tema, recien) {
  const n = aciertosPorTema(uid).get(tema) || 0;
  const nombre = escaparHTML(filosofoDe(tema));
  if (n < ACIERTOS_DORADA) {
    return `<span class="sorpresa-dorada">Figurita dorada de ${nombre}: <strong>${n} de ${ACIERTOS_DORADA}</strong> aciertos (uno por día).</span>`;
  }
  if (!recien || n > ACIERTOS_DORADA) return '';
  const pegada = estado?.porTema.get(tema)?.aprobado;
  return `<span class="sorpresa-dorada logro">¡Ganaste la figurita dorada de ${nombre}!
    ${pegada ? 'Ya brilla en tu álbum.' : 'Cuando apruebes el tema, tu figurita aparece dorada en el álbum.'}</span>`;
}

// ─── Franja del inicio ───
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
  const intro = { repaso: 'Repaso de una que se te complicó', confirmar: 'Confirmá una idea que acertaste hace una semana', nueva: 'Una pregunta para repasar' };
  const intriga = dia.respondida ? await htmlIntriga(historial(uid).proxima, true) : '';
  const estadoHoy = !dia.respondida
    ? `${intro[dia.tipo] || (dia.repaso ? intro.repaso : intro.nueva)}: <strong>${escaparHTML(tituloTema(dia.tema))}</strong>.`
    : (dia.correcta ? '¡Hoy acertaste!' : 'Hoy no salió: en unos días vuelve para que la repases.') + (intriga || (dia.correcta ? ' Mañana hay otra.' : ''));
  caja.innerHTML = `
    <div class="sorpresa-racha" aria-hidden="true"><span class="racha-num">${racha.actual}</span><span class="racha-sem">${racha.actual === 1 ? 'semana' : 'semanas'}</span></div>
    <div class="sorpresa-texto"><span class="sorpresa-titulo">Pregunta sorpresa del día</span>${estadoHoy}
      <span class="sorpresa-racha-texto">${textoRacha(racha)}</span>${textoDominio()}</div>
    <button type="button" class="sorpresa-btn">${dia.respondida ? 'Ver respuesta' : 'Responder'}</button>`;
  caja.querySelector('.sorpresa-btn').addEventListener('click', () => abrirPregunta());
}

// ─── Ventana de la pregunta ───
export async function abrirPregunta() {
  const dia = await sorpresaDeHoy();
  if (!dia) return;
  const pregunta = await buscarPregunta(dia);
  if (!pregunta) return;
  document.getElementById('sorpresa-modal')?.remove();
  const modal = document.createElement('div');
  modal.id = 'sorpresa-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'sorpresa-pregunta');
  const marca = { repaso: ' · repaso', confirmar: ' · confirmación' }[dia.tipo] || (dia.repaso ? ' · repaso' : '');
  modal.innerHTML = `
    <div class="sorpresa-hoja">
      <div class="sorpresa-cabecera"><span class="sorpresa-tema">${escaparHTML(tituloTema(dia.tema))}${marca}</span>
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
  const mostrarResultado = async (elegida, anotado) => {
    const recien = !!anotado;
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
    let html = acerto
      ? `<strong class="ok">${elogio}</strong> ${escaparHTML((pregunta.answers[correcta].explanation || '').replace(/^¡?(correcto|exacto|muy bien)[!.]?\s*/i, ''))}`
      : `<strong class="mal">No era esa.</strong> ${escaparHTML(pregunta.answers[elegida]?.explanation || '')}
         <span class="sorpresa-correcta"><strong>La correcta:</strong> ${escaparHTML(pregunta.answers[correcta].explanation || pregunta.answers[correcta].text)}</span>
         <span class="sorpresa-vuelve">La vas a volver a ver en unos días.</span>`;
    if (recien && acerto) {
      const d = dominio(uid);
      html += anotado.logro === 'dominada'
        ? `<span class="sorpresa-domino">¡Idea dominada! Ya dominás <strong>${d.dominadas}</strong> ${d.dominadas === 1 ? 'idea' : 'ideas'}.</span>`
        : '<span class="sorpresa-domino">Esta idea vuelve en una semana: si la acertás de nuevo, queda dominada.</span>';
    }
    if (acerto) html += htmlDorada(dia.tema, recien);
    if (recien) {
      const r = calcularRacha(semanasActivas());
      html += `<span class="sorpresa-sumaste">Esta semana sumaste a tu racha: <strong>${r.actual} ${r.actual === 1 ? 'semana' : 'semanas'}</strong>.</span>`;
    }
    html += await htmlIntriga(recien ? anotado.proxima : historial(uid).proxima);
    resultado.innerHTML = html;
    if (recien && acerto) {
      const gano = (aciertosPorTema(uid).get(dia.tema) || 0) === ACIERTOS_DORADA;
      window.celebrar?.confeti(gano || anotado.logro === 'dominada' ? 160 : 40 + azar(80));   // premio variable
    }
  };
  if (dia.respondida) mostrarResultado(dia.elegida, null);

  modal.querySelectorAll('.sorpresa-opcion').forEach((b) => b.addEventListener('click', async () => {
    if (dia.respondida) return;
    const elegida = Number(b.dataset.i);
    dia.respondida = true;
    dia.elegida = elegida;
    dia.correcta = !!pregunta.answers[elegida]?.correct;
    guardar(K.dia(), dia);
    const anotado = await anotarRespuesta(dia, dia.correcta);
    await mostrarResultado(elegida, anotado);
  }));

  const cerrar = () => {
    modal.remove(); document.body.classList.remove('sorpresa-abierta'); document.removeEventListener('keydown', teclas); mostrarFranja();
    document.dispatchEvent(new CustomEvent('sorpresa:lista'));   // la vitrina pega la estrella nueva
  };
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

async function alCargar(detalle) {
  estado = detalle?.estado || null;
  uid = detalle?.uid || null;
  if (enModoAlumno()) await bajar();
  mostrarFranja();
  window.__sorpresaLista = true;
  document.dispatchEvent(new CustomEvent('sorpresa:lista'));   // el álbum vuelve a mirar las doradas; la vitrina se dibuja
}

document.addEventListener('progreso:listo', (e) => alCargar(e.detail));
if (window.__progresoListo) alCargar(window.__progresoListo);
window.abrirPreguntaSorpresa = abrirPregunta;
