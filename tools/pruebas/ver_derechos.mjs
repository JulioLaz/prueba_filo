/*
 * tools/pruebas/ver_derechos.mjs — aviso de derechos de autor (js/derechos.js) en las páginas.
 *
 * Abre las páginas principales (con sesión, Firebase falso) en compu y en celular y revisa:
 *  - que esté el pie «© 2023–<año> Julio Alberto Lazarte. Todos los derechos reservados.»;
 *  - que se pueda ver (al final de la página o, si la página entra justo en la pantalla,
 *    flotante abajo a la derecha);
 *  - que el pie flotante no tape botones, enlaces ni campos de texto;
 *  - que estén las metas author y copyright;
 *  - que no haya errores de JavaScript nuevos.
 * Guarda capturas en tools/pruebas/salida/derechos_<pagina>_<pantalla>.png.
 *
 *   node tools/pruebas/ver_derechos.mjs
 *
 * Versión: v1.4.0 (2026-12-23) — suma el taller «Pensar la política» (politica/politica.html)
 * v1.3.0 (2026-12-23) — suma los relatos (relatos/relato.html)
 * v1.2.0 (2026-12-16) — suma la asistencia (asistencia.html)
 * v1.1.0 (2026-12-16) — suma el programa (programa.html)
 * v1.0.0 (2026-12-05)
 */
import path from 'path';
import { abrirNavegador, servirRepo, controles, BASE, SALIDA } from './comun.mjs';

const PAGINAS = [
  ['inicio', 'index.html'],
  ['tema', 'tema.html?tema=platon&theme=platon'],
  ['material', 'themes/platon/content.html'],
  ['quiz', 'quiz.html?tema=platon'],
  ['caza', 'caza_conceptos.html?tema=dualismo_platonico&theme=dualismo_platonico'],
  ['crucigrama', 'crossword.html?tema=platon&theme=platon'],
  ['mapa', 'themes/platon/mapa.html?tema=platon&theme=platon'],
  ['linea', 'linea.html?tema=linea_tiempo&modo=ordenar'],
  ['chat', 'dialogo/chat.html?tema=platon'],
  ['examen', 'dialogo/examen.html?tema=platon'],
  ['vocacional', 'dialogo/chat_vocacional.html'],
  ['resumen', 'resumen_tema.html?tema=platon'],
  ['prueba_escrita', 'prueba_escrita.html?tema=platon'],
  ['programa', 'programa.html'],
  ['asistencia', 'asistencia.html'],
  ['relato', 'relatos/relato.html?r=giges'],
  ['taller política', 'politica/politica.html'],
];
const PANTALLAS = [['compu', { width: 1280, height: 800 }], ['celu', { width: 390, height: 780 }]];

async function main_ver_derechos() {
  const { check, fin } = controles();
  const nav = await abrirNavegador();
  for (const [nombre, url] of PAGINAS) {
    for (const [pantalla, viewport] of PANTALLAS) {
      const page = await nav.newPage({ viewport });
      const errores = [];
      page.on('pageerror', (e) => errores.push(e.message));
      await servirRepo(page);
      await page.goto(`${BASE}/${url}`);
      await page.waitForTimeout(2500);
      const d = await page.evaluate(() => {
        const pie = document.querySelector('[data-derechos]') || document.getElementById('app-footer');
        const metas = !!document.querySelector('meta[name="author"][content="Julio Alberto Lazarte"]')
          && !!document.querySelector('meta[name="copyright"]');
        if (!pie) return { pie: false, metas };
        pie.scrollIntoView({ block: 'end' });
        const r = pie.getBoundingClientRect();
        const cs = getComputedStyle(pie);
        const visible = r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'
          && r.bottom <= innerHeight + 1 && r.top >= 0;
        const flotante = pie.classList.contains('flotante');
        // ¿tapa algo que se toca? (solo importa si flota)
        let tapa = [];
        if (flotante) {
          tapa = [...document.querySelectorAll('button, a, input, textarea, select, [role="button"]')]
            .filter((el) => {
              const b = el.getBoundingClientRect();
              const cs2 = getComputedStyle(el);
              if (!b.width || !b.height || cs2.visibility === 'hidden' || cs2.display === 'none') return false;
              return b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top;
            }).map((el) => el.id || el.className || el.tagName).slice(0, 3);
        }
        return { pie: true, metas, texto: pie.textContent.trim(), visible, flotante, tapa };
      });
      const et = `${nombre} (${pantalla})`;
      check(`${et}: tiene el pie de derechos`, d.pie && /Julio Alberto Lazarte\. Todos los derechos reservados\./.test(d.texto || ''), d.texto);
      check(`${et}: el pie se ve`, d.visible, d.flotante ? 'flotante' : 'al final');
      if (d.flotante) check(`${et}: el pie flotante no tapa botones`, d.tapa.length === 0, JSON.stringify(d.tapa));
      check(`${et}: metas author y copyright`, d.metas);
      const propios = errores.filter((e) => !/does not provide an export named/.test(e));
      check(`${et}: sin errores de JavaScript`, propios.length === 0, JSON.stringify(propios.slice(0, 2)));
      await page.screenshot({ path: path.join(SALIDA, `derechos_${nombre}_${pantalla}.png`) });
      await page.close();
    }
  }
  await nav.close();
  fin();
}

main_ver_derechos();
