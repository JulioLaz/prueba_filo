/*
 * tools/pruebas/jugar_video.mjs — prueba el video con su ejercicio (cloze) en tema.html.
 *
 * Con reloj simulado (no espera el video de verdad) comprueba:
 *  - la ventana del video abre con el ejercicio desplegado y el botón violeta "Ocultar ejercicio";
 *  - el botón oculta y vuelve a mostrar el ejercicio;
 *  - en compu el ejercicio queda al lado del video y dentro de la ventana;
 *  - ejercicio incompleto: guarda menos de 100%;
 *  - ver el video entero, cerrar, reabrir y completar el ejercicio rápido: guarda 100%
 *    (antes quedaba en 79% porque reabrir borraba el "video visto");
 *  - la primera vez aparece el tutorial (video en pausa) y al reabrir ya no;
 *  - sin errores JS.
 *
 * Uso:  node tools/pruebas/jugar_video.mjs <tema>
 * Versión: v1.3.0 (2026-12-02) — botón violeta «Cómo se juega» vuelve a abrir el tutorial.
 * v1.2.0 (2026-12-02) — sin falla intermitente: después de abrir el video espera a que el ejercicio
 *   esté dibujado (cloze_test.js se carga con tiempo real, no con el reloj simulado; antes a veces respondía
 *   con 0 frases en pantalla y fallaba en videos largos como Descartes o Kant).
 * v1.1.0 (2026-12-02) — tutorial de la primera vez: aparece, el video espera en pausa, se cierra con
 *   «¡A jugar!» (botón violeta) y no vuelve a salir al reabrir.
 * v1.0.0 (2026-11-25)
 */
import { abrirNavegador, servirRepo, controles, temaDeArgs, BASE, SALIDA } from './comun.mjs';

