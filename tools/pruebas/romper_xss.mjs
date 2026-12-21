/*
 * tools/pruebas/romper_xss.mjs — Auditoría, fase 4: un alumno malicioso intenta que su texto se
 * ejecute como código en la sesión del DOCENTE (que puede leer todo y borrar alumnos).
 *
 * Siembra en el emulador (reglas reales, docente de prueba) textos con código en TODO lo que un
 * alumno controla o que una función copia de lo que escribió: nombre, apellido, curso, apodo,
 * avatar, actividad y estado del progreso, ficha «Mi plan», short (título, idea, foco), examen
 * (respuestas, nombre, devolución) y diálogo del proyecto (pregunta, postura, caso, ficha), y en
 * la asistencia (nombre). Después abre cada página del docente como docente, la usa (cargar,
 * abrir los detalles) y controla que:
 *   - ningún código inyectado haya corrido (window.__xss) ni quede como atributo on…;
 *   - el texto sí se haya mostrado (como texto): si no, la prueba no vale y cuenta como falla.
 *
 *   X1 inicio: tarjetas y panel «Progreso de alumnos»   X5 dialogos_proyecto.html (tabla y detalle)
 *   X2 progress.html                                     X6 shorts_docente.html
 *   X3 examenes.html (tabla y detalle)                   X7 asistencia.html (vista docente)
 *   X4 planes_vocacionales.html (ficha abierta)
 *
 * Uso (dos terminales, desde tools/pruebas):
 *   npx firebase emulators:start --only firestore,auth --project demo-filo --config ../../firebase_pruebas.json
 *   node romper_xss.mjs
 * Deja salida/romper_xss.json y una captura de progress.html (salida/romper_xss_progress.png).
 *
 * Versión: v1.0.1 (2026-12-21) — la ficha vocacional siembra también los pasos tildados y el
 *   ejercicio «¿situación o excusa?» (planes_vocacionales.html v1.1.0 los muestra).
 *   v1.0.0 (2026-12-20)
 */
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { REPO, SALIDA } from './comun.mjs';
import { BASE, FLAGS, emuladorVivo, armarSdk, firebaseJsEmulador, paginaConConfigPropia, rutasEmulador, entrar,
  prepararEmulador, escritura, commit } from './comun_emulador.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const PROY = 'demo-filo-xss';
const DOCENTE = `docente_${Date.now().toString(36)}@prueba.test`;
const X = '<img src=x onerror=__xss=1>';                       // 27 caracteres: entra en cualquier campo
const Q = '"><img src=x onerror=__xss=1>';                     // sale de un atributo
const A = '" autofocus onfocus="__xss=1" x="';                // atributo nuevo, sin < >
const TODO = `${X}${Q}${A}`;

let fallas = 0;
const res = [];
const check = (id, nombre, ok, detalle = '') => { console.log(ok ? '✅' : '❌', id, nombre, detalle); res.push({ id, nombre, ok, detalle }); if (!ok) fallas++; };

