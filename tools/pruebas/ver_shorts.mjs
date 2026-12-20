/*
 * tools/pruebas/ver_shorts.mjs — Short filosófico (ficha mínima) en el navegador, con Firestore
 * simulado en memoria (window.__db: { 'coleccion/id': datos }).
 *
 * Comprueba:
 *  - página del alumno (short.html): misión e ideas según la unidad del examen.json (Unidad III:
 *    «El valor moral que transmite»; I: «La pregunta filosófica…»; II: «Qué dice sobre el ser
 *    humano»), pautas para el celular abiertas y sin campo de YouTube; errores claros con la ficha
 *    vacía; al enviar se guarda en shorts/<uid>_<tema> «Entregado» con alcance «curso» y solo los
 *    campos de la ficha; al corregir se conserva la fecha de creación;
 *  - «Para corregir»: muestra lo que pidió el profe y carga la ficha (celular);
 *  - «Hecho» (y llegó a la escuela): la ficha queda cerrada; un short de la versión vieja
 *    («aprobado», con valor) se ve como hecho;
 *  - página del docente (shorts_docente.html): resumen, filtro «Entregados», marcar como hecho,
 *    alcance (curso, escuela, redes), pedir cambios con motivo, filtro por tema; un alumno ve
 *    «solo para el docente»;
 *  - tarjeta del tema (tema.html): visible con el estado del short y «Abrir» lleva a short.html;
 *  - compu y celular sin desborde ni errores JS. Capturas en tools/pruebas/salida/short_*.png.
 *
 * Uso: node tools/pruebas/ver_shorts.mjs
 * Versión: v2.3.0 (2026-12-20) — el segundo selector aparece al elegir el primero
 * v2.2.0 (2026-12-20) — compañeros elegidos de la lista del curso (companerosCurso simulada)
 * v2.1.0 (2026-12-20) — compañeros del grupo (opcional) en la ficha y en la página del docente
 * v2.0.0 (2026-12-20) — ficha mínima: guía por unidad, hecho y alcance (sin YouTube ni galería)
 * v1.0.0 (2026-12-19)
 */
import path from 'path';
import { abrirNavegador, servirRepo, controles, BASE, SALIDA, STUB_AUTH } from './comun.mjs';

// Cloud Function companerosCurso simulada: window.__companeros (o falla con window.__companerosFalla)
const FUNCIONES = `export function getFunctions(){ return {}; }
export function httpsCallable(_f, nombre){ return async () => {
  if (window.__companerosFalla) throw new Error('función no publicada');
  return { data: nombre === 'companerosCurso' ? (window.__companeros || { curso: '', companeros: [] }) : {} };
}; }`;
const COMPANEROS = { curso: '5° A', companeros: [{ uid: 'otro1', nombre: 'Gómez, Leo' }, { uid: 'otro2', nombre: 'Ruiz, Sol' }] };

const T = 'etica_aristoteles';
// Firestore en memoria (lo comparten firebase.js y el SDK de gstatic simulados)
const MEMORIA = `
const mem = () => (window.__db ||= {});
const clave = (r) => r.col + '/' + r.id;
const instantanea = (id, d) => ({ id, exists: () => d != null, data: () => (d == null ? undefined : JSON.parse(JSON.stringify(d))) });
export const db = {};
export function doc(_db, col, id) { return { col, id }; }
export function collection(_db, n) { return { n, f: [] }; }
export function where(c, o, v) { return { c, o, v }; }
export function query(col, ...f) { return { n: col.n, f: [...col.f, ...f] }; }
export function serverTimestamp() { return new Date().toISOString(); }
export async function getDoc(r) { return instantanea(r.id, mem()[clave(r)]); }
export async function setDoc(r, d) { mem()[clave(r)] = JSON.parse(JSON.stringify(d)); (window.__escrituras ||= []).push(['set', clave(r)]); }
export async function updateDoc(r, d) { if (!mem()[clave(r)]) throw new Error('no existe'); Object.assign(mem()[clave(r)], JSON.parse(JSON.stringify(d))); (window.__escrituras ||= []).push(['update', clave(r), Object.keys(d).sort().join(',')]); }
export async function deleteDoc(r) { delete mem()[clave(r)]; (window.__escrituras ||= []).push(['delete', clave(r)]); }
export async function getDocs(q) {
  const docs = Object.entries(mem()).filter(([k]) => k.startsWith(q.n + '/'))
    .map(([k, d]) => ({ id: k.slice(q.n.length + 1), d })).filter(({ d }) => (q.f || []).every((w) => d[w.c] === w.v))
    .map(({ id, d }) => instantanea(id, d));
  return { docs, size: docs.length, empty: !docs.length, forEach: (fn) => docs.forEach(fn) };
}`;
const firebaseJs = (uid, admin = false) => `${MEMORIA}
export const app = {};
export const auth = { currentUser: ${uid ? `{ uid: '${uid}' }` : 'null'} };
export function onAuthStateChanged(a, cb) { setTimeout(() => cb(a.currentUser), 10); return () => {}; }
export async function isCurrentUserAdmin() { return ${admin}; }
export async function getCurrentUserData() { return (window.__db || {})['users/' + auth.currentUser?.uid] || null; }
export async function saveProgress() {}
export async function vincularDni() {}`;
const gstatic = (url) => (url.includes('firestore') ? MEMORIA + '\nexport function getFirestore(){ return {}; }'
  : url.includes('functions') ? FUNCIONES
    : url.includes('firebase-app') ? 'export function initializeApp(){ return {}; } export function getApp(){ return {}; }' : STUB_AUTH);

