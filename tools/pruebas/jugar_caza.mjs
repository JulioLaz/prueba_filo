/*
 * tools/pruebas/jugar_caza.mjs — juega la caza de conceptos completa de un tema.
 *
 * Encuentra todos los conceptos de cada nivel (como un alumno, con clics reales),
 * avanza hasta el último y comprueba: resumen final con 100%, pantalla no bloqueada,
 * lo que se guardaría en Firebase (moduleId = tema, lessonId = 'caza', score 100),
 * el avance que lee el hub (sessionStorage) y el botón "Resumen para la carpeta".
 * Se juega sin micrófono (el cartel del concepto se cierra con "Cerrar").
 *
 * Uso:  node tools/pruebas/jugar_caza.mjs <tema>     (tarda ~1 minuto por tema)
 * Versión: v1.5.0 (2026-12-18) — «Continuar» en el cartel de párrafo superado (motor v2.5, sin cierre automático).
 * v1.4.0 (2026-12-18) — sin micrófono (motor v2.3: si no, graba la lectura).
 * v1.3.0 (2026-12-18) — motor v2.1: espera «Entendido» de cada definición (tiempos
 *   acortados con window.__cazaEscalaTiempo).
 * v1.2.0 (2026-12-18) — motor v2.0: espera los segundos de lectura de cada párrafo,
 *   contesta «Completá la frase» al terminar cada uno y los 3 toques errados bloquean 2 s antes
 *   de iluminar la ayuda (la ventana «Cómo se juega» se da por vista).
 * v1.1.0 (2026-11-19) — en el párrafo 2 comprueba la ayuda: 3 toques errados
 *   iluminan un concepto oculto pendiente (motor v1.3).
 */
import { abrirNavegador, servirRepo, controles, temaDeArgs, BASE, SALIDA } from './comun.mjs';

async function main_jugar_caza() {
  const T = temaDeArgs('node tools/pruebas/jugar_caza.mjs <tema>');
  const { check, fin } = controles();
  const b = await abrirNavegador();
  const page = await b.newPage({ viewport: { width: 420, height: 900 } });
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('dialog', (d) => d.dismiss());
  // Sin reconocimiento de voz: el cartel del concepto se cierra con "Cerrar"
  await page.addInitScript(() => { Object.defineProperty(window, 'webkitSpeechRecognition', { value: undefined }); delete window.SpeechRecognition; Object.defineProperty(navigator, 'mediaDevices', { value: undefined });
    localStorage.setItem('filosofia.caza.ayuda', '1'); window.__cazaEscalaTiempo = 0.05; });
  await servirRepo(page);
  await page.goto(`${BASE}/caza_conceptos.html?tema=${T}&theme=${T}`);
  await page.waitForTimeout(12000);

  const bloqueada = () => page.evaluate(() => document.body.classList.contains('modal-open'));
  const esperarLectura = () => page.waitForFunction(() => !document.getElementById('paragraph').classList.contains('leyendo'), null, { timeout: 15000 });
  // «Completá la frase» al terminar el párrafo: elige la opción correcta
  const responderFrase = async () => {
    await page.waitForSelector('#caza-frase:not([hidden]) .caza-opc[data-ok="1"]', { timeout: 6000 });
    await page.click('#caza-frase .caza-opc[data-ok="1"]');
    await page.waitForSelector('#caza-frase', { state: 'hidden', timeout: 5000 });
  };
  const encontrar = async (n) => {
    await esperarLectura();
    for (let k = 0; k < n; k++) {
      const key = await page.evaluate(() => {
        const hechos = new Set([...document.querySelectorAll('#paragraph .token.correct')].map((t) => t.dataset.key));
        const t = [...document.querySelectorAll('#paragraph .token[data-correct="1"]')].find((x) => !hechos.has(x.dataset.key));
        return t && t.dataset.key;
      });
      if (!key) break;
      await page.locator(`#paragraph .token[data-key="${key}"]`).first().click();
      await page.waitForSelector('#close-meaning:not([disabled])', { timeout: 8000 });
      await page.click('#close-meaning');
      await page.waitForTimeout(800);
    }
  };

  // v1.5.0: el cartel «¡Párrafo superado!» ya no se cierra solo: se toca «Continuar»
  const continuar = async () => {
    await page.waitForSelector('#meaning-sheet.open.modo-parrafo', { timeout: 8000 });
    const t = await page.textContent('#close-meaning');
    if (t !== 'Continuar') check('el cartel del párrafo tiene «Continuar»', false, t);
    await page.click('#close-meaning');
    await page.waitForTimeout(600);
  };

  const niveles = await page.evaluate(() => window.CONCEPT_HUNT_CONFIG.levels.map((l) => l.concepts.length));
  check(`carga ${niveles.length} niveles`, niveles.length > 0, niveles.join('/'));
  for (let i = 0; i < niveles.length - 1; i++) {
    if (i === 1) {
      const errados = page.locator('#paragraph .token:not([data-correct])');
      await esperarLectura();
      for (let k = 0; k < 3; k++) { await errados.nth(k + 1).click(); await page.waitForTimeout(250); }
      await page.waitForTimeout(2400);
      const ayuda = await page.$$eval('#paragraph .ayuda-caza', (ts) => ts.map((t) => t.className + ' ' + t.textContent));
      check('nivel 2: 3 errores iluminan un concepto oculto que falta', ayuda.length === 1 && ayuda[0].includes('hidden-concept'), JSON.stringify(ayuda));
    }
    await encontrar(niveles[i]);
    await responderFrase();
    await continuar();
    check(`nivel ${i + 1}: pantalla desbloqueada tras cerrar el cartel`, !(await bloqueada()));
    await page.click('#next-btn');
    await page.waitForTimeout(500);
  }
  await encontrar(niveles.at(-1));
  await responderFrase();
  await continuar();
  await page.waitForTimeout(1200);

  const total = niveles.reduce((a, n) => a + n, 0);
  check('último nivel: aparece el resumen final', await page.locator('#summary-dialog').isVisible().catch(() => false));
  const prog = await page.locator('#summary-progress').innerText().catch(() => '');
  check('el resumen muestra 100% y actividad completa', prog.includes('100%') && prog.includes('completa'), prog);
  check('la pantalla no queda bloqueada', !(await bloqueada()));
  const saves = await page.evaluate(() => window.__saves || []);
  const ultimo = saves.at(-1) || {};
  check('se guarda en Firebase: tema, caza, 100%', ultimo.moduleId === T && ultimo.lessonId === 'caza' && ultimo.score === 100, JSON.stringify({ guardados: saves.length, score: ultimo.score }));
  const ss = await page.evaluate((t) => JSON.parse(sessionStorage.getItem(`tema.${t}.caza`) || '{}'), T);
  check('el hub recibe found/total reales', ss.found === total && ss.total === total, JSON.stringify({ found: ss.found, total: ss.total }));
  await page.screenshot({ path: `${SALIDA}/caza_${T}.png` });
  await page.click('#summary-resumen');
  await page.waitForTimeout(1200);
  check('"Resumen para la carpeta" abre resumen_conceptos.html', page.url().includes(`resumen_conceptos.html?tema=${T}`), page.url());
  check('sin errores JS', errores.length === 0, JSON.stringify(errores.slice(0, 3)));
  await b.close();
  process.exit(fin());
}

main_jugar_caza();
