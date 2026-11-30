/*
 * tools/pruebas/ver_prueba_escrita.mjs — prueba escrita para imprimir (prueba_escrita.html).
 *
 * Con Firebase falso (sesión de docente) arma las vistas del tema y revisa:
 *  - el texto sale del material (todas las secciones de content.html, sin emojis);
 *  - 18 preguntas de opción múltiple + 2 abiertas, sin citas {f:…} sin resolver;
 *  - versión B: mismas preguntas, otro orden, sin romper la escalera de niveles;
 *  - la clave coincide con la opción correcta de cada versión y las letras están repartidas;
 *  - páginas A4 (PDF): cuadernillo ≤ 4 caras, hojas de respuestas 1, clave ≤ 2;
 *  - letra Arial 10;
 *  - pie «Profesor Julio A. Lazarte» y sin la dirección de la página (aunque Chrome tenga
 *    activados sus encabezados y pies);
 *  - sin sesión de docente, la página no muestra nada.
 * Guarda los PDF en tools/pruebas/salida/prueba_escrita_<tema>_<vista>.pdf.
 *
 *   node tools/pruebas/ver_prueba_escrita.mjs [tema]     (por defecto etica_aristoteles)
 *
 * Versión: v1.1.0 (2026-11-30) — pie sin la dirección de la página
 * v1.0.0 (2026-11-30)
 */
import fs from 'fs';
import { spawnSync } from 'child_process';
import path from 'path';
import { abrirNavegador, servirRepo, controles, BASE, SALIDA, REPO, STUB_FIREBASE } from './comun.mjs';