const ficha = (uid, tema, estado, extra = {}) => ({ uid, tema, unidad: 'UNIDAD_III', titulo: `Short de ${uid}`,
  idea: 'La virtud es un hábito que elige el término medio entre dos extremos; se aprende practicando.',
  foco: 'respeto', compartido: true, consentimiento: true, estado, alcance: 'curso', motivo: '',
  creado: '2026-12-10T12:00:00.000Z', actualizado: '2026-12-10T12:00:00.000Z', ...extra });
// Short de la versión anterior (YouTube): «aprobado», con valor y sin unidad ni alcance
const VIEJO = { uid: 'otro1', tema: 'sartre', videoId: 'AbCdEfGhIjK', url: 'https://youtube.com/shorts/AbCdEfGhIjK', titulo: 'Short viejo',
  autor: 'Leo', idea: 'Estamos condenados a ser libres: siempre elegimos, incluso cuando no elegimos.', valor: 'libertad',
  ejemplo: 'Elegir qué estudiar.', ia: 'La IA hizo la voz.', sinRostro: true, canal: false, estado: 'aprobado', motivo: '',
  creado: '2026-12-08T12:00:00.000Z', actualizado: '2026-12-08T12:00:00.000Z' };

const BASE_DB = () => ({
  'users/alu1': { role: 'student', nombres: 'Ana Lucía', apellidos: 'Pérez', curso: '5° A' },
  'users/otro1': { role: 'student', nombres: 'Leo', apellidos: 'Gómez', curso: '5° B' },
  'users/otro2': { role: 'student', nombres: 'Sol', apellidos: 'Ruiz', curso: '5° A' },
  [`shorts/otro1_${T}`]: ficha('otro1', T, 'hecho', { titulo: 'El término medio', alcance: 'escuela' }),
  [`shorts/otro2_${T}`]: ficha('otro2', T, 'entregado', { titulo: 'Amistad verdadera', companeros: ['alu1', 'otro1'], actualizado: '2026-12-12T12:00:00.000Z' }),
  [`shorts/otro3_${T}`]: ficha('otro3', T, 'cambios', { titulo: 'Para corregir ajeno', motivo: 'Falta el ejemplo.' }),
  'shorts/otro1_sartre': VIEJO
});

async function abrir(b, pagina, { uid = 'alu1', admin = false, datos = BASE_DB(), viewport = { width: 1280, height: 900 }, companeros = COMPANEROS, falla = false } = {}) {
  const ctx = await b.newContext({ viewport });
  const page = await ctx.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('dialog', (d) => d.dismiss());
  await page.addInitScript(([d, c, f]) => { window.__db = d; window.__companeros = c; window.__companerosFalla = f; }, [datos, companeros, falla]);
  await servirRepo(page, { firebaseJs: firebaseJs(uid, admin), gstatic });
  await page.goto(`${BASE}/${pagina}`);
  await page.waitForTimeout(1500);
  return { page, errores, ctx };
}
const sinDesborde = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const vistaAlumno = (page) => page.evaluate(() => {
  const $ = (id) => document.getElementById(id);
  return { sello: $('sello').textContent, texto: $('estadoTexto').textContent, unidad: $('unidadNombre').textContent, enfoque: $('enfoque').textContent,
    campo: $('focoNombre').textContent, ideas: document.querySelectorAll('#ideas li').length, pautas: $('pautas').open,
    boton: $('enviar').textContent, cerrada: $('campos').disabled && $('filaEnviar').classList.contains('oculto') && !$('cerrada').classList.contains('oculto'),
    titulo: $('titulo').value, foco: $('foco').value, compartido: $('compartido').checked,
    youtube: !!document.querySelector('#url, iframe, #galeria'), sub: $('subtitulo').textContent, revisar: !$('revisar').classList.contains('oculto') };
});

