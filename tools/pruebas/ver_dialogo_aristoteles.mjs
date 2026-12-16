/*
 * tools/pruebas/ver_dialogo_aristoteles.mjs — prueba del Diálogo con Aristóteles
 * (dialogo/index.html y dialogo/chat.html) con Firebase y la IA simulados.
 *
 * Comprueba:
 *  - selector: textos coherentes (7 intercambios, 75 %), una sola hoja de estilos, botón violeta
 *    y que lleva al chat;
 *  - chat (compu y celular): saludo con el nombre del alumno, contadores «0/7», botones violetas
 *    sin emojis, sin desborde horizontal y con la zona de mensajes visible;
 *  - el texto del alumno y de la IA se muestra sin ejecutar HTML (solo negritas);
 *  - conceptos detectados aunque falten tildes («eudaimonia», «frónesis» → «fronesis»);
 *  - pistas: 3 como máximo;
 *  - IA caída: el mensaje vuelve al cuadro y no cuenta;
 *  - el cierre aparece recién después de la respuesta al intercambio 7 y guarda una sola vez
 *    (moduleId dialogo_aristoteles);
 *  - la tarjeta del inicio dice 7; sin errores JS.
 *
 * Uso:  node tools/pruebas/ver_dialogo_aristoteles.mjs
 * Versión: v1.0.0 (2026-12-16)
 */
import fs from 'fs';
import path from 'path';
import { abrirNavegador, servirRepo, controles, BASE, REPO, SALIDA, STUB_FIREBASE } from './comun.mjs';

const VIOLETA = 'rgb(128, 90, 213)';
const EMOJI = /\p{Extended_Pictographic}/u;

const FIRESTORE = `export function getFirestore(){ return {}; } export function doc(d,...p){ return { path: p.join('/') }; }
export async function getDoc(r){ return r.path.startsWith('users/')
  ? { exists:()=>true, data:()=>({ nombres:'Ana María', fechaNacimiento:'2009-03-10' }) }
  : { exists:()=>false, data:()=>({}) }; }
export function collection(d,n){ return {n}; } export function where(c,o,v){ return {c,v}; } export function query(col,...f){ return {...col,f}; }
export async function getDocs(){ return { docs: [], forEach(){} }; }`;

// IA simulada: window.__modoIA = 'ok' | 'caida'
const FUNCIONES = `export function getFunctions(){ return {}; }
export function httpsCallable(){ return async (data) => {
  (window.__llamadas ||= []).push(JSON.parse(JSON.stringify(data)));
  if (window.__modoIA === 'caida') { const e = new Error('no'); e.code = 'functions/unavailable'; throw e; }
  const n = window.__llamadas.length;
  return { data: { respuesta: 'Respuesta <strong>' + n + '</strong> de Aristóteles. <img src=x onerror="window.__xss=1"> ¿Y qué es la **virtud**?' } };
}; }`;
const gstatic = (url) => (url.includes('functions') ? FUNCIONES : url.includes('firestore') ? FIRESTORE
  : url.includes('firebase-app') ? 'export function initializeApp(){ return {}; } export function getApp(){ return {}; }'
  : 'export function getAuth(){ return { currentUser:{uid:"alu1"} }; }');

const MENSAJES = [
  'Creo que mi signo no me define, son mis hábitos los que forman mi carácter cada día.',
  'Para mí la eudaimonia es vivir bien, no solo pasarla bien un rato con los amigos.',
  'La fronesis me ayuda a decidir qué hacer cuando tengo miedo de hablar en clase.',
  'La valentia está entre la cobardía y la temeridad, como un término medio entre dos extremos.',
  'La templanza la necesito con el celular: ni usarlo todo el día ni tirarlo a la basura.',
  'La justicia es darle a cada uno lo que le corresponde, también en el grupo de trabajo.',
  'Entonces la virtud es un hábito que se aprende practicando, como aprender a tocar la guitarra.',
];

async function abrir(b, url, viewport) {
  const context = await b.newContext({ viewport });
  const page = await context.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  await servirRepo(page, { firebaseJs: STUB_FIREBASE, gstatic });
  await page.goto(`${BASE}/${url}`);
  await page.waitForTimeout(700);
  return { page, errores, context };
}

async function mandar(page, texto) {
  await page.fill('#inputMensaje', texto);
  await page.click('#btnEnviar');
  await page.waitForFunction(() => !document.querySelector('.typing-indicator'), null, { timeout: 5000 });
  await page.waitForTimeout(100);
}

