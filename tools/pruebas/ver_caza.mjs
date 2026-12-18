/*
 * tools/pruebas/ver_caza.mjs — Pantalla y reglas nuevas de la caza de conceptos (motor v2.0,
 * caza_conceptos.html v1.2, js/caza-ayuda.js), con Firebase simulado.
 *
 * Comprueba:
 *  A) Celular, primera vez:
 *     - ventana «Cómo se juega» al centro con «Empezar» violeta; mientras está abierta no corren
 *       los segundos de lectura; al cerrarla no vuelve a salir (recarga) y el botón ? la abre;
 *     - sin indicaciones fijas, sin corazones ni puntitos de nivel; encabezado de una fila, datos
 *       en una línea y el párrafo arriba; botones sin emojis;
 *     - segundos de lectura: tocar un concepto no cuenta y el aviso llama la atención;
 *     - aciertos: «+puntos» que flotan, racha ×2 con 3 seguidos, puntería 100%;
 *     - 3 toques errados: bloqueo de 2 s («Leé de nuevo») y después la ayuda; la puntería baja;
 *     - «Completá la frase» al terminar el párrafo: tapa el párrafo, 3 opciones, una correcta, la
 *       oración es del párrafo; la errada se tacha y baja la puntería; la correcta cierra y sigue
 *       «¡Párrafo superado!» con puntos y puntería; la partida sigue al recargar; sonido on/off.
 *  B) Medalla de oro: con la partida sembrada (40 aciertos, 2 errores) y solo el último párrafo por
 *     hacer, al completar la caza el resumen muestra la medalla de oro y se guarda mejorPunteria.
 *  C) Sin medalla: con puntería baja el resumen explica que el oro es con 90%.
 *  D) La frase se arma en cada párrafo de TODOS los temas (respuesta entre 3 opciones distintas,
 *     ninguna otra opción en la oración, oración tomada del texto) y la respuesta no es un nombre
 *     propio cuando el párrafo tiene otro concepto (ni los distractores, si la respuesta no lo es).
 *  E) Compu: encabezado en una fila y sin desborde.
 *  Definición obligatoria (motor v2.1, en A con los tiempos reales):
 *     - ventana al centro, entera dentro de la pantalla; «Entendido» desactivado con cuenta regresiva;
 *     - la X antes de tiempo: el concepto no cuenta (sin acierto ni puntos) y lo avisa;
 *     - pasados los segundos se habilita «Entendido» y recién ahí cuenta; sin selección de texto.
 *  F) Celular emulado (Galaxy S9+, 320 px, con zoom del navegador): la página nunca es más ancha que
 *     la pantalla (ni con la barra de avance llena), la definición y la frase quedan centradas.
 *  G) Con reconocimiento de voz (simulado, motor v2.2): no hay tiempo que habilite «Entendido»; la
 *     X sin leer no cuenta; leyendo la mitad la barra avanza pero no alcanza; con el 85% leído el
 *     concepto cuenta (+20: 10 + 10 de la voz) y la ventana se cierra sola.
 *  H) Sin reconocimiento pero con micrófono (simulado, motor v2.3): se graba la lectura y se manda
 *     un WAV de 16 kHz a window.cazaTranscribir (Gemini, simulado); sin tiempo; grabación muy
 *     corta, lectura incompleta (menos del 70%) y error de conexión piden grabar de nuevo; sin
 *     permiso de micrófono lo avisa; con el 70% leído cuenta (+20) y se cierra sola.
 *  I) Si el reconocimiento de voz del navegador falla (error «network»), pasa a grabar la lectura.
 * Las partes A a F simulan un aparato sin micrófono (modo de 3 a 8 s).
 * El resto de las partes acorta los segundos de la definición con window.__cazaEscalaTiempo.
 * Capturas: salida/caza_ayuda.png, caza_celu.png, caza_definicion.png, caza_frase.png, caza_medalla.png,
 *           caza_compu.png, caza_def_s9.png, caza_frase_s9.png.
 *
 * Uso: node tools/pruebas/ver_caza.mjs        (tarda ~2 minutos)
 * Versión: v1.5.0 (2026-12-18) — motor v2.5: sin «Entendido» al leer en voz alta; «¡Párrafo superado!»
 *   con «Continuar», sin cierre automático ni cuenta regresiva y sin texto repetido.
 * v1.4.0 (2026-12-18) — motor v2.4: sin barra de tiempo en el párrafo; al 70% no se corta la
 *   lectura (sigue escuchando, cierra con la última palabra o 2 s de silencio); sin música; botón
 *   que late con la indicación; «Entendido» oculto hasta que la lectura cuenta.
 * v1.3.0 (2026-12-18) — H) lectura grabada con Gemini, I) del reconocimiento a la grabación;
 *   70% de la definición alcanza.
 * v1.2.0 (2026-12-18) — G) lectura en voz alta obligatoria con reconocimiento de voz.
 * v1.1.0 (2026-12-18) — definición obligatoria, X antes de tiempo, frase sin nombres y
 *   celular emulado (motor v2.1).
 * v1.0.0 (2026-12-18)
 */
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { abrirNavegador, servirRepo, controles, BASE, SALIDA, REPO, STUB_FIREBASE } from './comun.mjs';

const { devices } = createRequire(import.meta.url)('playwright');

