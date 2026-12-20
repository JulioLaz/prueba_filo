/*
 * tools/pruebas/ver_shorts.mjs — Short filosófico en el navegador, con Firestore simulado en memoria
 * (window.__db: { 'coleccion/id': datos }).
 *
 * Comprueba:
 *  - página del alumno (short.html): sin entregar con las pautas abiertas y la firma con su nombre
 *    de pila; errores claros con la ficha vacía; vista previa del video (youtube-nocookie) al pegar
 *    el enlace; al enviar se guarda en shorts/<uid>_<tema> «En revisión» y el botón pasa a
 *    «Enviar la corrección»; al corregir se conserva la fecha de creación;
 *  - galería: solo shorts aprobados del tema (no los pendientes ni los de otro tema), primero el
 *    más reaccionado; poner y sacar «Me hizo pensar» (documento en reacciones_shorts); el video se
 *    abre al tocar la miniatura; en el propio no se reacciona;
 *  - «Para corregir»: muestra lo que pidió el profe y carga la ficha;
 *  - página del docente (shorts_docente.html): resumen, filtro «En revisión», aprobar, pedir
 *    cambios con motivo; un alumno ve «solo para el docente»;
 *  - tarjeta del tema (tema.html): visible con el estado del short y «Abrir» lleva a short.html;
 *  - compu y celular sin desborde ni errores JS. Capturas en tools/pruebas/salida/short_*.png.
 *
 * Uso: node tools/pruebas/ver_shorts.mjs
 * Versión: v1.0.0 (2026-12-19)
 */
import path from 'path';
import { abrirNavegador, servirRepo, controles, BASE, SALIDA, STUB_FUNCTIONS, STUB_AUTH } from './comun.mjs';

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
  : url.includes('functions') ? STUB_FUNCTIONS
    : url.includes('firebase-app') ? 'export function initializeApp(){ return {}; } export function getApp(){ return {}; }' : STUB_AUTH);

const ficha = (uid, tema, estado, extra = {}) => ({ uid, tema, videoId: 'AbCdEfGhIjK', url: 'https://youtube.com/shorts/AbCdEfGhIjK',
  titulo: `Short de ${uid}`, autor: uid === 'alu1' ? 'Ana' : 'Leo', idea: 'La virtud es un hábito que elige el término medio entre dos extremos; se aprende practicando todos los días.',
  valor: 'respeto', ejemplo: 'Cuando discuto con un amigo no me callo ni grito: digo lo que pienso con calma.',
  ia: 'La IA hizo las imágenes animadas; yo escribí el guion y elegí la idea.', sinRostro: true, canal: false, estado, motivo: '',
  creado: '2026-12-10T12:00:00.000Z', actualizado: '2026-12-10T12:00:00.000Z', ...extra });

const BASE_DB = () => ({
  'users/alu1': { role: 'student', nombres: 'Ana Lucía', apellidos: 'Pérez', curso: '5° A' },
  'users/otro1': { role: 'student', nombres: 'Leo', apellidos: 'Gómez', curso: '5° B' },
  'users/otro2': { role: 'student', nombres: 'Sol', apellidos: 'Ruiz', curso: '5° A' },
  [`shorts/otro1_${T}`]: ficha('otro1', T, 'aprobado', { titulo: 'El término medio' }),
  [`shorts/otro2_${T}`]: ficha('otro2', T, 'aprobado', { titulo: 'Amistad verdadera', canal: true, actualizado: '2026-12-12T12:00:00.000Z' }),
  [`shorts/otro3_${T}`]: ficha('otro3', T, 'pendiente', { titulo: 'Pendiente ajeno' }),
  'shorts/otro1_sartre': ficha('otro1', 'sartre', 'aprobado', { titulo: 'Otro tema' }),
  // «El término medio» tiene 2 reacciones: va primero aunque «Amistad verdadera» es más nuevo
  [`reacciones_shorts/otro1_${T}__otro2__pensar`]: { uid: 'otro2', shortId: `otro1_${T}`, de: 'otro1', tema: T, tipo: 'pensar' },
  [`reacciones_shorts/otro1_${T}__otro3__aplicar`]: { uid: 'otro3', shortId: `otro1_${T}`, de: 'otro1', tema: T, tipo: 'aplicar' }
});

