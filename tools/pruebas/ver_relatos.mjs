/*
 * tools/pruebas/ver_relatos.mjs — «Relatos para pensar» (relatos/relato.html y relatos/relatos.js).
 *
 * Revisa:
 *  - datos: cada relato tiene id único, categoría, título, narración (5 o más párrafos, 200 a 1200
 *    palabras), al menos 3 enseñanzas, frase y fuente;
 *    cada relato tiene su tarjeta en el inicio (grupo RELATOS) y cada tarjeta, su relato;
 *  - inicio: el filtro «Relatos» muestra las tarjetas con la etiqueta RELATO y abren su relato;
 *    renglón de categorías (solo con «Relatos»; cantidades, filtra, se recuerda); en «Todo», una sola
 *    tarjeta «Relatos para pensar» que abre la lista;
 *  - página de cada relato: título, párrafos, «Lo que nos enseña», frase (y su autor si es cita),
 *    fuente, «Seguí leyendo» con los 3 siguientes y «Ver todos los relatos»;
 *    sin preguntas ni formularios; no carga Firebase ni guarda progreso;
 *  - «Para los días difíciles»: sus relatos muestran el recuadro de ayuda (135, 107, 911) y los demás no;
 *    en la lista, esa categoría y «Para creer en vos» tienen su línea de presentación;
 *  - sin ?r o con uno que no existe muestra la lista agrupada por categoría; un ?r con código no se ejecuta;
 *  - botones A- / A+ cambian la letra y se recuerda; en celular no hay desplazamiento lateral;
 *  - sin errores de JavaScript.
 * Guarda capturas en tools/pruebas/salida/relato_*.png.
 *
 *   node tools/pruebas/ver_relatos.mjs
 *
 * Versión: v2.0.0 (2026-12-23) — pausa antes de las enseñanzas, «¿Necesitás hablar con alguien?» en todos,
 *   «¿Cómo estás hoy?» (ANIMOS), «Escuchar» y «Un minuto para respirar» en los días difíciles
 * v1.9.0 (2026-12-23) — botones «Recorrido interior» y «Para pensar», cada uno con su tarjeta
 * v1.8.0 (2026-12-23) — las 2 tarjetas destacadas solo en «Todos» (no en cada categoría); el botón
 *   «Relatos» abre en «Todos»
 * v1.7.0 (2026-12-23) — etiqueta COLECCIÓN y tarjetas destacadas; título del recuadro de categorías
 * v1.6.0 (2026-12-23) — en «Relatos», el Recorrido y «Relatos para pensar» van fijos arriba con
 *   cualquier categoría
 * v1.5.0 (2026-12-23) — «Recorrido interior»: datos (4 etapas, 16 relatos), tarjeta en el inicio,
 *   página ?recorrido (etapas, brújulas, orden, «Leído» y avance), paso siguiente, cambio de etapa y final
 * v1.4.0 (2026-12-23) — selector de categorías en el inicio y tarjeta única en «Todo»
 * v1.3.0 (2026-12-23) — «Para creer en vos» con su línea de presentación
 * v1.2.0 (2026-12-23) — «Para los días difíciles» y su recuadro de ayuda
 * v1.1.0 (2026-12-23) — 15 relatos: categorías, «Seguí leyendo», autor de la frase, 200 palabras como mínimo
 * v1.0.0 (2026-12-23) — prototipo con Giges, Midas y Diógenes.
 */
import path from 'path';
import { createRequire } from 'module';
import { abrirNavegador, servirRepo, controles, BASE, SALIDA } from './comun.mjs';

const require = createRequire(import.meta.url);