const T = 'etica_aristoteles';
const DOC_VIEJO = 'export function doc(){ return {}; } export async function getDoc(){ return { exists:()=>false, data:()=>({}) }; }';
const DOC_NUEVO = `export function doc(d, c, id){ return { id }; }
export async function getDoc(r){ return { exists:()=>true, data:()=>({ foundConcepts: window.__avance || [], mejorPunteria: window.__mejorPunteria || 0, score: 50 }) }; }
export async function setDoc(r, data){ (window.__setDocs ||= []).push({ id: r && r.id, data }); }`;
if (!STUB_FIREBASE.includes(DOC_VIEJO)) throw new Error('Cambió STUB_FIREBASE en comun.mjs: actualizar ver_caza.mjs');
const FIREBASE = STUB_FIREBASE.replace(DOC_VIEJO, DOC_NUEVO);
const PARTIDA = `filosofia.caza.partida.${T}`;
const EMOJI = /\p{Extended_Pictographic}/u;

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/\s+/g, ' ').trim();
function configDe(tema) {
  const w = {};
  new Function('window', fs.readFileSync(path.join(REPO, `themes/${tema}/conceptos.js`), 'utf8'))(w);
  return w.CONCEPT_HUNT_CONFIG;
}
const CFG = configDe(T);
const CLAVES = CFG.levels.map((lv, i) => lv.concepts.map((c) => `${i}:${norm(c.term)}`));

async function abrir(b, { viewport = { width: 390, height: 844 }, escala = 1, ayudaVista = false, avance = [], partida = null, tiempo = 0.05, disp = null, voz = false, micro = false } = {}) {
  const ctx = await b.newContext(disp ? { ...disp } : { viewport, deviceScaleFactor: escala });
  const page = await ctx.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('dialog', (d) => d.dismiss());
  await page.addInitScript(([vista, av, part, clave, tiempo, voz, micro]) => {
    delete window.SpeechRecognition;
    // Micrófono: sin él, la caza usa el tiempo de 3 a 8 s; con él (simulado: un tono), graba la lectura
    if (!micro) Object.defineProperty(navigator, 'mediaDevices', { value: undefined });
    else navigator.mediaDevices.getUserMedia = async () => {
      if (window.__micError) { const e = new Error('denegado'); e.name = window.__micError; throw e; }
      const c = new AudioContext(); const o = c.createOscillator(); const d = c.createMediaStreamDestination();
      o.connect(d); o.start(); return d.stream;
    };
    // Reconocimiento de voz simulado: la prueba «dice» texto con window.__decir(texto)
    class RecFalso { start() { window.__rec = this; } stop() { if (window.__rec === this) window.__rec = null; } }
    Object.defineProperty(window, 'webkitSpeechRecognition', { value: voz ? RecFalso : undefined });
    window.__decir = (t) => window.__rec && window.__rec.onresult({ resultIndex: 0, results: [[{ transcript: t }]] });
    window.__avance = av;
    if (tiempo !== 1) window.__cazaEscalaTiempo = tiempo;
    window.__sonidos = [];
    const playOriginal = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { window.__sonidos.push(this.src.split('/').pop()); return playOriginal.call(this); };
    try {
      if (!sessionStorage.getItem('__sembrado')) {
        if (vista) localStorage.setItem('filosofia.caza.ayuda', '1');
        if (part) localStorage.setItem(clave, JSON.stringify(part));
        sessionStorage.setItem('__sembrado', '1');
      }
    } catch {}
    window.__mas = 0;
    new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.classList?.contains('caza-mas')) window.__mas++; })))
      .observe(document, { childList: true, subtree: true });
  }, [ayudaVista, avance, partida, PARTIDA, tiempo, voz, micro]);
  await servirRepo(page, { firebaseJs: FIREBASE });
  await page.goto(`${BASE}/caza_conceptos.html?tema=${T}&theme=${T}`);
  await page.waitForFunction(() => document.querySelectorAll('#paragraph .token').length > 0, null, { timeout: 25000 });
  await page.waitForTimeout(300);
  return { page, ctx, errores };
}

const esperarLectura = (page) => page.waitForFunction(() => !document.getElementById('paragraph').classList.contains('leyendo'), null, { timeout: 15000 });
const pendiente = (page) => page.evaluate(() => {
  const hechos = new Set([...document.querySelectorAll('#paragraph .token.correct')].map((t) => t.dataset.key));
  return [...document.querySelectorAll('#paragraph .token[data-correct="1"]')].find((x) => !hechos.has(x.dataset.key))?.dataset.key;
});
async function tocarConcepto(page) {
  const key = await pendiente(page);
  if (!key) return false;
  await page.locator(`#paragraph .token[data-key="${key}"]`).first().click();
  await page.waitForSelector('#close-meaning:not([disabled])', { timeout: 10000 });
  await page.click('#close-meaning');
  await page.waitForTimeout(600);
  return true;
}
// Ventana de la definición: centrada y entera dentro de la pantalla
const ventanaDef = (page) => page.evaluate(() => {
  const s = document.getElementById('meaning-sheet');
  const r = s.getBoundingClientRect();
  const b = document.getElementById('close-meaning');
  return { abierta: s.classList.contains('open'), modo: s.classList.contains('modo-def'),
    centro: Math.abs((r.left + r.right) / 2 - innerWidth / 2) < 3 && Math.abs((r.top + r.bottom) / 2 - innerHeight / 2) < 40,
    dentro: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
    boton: b.textContent, desactivado: b.disabled, oculto: b.hidden, color: getComputedStyle(b).backgroundColor,
    termino: document.querySelector('#meaning-title .def-termino')?.textContent || '',
    ancho: document.documentElement.scrollWidth, vista: innerWidth };
});
const datos = (page) => page.evaluate(() => ({
  punteria: document.getElementById('punteria').textContent,
  racha: document.getElementById('streak').textContent,
  multi: document.getElementById('multi').hidden ? '' : document.getElementById('multi').textContent,
  lectura: !document.getElementById('lectura').hidden,
  lecturaTexto: document.getElementById('lectura-texto').textContent,
  error: document.getElementById('lectura').classList.contains('error'),
  leyendo: document.getElementById('paragraph').classList.contains('leyendo'),
  mas: window.__mas
}));
const frase = (page) => page.evaluate(() => {
  const d = document.getElementById('caza-frase');
  if (!d || d.hidden) return null;
  const card = d.querySelector('.caza-card').getBoundingClientRect();
  const r = d.getBoundingClientRect();
  return {
    tapa: r.width >= innerWidth - 1 && r.height >= innerHeight - 1, dentro: card.left >= 0 && card.right <= innerWidth && card.bottom <= innerHeight,
    opciones: [...d.querySelectorAll('.caza-opc')].map((o) => ({ t: o.textContent, ok: o.dataset.ok === '1', mal: o.classList.contains('mal'), dis: o.disabled })),
    texto: d.querySelector('.caza-frase').textContent, hueco: d.querySelector('.caza-hueco').textContent.trim(),
    msj: d.querySelector('.caza-msj').textContent, color: getComputedStyle(d.querySelector('.caza-opc')).borderTopColor
  };
});