const tema = process.argv[2] || 'etica_aristoteles';
const DOCENTE = STUB_FIREBASE.replace('return false;', 'return true;');
const paginasPDF = (buf) => (buf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;

async function main_ver_prueba_escrita() {
  const { check, fin } = controles();
  const banco = JSON.parse(fs.readFileSync(path.join(REPO, 'themes', tema, 'prueba_escrita.json'), 'utf8'));
  const nav = await abrirNavegador();
  const page = await nav.newPage({ viewport: { width: 1100, height: 1400 } });
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  await servirRepo(page, { firebaseJs: DOCENTE });

  const abrir = async (vista) => {
    await page.goto(`${BASE}/prueba_escrita.html?tema=${tema}&vista=${vista}`);
    await page.waitForFunction(() => window.__pruebaEscrita && document.querySelector('#peHoja section'));
  };

  await abrir('cuadernillo-A');
  const d = await page.evaluate(() => {
    const p = window.__pruebaEscrita;
    return { fragmentos: p.fragmentos, A: p.A, B: p.B };
  });
  const secciones = (fs.readFileSync(path.join(REPO, 'themes', tema, 'content.html'), 'utf8').match(/class="study-section/g) || []).length;
  const esperados = banco.fragmentos === 'todos' ? secciones : banco.fragmentos.length;
  check(`texto tomado del material: ${d.fragmentos.length} fragmentos`, d.fragmentos.length === esperados && d.fragmentos.every((f) => f.parrafos.length && f.titulo), `${d.fragmentos.length}/${esperados}`);
  check('títulos sin emojis', d.fragmentos.every((f) => !/\p{Extended_Pictographic}/u.test(f.titulo)), d.fragmentos.map((f) => f.titulo).slice(0, 3).join(' | '));
  const palabras = d.fragmentos.reduce((s, f) => s + f.parrafos.join(' ').replace(/<[^>]+>/g, '').split(/\s+/).length, 0);
  console.log(`   (${palabras} palabras de texto)`);

  check('18 preguntas de opción múltiple y 2 abiertas (19 y 20)', d.A.items.length === 18 && d.A.abiertas.length === 2 && d.A.abiertas.map((a) => a.n).join() === '19,20');
  const texto = await page.textContent('#peHoja');
  check('no quedan citas {f:…} sin resolver', !texto.includes('{f:'));
  check('cita «fragmento N»', /fragmento \d+/.test(texto));

  const ids = (v) => v.items.map((it) => it.id);
  const nivel = Object.fromEntries(banco.preguntas.map((p) => [p.id, p.nivel]));
  check('versión B: mismas preguntas en otro orden', JSON.stringify([...ids(d.B)].sort()) === JSON.stringify([...ids(d.A)].sort()) && ids(d.B).join() !== ids(d.A).join());
  check('versión B: respeta la escalera de niveles (fácil → difícil)', ids(d.B).every((id, i, a) => i === 0 || nivel[a[i - 1]] <= nivel[id]));

  // La letra de la clave corresponde a la opción correcta del banco, en las dos versiones
  const original = Object.fromEntries(banco.preguntas.map((p) => [p.id, p]));
  const LET = 'ABCD';
  const claveOk = [d.A, d.B].every((v) => v.items.every((it) => {
    const p = original[it.id];
    const ok = it.opciones[LET.indexOf(it.correcta)] === p.opciones[p.correcta] && it.opciones.length === 4 && new Set(it.opciones).size === 4;
    return ok && (!p.porque || it.porque.opciones[LET.indexOf(it.porque.correcta)] === p.porque.opciones[p.porque.correcta]);
  }));
  check('la clave coincide con la opción correcta (A y B)', claveOk);
  for (const v of [d.A, d.B]) {
    const letras = v.items.flatMap((it) => [it.correcta, ...(it.porque ? [it.porque.correcta] : [])]);
    const cuenta = Object.fromEntries([...LET].map((l) => [l, letras.filter((x) => x === l).length]));
    check(`versión ${v.version}: respuestas correctas repartidas entre A, B, C y D`, Object.values(cuenta).every((n) => n >= 3), JSON.stringify(cuenta));
  }

  const estilo = await page.evaluate(() => { const s = getComputedStyle(document.querySelector('.pe-texto p')); return { f: s.fontFamily, t: s.fontSize }; });
  check('letra Arial 10', /Arial/.test(estilo.f) && Math.abs(parseFloat(estilo.t) - 13.33) < 0.1, JSON.stringify(estilo));

  // Páginas A4 de cada vista (PDF como lo imprime Chrome)
  const LIMITES = { 'cuadernillo-A': 4, 'cuadernillo-B': 4, 'respuestas-A': 1, 'respuestas-B': 1, clave: 2 };
  for (const [vista, max] of Object.entries(LIMITES)) {
    await abrir(vista);
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
    fs.writeFileSync(path.join(SALIDA, `prueba_escrita_${tema}_${vista}.pdf`), pdf);
    const n = paginasPDF(pdf);
    check(`${vista}: ${n} página(s) A4 (máximo ${max})`, n >= 1 && n <= max);
  }
  // Pie: aunque esté activada la casilla «Encabezados y pies de página» de Chrome, no se imprime la
  // dirección de la página (llevaría al repositorio); sale «Profesor Julio A. Lazarte». Necesita pdftotext.
  const conPie = await page.pdf({ preferCSSPageSize: true, displayHeaderFooter: true });
  const archivoPie = path.join(SALIDA, 'prueba_escrita_pie.pdf');
  fs.writeFileSync(archivoPie, conPie);
  const txt = spawnSync('pdftotext', [archivoPie, '-'], { encoding: 'utf8' });
  if (txt.error) console.log('⏭️  pie: omitido (falta pdftotext)');
  else check('pie: «Profesor Julio A. Lazarte», sin la dirección de la página', /Profesor Julio A\. Lazarte/.test(txt.stdout) && !/https?:|localhost|github/i.test(txt.stdout));
  fs.unlinkSync(archivoPie);

  // La parte 1 (texto) entra en la primera hoja
  await abrir('cuadernillo-A');
  await page.emulateMedia({ media: 'print' });
  await page.screenshot({ path: path.join(SALIDA, 'prueba_escrita_cuadernillo.png'), fullPage: false });
  await page.emulateMedia({ media: 'screen' });
  await abrir('respuestas-A');
  const entra = await page.evaluate(() => [...document.querySelectorAll('.pe-hr')].every((h) => {
    const r = h.getBoundingClientRect(); const p = h.querySelector('.pe-puntaje').getBoundingClientRect();
    return p.bottom <= r.bottom + 0.5 && h.scrollHeight <= h.clientHeight + 1;
  }));
  check('hoja de respuestas: todo entra en su media hoja (recuadro del puntaje visible)', entra);
  await page.locator('.pe-hr').first().screenshot({ path: path.join(SALIDA, 'prueba_escrita_respuestas.png') });

  check('sin errores de JavaScript', errores.length === 0, JSON.stringify(errores.slice(0, 3)));

  // Sin sesión de docente: no se ve nada
  const alumno = await nav.newPage();
  await servirRepo(alumno);
  await alumno.goto(`${BASE}/prueba_escrita.html?tema=${tema}`);
  await alumno.waitForTimeout(800);
  check('un alumno no ve la prueba', await alumno.locator('#peBloqueo').isVisible() && !(await alumno.locator('#peApp').isVisible()));

  await nav.close();
  process.exit(fin());
}

main_ver_prueba_escrita();