async function main_ver_relatos() {
  const { check, fin } = controles();
  const { RELATOS, RECORRIDO, ANIMOS } = require('../../relatos/relatos.js');

  // ---- Datos ----
  const ids = RELATOS.map((r) => r.id);
  const pasosRec = RECORRIDO.flatMap((e) => e.relatos);
  check('«¿Cómo estás hoy?»: cada ánimo con texto, acompañamiento y 2 o 3 relatos existentes',
    ANIMOS.length >= 6 && new Set(ANIMOS.map((a) => a.id)).size === ANIMOS.length &&
    ANIMOS.every((a) => a.texto && a.acompana.length > 30 && a.relatos.length >= 2 && a.relatos.length <= 3 && a.relatos.every((i) => ids.includes(i))),
    JSON.stringify(ANIMOS.map((a) => a.id)));
  check('recorrido: 4 etapas con título, subtítulo, brújula y 4 relatos cada una, sin repetir y todos existentes',
    RECORRIDO.length === 4 && RECORRIDO.every((e) => e.titulo && e.subtitulo && e.brujula.length > 60 && e.relatos.length === 4) &&
    new Set(pasosRec).size === pasosRec.length && pasosRec.every((i) => ids.includes(i)), pasosRec.join(', '));
  check('ids únicos', new Set(ids).size === ids.length, ids.join(', '));
  for (const r of RELATOS) {
    const ok = r.categoria && r.titulo && r.subtitulo && r.origen && r.frase && r.fuente &&
      r.narracion.length >= 5 && r.narracion.every((p) => p.trim().length > 40) &&
      r.ensenanzas.length >= 3 && r.ensenanzas.every((e) => e.titulo && e.texto.length > 60);
    const palabras = r.narracion.join(' ').split(/\s+/).length;
    check(`«${r.id}» completo (${r.narracion.length} párrafos, ${r.ensenanzas.length} enseñanzas, ${palabras} palabras)`, ok && palabras >= 200 && palabras <= 1200);
  }

  const nav = await abrirNavegador();
  const page = await nav.newPage({ viewport: { width: 1280, height: 900 } });
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  const pedidos = [];
  page.on('request', (q) => pedidos.push(q.url()));
  await servirRepo(page);

  // ---- Inicio: filtro «Relatos» ----
  await page.goto(`${BASE}/index.html`);
  await page.waitForTimeout(2500);
  const deApp = await page.evaluate(() => AVAILABLE_THEMES.filter((t) => t.difficulty === 'RELATOS' && !t.recorrido).map((t) => t.contentFile));
  const conTarjeta = deApp.map((f) => new URLSearchParams(f.split('?')[1]).get('r'));
  check('cada relato tiene su tarjeta y cada tarjeta su relato',
    conTarjeta.length === ids.length && ids.every((id) => conTarjeta.includes(id)), JSON.stringify(conTarjeta));
  await page.click('.filter-btn[data-filter="RELATOS"]');
  await page.waitForTimeout(400);
  const tarjetas = await page.evaluate(() => [...document.querySelectorAll('.theme-card')].map((c) => ({
    id: c.dataset.themeId, badge: c.querySelector('.difficulty-badge')?.textContent.trim(),
    pie: c.querySelector('.theme-stats')?.textContent.replace(/\s+/g, ' ').trim() })));
  const destacadas = await page.evaluate(() => [...document.querySelectorAll('.theme-card.tarjeta-destacada')].map((c) => [c.dataset.themeId, c.querySelector('.orden-destacada')?.textContent]));
  check('las dos tarjetas fijas se destacan, con su línea («Camino guiado…», «Colección completa…»)',
    JSON.stringify(destacadas) === JSON.stringify([['relatos_recorrido', 'Camino guiado · 4 etapas · 16 relatos'], ['relatos_para_pensar', `Colección completa · ${RELATOS.length} relatos`]]), JSON.stringify(destacadas));
  check('el recuadro de categorías dice «Categorías de Relatos»', await page.evaluate(() => document.querySelector('#filtrosRelatos .filtros-relatos-titulo')?.textContent === 'Categorías de Relatos'));
  check('«Relatos» muestra arriba el recorrido (RECORRIDO) y «Relatos para pensar» (COLECCIÓN), y después los relatos (RELATO)',
    tarjetas.length === ids.length + 2 && tarjetas[0].id === 'relatos_recorrido' && tarjetas[0].badge === 'RECORRIDO' &&
    tarjetas[1].id === 'relatos_para_pensar' && tarjetas[1].badge === 'COLECCIÓN' &&
    tarjetas.slice(2).every((t) => t.badge === 'RELATO' && /^relato_/.test(t.id)), JSON.stringify(tarjetas.slice(0, 3)));
  await page.screenshot({ path: path.join(SALIDA, 'relato_inicio.png') });

  // ---- Selector de categorías ----
  const renglon = () => page.evaluate(() => {
    const caja = document.getElementById('filtrosRelatos');
    return { visible: !!caja && !caja.hidden && caja.offsetHeight > 0,
      botones: [...(caja?.querySelectorAll('.relato-cat') || [])].map((b) => ({ cat: b.dataset.cat, texto: b.textContent, activo: b.classList.contains('active') })) };
  });
  const tarjetasVisibles = () => page.evaluate(() => [...document.querySelectorAll('.theme-card')].map((c) => c.dataset.themeId));
  const porCategoria = {};
  RELATOS.forEach((r) => { porCategoria[r.categoria] = (porCategoria[r.categoria] || 0) + 1; });
  let sel = await renglon();
  check('con «Relatos», el renglón de categorías se ve con «Todos» activo y las cantidades',
    sel.visible && sel.botones[0].cat === 'todas' && sel.botones[0].activo && sel.botones[0].texto === `Todos (${RELATOS.length})` &&
    sel.botones.length === Object.keys(porCategoria).length + 3 &&
    sel.botones[1].cat === 'recorrido' && sel.botones[1].texto === 'Recorrido interior' && sel.botones[2].cat === 'coleccion' && sel.botones[2].texto === 'Para pensar' &&
    sel.botones.slice(3).every((b) => b.texto.endsWith(`(${porCategoria[b.cat]})`)), JSON.stringify(sel.botones.map((b) => b.texto)));
  for (const [cat, id] of [['recorrido', 'relatos_recorrido'], ['coleccion', 'relatos_para_pensar']]) {
    await page.click(`.relato-cat[data-cat="${cat}"]`);
    await page.waitForTimeout(250);
    const solo = await tarjetasVisibles();
    check(`el botón «${cat}» muestra solo su tarjeta`, JSON.stringify(solo) === JSON.stringify([id]), JSON.stringify(solo));
  }
  for (const cat of Object.keys(porCategoria)) {
    await page.click(`.relato-cat[data-cat="${cat}"]`);
    await page.waitForTimeout(250);
    const ids = await tarjetasVisibles();
    const esperados = RELATOS.filter((r) => r.categoria === cat).map((r) => `relato_${r.id}`);
    check(`categoría «${cat}»: solo sus ${esperados.length} relatos (sin las tarjetas destacadas)`, ids.length === esperados.length &&
      esperados.every((i) => ids.includes(i)), JSON.stringify(ids));
  }
  await page.click('.relato-cat[data-cat="Para creer en vos"]');
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(SALIDA, 'relato_selector.png') });
  await page.reload();
  await page.waitForTimeout(2000);
  sel = await renglon();
  check('al volver al inicio recuerda «Relatos» y la categoría elegida',
    sel.visible && sel.botones.find((b) => b.activo)?.cat === 'Para creer en vos' && (await tarjetasVisibles()).length === porCategoria['Para creer en vos']);
  await page.click('.filter-btn[data-filter="UNIDAD_I"]');
  await page.waitForTimeout(250);
  await page.click('.filter-btn[data-filter="RELATOS"]');
  await page.waitForTimeout(300);
  sel = await renglon();
  const alVolver = await tarjetasVisibles();
  check('tocar «Relatos» abre siempre en «Todos», con el Recorrido y la colección arriba',
    sel.botones.find((b) => b.activo)?.cat === 'todas' && alVolver[0] === 'relatos_recorrido' && alVolver[1] === 'relatos_para_pensar' && alVolver.length === RELATOS.length + 2,
    JSON.stringify(alVolver.slice(0, 3)));
  await page.click('.relato-cat[data-cat="Para creer en vos"]');
  await page.waitForTimeout(250);
  await page.click('.relato-cat[data-cat="todas"]');
  await page.waitForTimeout(250);
  check('«Todos» vuelve a mostrar todos los relatos y las 2 fijas', (await tarjetasVisibles()).length === RELATOS.length + 2);
  await page.click('.filter-btn[data-filter="UNIDAD_I"]');
  await page.waitForTimeout(250);
  check('con otro filtro, el renglón de categorías se oculta', !(await renglon()).visible);

  // ---- «Todo»: una sola tarjeta de relatos ----
  await page.click('.filter-btn[data-filter="all"]');
  await page.waitForTimeout(400);
  const todo = await tarjetasVisibles();
  const badge = await page.evaluate(() => document.querySelector('.theme-card[data-theme-id="relatos_para_pensar"] .difficulty-badge')?.textContent.trim());
  check('en «Todo» hay una sola tarjeta de relatos, «Relatos para pensar»',
    todo.filter((i) => i === 'relatos_para_pensar').length === 1 && todo.includes('relatos_recorrido') && !todo.some((i) => /^relato_/.test(i)) && badge === 'COLECCIÓN' && !(await renglon()).visible, JSON.stringify({ badge }));
  await Promise.all([page.waitForURL(/relatos\/relato\.html$/), page.locator('.theme-card[data-theme-id="relatos_para_pensar"]').click()]);
  check('«Relatos para pensar» abre la lista de relatos', page.url().endsWith('relatos/relato.html'));
  await page.goBack();
  await page.waitForTimeout(1500);
  await Promise.all([page.waitForURL(/relatos\/relato\.html\?recorrido$/), page.locator('.theme-card[data-theme-id="relatos_recorrido"]').click()]);
  check('«Recorrido interior» abre el recorrido', page.url().endsWith('relatos/relato.html?recorrido'));
  await page.goto(`${BASE}/index.html`);
  await page.waitForTimeout(1500);
  await page.click('.filter-btn[data-filter="RELATOS"]');
  await page.waitForTimeout(300);
  await Promise.all([page.waitForURL(/relatos\/relato\.html\?r=giges/), page.locator('.theme-card[data-theme-id="relato_giges"]').click()]);
  check('la tarjeta de Giges abre su relato', page.url().endsWith('relatos/relato.html?r=giges'));

  // ---- Recorrido interior ----
  await page.evaluate(() => localStorage.removeItem('filosofia.relatos.leidos'));
  const verRecorrido = () => page.evaluate(() => ({
    h1: document.querySelector('h1')?.textContent,
    etapas: [...document.querySelectorAll('.etapa')].map((e) => ({
      titulo: e.querySelector('h2')?.firstChild?.textContent.trim(),
      brujula: !!e.querySelector('.brujula'),
      hrefs: [...e.querySelectorAll('.tarjeta')].map((a) => a.getAttribute('href')),
      leidos: [...e.querySelectorAll('.tarjeta.leido')].length })),
    avance: document.querySelector('.avance-recorrido')?.textContent,
    formularios: document.querySelectorAll('input, textarea, select, form').length,
  }));
  await page.goto(`${BASE}/relatos/relato.html?recorrido`);
  await page.waitForTimeout(500);
  let rec = await verRecorrido();
  check('recorrido: 4 etapas con su brújula y sus relatos en orden, «Leíste 0 de 16», sin formularios',
    rec.h1 === 'Recorrido interior' && rec.etapas.length === 4 && rec.etapas.every((e, i) => e.titulo === RECORRIDO[i].titulo && e.brujula &&
      JSON.stringify(e.hrefs) === JSON.stringify(RECORRIDO[i].relatos.map((r) => `?r=${r}&recorrido`)) && e.leidos === 0) &&
    rec.avance === `Leíste 0 de ${pasosRec.length}` && rec.formularios === 0, JSON.stringify(rec));
  await page.screenshot({ path: path.join(SALIDA, 'relato_recorrido.png'), fullPage: true });
  const verPaso = () => page.evaluate(() => ({
    paso: document.querySelector('.paso-recorrido')?.textContent || '',
    h2: [...document.querySelectorAll('section.otros:not([hidden]) h2')].map((h) => h.textContent),
    siguiente: [...document.querySelectorAll('section.otros:not([hidden]) .tarjeta')].map((a) => a.getAttribute('href')),
    brujula: !!document.querySelector('section.otros:not([hidden]) .brujula'),
    volver: document.querySelector('section.otros:not([hidden]) a.btn')?.getAttribute('href'),
    seguiLeyendo: [...document.querySelectorAll('section.otros:not([hidden]) h2')].some((h) => h.textContent === 'Seguí leyendo'),
  }));
  await Promise.all([page.waitForURL(/\?r=anillo&recorrido$/), page.locator(`.tarjeta[href="?r=${pasosRec[0]}&recorrido"]`).click()]);
  await page.waitForTimeout(300);
  let v = await verPaso();
  check('desde el recorrido: etapa y paso, el paso siguiente y «Volver al recorrido» (sin «Seguí leyendo»)',
    v.paso === `Recorrido interior · Etapa 1: ${RECORRIDO[0].titulo} · paso 1 de ${pasosRec.length}` && JSON.stringify(v.h2) === '["Siguiente paso del recorrido"]' &&
    JSON.stringify(v.siguiente) === JSON.stringify([`?r=${pasosRec[1]}&recorrido`]) && v.volver === '?recorrido' && !v.seguiLeyendo && !v.brujula, JSON.stringify(v));
  await page.screenshot({ path: path.join(SALIDA, 'relato_recorrido_paso.png') });
  await page.goto(`${BASE}/relatos/relato.html?r=${pasosRec[3]}&recorrido`);
  await page.waitForTimeout(300);
  v = await verPaso();
  check('al terminar una etapa anuncia la siguiente con su brújula',
    JSON.stringify(v.h2) === JSON.stringify([`Siguiente etapa: ${RECORRIDO[1].titulo}`]) && v.brujula && JSON.stringify(v.siguiente) === JSON.stringify([`?r=${pasosRec[4]}&recorrido`]), JSON.stringify(v));
  await page.goto(`${BASE}/relatos/relato.html?r=${pasosRec[pasosRec.length - 1]}&recorrido`);
  await page.waitForTimeout(300);
  v = await verPaso();
  check('el último paso dice que llegaste al final', JSON.stringify(v.h2) === '["Llegaste al final del recorrido"]' && v.siguiente.length === 0 && v.volver === '?recorrido', JSON.stringify(v));
  await page.goto(`${BASE}/relatos/relato.html?recorrido`);
  await page.waitForTimeout(400);
  rec = await verRecorrido();
  check('el recorrido marca «Leído» lo abierto y cuenta el avance',
    rec.avance === `Leíste 3 de ${pasosRec.length}` && rec.etapas[0].leidos === 2 && rec.etapas[3].leidos === 1, JSON.stringify({ avance: rec.avance, leidos: rec.etapas.map((e) => e.leidos) }));
  await page.goto(`${BASE}/relatos/relato.html?r=giges`);
  await page.waitForTimeout(300);
  v = await verPaso();
  check('fuera del recorrido, el relato sigue con «Seguí leyendo» y sin paso', v.seguiLeyendo && v.paso === '');

  // ---- Cada relato ----
  for (const r of RELATOS) {
    pedidos.length = 0;
    await page.goto(`${BASE}/relatos/relato.html?r=${r.id}`);
    await page.waitForTimeout(600);
    const v = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent,
      parrafos: document.querySelectorAll('.narracion p').length,
      ensenanzas: document.querySelectorAll('.ensenanza').length,
      h2: [...document.querySelectorAll('h2')].map((h) => h.textContent),
      frase: document.querySelector('.frase blockquote')?.textContent,
      fuente: document.querySelector('.fuente')?.textContent,
      otros: [...document.querySelectorAll('.otros .tarjeta')].map((a) => a.getAttribute('href')),
      todos: document.querySelector('.otros a.btn')?.getAttribute('href'),
      autor: document.querySelector('.frase .autor')?.textContent || '',
      ayuda: document.querySelector('aside.ayuda')?.textContent || '',
      formularios: document.querySelectorAll('input, textarea, select, form').length,
      volver: document.querySelector('a.btn[href="../index.html"]')?.textContent,
      titulo: document.title,
      pausa: !!document.querySelector('.pausa') && !document.querySelector('.pausa').hidden,
      ocultas: document.getElementById('ensenanzaYFrase')?.hidden === true,
      ayudaBreve: document.querySelectorAll('details.ayuda-breve').length,
      respirar: !!document.getElementById('respirar'),
      escuchar: document.getElementById('escuchar')?.textContent || '',
      detenerVisible: (document.getElementById('detener')?.offsetWidth || 0) > 0,
      ensenanzasVisibles: (document.querySelector('.ensenanza')?.offsetHeight || 0) > 0,
    }));
    check(`«${r.id}»: título, narración y enseñanzas`, v.h1 === r.titulo && v.parrafos === r.narracion.length && v.ensenanzas === r.ensenanzas.length, JSON.stringify(v));
    const pos = RELATOS.indexOf(r);
    const siguientes = [1, 2, 3].map((i) => `?r=${RELATOS[(pos + i) % RELATOS.length].id}`);
    check(`«${r.id}»: «Lo que nos enseña», frase, fuente y «Seguí leyendo»`,
      v.h2.includes('Lo que nos enseña') && v.frase === `«${r.frase}»` && v.autor === (r.autorFrase || '') && v.fuente === r.fuente &&
      JSON.stringify(v.otros) === JSON.stringify(siguientes) && v.todos === 'relato.html', JSON.stringify({ otros: v.otros, autor: v.autor }));
    const dificil = r.categoria === 'Para los días difíciles';
    check(`«${r.id}»: ${dificil ? 'con' : 'sin'} recuadro de ayuda`,
      dificil ? /mal momento/.test(v.ayuda) && /135/.test(v.ayuda) && /107/.test(v.ayuda) && /911/.test(v.ayuda) : v.ayuda === '');
    check(`«${r.id}»: sin preguntas ni formularios, con «Volver a la app»`, v.formularios === 0 && v.volver === 'Volver a la app');
    check(`«${r.id}»: pausa antes de las enseñanzas (ocultas), «Escuchar», ${dificil ? 'minuto para respirar' : '«¿Necesitás hablar con alguien?»'}`,
      v.pausa && v.ocultas && !v.ensenanzasVisibles && v.escuchar === 'Escuchar' && !v.detenerVisible && (dificil ? v.respirar && v.ayudaBreve === 0 : !v.respirar && v.ayudaBreve === 1), JSON.stringify(v).slice(0, 300));
    const firebase = pedidos.filter((u) => /firebase|firestore|gstatic\.com\/firebasejs/.test(u));
    check(`«${r.id}»: no carga Firebase`, firebase.length === 0, firebase.join(', '));
    await page.screenshot({ path: path.join(SALIDA, `relato_${r.id}.png`) });
  }

  // ---- Pausa, escuchar y respirar ----
  await page.goto(`${BASE}/relatos/relato.html?r=vasija`);
  await page.waitForTimeout(400);
  await page.click('#verEnsenanzas');
  await page.waitForTimeout(300);
  check('«Ver lo que nos enseña» muestra las enseñanzas y la frase y oculta la pausa',
    await page.evaluate(() => !document.getElementById('ensenanzaYFrase').hidden && document.querySelector('.pausa').hidden &&
      document.querySelector('.ensenanza').offsetHeight > 0 && document.querySelector('.frase blockquote').offsetHeight > 0));
  // Sin voces (como el navegador de prueba): avisa y vuelve a «Escuchar»
  await page.click('#escuchar');
  await page.waitForTimeout(500);
  const sinVoz = await page.evaluate(() => ({ txt: document.getElementById('escuchar').textContent, aviso: document.querySelector('.aviso-voz').textContent,
    detener: document.getElementById('detener').offsetWidth }));
  check('sin voz disponible, «Escuchar» avisa que no pudo leer', sinVoz.txt === 'Escuchar' && /no pudo leer/.test(sinVoz.aviso) && sinVoz.detener === 0, JSON.stringify(sinVoz));
  // Con una voz simulada: lee párrafo por párrafo, se pausa y se detiene
  const pv = await nav.newPage({ viewport: { width: 1280, height: 900 } });
  await servirRepo(pv);
  pv.on('pageerror', (e) => errores.push(e.message));
  await pv.addInitScript(() => {
    const falsa = { leidos: [], speak(u) { this.leidos.push(u.text); this.t = setTimeout(() => u.onend && u.onend(), 400); },
      cancel() { clearTimeout(this.t); }, pause() { this.pausado = true; }, resume() { this.pausado = false; }, getVoices() { return []; } };
    Object.defineProperty(window, 'speechSynthesis', { value: falsa, configurable: true });
  });
  await pv.goto(`${BASE}/relatos/relato.html?r=giges`);
  await pv.waitForTimeout(400);
  await pv.click('#escuchar');
  await pv.waitForTimeout(600);
  const esc = await pv.evaluate(() => ({ txt: document.getElementById('escuchar').textContent, det: document.getElementById('detener').offsetWidth > 0,
    leyendo: [...document.querySelectorAll('.narracion p')].findIndex((p) => p.classList.contains('leyendo')), leidos: speechSynthesis.leidos.length }));
  await pv.click('#escuchar');
  const pausa = await pv.evaluate(() => ({ txt: document.getElementById('escuchar').textContent, pausado: speechSynthesis.pausado }));
  await pv.click('#escuchar');
  await pv.click('#detener');
  await pv.waitForTimeout(600);
  const esc2 = await pv.evaluate(() => ({ txt: document.getElementById('escuchar').textContent, det: document.getElementById('detener').offsetWidth > 0,
    leyendo: document.querySelectorAll('p.leyendo').length, leidos: speechSynthesis.leidos.length }));
  check('«Escuchar» lee párrafo por párrafo resaltando el actual; «Pausar»/«Seguir» y «Detener» funcionan',
    esc.txt === 'Pausar' && esc.det && esc.leyendo === 1 && esc.leidos === 2 && pausa.txt === 'Seguir' && pausa.pausado &&
    esc2.txt === 'Escuchar' && !esc2.det && esc2.leyendo === 0 && esc2.leidos === esc.leidos, JSON.stringify({ esc, pausa, esc2 }));
  await pv.close();
  await page.click('#respirar');
  await page.waitForTimeout(800);
  const resp = await page.evaluate(() => ({ zona: document.querySelector('.respirar .zona').offsetHeight > 0,
    botonOculto: document.getElementById('respirar').offsetWidth === 0, guia: document.querySelector('.respirar .guia').textContent,
    cuenta: document.querySelector('.respirar .cuenta').textContent, escala: document.querySelector('.respirar .circulo').style.transform }));
  check('«Respirar un minuto» muestra el círculo y guía la respiración', resp.zona && resp.botonOculto && resp.guia === 'Tomá aire…' && resp.cuenta === 'Respiración 1 de 6' && resp.escala === 'scale(1)', JSON.stringify(resp));
  await page.screenshot({ path: path.join(SALIDA, 'relato_respirar.png') });
  await page.click('.respirar .zona .btn');
  await page.waitForTimeout(200);
  check('«Terminar» cierra el ejercicio', await page.evaluate(() => document.querySelector('.respirar .zona').offsetHeight === 0 && document.getElementById('respirar').offsetWidth > 0));

  // ---- ¿Cómo estás hoy? ----
  await page.goto(`${BASE}/relatos/relato.html`);
  await page.waitForTimeout(400);
  const ops = await page.evaluate(() => [...document.querySelectorAll('#animo .animo-opciones button')].map((b) => b.dataset.animo));
  check('la lista empieza con «¿Cómo estás hoy?» y todas sus opciones', JSON.stringify(ops) === JSON.stringify(ANIMOS.map((a) => a.id)) &&
    await page.evaluate(() => document.querySelector('main > section.animo') === document.querySelector('main').querySelector('section, .lista, a.acceso-recorrido')));
  for (const a of ANIMOS) {
    await page.click(`#animo button[data-animo="${a.id}"]`);
    await page.waitForTimeout(150);
    const sg = await page.evaluate(() => ({ acompana: document.querySelector('.sugerencias .acompana')?.textContent,
      hrefs: [...document.querySelectorAll('.sugerencias .tarjeta')].map((t) => t.getAttribute('href')),
      ayuda: document.querySelectorAll('.sugerencias details.ayuda-breve').length }));
    check(`«${a.texto}» sugiere sus relatos${a.ayuda ? ' y dónde pedir ayuda' : ''}`, sg.acompana === a.acompana &&
      JSON.stringify(sg.hrefs) === JSON.stringify(a.relatos.map((r) => `?r=${r}`)) && sg.ayuda === (a.ayuda ? 1 : 0), JSON.stringify(sg));
  }
  await page.click('#animo button[data-animo="triste"]');
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(SALIDA, 'relato_animo.png') });
  check('la lista y el recorrido terminan con «¿Necesitás hablar con alguien?»', await page.evaluate(() => document.querySelector('main').lastElementChild.matches('details.ayuda-breve')));
  await page.goto(`${BASE}/relatos/relato.html?recorrido`);
  await page.waitForTimeout(300);
  check('el recorrido termina con «¿Necesitás hablar con alguien?»', await page.evaluate(() => document.querySelector('main').lastElementChild.matches('details.ayuda-breve')));

  // ---- Lista, ?r desconocido y ?r con código ----
  for (const q of ['', '?r=nada', '?r=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E']) {
    await page.goto(`${BASE}/relatos/relato.html${q}`);
    await page.waitForTimeout(400);
    const l = await page.evaluate(() => ({ h1: document.querySelector('h1')?.textContent, n: document.querySelectorAll('.lista .tarjeta').length, img: document.querySelectorAll('main img').length,
      categorias: [...document.querySelectorAll('h2.categoria')].map((h) => h.textContent),
      notas: [...document.querySelectorAll('.nota-categoria')].map((n) => n.previousElementSibling?.textContent) }));
    const esperadas = [...new Set(RELATOS.map((r) => r.categoria))];
    check(`sin relato válido (${q || 'sin ?r'}) muestra la lista por categoría`, l.h1 === 'Relatos para pensar' && l.n === RELATOS.length && l.img === 0 &&
      l.categorias.length === esperadas.length && esperadas.every((c) => l.categorias.includes(c)) && JSON.stringify(l.notas) === JSON.stringify(['Para creer en vos', 'Para los días difíciles']), JSON.stringify(l.categorias));
    if (!q) await page.screenshot({ path: path.join(SALIDA, 'relato_lista.png'), fullPage: true });
  }
  await page.goto(`${BASE}/relatos/relato.html`);
  await page.waitForTimeout(300);
  check('la lista tiene arriba el acceso al recorrido', await page.evaluate(() => document.querySelector('main a.acceso-recorrido')?.getAttribute('href') === '?recorrido'));
  await Promise.all([page.waitForURL(/\?r=midas/), page.locator('.lista .tarjeta[href="?r=midas"]').click()]);
  check('desde la lista se abre un relato', page.url().endsWith('?r=midas'));

  // ---- Tamaño de letra ----
  const letra = () => page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.narracion p')).fontSize));
  const antes = await letra();
  await page.click('#mas'); await page.click('#mas');
  const despues = await letra();
  await page.reload(); await page.waitForTimeout(400);
  const recordada = await letra();
  check('A+ agranda la letra y se recuerda', despues > antes && recordada === despues, `${antes} → ${despues} → ${recordada}`);
  await page.click('#menos'); await page.click('#menos'); await page.click('#menos'); await page.click('#menos');
  check('A- achica la letra', (await letra()) < antes);
  await page.click('#mas');

  // ---- Celular ----
  const cel = await nav.newPage({ viewport: { width: 375, height: 740 } });
  await servirRepo(cel);
  cel.on('pageerror', (e) => errores.push(e.message));
  await cel.goto(`${BASE}/relatos/relato.html?r=diogenes`);
  await cel.waitForTimeout(600);
  const ancho = await cel.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  check('en celular no hay desplazamiento lateral', ancho <= 0, `${ancho}px de más`);
  await cel.screenshot({ path: path.join(SALIDA, 'relato_celular.png') });
  await cel.goto(`${BASE}/index.html`);
  await cel.waitForTimeout(2000);
  await cel.click('.filter-btn[data-filter="RELATOS"]');
  await cel.waitForTimeout(400);
  await cel.evaluate(() => document.querySelector('.filtros-unidades').scrollIntoView());
  check('inicio en celular con «Relatos»: sin desplazamiento lateral', (await cel.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
  await cel.screenshot({ path: path.join(SALIDA, 'relato_inicio_celular.png') });
  await cel.goto(`${BASE}/relatos/relato.html?recorrido`);
  await cel.waitForTimeout(500);
  check('el recorrido en celular no tiene desplazamiento lateral', (await cel.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
  await cel.screenshot({ path: path.join(SALIDA, 'relato_recorrido_celular.png') });

  const propios = errores.filter((e) => !/does not provide an export named/.test(e));
  check('sin errores de JavaScript', propios.length === 0, JSON.stringify(propios.slice(0, 3)));
  await nav.close();
  process.exit(fin());
}

main_ver_relatos();
