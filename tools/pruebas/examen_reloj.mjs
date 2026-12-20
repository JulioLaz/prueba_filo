/*
 * tools/pruebas/examen_reloj.mjs — reloj por respuesta y bloqueo del pegado en el examen oral
 * (dialogo/examen.html v1.3.0) y lo que ve el docente en examenes.html v1.4.0.
 *
 * Las funciones del examen se simulan en el navegador (no hay emulador de funciones); el login y
 * la lista del docente usan el emulador (Auth y Firestore, reglas reales, docente de prueba).
 * La lógica del servidor (segundos, fuera de tiempo, descuento por IA caída) la prueba
 * examen_funciones.cjs.
 *
 * Casos:
 *   R1  las reglas dicen «5 minutos para cada respuesta»
 *   R2  al empezar, el reloj marca 5:00 y baja
 *   R3  al retomar con 2:05 transcurridos, marca 2:55
 *   R4  con menos de 1 min, el reloj cambia de color
 *   R5  al pasarse: «Fuera de tiempo: +0:0x» en rojo, un aviso, y se puede seguir escribiendo
 *   R6  al enviar, el reloj se detiene mientras piensa el filósofo y vuelve a 5:00 con la pregunta nueva
 *   R7  si la respuesta no se guardó (error), el texto vuelve y el reloj sigue sin contar la espera
 *   R8  pegar (Ctrl+V) no pega nada y avisa
 *   R9  insertar un bloque de golpe (portapapeles del teclado del celular) no entra, avisa y se
 *       manda pegado: true; tipear y autocompletar una palabra sí entran
 *   R10 funciones anteriores (sin «tiempo»): no hay reloj y el examen anda igual
 *   R11 celular 390 px: la barra de arriba no desborda (captura salida/examen_reloj_celular.png)
 *   R12 docente: chip «fuera de tiempo ×1» y tiempo de cada respuesta en la conversación
 *   y sin errores de JavaScript.
 *
 * Uso (con el emulador corriendo, ver README):  node tools/pruebas/examen_reloj.mjs
 * Versión: v1.0.0 (2026-12-20)
 */
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { SALIDA } from './comun.mjs';
import { BASE, FLAGS, PROY_AUTH, emuladorVivo, armarSdk, firebaseJsEmulador, rutasEmulador, entrar,
  prepararEmulador, crearCuenta, escritura, commit } from './comun_emulador.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const PROY = 'demo-filo-reloj';
const DOCENTE = 'docente@prueba.test';
const ALUMNA = 'alumna.reloj@prueba.test';
const TEMA = 'etica_aristoteles';

let fallas = 0;
const check = (ok, texto, detalle = '') => { console.log(`${ok ? '✅' : '❌'} ${texto}${detalle ? ` — ${detalle}` : ''}`); if (!ok) fallas++; };
const seg = (t) => { const m = /(\d+):(\d\d)/.exec(t || ''); return m ? Number(m[1]) * 60 + Number(m[2]) : NaN; };

async function sembrar() {
  await fetch(`http://127.0.0.1:9099/emulator/v1/projects/${PROY_AUTH}/accounts`, { method: 'DELETE' });
  const uidDoc = await prepararEmulador(PROY, DOCENTE);
  const uidA = await crearCuenta(ALUMNA, true);
  const w = (ruta, campos) => escritura(PROY, ruta, campos, false);
  const preguntas = [{ tipo: 'eje', id: 'sumo_bien', titulo: 'Sumo Bien' }, { tipo: 'caso', id: 'celular', titulo: 'Caso práctico' }];
  await commit(PROY, [
    w(`users/${uidDoc}`, { role: 'admin', email: DOCENTE, nombres: 'Doc', apellidos: 'Ente', curso: 'Docente' }),
    w(`users/${uidA}`, { role: 'student', email: ALUMNA, nombres: 'Ana', apellidos: 'Reloj', curso: '6to A', dni: '30111999' }),
    w(`examenes/${uidA}_${TEMA}_1`, {
      uid: uidA, tema: TEMA, estado: 'finalizado', inicioMs: Date.now() - 3600000, pegados: 0, fueraDeTiempo: 1,
      alumno: { nombre: 'Ana Reloj', email: ALUMNA, curso: '6to A' },
      plan: { apertura: { id: 'ag', texto: 'x' }, preguntas },
      turnos: [
        { rol: 'filosofo', texto: '¿Qué es el Sumo Bien?', pregunta: 0 },
        { rol: 'alumno', texto: 'La felicidad.', pregunta: 0, segundos: 151, fueraDeTiempo: false },
        { rol: 'filosofo', texto: '¿Qué harías en este caso?', pregunta: 1 },
        { rol: 'alumno', texto: 'Lo pensaría bien.', pregunta: 1, segundos: 432, fueraDeTiempo: true },
      ],
      resultado: { nota: 6, aprobado: true, detalle: [] },
    }),
  ]);
}

