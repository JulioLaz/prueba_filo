/*
 * tools/pruebas/ver_sorpresa.mjs — etapa 3 de facilidad de uso: pregunta sorpresa del día y racha
 * semanal en el inicio, con Firebase simulado y progreso de prueba.
 *
 * Comprueba:
 *  - franja «Pregunta sorpresa del día» después del álbum y antes de los filtros, con un tema
 *    empezado, la racha y botón violeta; sin sesión o sin temas empezados no aparece;
 *  - todos los cuestionarios de los temas de unidad cargan aislados (preguntas válidas);
 *  - acertar: opción en verde, explicación, «sumaste a tu racha», confeti; la franja pasa a
 *    «¡Hoy acertaste!» y al recargar sigue la misma pregunta ya respondida (no se puede cambiar);
 *  - errar: opción en rojo, la correcta, «vuelve en unos días»; queda pendiente y a los 2 días
 *    vuelve como repaso;
 *  - no repite preguntas vistas (elige la única que falta ver);
 *  - intriga: al responder anuncia la pregunta de mañana (sin opciones) y al otro día sale esa;
 *  - dominio: la acertada queda «en camino», vuelve a la semana como confirmación y, acertada,
 *    queda dominada («Ideas que ya dominás: N»); no se vuelve a anunciar;
 *  - figurita dorada: avance «1 de 3» y, al tercer día acertado, «¡Ganaste la figurita dorada!»;
 *  - Firebase: al responder sube la copia a users/{uid}.sorpresa (solo ese campo); en otro
 *    dispositivo trae la copia más nueva (respuesta de hoy, intriga, dominadas, racha, dorada);
 *    una copia local más nueva no se pisa y se sube;
 *  - racha: semanas anteriores con actividad y nada esta semana → «en juego» con aviso; al
 *    responder, la semana suma; vacaciones de verano no la cortan;
 *  - compu y celular sin desborde; sin errores JS.
 *
 * Uso:  node tools/pruebas/ver_sorpresa.mjs
 * Versión: v1.2.0 (2026-12-17) — copia en Firebase (cualquier dispositivo)
 * v1.1.0 (2026-12-17) — intriga, ideas dominadas y figurita dorada
 * v1.0.0 (2026-12-16)
 */
import fs from 'fs';
import path from 'path';
import { abrirNavegador, servirRepo, controles, BASE, SALIDA, REPO, STUB_FIREBASE, STUB_FIRESTORE, STUB_FUNCTIONS, STUB_AUTH } from './comun.mjs';

const VIOLETA = 'rgb(128, 90, 213)';
const GET_DOCS = `export async function getDocs(q){
     const lista = (window.__progreso || []).filter((d) => (q?.f || []).every((w) => d[w.c] === w.v));
     const docs = lista.map((d) => ({ id: d.uid + '_' + d.moduleId + '_' + d.lessonId, data: () => d }));
     return { docs, size: docs.length, empty: !docs.length, forEach: (fn) => docs.forEach(fn) };
   }`;
const VACIO = 'export async function getDocs(){ return { docs: [], forEach(){} }; }';
// Perfil en Firestore (simulado): getDoc lee window.__docs y updateDoc anota en window.__updates
const DOC_VIEJO = 'export function doc(){ return {}; } export async function getDoc(){ return { exists:()=>false, data:()=>({}) }; }';
const DOC_NUEVO = `export function doc(d,...p){ return { path: p.join('/') }; }
export async function getDoc(r){ const v = window.__docs?.[r?.path]; return { exists:()=>!!v, data:()=>v ? JSON.parse(JSON.stringify(v)) : ({}) }; }
export async function updateDoc(r, datos){ (window.__updates ||= []).push({ path: r?.path, datos: JSON.parse(JSON.stringify(datos)) }); }`;
if (!STUB_FIREBASE.includes(DOC_VIEJO)) throw new Error('El simulado de comun.mjs cambió: revisar DOC_VIEJO');
const FIREBASE = STUB_FIREBASE.replace(VACIO, GET_DOCS).replace(DOC_VIEJO, DOC_NUEVO);
const SIN_SESION = FIREBASE.replace("export const auth={currentUser:{uid:'alu1'}};", 'export const auth={currentUser:null};');
const FIRESTORE = STUB_FIRESTORE.replace(VACIO, GET_DOCS);
const gstatic = (url) => (url.includes('firestore') ? FIRESTORE : url.includes('functions') ? STUB_FUNCTIONS
  : url.includes('firebase-app') ? 'export function initializeApp(){ return {}; } export function getApp(){ return {}; }' : STUB_AUTH);
