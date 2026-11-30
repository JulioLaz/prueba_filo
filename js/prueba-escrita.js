/**
 * js/prueba-escrita.js — arma la prueba escrita para imprimir (prueba_escrita.html).
 *
 * Para cada tema de PRUEBAS_ESCRITAS (temas_data.js) lee:
 *  - themes/<tema>/prueba_escrita.json: preguntas, glosario y qué fragmentos usar;
 *  - themes/<tema>/content.html: el texto de los fragmentos se toma TAL CUAL del material
 *    (cada .study-section: título h3 y párrafo p.readaloud), así sirve para cualquier tema.
 *
 * Vistas (botones o ?vista=):
 *  - cuadernillo-A / cuadernillo-B: texto (parte 1) y preguntas (parte 2). No se escribe en él.
 *  - respuestas-A / respuestas-B: hoja de respuestas, 2 por A4 (cortar por la línea).
 *  - clave: respuestas correctas de las dos versiones, criterios de las abiertas y escala de notas.
 * Versión A: preguntas en el orden del archivo (de fácil a difícil). Versión B: mezcladas dentro de
 * cada nivel. Las opciones se mezclan en las dos (siempre igual: mezcla con semilla fija) y las
 * respuestas correctas quedan repartidas por igual entre A, B, C y D.
 * Puntaje: 1 punto por pregunta de opción múltiple (las de dos partes, solo si acierta a y b),
 * más los puntos de las abiertas. Nota con la escala del 60% (60% del puntaje = 6).
 *
 * Solo el docente ve la página (isCurrentUserAdmin).
 *
 * Versión: v1.0.1 (2026-11-30) — también resuelve las citas {f:…} de la parte b) de las preguntas de dos niveles
 * v1.0.0 (2026-11-30)
 */
import { auth, onAuthStateChanged, isCurrentUserAdmin } from '/prueba_filo/firebase.js';