/** Contexto con las funciones del examen simuladas. `fx` decide qué contesta cada una. */
async function abrir(nav, fbJs, fx, opciones = {}) {
  const ctx = await nav.newContext({ viewport: { width: 1100, height: 800 }, ...opciones });
  await rutasEmulador(ctx, { fbJs });
  ctx.pedidos = [];
  await ctx.route(/cloudfunctions\.net\/(examen\w+)/, async (r) => {
    const fn = r.request().url().split('/').pop();
    const data = JSON.parse(r.request().postData() || '{}').data || {};
    ctx.pedidos.push({ fn, data });
    const res = await fx(fn, data);
    if (res?.error) return r.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: { status: 'UNAVAILABLE', message: 'simulado' } }) });
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ result: res }) });
  });
  const page = await ctx.newPage();
  page.errores = [];
  page.on('pageerror', (e) => page.errores.push(e.message));
  page.on('dialog', (d) => d.dismiss().catch(() => {}));
  await entrar(page, ALUMNA);
  return { ctx, page };
}

const ESTADO = (conTiempo = true) => ({
  cantidadPreguntas: 6, notaAprobacion: 6, intentosPorDia: 2, faltan: [], minimoPorActividad: 60, avance: 90,
  esAdmin: false, intentosRestantes: 2, mejorNota: 0, aprobado: false, habilitado: true,
  ...(conTiempo ? { segundosPorRespuesta: 300 } : {}),
});
const INICIO = (transcurridoSeg, conTiempo = true) => ({
  examenId: 'x', estado: 'en_curso', retomado: transcurridoSeg > 0, paso: 0, total: 6, intentosRestantes: 1,
  turnos: [{ rol: 'filosofo', texto: 'Contame: ¿qué es para vos lo <strong>bueno</strong>?' }],
  ...(conTiempo ? { tiempo: { limiteSeg: 300, transcurridoSeg } } : {}),
});

async function empezar(page) {
  await page.goto(`${BASE}/dialogo/examen.html?tema=${TEMA}`);
  await page.locator('#btnComenzar:not([disabled])').waitFor({ timeout: 15000 });
  await page.click('#btnComenzar');
  await page.locator('#chat:not(.oculto)').waitFor({ timeout: 10000 });
}
const reloj = (page) => page.evaluate(() => { const r = document.getElementById('reloj'); return { texto: r.textContent, clase: r.className, visible: !r.classList.contains('oculto') }; });
const toast = (page) => page.evaluate(() => { const t = document.getElementById('toast'); return t.style.display === 'block' ? t.textContent : ''; });

