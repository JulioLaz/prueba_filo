/*
 * tools/pruebas/jugar_quiz.mjs — juega el cuestionario completo de un tema (como alumno).
 *
 * Comprueba el motor (js/quiz-engine.js) y el guardado, con reloj simulado:
 *  - carga sin pantalla de error, con el título del tema y el contador 1/N;
 *  - cada pregunta muestra primero una pista no vacía y después 5 opciones distintas;
 *  - en el primer intento, al errar NO se revela la correcta;
 *  - si se acaba el tiempo, cuenta como incorrecta y pasa a la siguiente;
 *  - resultados: porcentaje, correctas y revisión con una fila por pregunta;
 *  - guardado en Firebase (moduleId = tema, lessonId = 'quiz') con el porcentaje final;
 *  - el material de estudio se abre en la ventana con todas las secciones como texto
 *    (sin micrófono, barras ni verificaciones);
 *  - «Reintentar» empieza de nuevo y muestra el intento 2; «Volver» lleva al tema;
 *  - en celular, las opciones no se salen de la pantalla.
 *
 * Uso:  node tools/pruebas/jugar_quiz.mjs <tema>
 * Versión: v1.0.0 (2026-12-14)
 */
import { abrirNavegador, servirRepo, controles, temaDeArgs, BASE, SALIDA } from './comun.mjs';