async function main_jugar_video() {
  const T = temaDeArgs('node tools/pruebas/jugar_video.mjs <tema>');
  const { check, fin } = controles();
  const b = await abrirNavegador();
  const page = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  await page.clock.install();
  await servirRepo(page);
  await page.goto(`${BASE}/tema.html?tema=${T}&theme=${T}`);
  await page.clock.runFor(5000);

  const ultimo = () => page.evaluate(() => (window.__saves || []).filter((s) => s.lessonId === 'video').map((s) => s.score).pop());
  const responder = (cuantos) => page.evaluate((cuantos) => {
    const inputs = [...document.querySelectorAll('#clozeSection input')];
    inputs.slice(0, cuantos ?? inputs.length).forEach((i) => {
      i.value = JSON.parse(i.dataset.answers)[0];
      i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    });
    return inputs.length;
  }, cuantos);
  const estado = () => page.evaluate(() => {
    const btn = document.getElementById('videoClozeBtn');
    const sec = document.getElementById('clozeSection');
    const v = document.querySelector('#videoFrameSlot iframe').getBoundingClientRect();
    const c = document.getElementById('clozeContent')?.getBoundingClientRect();
    return { texto: btn.innerText, fondo: getComputedStyle(btn).backgroundColor, visible: getComputedStyle(sec).display !== 'none',
      items: sec.querySelectorAll('.cloze-item').length, alLado: !!c && c.left >= v.right - 1 && c.height > 200,
      progreso: document.getElementById('cloze-progress-text')?.innerText || '' };
  });

  // Abre el video y espera a que el ejercicio esté dibujado: cloze_test.js se carga con tiempo real
  // (red), no con el reloj simulado, así que un runFor fijo a veces no alcanza.
  const abrirVideo = async (ms = 3000) => {
    await page.click('#goVideo');
    await page.clock.runFor(ms);
    for (let i = 0; i < 100 && (await page.locator('#clozeSection .cloze-item').count()) === 0; i++) {
      await new Promise((r) => setTimeout(r, 50));
      await page.clock.runFor(100);
    }
    await page.clock.runFor(300);
  };

  // 0) Primera vez: tutorial con el video en pausa
  await abrirVideo();
  const autoplay = () => page.evaluate(() => document.querySelector('#videoFrameSlot iframe').src.match(/autoplay=(\d)/)[1]);
  const tuto = await page.evaluate(() => {
    const t = document.getElementById('tutoVideo');
    const btn = document.getElementById('tutoJugar');
    return { visible: !!t && getComputedStyle(t).display !== 'none', titulo: t?.querySelector('h2')?.innerText || '',
      ayudas: t?.querySelectorAll('.tuto-chip').length || 0, fondo: btn ? getComputedStyle(btn).backgroundColor : '' };
  });
  check('la primera vez aparece el tutorial', tuto.visible && /\d+ frases/.test(tuto.titulo) && tuto.ayudas === 3, tuto.titulo);
  check('el video espera en pausa', (await autoplay()) === '0');
  check('botón «¡A jugar!» violeta', tuto.fondo === 'rgb(128, 90, 213)', tuto.fondo);
  await page.screenshot({ path: `${SALIDA}/video_tutorial_${T}.png` });
  await page.click('#tutoJugar'); await page.clock.runFor(300);
  check('«¡A jugar!» cierra el tutorial', (await page.locator('#tutoVideo').count()) === 0);
  await page.click('#videoClose'); await page.clock.runFor(1000);

  // 1) Abre con el ejercicio desplegado (y ya sin tutorial)
  await abrirVideo();
  check('al reabrir no vuelve el tutorial y el video arranca solo', (await page.locator('#tutoVideo').count()) === 0 && (await autoplay()) === '1');
  const fondoVer = await page.evaluate(() => getComputedStyle(document.getElementById('tutoVerBtn')).backgroundColor);
  check('botón «Cómo se juega» violeta en el encabezado del ejercicio', fondoVer === 'rgb(128, 90, 213)', fondoVer);
  await page.click('#tutoVerBtn'); await page.clock.runFor(300);
  check('«Cómo se juega» vuelve a mostrar el tutorial', await page.locator('#tutoVideo').isVisible());
  await page.screenshot({ path: `${SALIDA}/video_comojugar_${T}.png` });
  await page.click('#tutoJugar'); await page.clock.runFor(300);
  check('y se vuelve a cerrar', (await page.locator('#tutoVideo').count()) === 0);
  let s = await estado();
  check('abre con el ejercicio desplegado', s.visible && s.items > 0, `${s.items} ítems`);
  check('botón violeta "Ocultar ejercicio"', s.texto === 'Ocultar ejercicio' && s.fondo === 'rgb(128, 90, 213)', `${s.texto} ${s.fondo}`);
  check('en compu el ejercicio está al lado del video', s.alLado);
  await page.screenshot({ path: `${SALIDA}/video_${T}.png` });
  await page.click('#videoClozeBtn'); await page.clock.runFor(300);
  s = await estado();
  check('el botón oculta el ejercicio', !s.visible && s.texto === 'Mostrar ejercicio', s.texto);
  await page.click('#videoClozeBtn'); await page.clock.runFor(300);
  s = await estado();
  check('el botón lo vuelve a mostrar', s.visible && s.texto === 'Ocultar ejercicio', s.texto);

  // 2) Incompleto: menos de 100%
  const total = await responder(1); await page.clock.runFor(2000);
  await page.click('#videoClose'); await page.clock.runFor(3000);
  const parcial = await ultimo();
  check('ejercicio incompleto guarda menos de 100%', parcial < 100, `${parcial}%`);

  // 3) Ver el video entero, cerrar, reabrir y completar rápido: 100%
  await abrirVideo(1200000);
  await page.click('#videoClose'); await page.clock.runFor(3000);
  await abrirVideo();
  await responder(); await page.clock.runFor(3000);
  s = await estado();
  check('ejercicio completo', s.progreso.startsWith(`${s.items}/${s.items}`), s.progreso);
  check('al completar guarda 100% en el momento', (await ultimo()) === 100, `${await ultimo()}%`);
  await page.click('#videoClose'); await page.clock.runFor(3000);
  check('reabrir el video no baja el puntaje (sigue 100%)', (await ultimo()) === 100, `${await ultimo()}% (${total} espacios)`);

  check('sin errores JS', errores.length === 0, JSON.stringify(errores.slice(0, 3)));
  await b.close();
  process.exit(fin());
}

main_jugar_video();