async function main_examen_reloj() {
  await emuladorVivo();
  await armarSdk();
  fs.mkdirSync(SALIDA, { recursive: true });
  await sembrar();
  const fbJs = firebaseJsEmulador(PROY, DOCENTE);
  const nav = await chromium.launch({ args: FLAGS });
  const todosLosErrores = [];

  // ── R1, R2, R6, R7, R8, R9: examen nuevo ──
  let modo = 'ok';
  let a = await abrir(nav, fbJs, async (fn) => {
    if (fn === 'examenEstado') return ESTADO();
    if (fn === 'examenIniciar') return INICIO(0);
    if (modo === 'lento') await new Promise((r) => setTimeout(r, 2500));
    if (modo === 'error') { await new Promise((r) => setTimeout(r, 3000)); return { error: true }; }
    return { estado: 'en_curso', mensaje: 'Anotado. ¿Y qué es el hábito?', repregunta: false, paso: 1, total: 6, tiempo: { limiteSeg: 300, transcurridoSeg: 0 } };
  });
  let { page } = a;
  await page.goto(`${BASE}/dialogo/examen.html?tema=${TEMA}`);
  await page.locator('#btnComenzar:not([disabled])').waitFor({ timeout: 15000 });
  const reglas = await page.locator('#reglas').innerText();
  check(/5 minutos para cada respuesta/.test(reglas), 'R1 las reglas dicen «5 minutos para cada respuesta»');
  await page.click('#btnComenzar');
  await page.locator('#chat:not(.oculto)').waitFor({ timeout: 10000 });
  let r = await reloj(page);
  check(r.visible && seg(r.texto) >= 299 && seg(r.texto) <= 300 && r.clase === 'reloj', 'R2 al empezar, el reloj marca 5:00', r.texto);
  await page.waitForTimeout(2200);
  r = await reloj(page);
  check(seg(r.texto) >= 296 && seg(r.texto) <= 298, '   y baja de a un segundo', r.texto);

  // R8: Ctrl+V con el portapapeles del navegador
  await page.click('#respuesta');
  await page.evaluate(() => {
    const ev = new ClipboardEvent('paste', { clipboardData: new DataTransfer(), bubbles: true, cancelable: true });
    ev.clipboardData.setData('text/plain', 'Texto copiado de una IA muy largo y prolijo.');
    document.getElementById('respuesta').dispatchEvent(ev);
  });
  check(await page.inputValue('#respuesta') === '' && /no se puede pegar/.test(await toast(page)), 'R8 pegar no pega nada y avisa');

  // R9: bloque de golpe (como el portapapeles del teclado del celular) — y tipeo normal
  await page.evaluate(() => { document.getElementById('toast').style.display = 'none'; });
  await page.keyboard.type('Para mí lo bueno es ');
  await page.keyboard.insertText('La eudaimonía es el fin último de todas las acciones humanas según Aristóteles.');
  const tras = await page.inputValue('#respuesta');
  check(tras === 'Para mí lo bueno es ' && /no se puede pegar/.test(await toast(page)), 'R9 un bloque insertado de golpe no entra y avisa', JSON.stringify(tras));
  await page.keyboard.insertText('felicidad ');   // autocompletar una palabra
  await page.keyboard.type('porque todo se busca por ella.');
  const tipeado = await page.inputValue('#respuesta');
  check(tipeado === 'Para mí lo bueno es felicidad porque todo se busca por ella.', '   tipear y autocompletar una palabra sí entran', JSON.stringify(tipeado));
  check(await page.locator('#contador').innerText() === `${tipeado.length} / 1500`, '   el contador sigue bien');

  // R6: al enviar se detiene y vuelve a 5:00
  modo = 'lento';
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  const parado1 = (await reloj(page)).texto;
  await page.waitForTimeout(1500);
  const parado2 = (await reloj(page)).texto;
  await page.locator('.msg.filosofo', { hasText: 'hábito' }).waitFor({ timeout: 10000 });
  r = await reloj(page);
  const env = a.ctx.pedidos.filter((p) => p.fn === 'examenResponder');
  check(parado1 === parado2 && seg(r.texto) >= 299, 'R6 mientras piensa el filósofo el reloj se detiene; con la pregunta nueva vuelve a 5:00', `${parado1} → ${parado2} → ${r.texto}`);
  check(env.length === 1 && env[0].data.pegado === true && env[0].data.respuesta === tipeado, '   la respuesta llega con pegado: true (hubo intentos)');

  // R7: error: vuelve el texto y la espera no cuenta
  await page.keyboard.type('Se forma practicando.');
  await page.waitForTimeout(1100);
  const antesErr = seg((await reloj(page)).texto);
  modo = 'error';
  await page.keyboard.press('Enter');
  await page.locator('#respuesta:not([disabled])').waitFor({ timeout: 15000 });
  await page.waitForTimeout(300);
  const despErr = seg((await reloj(page)).texto);
  check(await page.inputValue('#respuesta') === 'Se forma practicando.' && antesErr - despErr <= 1, 'R7 con error vuelve el texto y la espera (3 s) no cuenta', `${antesErr} s → ${despErr} s`);
  await page.keyboard.type(' Y con hábito.');
  check(await page.inputValue('#respuesta') === 'Se forma practicando. Y con hábito.', '   después se puede seguir escribiendo sin que se borre');
  modo = 'ok';
  const env2 = a.ctx.pedidos.filter((p) => p.fn === 'examenResponder');
  check(env2.at(-1).data.pegado === false, '   sin intentos nuevos, ya no va pegado: true');
  todosLosErrores.push(...page.errores);
  await a.ctx.close();

  // ── R3: retomar con 2:05 transcurridos ──
  a = await abrir(nav, fbJs, async (fn) => (fn === 'examenEstado' ? ESTADO() : INICIO(125)));
  await empezar(a.page);
  r = await reloj(a.page);
  check(seg(r.texto) >= 174 && seg(r.texto) <= 175, 'R3 al retomar con 2:05 transcurridos marca 2:55', r.texto);
  todosLosErrores.push(...a.page.errores);
  await a.ctx.close();

  // ── R4: menos de un minuto ──
  a = await abrir(nav, fbJs, async (fn) => (fn === 'examenEstado' ? ESTADO() : INICIO(241)));
  await empezar(a.page);
  await a.page.waitForTimeout(1200);
  r = await reloj(a.page);
  check(seg(r.texto) <= 59 && /poco/.test(r.clase), 'R4 con menos de 1 min cambia de color', `${r.texto} (${r.clase})`);
  todosLosErrores.push(...a.page.errores);
  await a.ctx.close();

  // ── R5: se pasa del tiempo ──
  a = await abrir(nav, fbJs, async (fn) => (fn === 'examenEstado' ? ESTADO() : INICIO(299)));
  await empezar(a.page);
  await a.page.waitForTimeout(2600);
  r = await reloj(a.page);
  const avisoFuera = await toast(a.page);
  await a.page.click('#respuesta');
  await a.page.keyboard.type('Sigo escribiendo');
  check(/^Fuera de tiempo: \+0:0\d$/.test(r.texto) && /fuera/.test(r.clase) && /terminó el tiempo/.test(avisoFuera) && await a.page.inputValue('#respuesta') === 'Sigo escribiendo',
    'R5 al pasarse: «Fuera de tiempo» en rojo, avisa y se puede seguir escribiendo', `${r.texto} · «${avisoFuera}»`);
  todosLosErrores.push(...a.page.errores);
  await a.ctx.close();

  // ── R10: funciones anteriores, sin tiempo ──
  a = await abrir(nav, fbJs, async (fn) => (fn === 'examenEstado' ? ESTADO(false) : INICIO(0, false)));
  await a.page.goto(`${BASE}/dialogo/examen.html?tema=${TEMA}`);
  await a.page.locator('#btnComenzar:not([disabled])').waitFor({ timeout: 15000 });
  const reglasViejas = await a.page.locator('#reglas').innerText();
  await a.page.click('#btnComenzar');
  await a.page.locator('#chat:not(.oculto)').waitFor({ timeout: 10000 });
  r = await reloj(a.page);
  check(!r.visible && !/minutos para cada respuesta/.test(reglasViejas) && await a.page.locator('#respuesta').isEnabled(), 'R10 funciones sin «tiempo»: no hay reloj y se puede responder');
  todosLosErrores.push(...a.page.errores);
  await a.ctx.close();

  // ── R11: celular ──
  a = await abrir(nav, fbJs, async (fn) => (fn === 'examenEstado' ? ESTADO() : { ...INICIO(250), paso: 5 }),
    { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await empezar(a.page);
  await a.page.waitForTimeout(500);
  const desborde = await a.page.evaluate(() => {
    const top = document.querySelector('.chat-top');
    return { pagina: document.documentElement.scrollWidth - window.innerWidth, barra: top.scrollWidth - top.clientWidth };
  });
  await a.page.screenshot({ path: path.join(SALIDA, 'examen_reloj_celular.png') });
  check(desborde.pagina <= 0 && desborde.barra <= 0, 'R11 celular 390 px: la barra con el reloj no desborda', JSON.stringify(desborde));
  todosLosErrores.push(...a.page.errores);
  await a.ctx.close();

  // ── R12: lo que ve el docente ──
  const ctxD = await nav.newContext({ viewport: { width: 1100, height: 900 } });
  await rutasEmulador(ctxD, { fbJs });
  const pd = await ctxD.newPage();
  pd.errores = [];
  pd.on('pageerror', (e) => pd.errores.push(e.message));
  await entrar(pd, DOCENTE);
  await pd.goto(`${BASE}/examenes.html?tema=${TEMA}`);
  await pd.locator('tr.fila').first().waitFor({ timeout: 15000 });
  const chip = await pd.locator('tr.fila .chip.alerta').allInnerTexts();
  await pd.locator('tr.fila').first().click();
  const quienes = await pd.locator('tr.detalle .msg.alumno .quien').allInnerTexts();
  await pd.screenshot({ path: path.join(SALIDA, 'examen_reloj_docente.png'), fullPage: true });
  check(chip.includes('fuera de tiempo ×1'), 'R12 docente: chip «fuera de tiempo ×1»', chip.join(', '));
  check(quienes[0] === 'Alumno · 2:31' && quienes[1] === 'Alumno · fuera de tiempo (7:12)'
    && await pd.locator('tr.detalle .quien .fuera').count() === 1, '   y el tiempo de cada respuesta en la conversación', quienes.join(' | '));
  todosLosErrores.push(...pd.errores);
  await ctxD.close();
  await nav.close();

  const errores = todosLosErrores.filter((e) => !/Failed to fetch|network|firebase-app-check/i.test(e));
  check(errores.length === 0, 'sin errores de JavaScript', errores.slice(0, 3).join(' | '));
  console.log(fallas ? `\n${fallas} falla(s)` : '\nTODO OK');
  process.exit(fallas ? 1 : 0);
}

main_examen_reloj().catch((e) => { console.error(e); process.exit(1); });
