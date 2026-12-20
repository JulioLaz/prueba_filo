/*
 * tools/pruebas/ver_dialogo_proyecto.mjs — prueba del «Diálogo para tu proyecto».
 *
 * Comprueba, sin internet ni Firebase real (la Cloud Function se simula en el navegador):
 *  - functions/dialogo_proyecto.js: validaciones, prompt de Sócrates tutor y de cada pensador
 *    con examen (armado con su examen.json), indicaciones de cada turno y la ficha JSON;
 *  - cada caso de los dos proyectos tiene pensadores con examen para conversar;
 *  - dialogo/proyecto.html (compu y celular): llega con proyecto, caso y pregunta elegidos desde
 *    la guía, arma los grupos «de su postura» y «de otra postura», manda a la función lo que
 *    corresponde, hace los 8 intercambios, arma la ficha «Lo que me llevo», ofrece retomar un
 *    diálogo sin terminar y respeta el aviso de límite; botones violetas, sin emojis ni desborde;
 *  - projects/guia.html: botón «Consultar a un filósofo» arriba y en cada pregunta de debate;
 *  - dialogos_proyecto.html (docente): tabla, conversación y ficha;
 *  - la tarjeta del inicio, las reglas de Firestore y el recurso de las guías dios y sentido.
 *
 * Uso:  node tools/pruebas/ver_dialogo_proyecto.mjs
 * Versión: v1.1.0 (2026-12-20) — llega con la postura elegida desde «Discutir el video con un filósofo»
 * v1.0.0 (2026-12-16)
 */
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { abrirNavegador, servirRepo, controles, BASE, REPO, STUB_FIREBASE, STUB_FIRESTORE, STUB_AUTH } from './comun.mjs';

const require = createRequire(import.meta.url);
const DP = require(path.join(REPO, 'functions/dialogo_proyecto.js'));
const PANTALLAS = [['compu', { width: 1280, height: 800 }], ['celu', { width: 390, height: 780 }]];
const VIOLETA = 'rgb(128, 90, 213)';
const EMOJI = /\p{Extended_Pictographic}/u;
const CASOS = { t2: ['cuerpo_alma', 'libertad_destino', 'trabajo_tecnica', 'que_nos_hace_humanos', 'individuo_sociedad'], t3: ['dios', 'sentido'] };

function leerGuia(caso) {
  const window = {};
  new Function('window', fs.readFileSync(path.join(REPO, `projects/guias/${caso}.js`), 'utf8'))(window);
  return window.GUIA_TEMA;
}
function personajesDe(T) {
  const lista = [];
  for (const a of T.autores) {
    const tema = String(a.enlace?.url || '').match(/tema=([a-z0-9_]+)/)?.[1];
    const f = tema && path.join(REPO, `themes/${tema}/examen.json`);
    if (!f || !fs.existsSync(f) || lista.some((x) => x.tema === tema)) continue;
    const ex = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (ex.filosofo === a.nombre) lista.push({ tema, nombre: a.nombre, banco: ex });
  }
  return lista;
}

// Cloud Function simulada: estado / iniciar / responder / cerrar (window.__escenario la ajusta)
const STUB_FUNCIONES = `export function getFunctions(){ return {}; }
export function httpsCallable(){ return async (d) => {
  (window.__llamadas ||= []).push(JSON.parse(JSON.stringify(d)));
  const esc = window.__escenario || {};
  const f = window.__fake ||= { n: 0, turnos: [] };
  if (d.accion === 'estado') return { data: { restantes: esc.restantes ?? 3, limite: 3, admin: false, enCurso: esc.enCurso || null } };
  if (d.accion === 'iniciar') {
    f.d = { dialogoId: 'alu1_1', estado: 'en_curso', proyecto: d.proyecto, caso: d.caso, casoTitulo: d.casoTitulo, pregunta: d.pregunta, postura: d.postura,
      etapa: d.etapa, personaje: { id: d.personaje, nombre: d.personaje === 'tutor' ? 'Sócrates (tutor)' : 'Pensador', lado: d.lado },
      turnos: [{ rol: 'personaje', texto: 'Hola, soy tu interlocutor. <strong>¿Qué quieren decir</strong> con libertad?' }], intercambios: 0, total: 8 };
    return { data: { ...f.d, retomado: false, restantes: 2 } };
  }
  if (d.accion === 'responder') { f.n++; return { data: { texto: 'Respuesta ' + f.n + ': ¿y por qué?', intercambios: f.n, total: 8, terminado: f.n >= 8 } }; }
  if (d.accion === 'cerrar') return { data: { ficha: { preguntaAfinada: '¿Somos libres aunque estemos condicionados?', ideas: ['Idea uno', 'Idea dos'],
    objeciones: ['Objeción uno'], pensadores: [{ nombre: 'Spinoza', porque: 'para la objeción' }], preguntasProbables: ['¿Y el cerebro?'], proximoPaso: 'Leer a Sartre' } } };
  return { data: {} };
}; }`;
const gstatic = (url) => (url.includes('functions') ? STUB_FUNCIONES : url.includes('firestore') ? STUB_FIRESTORE
  : url.includes('firebase-app') ? 'export function initializeApp(){ return {}; } export function getApp(){ return {}; }' : STUB_AUTH);