async function main_ver_shorts() {
  const { check, fin } = controles();
  const b = await abrirNavegador();

  // ---------- Alumno sin short: guía de la unidad y enviar la ficha ----------
  {
    const { page, errores, ctx } = await abrir(b, `short.html?tema=${T}`);
    const ini = await vistaAlumno(page);
    check('alumno: «Sin entregar», pautas abiertas y botón «Enviar la ficha»', ini.sello === 'Sin entregar' && ini.pautas && ini.boton === 'Enviar la ficha' && /Aristóteles/.test(ini.sub), JSON.stringify(ini));
    check('Unidad III: misión ética y campo «El valor moral que transmite»', /Unidad III/.test(ini.unidad) && /valor moral/.test(ini.enfoque) && ini.campo === 'El valor moral que transmite', JSON.stringify(ini));
    check('ideas del tema: los 12 ejes del examen', ini.ideas === 12, String(ini.ideas));
    check('sin YouTube, vista previa ni galería; no ve «Ver los shorts del curso»', !ini.youtube && !ini.revisar);
    check('las pautas dicen celular, solo o en grupo de 2 o 3, WhatsApp del curso y no subirlo a redes', await page.evaluate(() => {
      const t = document.body.innerText; return /celular/.test(t) && /Solo o en grupo de 2 o 3/.test(t) && /WhatsApp del curso/.test(t) && /No lo subas a YouTube/.test(t) && /permisos de tus padres/.test(t); }));
    await page.screenshot({ path: path.join(SALIDA, 'short_alumno_compu.png'), fullPage: true });

    await page.click('#enviar');
    await page.waitForTimeout(300);
    const errs = await page.$$eval('#errores li', (l) => l.map((x) => x.textContent));
    check('ficha vacía: errores claros y no guarda', errs.length === 5 && errs.some((e) => /El valor moral que transmite/.test(e)) && errs.some((e) => /WhatsApp/.test(e))
      && errs.some((e) => /aceptaron/.test(e)) && !(await page.evaluate(() => window.__escrituras?.length)), errs.join(' | '));

    await page.fill('#titulo', 'Feliz no es tener, es ser');
    await page.fill('#idea', 'Para Aristóteles la felicidad no es tener cosas sino vivir bien: actuar con virtud toda la vida.');
    await page.fill('#foco', 'La felicidad');
    const sel = await page.evaluate(() => ({ op: [...document.querySelectorAll('#comp1 option')].map((o) => o.textContent), dis: document.getElementById('comp1').disabled,
      aviso: !document.getElementById('compAviso').classList.contains('oculto') }));
    const segundoVisible = () => page.evaluate(() => !document.getElementById('comp2').classList.contains('oculto'));
    check('compañeros: «Lo hice solo» y los alumnos del curso; el segundo selector oculto', sel.op.join('|') === 'Lo hice solo|Gómez, Leo|Ruiz, Sol' && !sel.dis && !sel.aviso && !(await segundoVisible()), JSON.stringify(sel));
    await page.selectOption('#comp1', 'otro2');
    const seg = await page.evaluate(() => [...document.querySelectorAll('#comp2 option')].map((o) => `${o.textContent}${o.disabled ? ' (no)' : ''}`));
    check('al elegir el primero aparece el segundo, sin el mismo compañero', await segundoVisible() && seg.join('|') === 'Nadie más (somos 2)|Gómez, Leo|Ruiz, Sol (no)', seg.join('|'));
    await page.selectOption('#comp1', 'otro1');
    await page.selectOption('#comp2', 'otro2');
    await page.selectOption('#comp1', 'otro2');
    check('si el primero pasa a ser el del segundo, el segundo se vacía', (await page.inputValue('#comp2')) === '');
    await page.selectOption('#comp1', 'otro1');
    await page.selectOption('#comp2', 'otro2');
    await page.click('#enviar');
    await page.waitForTimeout(300);
    const errs2 = await page.$$eval('#errores li', (l) => l.map((x) => x.textContent));
    check('sin las casillas: no guarda', errs2.length === 2 && !(await page.evaluate(() => window.__escrituras?.length)), errs2.join(' | '));
    await page.check('#compartido');
    await page.check('#consentimiento');
    await page.click('#enviar');
    await page.waitForTimeout(800);
    const g = await page.evaluate((k) => ({ d: window.__db[k], v: { sello: document.getElementById('sello').textContent, boton: document.getElementById('enviar').textContent,
      listo: document.getElementById('listo').textContent, pautas: document.getElementById('pautas').open } }), `shorts/alu1_${T}`);
    const claves = Object.keys(g.d || {}).sort().join(',');
    check('al enviar se guarda «entregado», alcance «curso», unidad III y solo los campos de la ficha', g.d && g.d.estado === 'entregado' && g.d.alcance === 'curso' && g.d.unidad === 'UNIDAD_III'
      && g.d.foco === 'La felicidad' && JSON.stringify(g.d.companeros) === '["otro1","otro2"]' && g.d.compartido === true && g.d.consentimiento === true && g.d.uid === 'alu1' && g.d.tema === T && g.d.motivo === ''
      && claves === 'actualizado,alcance,companeros,compartido,consentimiento,creado,estado,foco,idea,motivo,tema,titulo,uid,unidad', claves);
    check('el estado pasa a «Entregado», el botón a «Guardar los cambios» y se cierran las pautas', g.v.sello === 'Entregado' && g.v.boton === 'Guardar los cambios' && /profe/.test(g.v.listo) && !g.v.pautas, JSON.stringify(g.v));
    const creado = g.d.creado;
    await page.waitForTimeout(50);
    await page.fill('#titulo', 'Feliz no es tener: es ser');
    await page.selectOption('#comp1', '');
    check('«Lo hice solo»: el segundo selector se oculta y se vacía', !(await segundoVisible()) && (await page.inputValue('#comp2')) === '');
    await page.click('#enviar');
    await page.waitForTimeout(800);
    const g2 = await page.evaluate((k) => window.__db[k], `shorts/alu1_${T}`);
    check('al corregir se conserva la fecha de creación (y «Lo hice solo» deja la lista vacía)', g2.titulo === 'Feliz no es tener: es ser' && JSON.stringify(g2.companeros) === '[]' && g2.creado === creado && g2.actualizado !== creado, JSON.stringify([creado, g2.creado, g2.actualizado]));
    check('alumno compu: sin desborde', await sinDesborde(page));
    check('alumno: sin errores JS', errores.length === 0, errores.join(' | '));
    await ctx.close();
  }

  // ---------- El campo cambia con la unidad ----------
  for (const [tema, unidad, campo] of [['origen', 'Unidad I', 'La pregunta filosófica que deja tu video'], ['sartre', 'Unidad II', 'Qué dice sobre el ser humano']]) {
    const { page, errores, ctx } = await abrir(b, `short.html?tema=${tema}`);
    const v = await vistaAlumno(page);
    check(`${unidad} (${tema}): su misión y el campo «${campo}»`, v.unidad.startsWith(unidad + ':') && v.campo === campo && v.ideas === 12, JSON.stringify(v));
    check(`${unidad}: sin errores JS`, errores.length === 0, errores.join(' | '));
    await ctx.close();
  }

  // ---------- Para corregir (celular) ----------
  {
    const datos = { ...BASE_DB(), [`shorts/alu1_${T}`]: ficha('alu1', T, 'cambios', { motivo: 'Falta explicar por qué la idea defiende ese valor.', companeros: ['otro1'] }) };
    const { page, errores, ctx } = await abrir(b, `short.html?tema=${T}`, { datos, viewport: { width: 390, height: 844 } });
    const s = await page.evaluate(() => ({ motivo: document.getElementById('motivo').textContent, visible: !document.getElementById('motivo').classList.contains('oculto') }));
    const v = await vistaAlumno(page);
    check('«Para corregir»: muestra lo que pidió el profe y carga la ficha', v.sello === 'Para corregir' && s.visible && /defiende ese valor/.test(s.motivo)
      && v.titulo === 'Short de alu1' && v.foco === 'respeto' && v.compartido && !v.pautas && !v.cerrada, JSON.stringify([s, v]));
    check('«Para corregir»: el compañero guardado aparece elegido', (await page.inputValue('#comp1')) === 'otro1' && (await page.inputValue('#comp2')) === '');
    await page.screenshot({ path: path.join(SALIDA, 'short_alumno_celu.png'), fullPage: true });
    check('celular: sin desborde', await sinDesborde(page));
    check('para corregir: sin errores JS', errores.length === 0, errores.join(' | '));
    await ctx.close();
  }

  // ---------- La lista del curso no carga (función sin publicar): se envía igual y conserva lo guardado ----------
  {
    const datos = { ...BASE_DB(), [`shorts/alu1_${T}`]: ficha('alu1', T, 'cambios', { companeros: ['otro2'] }) };
    const { page, errores, ctx } = await abrir(b, `short.html?tema=${T}`, { datos, falla: true });
    const v = await page.evaluate(() => ({ dis: document.getElementById('comp1').disabled, aviso: document.getElementById('compAviso').textContent,
      visible: !document.getElementById('compAviso').classList.contains('oculto') }));
    check('sin la lista del curso: selectores deshabilitados y aviso', v.dis && v.visible && /No se pudo cargar la lista/.test(v.aviso), JSON.stringify(v));
    await page.click('#enviar');
    await page.waitForTimeout(800);
    const d = await page.evaluate((k) => window.__db[k], `shorts/alu1_${T}`);
    check('sin la lista: la ficha se envía y conserva los compañeros guardados', d.estado === 'entregado' && JSON.stringify(d.companeros) === '["otro2"]', JSON.stringify(d));
    check('sin la lista: sin errores JS', errores.length === 0, errores.join(' | '));
    await ctx.close();
    const { page: p2, ctx: c2 } = await abrir(b, `short.html?tema=${T}`, { companeros: { curso: '5° A', companeros: [] } });
    check('curso sin otros alumnos registrados: aviso', /Todavía no hay compañeros/.test(await p2.textContent('#compAviso')) && await p2.evaluate(() => document.getElementById('comp1').disabled));
    await c2.close();
  }

  // ---------- Hecho: la ficha queda cerrada ----------
  {
    const datos = { ...BASE_DB(), [`shorts/alu1_${T}`]: ficha('alu1', T, 'hecho', { alcance: 'escuela' }) };
    const { page, errores, ctx } = await abrir(b, `short.html?tema=${T}`, { datos });
    const v = await vistaAlumno(page);
    check('hecho y llegó a la escuela: sello «Hecho», dos claquetas y la ficha cerrada', v.sello === 'Hecho' && /llegó a la escuela/.test(v.texto) && /dos claquetas/.test(v.texto) && v.cerrada, JSON.stringify(v));
    await page.screenshot({ path: path.join(SALIDA, 'short_hecho.png'), fullPage: true });
    check('hecho: sin errores JS', errores.length === 0, errores.join(' | '));
    await ctx.close();
    const { page: p2, errores: e2, ctx: c2 } = await abrir(b, 'short.html?tema=sartre', { uid: 'otro1' });
    const v2 = await vistaAlumno(p2);
    check('short de la versión vieja («aprobado» con valor): se ve como hecho con su valor', v2.sello === 'Hecho' && v2.foco === 'libertad' && v2.cerrada && /una claqueta/.test(v2.texto), JSON.stringify(v2));
    check('versión vieja: sin errores JS', e2.length === 0, e2.join(' | '));
    await c2.close();
  }

  // ---------- Docente ----------
  {
    const datos = { ...BASE_DB(), [`shorts/alu1_${T}`]: ficha('alu1', T, 'entregado', { titulo: 'Para revisar', actualizado: '2026-12-18T12:00:00.000Z' }) };
    const { page, errores, ctx } = await abrir(b, 'shorts_docente.html', { uid: 'docente', admin: true, datos });
    const res = () => page.$$eval('#resumen .dato', (l) => l.map((x) => x.innerText.replace(/\s+/g, ' ').trim()).join(' | '));
    let r = await res();
    check('docente: resumen (2 entregados, 1 para corregir, 2 hechos, 1 en la escuela, 0 en redes)', r === '2 Entregados | 1 Para corregir | 2 Hechos | 1 Llegaron a la escuela | 0 Llegaron a las redes', r);
    let ids = await page.$$eval('#lista .short', (l) => l.map((x) => x.dataset.id));
    check('docente: por defecto muestra los entregados (el más nuevo primero)', ids.join(',') === `alu1_${T},otro2_${T}`, ids.join(','));
    const art = await page.evaluate((id) => { const a = document.querySelector(`#lista .short[data-id="${id}"]`);
      return { meta: a.querySelector('.meta').textContent.replace(/\s+/g, ' '), dts: [...a.querySelectorAll('dt')].map((x) => x.textContent), dds: [...a.querySelectorAll('dd')].map((x) => x.textContent), video: !!a.querySelector('iframe, .miniatura') }; }, `alu1_${T}`);
    check('docente: nombre real, curso, tema y unidad; campo de la unidad y las casillas; sin video', /Pérez, Ana Lucía/.test(art.meta) && /5° A/.test(art.meta) && /Unidad III/.test(art.meta)
      && art.dts.join('|') === 'Idea del tema|El valor moral que transmite|Compañeros del grupo|Lo compartió en el grupo|Los que aparecen aceptaron' && !art.video, JSON.stringify(art));
    const grupos = await page.evaluate((ids) => ids.map((id) => { const a = document.querySelector(`#lista .short[data-id="${id}"]`);
      return [...a.querySelectorAll('dt')].find((x) => x.textContent === 'Compañeros del grupo')?.nextElementSibling.textContent; }), [`alu1_${T}`, `otro2_${T}`]);
    check('docente: compañeros del grupo («Lo hizo solo» si está vacío)', grupos.join('|') === 'Lo hizo solo|Pérez, Ana Lucía y Gómez, Leo', grupos.join('|'));
    await page.screenshot({ path: path.join(SALIDA, 'short_docente.png'), fullPage: true });
    await page.click(`#lista .short[data-id="alu1_${T}"] button[data-accion="hecho"]`);
    await page.waitForTimeout(300);
    let d = await page.evaluate((k) => ({ s: window.__db[k], esc: window.__escrituras }), `shorts/alu1_${T}`);
    check('marcar como hecho: solo cambia estado, motivo y revisado', d.s.estado === 'hecho' && d.s.revisado && d.esc.at(-1)[2] === 'estado,motivo,revisado', JSON.stringify(d.esc));
    ids = await page.$$eval('#lista .short', (l) => l.map((x) => x.dataset.id));
    check('hecho: sale de la lista de entregados', ids.join(',') === `otro2_${T}`, ids.join(','));
    await page.selectOption('#fEstado', 'hecho');
    ids = await page.$$eval('#lista .short', (l) => l.map((x) => x.dataset.id));
    check('filtro «Hechos»: el nuevo, el de la escuela y el de la versión vieja', ids.join(',') === `alu1_${T},otro1_${T},otro1_sartre`, ids.join(','));
    const alc = await page.$$eval(`#lista .short[data-id="otro1_${T}"] button[data-accion="alcance"]`, (l) => l.map((x) => `${x.textContent}:${x.getAttribute('aria-pressed')}`));
    check('hecho: botones de alcance con el actual marcado', alc.join(',') === 'El curso:false,La escuela:true,Las redes:false', alc.join(','));
    await page.click(`#lista .short[data-id="alu1_${T}"] button[data-alcance="redes"]`);
    await page.waitForTimeout(300);
    d = await page.evaluate((k) => ({ s: window.__db[k], esc: window.__escrituras }), `shorts/alu1_${T}`);
    check('alcance «Las redes»: solo cambia alcance y revisado', d.s.alcance === 'redes' && d.esc.at(-1)[2] === 'alcance,revisado', JSON.stringify(d.esc));
    r = await res();
    check('el resumen cuenta el que llegó a las redes', r === '1 Entregados | 1 Para corregir | 3 Hechos | 1 Llegaron a la escuela | 1 Llegaron a las redes', r);
    check('la tarjeta muestra «Llegó a las redes»', /Llegó a las redes/.test(await page.textContent(`#lista .short[data-id="alu1_${T}"] .cab`)));
    await page.click('#lista .short[data-id="otro1_sartre"] button[data-alcance="escuela"]');
    await page.waitForTimeout(300);
    d = await page.evaluate(() => window.__db['shorts/otro1_sartre']);
    check('el short viejo también se puede escalar (estado sin tocar)', d.alcance === 'escuela' && d.estado === 'aprobado', JSON.stringify(d));
    await page.selectOption('#fEstado', 'entregado');
    await page.click(`#lista .short[data-id="otro2_${T}"] button[data-accion="cambios"]`);
    await page.click(`#lista .short[data-id="otro2_${T}"] button[data-accion="enviar-cambios"]`);
    await page.waitForTimeout(200);
    check('pedir cambios sin motivo: no guarda', (await page.evaluate((k) => window.__db[k].estado, `shorts/otro2_${T}`)) === 'entregado');
    await page.fill(`#lista .short[data-id="otro2_${T}"] textarea`, 'Contá qué valor moral defiende la idea.');
    await page.click(`#lista .short[data-id="otro2_${T}"] button[data-accion="enviar-cambios"]`);
    await page.waitForTimeout(300);
    d = await page.evaluate((k) => window.__db[k], `shorts/otro2_${T}`);
    check('pedir cambios: estado «Para corregir» con el motivo', d.estado === 'cambios' && /valor moral/.test(d.motivo), JSON.stringify(d));
    await page.selectOption('#fEstado', '');
    await page.selectOption('#fTema', 'sartre');
    ids = await page.$$eval('#lista .short', (l) => l.map((x) => x.dataset.id));
    check('filtro por tema', ids.join(',') === 'otro1_sartre', ids.join(','));
    check('docente: sin errores JS', errores.length === 0, errores.join(' | '));
    await ctx.close();
    const { page: pc, errores: ec, ctx: cc } = await abrir(b, 'shorts_docente.html', { uid: 'docente', admin: true, datos, viewport: { width: 390, height: 844 } });
    await pc.selectOption('#fEstado', '');
    check('docente en celular: sin desborde ni errores JS', await sinDesborde(pc) && ec.length === 0, ec.join(' | '));
    await pc.screenshot({ path: path.join(SALIDA, 'short_docente_celu.png'), fullPage: true });
    await cc.close();
    const { page: p2, ctx: c2 } = await abrir(b, 'shorts_docente.html', { uid: 'alu1' });
    check('un alumno ve «solo para el docente»', await p2.evaluate(() => !document.getElementById('sinPermiso').classList.contains('oculto')
      && document.getElementById('contenido').classList.contains('oculto')));
    await c2.close();
  }

  // ---------- Tarjeta del tema ----------
  for (const [estado, alcance, texto] of [[null, null, 'Sin entregar · cierre antes del examen'], ['entregado', 'curso', 'Entregado'], ['cambios', 'curso', 'Para corregir'],
    ['hecho', 'curso', 'Hecho'], ['hecho', 'escuela', 'Hecho · llegó a la escuela'], ['aprobado', undefined, 'Hecho']]) {
    const datos = BASE_DB();
    if (estado) datos[`shorts/alu1_${T}`] = ficha('alu1', T, estado, { alcance });
    const { page, errores, ctx } = await abrir(b, `tema.html?tema=${T}&theme=${T}`, { datos, viewport: { width: 1150, height: 1300 } });
    await page.waitForTimeout(1500);
    const c = await page.evaluate(() => { const k = document.getElementById('shortCard');
      return { visible: getComputedStyle(k).display !== 'none', st: document.getElementById('statusShort').textContent, cls: k.className, p: k.querySelector('p').textContent,
        antesDelExamen: !!(k.compareDocumentPosition(document.getElementById('examenCard')) & Node.DOCUMENT_POSITION_FOLLOWING) }; });
    const nombre = `tema (${estado || 'sin short'}${alcance && alcance !== 'curso' ? ` + ${alcance}` : ''})`;
    check(`${nombre}: tarjeta visible antes del examen con «${texto}»`, c.visible && c.st === texto && c.antesDelExamen && /celular/.test(c.p)
      && c.cls.includes('short-aprobado') === (estado === 'hecho' || estado === 'aprobado'), JSON.stringify(c));
    if (estado === 'entregado') {
      await page.locator('#shortCard').screenshot({ path: path.join(SALIDA, 'short_tarjeta_tema.png') });
      await Promise.all([page.waitForURL(/short\.html/), page.click('#goShort')]);
      check('«Abrir» va a short.html con el tema', page.url().includes(`/short.html?tema=${T}`), page.url());
    }
    check(`${nombre}: sin errores JS`, errores.length === 0, errores.join(' | '));
    await ctx.close();
  }

  await b.close();
  process.exitCode = fin();
}

main_ver_shorts();
