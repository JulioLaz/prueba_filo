/*
 * tools/pruebas/romper_paginas.mjs — Auditoría, fase 4: intentar romper las páginas del alumno con
 * datos raros, direcciones inválidas y el almacenamiento del navegador roto (Firebase simulado).
 *
 *   P1  progreso con datos raros (puntaje texto, null, 1e9, -50, «abc»; tiempo 1e12; actividad y
 *       tema que no existen; fecha basura) → el inicio carga, avances entre 0 y 100 %, sin NaN
 *   P2  lo mismo en el hub del tema (tema.html)
 *   P3  localStorage con JSON roto en TODAS las claves que la app usa → todo carga igual
 *   P4  almacenamiento bloqueado (como con «Bloquear todas las cookies»: leer localStorage tira error).
 *       LÍMITE CONOCIDO, no cuenta como falla: así tampoco sobrevive la sesión de Firebase entre páginas
 *       (el alumno queda sin sesión en cada página), y arreglarlo pide tocar todas las páginas. Se informa
 *       con ⚠️ para no dar por bueno algo que no anda.
 *   P5  tema.html con un tema que no existe → mensaje, no página en blanco ni error
 *   P6  código en la dirección (tema=<img onerror>) → no se ejecuta en ninguna página
 *   P7  actividades con tema que no existe o «../» (cuestionario, caza, crucigrama, examen, resúmenes)
 *       → sin errores sin atrapar y con algo de texto en pantalla
 *   P8  sessionStorage roto (copia del último guardado que usa el hub)
 * Cada página: sin errores de JavaScript sin atrapar (pageerror) y con contenido visible.
 *
 *   node tools/pruebas/romper_paginas.mjs
 * Deja salida/romper_paginas.json y la captura salida/romper_tema_inexistente.png.
 *
 * Versión: v1.0.0 (2026-12-20)
 */
import fs from 'fs';
import path from 'path';
import { abrirNavegador, servirRepo, BASE, SALIDA, STUB_FIREBASE, STUB_FIRESTORE, STUB_FUNCTIONS, STUB_AUTH } from './comun.mjs';

const VACIO = 'export async function getDocs(){ return { docs: [], forEach(){} }; }';
const GET_DOCS = `export async function getDocs(q){
     const lista = (window.__progreso || []).filter((d) => (q?.f || []).every((w) => d[w.c] === w.v));
     const docs = lista.map((d, i) => ({ id: 'doc' + i, data: () => d }));
     return { docs, size: docs.length, empty: !docs.length, forEach: (fn) => docs.forEach(fn) };
   }`;
const FIREBASE = STUB_FIREBASE.replace(VACIO, GET_DOCS);
const FIRESTORE = STUB_FIRESTORE.replace(VACIO, GET_DOCS);
const gstatic = (url) => (url.includes('firestore') ? FIRESTORE : url.includes('functions') ? STUB_FUNCTIONS
  : url.includes('firebase-app') ? 'export function initializeApp(){ return {}; } export function getApp(){ return {}; }' : STUB_AUTH);
// Errores del Firebase simulado (no trae todo): no son de la app
const propios = (errores) => errores.filter((e) => !/does not provide an export named|is not a function.*(signIn|createUser|getRedirect)/.test(e));

const T = 'etica_aristoteles';
const RAROS = [
  { uid: 'alu1', moduleId: T, lessonId: 'quiz', score: '85', bestScore: 'abc', attempts: 'x', timeSpentSeconds: 1e12, updatedAt: 'basura' },
  { uid: 'alu1', moduleId: T, lessonId: 'caza', score: null, bestScore: null, timeSpentSeconds: -500 },
  { uid: 'alu1', moduleId: T, lessonId: 'material', score: 1e9, bestScore: 1e9, timeSpentSeconds: 'mucho', updatedAt: null },
  { uid: 'alu1', moduleId: T, lessonId: 'mapa', score: -50, bestScore: -50, updatedAt: { raro: true } },
  { uid: 'alu1', moduleId: T, lessonId: 'examen', score: 'diez', bestScore: 1e9 },
  { uid: 'alu1', moduleId: T, lessonId: 'no_existe', score: 100, bestScore: 100 },
  { uid: 'alu1', moduleId: 'tema_borrado', lessonId: 'quiz', score: 100, bestScore: 100 },
  { uid: 'alu1', moduleId: T },
  { uid: 'alu1' },
];

