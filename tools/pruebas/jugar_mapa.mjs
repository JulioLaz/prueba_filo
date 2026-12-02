/*
 * tools/pruebas/jugar_mapa.mjs — recorre el mapa conceptual completo y juega los pares.
 *
 * Despliega el árbol, toca cada nodo (clic real), juega el juego de pares (con un error
 * a propósito al principio) y comprueba: todos los nodos visitados, juego completo y lo
 * que se guardaría en Firebase (moduleId = tema, lessonId = 'mapa', score 100).
 *
 * Uso:  node tools/pruebas/jugar_mapa.mjs <tema>
 * Versión: v1.3.0 (2026-12-02) — barra de progreso compacta (una línea, bloques, medalla) y botón «Cómo se juega»
 *   violeta también al volver a entrar con el tutorial ya visto.
 * v1.2.0 (2026-12-02) — un solo botón Expandir/Colapsar Todo que cambia según el estado.
 * v1.1.0 (2026-12-02) — tutorial de la primera vez (aparece con los cuadros y pares reales, «¡A jugar!»
 *   lo cierra) y botón violeta «Cómo se juega» al lado de Colapsar Todo que lo vuelve a abrir.
 * v1.0.0 (2026-11-19)
 */
import { abrirNavegador, servirRepo, controles, temaDeArgs, BASE, SALIDA } from './comun.mjs';

