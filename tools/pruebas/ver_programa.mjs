/*
 * tools/pruebas/ver_programa.mjs — prueba del programa vigente (programa.html).
 *
 * En compu y en celular comprueba:
 *  - el inicio tiene el botón violeta «Programa AAAA» en la cabecera (AAAA = año de
 *    programa/vigente.js), visible sin sesión, y lleva a programa.html;
 *  - la página muestra ese año en el título, la cabecera, «Año», la fundamentación y el taller,
 *    y no quedan años viejos en el texto (salvo la bibliografía y el pie de derechos);
 *  - la sección de Orientación vocacional y su fila en la evaluación;
 *  - el programa carga sin errores de JavaScript ni archivos faltantes, sin desborde;
 *  - tiene las tres unidades con sus 21 temas (7 + 7 + 7), los dos proyectos y el taller;
 *  - los temas del programa son los de la app (tarjetas de js/main.js) y viceversa;
 *  - botones violetas sin emojis: «Volver al inicio», «Descargar PDF» e «Imprimir»;
 *  - «Descargar PDF» apunta a programa/programa_filosofia_AAAA.pdf, que existe, es el único PDF
 *    del programa (solo el vigente) y no es más viejo que programa.html ni que vigente.js;
 *  - al imprimir no salen los botones; pie de derechos de autor.
 *
 * Uso:  node tools/pruebas/ver_programa.mjs
 * Versión: v1.1.0 (2026-12-16) — año desde programa/vigente.js, solo el PDF vigente, vocacional.
 * v1.0.0 (2026-12-16) — programa 2026.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { abrirNavegador, servirRepo, controles, BASE } from './comun.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PANTALLAS = [['compu', { width: 1280, height: 800 }], ['celu', { width: 390, height: 780 }]];
const VIOLETA = 'rgb(128, 90, 213)';
const EMOJI = /\p{Extended_Pictographic}/u;
const ANIO = Number(fs.readFileSync(path.join(REPO, 'programa/vigente.js'), 'utf8').match(/anio:\s*(\d{4})/)[1]);

async function main_ver_programa() {
  const { check, fin } = controles();
  const nav = await abrirNavegador();

  // Temas de la app: tarjetas de las tres unidades en js/main.js (sin las comentadas)
  const main = fs.readFileSync(path.join(REPO, 'js/main.js'), 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
  const unidades = { UNIDAD_I: 0, UNIDAD_II: 0, UNIDAD_III: 0 };
  const titulosApp = [];
  for (const m of main.matchAll(/title:\s*['"]([^'"]+)['"][\s\S]*?difficulty:\s*['"](UNIDAD_I{1,3})['"]/g)) {
    if (m[0].includes('id:', 10)) continue;
    unidades[m[2]]++;
    titulosApp.push(m[1]);
  }

  for (const [pantalla, viewport] of PANTALLAS) {
    // Inicio: botón del programa
    const ini = await nav.newPage({ viewport });
    await servirRepo(ini);
    await ini.goto(`${BASE}/index.html`);
    await ini.waitForTimeout(2000);
    const boton = await ini.evaluate(() => {
      const a = document.querySelector('header a[href="programa.html"]');
      if (!a) return null;
      const r = a.getBoundingClientRect();
      return { texto: a.textContent.trim(), fondo: getComputedStyle(a).backgroundColor, visible: r.width > 0 && r.height > 0 };
    });
    check(`${pantalla}: el inicio tiene el botón «Programa ${ANIO}» violeta y visible sin sesión`,
      boton && boton.visible && boton.texto === `Programa ${ANIO}` && boton.fondo === VIOLETA, JSON.stringify(boton));
    if (boton) {
      await Promise.all([ini.waitForURL(/programa\.html/), ini.click('header a[href="programa.html"]')]);
      check(`${pantalla}: el botón abre programa.html`, ini.url().endsWith('/programa.html'));
    }
    await ini.close();

    // Programa
    const page = await nav.newPage({ viewport });
    const errores = [];
    page.on('pageerror', (e) => errores.push('JS: ' + e.message));
    page.on('response', (r) => { if (r.status() >= 400 && r.url().includes('localhost')) errores.push('404: ' + r.url()); });
    await servirRepo(page);
    await page.goto(`${BASE}/programa.html`);
    await page.waitForTimeout(2000);
    const d = await page.evaluate(() => {
      const filas = (u) => [...document.querySelectorAll('table.temas')][u]?.querySelectorAll('tbody tr, tr:not(:first-child)') || [];
      const temas = [...document.querySelectorAll('table.temas tr')].map((tr) => tr.children[0]?.textContent.trim())
        .filter((t) => /^\d\.\d$/.test(t));
      const titulos = [...document.querySelectorAll('table.temas tr')].filter((tr) => /^\d\.\d$/.test(tr.children[0]?.textContent.trim()))
        .map((tr) => tr.children[1].textContent.trim());
      const botones = [...document.querySelectorAll('.barra .btn-violeta')].map((b) => ({ texto: b.textContent.trim(), fondo: getComputedStyle(b).backgroundColor }));
      const pdf = document.querySelector('.barra a[download]')?.getAttribute('href');
      const texto = document.body.innerText;
      // Texto sin la bibliografía ni el pie de derechos (ahí hay años de otras fechas)
      const clon = document.body.cloneNode(true);
      clon.querySelectorAll('.derechos-pie, [data-derechos]').forEach((n) => n.remove());
      const bib = [...clon.querySelectorAll('h3')].find((h) => /BIBLIOGRAF/.test(h.textContent));
      while (bib && bib.nextSibling) bib.nextSibling.remove();
      const anios = [...clon.textContent.matchAll(/\b20\d\d\b/g)].map((m) => Number(m[0]));
      return {
        titulo: document.title, anios,
        cabecera: document.querySelector('.cabecera h2')?.textContent.trim(),
        celdasAnio: [...document.querySelectorAll('.anio')].map((e) => e.textContent.trim()),
        vocacional: /ORIENTACIÓN VOCACIONAL FILOSÓFICA/.test(texto) && /tercer trimestre/.test(texto)
          && [...document.querySelectorAll('table.t tr')].some((tr) => /^Orientación vocacional/.test(tr.children[0]?.textContent.trim()) && /Complementario/.test(tr.textContent)),
        dialogosProyecto: /Diálogos con IA para preparar los proyectos/.test(texto),
        ancho: document.documentElement.scrollWidth, temas, titulos, botones, pdf,
        u1: temas.filter((t) => t.startsWith('1.')).length, u2: temas.filter((t) => t.startsWith('2.')).length, u3: temas.filter((t) => t.startsWith('3.')).length,
        proyectos: /Proyecto final — Unidad II/.test(texto) && /Proyecto final — Unidad III/.test(texto),
        taller: /TALLER DE CIERRE/.test(texto),
        derechos: !!document.querySelector('[data-derechos]'),
        metas: !!document.querySelector('meta[name="author"]') && !!document.querySelector('meta[name="copyright"]'),
        filas: filas(0).length,
      };
    });
    check(`${pantalla}: carga sin errores de JavaScript ni archivos faltantes`, errores.length === 0, errores.join(' | '));
    check(`${pantalla}: sin desborde horizontal`, d.ancho <= viewport.width + 1, `${d.ancho}px`);
    check(`${pantalla}: Unidades I, II y III con 7 temas cada una`, d.u1 === 7 && d.u2 === 7 && d.u3 === 7, `${d.u1}/${d.u2}/${d.u3}`);
    check(`${pantalla}: proyectos de las Unidades II y III y taller de cierre`, d.proyectos && d.taller);
    check(`${pantalla}: el año ${ANIO} en el título, la cabecera y los textos`,
      d.titulo === `Programa de Filosofía ${ANIO}` && d.cabecera === `PLANIFICACIÓN ANUAL · ${ANIO}`
      && d.celdasAnio.length >= 4 && d.celdasAnio.every((a) => a === String(ANIO)), JSON.stringify([d.titulo, d.cabecera, d.celdasAnio]));
    check(`${pantalla}: no quedan años viejos en el texto (fuera de la bibliografía)`, d.anios.every((a) => a === ANIO), d.anios.join(','));
    check(`${pantalla}: Orientación vocacional (3.er trimestre) y su fila en la evaluación`, d.vocacional);
    check(`${pantalla}: estrategias: diálogos con IA para preparar los proyectos`, d.dialogosProyecto);
    check(`${pantalla}: botones violetas sin emojis (Volver, Descargar PDF, Imprimir)`,
      d.botones.length === 3 && d.botones.every((b) => b.fondo === VIOLETA && !EMOJI.test(b.texto))
      && d.botones.map((b) => b.texto).join('|') === 'Volver al inicio|Descargar PDF|Imprimir', JSON.stringify(d.botones));
    check(`${pantalla}: pie de derechos y metas de autor`, d.derechos && d.metas);

    if (pantalla === 'compu') {
      // Los temas del programa son los de la app
      const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z ]/g, '').split(' ').filter((w) => w.length > 4);
      const enApp = (t) => titulosApp.some((a) => { const wa = norm(a); const wt = norm(t); return wt.filter((w) => wa.includes(w)).length >= Math.min(2, wt.length); });
      const faltan = d.titulos.filter((t) => !enApp(t));
      check('los temas del programa son tarjetas de la app', faltan.length === 0, faltan.join(' | '));
      check('la app tiene 21 temas en las tres unidades, como el programa',
        unidades.UNIDAD_I === 7 && unidades.UNIDAD_II === 7 && unidades.UNIDAD_III === 7, JSON.stringify(unidades));

      // PDF descargable
      const fp = path.join(REPO, d.pdf || '-');
      const existe = !!d.pdf && fs.existsSync(fp);
      check(`«Descargar PDF» baja el programa ${ANIO}`, d.pdf === `programa/programa_filosofia_${ANIO}.pdf`, d.pdf);
      const pdfs = fs.readdirSync(path.join(REPO, 'programa')).filter((f) => f.endsWith('.pdf'));
      check('solo está publicado el PDF del programa vigente', pdfs.length === 1, pdfs.join(', '));
      check('«Descargar PDF» apunta a un PDF que existe', existe && fs.readFileSync(fp).subarray(0, 4).toString() === '%PDF', d.pdf);
      const resp = await page.evaluate(async (u) => { const r = await fetch(u); return { ok: r.ok, tipo: r.headers.get('content-type') }; }, d.pdf);
      check('el PDF se descarga desde la página', resp.ok && resp.tipo === 'application/pdf', JSON.stringify(resp));
      if (existe) {
        const nuevo = Math.max(...['programa.html', 'programa/vigente.js'].map((f) => fs.statSync(path.join(REPO, f)).mtimeMs));
        const viejo = fs.statSync(fp).mtimeMs + 1000 < nuevo;
        check('el PDF está al día con programa.html (si no: node tools/programa/generar_pdf.mjs)', !viejo);
      }

      // Al imprimir no salen los botones
      await page.emulateMedia({ media: 'print' });
      const barra = await page.evaluate(() => getComputedStyle(document.querySelector('.barra')).display);
      check('al imprimir no salen los botones', barra === 'none', barra);
    }
    await page.close();
  }
  await nav.close();
  process.exit(fin());
}

main_ver_programa();