let fallas = 0;
let limites = 0;
const res = [];
const check = (id, nombre, ok, detalle = '') => { console.log(ok ? '✅' : '❌', id, nombre, detalle); res.push({ id, nombre, ok, detalle }); if (!ok) fallas++; };
const limite = (id, nombre, ok, detalle = '') => { console.log(ok ? '✅' : '⚠️ ', id, nombre, ok ? '' : `LÍMITE CONOCIDO ${detalle}`); res.push({ id, nombre, ok, limiteConocido: !ok, detalle }); if (!ok) limites++; };

const PAGINAS_TEMA = [`index.html`, `tema.html?tema=${T}&theme=${T}`, `quiz.html?tema=${T}&theme=${T}`, `caza_conceptos.html?tema=${T}&theme=${T}`,
  `crossword.html?tema=${T}&theme=${T}`, `resumen_tema.html?tema=${T}`];

async function abrir(b, url, { progreso = [], antes = null, espera = 2500 } = {}) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('dialog', (d) => d.dismiss());
  await page.addInitScript(([p]) => { window.__progreso = p; }, [progreso]);
  if (antes) await page.addInitScript(antes);
  await servirRepo(page, { firebaseJs: FIREBASE, gstatic });
  await page.goto(`${BASE}/${url}`);
  await page.waitForTimeout(espera);
  const estado = await page.evaluate(() => ({ xss: window.__xss || 0, texto: (document.body?.innerText || '').trim().length,
    nan: /\bNaN\b|Infinity|undefined%/.test(document.body?.innerText || '') }));
  return { page, ctx, errores: propios(errores), ...estado };
}