async function main_jugar_mapa() {
  const T = temaDeArgs('node tools/pruebas/jugar_mapa.mjs <tema>');
  const { check, fin } = controles();
  const b = await abrirNavegador();
  const page = await b.newPage({ viewport: { width: 1200, height: 900 } });
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('dialog', (d) => d.dismiss());
  await servirRepo(page);
  await page.goto(`${BASE}/themes/${T}/mapa.html?tema=${T}&theme=${T}`);
  await page.waitForTimeout(3000);

  const carteles = [];
  const cerrarCarteles = async () => {
    const btns = page.locator('button[onclick*="remove()"]');
    for (let i = (await btns.count()) - 1; i >= 0; i--) {
      if (await btns.nth(i).isVisible().catch(() => false)) { carteles.push(await btns.nth(i).innerText()); await btns.nth(i).click(); await page.waitForTimeout(200); }
    }
  };
  check('usa el sistema completo (mapaSystemInstance)', await page.evaluate(() => !!window.mapaSystemInstance));

  // Tutorial de la primera vez y botón «Cómo se juega»
  const tuto = await page.evaluate(() => {
    const t = document.getElementById('tutoMapa');
    const btn = document.getElementById('tutoMapaBtn');
    return { visible: !!t, texto: t?.innerText || '', nodos: document.querySelectorAll('.tree .node[data-title]').length,
      pares: (window.MapaSystemConfig?.gameData || []).length,
      jugar: t ? getComputedStyle(document.getElementById('tutoMapaJugar')).backgroundColor : '',
      boton: btn ? getComputedStyle(btn).backgroundColor : '', alLado: document.getElementById('expandAll')?.nextElementSibling === btn,
      margen: btn ? parseFloat(getComputedStyle(btn).marginLeft) : 0, colapsarOculto: getComputedStyle(document.getElementById('collapseAll')).display === 'none' };
  });
  check('la primera vez aparece el tutorial', tuto.visible);
  check('el tutorial dice los cuadros y pares reales', tuto.texto.includes(`${tuto.nodos} cuadros`) && tuto.texto.includes(`Son ${tuto.pares} pares`), `${tuto.nodos} cuadros, ${tuto.pares} pares`);
  check('«¡A jugar!» violeta', tuto.jugar === 'rgb(128, 90, 213)', tuto.jugar);
  await page.screenshot({ path: `${SALIDA}/mapa_tutorial_${T}.png` });
  await page.click('#tutoMapaJugar'); await page.waitForTimeout(300);
  check('«¡A jugar!» cierra el tutorial', (await page.locator('#tutoMapa').count()) === 0);
  check('botón «Cómo se juega» violeta, al lado de Expandir Todo y con espacio', tuto.boton === 'rgb(128, 90, 213)' && tuto.alLado && tuto.margen >= 8, `${tuto.boton} margen ${tuto.margen}px`);
  check('un solo botón Expandir/Colapsar (Colapsar Todo oculto)', tuto.colapsarOculto);
  const textoExp = () => page.locator('#expandAll').innerText();
  const t0 = await textoExp();
  await page.click('#expandAll'); await page.waitForTimeout(300);
  const t1 = await textoExp();
  await page.click('#expandAll'); await page.waitForTimeout(300);
  const t2 = await textoExp();
  check('el botón cambia: Expandir Todo → Colapsar Todo → Expandir Todo', t0 === 'Expandir Todo' && t1 === 'Colapsar Todo' && t2 === 'Expandir Todo', `${t0} → ${t1} → ${t2}`);
  await page.click('#tutoMapaBtn'); await page.waitForTimeout(300);
  check('«Cómo se juega» vuelve a mostrar el tutorial', (await page.locator('#tutoMapa').count()) === 1);
  await page.click('#tutoMapaJugar'); await page.waitForTimeout(300);
  await page.evaluate(() => window.mapaSystemInstance?.expandAll?.());
  await page.waitForTimeout(500);
  const total = await page.locator('.tree .node[data-title]').count();
  for (let i = 0; i < total; i++) {
    await cerrarCarteles();
    await page.locator('.tree .node[data-title]').nth(i).click({ force: true });
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(2500);
  await cerrarCarteles();
  const mapa = await page.evaluate(() => window.mapaSystemInstance.getProgress());
  check('todos los nodos visitados', mapa.visitedNodes.length === mapa.totalNodes, `${mapa.visitedNodes.length}/${mapa.totalNodes}`);

  await page.evaluate(() => window.mapaSystemInstance.initGame());
  await page.waitForTimeout(800);
  const terminos = await page.evaluate(() => [...document.querySelectorAll('#termsGrid .card')].map((c) => c.dataset.term));
  const sel = (t) => t.replace(/"/g, '\\"');
  await page.locator('#termsGrid .card').nth(0).click();
  await page.locator(`#definitionsGrid .card:not([data-term="${sel(terminos[0])}"])`).first().click();
  await page.waitForTimeout(300);
  for (const t of terminos) {
    await page.locator(`#termsGrid .card[data-term="${sel(t)}"]`).click();
    await page.waitForTimeout(100);
    await page.locator(`#definitionsGrid .card[data-term="${sel(t)}"]`).click();
    await page.waitForTimeout(350);
    await cerrarCarteles();
  }
  await page.waitForTimeout(3500);
  const juego = await page.evaluate(() => window.mapaSystemInstance.getGameStats());
  check(`juego de pares completo (${juego.totalPairs} pares)`, juego.completed && juego.matchedPairs === juego.totalPairs, JSON.stringify(juego));
  const saves = await page.evaluate(() => window.__saves || []);
  const ultimo = saves.at(-1) || {};
  check('se guarda en Firebase: tema, mapa, 100%', ultimo.moduleId === T && ultimo.lessonId === 'mapa' && ultimo.score === 100, JSON.stringify({ guardados: saves.length, score: ultimo.score }));
  // Barra de progreso compacta y botón al volver a entrar (tutorial ya visto)
  const hud = await page.evaluate(() => {
    const p = document.getElementById('scoring-panel');
    return { alto: p ? Math.round(p.getBoundingClientRect().height) : 0, mapa: document.getElementById('map-count')?.innerText,
      juego: document.getElementById('game-count')?.innerText, medalla: document.getElementById('final-score')?.className };
  });
  check('barra de progreso compacta (una línea) con mapa y juego completos y medalla de oro',
    hud.alto > 0 && hud.alto <= 64 && /^(\d+)\/\1$/.test(hud.mapa) && /^(\d+)\/\1$/.test(hud.juego) && /oro/.test(hud.medalla), JSON.stringify(hud));
  await page.reload(); await page.waitForTimeout(2500);
  const vuelta = await page.evaluate(() => {
    const b = document.getElementById('tutoMapaBtn');
    return { tuto: !!document.getElementById('tutoMapa'), color: getComputedStyle(b).backgroundColor, margen: parseFloat(getComputedStyle(b).marginLeft),
      mapa: document.getElementById('map-count')?.innerText };
  });
  check('al volver a entrar no hay tutorial y «Cómo se juega» sigue violeta con espacio', !vuelta.tuto && vuelta.color === 'rgb(128, 90, 213)' && vuelta.margen >= 8, JSON.stringify(vuelta));
  check('sin errores JS', errores.length === 0, JSON.stringify(errores.slice(0, 3)));
  console.log('Carteles cerrados:', JSON.stringify(carteles));
  await page.screenshot({ path: `${SALIDA}/mapa_${T}.png` });
  await b.close();
  process.exit(fin());
}

main_jugar_mapa();