async function main_ver_dialogo_proyecto() {
  const { check, fin } = controles();

  // ---------- 1) Lógica de la función ----------
  check('validarInicio rechaza proyecto, caso, etapa y pregunta inválidos',
    !!DP.validarInicio({ proyecto: 'x' }).error && !!DP.validarInicio({ proyecto: 't3', caso: 'cuerpo_alma' }).error &&
    !!DP.validarInicio({ proyecto: 't3', caso: 'dios', etapa: 'nada' }).error &&
    !!DP.validarInicio({ proyecto: 't3', caso: 'dios', etapa: 'pregunta', pregunta: 'x', personaje: 'tutor' }).error);
  const { ctx } = DP.validarInicio({ proyecto: 't2', caso: 'libertad_destino', casoTitulo: '<b>Caso 2</b>', pregunta: '¿Somos libres o estamos determinados?',
    postura: 'Somos libres', etapa: 'argumentos', personaje: 'sartre', lado: 'contraria', autores: Array(15).fill({ nombre: 'X', idea: 'y', lado: 'otro' }) });
  check('validarInicio limpia HTML, limita los autores a 10 y descarta lados inválidos',
    ctx.casoTitulo === 'Caso 2' && ctx.autores.length === 10 && ctx.autores[0].lado === '' && ctx.lado === 'contraria');
  check('validarMensaje: mínimo 10 y máximo 1000 caracteres',
    !!DP.validarMensaje('corto') && !!DP.validarMensaje('x'.repeat(1001)) && DP.validarMensaje('un mensaje suficiente') === '');
  const tutor = DP.sistemaDialogo({ ...ctx, personaje: 'tutor' }, null, 'Ana');
  check('Sócrates tutor: no defiende postura, conoce la pregunta y la etapa, prohíbe hacer el trabajo e inventar citas',
    /TUTOR/.test(tutor) && tutor.includes(ctx.pregunta) && tutor.includes(DP.ETAPAS.argumentos.nombre) && /NO hacés el trabajo/.test(tutor) && /NO inventes citas/.test(tutor) && tutor.includes('Ana'));
  check('instrucciones de turno: apertura, intermedio, penúltimo y último',
    /primera pregunta/.test(DP.instruccionTurno(0)) && /intercambio 3 de 8/.test(DP.instruccionTurno(3)) && /un solo intercambio/.test(DP.instruccionTurno(7)) && /ÚLTIMO/.test(DP.instruccionTurno(8)));
  const ficha = DP.validarFicha('```json\n{"preguntaAfinada":"¿P?","ideas":["a"],"objeciones":["b"],"pensadores":[{"nombre":"Kant","porque":"c"}],"preguntasProbables":["q"],"proximoPaso":"p"}\n```');
  check('validarFicha acepta el JSON de la IA y rechaza basura', !!ficha && ficha.pensadores[0].nombre === 'Kant' && DP.validarFicha('sin json') === null && DP.validarFicha('{"ideas":["a"]}') === null);
  check('conversacionDialogo empieza por el alumno y alterna roles',
    JSON.stringify(DP.conversacionDialogo([{ rol: 'personaje', texto: '<b>Hola</b>' }, { rol: 'alumno', texto: 'a' }, { rol: 'alumno', texto: 'b' }]).map((t) => t.rol)) === '["user","assistant","user"]');
  check('los casos de la función coinciden con los de las guías', JSON.stringify(Object.fromEntries(Object.entries(DP.PROYECTOS_DIALOGO).map(([k, v]) => [k, v.casos]))) === JSON.stringify(CASOS));

  // ---------- 2) Pensadores con examen en cada caso ----------
  for (const [pr, casos] of Object.entries(CASOS)) {
    for (const caso of casos) {
      const T = leerGuia(caso);
      const ps = personajesDe(T);
      let promptsOk = true;
      for (const p of ps) {
        const s = DP.sistemaDialogo({ ...ctx, proyecto: pr, caso, personaje: p.tema, lado: 'propia' }, p.banco);
        if (!s.startsWith(`Sos ${p.banco.filosofo}`) || s.length > 9000 || !/NO inventes citas/.test(s)) promptsOk = false;
      }
      check(`${pr}/${caso}: ${ps.length} pensadores con examen para conversar (${ps.map((p) => p.nombre).join(', ')})`, ps.length >= 1 && promptsOk);
    }
  }

  // ---------- 3) Página del alumno ----------
  const nav = await abrirNavegador();
  const T2 = leerGuia('libertad_destino');
  const pregunta = T2.preguntas[0];
  for (const [pantalla, viewport] of PANTALLAS) {
    const page = await nav.newPage({ viewport });
    const errores = [];
    page.on('pageerror', (e) => errores.push(e.message));
    page.on('response', (r) => { if (r.status() >= 400 && r.url().includes('localhost')) errores.push('404 ' + r.url()); });
    await servirRepo(page, { gstatic });
    await page.goto(`${BASE}/dialogo/proyecto.html?proyecto=t2&tema=libertad_destino&pregunta=${pregunta.id}`);
    await page.waitForSelector('#pantallaElegir.activa');
    await page.waitForSelector('#bloqueEtapa:not([hidden])');
    const pre = await page.evaluate(() => ({
      sel: [...document.querySelectorAll('.opc.sel')].map((b) => b.dataset.grupo + ':' + b.dataset.valor),
      restantes: document.getElementById('restantes').textContent,
      aviso: document.querySelector('.aviso').textContent,
    }));
    check(`${pantalla}: llega con proyecto, caso y pregunta elegidos`, ['proyecto:t2', 'caso:libertad_destino', `pregunta:${pregunta.id}`].every((x) => pre.sel.includes(x)), pre.sel.join(' '));
    check(`${pantalla}: avisa que el docente lee la conversación y cuántos diálogos quedan`, /docente puede leer/.test(pre.aviso) && /quedan 3/.test(pre.restantes), pre.restantes);

    // v1.1.0: desde el video de la guía llega con pregunta, postura y etapa elegidas
    if (pantalla === 'compu') {
      const pv = await nav.newPage({ viewport });
      const ev = [];
      pv.on('pageerror', (e) => ev.push(e.message));
      await servirRepo(pv, { gstatic });
      // Lo que mandan los videos de las guías (projects/guias/*.js, video.pregunta y video.postura)
      for (const [caso, preg, post] of [['dios', 'razon', 'no'], ['sentido', 'proposito', 'no_proposito']]) {
        await pv.goto(`${BASE}/dialogo/proyecto.html?proyecto=t3&tema=${caso}&pregunta=${preg}&postura=${post}&etapa=argumentos`);
        await pv.waitForSelector('#pantallaElegir.activa');
        await pv.waitForSelector('#bloqueEtapa:not([hidden])');
        const v = await pv.evaluate(() => ({ sel: [...document.querySelectorAll('.opc.sel')].map((b) => b.dataset.grupo + ':' + b.dataset.valor),
          grupos: [...document.querySelectorAll('#optPersonaje .grupo-titulo')].map((g) => g.textContent) }));
        const V = leerGuia(caso).video;
        check(`desde el video (${caso}): llega con pregunta, postura y etapa elegidas y hay pensadores «de otra postura»`, V.pregunta === preg && V.postura === post
          && [`caso:${caso}`, `pregunta:${preg}`, `postura:${post}`, 'etapa:argumentos'].every((x) => v.sel.includes(x))
          && v.grupos.some((g) => /otra postura/.test(g)) && ev.length === 0, JSON.stringify(v) + ev.join(' | '));
      }
      await pv.goto(`${BASE}/dialogo/proyecto.html?proyecto=t3&tema=dios&pregunta=ciencia&postura=inventada`);
      await pv.waitForSelector('#bloqueEtapa:not([hidden])');
      check('postura que no existe en la pregunta: no la elige', !(await pv.evaluate(() => !!document.querySelector('.opc.sel[data-grupo="postura"]:not([data-valor=""])'))));
      await pv.close();
    }

    // postura y etapa → grupos de pensadores
    await page.click(`.opc[data-grupo="postura"][data-valor="${pregunta.posturas[0].id}"]`);
    await page.click('.opc[data-grupo="etapa"][data-valor="argumentos"]');
    const grupos = await page.evaluate(() => [...document.querySelectorAll('#optPersonaje .grupo-titulo')].map((g) => g.textContent));
    check(`${pantalla}: arma los grupos «de su postura» y «de otra postura»`, grupos.some((g) => /su postura/.test(g)) && grupos.some((g) => /otra postura/.test(g)), grupos.join(' | '));
    const tutorSel = await page.evaluate(() => document.querySelector('.opc.sel[data-grupo="personaje"]')?.dataset.valor);
    check(`${pantalla}: Sócrates tutor viene elegido`, tutorSel === 'tutor');
    const contra = await page.evaluate(() => {
      const t = [...document.querySelectorAll('#optPersonaje .grupo-titulo')].find((g) => /otra postura/.test(g.textContent));
      return t?.nextElementSibling.querySelector('.opc')?.dataset.valor;
    });
    await page.click(`.opc[data-grupo="personaje"][data-valor="${contra}"]`);

    const estilo = await page.evaluate(() => ({
      empezar: getComputedStyle(document.getElementById('btnEmpezar')).backgroundColor,
      emojis: [...document.querySelectorAll('button, a.btn')].map((b) => b.textContent).filter((t) => /\p{Extended_Pictographic}/u.test(t)),
      ancho: document.documentElement.scrollWidth,
    }));
    check(`${pantalla}: botón violeta, botones sin emojis y sin desborde`, estilo.empezar === VIOLETA && estilo.emojis.length === 0 && estilo.ancho <= viewport.width + 1, JSON.stringify(estilo));

    await page.click('#btnEmpezar');
    await page.waitForSelector('#pantallaChat.activa');
    const ini = await page.evaluate(() => window.__llamadas.find((l) => l.accion === 'iniciar'));
    check(`${pantalla}: «iniciar» manda caso, pregunta, postura, etapa, personaje de otra postura y autores`,
      ini.proyecto === 't2' && ini.caso === 'libertad_destino' && ini.pregunta === pregunta.texto && ini.postura.startsWith(pregunta.posturas[0].nombre) &&
      ini.etapa === 'argumentos' && ini.personaje === contra && ini.lado === 'contraria' && ini.autores.length >= 4 && ini.autores.length <= 10, JSON.stringify({ ...ini, autores: ini.autores.length }));
    check(`${pantalla}: el personaje abre el diálogo (HTML seguro)`, await page.evaluate(() => document.querySelector('.msg.personaje .globo strong')?.textContent === '¿Qué quieren decir'));
    check(`${pantalla}: «Enviar» espera 10 caracteres`, await page.evaluate(() => { const t = document.getElementById('texto'); t.value = 'corto'; t.dispatchEvent(new Event('input')); return document.getElementById('btnEnviar').disabled; }));

    for (let i = 1; i <= 8; i++) {
      await page.fill('#texto', `Respuesta número ${i} del grupo sobre la libertad`);
      await page.click('#btnEnviar');
      await page.waitForFunction((n) => document.getElementById('contador').textContent.startsWith(n + '/'), i);
      if (i === 2) check(`${pantalla}: desde el 2.º intercambio se puede terminar antes`, await page.isVisible('#btnTerminar'));
    }
    const fin8 = await page.evaluate(() => ({ cierre: !document.getElementById('cierre').hidden, entrada: document.getElementById('entrada').hidden, msgs: document.querySelectorAll('.msg').length }));
    check(`${pantalla}: a los 8 intercambios cierra la entrada y ofrece la ficha`, fin8.cierre && fin8.entrada && fin8.msgs === 17, JSON.stringify(fin8));
    await page.click('#btnFicha');
    await page.waitForSelector('#pantallaFicha.activa');
    const f = await page.evaluate(() => ({ h3: [...document.querySelectorAll('#ficha h3')].map((h) => h.textContent), afinada: document.querySelector('.afinada')?.textContent,
      botones: [...document.querySelectorAll('#ficha button')].map((b) => b.textContent), ancho: document.documentElement.scrollWidth }));
    check(`${pantalla}: ficha «Lo que me llevo» completa (pregunta afinada, ideas, objeciones, pensadores, preguntas del curso)`,
      f.h3.length >= 5 && /condicionados/.test(f.afinada) && ['Copiar la ficha', 'Imprimir o guardar en PDF', 'Otro diálogo'].every((b) => f.botones.includes(b)) && f.ancho <= viewport.width + 1, JSON.stringify(f));
    check(`${pantalla}: la página carga sin errores`, errores.length === 0, errores.join(' | '));
    await page.close();
  }

  // Retomar y límite
  {
    const page = await nav.newPage({ viewport: { width: 1280, height: 800 } });
    await page.addInitScript(() => { window.__escenario = { restantes: 0, enCurso: { dialogoId: 'alu1_9', estado: 'en_curso', proyecto: 't3', caso: 'dios', casoTitulo: 'Dios desde la filosofía',
      pregunta: '¿Se puede demostrar?', etapa: 'hipotesis', personaje: { id: 'tutor', nombre: 'Sócrates (tutor)' }, turnos: [{ rol: 'personaje', texto: 'Hola' }], intercambios: 3, total: 8 } }; });
    await servirRepo(page, { gstatic });
    await page.goto(`${BASE}/dialogo/proyecto.html`);
    await page.waitForSelector('#pantallaElegir.activa');
    const r = await page.evaluate(() => ({ retomar: !document.getElementById('panelRetomar').hidden, texto: document.getElementById('retomarTexto').textContent, restantes: document.getElementById('restantes').textContent }));
    check('ofrece retomar el diálogo sin terminar y avisa cuando no quedan diálogos', r.retomar && /3 de 8/.test(r.texto) && /Ya usaste/.test(r.restantes), JSON.stringify(r));
    await page.click('#btnRetomar');
    await page.waitForSelector('#pantallaChat.activa');
    check('«Retomar» abre la conversación guardada', await page.evaluate(() => document.getElementById('contador').textContent === '3/8' && /Dios/.test(document.getElementById('contexto').textContent)));
    await page.close();
  }

  // Los siete casos: cada uno muestra sus pensadores al elegirlo
  {
    const page = await nav.newPage({ viewport: { width: 1280, height: 800 } });
    await servirRepo(page, { gstatic });
    await page.goto(`${BASE}/dialogo/proyecto.html`);
    await page.waitForSelector('#pantallaElegir.activa');
    let ok = true;
    for (const [pr, casos] of Object.entries(CASOS)) {
      await page.click(`.opc[data-grupo="proyecto"][data-valor="${pr}"]`);
      for (const caso of casos) {
        await page.click(`.opc[data-grupo="caso"][data-valor="${caso}"]`);
        await page.waitForSelector('#bloquePregunta:not([hidden])');
        await page.click('.opc[data-grupo="pregunta"]');
        await page.click('.opc[data-grupo="etapa"][data-valor="pregunta"]');
        const n = await page.evaluate(() => document.querySelectorAll('#optPersonaje .opc').length);
        const esperados = personajesDe(leerGuia(caso)).length + 1;
        if (n !== esperados) { ok = false; console.log('   ', caso, n, esperados); }
      }
    }
    check('los 7 casos cargan su guía y muestran Sócrates más sus pensadores con examen', ok);
    await page.click('.opc[data-grupo="pregunta"][data-valor="propia"]');
    await page.fill('#preguntaPropia', '¿Tiene sentido una vida sin metas?');
    check('acepta una pregunta propia del grupo', await page.isVisible('#bloqueEtapa'));
    await page.close();
  }

  // ---------- 4) Guía: botón «Consultar a un filósofo» ----------
  {
    const page = await nav.newPage({ viewport: { width: 1280, height: 800 } });
    await servirRepo(page);
    await page.goto(`${BASE}/projects/guia.html?proyecto=t2&tema=cuerpo_alma`);
    await page.waitForSelector('[data-ir-pregunta]');
    const g = await page.evaluate(() => ({
      arriba: document.getElementById('btnDialogo')?.getAttribute('href'),
      fondo: getComputedStyle(document.getElementById('btnDialogo')).backgroundColor,
      porPregunta: [...document.querySelectorAll('#contenido a[href*="dialogo/proyecto.html"]')].map((a) => a.getAttribute('href')),
    }));
    const T = leerGuia('cuerpo_alma');
    check('guía: botón violeta «Consultar a un filósofo» con proyecto y caso', g.arriba === '../dialogo/proyecto.html?proyecto=t2&tema=cuerpo_alma' && g.fondo === VIOLETA, JSON.stringify(g.arriba));
    check('guía: cada pregunta de debate abre el diálogo con esa pregunta', T.preguntas.every((p) => g.porPregunta.some((h) => h.endsWith(`&pregunta=${p.id}`))), g.porPregunta.join(' '));
    await page.goto(`${BASE}/projects/guia.html?tema=sentido`);
    await page.waitForSelector('[data-ir-pregunta]');
    check('guía del Proyecto Final: el diálogo va con proyecto=t3', await page.evaluate(() => document.getElementById('btnDialogo').getAttribute('href') === '../dialogo/proyecto.html?proyecto=t3&tema=sentido'));
    await page.close();
  }

  // ---------- 5) Vista docente ----------
  {
    const doc = { uid: 'alu1', alumno: { nombre: 'Ana Pérez', email: 'ana@x', curso: '6A' }, proyecto: 't2', caso: 'libertad_destino', casoTitulo: 'Caso 2 · Libertad o destino',
      pregunta: '¿Somos libres?', postura: 'Somos libres', etapa: 'argumentos', personaje: { id: 'sartre', nombre: 'Jean-Paul Sartre', lado: 'propia' }, estado: 'finalizado',
      turnos: [{ rol: 'personaje', texto: 'Hola' }, { rol: 'alumno', texto: 'Hola, Sartre' }], intercambios: 1, inicioMs: Date.now(),
      ficha: { preguntaAfinada: '¿Somos libres siempre?', ideas: ['a'], objeciones: ['b'], pensadores: [], preguntasProbables: ['c'], proximoPaso: 'd' } };
    const fb = STUB_FIREBASE.replace('export async function isCurrentUserAdmin(){ return false; }', 'export async function isCurrentUserAdmin(){ return true; }')
      .replace('export async function getDocs(){ return { docs: [], forEach(){} }; }', `export async function getDocs(){ const docs=[{ id:'alu1_1', data:()=>(${JSON.stringify(doc)}) }]; return { docs, forEach(f){ docs.forEach(f); } }; }`);
    const page = await nav.newPage({ viewport: { width: 390, height: 780 } });
    const errores = [];
    page.on('pageerror', (e) => errores.push(e.message));
    await servirRepo(page, { firebaseJs: fb });
    await page.goto(`${BASE}/dialogos_proyecto.html`);
    await page.waitForSelector('tr.fila');
    await page.click('tr.fila');
    const v = await page.evaluate(() => ({ detalle: document.querySelector('tr.detalle')?.textContent || '', ancho: document.documentElement.scrollWidth }));
    check('docente: ve la tabla, la conversación y la ficha', /Hola, Sartre/.test(v.detalle) && /Somos libres siempre/.test(v.detalle) && errores.length === 0, errores.join(' | '));
    await page.close();
  }
  await nav.close();

  // ---------- 6) Conexiones ----------
  const main = fs.readFileSync(path.join(REPO, 'js/main.js'), 'utf8');
  check('tarjeta «Diálogo para tu proyecto» en Diálogos', /id: 'dialogo_proyecto'[\s\S]{0,700}difficulty: 'DIALOGO'[\s\S]{0,300}contentFile: 'dialogo\/proyecto.html'/.test(main));
  const reglas = fs.readFileSync(path.join(REPO, 'firestore.rules'), 'utf8');
  check('reglas: dialogos_proyecto y su estado solo los escribe la función', /match \/dialogos_proyecto\/\{dialogoId\}[\s\S]{0,200}allow write: if false/.test(reglas) && /match \/dialogos_proyecto_estado\/\{estadoId\}[\s\S]{0,200}allow write: if false/.test(reglas));
  const recursos = ['dios', 'sentido'].map((c) => fs.readFileSync(path.join(REPO, `projects/guias/${c}.js`), 'utf8'));
  check('guías dios y sentido: el recurso del diálogo abre el diálogo para el proyecto', recursos.every((r) => r.includes('dialogo/proyecto.html?proyecto=t3') && !r.includes('chat.html?filosofo=aristoteles')));
  check('alumnos.js borra también los diálogos del alumno', /"dialogos_proyecto", "dialogos_proyecto_estado"/.test(fs.readFileSync(path.join(REPO, 'functions/alumnos.js'), 'utf8')));

  process.exit(fin());
}

main_ver_dialogo_proyecto();
