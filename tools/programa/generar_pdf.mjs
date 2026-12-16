/*
 * tools/programa/generar_pdf.mjs — genera el PDF descargable del programa.
 *
 * Abre programa.html como en la web publicada (con el servidor simulado de las pruebas),
 * lo imprime en A4 con el pie «Prof. Julio A. Lazarte · … · Pág. N» y lo guarda en
 * programa/programa_filosofia_2026.pdf, que es lo que baja el botón «Descargar PDF».
 * Correrlo cada vez que se cambia programa.html, y subir el PDF con git.
 *
 * Uso (desde la raíz del repo):  node tools/programa/generar_pdf.mjs
 * Versión: v1.0.0 (2026-12-16)
 */
import path from 'path';
import { fileURLToPath } from 'url';
import { abrirNavegador, servirRepo, BASE } from '../pruebas/comun.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SALIDA = path.join(RAIZ, 'programa', 'programa_filosofia_2026.pdf');

async function main_generar_pdf_programa() {
  const nav = await abrirNavegador();
  const page = await nav.newPage();
  await servirRepo(page);
  await page.goto(`${BASE}/programa.html`);
  await page.waitForTimeout(1500);
  await page.pdf({
    path: SALIDA,
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: '<div style="font-size:8px;color:#999;width:100%;text-align:center">'
      + 'Prof. Julio A. Lazarte · Filosofía 6.º año · Esc. Amado Juri · Tucumán · Pág. <span class="pageNumber"></span></div>',
    margin: { top: '1.5cm', bottom: '1.6cm', left: '1.5cm', right: '1.5cm' },
  });
  await nav.close();
  console.log(`PDF generado: ${path.relative(RAIZ, SALIDA)}`);
}

main_generar_pdf_programa();