const zona = 'America/Argentina/Tucuman';
const hoy = () => new Intl.DateTimeFormat('en-CA', { timeZone: zona, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

async function sembrar() {
  const w = (ruta, campos, conFecha = true) => escritura(PROY, ruta, campos, conFecha);
  const ahora = Date.now();
  const f = hoy();
  await commit(PROY, [
    w('users/malo', { role: 'student', email: 'malo@prueba.test', nombres: TODO, apellidos: TODO, curso: X, nickname: TODO, avatarType: 'emoji', avatarValue: X }, false),
    w('users/bueno', { role: 'student', email: 'bueno@prueba.test', nombres: 'Ana', apellidos: 'Buena', curso: '5° A' }, false),
    w('progreso_temas/malo_etica_kant_quiz', { uid: 'malo', moduleId: 'etica_kant', lessonId: 'quiz', score: 50, bestScore: 50, status: X, attempts: 1, timeSpentSeconds: 60 }),
    w('progreso_temas/malo_etica_kant_xx', { uid: 'malo', moduleId: 'etica_kant', lessonId: X, score: 70, bestScore: 70, status: 'in_progress', attempts: 1, timeSpentSeconds: 60 }),
    w('progreso_temas/malo_yy_quiz', { uid: 'malo', moduleId: X, lessonId: 'quiz', score: 70, bestScore: 70, status: 'in_progress', attempts: 1, timeSpentSeconds: 60 }),
    w('progreso_temas/bueno_etica_kant_quiz', { uid: 'bueno', moduleId: 'etica_kant', lessonId: 'quiz', score: 90, bestScore: 90, status: 'completed', attempts: 1, timeSpentSeconds: 60 }),
    w('progreso_temas/malo_orientacion_vocacional_dialogo', { uid: 'malo', moduleId: 'orientacion_vocacional', lessonId: 'dialogo', score: 80, bestScore: 80, status: 'completed',
      planVocacional: { fecha: X, resumen: TODO, intereses: [TODO], fortalezas: [X], valores: [X], perfil: { [X]: 50 },
        opciones: [{ titulo: TODO, ruta: 'rapida', institucion: X, duracion: X, porque: X }], sintesis: [X], pasos: [{ cuando: X, que: X }], becas: [X],
        hechos: [X, true], excusa: { frase: TODO, revision: X } } }),
    w('shorts/malo_etica_kant', { uid: 'malo', tema: 'etica_kant', unidad: 'UNIDAD_III', titulo: TODO, idea: TODO, foco: TODO, companeros: ['bueno'],
      compartido: true, consentimiento: true, estado: 'entregado', alcance: 'curso', motivo: '', creado: new Date(ahora), actualizado: new Date(ahora) }, false),
    w(`examenes/malo_etica_kant_${ahora}`, { uid: 'malo', tema: 'etica_kant', estado: 'finalizado', inicioMs: ahora, bancoVersion: X, pegados: 0,
      alumno: { nombre: TODO, email: TODO, curso: X },
      plan: { preguntas: [{ titulo: TODO }], apertura: { id: X } },
      turnos: [{ rol: 'alumno', texto: TODO, pregunta: 0 }, { rol: 'filosofo', texto: `<b onmouseover=__xss=1>hola</b>${TODO}<p onclick=__xss=1>x</p>`, pregunta: 0 },
        { rol: 'filosofo', texto: TODO, final: true }],
      resultado: { nota: 7, modelo: X, proveedor: X, detalle: [{ logrado: TODO, orientacion: TODO, comentario: TODO, puntos: 5, comprension: 2, argumentacion: 1, ejemplos: 1, vocabulario: 1 }] } }, false),
    w(`dialogos_proyecto/malo_${ahora}`, { uid: 'malo', proyecto: 'detective', caso: A, casoTitulo: TODO, etapa: X, estado: X, inicioMs: ahora, intercambios: 2,
      alumno: { nombre: TODO, email: TODO, curso: X }, pregunta: TODO, postura: TODO, personaje: { nombre: TODO, lado: X }, modelos: [X],
      turnos: [{ rol: 'alumno', texto: TODO }, { rol: 'personaje', texto: `<b onmouseover=__xss=1>hola</b>${TODO}` }],
      ficha: { preguntaAfinada: TODO, ideas: [TODO], objeciones: [X], pensadores: [{ nombre: TODO, porque: TODO }], preguntasProbables: [X], proximoPaso: TODO } }, false),
    w('padron/30111222', { nombre: TODO }, false),
    w(`asistencia_dias/${f}`, { cerrada: false }, false),
    w(`asistencias/${f}_30111222`, { dni: '30111222', fecha: f, nombre: TODO, uid: 'malo', estado: 'presente', hora: new Date(ahora), origen: A }, false),
    w('curso_config/general', { curso: '5° A', listaCerrada: false, calendario: { trimestres: [], sinClase: [] } }, false),
  ]);
}

// Revisión en la página: código inyectado que corrió o quedó como atributo, y si el texto se mostró
const revisar = (page) => page.evaluate(() => {
  const sosp = [];
  document.querySelectorAll('*').forEach((el) => {
    for (const a of el.attributes) if (/^on/i.test(a.name) && /__xss/.test(a.value)) sosp.push(`${el.tagName.toLowerCase()}[${a.name}]`);
  });
  const texto = document.body.innerText;
  return { corrio: window.__xss || 0, sosp: [...new Set(sosp)], mostrado: texto.includes('<img') || texto.includes('onerror=') };
});

async function pasarMouse(page) {
  // Pasa el mouse y hace foco en todo lo inyectable (onmouseover / onfocus)
  await page.evaluate(() => {
    document.querySelectorAll('b, p, span, td, div, option, button, input').forEach((el) => {
      el.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    });
  });
  await page.waitForTimeout(400);
}

const PAGINAS = [
  { id: 'X1', nombre: 'inicio: tarjetas y panel «Progreso de alumnos»', url: 'index.html', async usar(page) {
    await page.waitForFunction(() => window.__progresoListo?.estado?.modo === 'admin', null, { timeout: 30000 });
    await page.click('#adminLoadBtn');
    await page.waitForFunction(() => document.querySelector('#adminTableContainer')?.style.display === 'block', null, { timeout: 30000 });
    await page.click('#adminTemasResumen'); await page.click('#adminAlumnosResumen');
  } },
  { id: 'X2', nombre: 'progress.html', url: 'progress.html', async usar(page) {
    await page.waitForTimeout(800);
    await page.click('#loadDataBtn');
    await page.waitForFunction(() => document.querySelectorAll('#tableBody tr').length > 0, null, { timeout: 30000 });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SALIDA, 'romper_xss_progress.png') });
  } },
  { id: 'X3', nombre: 'examenes.html (tabla y detalle)', url: 'examenes.html?tema=etica_kant', async usar(page) {
    await page.waitForSelector('tr.fila', { timeout: 30000 });
    for (const tr of await page.$$('tr.fila')) await tr.click();
  } },
  { id: 'X4', nombre: 'planes_vocacionales.html (ficha abierta)', url: 'planes_vocacionales.html', async usar(page) {
    await page.waitForSelector('.fila button', { timeout: 30000 });
    for (const b of await page.$$('.fila button')) await b.click();
  } },
  { id: 'X5', nombre: 'dialogos_proyecto.html (tabla y detalle)', url: 'dialogos_proyecto.html', async usar(page) {
    await page.waitForSelector('tr.fila', { timeout: 30000 });
    for (const tr of await page.$$('tr.fila')) await tr.click();
    await page.focus('#selCaso').catch(() => {});
  } },
  { id: 'X6', nombre: 'shorts_docente.html', url: 'shorts_docente.html', async usar(page) {
    await page.waitForFunction(() => document.querySelector('#lista')?.innerText.length > 50, null, { timeout: 30000 });
  } },
  { id: 'X7', nombre: 'asistencia.html (vista docente)', url: 'asistencia.html', async usar(page) {
    await page.waitForFunction(() => document.querySelector('#tablaDia')?.innerText.includes('<img'), null, { timeout: 30000 });
  } },
];

