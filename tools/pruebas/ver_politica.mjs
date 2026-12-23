/*
 * tools/pruebas/ver_politica.mjs — taller «Pensar la política» (politica/politica.html, datos en politica/politica.js).
 *
 * Comprueba:
 *  - datos: 9 relatos completos (narración, idea, 3 preguntas, «la otra mirada», fuente), 10 señales de alerta,
 *    ejemplos históricos de distintos signos, casos con «lo que se ve / no se ve / otra mirada», falacias y su
 *    práctica bien armada; neutralidad: ningún partido ni político argentino actual nombrado;
 *  - inicio de la app: tarjeta en el filtro «Taller» que abre el taller;
 *  - inicio del taller (reglas, 4 partes, guía para el docente); cada relato; señales y termómetro;
 *    casos que se revelan; práctica de falacias con devolución; parámetros raros vuelven al inicio;
 *  - sin formularios que envíen datos, sin Firebase, sin errores de JS y sin desplazamiento lateral en celular.
 *
 * Uso: node tools/pruebas/ver_politica.mjs
 * Versión: v1.0.0 (2026-12-23)
 */
import path from 'path';
import { createRequire } from 'module';
import { abrirNavegador, servirRepo, controles, BASE, SALIDA } from './comun.mjs';

const require = createRequire(import.meta.url);