async function main_jugar_quiz() {
  const T = temaDeArgs('node tools/pruebas/jugar_quiz.mjs <tema>');
  const { check, fin } = controles();
  const b = await abrirNavegador();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('dialog', (d) => d.dismiss());
  await servirRepo(page);
  await page.clock.install();
  // sin sesión en sessionStorage el aviso de sesión no aparece (el stub tiene usuario)
  await page.goto(`${BASE}/quiz.html?tema=${T}&theme=${T}`);
  for (let i = 0; i < 40; i++) {   // reloj simulado: avanzar hasta que se muestre el cuestionario
    await page.clock.runFor(500);
    await page.waitForTimeout(150);
    if (await page.evaluate(() => !document.getElementById('quiz-container').classList.contains('hidden'))) break;
  }

  const estado = () => page.evaluate(() => ({
    error: !document.getElementById('error-screen').classList.contains('hidden'),
    quiz: !document.getElementById('quiz-container').classList.contains('hidden'),
    contador: document.getElementById('question-counter').textContent,
    intento: document.getElementById('attempts').textContent,
    titulo: document.getElementById('theme-title').textContent,
  }));
  let e = await estado();
  check('carga sin error y muestra el cuestionario', e.quiz && !e.error, JSON.stringify(e));
  const N = await page.evaluate(() => currentTheme.questions.length);
  check(`contador 1/${N} e intento 1`, e.contador === `1/${N}` && e.intento === '1', JSON.stringify(e));
  check('título del tema', e.titulo.length > 5, e.titulo);

  // Material dentro del cuestionario
  await page.click('#help-btn');
  await page.clock.runFor(1500);
  await page.waitForTimeout(400);
  const mat = await page.evaluate(() => ({
    visible: getComputedStyle(document.getElementById('material-modal')).display !== 'none',
    texto: document.getElementById('modal-body').innerText.length,
    fallo: /No se pudo cargar/.test(document.getElementById('modal-body').innerText),
    secciones: document.querySelectorAll('#modal-body .study-section').length,
    ocultas: [...document.querySelectorAll('#modal-body .study-section')].filter((s) => s.offsetHeight === 0).length,
    controles: document.querySelectorAll('#modal-body .mic-button, #modal-body .comprehension-check, #modal-body script').length,
  }));
  const secReales = await page.evaluate(async (T) => (await (await fetch(`themes/${T}/content.html`)).text()).match(/class="study-section/g)?.length || 0, T);
  check('el material se abre en la ventana', mat.visible && mat.texto > 500 && !mat.fallo, JSON.stringify(mat));
  check(`el material muestra las ${secReales} secciones, sin micrófono ni verificaciones`, mat.secciones === secReales && mat.ocultas === 0 && mat.controles === 0, JSON.stringify(mat));
  await page.click('#close-modal');

  // Jugar: la 2.ª mal, la 3.ª por tiempo agotado, el resto bien
  const pistasVacias = [], opcionesMal = [];
  let reveladaAlErrar = false;
  for (let i = 0; i < N; i++) {
    const pista = (await page.locator('#help-text').innerText()).trim();
    if (pista.length < 3) pistasVacias.push(i + 1);
    await page.click('#show-question-btn');
    await page.waitForTimeout(50);
    const ops = await page.locator('#answers-container .answer-btn').allInnerTexts();
    if (ops.length < 4 || new Set(ops).size !== ops.length) opcionesMal.push(`${i + 1}:${ops.length}`);
    if (i === 1) {
      await page.evaluate(() => [...document.querySelectorAll('#answers-container .answer-btn')].find((b) => b !== currentCorrectButton).click());
      reveladaAlErrar = await page.evaluate(() => currentCorrectButton.classList.contains('correct'));
      await page.clock.runFor(2500);
    } else if (i === 2) {
      const lim = await page.evaluate(() => currentTheme.timeLimit);
      await page.clock.runFor(lim * 1000 + 2600);
    } else {
      await page.evaluate(() => currentCorrectButton.click());
      await page.clock.runFor(2500);
    }
    await page.waitForTimeout(30);
  }
  check('cada pregunta tiene una pista', pistasVacias.length === 0, pistasVacias.join(','));
  check('cada pregunta tiene opciones distintas', opcionesMal.length === 0, opcionesMal.join(' '));
  check('en el intento 1, al errar no se revela la correcta', !reveladaAlErrar);

  await page.clock.runFor(1500);
  await page.waitForTimeout(300);
  const esperado = Math.round(((N - 2) / N) * 100);
  const res = await page.evaluate(() => ({
    visible: !document.getElementById('results-phase').classList.contains('hidden'),
    pct: document.getElementById('final-score').textContent,
    ok: document.getElementById('correct-answers').textContent,
  }));
  check(`resultados: ${esperado}% y ${N - 2}/${N}`, res.visible && res.pct === `${esperado}%` && res.ok === `${N - 2}/${N}`, JSON.stringify(res));

  await page.click('#review-btn');
  const filas = await page.locator('#review-body .review-item').count();
  const sinResp = await page.locator('#review-body').innerText();
  check(`revisión con ${N} preguntas y la de tiempo agotado`, filas === N && /tiempo agotado/i.test(sinResp), `${filas}`);
  await page.click('#close-review');

  const saves = await page.evaluate(() => (window.__saves || []).filter((s) => s.lessonId === 'quiz'));
  const ult = saves.at(-1) || {};
  check(`guardado final: ${T} / quiz / ${esperado}%`, ult.moduleId === T && ult.score === esperado, JSON.stringify(ult));
  check('ningún guardado supera el resultado final', saves.every((s) => s.score <= esperado), saves.map((s) => s.score).join(','));

  const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
  check('en celular no hay desplazamiento horizontal', ancho <= 390, String(ancho));
  check('botón «Resumen para la carpeta»', await page.locator('#resumen-quiz-btn').isVisible());
  await page.screenshot({ path: `${SALIDA}/quiz_${T}_resultados.png` });

  // Reintentar
  await page.click('#retry-btn');
  await page.clock.runFor(1000);
  e = await estado();
  check('«Reintentar» vuelve a 1/N con el intento 2', e.contador === `1/${N}` && e.intento === '2', JSON.stringify(e));
  const hint = await page.locator('#help-phase').isVisible();
  check('después de reintentar se ve la pista de la primera pregunta', hint);

  // Volver
  await page.click('#back-btn');
  await page.waitForURL(/tema\.html/, { timeout: 5000 }).catch(() => {});
  check('«Volver» lleva al tema', page.url().includes(`tema.html?tema=${T}`), page.url());

  check('sin errores de JavaScript', errores.length === 0, errores.join(' | '));
  await b.close();
  process.exit(fin());
}

main_jugar_quiz().catch((e) => { console.error(e); process.exit(1); });
