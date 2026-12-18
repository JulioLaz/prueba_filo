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
 *     ninguna otra opción en la oración, oración tomada del texto).
 *  E) Compu: encabezado en una fila y sin desborde.
 * Capturas: salida/caza_ayuda.png, caza_celu.png, caza_frase.png, caza_medalla.png, caza_compu.png.
 *
 * Uso: node tools/pruebas/ver_caza.mjs        (tarda ~2 minutos)
 * Versión: v1.0.0 (2026-12-18)
 */
import fs from 'fs';
import path from 'path';
import { abrirNavegador, servirRepo, controles, BASE, SALIDA, REPO, STUB_FIREBASE } from './comun.mjs';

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

async function abrir(b, { viewport = { width: 390, height: 844 }, escala = 1, ayudaVista = false, avance = [], partida = null } = {}) {
  const ctx = await b.newContext({ viewport, deviceScaleFactor: escala });
  const page = await ctx.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('dialog', (d) => d.dismiss());
  await page.addInitScript(([vista, av, part, clave]) => {
    Object.defineProperty(window, 'webkitSpeechRecognition', { value: undefined }); delete window.SpeechRecognition;
    window.__avance = av;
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
  }, [ayudaVista, avance, partida, PARTIDA]);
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
  await page.waitForTimeout(700);
  await page.click('#close-meaning');
  await page.waitForTimeout(600);
  return true;
}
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
    const { page, ctx, errores } = await abrir(b, { escala: 2 });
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
    // 3 aciertos: racha ×2, puntos flotan, puntería 100%
    for (let i = 0; i < 3; i++) await tocarConcepto(page);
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
    check('después: «¡Párrafo superado!» con puntos y puntería', cartel.frase && cartel.abierto && cartel.titulo === '¡Párrafo superado!' && /Puntos: \d+/.test(cartel.cuerpo) && /Puntería: \d+%/.test(cartel.cuerpo), JSON.stringify(cartel));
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
    await page.waitForTimeout(4500);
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
    for (const t of temas) {
      const cfg = configDe(t);
      const res = await page.evaluate((c) => c.levels.map((lv, i) => {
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
        }
        return malos;
      }), cfg);
      res.forEach((m, i) => { if (m.length) fallas.push(`${t} párrafo ${i + 1}: ${m[0]}`); });
    }
    check(`D) la frase se arma bien en todos los párrafos de ${temas.length} temas`, fallas.length === 0, fallas.slice(0, 4).join(' | '));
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

  await b.close();
  process.exitCode = fin();
}

main_ver_caza();