async function main_romper_paginas() {
  const b = await abrirNavegador();

  // P1 inicio con datos raros
  {
    const r = await abrir(b, 'index.html', { progreso: RAROS });
    const avances = await r.page.$$eval('.theme-card [data-stat="avance"]', (xs) => xs.map((x) => x.textContent.trim()));
    const minutos = await r.page.$$eval('.theme-card [data-stat="tiempo"]', (xs) => xs.map((x) => x.textContent.trim()));
    const fuera = avances.filter((a) => a !== '—' && !(/^\d+%$/.test(a) && parseInt(a, 10) <= 100));
    const minRaros = minutos.filter((m) => !/^~?\d+$/.test(m));
    check('P1', 'inicio con progreso de datos raros', !r.errores.length && !r.nan && !fuera.length && !minRaros.length && avances.length > 10,
      JSON.stringify({ errores: r.errores.slice(0, 2), nan: r.nan, fuera, minutosRaros: minRaros.slice(0, 3) }));
    await r.ctx.close();
  }
  // P2 hub con datos raros
  {
    const r = await abrir(b, `tema.html?tema=${T}&theme=${T}`, { progreso: RAROS, espera: 3500 });
    const pct = await r.page.evaluate(() => [...document.body.innerText.matchAll(/(-?\d+(?:[.,]\d+)?)\s?%/g)].map((m) => Number(m[1].replace(',', '.'))));
    const fuera = pct.filter((n) => !(n >= 0 && n <= 100));
    check('P2', 'hub del tema con progreso de datos raros', !r.errores.length && !r.nan && !fuera.length && r.texto > 200,
      JSON.stringify({ errores: r.errores.slice(0, 2), nan: r.nan, fuera: fuera.slice(0, 5) }));
    await r.ctx.close();
  }
  // P3 localStorage con JSON roto: primero se usan las páginas para que la app cree sus claves
  {
    const ctx = await b.newContext();
    const page = await ctx.newPage();
    await page.addInitScript(([p]) => { window.__progreso = p; }, [RAROS.slice(0, 1)]);
    await servirRepo(page, { firebaseJs: FIREBASE, gstatic });
    for (const u of PAGINAS_TEMA) { await page.goto(`${BASE}/${u}`); await page.waitForTimeout(1500); }
    const claves = await page.evaluate(() => Object.keys(localStorage));
    await ctx.close();
    const extra = ['filo.pendiente.alu1_etica_aristoteles_quiz.x1', 'filosofia.vitrina.alu1', 'filosofia.logros.alu1', 'filosofia.inicio.filtro',
      'filosofia.inicio.ultimoTema', 'admin.vistaAlumno', `filosofia.caza.partida.${T}`, 'filosofia.caza.ayuda', 'tutorialMapa.visto', 'filosofia-quiz-progress'];
    const todas = [...new Set([...claves, ...extra])];
    const malos = [];
    for (const basura of ['{no es json', 'null', '[1,2', '"texto"']) {
      for (const u of PAGINAS_TEMA) {
        const r = await abrir(b, u, { progreso: RAROS.slice(0, 1), antes: `(() => { try { for (const k of ${JSON.stringify(todas)}) localStorage.setItem(k, ${JSON.stringify(basura)}); } catch {} })()` });
        if (r.errores.length || r.texto < 50) malos.push({ u, basura, errores: r.errores.slice(0, 2), texto: r.texto });
        await r.ctx.close();
      }
    }
    check('P3', `localStorage con JSON roto (${todas.length} claves × 4 valores × ${PAGINAS_TEMA.length} páginas)`, !malos.length, JSON.stringify(malos.slice(0, 3)));
  }
  // P4 localStorage bloqueado
  {
    const malos = [];
    const bloquear = `(() => { for (const n of ['localStorage', 'sessionStorage']) {
      try { Object.defineProperty(window, n, { configurable: true, get() { throw new DOMException('bloqueado', 'SecurityError'); } }); } catch {} } })()`;
    for (const u of PAGINAS_TEMA) {
      const r = await abrir(b, u, { progreso: RAROS.slice(0, 1), antes: bloquear });
      if (r.errores.length || r.texto < 50) malos.push({ u, errores: r.errores.slice(0, 2), texto: r.texto });
      await r.ctx.close();
    }
    limite('P4', `almacenamiento bloqueado (${PAGINAS_TEMA.length} páginas)`, !malos.length, `${malos.length} páginas con error: ${malos.map((m) => m.u.split('?')[0]).join(', ')}`);
  }
  // P5 tema que no existe
  {
    const r = await abrir(b, 'tema.html?tema=no_existe&theme=no_existe', { espera: 3500 });
    const texto = await r.page.evaluate(() => document.body.innerText);
    await r.page.screenshot({ path: path.join(SALIDA, 'romper_tema_inexistente.png') });
    check('P5', 'tema.html con un tema que no existe: avisa', !r.errores.length && /no (existe|se encontr|está disponible)|inexistente|no encontrado/i.test(texto),
      JSON.stringify({ errores: r.errores.slice(0, 2), inicio: texto.slice(0, 160).replace(/\s+/g, ' ') }));
    await r.ctx.close();
  }
  // P6 código en la dirección
  {
    const malo = encodeURIComponent('<img src=x onerror=__xss=1>');
    const corridos = [];
    for (const u of ['tema.html', 'quiz.html', 'caza_conceptos.html', 'crossword.html', 'resumen_tema.html', 'dialogo/examen.html', 'short.html']) {
      const r = await abrir(b, `${u}?tema=${malo}&theme=${malo}`, { espera: 2000 });
      const attr = await r.page.evaluate(() => [...document.querySelectorAll('*')].some((el) => [...el.attributes].some((a) => /^on/i.test(a.name) && /__xss/.test(a.value))));
      if (r.xss || attr) corridos.push(u);
      await r.ctx.close();
    }
    check('P6', 'código en la dirección (tema=<img onerror>) no se ejecuta (7 páginas)', !corridos.length, JSON.stringify(corridos));
  }
  // P7 actividades con tema inexistente o «../»
  {
    const malos = [];
    for (const tema of ['no_existe', '../../functions', '']) {
      for (const u of ['quiz.html', 'caza_conceptos.html', 'crossword.html', 'dialogo/examen.html', 'resumen_tema.html', 'resumen_cuestionario.html']) {
        const r = await abrir(b, `${u}?tema=${encodeURIComponent(tema)}&theme=${encodeURIComponent(tema)}`, { espera: 2000 });
        if (r.errores.length || r.texto < 20) malos.push({ u, tema, errores: r.errores.slice(0, 2), texto: r.texto });
        await r.ctx.close();
      }
    }
    check('P7', 'actividades con tema inexistente, vacío o «../» (18 combinaciones)', !malos.length, JSON.stringify(malos.slice(0, 4)));
  }
  // P8 sessionStorage roto
  {
    const malos = [];
    const romper = `(() => { try { sessionStorage.setItem('tema.${T}.progress', '{roto'); sessionStorage.setItem('tema_actual', '{roto'); } catch {} })()`;
    for (const u of PAGINAS_TEMA) {
      const r = await abrir(b, u, { progreso: RAROS.slice(0, 1), antes: romper });
      if (r.errores.length || r.texto < 50) malos.push({ u, errores: r.errores.slice(0, 2) });
      await r.ctx.close();
    }
    check('P8', 'sessionStorage roto', !malos.length, JSON.stringify(malos.slice(0, 3)));
  }

  await b.close();
  fs.writeFileSync(path.join(SALIDA, 'romper_paginas.json'), JSON.stringify(res, null, 2));
  console.log(fallas ? `\n${fallas} FALLA(S)` : `\nTODO OK${limites ? ` (${limites} límite conocido)` : ''}`);
  process.exit(fallas ? 1 : 0);
}

main_romper_paginas().catch((e) => { console.error(e); process.exit(1); });