const LETRAS = ['A', 'B', 'C', 'D'];
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- Mezcla con semilla (siempre el mismo resultado para tema + versión) ----------
function hash(texto) {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
  return h >>> 0;
}
function azar(semilla) {
  let a = semilla;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function mezclar(lista, rnd) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Texto del material ----------
const sinEmojis = (t) => t.replace(/[\p{Extended_Pictographic}️‍]/gu, '').replace(/\s+/g, ' ').trim();

// Deja solo negritas y cursivas (el resto del HTML se pasa a texto)
function limpiarHTML(nodo) {
  let out = '';
  nodo.childNodes.forEach((n) => {
    if (n.nodeType === 3) out += esc(n.textContent);
    else if (n.nodeType === 1) {
      const tag = n.tagName.toLowerCase();
      const interior = limpiarHTML(n);
      out += ['strong', 'b'].includes(tag) ? `<b>${interior}</b>` : ['em', 'i'].includes(tag) ? `<i>${interior}</i>` : interior;
    }
  });
  return out;
}

function parrafosDe(p) {
  if (!p) return [];
  return p.innerHTML.split(/<br\s*\/?>\s*<br\s*\/?>/i).map((h) => {
    const d = document.createElement('div');
    d.innerHTML = h;
    return sinEmojis(limpiarHTML(d)).replace(/\s+/g, ' ').trim();
  }).filter(Boolean);
}

export function extraerFragmentos(html, cuales = 'todos') {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const secciones = [...doc.querySelectorAll('.study-section')].map((s) => ({
    id: s.dataset.section,
    titulo: sinEmojis(s.querySelector('h3')?.textContent || ''),
    parrafos: parrafosDe(s.querySelector('p.readaloud')),
  })).filter((s) => s.parrafos.length);
  const lista = cuales === 'todos' ? secciones : cuales.map((id) => {
    const s = secciones.find((x) => x.id === id);
    if (!s) throw new Error(`El material no tiene el fragmento «${id}»`);
    return s;
  });
  return lista.map((s, i) => ({ ...s, n: i + 1 }));
}

// {f:id} → «fragmento N» (con «del», «al» y «los fragmentos N y M»)
export function citar(texto, fragmentos) {
  const num = (id) => {
    const f = fragmentos.find((x) => x.id === id);
    if (!f) throw new Error(`La pregunta cita un fragmento que no está en el texto: «${id}»`);
    return f.n;
  };
  return texto
    .replace(/\{f:([\w-]+)\} y \{f:([\w-]+)\}/g, (_, a, b) => `fragmentos ${num(a)} y ${num(b)}`)
    .replace(/\bde \{f:([\w-]+)\}/g, (_, a) => `del fragmento ${num(a)}`)
    .replace(/\ba \{f:([\w-]+)\}/g, (_, a) => `al fragmento ${num(a)}`)
    .replace(/\{f:([\w-]+)\}/g, (_, a) => `el fragmento ${num(a)}`);
}

// ---------- Versiones ----------
// La opción correcta va a la posición «destino» (A-D) y las otras tres se mezclan en el resto
function mezclarParte(parte, rnd, destino) {
  const otras = mezclar([0, 1, 2, 3].filter((i) => i !== parte.correcta), rnd);
  const orden = [...otras];
  orden.splice(destino, 0, parte.correcta);
  return { texto: parte.texto, opciones: orden.map((i) => parte.opciones[i]), correcta: LETRAS[destino] };
}

export function armarVersion(banco, version) {
  const rnd = azar(hash(`${banco.tema}|${version}|${banco.version}`));
  let preguntas = banco.preguntas;
  if (version === 'B') {
    const niveles = [...new Set(preguntas.map((p) => p.nivel))].sort();
    preguntas = niveles.flatMap((nv) => mezclar(preguntas.filter((p) => p.nivel === nv), rnd));
  }
  // Posiciones de las respuestas correctas repartidas por igual entre A, B, C y D (mezcladas)
  const partes = preguntas.reduce((s, p) => s + (p.tipo === 'dos_niveles' ? 2 : 1), 0);
  const destinos = mezclar(Array.from({ length: partes }, (_, i) => i % 4), rnd);
  const items = preguntas.map((p, i) => ({
    n: i + 1, id: p.id, tipo: p.tipo, evalua: p.evalua,
    ...mezclarParte(p, rnd, destinos.shift()),
    porque: p.tipo === 'dos_niveles' ? mezclarParte(p.porque, rnd, destinos.shift()) : null,
  }));
  const abiertas = banco.abiertas.map((a, i) => ({ ...a, n: items.length + i + 1 }));
  return { version, items, abiertas };
}

export const puntajeTotal = (banco) => banco.preguntas.length + banco.abiertas.reduce((s, a) => s + a.puntos, 0);

// Escala del 60%: el 60% del puntaje (redondeado hacia arriba) es 6; por debajo, de 1 a 5; por encima, de 6 a 10
export function nota(puntos, total) {
  const corte = Math.ceil(total * 0.6);
  if (puntos >= corte) return 6 + Math.round(((puntos - corte) / Math.max(1, total - corte)) * 4);
  return Math.max(1, Math.round((puntos / corte) * 5));
}

// ---------- Vistas ----------
function encabezado(banco, extra) {
  return `<header class="pe-cab">
    <div><b>Filosofía · Unidad ${esc(banco.unidad)}</b> · Prueba escrita: <b>${esc(banco.titulo)}</b></div>
    <div>${extra}</div>
  </header>`;
}

function vistaCuadernillo(banco, fragmentos, v) {
  const texto = fragmentos.map((f) => `<div class="pe-frag"><p><b>${f.n}. ${esc(f.titulo)}.</b> ${f.parrafos[0]}</p>${f.parrafos.slice(1).map((p) => `<p>${p}</p>`).join('')}</div>`).join('');
  const glosario = (banco.glosario || []).map((g) => `<b>${esc(g.termino)}:</b> ${esc(g.definicion)}`).join(' · ');
  const opciones = (parte) => `<ol class="pe-ops">${parte.opciones.map((o, i) => `<li><b>${LETRAS[i]})</b> ${esc(o)}</li>`).join('')}</ol>`;
  const preguntas = v.items.map((it) => `<div class="pe-preg">
      <p><b>${it.n}.</b> ${esc(citar(it.texto, fragmentos))}${it.porque ? ' <span class="pe-dos">(dos partes)</span>' : ''}</p>${opciones(it)}
      ${it.porque ? `<p class="pe-b">${esc(citar(it.porque.texto, fragmentos))}</p>${opciones(it.porque)}` : ''}
    </div>`).join('');
  const abiertas = v.abiertas.map((a) => `<div class="pe-preg"><p><b>${a.n}.</b> ${esc(citar(a.texto, fragmentos))} <span class="pe-dos">(${a.puntos} puntos; respondé en la hoja)</span></p></div>`).join('');
  return `<section class="pe-cuadernillo" data-version="${v.version}">
    ${encabezado(banco, `Versión <b>${v.version}</b> · ${banco.duracionMin} minutos: ${esc(banco.tiempos)}`)}
    <p class="pe-instr"><b>No escribas en este cuadernillo:</b> respondé en la hoja de respuestas. Leé el texto con atención; podés volver a él todas las veces que quieras. Marcá una sola opción en cada pregunta. En las preguntas de dos partes (a y b), el punto vale si acertás las dos. Las preguntas ${v.abiertas.map((a) => a.n).join(' y ')} se responden con tus palabras.</p>
    <h2>Parte 1. Texto (fragmentos del material de estudio)</h2>
    <div class="pe-cols pe-texto">${texto}</div>
    ${glosario ? `<p class="pe-glosario"><b>Glosario.</b> ${glosario}</p>` : ''}
    <h2 class="pe-parte2">Parte 2. Preguntas · Versión ${v.version}</h2>
    <div class="pe-cols">${preguntas}${abiertas}</div>
  </section>`;
}