const propios = (errores) => errores.filter((e) => !/does not provide an export named/.test(e));

const DIA = 86400000;
const doc = (moduleId, lessonId, score, dias) => ({ uid: 'alu1', moduleId, lessonId, score, bestScore: score,
  timeSpentSeconds: 120, updatedAt: new Date(Date.now() - dias * DIA).toISOString() });
const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const haceDias = (n) => fmt(new Date(Date.now() - n * DIA));
const lunesDe = (ms) => { const d = new Date(ms); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return fmt(d); };

// Preguntas de un cuestionario, cargado igual que en la app (aislado)
function preguntas(tema) {
  const ventana = {};
  const callado = { log() {}, info() {}, warn() {}, error() {}, group() {}, groupEnd() {}, table() {} };
  new Function('window', 'console', fs.readFileSync(path.join(REPO, `themes/${tema}/quiz.js`), 'utf8'))(ventana, callado);
  return Object.values(ventana).find((v) => v && Array.isArray(v.questions))?.questions || [];
}

// Un solo tema empezado (para saber de dónde sale la pregunta)
const SOLO_ETICA = [doc('etica_aristoteles', 'material', 100, 0.01), doc('etica_aristoteles', 'caza', 40, 0.01)];
const DOS_TEMAS = [...SOLO_ETICA, doc('sartre', 'quiz', 80, 30)];

async function abrir(b, url, { progreso = [], viewport = { width: 1280, height: 900 }, sinSesion = false, local = null, docs = null } = {}) {
  const ctx = await b.newContext({ viewport });
  const page = await ctx.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  await page.addInitScript(([p, l, d]) => {
    window.__progreso = p;
    if (d) window.__docs = d;   // documentos de Firestore (simulado): la copia de la sorpresa en users/alu1
    try { if (l && !localStorage.getItem('__sembrado')) { Object.entries(l).forEach(([k, v]) => localStorage.setItem(k, JSON.stringify(v))); localStorage.setItem('__sembrado', '1'); } } catch {}
  }, [progreso, local, docs]);
  await servirRepo(page, { firebaseJs: sinSesion ? SIN_SESION : FIREBASE, gstatic });
  await page.goto(`${BASE}/${url}`);
  await page.waitForTimeout(3000);
  return { page, errores, ctx };
}
const franja = (page) => page.$eval('#sorpresa-dia', (e) => ({ texto: e.textContent.replace(/\s+/g, ' ').trim(),
  boton: e.querySelector('.sorpresa-btn').textContent, fondo: getComputedStyle(e.querySelector('.sorpresa-btn')).backgroundColor,
  racha: e.querySelector('.racha-num').textContent, antes: e.previousElementSibling?.id, despues: e.nextElementSibling?.className })).catch(() => null);
const diaGuardado = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('filosofia.sorpresa.alu1') || 'null'));