async function main_ver_caza() {
  const { check, fin } = controles();
  const b = await abrirNavegador();

  // ---------------- A) Celular, primera vez ----------------
  {
    const { page, ctx, errores } = await abrir(b, { escala: 2, tiempo: 1 });
    const ay = await page.evaluate(() => {
      const d = document.getElementById('caza-ayuda');
      const c = d && d.querySelector('.caza-card').getBoundingClientRect();
      return d && { visible: !d.hidden, centro: Math.abs((c.top + c.bottom) / 2 - innerHeight / 2) < 60, dentro: c.bottom <= innerHeight && c.right <= innerWidth,
        boton: getComputedStyle(document.getElementById('caza-ayuda-empezar')).backgroundColor, texto: d.textContent };
    });
    check('primera vez: ventana «Cómo se juega» al centro', ay && ay.visible && ay.centro && ay.dentro, JSON.stringify(ay && { ...ay, texto: undefined }));
    check('  explica leer, tocar, definición, frase, puntería, racha y medalla', ay && ['Leé el párrafo', 'Tocá los conceptos', 'Leé la definición', 'Completá la frase', 'Puntería', 'Racha', 'Medalla de oro'].every((t) => ay.texto.includes(t)));
    check('  «Empezar» violeta', ay && ay.boton === 'rgb(128, 90, 213)', ay?.boton);
    await page.screenshot({ path: path.join(SALIDA, 'caza_ayuda.png') });
    const viejo = await page.evaluate(() => ({ instr: !!document.querySelector('.instructions-compact'), vidas: document.querySelectorAll('.life').length,
      puntos: !!document.getElementById('difficulty-dots'), emojis: [...document.querySelectorAll('button')].map((x) => x.textContent).filter((t) => /\p{Extended_Pictographic}/u.test(t)) }));
    check('sin indicaciones fijas, sin corazones ni puntitos de nivel', !viejo.instr && viejo.vidas === 0 && !viejo.puntos, JSON.stringify(viejo));
    check('botones sin emojis', viejo.emojis.length === 0, JSON.stringify(viejo.emojis));
    await page.waitForTimeout(6500);
    let d = await datos(page);
    check('con la ayuda abierta no corren los segundos de lectura', d.leyendo && !d.lectura, JSON.stringify(d));
    const t0 = Date.now();
    await page.click('#caza-ayuda-empezar');
    await page.waitForTimeout(400);
    d = await datos(page);
    check('al tocar «Empezar»: se cierra y empieza la lectura', await page.evaluate(() => document.getElementById('caza-ayuda').hidden) && d.lectura && /Leé el párrafo/.test(d.lecturaTexto), JSON.stringify(d));
    const geo = await page.evaluate(() => {
      const chips = [...document.querySelectorAll('.caza-datos .chip')].map((c) => Math.round(c.getBoundingClientRect().top));
      return { barra: Math.round(document.querySelector('.caza-barra').getBoundingClientRect().height), parrafo: Math.round(document.getElementById('paragraph').getBoundingClientRect().top),
        chips, ancho: document.documentElement.scrollWidth };
    });
    check('encabezado de una fila (≤ 56 px)', geo.barra <= 56, `${geo.barra}px`);
    check('datos en una sola línea', new Set(geo.chips).size === 1 && geo.chips.length === 4, JSON.stringify(geo.chips));
    check('el párrafo empieza arriba (≤ 170 px)', geo.parrafo <= 170, `${geo.parrafo}px`);
    check('sin desborde horizontal', geo.ancho <= 390, `${geo.ancho}px`);
    check('al empezar el párrafo: aviso sin barra de tiempo', await page.evaluate(() => !document.getElementById('lectura-fill') && !document.querySelector('.caza-lectura-barra')));
    check('sin racha no se muestra el multiplicador', await page.evaluate(() => getComputedStyle(document.getElementById('multi')).display) === 'none');
    await page.screenshot({ path: path.join(SALIDA, 'caza_celu.png') });
    // Tocar durante la lectura: no cuenta
    const k0 = await pendiente(page);
    await page.locator(`#paragraph .token[data-key="${k0}"]`).first().click({ force: true });
    await page.waitForTimeout(300);
    const durante = await page.evaluate(() => ({ marcados: document.querySelectorAll('#paragraph .token.correct').length,
      llamar: document.getElementById('lectura').classList.contains('llamar'), abierto: document.getElementById('meaning-sheet').classList.contains('open') }));
    check('durante la lectura tocar no cuenta y el aviso llama la atención', durante.marcados === 0 && durante.llamar && !durante.abierto, JSON.stringify(durante));
    await esperarLectura(page);
    const dura = (Date.now() - t0) / 1000;
    check('la lectura dura entre 4 y 6 s', dura >= 3.8 && dura <= 7, `${dura.toFixed(1)} s`);
    check('sin selección de texto en el párrafo (no salta la búsqueda del celular)',
      await page.evaluate(() => getComputedStyle(document.getElementById('paragraph')).userSelect) === 'none');
    // Definición obligatoria, con los tiempos reales
    const kd = await pendiente(page);
    const tokenD = page.locator(`#paragraph .token[data-key="${kd}"]`).first();
    await tokenD.click();
    await page.waitForTimeout(500);
    let v = await ventanaDef(page);
    check('definición: ventana al centro y entera dentro de la pantalla', v.abierta && v.modo && v.centro && v.dentro, JSON.stringify(v));
    check('  «Entendido» desactivado con cuenta regresiva', v.desactivado && /^Entendido \(\d\)$/.test(v.boton), v.boton);
    await page.screenshot({ path: path.join(SALIDA, 'caza_definicion.png') });
    await page.click('#meaning-x');
    await page.waitForTimeout(300);
    const xAntes = await page.evaluate(() => ({ correctos: document.querySelectorAll('#paragraph .token.correct').length, porLeer: document.querySelectorAll('#paragraph .token.por-leer').length,
      aviso: document.getElementById('hint-slot').textContent, abierta: document.getElementById('meaning-sheet').classList.contains('open'), frase: !!document.querySelector('#caza-frase:not([hidden])') }));
    d = await datos(page);
    check('  la X antes de tiempo: el concepto no cuenta y lo avisa', !xAntes.abierta && xAntes.correctos === 0 && xAntes.porLeer === 0 && /no cuenta todavía/.test(xAntes.aviso) && !xAntes.frase, JSON.stringify(xAntes));
    check('  ni suma acierto ni puntos', d.racha === '0' && d.mas === 0, JSON.stringify(d));
    await tokenD.click();
    const t1 = Date.now();
    await page.waitForTimeout(1200);
    await page.click('#close-meaning', { force: true });
    await page.waitForTimeout(200);
    v = await ventanaDef(page);
    check('  tocar «Entendido» antes de tiempo no hace nada', v.abierta && v.desactivado, JSON.stringify(v));
    await page.waitForSelector('#close-meaning:not([disabled])', { timeout: 10000 });
    const espera = (Date.now() - t1) / 1000;
    v = await ventanaDef(page);
    check('  pasados unos segundos (3 a 8) se habilita «Entendido» violeta (o el violeta del hover)', espera >= 2.8 && espera <= 8.6 && v.boton === 'Entendido' && ['rgb(128, 90, 213)', 'rgb(107, 70, 193)'].includes(v.color), `${espera.toFixed(1)} s · ${v.boton} · ${v.color}`);
    await page.click('#close-meaning');
    await page.waitForTimeout(500);
    d = await datos(page);
    check('  con «Entendido» el concepto cuenta', await page.evaluate(() => document.querySelectorAll('#paragraph .token.correct').length) === 1 && d.racha === '1' && d.mas === 1, JSON.stringify(d));
    await page.evaluate(() => { window.__cazaEscalaTiempo = 0.05; });
    // 3 aciertos: racha ×2, puntos flotan, puntería 100%
    for (let i = 0; i < 2; i++) await tocarConcepto(page);
    d = await datos(page);
    check('3 aciertos seguidos: racha 3 con ×2', d.racha === '3' && d.multi === '×2', JSON.stringify(d));
    check('  el ×2 se ve', await page.evaluate(() => getComputedStyle(document.getElementById('multi')).display) !== 'none');
    check('los puntos flotan al acertar', d.mas === 3, `${d.mas}`);
    check('puntería 100%', d.punteria === '100%', d.punteria);
    // 3 errores: bloqueo 2 s y después la ayuda
    const errados = page.locator('#paragraph .token:not([data-correct])');
    for (let k = 0; k < 3; k++) { await errados.nth(k + 2).click(); await page.waitForTimeout(150); }
    d = await datos(page);
    check('3 errores seguidos: «Leé de nuevo» en rojo y el párrafo bloqueado', d.lectura && d.error && d.leyendo && /Leé de nuevo/.test(d.lecturaTexto), JSON.stringify(d));
    check('  la puntería baja (3 de 6) y la racha se corta', d.punteria === '50%' && d.racha === '0' && d.multi === '', JSON.stringify(d));
    const k1 = await pendiente(page);
    await page.locator(`#paragraph .token[data-key="${k1}"]`).first().click({ force: true });
    await page.waitForTimeout(200);
    check('  durante el bloqueo tocar no cuenta', await page.evaluate(() => document.querySelectorAll('#paragraph .token.correct').length) === 3);
    await page.waitForTimeout(2200);
    d = await datos(page);
    const ayuda = await page.$$eval('#paragraph .ayuda-caza', (ts) => ts.length);
    check('  a los 2 s se desbloquea y se ilumina la ayuda', !d.leyendo && !d.lectura && ayuda === 1, JSON.stringify({ ...d, ayuda }));
    // Terminar el párrafo: «Completá la frase»
    while (await tocarConcepto(page)) { /* sigue */ }
    await page.waitForSelector('#caza-frase:not([hidden])', { timeout: 6000 }).catch(() => {});
    let f = await frase(page);
    check('al terminar el párrafo aparece «Completá la frase» y tapa el párrafo', f && f.tapa && f.dentro, JSON.stringify(f && { tapa: f.tapa, dentro: f.dentro }));
    const correcta = f && f.opciones.find((o) => o.ok);
    check('  3 opciones distintas y una sola correcta', f && f.opciones.length === 3 && new Set(f.opciones.map((o) => o.t)).size === 3 && f.opciones.filter((o) => o.ok).length === 1, JSON.stringify(f?.opciones));
    const textoParrafo = norm(await page.evaluate(() => document.getElementById('paragraph').textContent));
    check('  la oración completa es del párrafo', f && correcta && textoParrafo.includes(norm(f.texto.replace(/\u00a0/, correcta.t))), f?.texto);
    check('  opciones violetas', f && f.color === 'rgb(128, 90, 213)', f?.color);
    await page.waitForTimeout(400);   // fin de la animación de entrada
    await page.screenshot({ path: path.join(SALIDA, 'caza_frase.png') });
    const antes = (await datos(page)).punteria;
    await page.locator('#caza-frase .caza-opc:not([data-ok])').first().click();
    await page.waitForTimeout(300);
    f = await frase(page);
    d = await datos(page);
    check('  la opción errada se tacha, se desactiva y avisa', f && f.opciones.some((o) => o.mal && o.dis) && /No es ese/.test(f.msj), JSON.stringify(f?.opciones));
    check('  y baja la puntería', parseInt(d.punteria, 10) < parseInt(antes, 10), `${antes} → ${d.punteria}`);
    await page.click('#caza-frase .caza-opc[data-ok="1"]');
    await page.waitForTimeout(400);
    f = await frase(page);
    check('  la correcta completa la frase y suma puntos', f && f.hueco === correcta.t && /¡Bien!/.test(f.msj) && /\+\d+ puntos/.test(f.msj), JSON.stringify(f && { hueco: f.hueco, msj: f.msj }));
    await page.waitForTimeout(2000);
    const cartel = await page.evaluate(() => ({ frase: document.getElementById('caza-frase').hidden, titulo: document.getElementById('meaning-title').textContent,
      cuerpo: document.getElementById('meaning-body').textContent, abierto: document.getElementById('meaning-sheet').classList.contains('open') }));
    check('después: «¡Párrafo superado!» con puntos y puntería en una línea', cartel.frase && cartel.abierto && cartel.titulo === '¡Párrafo superado!' && /\d+ puntos · puntería \d+%/.test(cartel.cuerpo), JSON.stringify(cartel));
    await page.waitForTimeout(5000);
    const cartel2 = await page.evaluate(() => ({ abierto: document.getElementById('meaning-sheet').classList.contains('open'), boton: document.getElementById('close-meaning').textContent,
      visible: !document.getElementById('close-meaning').hidden, cuenta: !!document.getElementById('countdown') || !!document.querySelector('.auto-close-bar'),
      repetido: /Cazaste todos/.test(document.getElementById('meaning-body').textContent) }));
    check('  no se cierra solo, sin cuenta regresiva ni texto repetido: botón «Continuar»', cartel2.abierto && cartel2.boton === 'Continuar' && cartel2.visible && !cartel2.cuenta && !cartel2.repetido, JSON.stringify(cartel2));
    const punteriaFinal = (await datos(page)).punteria;
    // Sonido on/off con ícono
    await page.click('#close-meaning').catch(() => {});
    await page.waitForTimeout(300);
    await page.click('#mute-btn');
    const mute = await page.evaluate(() => ({ c: document.getElementById('mute-btn').classList.contains('silenciado'), a: document.getElementById('mute-btn').getAttribute('aria-label') }));
    check('sonido: el botón cambia de ícono y de nombre', mute.c && mute.a === 'Activar efectos', JSON.stringify(mute));
    // Recargar: sin ayuda, misma puntería; el ? la abre
    await page.reload();
    await page.waitForFunction(() => document.querySelectorAll('#paragraph .token').length > 0, null, { timeout: 25000 });
    await page.waitForTimeout(500);
    const re = await page.evaluate(() => ({ ayuda: !!document.getElementById('caza-ayuda') && !document.getElementById('caza-ayuda').hidden, punteria: document.getElementById('punteria').textContent }));
    check('al recargar no vuelve a salir la ayuda', !re.ayuda, JSON.stringify(re));
    check('la partida sigue (misma puntería)', re.punteria === punteriaFinal, `${punteriaFinal} → ${re.punteria}`);
    await page.click('#ayuda-btn');
    await page.waitForTimeout(300);
    check('el botón ? abre la ayuda', await page.evaluate(() => !document.getElementById('caza-ayuda').hidden));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    check('Escape la cierra', await page.evaluate(() => document.getElementById('caza-ayuda').hidden));
    check('A) sin errores JS', errores.length === 0, JSON.stringify(errores.slice(0, 3)));
    await ctx.close();
  }

  // ---------------- B y C) Medalla al completar la caza ----------------
  const ultimo = CLAVES.length - 1;
  for (const [nombre, partida, oro] of [['B) medalla de oro', { aciertos: 40, errores: 2, puntos: 600 }, true], ['C) sin medalla', { aciertos: 10, errores: 8, puntos: 100 }, false]]) {
    const { page, ctx, errores } = await abrir(b, { ayudaVista: true, avance: CLAVES.slice(0, ultimo).flat(), partida, escala: oro ? 2 : 1 });
    await esperarLectura(page);
    while (await tocarConcepto(page)) { /* sigue */ }
    await page.waitForSelector('#caza-frase:not([hidden]) .caza-opc[data-ok="1"]', { timeout: 6000 });
    await page.click('#caza-frase .caza-opc[data-ok="1"]');
    await page.waitForSelector('#meaning-sheet.open.modo-parrafo', { timeout: 6000 });
    await page.waitForTimeout(1500);
    check(`  ${nombre}: el resumen final espera a «Continuar»`, await page.evaluate(() => getComputedStyle(document.getElementById('summary-dialog') || document.body).display !== 'flex'));
    await page.click('#close-meaning');
    await page.waitForTimeout(1500);
    const r = await page.evaluate((clave) => {
      const m = document.getElementById('caza-medalla');
      return { resumen: getComputedStyle(document.getElementById('summary-dialog') || document.body).display === 'flex',
        medalla: m && m.textContent, oro: m && m.classList.contains('oro'), guardado: window.__setDocs || [], partida: localStorage.getItem(clave) };
    }, PARTIDA);
    const esperada = Math.round(((partida.aciertos + CLAVES[ultimo].length + 1) / (partida.aciertos + partida.errores + CLAVES[ultimo].length + 1)) * 100);
    check(`${nombre}: resumen con la puntería final (${esperada}%)`, r.resumen && r.medalla && r.medalla.includes(`Puntería ${esperada}%`), r.medalla);
    if (oro) {
      check('  medalla de oro', r.oro && /Medalla de oro/.test(r.medalla));
      check('  se guarda mejorPunteria en el documento de la caza', r.guardado.length === 1 && r.guardado[0].id === `alu1_${T}_caza` && r.guardado[0].data.mejorPunteria === esperada, JSON.stringify(r.guardado));
      await page.screenshot({ path: path.join(SALIDA, 'caza_medalla.png') });
    } else {
      check('  sin oro, explica que se gana con 90%', !r.oro && /90%/.test(r.medalla));
    }
    check('  la partida vuelve a cero', r.partida === null, String(r.partida));
    check(`  ${nombre}: sin errores JS`, errores.length === 0, JSON.stringify(errores.slice(0, 3)));
    await ctx.close();
  }

  // ---------------- D) La frase se arma en todos los temas ----------------
  {
    const { page, ctx } = await abrir(b, { ayudaVista: true });
    const temas = fs.readdirSync(path.join(REPO, 'themes')).filter((t) => fs.existsSync(path.join(REPO, 'themes', t, 'conceptos.js')));
    const fallas = [];
    const fallasNombre = [];
    const soloNombres = [];
    for (const t of temas) {
      const cfg = configDe(t);
      const res = await page.evaluate((c) => c.levels.map((lv, i) => {
        const respuestas = [];
        const nombres = [];
        const div = document.createElement('div'); div.innerHTML = lv.html;
        const texto = div.textContent.replace(/\s+/g, ' ');
        const malos = [];
        for (let k = 0; k < 15; k++) {
          const f = window.cazaArmarFrase(lv, c, i);
          if (!f) { malos.push('sin frase'); break; }
          const oracion = (f.antes + f.respuesta + f.despues);
          // palabra completa: «forma» no está en «forman» ni «Sol» en «solo»
          const L = 'a-záéíóúüñA-ZÁÉÍÓÚÜÑ0-9_';
          const esta = (o) => new RegExp(`(^|[^${L}])${o.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=[^${L}]|$)`, 'i').test(oracion);
          const otrasEnOracion = f.opciones.filter((o) => o !== f.respuesta && esta(o));
          if (f.opciones.length !== 3 || new Set(f.opciones).size !== 3 || !f.opciones.includes(f.respuesta) || otrasEnOracion.length
            || !texto.toLowerCase().includes(oracion.toLowerCase())) malos.push(JSON.stringify(f));
          respuestas.push(f.respuesta);
          if (!window.cazaEsNombre(f.respuesta) && f.opciones.some((o) => window.cazaEsNombre(o))) nombres.push(`distractor nombre: ${JSON.stringify(f.opciones)}`);
        }
        // si alguna vez salió un concepto, nunca debe salir un nombre como respuesta
        const conNombre = respuestas.filter((r) => window.cazaEsNombre(r));
        if (conNombre.length && conNombre.length < respuestas.length) nombres.push(`respuesta nombre: ${conNombre[0]}`);
        return { malos, nombres, soloNombres: respuestas.length > 0 && conNombre.length === respuestas.length };
      }), cfg);
      res.forEach((m, i) => {
        if (m.malos.length) fallas.push(`${t} párrafo ${i + 1}: ${m.malos[0]}`);
        if (m.nombres.length) fallasNombre.push(`${t} párrafo ${i + 1}: ${m.nombres[0]}`);
        if (m.soloNombres) soloNombres.push(`${t} ${i + 1}`);
      });
    }
    check(`D) la frase se arma bien en todos los párrafos de ${temas.length} temas`, fallas.length === 0, fallas.slice(0, 4).join(' | '));
    check('D) sin nombres propios: ni de respuesta (si hay otro concepto) ni de distractor', fallasNombre.length === 0, fallasNombre.slice(0, 4).join(' | '));
    if (soloNombres.length) console.log(`   (párrafos cuya frase solo puede preguntar un nombre: ${soloNombres.join(', ')})`);
    await ctx.close();
  }

  // ---------------- E) Compu ----------------
  {
    const { page, ctx, errores } = await abrir(b, { viewport: { width: 1280, height: 800 }, ayudaVista: true });
    const g = await page.evaluate(() => ({ barra: Math.round(document.querySelector('.caza-barra').getBoundingClientRect().height), ancho: document.documentElement.scrollWidth }));
    check('E) compu: encabezado de una fila y sin desborde', g.barra <= 60 && g.ancho <= 1280, JSON.stringify(g));
    await page.screenshot({ path: path.join(SALIDA, 'caza_compu.png') });
    check('E) sin errores JS', errores.length === 0, JSON.stringify(errores.slice(0, 3)));
    await ctx.close();
  }

  // ---------------- F) Celular emulado (Galaxy S9+) ----------------
  {
    const { page, ctx, errores } = await abrir(b, { disp: devices['Galaxy S9+'], ayudaVista: true });
    await esperarLectura(page);
    const anchos = [];
    const medir = async (cuando) => anchos.push({ cuando, ...(await page.evaluate(() => ({ ancho: document.documentElement.scrollWidth, vista: innerWidth }))) });
    await medir('inicio');
    const kd = await pendiente(page);
    await page.locator(`#paragraph .token[data-key="${kd}"]`).first().click();
    await page.waitForTimeout(400);
    const v = await ventanaDef(page);
    check('F) celular: la definición centrada y entera', v.abierta && v.centro && v.dentro, JSON.stringify(v));
    await page.screenshot({ path: path.join(SALIDA, 'caza_def_s9.png') });
    await page.waitForSelector('#close-meaning:not([disabled])', { timeout: 10000 });
    await page.click('#close-meaning');
    await page.waitForTimeout(500);
    await medir('1 concepto');
    while (await tocarConcepto(page)) await medir('concepto');
    await page.waitForSelector('#caza-frase:not([hidden])', { timeout: 6000 }).catch(() => {});
    await page.waitForTimeout(400);
    await medir('frase');
    const f = await frase(page);
    const centrada = await page.evaluate(() => {
      const c = document.querySelector('#caza-frase .caza-card')?.getBoundingClientRect();
      return c && Math.abs((c.left + c.right) / 2 - innerWidth / 2) < 3;
    });
    check('F) celular: «Completá la frase» centrada y entera', f && f.tapa && f.dentro && centrada, JSON.stringify(f && { tapa: f.tapa, dentro: f.dentro, centrada }));
    await page.screenshot({ path: path.join(SALIDA, 'caza_frase_s9.png') });
    const anchas = anchos.filter((a) => a.ancho > a.vista);
    check(`F) celular: la página nunca es más ancha que la pantalla (${anchos.length} medidas)`, anchas.length === 0, JSON.stringify(anchas.slice(0, 3)));
    check('F) sin errores JS', errores.length === 0, JSON.stringify(errores.slice(0, 3)));
    await ctx.close();
  }

  // ---------------- G) Con reconocimiento de voz: hay que leer en voz alta ----------------
  {
    const { page, ctx, errores } = await abrir(b, { ayudaVista: true, voz: true });
    await esperarLectura(page);
    const kd = await pendiente(page);
    const tok = page.locator(`#paragraph .token[data-key="${kd}"]`).first();
    await tok.click();
    await page.waitForTimeout(1500);   // con el tiempo acortado, el viejo «Entendido» ya se habría habilitado
    let v = await ventanaDef(page);
    check('G) con voz: «Entendido» oculto y no se habilita con el tiempo', v.abierta && v.desactivado && v.oculto, JSON.stringify(v));
    const bv = await page.evaluate(() => { const x = document.getElementById('def-voz'); return { t: x.textContent, late: x.classList.contains('llamar'),
      anim: getComputedStyle(x).animationName, color: getComputedStyle(x).backgroundColor, msj: document.getElementById('def-msj').textContent }; });
    check('G) un solo llamado: el botón violeta late y dice qué hacer, sin otro aviso', /^Tocá y leé en voz alta/.test(bv.t) && bv.late && bv.anim === 'defLlamar' && bv.color === 'rgb(128, 90, 213)' && bv.msj === '', JSON.stringify(bv));
    await page.click('#meaning-x');
    await page.waitForTimeout(300);
    let r = await page.evaluate(() => ({ correctos: document.querySelectorAll('#paragraph .token.correct').length, aviso: document.getElementById('hint-slot').textContent }));
    check('G) la X sin leer en voz alta no cuenta', r.correctos === 0 && /en voz alta/.test(r.aviso), JSON.stringify(r));
    await tok.click();
    await page.waitForTimeout(300);
    await page.click('#def-voz', { force: true });
    const palabras = await page.$$eval('#meaning-body .def-pal', (ps) => ps.map((p) => p.textContent));
    await page.evaluate((t) => window.__decir(t), palabras.slice(0, Math.floor(palabras.length / 2)).join(' '));
    await page.waitForTimeout(300);
    r = await page.evaluate(() => ({ leidas: document.querySelectorAll('#meaning-body .def-pal.leida').length, barra: document.getElementById('def-fill').style.width,
      desactivado: document.getElementById('close-meaning').disabled }));
    check('G) leyendo la mitad: se marcan las palabras y avanza la barra, pero no alcanza', r.leidas > 0 && parseInt(r.barra, 10) > 0 && parseInt(r.barra, 10) < 100 && r.desactivado, JSON.stringify(r));
    check('G) escuchando, el botón deja de latir', await page.evaluate(() => !document.getElementById('def-voz').classList.contains('llamar') && /escucho/.test(document.getElementById('def-voz').textContent)));
    // 75%: ya cuenta, pero no se corta la lectura
    await page.evaluate((t) => window.__decir(t), palabras.slice(0, Math.ceil(palabras.length * 0.75)).join(' '));
    await page.waitForTimeout(800);
    r = await page.evaluate(() => ({ abierta: document.getElementById('meaning-sheet').classList.contains('open'), escuchando: !!window.__rec,
      entendido: !document.getElementById('close-meaning').hidden && !document.getElementById('close-meaning').disabled, sonidos: window.__sonidos.slice() }));
    check('G) al 70% no corta: sigue escuchando, sin «Entendido» y sin música', r.abierta && r.escuchando && !r.entendido && !r.sonidos.includes('celebration.mp3'), JSON.stringify(r));
    await page.evaluate((t) => window.__decir(t), palabras.slice(0, Math.ceil(palabras.length * 0.85)).join(' '));
    await page.waitForTimeout(1500);
    check('G) mientras sigue leyendo, la ventana no se cierra', await page.evaluate(() => document.getElementById('meaning-sheet').classList.contains('open')));
    await page.waitForTimeout(1600);   // 2 s de silencio
    r = await page.evaluate(() => ({ abierta: document.getElementById('meaning-sheet').classList.contains('open'), correctos: document.querySelectorAll('#paragraph .token.correct').length,
      mas: document.querySelector('.caza-mas')?.textContent || '', racha: document.getElementById('streak').textContent, sonidos: window.__sonidos.slice(), escuchando: !!window.__rec }));
    check('G) con 2 s de silencio termina: cuenta +20, se cierra y deja de escuchar, sin música', !r.abierta && r.correctos === 1 && /20/.test(r.mas) && r.racha === '1' && !r.escuchando && !r.sonidos.includes('celebration.mp3'), JSON.stringify(r));
    // otro concepto leído completo: cierra enseguida de la última palabra
    const k2 = await pendiente(page);
    await page.locator(`#paragraph .token[data-key="${k2}"]`).first().click();
    await page.waitForTimeout(300);
    await page.click('#def-voz', { force: true });
    const pal2 = await page.$$eval('#meaning-body .def-pal', (ps) => ps.map((p) => p.textContent));
    await page.evaluate((t) => window.__decir(t), pal2.join(' '));
    await page.waitForTimeout(1800);
    check('G) leída hasta la última palabra: se cierra enseguida', await page.evaluate(() => !document.getElementById('meaning-sheet').classList.contains('open') && document.querySelectorAll('#paragraph .token.correct').length === 2));
    check('G) sin errores JS', errores.length === 0, JSON.stringify(errores.slice(0, 3)));
    await ctx.close();
  }

  // ---------------- H) Sin reconocimiento, con micrófono: se graba y Gemini transcribe ----------------
  {
    const { page, ctx, errores } = await abrir(b, { ayudaVista: true, micro: true });
    await esperarLectura(page);
    // Gemini simulado: devuelve window.__transcripcion (o falla si es null) y anota lo que recibe
    await page.evaluate(() => {
      window.__audios = [];
      window.cazaTranscribir = async (a) => { window.__audios.push(a); if (window.__transcripcion === null) throw new Error('sin red'); return window.__transcripcion; };
    });
    const kd = await pendiente(page);
    const tok = page.locator(`#paragraph .token[data-key="${kd}"]`).first();
    await tok.click();
    await page.waitForTimeout(1200);
    const estado = () => page.evaluate(() => ({ boton: document.getElementById('def-voz').textContent, oculto: document.getElementById('def-voz').hidden,
      entendido: document.getElementById('close-meaning').textContent, desactivado: document.getElementById('close-meaning').disabled, entendidoOculto: document.getElementById('close-meaning').hidden,
      msj: document.getElementById('def-msj').textContent, leidas: document.querySelectorAll('#meaning-body .def-pal.leida').length,
      abierta: document.getElementById('meaning-sheet').classList.contains('open'), correctos: document.querySelectorAll('#paragraph .token.correct').length }));
    let e = await estado();
    check('H) sin reconocimiento: «Grabar mi lectura» y sin tiempo que habilite «Entendido»', !e.oculto && /^Tocá y leé en voz alta/.test(e.boton) && e.desactivado && e.entendidoOculto && e.msj === '', JSON.stringify(e));
    const palabras = await page.$$eval('#meaning-body .def-pal', (ps) => ps.map((p) => p.textContent));
    const grabar = async (ms, texto) => {
      await page.evaluate((t) => { window.__transcripcion = t; }, texto);
      await page.click('#def-voz', { force: true });
      await page.waitForTimeout(250);
      const g = await estado();
      await page.waitForTimeout(ms);
      await page.click('#def-voz', { force: true });
      await page.waitForTimeout(500);
      return g;
    };
    // grabación muy corta
    let g = await grabar(200, palabras.join(' '));
    check('H) grabando: el botón dice que se toca al terminar', /tocá al terminar de leer/.test(g.boton), g.boton);
    e = await estado();
    check('H) grabación muy corta: pide grabar de nuevo y no llama a Gemini', /muy corta/.test(e.msj) && await page.evaluate(() => window.__audios.length) === 0 && e.desactivado, e.msj);
    // lectura incompleta (60%)
    await grabar(1600, palabras.slice(0, Math.floor(palabras.length * 0.6)).join(' '));
    e = await estado();
    const wav = await page.evaluate(() => { const a = window.__audios[0] || ''; const b = atob(a.slice(0, 64)); return { largo: a.length, riff: b.slice(0, 4), frec: b.charCodeAt(24) | (b.charCodeAt(25) << 8) }; });
    check('H) se manda un WAV de 16 kHz con la grabación', wav.riff === 'RIFF' && wav.frec === 16000 && wav.largo > 20000, JSON.stringify(wav));
    check('H) leyendo el 60%: marca lo leído, avisa que falta y no cuenta', e.leidas > 0 && /hace falta el 70%/.test(e.msj) && e.desactivado && /^Tocá y leé en voz alta/.test(e.boton), JSON.stringify(e));
    // error de conexión
    await grabar(1300, null);
    e = await estado();
    check('H) sin conexión con Gemini: pide probar de nuevo', /No se pudo revisar/.test(e.msj) && e.desactivado, e.msj);
    // sin permiso de micrófono
    await page.evaluate(() => { window.__micError = 'NotAllowedError'; });
    await page.click('#def-voz', { force: true });
    await page.waitForTimeout(300);
    e = await estado();
    check('H) sin permiso de micrófono: pide permitirlo', /Permitilo/.test(e.msj) && /^Tocá y leé en voz alta/.test(e.boton) && e.desactivado, e.msj);
    await page.evaluate(() => { window.__micError = null; });
    // la X sin leer no cuenta
    await page.click('#meaning-x');
    await page.waitForTimeout(300);
    check('H) la X sin leer no cuenta', await page.evaluate(() => document.querySelectorAll('#paragraph .token.correct').length) === 0 && /en voz alta/.test(await page.textContent('#hint-slot')));
    // lectura completa (75%)
    await tok.click();
    await page.waitForTimeout(400);
    await grabar(1300, palabras.slice(0, Math.ceil(palabras.length * 0.75)).join(' '));
    await page.waitForTimeout(1500);
    e = await estado();
    const mas = await page.evaluate(() => document.querySelector('.caza-mas')?.textContent || '');
    const sonidos = await page.evaluate(() => window.__sonidos.slice());
    check('H) con el 75% leído: cuenta (+20) y la ventana se cierra sola, sin música', !e.abierta && e.correctos === 1 && /20/.test(mas) && !sonidos.includes('celebration.mp3'), JSON.stringify({ ...e, mas, sonidos }));
    check('H) sin errores JS', errores.length === 0, JSON.stringify(errores.slice(0, 3)));
    await ctx.close();
  }

  // ---------------- I) El reconocimiento falla: pasa a grabar ----------------
  {
    const { page, ctx, errores } = await abrir(b, { ayudaVista: true, voz: true, micro: true });
    await esperarLectura(page);
    const kd = await pendiente(page);
    await page.locator(`#paragraph .token[data-key="${kd}"]`).first().click();
    await page.waitForTimeout(300);
    await page.click('#def-voz', { force: true });
    await page.evaluate(() => window.__rec.onerror({ error: 'network' }));
    await page.waitForTimeout(200);
    const t = await page.textContent('#def-voz');
    check('I) si el reconocimiento de voz falla, pasa a grabar la lectura', /^Tocá y leé en voz alta/.test(t) && await page.evaluate(() => !window.__rec), t);
    check('I) sin errores JS', errores.length === 0, JSON.stringify(errores.slice(0, 3)));
    await ctx.close();
  }

  await b.close();
  process.exitCode = fin();
}

main_ver_caza();