function hojaRespuestas(banco, v) {
  const filas = v.items.flatMap((it) => (it.porque ? [`${it.n}a`, `${it.n}b`] : [`${it.n}`]));
  const porColumna = Math.ceil(filas.length / 3);
  const columnas = [0, 1, 2].map((c) => filas.slice(c * porColumna, (c + 1) * porColumna));
  const total = puntajeTotal(banco);
  const abiertas = v.abiertas.map((a) => `<div class="pe-abierta"><b>${a.n}.</b> <span class="pe-dos">(${a.puntos} puntos)</span>${'<div class="pe-linea"></div>'.repeat(a.lineas || 4)}</div>`).join('');
  const una = `<div class="pe-hr">
    <div class="pe-hr-cab"><b>Hoja de respuestas</b> · ${esc(banco.titulo)} · <b>Versión ${v.version}</b></div>
    <div class="pe-hr-datos"><span>Nombre y apellido: <i class="pe-blanco pe-largo"></i></span><span>Curso: <i class="pe-blanco"></i></span><span>Fecha: <i class="pe-blanco"></i></span></div>
    <p class="pe-hr-instr">Rodeá la letra elegida (una sola por pregunta). Si te equivocás, tachala y rodeá otra.</p>
    <div class="pe-grilla">${columnas.map((col) => `<div>${col.map((f) => `<div class="pe-fila"><b>${f}</b>${LETRAS.map((l) => `<span class="pe-circ">${l}</span>`).join('')}</div>`).join('')}</div>`).join('')}</div>
    ${abiertas}
    <div class="pe-puntaje">Opción múltiple: ____ / ${banco.preguntas.length} · Preguntas ${v.abiertas.map((a) => a.n).join(' y ')}: ____ / ${total - banco.preguntas.length} · Total: ____ / ${total} · <b>Nota: ____</b></div>
  </div>`;
  return `<section class="pe-respuestas" data-version="${v.version}">${una}<div class="pe-corte"><span>cortar por aquí</span></div>${una}</section>`;
}

function vistaClave(banco, fragmentos, vA, vB) {
  const total = puntajeTotal(banco);
  const letra = (it) => (it.porque ? `a ${it.correcta} · b ${it.porque.correcta}` : it.correcta);
  const enB = (id) => vB.items.find((x) => x.id === id);
  const filas = vA.items.map((it) => `<tr><td>${it.n}</td><td><b>${letra(it)}</b></td><td>${enB(it.id).n}</td><td><b>${letra(enB(it.id))}</b></td><td>${esc(it.evalua || '')}</td></tr>`).join('');
  const rapida = (v) => v.items.map((it) => `${it.n}${it.porque ? `a-${it.correcta} ${it.n}b-${it.porque.correcta}` : `-${it.correcta}`}`).join(' · ');
  const criterios = vA.abiertas.map((a) => `<p><b>${a.n}.</b> ${esc(citar(a.texto, fragmentos))}</p><ul>${a.criterios.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`).join('');
  const escala = Array.from({ length: total + 1 }, (_, p) => p);
  return `<section class="pe-clave">
    ${encabezado(banco, '<b>Clave de corrección (solo docente)</b>')}
    <p class="pe-instr">Opción múltiple: 1 punto cada una (${banco.preguntas.length}); en las de dos partes, el punto vale solo si acierta a y b. Preguntas abiertas: ${banco.abiertas.map((a) => `${a.puntos}`).join(' + ')} puntos. Total: <b>${total} puntos</b>. Escala del 60%: <b>${Math.ceil(total * 0.6)} puntos = 6</b>.</p>
    <p class="pe-rapida"><b>Versión A:</b> ${rapida(vA)}</p>
    <p class="pe-rapida"><b>Versión B:</b> ${rapida(vB)}</p>
    <table class="pe-tabla"><thead><tr><th>Nº A</th><th>A</th><th>Nº B</th><th>B</th><th>Qué evalúa (si la erró, repasar esto)</th></tr></thead><tbody>${filas}</tbody></table>
    <h3>Preguntas abiertas: criterios</h3>${criterios}
    <h3>Puntaje y nota</h3>
    <table class="pe-escala"><tr><th>Puntos</th>${escala.map((p) => `<td>${p}</td>`).join('')}</tr><tr><th>Nota</th>${escala.map((p) => `<td>${nota(p, total)}</td>`).join('')}</tr></table>
  </section>`;
}