async function main_ver_sorpresa() {
  const { check, fin } = controles();

  // Cuestionarios de los temas de unidad
  const main = fs.readFileSync(path.join(REPO, 'js/main.js'), 'utf8');
  const ids = [...main.matchAll(/^\s*id: '([a-z_]+)',[^\n]*\n(?:[^\n]*\n){0,12}?\s*difficulty: 'UNIDAD_/gm)].map((m) => m[1]);
  const malos = ids.filter((t) => { const q = preguntas(t); return q.length < 10 || q.some((x) => !x.id || x.answers.filter((a) => a.correct).length !== 1); });
  check('los cuestionarios de las unidades cargan aislados', ids.length >= 20 && malos.length === 0, `${ids.length} temas${malos.length ? ', fallan: ' + malos.join(', ') : ''}`);

  const b = await abrirNavegador();
  const ETICA = preguntas('etica_aristoteles');

  // ---------- Franja y acierto ----------
  for (const [nombre, viewport] of [['compu', { width: 1280, height: 900 }], ['celu', { width: 390, height: 844 }]]) {
    const { page, errores, ctx } = await abrir(b, 'index.html', { progreso: DOS_TEMAS, viewport });
    const f = await franja(page);
    check(`${nombre}: franja de la pregunta sorpresa con tema empezado y racha`, f && /Pregunta sorpresa del día/.test(f.texto)
      && /(Aristóteles: Lo Bueno es la Felicidad|Jean-Paul Sartre)/.test(f.texto) && f.boton === 'Responder' && f.fondo === VIOLETA
      && f.antes === 'album-resumen' && /search-container/.test(f.despues) && f.racha === '1' && /Racha: 1 semana\./.test(f.texto), JSON.stringify(f));
    await page.screenshot({ path: path.join(SALIDA, `sorpresa_inicio_${nombre}.png`) });

    await page.click('#sorpresa-dia .sorpresa-btn');
    await page.waitForTimeout(500);
    const dia = await diaGuardado(page);
    const q = preguntas(dia.tema).find((x) => x.id === dia.id);
    const correcta = q.answers.findIndex((a) => a.correct);
    await page.mouse.move(0, 0);   // que ningún botón quede con el color de hover
    const modal = await page.$eval('#sorpresa-modal', (m) => ({ pregunta: m.querySelector('h2').textContent, opciones: m.querySelectorAll('.sorpresa-opcion').length,
      botones: [...m.querySelectorAll('.sorpresa-ir, .sorpresa-cerrar')].map((x) => getComputedStyle(x).backgroundColor) }));
    check(`${nombre}: ventana con la pregunta y sus opciones`, modal.pregunta === q.question && modal.opciones === q.answers.length && modal.botones.every((c) => c === VIOLETA), JSON.stringify(modal));
    await page.click(`#sorpresa-modal .sorpresa-opcion[data-i="${correcta}"]`);
    await page.waitForTimeout(300);
    const res = await page.$eval('#sorpresa-modal', (m) => ({ texto: m.querySelector('.sorpresa-resultado').textContent.replace(/\s+/g, ' '),
      verde: m.querySelector('.sorpresa-opcion.es-correcta.elegida') !== null, bloqueadas: [...m.querySelectorAll('.sorpresa-opcion')].every((x) => x.disabled) }));
    const confeti = await page.$$eval('.festejo-confeti i', (n) => n.length);
    check(`${nombre}: acertar → verde, explicación, racha y confeti`, res.verde && res.bloqueadas && res.texto.includes(q.answers[correcta].explanation.replace(/^¡?(correcto|exacto|muy bien)[!.]?\s*/i, '').slice(0, 30)) && !/Correcto\./.test(res.texto)
      && /sumaste a tu racha: 1 semana/.test(res.texto) && confeti > 0, `${res.texto.slice(0, 160)} | confeti ${confeti}`);
    const histA = await page.evaluate(() => JSON.parse(localStorage.getItem('filosofia.sorpresa.historial.alu1')));
    const qProx = histA.proxima && preguntas(histA.proxima.tema).find((x) => x.id === histA.proxima.id);
    check(`${nombre}: intriga → anuncia la pregunta de mañana (sin opciones)`, qProx && res.texto.includes('Mañana te espera') && res.texto.includes(qProx.question.slice(0, 40))
      && !(histA.proxima.tema === dia.tema && histA.proxima.id === dia.id), JSON.stringify(histA.proxima));
    check(`${nombre}: acertada queda «en camino» (vuelve en una semana)`, /vuelve en una semana/.test(res.texto) && histA.aConfirmar.some((p) => p.id === dia.id)
      && histA.aciertos.some((a) => a.tema === dia.tema), res.texto.slice(-200));
    check(`${nombre}: avance de la figurita dorada`, /Figurita dorada de .+: 1 de 3/.test(res.texto), res.texto.slice(-260));
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
    check(`${nombre}: sin desborde`, ancho <= viewport.width, String(ancho));
    await page.screenshot({ path: path.join(SALIDA, `sorpresa_pregunta_${nombre}.png`) });
    await page.click('#sorpresa-modal .sorpresa-cerrar');
    await page.waitForTimeout(400);
    const f2 = await franja(page);
    check(`${nombre}: la franja dice que hoy acertó, anuncia mañana y muestra las ideas en camino`, f2 && /¡Hoy acertaste!/.test(f2.texto) && /Mañana: «/.test(f2.texto)
      && /Ideas que ya dominás: 0 · 1 en camino/.test(f2.texto) && f2.boton === 'Ver respuesta', JSON.stringify(f2));
    if (nombre === 'compu') {
      await page.reload();
      await page.waitForTimeout(3000);
      await page.click('#sorpresa-dia .sorpresa-btn');
      await page.waitForTimeout(500);
      const igual = await page.$eval('#sorpresa-modal', (m) => ({ pregunta: m.querySelector('h2').textContent,
        bloqueadas: [...m.querySelectorAll('.sorpresa-opcion')].every((x) => x.disabled), ok: !!m.querySelector('.sorpresa-opcion.es-correcta.elegida') }));
      check('al recargar: la misma pregunta, ya respondida', igual.pregunta === q.question && igual.bloqueadas && igual.ok, JSON.stringify(igual));
    }
    check(`${nombre}: sin errores JS`, propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }

  // ---------- Error y repaso a los 2 días ----------
  {
    const { page, errores, ctx } = await abrir(b, 'index.html', { progreso: SOLO_ETICA });
    await page.click('#sorpresa-dia .sorpresa-btn');
    await page.waitForTimeout(500);
    const dia = await diaGuardado(page);
    const q = ETICA.find((x) => x.id === dia.id);
    const errada = q.answers.findIndex((a) => !a.correct);
    await page.click(`#sorpresa-modal .sorpresa-opcion[data-i="${errada}"]`);
    await page.waitForTimeout(300);
    const res = await page.$eval('#sorpresa-modal .sorpresa-resultado', (r) => r.textContent.replace(/\s+/g, ' '));
    const rojo = !!(await page.$('#sorpresa-modal .sorpresa-opcion.es-errada.elegida')) && !!(await page.$('#sorpresa-modal .sorpresa-opcion.es-correcta'));
    const hist = await page.evaluate(() => JSON.parse(localStorage.getItem('filosofia.sorpresa.historial.alu1')));
    check('errar → rojo, la correcta y queda pendiente', rojo && /La correcta/.test(res) && /volver a ver en unos días/.test(res)
      && hist.pendientes.some((p) => p.id === dia.id), res.slice(0, 120));
    check('errar: sin confeti', !(await page.$('.festejo-confeti')));
    // Dos días después
    await page.evaluate(([dosDias]) => {
      const h = JSON.parse(localStorage.getItem('filosofia.sorpresa.historial.alu1'));
      h.pendientes.forEach((p) => { p.fecha = dosDias; });
      delete h.proxima;   // sin pregunta anunciada (la anunciada tiene prioridad)
      localStorage.setItem('filosofia.sorpresa.historial.alu1', JSON.stringify(h));
      const d = JSON.parse(localStorage.getItem('filosofia.sorpresa.alu1'));
      d.fecha = dosDias;
      localStorage.setItem('filosofia.sorpresa.alu1', JSON.stringify(d));
    }, [haceDias(2)]);
    await page.reload();
    await page.waitForTimeout(3000);
    const nuevo = await diaGuardado(page);
    const f = await franja(page);
    check('a los 2 días vuelve la errada como repaso', nuevo.id === dia.id && nuevo.repaso && !nuevo.respondida && /Repaso de una que se te complicó/.test(f.texto), JSON.stringify(nuevo));
    check('repaso: sin errores JS', propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }

  // ---------- Intriga: al otro día sale la pregunta anunciada ----------
  {
    const { page, errores, ctx } = await abrir(b, 'index.html', { progreso: DOS_TEMAS });
    await page.click('#sorpresa-dia .sorpresa-btn');
    await page.waitForTimeout(500);
    await page.click('#sorpresa-modal .sorpresa-opcion');
    await page.waitForTimeout(400);
    const prox = (await page.evaluate(() => JSON.parse(localStorage.getItem('filosofia.sorpresa.historial.alu1')))).proxima;
    await page.evaluate(([ayer]) => {
      const d = JSON.parse(localStorage.getItem('filosofia.sorpresa.alu1'));
      d.fecha = ayer;
      localStorage.setItem('filosofia.sorpresa.alu1', JSON.stringify(d));
    }, [haceDias(1)]);
    await page.reload();
    await page.waitForTimeout(3000);
    const nuevo = await diaGuardado(page);
    check('intriga: al otro día sale la pregunta anunciada', prox && nuevo.tema === prox.tema && nuevo.id === prox.id && !nuevo.respondida, JSON.stringify([prox, nuevo]));
    check('intriga: sin errores JS', propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }

  // ---------- Confirmación a la semana → idea dominada ----------
  {
    const q = ETICA[3];
    const local = { 'filosofia.sorpresa.historial.alu1': { vistas: [], pendientes: [], aConfirmar: [{ tema: 'etica_aristoteles', id: q.id, fecha: haceDias(7) }], dominadas: [], aciertos: [{ tema: 'etica_aristoteles', fecha: haceDias(7) }] } };
    const { page, errores, ctx } = await abrir(b, 'index.html', { progreso: SOLO_ETICA, local });
    const dia = await diaGuardado(page);
    const f = await franja(page);
    check('a la semana vuelve la acertada para confirmarla', dia?.id === q.id && dia.tipo === 'confirmar' && /Confirmá una idea que acertaste hace una semana/.test(f?.texto || ''), JSON.stringify([dia, f?.texto]));
    await page.click('#sorpresa-dia .sorpresa-btn');
    await page.waitForTimeout(500);
    const cab = await page.$eval('#sorpresa-modal .sorpresa-tema', (e) => e.textContent);
    await page.click(`#sorpresa-modal .sorpresa-opcion[data-i="${q.answers.findIndex((a) => a.correct)}"]`);
    await page.waitForTimeout(400);
    const res = await page.$eval('#sorpresa-modal .sorpresa-resultado', (r) => r.textContent.replace(/\s+/g, ' '));
    const hist = await page.evaluate(() => JSON.parse(localStorage.getItem('filosofia.sorpresa.historial.alu1')));
    check('confirmación acertada → idea dominada', /confirmación/.test(cab) && /¡Idea dominada! Ya dominás 1 idea\./.test(res)
      && hist.dominadas.includes(`etica_aristoteles/${q.id}`) && !hist.aConfirmar.length, res.slice(0, 200));
    await page.click('#sorpresa-modal .sorpresa-cerrar');
    await page.waitForTimeout(400);
    const f2 = await franja(page);
    check('la franja muestra las ideas dominadas', /Ideas que ya dominás: 1/.test(f2?.texto || ''), f2?.texto);
    const nuevaDespues = hist.proxima && !(hist.proxima.tema === 'etica_aristoteles' && hist.proxima.id === q.id);
    check('una idea dominada no se anuncia para mañana', !!nuevaDespues, JSON.stringify(hist.proxima));
    check('dominio: sin errores JS', propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }

  // ---------- Figurita dorada: tercer día acertado ----------
  {
    const local = { 'filosofia.sorpresa.historial.alu1': { vistas: [], pendientes: [], aciertos: [{ tema: 'etica_aristoteles', fecha: haceDias(9) }, { tema: 'etica_aristoteles', fecha: haceDias(4) }] } };
    const { page, errores, ctx } = await abrir(b, 'index.html', { progreso: SOLO_ETICA, local });
    const dia = await diaGuardado(page);
    const q = ETICA.find((x) => x.id === dia.id);
    await page.click('#sorpresa-dia .sorpresa-btn');
    await page.waitForTimeout(500);
    await page.click(`#sorpresa-modal .sorpresa-opcion[data-i="${q.answers.findIndex((a) => a.correct)}"]`);
    await page.waitForTimeout(400);
    const res = await page.$eval('#sorpresa-modal .sorpresa-resultado', (r) => r.textContent.replace(/\s+/g, ' '));
    const confeti = await page.$$eval('.festejo-confeti i', (n) => n.length);
    check('tercer día acertado → figurita dorada (tema sin aprobar: aviso)', /¡Ganaste la figurita dorada de Aristóteles!/.test(res) && /Cuando apruebes el tema/.test(res) && confeti > 0,
      `${res.slice(-220)} | confeti ${confeti}`);
    await page.screenshot({ path: path.join(SALIDA, 'sorpresa_dorada.png') });
    await page.click('#sorpresa-modal .sorpresa-cerrar');
    await page.waitForTimeout(300);
    await page.click('#album-resumen .album-btn');
    await page.waitForTimeout(600);
    const fig = await page.$eval('#album-modal .figurita[data-tema="etica_aristoteles"]', (e) => e.textContent.replace(/\s+/g, ' '));
    check('el álbum avisa que la dorada está lista al aprobar', /Dorada lista: aprobá el tema/.test(fig), fig);
    check('dorada: sin errores JS', propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }

  // ---------- Firebase: copia en users/{uid}.sorpresa (cualquier dispositivo) ----------
  {
    // Al responder, se sube la copia
    const { page, errores, ctx } = await abrir(b, 'index.html', { progreso: SOLO_ETICA });
    await page.click('#sorpresa-dia .sorpresa-btn');
    await page.waitForTimeout(500);
    const dia = await diaGuardado(page);
    const q = ETICA.find((x) => x.id === dia.id);
    await page.click(`#sorpresa-modal .sorpresa-opcion[data-i="${q.answers.findIndex((a) => a.correct)}"]`);
    await page.waitForTimeout(900);
    const sub = await page.evaluate(() => (window.__updates || []).filter((u) => u.path === 'users/alu1' && u.datos.sorpresa).at(-1)?.datos.sorpresa);
    check('Firebase: al responder sube la copia a users/{uid}.sorpresa', sub && sub.dia?.respondida && sub.dia.id === dia.id && sub.hist?.aConfirmar?.some((p) => p.id === dia.id)
      && sub.hist.proxima && sub.racha?.length >= 1 && sub.actualizado > 0, JSON.stringify(sub)?.slice(0, 200));
    const solo = await page.evaluate(() => Object.keys((window.__updates || []).at(-1)?.datos || {}));
    check('Firebase: solo escribe el campo «sorpresa» del perfil', solo.length === 1 && solo[0] === 'sorpresa', JSON.stringify(solo));
    check('Firebase (subir): sin errores JS', propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }
  {
    // Otro dispositivo (sin nada guardado): trae la copia más nueva de Firebase
    const q = ETICA[2];
    const remoto = { sorpresa: { actualizado: Date.now() - 60000, racha: [lunesDe(Date.now()), lunesDe(Date.now() - 7 * DIA)],
      dia: { fecha: haceDias(0), tema: 'etica_aristoteles', id: q.id, tipo: 'nueva', repaso: false, orden: q.answers.map((_, i) => i), respondida: true,
        elegida: q.answers.findIndex((a) => a.correct), correcta: true },
      hist: { vistas: [{ tema: 'etica_aristoteles', id: q.id }], pendientes: [], aConfirmar: [], dominadas: ['etica_aristoteles/' + ETICA[0].id, 'etica_aristoteles/' + ETICA[1].id],
        aciertos: [{ tema: 'etica_aristoteles', fecha: haceDias(10) }, { tema: 'etica_aristoteles', fecha: haceDias(5) }, { tema: 'etica_aristoteles', fecha: haceDias(0) }],
        proxima: { tema: 'etica_aristoteles', id: ETICA[4].id, tipo: 'nueva', fecha: haceDias(-1) } } } };
    const { page, errores, ctx } = await abrir(b, 'index.html', { progreso: SOLO_ETICA, docs: { 'users/alu1': remoto } });
    const f = await franja(page);
    check('otro dispositivo: trae de Firebase la respuesta de hoy, la intriga, las ideas dominadas y la racha',
      f && /¡Hoy acertaste!/.test(f.texto) && f.texto.includes(ETICA[4].question.slice(0, 30)) && /Ideas que ya dominás: 2/.test(f.texto) && f.racha === '2', JSON.stringify(f));
    await page.click('#album-resumen .album-btn');
    await page.waitForTimeout(600);
    const fig = await page.$eval('#album-modal .figurita[data-tema="etica_aristoteles"]', (e) => e.textContent.replace(/\s+/g, ' '));
    check('otro dispositivo: el álbum ve la dorada ganada en el otro', /Dorada lista: aprobá el tema/.test(fig), fig);
    check('Firebase (bajar): sin errores JS', propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }
  {
    // La copia local es más nueva que la de Firebase: no se pisa y se sube
    const q = ETICA[6];
    const local = { 'filosofia.sorpresa.historial.alu1': { vistas: [], pendientes: [], aConfirmar: [], dominadas: ['etica_aristoteles/' + q.id], aciertos: [] },
      'filosofia.sorpresa.actualizado.alu1': Date.now() - 1000 };
    const remoto = { sorpresa: { actualizado: Date.now() - 86400000, racha: [], dia: null, hist: { vistas: [], pendientes: [], dominadas: [] } } };
    const { page, ctx } = await abrir(b, 'index.html', { progreso: SOLO_ETICA, local, docs: { 'users/alu1': remoto } });
    const f = await franja(page);
    const sub = await page.evaluate(() => (window.__updates || []).filter((u) => u.datos.sorpresa).at(-1)?.datos.sorpresa);
    check('la copia local más nueva no se pisa y se sube a Firebase', /Ideas que ya dominás: 1/.test(f?.texto || '') && sub?.hist?.dominadas?.length === 1, JSON.stringify([f?.texto, sub?.hist?.dominadas]));
    await ctx.close();
  }

  // ---------- No repite preguntas vistas ----------
  {
    const unaLibre = ETICA[5];
    const vistas = ETICA.filter((x) => x.id !== unaLibre.id).map((x) => ({ tema: 'etica_aristoteles', id: x.id }));
    const { page, ctx } = await abrir(b, 'index.html', { progreso: SOLO_ETICA, local: { 'filosofia.sorpresa.historial.alu1': { vistas, pendientes: [] } } });
    const dia = await diaGuardado(page);
    check('elige la única pregunta que falta ver', dia?.id === unaLibre.id, JSON.stringify(dia));
    await ctx.close();
  }

  // ---------- Racha en juego y vacaciones ----------
  {
    const hoy = Date.now();
    const semanas = [3, 2, 1].map((n) => lunesDe(hoy - n * 7 * DIA));
    const viejo = [doc('etica_aristoteles', 'material', 100, 9 + ((new Date().getDay() + 6) % 7))];   // la semana pasada o antes
    const { page, errores, ctx } = await abrir(b, 'index.html', { progreso: viejo, local: { 'filosofia.racha.alu1': semanas } });
    const f = await franja(page);
    check('racha en juego: semanas anteriores y aviso de esta semana', f && f.racha === '3' && /Esta semana todavía no sumaste/.test(f.texto), JSON.stringify(f));
    await page.click('#sorpresa-dia .sorpresa-btn');
    await page.waitForTimeout(500);
    await page.click('#sorpresa-modal .sorpresa-opcion');
    await page.waitForTimeout(300);
    await page.click('#sorpresa-modal .sorpresa-cerrar');
    await page.waitForTimeout(400);
    const f2 = await franja(page);
    check('al responder, la semana suma a la racha', f2 && f2.racha === '4' && !/todavía no sumaste/.test(f2.texto), JSON.stringify(f2));
    await page.screenshot({ path: path.join(SALIDA, 'sorpresa_racha.png') });
    const vac = await page.evaluate(async () => {
      const m = await import('/prueba_filo/js/sorpresa.js');
      return [m.calcularRacha(['2026-12-07', '2026-12-14', '2027-03-01'], '2027-03-03'),
        m.calcularRacha(['2026-11-23', '2026-12-07'], '2026-12-16')];
    });
    check('vacaciones de verano no cortan la racha; una semana sin nada en clases sí', vac[0].actual === 3 && vac[1].actual === 1, JSON.stringify(vac));
    check('racha: sin errores JS', propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }

  // ---------- Sin sesión / sin temas empezados ----------
  {
    const { page, ctx } = await abrir(b, 'index.html', { sinSesion: true });
    check('sin sesión: sin pregunta sorpresa', !(await page.$('#sorpresa-dia')));
    await ctx.close();
    const { page: p2, errores, ctx: c2 } = await abrir(b, 'index.html', { progreso: [] });
    check('sin temas empezados: sin pregunta sorpresa', !(await p2.$('#sorpresa-dia')));
    check('sin temas: sin errores JS', propios(errores).length === 0, propios(errores).join(' | '));
    await c2.close();
  }

  await b.close();
  process.exitCode = fin();
}

main_ver_sorpresa();
