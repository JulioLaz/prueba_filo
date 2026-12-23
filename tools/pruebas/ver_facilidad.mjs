/*
 * tools/pruebas/ver_facilidad.mjs — etapa 1 de facilidad de uso (inicio y página del tema),
 * con Firebase simulado y progreso de prueba.
 *
 * Comprueba:
 *  - inicio: filtros en dos renglones (unidades / resto); «Tema N de M» en las tarjetas de las
 *    unidades; el proyecto de cierre al final de la Unidad 2 y de la Unidad 3 («Cierre de la
 *    Unidad N»), los dos en «Proyectos» y una sola vez cada uno en «Todo»;
 *  - «Seguí donde quedaste»: el último tema trabajado con su actividad pendiente; si el tema ya
 *    está aprobado, el tema siguiente; sin sesión, el último tema abierto; botón violeta que
 *    lleva al tema;
 *  - página del tema: «Tu avance» y la siguiente actividad arriba, tarjeta resaltada, «Abrir»
 *    abre esa actividad; examen como siguiente paso cuando todo llega al mínimo;
 *  - obras entre *asteriscos* en cursiva (sin asteriscos a la vista);
 *  - compu y celular sin desborde horizontal; sin errores JS.
 *
 * Uso:  node tools/pruebas/ver_facilidad.mjs
 * Versión: v1.2.0 (2026-12-23) — los filtros visibles siguen en dos renglones (el de categorías de los
 *   relatos está oculto hasta elegir «Relatos»)
 * v1.1.0 (2026-12-20) — «Continuar» abre directamente la actividad que falta (la caza), no el hub
 * v1.0.1 (2026-12-16) — entre «Seguí donde quedaste» y los filtros puede ir la franja del álbum
 * v1.0.0 (2026-12-16)
 */
import path from 'path';
import { abrirNavegador, servirRepo, controles, BASE, SALIDA, STUB_FIREBASE, STUB_FIRESTORE, STUB_FUNCTIONS, STUB_AUTH } from './comun.mjs';

const VIOLETA = 'rgb(128, 90, 213)';

// Firebase simulado: getDocs devuelve window.__progreso filtrado por los where() de la consulta
const GET_DOCS = `export async function getDocs(q){
     const lista = (window.__progreso || []).filter((d) => (q?.f || []).every((w) => d[w.c] === w.v));
     const docs = lista.map((d) => ({ id: d.uid + '_' + d.moduleId + '_' + d.lessonId, data: () => d }));
     return { docs, size: docs.length, empty: !docs.length, forEach: (fn) => docs.forEach(fn) };
   }`;
const VACIO = 'export async function getDocs(){ return { docs: [], forEach(){} }; }';
const FIREBASE = STUB_FIREBASE.replace(VACIO, GET_DOCS);
// El hub (tema.html) consulta con el Firestore de gstatic: también filtra window.__progreso
const FIRESTORE = STUB_FIRESTORE.replace(VACIO, GET_DOCS);
const gstatic = (url) => (url.includes('firestore') ? FIRESTORE : url.includes('functions') ? STUB_FUNCTIONS
  : url.includes('firebase-app') ? 'export function initializeApp(){ return {}; } export function getApp(){ return {}; }' : STUB_AUTH);
// El Firebase falso no trae todo lo que usa el login del inicio: esos errores no son de la app
const propios = (errores) => errores.filter((e) => !/does not provide an export named/.test(e));
const SIN_SESION = FIREBASE.replace("export const auth={currentUser:{uid:'alu1'}};", 'export const auth={currentUser:null};');

const ahora = Date.now();
const doc = (moduleId, lessonId, score, minutos) => ({ uid: 'alu1', moduleId, lessonId, score, bestScore: score,
  timeSpentSeconds: 120, updatedAt: new Date(ahora - minutos * 60000).toISOString() });
// Ética de Aristóteles a medio hacer (lo último), Origen tocado hace dos días
const EN_CURSO = [doc('origen', 'material', 50, 3000), doc('etica_aristoteles', 'material', 100, 10), doc('etica_aristoteles', 'caza', 30, 5)];
// Ética de Aristóteles aprobada (todas las actividades ≥ 60 y examen 7)
const APROBADO = ['material', 'caza', 'video', 'cruci', 'quiz', 'mapa'].map((a) => doc('etica_aristoteles', a, 70, 5))
  .concat([doc('etica_aristoteles', 'examen', 70, 4)]);
// Actividades al mínimo pero sin examen
const SIN_EXAMEN = ['material', 'caza', 'video', 'cruci', 'quiz', 'mapa'].map((a) => doc('etica_aristoteles', a, 65, 5));