async function abrir(b, pagina, { uid = 'alu1', admin = false, datos = BASE_DB(), viewport = { width: 1280, height: 900 } } = {}) {
  const ctx = await b.newContext({ viewport });
  const page = await ctx.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('dialog', (d) => d.dismiss());
  await page.addInitScript((d) => { window.__db = d; }, datos);
  await servirRepo(page, { firebaseJs: firebaseJs(uid, admin), gstatic });
  await page.goto(`${BASE}/${pagina}`);
  await page.waitForTimeout(1500);
  return { page, errores, ctx };
}
const sinDesborde = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const galeriaVista = (page) => page.evaluate(() => [...document.querySelectorAll('#galeria .tarjeta')].map((t) => ({
  id: t.dataset.id, titulo: t.querySelector('h3').textContent, meta: t.querySelector('.meta').textContent,
  reac: [...t.querySelectorAll('.reac')].map((r) => ({ tipo: r.dataset.tipo, n: r.querySelector('span').textContent, on: r.getAttribute('aria-pressed'), off: r.disabled }))
})));

async function main_ver_shorts() {
  const { check, fin } = controles();
  const b = await abrirNavegador();

  // ---------- Alumno sin short: enviar ----------
  {
    const { page, errores, ctx } = await abrir(b, `short.html?tema=${T}`);
    const ini = await page.evaluate(() => ({ sello: document.getElementById('sello').textContent, pautas: document.getElementById('pautas').open,
      autor: document.getElementById('autor').value, boton: document.getElementById('enviar').textContent, sub: document.getElementById('subtitulo').textContent,
      revisar: !document.getElementById('revisar').classList.contains('oculto') }));
    check('alumno: «Sin entregar», pautas abiertas, firma con el nombre de pila', ini.sello === 'Sin entregar' && ini.pautas && ini.autor === 'Ana' && ini.boton === 'Enviar para revisión' && /Aristóteles/.test(ini.sub), JSON.stringify(ini));
    check('alumno: no ve «Revisar los shorts»', !ini.revisar);
    await page.screenshot({ path: path.join(SALIDA, 'short_alumno_compu.png'), fullPage: true });

    await page.click('#enviar');
    await page.waitForTimeout(300);
    const errs = await page.$$eval('#errores li', (l) => l.map((x) => x.textContent));
    check('ficha vacía: errores claros y no guarda', errs.length >= 6 && errs.some((e) => /enlace de tu video/.test(e)) && errs.some((e) => /cara/.test(e))
      && !(await page.evaluate(() => window.__escrituras?.length)), errs.join(' | '));

    await page.fill('#url', 'https://youtube.com/shorts/Zz9_Yy8-Xx7?feature=share');
    await page.waitForTimeout(300);
    const prev = await page.evaluate(() => document.querySelector('#previa iframe')?.src || '');
    check('al pegar el enlace aparece la vista previa (youtube-nocookie)', prev.startsWith('https://www.youtube-nocookie.com/embed/Zz9_Yy8-Xx7'), prev);
    await page.fill('#titulo', 'Feliz no es tener, es ser');
    await page.fill('#idea', 'Para Aristóteles la felicidad no es tener cosas sino vivir bien: actuar con virtud durante toda la vida, como un hábito.');
    await page.fill('#valor', 'Dignidad');
    await page.fill('#ejemplo', 'Estudiar todos los días un poco, aunque nadie me controle.');
    await page.fill('#ia', 'La IA animó los dibujos; el guion y las ideas son míos.');
    await page.check('#sinRostro');
    await page.click('#enviar');
    await page.waitForTimeout(800);
    const g = await page.evaluate((k) => ({ d: window.__db[k], sello: document.getElementById('sello').textContent, boton: document.getElementById('enviar').textContent,
      listo: document.getElementById('listo').textContent }), `shorts/alu1_${T}`);
    check('al enviar se guarda en revisión', g.d && g.d.estado === 'pendiente' && g.d.videoId === 'Zz9_Yy8-Xx7' && g.d.valor === 'dignidad' && g.d.sinRostro === true && g.d.canal === false
      && g.d.uid === 'alu1' && g.d.tema === T && g.d.creado, JSON.stringify(g.d));
    check('el estado pasa a «En revisión» y el botón a «Enviar la corrección»', g.sello === 'En revisión' && g.boton === 'Enviar la corrección' && /revisión/.test(g.listo), JSON.stringify(g));
    const creado = g.d.creado;
    await page.waitForTimeout(50);
    await page.fill('#titulo', 'Feliz no es tener: es ser');
    await page.click('#enviar');
    await page.waitForTimeout(800);
    const g2 = await page.evaluate((k) => window.__db[k], `shorts/alu1_${T}`);
    check('al corregir se conserva la fecha de creación', g2.titulo === 'Feliz no es tener: es ser' && g2.creado === creado && g2.actualizado !== creado, JSON.stringify([creado, g2.creado, g2.actualizado]));

    // Galería
    const gal = await galeriaVista(page);
    check('galería: solo los aprobados del tema, primero el más reaccionado', gal.map((x) => x.titulo).join(',') === 'El término medio,Amistad verdadera', JSON.stringify(gal));
    check('galería: cuenta las reacciones', gal[0].reac.map((r) => r.n).join(',') === '1,1' && gal[1].reac.map((r) => r.n).join(',') === '0,0');
    await page.click(`#galeria .tarjeta[data-id="otro2_${T}"] .reac[data-tipo="pensar"]`);
    await page.waitForTimeout(300);
    let r = await page.evaluate((k) => !!window.__db[k], `reacciones_shorts/otro2_${T}__alu1__pensar`);
    let gv = (await galeriaVista(page))[1].reac[0];
    check('«Me hizo pensar»: guarda la reacción, suma 1 y queda marcado', r && gv.n === '1' && gv.on === 'true', JSON.stringify(gv));
    await page.click(`#galeria .tarjeta[data-id="otro2_${T}"] .reac[data-tipo="pensar"]`);
    await page.waitForTimeout(300);
    r = await page.evaluate((k) => !!window.__db[k], `reacciones_shorts/otro2_${T}__alu1__pensar`);
    gv = (await galeriaVista(page))[1].reac[0];
    check('al tocarla otra vez se saca', !r && gv.n === '0' && gv.on === 'false', JSON.stringify(gv));
    await page.click(`#galeria .tarjeta[data-id="otro1_${T}"] .miniatura`);
    await page.waitForTimeout(300);
    const vid = await page.evaluate((id) => document.querySelector(`#galeria .tarjeta[data-id="${id}"] iframe`)?.src || '', `otro1_${T}`);
    check('al tocar la miniatura se abre el video', vid.includes('youtube-nocookie.com/embed/AbCdEfGhIjK') && vid.includes('autoplay=1'), vid);
    await page.screenshot({ path: path.join(SALIDA, 'short_galeria.png'), fullPage: true });
    check('alumno compu: sin desborde', await sinDesborde(page));
    check('alumno: sin errores JS', errores.length === 0, errores.join(' | '));
    await ctx.close();
  }

  // ---------- Para corregir ----------
  {
    const datos = { ...BASE_DB(), [`shorts/alu1_${T}`]: ficha('alu1', T, 'cambios', { motivo: 'Falta explicar por qué la idea se relaciona con el valor.' }) };
    const { page, errores, ctx } = await abrir(b, `short.html?tema=${T}`, { datos, viewport: { width: 390, height: 844 } });
    const s = await page.evaluate(() => ({ sello: document.getElementById('sello').textContent, motivo: document.getElementById('motivo').textContent,
      visible: !document.getElementById('motivo').classList.contains('oculto'), titulo: document.getElementById('titulo').value,
      url: document.getElementById('url').value, rostro: document.getElementById('sinRostro').checked, pautas: document.getElementById('pautas').open }));
    check('«Para corregir»: muestra lo que pidió el profe y carga la ficha', s.sello === 'Para corregir' && s.visible && /por qué la idea/.test(s.motivo)
      && s.titulo === 'Short de alu1' && s.url.includes('AbCdEfGhIjK') && s.rostro && !s.pautas, JSON.stringify(s));
    await page.screenshot({ path: path.join(SALIDA, 'short_alumno_celu.png'), fullPage: true });
    check('celular: sin desborde', await sinDesborde(page));
    check('para corregir: sin errores JS', errores.length === 0, errores.join(' | '));
    await ctx.close();
  }

  // ---------- Su short aprobado en la galería ----------
  {
    const datos = { ...BASE_DB(), [`shorts/alu1_${T}`]: ficha('alu1', T, 'aprobado', { titulo: 'Mi short aprobado' }) };
    const { page, errores, ctx } = await abrir(b, `short.html?tema=${T}`, { datos });
    const gal = await galeriaVista(page);
    const mio = gal.find((x) => x.id === `alu1_${T}`);
    check('aprobado: su short está en la galería con «(vos)» y sin poder reaccionar', mio && /\(vos\)/.test(mio.meta) && mio.reac.every((x) => x.off), JSON.stringify(mio));
    check('aprobado: sello «Aprobado»', (await page.textContent('#sello')) === 'Aprobado');
    check('aprobado: sin errores JS', errores.length === 0, errores.join(' | '));
    await ctx.close();
  }

  // ---------- Docente ----------
  {
    const datos = { ...BASE_DB(), [`shorts/alu1_${T}`]: ficha('alu1', T, 'pendiente', { titulo: 'Para revisar', actualizado: '2026-12-18T12:00:00.000Z' }) };
    const { page, errores, ctx } = await abrir(b, 'shorts_docente.html', { uid: 'docente', admin: true, datos });
    const res = await page.$$eval('#resumen .dato', (l) => l.map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
    check('docente: resumen (2 en revisión, 0 para corregir, 3 aprobados, 1 acepta el canal)', res.join(' | ') === '2 En revisión | 0 Para corregir | 3 Aprobados | 1 Aceptan el canal del curso', res.join(' | '));
    let ids = await page.$$eval('#lista .short', (l) => l.map((x) => x.dataset.id));
    check('docente: por defecto muestra los que están en revisión (el más nuevo primero)', ids.join(',') === `alu1_${T},otro3_${T}`, ids.join(','));
    const meta = await page.textContent(`#lista .short[data-id="alu1_${T}"] .meta`);
    check('docente: nombre real, curso, firma y tema', /Pérez, Ana Lucía/.test(meta) && /5° A/.test(meta) && /firma «Ana»/.test(meta), meta.replace(/\s+/g, ' '));
    await page.screenshot({ path: path.join(SALIDA, 'short_docente.png'), fullPage: true });
    await page.click(`#lista .short[data-id="alu1_${T}"] button[data-accion="aprobar"]`);
    await page.waitForTimeout(300);
    let d = await page.evaluate((k) => ({ s: window.__db[k], esc: window.__escrituras }), `shorts/alu1_${T}`);
    check('aprobar: estado aprobado y solo cambia estado, motivo y revisado', d.s.estado === 'aprobado' && d.s.revisado && d.esc.at(-1)[2] === 'estado,motivo,revisado', JSON.stringify(d.esc));
    ids = await page.$$eval('#lista .short', (l) => l.map((x) => x.dataset.id));
    check('aprobado: sale de la lista «En revisión»', ids.join(',') === `otro3_${T}`, ids.join(','));
    await page.click(`#lista .short[data-id="otro3_${T}"] button[data-accion="cambios"]`);
    await page.click(`#lista .short[data-id="otro3_${T}"] button[data-accion="enviar-cambios"]`);
    await page.waitForTimeout(200);
    check('pedir cambios sin motivo: no guarda', (await page.evaluate((k) => window.__db[k].estado, `shorts/otro3_${T}`)) === 'pendiente');
    await page.fill(`#lista .short[data-id="otro3_${T}"] textarea`, 'Sacá la voz: tiene que ser con voz sintética.');
    await page.click(`#lista .short[data-id="otro3_${T}"] button[data-accion="enviar-cambios"]`);
    await page.waitForTimeout(300);
    d = await page.evaluate((k) => window.__db[k], `shorts/otro3_${T}`);
    check('pedir cambios: estado «Para corregir» con el motivo', d.estado === 'cambios' && /voz sintética/.test(d.motivo), JSON.stringify(d));
    await page.selectOption('#fEstado', '');
    await page.selectOption('#fTema', 'sartre');
    ids = await page.$$eval('#lista .short', (l) => l.map((x) => x.dataset.id));
    check('filtro por tema', ids.join(',') === 'otro1_sartre', ids.join(','));
    check('docente: sin errores JS', errores.length === 0, errores.join(' | '));
    await ctx.close();
    const { page: pc, errores: ec, ctx: cc } = await abrir(b, 'shorts_docente.html', { uid: 'docente', admin: true, datos, viewport: { width: 390, height: 844 } });
    check('docente en celular: sin desborde ni errores JS', await sinDesborde(pc) && ec.length === 0, ec.join(' | '));
    await pc.screenshot({ path: path.join(SALIDA, 'short_docente_celu.png'), fullPage: true });
    await cc.close();
    const { page: p2, ctx: c2 } = await abrir(b, 'shorts_docente.html', { uid: 'alu1' });
    check('un alumno ve «solo para el docente»', await p2.evaluate(() => !document.getElementById('sinPermiso').classList.contains('oculto')
      && document.getElementById('contenido').classList.contains('oculto')));
    await c2.close();
  }

  // ---------- Tarjeta del tema ----------
  for (const [estado, texto] of [[null, 'Sin entregar · cierre antes del examen'], ['pendiente', 'En revisión'], ['aprobado', 'Aprobado · en la galería'], ['cambios', 'Para corregir']]) {
    const datos = BASE_DB();
    if (estado) datos[`shorts/alu1_${T}`] = ficha('alu1', T, estado);
    const { page, errores, ctx } = await abrir(b, `tema.html?tema=${T}&theme=${T}`, { datos, viewport: { width: 1150, height: 1300 } });
    await page.waitForTimeout(1500);
    const c = await page.evaluate(() => { const k = document.getElementById('shortCard');
      return { visible: getComputedStyle(k).display !== 'none', st: document.getElementById('statusShort').textContent, cls: k.className,
        antesDelExamen: !!(k.compareDocumentPosition(document.getElementById('examenCard')) & Node.DOCUMENT_POSITION_FOLLOWING) }; });
    check(`tema (${estado || 'sin short'}): tarjeta visible antes del examen con «${texto}»`, c.visible && c.st === texto && c.antesDelExamen
      && c.cls.includes('short-aprobado') === (estado === 'aprobado'), JSON.stringify(c));
    if (estado === 'pendiente') {
      await page.locator('#shortCard').screenshot({ path: path.join(SALIDA, 'short_tarjeta_tema.png') });
      await Promise.all([page.waitForURL(/short\.html/), page.click('#goShort')]);
      check('«Abrir» va a short.html con el tema', page.url().includes(`/short.html?tema=${T}`), page.url());
    }
    check(`tema (${estado || 'sin short'}): sin errores JS`, errores.length === 0, errores.join(' | '));
    await ctx.close();
  }

  await b.close();
  process.exitCode = fin();
}

main_ver_shorts();