async function botones(page) {
  return page.$$eval('button', (bs) => bs.filter((b) => b.offsetParent !== null && !b.classList.contains('btn-close-modal'))
    .map((b) => ({ id: b.id, texto: b.textContent.trim(), fondo: getComputedStyle(b).backgroundColor })));
}

async function main_ver_dialogo_aristoteles() {
  const { check, fin } = controles();
  const b = await abrirNavegador();

  // ---------- Selector ----------
  {
    const { page, errores, context } = await abrir(b, 'dialogo/index.html', { width: 1280, height: 800 });
    const html = fs.readFileSync(path.join(REPO, 'dialogo/index.html'), 'utf8');
    check('selector: una sola hoja de estilos', (html.match(/index_dialogo\.css/g) || []).length === 1);
    const texto = await page.textContent('.info-section');
    check('selector: 7 intercambios y 75 %', /7 intercambios/.test(texto) && /75 %/.test(texto) && !/10 intercambios|80%|badge/i.test(texto), texto.replace(/\s+/g, ' '));
    const btn = await page.$eval('.btn-comenzar', (e) => ({ fondo: getComputedStyle(e).backgroundColor, texto: e.textContent }));
    check('selector: botón violeta sin emojis', btn.fondo === VIOLETA && !EMOJI.test(btn.texto), JSON.stringify(btn));
    await page.click('.btn-comenzar');
    await page.waitForURL(/dialogo\/chat\.html\?filosofo=aristoteles/, { timeout: 5000 }).catch(() => {});
    check('selector: lleva al chat', page.url().includes('dialogo/chat.html?filosofo=aristoteles'), page.url());
    check('selector: sin errores JS', errores.length === 0, errores.join(' | '));
    await context.close();
  }

  // ---------- Chat en compu y celular ----------
  for (const [nombre, viewport] of [['compu', { width: 1280, height: 800 }], ['celu', { width: 390, height: 780 }]]) {
    const { page, errores, context } = await abrir(b, 'dialogo/chat.html?filosofo=aristoteles', viewport);
    await page.waitForSelector('.mensaje-filosofo');
    const saludo = await page.textContent('.mensaje-filosofo .mensaje-texto');
    check(`${nombre}: saludo con el nombre`, saludo.includes('Ana'), saludo.slice(0, 60));
    const cuenta = await page.textContent(nombre === 'compu' ? '#intercambiosNumero' : '#intercambiosNumeroMobile');
    check(`${nombre}: contador 0/7`, cuenta.trim() === '0/7', cuenta);
    const bs = await botones(page);
    const malos = bs.filter((x) => x.fondo !== VIOLETA || EMOJI.test(x.texto));
    check(`${nombre}: botones violetas sin emojis`, bs.length >= 3 && malos.length === 0, JSON.stringify(malos.length ? malos : bs.map((x) => x.texto)));
    const medidas = await page.evaluate(() => {
      const m = document.getElementById('mensajesContainer').getBoundingClientRect();
      const i = document.getElementById('inputMensaje').getBoundingClientRect();
      return { ancho: document.documentElement.scrollWidth, alto: m.height, inputAbajo: i.bottom, vh: innerHeight };
    });
    check(`${nombre}: sin desborde y con lugar para los mensajes`,
      medidas.ancho <= viewport.width && medidas.alto >= 250 && medidas.inputAbajo <= medidas.vh, JSON.stringify(medidas));
    await page.screenshot({ path: path.join(SALIDA, `dialogo_aristoteles_${nombre}.png`) });

    if (nombre === 'celu') {
      // Pistas: 3 como máximo
      for (let k = 0; k < 4; k++) if (!(await page.$eval('#btnHintMobile', (e) => e.disabled))) await page.click('#btnHintMobile');
      const pistas = await page.$$eval('.mensaje-filosofo .mensaje-texto', (ms) => ms.filter((m) => m.textContent.startsWith('Pista')).length);
      check('celu: 3 pistas como máximo', pistas === 3 && await page.$eval('#btnHintMobile', (e) => e.disabled), String(pistas));
      await page.click('#btnConceptosMobile');
      check('celu: abre la ventana de conceptos', await page.$eval('#modalConceptos', (e) => e.classList.contains('active')));
      await page.click('#closeConceptosModal');
      check('celu: sin errores JS', errores.length === 0, errores.join(' | '));
      await context.close();
      continue;
    }

    // IA caída: el mensaje vuelve al cuadro y no cuenta
    await page.evaluate(() => { window.__modoIA = 'caida'; });
    await mandar(page, MENSAJES[0]);
    check('IA caída: el mensaje vuelve y no cuenta',
      (await page.inputValue('#inputMensaje')) === MENSAJES[0] && (await page.textContent('#intercambiosNumero')).trim() === '0/7'
      && (await page.$$('.mensaje-alumno')).length === 0);
    await page.evaluate(() => { window.__modoIA = 'ok'; });

    // Texto con HTML del alumno: se muestra como texto
    for (let k = 0; k < 6; k++) {
      const texto = k === 1 ? MENSAJES[k] + ' <b onclick="x">negrita</b>' : MENSAJES[k];
      await mandar(page, texto);
    }
    const textosAlumno = await page.$$eval('.mensaje-alumno .mensaje-texto', (es) => es.map((e) => e.textContent));
    check('el HTML del alumno se muestra como texto', (await page.$$('.mensaje-alumno b')).length === 0
      && textosAlumno.some((t) => t.includes('<b onclick="x">negrita</b>')));
    check('la IA no puede ejecutar HTML (solo negritas)', !(await page.evaluate(() => window.__xss))
      && (await page.$$('.mensaje-filosofo img')).length === 0 && (await page.$$('.mensaje-filosofo strong')).length > 0);
    const conceptos = await page.$$eval('#conceptosLista .concepto-nombre', (es) => es.map((e) => e.textContent));
    check('conceptos aunque falten tildes', ['hábito', 'carácter', 'eudaimonía', 'frónesis', 'valentía', 'término medio', 'templanza', 'justicia'].every((c) => conceptos.includes(c)), conceptos.join(', '));
    check('6 intercambios: todavía sin cierre', !(await page.$eval('#modalCompletado', (e) => e.classList.contains('active')))
      && (await page.evaluate(() => (window.__saves || []).length)) === 0);
    const llamada = await page.evaluate(() => window.__llamadas.at(-1));
    check('manda filósofo, mensaje e historial', llamada.filosofo === 'aristoteles' && llamada.mensaje === MENSAJES[5] && llamada.historial.length >= 12, JSON.stringify({ f: llamada.filosofo, h: llamada.historial.length }));

    // Intercambio 7: el cierre llega después de la respuesta
    await page.fill('#inputMensaje', MENSAJES[6]);
    await page.click('#btnEnviar');
    await page.waitForTimeout(200);
    const antes = await page.$eval('#modalCompletado', (e) => e.classList.contains('active'));
    await page.waitForSelector('#modalCompletado.active', { timeout: 5000 });
    const ultimaRespuesta = await page.$$eval('.mensaje-filosofo', (ms) => ms.length);
    check('el cierre aparece después de la respuesta al intercambio 7', !antes && ultimaRespuesta >= 9, String(ultimaRespuesta));
    const saves = await page.evaluate(() => window.__saves || []);
    check('guarda una sola vez en dialogo_aristoteles', saves.length === 1 && saves[0].moduleId === 'dialogo_aristoteles' && saves[0].lessonId === 'dialogo'
      && saves[0].score >= 75 && saves[0].status === 'completed', JSON.stringify(saves));
    check('cierre: muestra el puntaje', (await page.textContent('#statScore')).trim() === `${saves[0]?.score}%`);
    check('cierre: el cuadro queda bloqueado', await page.$eval('#inputMensaje', (e) => e.disabled));
    await page.screenshot({ path: path.join(SALIDA, 'dialogo_aristoteles_cierre.png') });
    check('compu: sin errores JS', errores.length === 0, errores.join(' | '));
    await context.close();
  }

  // ---------- Tarjeta del inicio ----------
  const main = fs.readFileSync(path.join(REPO, 'js/main.js'), 'utf8');
  const tarjeta = main.slice(main.indexOf("id: 'dialogo_aristoteles'"), main.indexOf("id: 'dialogo_aristoteles'") + 600);
  check('tarjeta del inicio: 7 intercambios', /questions:\s*7\b/.test(tarjeta));

  await b.close();
  process.exitCode = fin();
}

main_ver_dialogo_aristoteles();