// ---------- Página ----------
const VISTAS = { 'cuadernillo-A': 'Cuadernillo A', 'cuadernillo-B': 'Cuadernillo B', 'respuestas-A': 'Hojas de respuestas A', 'respuestas-B': 'Hojas de respuestas B', clave: 'Clave' };
const cache = new Map();

async function cargarTema(tema) {
  if (cache.has(tema)) return cache.get(tema);
  const [rb, rc] = await Promise.all([fetch(`themes/${tema}/prueba_escrita.json`), fetch(`themes/${tema}/content.html`)]);
  if (!rb.ok) throw new Error(`Este tema todavía no tiene prueba escrita (themes/${tema}/prueba_escrita.json)`);
  if (!rc.ok) throw new Error(`No se encontró el material del tema (themes/${tema}/content.html)`);
  const banco = await rb.json();
  const fragmentos = extraerFragmentos(await rc.text(), banco.fragmentos);
  const datos = { banco, fragmentos, A: armarVersion(banco, 'A'), B: armarVersion(banco, 'B') };
  cache.set(tema, datos);
  return datos;
}

async function mostrar() {
  const tema = $('#peTema').value;
  const vista = document.querySelector('.pe-vista.activa')?.dataset.vista || 'cuadernillo-A';
  const params = new URLSearchParams({ tema, vista });
  history.replaceState(null, '', `?${params}`);
  const cont = $('#peHoja');
  cont.innerHTML = '<p class="pe-aviso">Cargando…</p>';
  try {
    const d = await cargarTema(tema);
    const [tipo, ver] = vista.split('-');
    cont.innerHTML = tipo === 'cuadernillo' ? vistaCuadernillo(d.banco, d.fragmentos, d[ver])
      : tipo === 'respuestas' ? hojaRespuestas(d.banco, d[ver])
      : vistaClave(d.banco, d.fragmentos, d.A, d.B);
    document.title = `${VISTAS[vista]} · ${d.banco.titulo}`;
    window.__pruebaEscrita = d;   // para las pruebas automáticas
  } catch (e) {
    console.error(e);
    cont.innerHTML = `<p class="pe-aviso">${esc(e.message)}</p>`;
  }
}

function iniciar() {
  const temas = (typeof PRUEBAS_ESCRITAS !== 'undefined') ? PRUEBAS_ESCRITAS : {};
  const params = new URLSearchParams(location.search);
  const sel = $('#peTema');
  sel.innerHTML = Object.entries(temas).map(([id, nombre]) => `<option value="${esc(id)}">${esc(nombre)}</option>`).join('');
  if (params.get('tema') && temas[params.get('tema')]) sel.value = params.get('tema');
  $('#peVistas').innerHTML = Object.entries(VISTAS).map(([id, nombre]) => `<button type="button" class="pe-btn pe-vista" data-vista="${id}">${nombre}</button>`).join('');
  const inicial = VISTAS[params.get('vista')] ? params.get('vista') : 'cuadernillo-A';
  document.querySelector(`.pe-vista[data-vista="${inicial}"]`).classList.add('activa');
  $('#peVistas').addEventListener('click', (e) => {
    const b = e.target.closest('.pe-vista');
    if (!b) return;
    document.querySelectorAll('.pe-vista').forEach((x) => x.classList.toggle('activa', x === b));
    mostrar();
  });
  sel.addEventListener('change', mostrar);
  $('#peImprimir').addEventListener('click', () => window.print());
  mostrar();
}

onAuthStateChanged(auth, async (user) => {
  if (user && await isCurrentUserAdmin()) {
    $('#peBloqueo').style.display = 'none';
    $('#peApp').style.display = 'block';
    if (!$('#peTema').options.length) iniciar();
  } else {
    $('#peApp').style.display = 'none';
    $('#peBloqueo').style.display = 'block';
  }
});