async function main_ver_politica() {
  const { check, fin } = controles();
  const { POLITICA: P } = require('../../politica/politica.js');

  // ---- Datos ----
  check('5 reglas para debatir', P.reglas.length === 5 && P.reglas.every((r) => r.titulo && r.texto.length > 60));
  for (const r of P.relatos) {
    const palabras = r.narracion.join(' ').split(/\s+/).length;
    check(`relato «${r.id}» completo (${palabras} palabras)`, r.titulo && r.subtitulo && r.icono && r.origen && r.fuente &&
      r.narracion.length >= 5 && r.narracion.every((p) => p.length > 40) && palabras >= 180 && palabras <= 900 &&
      r.idea.length > 60 && r.debatir.length === 3 && r.otra.length > 120);
  }
  check('9 relatos con ids e iconos únicos', P.relatos.length === 9 && new Set(P.relatos.map((r) => r.id)).size === 9 && new Set(P.relatos.map((r) => r.icono)).size === 9);
  check('10 señales de alerta, cada una con pregunta para verificar', P.alertas.senales.length === 10 && P.alertas.senales.every((s) => s.titulo && s.texto && s.pregunta.endsWith('?')));
  const ej = P.alertas.ejemplos.map((e) => e.titulo).join(' | ');
  check('ejemplos históricos de distintos signos (nazismo, URSS, dictadura argentina, Fujimori, Venezuela, Hungría)',
    ['Alemania', 'Soviética', 'Argentina', 'Perú', 'Venezuela', 'Hungría'].every((x) => ej.includes(x)), ej);
  check('casos de costos con las tres partes', P.costos.casos.length >= 6 && P.costos.casos.every((c) => c.seve && c.noseve && c.otra));
  const ids = new Set(P.falacias.lista.map((f) => f.id));
  check('práctica de falacias: respuesta entre las opciones, 3 opciones existentes y explicación',
    P.falacias.practica.length >= 8 && P.falacias.practica.every((q) => q.opciones.length === 3 && q.opciones.includes(q.correcta) && q.opciones.every((o) => ids.has(o)) && q.explica.length > 30));
  const todo = JSON.stringify(P);
  const prohibidos = /kirchner|cristina|n[ée]stor|peronis|macri|milei|massa|bullrich|larreta|libertad avanza|juntos por el cambio|uni[óo]n por la patria|frente de todos|cambiemos|\bUCR\b|\bPRO\b|kicillof|villarruel/i;
  check('neutralidad: no nombra partidos ni políticos argentinos actuales', !prohibidos.test(todo), (todo.match(prohibidos) || [''])[0]);

  const nav = await abrirNavegador();
  const page = await nav.newPage({ viewport: { width: 1280, height: 900 } });
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  const pedidos = [];
  page.on('request', (q) => pedidos.push(q.url()));
  await servirRepo(page);

  // ---- Inicio de la app ----
  await page.goto(`${BASE}/index.html`);
  await page.waitForTimeout(2500);
  await page.click('.filter-btn[data-filter="TALLER"]');
  await page.waitForTimeout(400);
  const enTaller = await page.evaluate(() => [...document.querySelectorAll('.theme-card')].map((c) => c.dataset.themeId));
  check('la tarjeta del taller aparece en el filtro «Taller»', enTaller.includes('taller_politica'), JSON.stringify(enTaller));
  await Promise.all([page.waitForURL(/politica\/politica\.html$/), page.locator('.theme-card[data-theme-id="taller_politica"]').click()]);
  check('la tarjeta abre el taller', page.url().endsWith('politica/politica.html'));

  // ---- Inicio del taller ----
  pedidos.length = 0;
  await page.goto(`${BASE}/politica/politica.html`);
  await page.waitForTimeout(500);
  const ini = await page.evaluate(() => ({ h1: document.querySelector('h1')?.textContent, reglas: document.querySelectorAll('.grilla .ficha').length,
    partes: [...document.querySelectorAll('a.tarjeta')].map((a) => a.getAttribute('href')), docente: document.querySelectorAll('details.docente li').length,
    aviso: document.querySelector('.aviso')?.textContent || '' }));
  check('inicio del taller: título, aviso de que no dice a quién votar, 5 reglas, 4 partes y guía para el docente',
    ini.h1 === 'Pensar la política' && /no te dice a quién votar/.test(ini.aviso) && ini.reglas === 5 &&
    JSON.stringify(ini.partes) === JSON.stringify(['?parte=relatos', '?parte=alertas', '?parte=costos', '?parte=falacias']) && ini.docente === P.docente.length, JSON.stringify(ini));
  await page.screenshot({ path: path.join(SALIDA, 'politica_inicio.png'), fullPage: true });

  // ---- Relatos ----
  await page.goto(`${BASE}/politica/politica.html?parte=relatos`);
  await page.waitForTimeout(300);
  const lista = await page.evaluate(() => [...document.querySelectorAll('a.tarjeta')].map((a) => a.getAttribute('href')));
  check('lista de relatos', JSON.stringify(lista) === JSON.stringify(P.relatos.map((r) => `?r=${r.id}`)), JSON.stringify(lista));
  for (const [i, r] of P.relatos.entries()) {
    await page.goto(`${BASE}/politica/politica.html?r=${r.id}`);
    await page.waitForTimeout(250);
    const v = await page.evaluate(() => ({ h1: document.querySelector('h1')?.textContent, p: document.querySelectorAll('.narracion p').length,
      h2: [...document.querySelectorAll('h2')].map((h) => h.textContent), preguntas: document.querySelectorAll('.debatir li').length,
      otra: document.querySelector('.otra p')?.textContent, sig: document.querySelector('.navegacion a')?.getAttribute('href') }));
    const sig = P.relatos[(i + 1) % P.relatos.length].id;
    check(`relato «${r.id}»: narración, la idea, para debatir, la otra mirada y siguiente`, v.h1 === r.titulo && v.p === r.narracion.length &&
      JSON.stringify(v.h2) === '["La idea","Para debatir","La otra mirada"]' && v.preguntas === 3 && v.otra === r.otra && v.sig === `?r=${sig}`, JSON.stringify(v).slice(0, 200));
  }
  await page.goto(`${BASE}/politica/politica.html?r=granja`);
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(SALIDA, 'politica_relato.png'), fullPage: true });

  // ---- Señales de alerta y termómetro ----
  await page.goto(`${BASE}/politica/politica.html?parte=alertas`);
  await page.waitForTimeout(300);
  const al = await page.evaluate(() => ({ preguntas: document.querySelectorAll('.ficha .pregunta').length, casillas: document.querySelectorAll('.termometro input[type=checkbox]').length,
    res: document.querySelector('.resultado').textContent }));
  check('10 señales con su pregunta y un termómetro de 10 casillas', al.preguntas === 10 && al.casillas === 10 && al.res === 'No marcaste ninguna señal.', JSON.stringify(al));
  for (const id of ['prensa', 'jueces', 'enemigo']) await page.check(`.termometro input[data-senal="${id}"]`);
  let res = await page.evaluate(() => document.querySelector('.resultado').textContent);
  check('el termómetro cuenta las señales marcadas', res.startsWith('Marcaste 3 de 10'), res);
  await page.screenshot({ path: path.join(SALIDA, 'politica_alertas.png'), fullPage: true });
  await page.click('text=Desmarcar todo');
  res = await page.evaluate(() => document.querySelector('.resultado').textContent);
  check('«Desmarcar todo» lo vuelve a cero', res === 'No marcaste ninguna señal.');

  // ---- Lo que se ve y lo que no se ve ----
  await page.goto(`${BASE}/politica/politica.html?parte=costos`);
  await page.waitForTimeout(300);
  const c0 = await page.evaluate(() => ({ casos: document.querySelectorAll('.caso').length, ocultos: [...document.querySelectorAll('.caso .oculto')].filter((o) => o.offsetHeight === 0).length,
    preguntas: document.querySelectorAll('.preguntas li').length }));
  check('casos con «lo que no se ve» oculto al principio y las 6 preguntas', c0.casos === P.costos.casos.length && c0.ocultos === c0.casos && c0.preguntas === 6, JSON.stringify(c0));
  await page.click(`.caso[data-caso="${P.costos.casos[0].id}"] .revelar`);
  const c1 = await page.evaluate(() => { const c = document.querySelector('.caso'); return { visible: c.querySelector('.oculto').offsetHeight > 0, boton: c.querySelector('.revelar').offsetWidth, otros: [...document.querySelectorAll('.caso .oculto')].filter((o) => o.offsetHeight > 0).length }; });
  check('«Ver lo que no se ve» revela solo ese caso y oculta su botón', c1.visible && c1.boton === 0 && c1.otros === 1, JSON.stringify(c1));
  await page.screenshot({ path: path.join(SALIDA, 'politica_costos.png') });

  // ---- Falacias ----
  await page.goto(`${BASE}/politica/politica.html?parte=falacias`);
  await page.waitForTimeout(300);
  const q0 = P.falacias.practica[0], q1 = P.falacias.practica[1];
  await page.click(`.practica .ficha[data-pregunta="0"] button[data-op="${q0.correcta}"]`);
  const mala = q1.opciones.find((o) => o !== q1.correcta);
  await page.click(`.practica .ficha[data-pregunta="1"] button[data-op="${mala}"]`);
  const f = await page.evaluate(() => {
    const a = document.querySelector('.practica .ficha[data-pregunta="0"]'), b = document.querySelector('.practica .ficha[data-pregunta="1"]');
    return { bien0: a.querySelectorAll('button.bien').length, dev0: a.querySelector('.devolucion').textContent, bloqueadas0: [...a.querySelectorAll('button')].every((x) => x.disabled),
      mal1: b.querySelectorAll('button.mal').length, bien1: b.querySelectorAll('button.bien').length, dev1: b.querySelector('.devolucion').textContent,
      marcador: document.querySelector('.marcador').textContent, lista: document.querySelectorAll('.grilla:not(.practica) .ficha').length };
  });
  check('falacias: la lista completa y la práctica con devolución (acierto, error con la correcta marcada y marcador)',
    f.lista === P.falacias.lista.length && f.bien0 === 1 && f.dev0.startsWith('Correcto.') && f.bloqueadas0 && f.mal1 === 1 && f.bien1 === 1 && f.dev1.startsWith('No: es «') &&
    f.marcador === `Respondiste 2 de ${P.falacias.practica.length} · Acertaste 1`, JSON.stringify(f));
  await page.screenshot({ path: path.join(SALIDA, 'politica_falacias.png'), fullPage: true });

  // ---- Parámetros raros ----
  for (const q of ['?parte=nada', '?r=nada', '?r=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E']) {
    await page.goto(`${BASE}/politica/politica.html${q}`);
    await page.waitForTimeout(200);
    check(`«${q}» vuelve al inicio del taller sin código inyectado`, await page.evaluate(() => document.querySelector('h1')?.textContent === 'Pensar la política' && document.querySelectorAll('main img').length === 0));
  }

  const firebase = pedidos.filter((u) => /firebase|firestore|gstatic\.com\/firebasejs/.test(u));
  check('el taller no carga Firebase', firebase.length === 0, firebase.join(', '));
  check('sin formularios', await page.evaluate(() => document.querySelectorAll('form, textarea').length === 0));

  // ---- Celular ----
  const cel = await nav.newPage({ viewport: { width: 375, height: 740 } });
  await servirRepo(cel);
  cel.on('pageerror', (e) => errores.push(e.message));
  for (const q of ['', '?parte=alertas', '?parte=costos', '?parte=falacias', '?r=ventana']) {
    await cel.goto(`${BASE}/politica/politica.html${q}`);
    await cel.waitForTimeout(300);
    check(`celular «${q || 'inicio'}»: sin desplazamiento lateral`, (await cel.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
  }
  await cel.goto(`${BASE}/politica/politica.html`);
  await cel.waitForTimeout(300);
  await cel.screenshot({ path: path.join(SALIDA, 'politica_celular.png') });

  const propios = errores.filter((e) => !/does not provide an export named/.test(e));
  check('sin errores de JavaScript', propios.length === 0, JSON.stringify(propios.slice(0, 3)));
  await nav.close();
  process.exit(fin());
}

main_ver_politica();