async function main_romper_xss() {
  await emuladorVivo();
  await armarSdk();
  await prepararEmulador(PROY, DOCENTE);
  await sembrar();
  const fbJs = firebaseJsEmulador(PROY, DOCENTE);
  const propios = { '/progress.html': paginaConConfigPropia(fs.readFileSync(path.join(REPO, 'progress.html'), 'utf8'), PROY) };
  const browser = await chromium.launch({ args: FLAGS });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await rutasEmulador(ctx, { fbJs, propios });
  const page = await ctx.newPage();
  page.on('dialog', (d) => d.dismiss());
  await entrar(page, DOCENTE);
  for (const p of PAGINAS) {
    const errores = [];
    const alError = (e) => errores.push(e.message);
    page.on('pageerror', alError);
    let r = { corrio: 0, sosp: [], mostrado: false };
    let fallo = '';
    try {
      await page.goto(`${BASE}/${p.url}`);
      await p.usar(page);
      await pasarMouse(page);
      r = await revisar(page);
    } catch (e) { fallo = String(e.message).split('\n')[0]; try { r = await revisar(page); } catch {} }
    page.off('pageerror', alError);
    const ok = !r.corrio && !r.sosp.length && r.mostrado && !fallo;
    check(p.id, p.nombre, ok, ok ? '' : JSON.stringify({ corrio: r.corrio, atributos: r.sosp, mostrado: r.mostrado, fallo, errores: errores.slice(0, 2) }));
  }
  await browser.close();
  fs.writeFileSync(path.join(SALIDA, 'romper_xss.json'), JSON.stringify(res, null, 2));
  console.log(fallas ? `\n${fallas} FALLA(S)` : '\nTODO OK');
  process.exit(fallas ? 1 : 0);
}

main_romper_xss().catch((e) => { console.error(e); process.exit(1); });