async function abrir(b, url, { progreso = [], viewport = { width: 1280, height: 900 }, sinSesion = false, local = null } = {}) {
  const ctx = await b.newContext({ viewport });
  const page = await ctx.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  await page.addInitScript(([p, l]) => {
    window.__progreso = p;
    try { if (l) localStorage.setItem('filosofia.inicio.ultimoTema', l); sessionStorage.setItem('sinSesion.etica_aristoteles', '1'); } catch {}
  }, [progreso, local]);
  await servirRepo(page, { firebaseJs: sinSesion ? SIN_SESION : FIREBASE, gstatic });
  await page.goto(`${BASE}/${url}`);
  await page.waitForTimeout(2500);
  return { page, errores, ctx };
}

async function filtrar(page, filtro) {
  await page.click(`.filter-btn[data-filter="${filtro}"]`);
  await page.waitForTimeout(400);
  return page.$$eval('.theme-card', (cs) => cs.map((c) => ({ id: c.dataset.themeId, orden: c.querySelector('.theme-orden')?.textContent.trim() || '' })));
}

async function main_ver_facilidad() {
  const { check, fin } = controles();
  const b = await abrirNavegador();

  // ---------- Inicio con un tema a medio hacer ----------
  for (const [nombre, viewport] of [['compu', { width: 1280, height: 900 }], ['celu', { width: 390, height: 844 }]]) {
    const { page, errores, ctx } = await abrir(b, 'index.html', { progreso: EN_CURSO, viewport });
    // Solo los renglones visibles: el de categorías de los relatos aparece solo con «Relatos» (2026-12-23)
    const filas = await page.$$eval('.filter-buttons', (fs) => fs.filter((f) => !f.hidden).map((f) => f.className));
    check(`${nombre}: filtros en dos renglones`, filas.length === 2 && filas[0].includes('filtros-unidades') && filas[1].includes('filtros-otros'), filas.join(' | '));
    const seguir = await page.$eval('#seguir-tema', (e) => ({ texto: e.textContent.replace(/\s+/g, ' ').trim(),
      fondo: getComputedStyle(e.querySelector('.seguir-btn')).backgroundColor, antesDeFiltros: !!e.nextElementSibling?.matches('.search-container, #album-resumen') })).catch(() => null);
    check(`${nombre}: «Seguí donde quedaste» con el último tema y su actividad pendiente`,
      seguir && /Seguí donde quedaste/.test(seguir.texto) && /te falta: Caza de conceptos/.test(seguir.texto) && seguir.fondo === VIOLETA && seguir.antesDeFiltros,
      JSON.stringify(seguir));
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
    check(`${nombre}: sin desborde horizontal`, ancho <= viewport.width, String(ancho));
    await page.screenshot({ path: path.join(SALIDA, `facilidad_inicio_${nombre}.png`) });

    if (nombre === 'compu') {
      const u2 = await filtrar(page, 'UNIDAD_II');
      check('Unidad 2: «Tema N de M» y el proyecto al final', u2.at(-1)?.id === 'proyecto_T2' && u2.at(-1).orden === 'Cierre de la Unidad 2'
        && u2[0].orden === `Tema 1 de ${u2.length - 1}` && u2.at(-2).orden === `Tema ${u2.length - 1} de ${u2.length - 1}`, JSON.stringify(u2));
      const u3 = await filtrar(page, 'UNIDAD_III');
      check('Unidad 3: el Proyecto Final al final', u3.at(-1)?.id === 'proyecto_T3' && u3.at(-1).orden === 'Cierre de la Unidad 3'
        && u3.filter((t) => t.id.startsWith('proyecto')).length === 1, JSON.stringify(u3.map((t) => t.id)));
      const u1 = await filtrar(page, 'UNIDAD_I');
      check('Unidad 1: sin proyecto', !u1.some((t) => t.id.startsWith('proyecto')) && u1[1]?.orden === `Tema 2 de ${u1.length}`, JSON.stringify(u1.map((t) => t.orden)));
      const pr = await filtrar(page, 'PROYECTO_TRIMESTRAL');
      check('Proyectos: los dos', pr.map((t) => t.id).join() === 'proyecto_T2,proyecto_T3', JSON.stringify(pr));
      const todo = await filtrar(page, 'all');
      check('Todo: cada proyecto una sola vez', todo.filter((t) => t.id === 'proyecto_T2').length === 1 && todo.filter((t) => t.id === 'proyecto_T3').length === 1);
      // El botón abre directamente la actividad que falta (pasa por el hub con ?ir=siguiente)
      await page.click('#seguir-tema .seguir-btn');
      await page.waitForURL(/caza_conceptos\.html\?tema=etica_aristoteles/, { timeout: 10000 }).catch(() => {});
      check('«Continuar» abre la actividad que falta (caza)', page.url().includes('caza_conceptos.html?tema=etica_aristoteles'), page.url());
    }
    check(`${nombre}: sin errores JS`, propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }

  // ---------- Inicio con el tema aprobado: propone el siguiente ----------
  {
    const { page, errores, ctx } = await abrir(b, 'index.html', { progreso: APROBADO });
    const texto = await page.$eval('#seguir-tema', (e) => e.textContent.replace(/\s+/g, ' ')).catch(() => '');
    const siguiente = await page.evaluate(() => { const u = AVAILABLE_THEMES.filter((t) => t.difficulty === 'UNIDAD_III');
      return u[u.findIndex((t) => t.id === 'etica_aristoteles') + 1].title; });
    check('tema aprobado: propone el tema siguiente', /¡Aprobaste/.test(texto) && texto.includes(`Próximo tema: ${siguiente}`), texto);
    check('aprobado: sin errores JS', propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }

  // ---------- Inicio sin sesión: el último tema abierto en el dispositivo ----------
  {
    const { page, errores, ctx } = await abrir(b, 'index.html', { sinSesion: true, local: 'sartre' });
    const texto = await page.$eval('#seguir-tema', (e) => e.textContent.replace(/\s+/g, ' ')).catch(() => '');
    check('sin sesión: «Volvé a» el último tema abierto', /Volvé a/.test(texto) && /Sartre/i.test(texto), texto);
    const { page: p2, ctx: c2 } = await abrir(b, 'index.html', { sinSesion: true });
    check('sin sesión y sin historial: no hay cartel', !(await p2.$('#seguir-tema')));
    check('sin sesión: sin errores JS', propios(errores).length === 0, propios(errores).join(' | '));
    await c2.close();
    await ctx.close();
  }

  // ---------- Página del tema ----------
  for (const [nombre, viewport] of [['compu', { width: 1280, height: 900 }], ['celu', { width: 390, height: 844 }]]) {
    const { page, errores, ctx } = await abrir(b, 'tema.html?tema=etica_aristoteles', { progreso: EN_CURSO, viewport });
    const sp = await page.$eval('#siguientePaso', (e) => ({ visible: getComputedStyle(e).display !== 'none', titulo: e.querySelector('#spTitulo').textContent,
      detalle: e.querySelector('#spDetalle').textContent, fondo: getComputedStyle(e.querySelector('#spIr')).backgroundColor,
      antesDeTarjetas: !!e.nextElementSibling?.matches('section.grid') }));
    check(`hub ${nombre}: avance y siguiente actividad arriba`, sp.visible && /Tu avance: \d+%/.test(sp.titulo) && sp.detalle === 'Caza de conceptos'
      && sp.fondo === VIOLETA && sp.antesDeTarjetas, JSON.stringify(sp));
    const resaltada = await page.$$eval('.card.act-siguiente', (cs) => cs.map((c) => c.querySelector('.btn-primary')?.id));
    check(`hub ${nombre}: la tarjeta de la caza queda resaltada`, resaltada.join() === 'goCaza', resaltada.join());
    const hero = await page.$eval('.hero', (e) => ({ texto: e.textContent, em: [...e.querySelectorAll('em')].map((x) => x.textContent) }));
    check(`hub ${nombre}: obras en cursiva, sin asteriscos`, !hero.texto.includes('*') && hero.em.includes('Ética a Nicómaco'), JSON.stringify(hero.em));
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
    check(`hub ${nombre}: sin desborde horizontal`, ancho <= viewport.width, String(ancho));
    await page.screenshot({ path: path.join(SALIDA, `facilidad_hub_${nombre}.png`) });
    if (nombre === 'compu') {
      await page.click('#spIr');
      await page.waitForURL(/caza_conceptos\.html/, { timeout: 5000 }).catch(() => {});
      check('hub: «Abrir» abre la caza', page.url().includes('caza_conceptos.html'), page.url());
    }
    check(`hub ${nombre}: sin errores JS`, propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }
  {
    const { page, errores, ctx } = await abrir(b, 'tema.html?tema=etica_aristoteles', { progreso: SIN_EXAMEN });
    const det = await page.textContent('#spDetalle');
    const resaltada = await page.$$eval('.card.act-siguiente', (cs) => cs.map((c) => c.id));
    check('hub: con todo al mínimo, el siguiente paso es el examen', /Examen con Aristóteles/.test(det) && resaltada.join() === 'examenCard', `${det} | ${resaltada}`);
    check('hub examen: sin errores JS', propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }
  {
    const { page, errores, ctx } = await abrir(b, 'tema.html?tema=etica_aristoteles', { progreso: APROBADO });
    const sp = await page.$eval('#siguientePaso', (e) => ({ det: e.querySelector('#spDetalle').textContent, boton: getComputedStyle(e.querySelector('#spIr')).display }));
    check('hub: tema aprobado, sin siguiente paso', /Tema aprobado/.test(sp.det) && sp.boton === 'none' && !(await page.$('.card.act-siguiente')), JSON.stringify(sp));
    check('hub aprobado: sin errores JS', propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }

  await b.close();
  process.exitCode = fin();
}

main_ver_facilidad();
