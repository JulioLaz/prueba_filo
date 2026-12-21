/*
 * tools/pruebas/jugar_vocacional.mjs — prueba la Orientación Vocacional (dialogo/chat_vocacional.html)
 * con Firebase y la IA simuladas.
 *
 *  - Autotest: 18 frases con 4 niveles, perfil con las 6 áreas y las 2 más altas, empate que
 *    resuelve la persona, «Tu situación» (llega en el contexto) y opciones del banco que encajan;
 *    un avance viejo (12 frases) no rompe nada.
 *  - Diálogo: saludo con el nombre y el perfil; cada mensaje manda el contexto (intercambio,
 *    total 10, edad, perfil); el puntaje sube 9% por intercambio; el cierre aparece recién
 *    después de la respuesta al mensaje 10.
 *  - Retomar: al recargar sigue en el mismo intercambio.
 *  - IA caída: el mensaje vuelve al cuadro y no cuenta.
 *  - Ejercicio «¿situación o excusa?»: «Armar mi plan» se habilita al marcar las 6 frases; la
 *    frase propia llega al pedido del plan y queda en la ficha.
 *  - Ficha «Mi plan»: con la IA (modo plan) y de respaldo (con opciones del banco); se guarda con
 *    100% y planVocacional; inscripción y próxima fecha de cada opción, enlace al explorador, pasos
 *    que se tildan (se guardan y siguen al recargar) y recordatorios .ics.
 *  - Otro dispositivo: si hay una ficha en Firebase, se muestra.
 *  - Vista docente (planes_vocacionales.html): resumen del curso, quién falta, pasos tildados.
 *  - Presentación (content.html): explorador con filtros, perfil del dispositivo, ?op=<id>.
 *  - Sin errores JS.
 *
 * Uso:  node tools/pruebas/jugar_vocacional.mjs
 * Versión: v2.0.0 (2026-12-21) — autotest nuevo, situación, ejercicio de Sartre, ficha con
 *   seguimiento y calendario, resumen docente y explorador.
 *   v1.0.0 (2026-11-26)
 */
import { abrirNavegador, servirRepo, controles, BASE, SALIDA, STUB_FIREBASE } from './comun.mjs';

const PLAN = {
  resumen: 'Te gusta ayudar a otras personas y entender cómo funciona el cuerpo.',
  intereses: ['Ayudar', 'Ciencias'], fortalezas: ['Paciencia', 'Responsabilidad'], valores: ['Cuidar'],
  opciones: [
    { titulo: 'Licenciatura en Enfermería', institucion: 'Escuela Universitaria de Enfermería (UNT)', ruta: 'larga', duracion: '5 años', porque: 'Une tu interés por ayudar y por la ciencia.', primerPaso: 'Preinscribirte en diciembre.' },
    { titulo: 'Tecnicatura en Análisis Clínicos', institucion: 'Institutos de Educación Superior', ruta: 'media', duracion: '3 años', porque: 'Laboratorio con salida laboral.', primerPaso: 'Consultar en el IES.' },
  ],
  pasos: [{ cuando: 'Esta semana', que: 'Mirar el sitio de la Escuela de Enfermería' }], becas: ['Becas Progresar'], pregunta: '¿Qué es cuidar bien?',
};

// Firebase simulado: datos de la alumna y (opcional) ficha guardada en Firestore
const stub = (planGuardado = null) => STUB_FIREBASE
  .replace('export function doc(){ return {}; }', 'export function doc(d,...p){ return { path: p.join("/") }; }')
  .replace('export async function getDoc(){ return { exists:()=>false, data:()=>({}) }; }',
    `export async function getDoc(r){
       if (r.path.startsWith('users/')) return { exists:()=>true, data:()=>({ nombres:'Ana María', apellidos:'Pérez', curso:'6A', fechaNacimiento:'2009-03-10' }) };
       const plan = ${JSON.stringify(planGuardado)};
       return plan ? { exists:()=>true, data:()=>({ planVocacional: plan }) } : { exists:()=>false, data:()=>({}) };
     }`);

// IA simulada: window.__modoIA = 'ok' | 'caida' | 'sinplan'
const FUNCIONES = `export function getFunctions(){ return {}; }
export function httpsCallable(){ return async (data) => {
  (window.__llamadas ||= []).push(JSON.parse(JSON.stringify(data)));
  const modo = window.__modoIA || 'ok';
  if (modo === 'caida') { const e = new Error('no'); e.code = 'functions/unavailable'; throw e; }
  if (data.modo === 'plan') return { data: modo === 'sinplan' ? { respuesta: 'texto' } : { respuesta: '{}', plan: ${JSON.stringify(PLAN)} } };
  const n = data.contexto.intercambio;
  return { data: { respuesta: n >= 10 ? 'Cierre: tu primer paso es <strong>preinscribirte</strong>.' : 'Respuesta <strong>' + n + '</strong> del orientador. <script>window.__xss=1<\\/script>¿Qué más?' } };
}; }`;
const gstatic = (url) => (url.includes('functions') ? FUNCIONES : 'export {}');

async function abrir(b, url, { planGuardado = null, viewport = { width: 420, height: 860 }, ctx = null } = {}) {
  const context = ctx || await b.newContext({ viewport });
  const page = await context.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('dialog', (d) => d.accept());
  await servirRepo(page, { firebaseJs: stub(planGuardado), gstatic });
  await page.goto(`${BASE}/${url}`);
  await page.waitForTimeout(800);
  return { page, errores, context };
}
const saves = (page) => page.evaluate(() => (window.__saves || []).map((s) => s.score));

async function contestarTest(page, todas = null) {
  // Ayudar (3, 9, 15) e Investigar (1, 7, 13): "Me encanta"; el resto "Más o menos" o "No me gusta"
  for (let i = 0; i < 18; i++) {
    const v = todas ?? ([3, 9, 15, 1, 7, 13].includes(i) ? 3 : (i % 2 ? 1 : 0));
    await page.click(`#items .opc[data-i="${i}"][data-v="${v}"]`);
  }
}
async function hacerEjercicio(page) {
  const correctas = ['situacion', 'excusa', 'situacion', 'excusa', 'excusa', 'situacion'];
  for (let i = 0; i < 6; i++) await page.click(`.frase .opc[data-i="${i}"][data-v="${correctas[i]}"]`);
}
async function mandar(page, n) {
  for (let k = 0; k < n; k++) {
    await page.fill('#texto', `Este es mi mensaje número ${k + 1}, me gusta mucho ayudar a la gente.`);
    await page.click('#btnEnviar');
    await page.waitForTimeout(150);
  }
}

async function main_jugar_vocacional() {
  const { check, fin } = controles();
  const b = await abrirNavegador();

  // ---------- Autotest ----------
  let { page, errores, context } = await abrir(b, 'dialogo/chat_vocacional.html');
  check('autotest: se muestra con 18 frases y 4 niveles', await page.isVisible('#pantallaTest') && (await page.locator('.item').count()) === 18 && (await page.locator('.item >> nth=0 >> .opc').count()) === 4);
  check('autotest: "Ver mi perfil" deshabilitado al inicio', await page.isDisabled('#btnPerfil'));
  check('situación: 4 preguntas opcionales', (await page.locator('#situacion .opciones').count()) === 4);
  await contestarTest(page);
  await page.click('#situacion .opc[data-campo="trabajo"][data-valor="si"]');
  await page.click('#situacion .opc[data-campo="zona"][data-valor="capital"]');
  await page.click('#situacion .opc[data-campo="zona"][data-valor="interior"]');
  await page.click('#situacion .opc[data-campo="tiempo"][data-valor="corto"]');
  await page.click('#situacion .opc[data-campo="tiempo"][data-valor="corto"]');
  check('situación: se marca, se cambia y se borra tocando de nuevo', (await page.locator('#situacion .opc.sel').count()) === 2);
  await page.click('#btnPerfil');
  await page.waitForTimeout(400);
  const perfil = await page.$$eval('#resultadoTest .perfil-fila span:first-child', (s) => s.map((x) => x.textContent));
  check('autotest: perfil con 6 áreas, Ayudar e Investigar arriba', perfil.length === 6 && ['Ayudar', 'Investigar'].includes(perfil[0]) && ['Ayudar', 'Investigar'].includes(perfil[1]), perfil.join(','));
  check('autotest: sin empate, no pregunta', await page.locator('#empate').count() === 0);
  const sug = await page.innerText('#sugeridas');
  check('autotest: 3 opciones del banco que encajan, con razones', (await page.locator('.sugerida').count()) === 3 && /Tiene que ver con (ayudar|investigar)/.test(sug) && /Se puede cursar trabajando|Hay sedes en el interior/.test(sug), sug.slice(0, 160));
  check('autotest: sin opciones de tiempo completo arriba (necesita trabajar)', !sug.includes('Gendarmería') && !sug.includes('Ejército'));
  await page.screenshot({ path: `${SALIDA}/vocacional_perfil.png`, fullPage: true });

  // ---------- Diálogo ----------
  await page.click('#btnEmpezar');
  await page.waitForTimeout(200);
  const saludo = await page.locator('.msg.orientador .globo').first().innerText();
  check('diálogo: saludo con el nombre, el perfil y la situación', saludo.includes('Ana') && /ayudar/i.test(saludo) && saludo.includes('10 mensajes') && saludo.includes('Ya tengo en cuenta'), saludo.slice(0, 90));
  check('diálogo: botón deshabilitado con menos de 20 caracteres', await (async () => { await page.fill('#texto', 'corto'); return page.isDisabled('#btnEnviar'); })());
  await mandar(page, 4);
  let ll = await page.evaluate(() => window.__llamadas);
  check('diálogo: contexto con intercambio 1..4, total 10, edad y perfil', ll.map((l) => l.contexto.intercambio).join() === '1,2,3,4' && ll[0].contexto.total === 10 && ll[0].contexto.edad >= 16 && ll[0].contexto.perfil.length === 6 && ll[0].filosofo === 'orientador_vocacional', JSON.stringify(ll[0].contexto));
  check('diálogo: el historial incluye el saludo y los mensajes', ll[3].historial.length === 8 && ll[3].historial[0].role === 'assistant');
  check('diálogo: la situación va en el contexto', JSON.stringify(ll[0].contexto.situacion) === JSON.stringify({ trabajo: 'si', zona: 'interior' }), JSON.stringify(ll[0].contexto.situacion));
  check('diálogo: puntaje 9% por intercambio', (await saves(page)).join() === '9,18,27,36', (await saves(page)).join());
  check('diálogo: el HTML de la IA no ejecuta scripts', await page.evaluate(() => !window.__xss && !document.querySelector('.globo script')));
  check('diálogo: contador 4/10 y fase 2', (await page.innerText('#contador')) === '4/10' && (await page.innerText('#fase')).includes('Tus fortalezas'));

  // Retomar (misma compu)
  await page.reload();
  await page.waitForTimeout(900);
  check('retomar: sigue en 4/10 con la conversación', await page.isVisible('#pantallaChat') && (await page.innerText('#contador')) === '4/10' && (await page.locator('.msg').count()) === 9);

  // IA caída
  await page.evaluate(() => { window.__modoIA = 'caida'; });
  await page.fill('#texto', 'Mensaje que no llega porque la IA está caída hoy.');
  await page.click('#btnEnviar');
  await page.waitForTimeout(200);
  check('IA caída: el mensaje vuelve al cuadro y no cuenta', (await page.inputValue('#texto')).includes('no llega') && (await page.innerText('#contador')) === '4/10');
  await page.evaluate(() => { window.__modoIA = 'ok'; });
  await page.fill('#texto', '');

  await mandar(page, 5);
  check('diálogo: con 9 mensajes todavía no aparece el cierre', await page.isHidden('#cierre') && await page.isVisible('#entrada'));
  await mandar(page, 1);
  await page.waitForTimeout(200);
  check('diálogo: después de la respuesta 10, cierre visible y sin cuadro de texto', await page.isVisible('#cierre') && await page.isHidden('#entrada') && (await page.locator('.msg.orientador').last().innerText()).includes('Cierre'));
  check('diálogo: 90% al terminar la conversación', (await saves(page)).at(-1) === 90);
  await page.screenshot({ path: `${SALIDA}/vocacional_chat.png`, fullPage: false });

  // ---------- Ejercicio «¿situación o excusa?» ----------
  check('ejercicio: 6 frases y «Armar mi plan» deshabilitado', (await page.locator('.frase').count()) === 6 && await page.isDisabled('#btnArmarPlan'));
  await page.click('.frase .opc[data-i="1"][data-v="situacion"]');
  check('ejercicio: si se equivoca, invita a pensarlo de nuevo', (await page.innerText('.frase >> nth=1')).includes('Pensalo de nuevo'));
  await hacerEjercicio(page);
  check('ejercicio: con las 6 marcadas se habilita el plan', await page.isEnabled('#btnArmarPlan') && (await page.locator('.devolucion.bien').count()) === 6);
  await page.fill('#exFrase', 'Soy mala para los números');
  await page.fill('#exRevision', 'Los números me cuestan, voy a buscar apoyo');
  await page.screenshot({ path: `${SALIDA}/vocacional_ejercicio.png`, fullPage: false });

  // ---------- Ficha ----------
  await page.click('#btnArmarPlan');
  await page.waitForTimeout(500);
  ll = await page.evaluate(() => window.__llamadas.at(-1));
  check('plan: se pide en modo plan con los 10 intercambios y la frase del ejercicio', ll.modo === 'plan' && ll.historial.length === 21 && ll.mensaje.includes('Soy mala para los números') && ll.mensaje.length <= 1000);
  const ficha = await page.innerText('#ficha');
  check('plan: ficha con resumen, opciones, pasos, becas y pregunta', ficha.includes('Licenciatura en Enfermería') && ficha.includes('Ruta larga') && ficha.includes('Esta semana') && ficha.includes('Becas Progresar') && ficha.includes('¿Qué es cuidar bien?'));
  check('plan: cada opción con la inscripción y la próxima fecha del banco', ficha.includes('La preinscripción suele empezar en diciembre') && ficha.includes('Próxima fecha probable'));
  check('plan: enlace a la opción en el explorador', (await page.getAttribute('#ficha a[href*="op=enfermeria_unt"]', 'href') || '').includes('content.html?op=enfermeria_unt#explorar'));
  check('plan: el ejercicio queda en la ficha', ficha.includes('¿Situación o excusa?') && ficha.includes('Los números me cuestan'));
  let ultimo = await page.evaluate(() => window.__saves.at(-1));
  check('plan: se guarda con 100%, completed, planVocacional con alumno, pasos sin tildar y el ejercicio', ultimo.score === 100 && ultimo.status === 'completed' && ultimo.metadata.planVocacional.opciones.length === 2 && ultimo.metadata.planVocacional.alumno.curso === '6A' && JSON.stringify(ultimo.metadata.planVocacional.hechos) === '[false]' && ultimo.metadata.planVocacional.excusa.revision.includes('apoyo'));
  check('plan: la situación no se guarda en Firebase', !JSON.stringify(ultimo.metadata).includes('situacion') && !JSON.stringify(ultimo.metadata).includes('"trabajo"'));
  await page.check('#ficha input[data-paso="0"]');
  await page.waitForTimeout(1500);
  ultimo = await page.evaluate(() => window.__saves.at(-1));
  check('plan: tildar un paso lo guarda (local y Firebase)', JSON.stringify(ultimo.metadata.planVocacional.hechos) === '[true]' && (await page.innerText('#cuentaHechos')).includes('1 de 1'));
  const [descarga] = await Promise.all([page.waitForEvent('download'), page.click('#btnCalendario')]);
  const ics = await (async () => { const st = await descarga.createReadStream(); let t = ''; for await (const c of st) t += c; return t; })();
  check('plan: recordatorios .ics con la inscripción y Progresar', descarga.suggestedFilename() === 'mi_plan_vocacional.ics' && ics.startsWith('BEGIN:VCALENDAR') && ics.includes('SUMMARY:Inscripción: Licenciatura en Enfermería') && ics.includes('Progresar') && /DTSTART;VALUE=DATE:\d{8}/.test(ics) && ics.includes('BEGIN:VALARM'), ics.slice(0, 80));
  await page.screenshot({ path: `${SALIDA}/vocacional_plan_movil.png`, fullPage: true });
  await page.reload();
  await page.waitForTimeout(900);
  check('plan: al volver a entrar se muestra la ficha con el paso tildado', await page.isVisible('#pantallaPlan') && (await page.innerText('#ficha')).includes('Licenciatura') && await page.isChecked('#ficha input[data-paso="0"]'));
  check('sin errores JS', errores.length === 0, JSON.stringify(errores.slice(0, 3)));
  await context.close();

  // ---------- Ficha de respaldo (la IA no devuelve plan) ----------
  ({ page, errores, context } = await abrir(b, 'dialogo/chat_vocacional.html'));
  await contestarTest(page);
  await page.click('#btnPerfil');
  await page.click('#btnEmpezar');
  await mandar(page, 10);
  await hacerEjercicio(page);
  await page.evaluate(() => { window.__modoIA = 'sinplan'; });
  await page.click('#btnArmarPlan');
  await page.waitForTimeout(500);
  const fichaR = await page.innerText('#ficha');
  check('respaldo: ficha con el perfil y la síntesis del orientador', fichaR.includes('Síntesis del orientador') && fichaR.includes('preinscribirte') && fichaR.includes('Ayudar'));
  check('respaldo: trae 3 opciones del banco con su inscripción y pasos', (await page.locator('#ficha .opcion').count()) === 3 && fichaR.includes('Inscripción:') && fichaR.includes('Averiguar la inscripción'));
  check('respaldo: sin ejercicio escrito, la ficha no tiene esa sección', !fichaR.includes('¿Situación o excusa?'));
  check('respaldo: sin errores JS', errores.length === 0, JSON.stringify(errores.slice(0, 3)));
  await context.close();

  // ---------- Empate y avance viejo ----------
  ({ page, errores, context } = await abrir(b, 'dialogo/chat_vocacional.html'));
  await contestarTest(page, 2);
  await page.click('#btnPerfil');
  await page.waitForTimeout(300);
  check('empate: todas iguales, pregunta cuál representa más', (await page.locator('#empate .opc').count()) === 6);
  await page.click('#empate .opc[data-t="A"]');
  const primera = await page.$eval('#resultadoTest .perfil-fila span:first-child', (s) => s.textContent);
  check('empate: la elegida pasa primera', primera === 'Crear', primera);
  await page.evaluate(() => localStorage.setItem('vocacional.v2.alu1', JSON.stringify({ respuestas: Array(12).fill(1), perfil: null, mensajes: [], intercambios: 0, iniciado: Date.now(), plan: null })));
  await page.reload();
  await page.waitForTimeout(900);
  check('avance viejo de 12 frases: autotest nuevo vacío, sin errores', (await page.locator('.item').count()) === 18 && (await page.locator('#items .opc.sel').count()) === 0 && errores.length === 0, JSON.stringify(errores.slice(0, 2)));
  await context.close();

  // ---------- Otro dispositivo con ficha en Firebase ----------
  ({ page, errores, context } = await abrir(b, 'dialogo/chat_vocacional.html', { planGuardado: { ...PLAN, fecha: '2026-11-20', perfil: { S: 100, I: 75, A: 50, R: 25, E: 25, C: 0 } } }));
  check('otro dispositivo: muestra la ficha guardada', await page.isVisible('#pantallaPlan') && (await page.innerText('#ficha')).includes('2026-11-20'));
  await page.click('#btnDeNuevo');
  await page.waitForTimeout(200);
  check('hacer de nuevo: vuelve al autotest vacío', await page.isVisible('#pantallaTest') && (await page.locator('.opc.sel').count()) === 0);
  await context.close();

  // ---------- Escritorio ----------
  ({ page, errores, context } = await abrir(b, 'dialogo/chat_vocacional.html', { planGuardado: { ...PLAN, fecha: '2026-11-20', perfil: { S: 100, I: 75, A: 50, R: 25, E: 25, C: 0 } } , viewport: { width: 1280, height: 900 } }));
  await page.screenshot({ path: `${SALIDA}/vocacional_plan_pc.png`, fullPage: true });
  const anchoOk = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  check('escritorio: sin scroll horizontal', anchoOk);
  await context.close();

  // ---------- Vista docente ----------
  const stubDocente = STUB_FIREBASE.replace('isCurrentUserAdmin(){ return false; }', 'isCurrentUserAdmin(){ return true; }')
    .replace('export async function getDocs(){ return { docs: [], forEach(){} }; }',
      `export async function getDocs(q){
        if (q.n === 'users') {
          const al = (id, nombres, apellidos, curso) => ({ id, data: () => ({ role: 'student', nombres, apellidos, curso }) });
          return { docs: [al('Ana Pérez', 'Ana', 'Pérez', '6A'), al('Juan Gómez', 'Juan', 'Gómez', '6B'), al('pepe', 'Pepe', 'Ruiz', '6A'), al('Sin ficha', 'Sol', 'Díaz', '6A')] };
        }
        const fila = (n, c, plan, extra = {}) => ({ data: () => ({ uid: n, moduleId: 'orientacion_vocacional', planVocacional: plan ? { ...${JSON.stringify(PLAN)}, fecha: '2026-11-26', perfil: { S: 100, I: 75 }, alumno: { nombre: n, curso: c }, ...extra } : undefined }) });
        return { docs: [fila('Ana Pérez', '6A', true, { hechos: [true], excusa: { frase: 'No sirvo', revision: 'Me cuesta, pero aprendo' } }), fila('Juan Gómez', '6B', true), fila('Sin ficha', '6A', false)] }; }`);
  const ctxD = await b.newContext({ viewport: { width: 1100, height: 900 } });
  const pd = await ctxD.newPage();
  const errD = [];
  pd.on('pageerror', (e) => errD.push(e.message));
  await servirRepo(pd, { firebaseJs: stubDocente });
  await pd.goto(`${BASE}/planes_vocacionales.html`);
  await pd.waitForTimeout(600);
  check('docente: lista 2 fichas (la vacía no)', (await pd.locator('.fila').count()) === 2);
  const resumenD = await pd.innerText('#resumen');
  const cursoD = await pd.innerText('#panelCurso');
  check('docente: resumen con sin ficha y pasos tildados', resumenD.includes('sin ficha') && /2\s*sin ficha/.test(resumenD) && resumenD.includes('50%') && resumenD.includes('1 de 2'), resumenD.replace(/\s+/g, ' '));
  check('docente: área más fuerte, opciones más elegidas y quién falta', cursoD.includes('Ayudar') && cursoD.includes('Licenciatura en Enfermería') && cursoD.includes('Pepe Ruiz') && cursoD.includes('Sol Díaz') && cursoD.includes('Todavía sin ficha: 2'), cursoD.replace(/\s+/g, ' ').slice(0, 200));
  await pd.selectOption('#selCurso', '6B');
  check('docente: filtro por curso', (await pd.locator('.fila').count()) === 1);
  await pd.selectOption('#selCurso', '');
  await pd.click('.fila >> nth=0 >> button');
  await pd.selectOption('#selCurso', '6A');
  check('docente: con el filtro, falta solo lo del curso', (await pd.innerText('#panelCurso')).includes('Todavía sin ficha: 2') && !(await pd.innerText('#panelCurso')).includes('Juan'));
  await pd.selectOption('#selCurso', '');
  await pd.click('.fila >> nth=0 >> button');
  const abierta = await pd.innerText('.fila.abierta');
  check('docente: abre la ficha completa con pasos hechos y el ejercicio', abierta.includes('Primer paso') && abierta.includes('[hecho]') && abierta.includes('Me cuesta, pero aprendo'));
  await pd.screenshot({ path: `${SALIDA}/vocacional_docente.png`, fullPage: true });
  check('docente: sin errores JS', errD.length === 0, JSON.stringify(errD.slice(0, 3)));
  await ctxD.close();

  // ---------- Presentación ----------
  ({ page, errores, context } = await abrir(b, 'themes/orientacion_vocacional/content.html', { viewport: { width: 420, height: 860 } }));
  await page.waitForTimeout(600);
  const txt = await page.innerText('body');
  check('presentación: carga las opciones de Tucumán desde opciones.json', txt.includes('Escuela de Educación Profesional') && txt.includes('Becas Progresar'));
  const total = await page.locator('#resultados .op').count();
  check('explorador: todas las opciones, sin perfil', total >= 20 && (await page.innerText('#contadorRes')).includes(`Mostrando ${total} de ${total}`) && (await page.locator('.tag.encaja').count()) === 0, String(total));
  await page.click('#filtroAreas .chip[data-area="S"]');
  const conAyudar = await page.locator('#resultados .op').count();
  check('explorador: filtro por área', conAyudar > 0 && conAyudar < total, String(conAyudar));
  await page.check('#filtroTrabajo');
  const trabajando = await page.innerText('#resultados');
  check('explorador: «se puede cursar trabajando» saca la policía', !trabajando.includes('Escuela de Cadetes'));
  await page.click('#btnLimpiar');
  await page.fill('#filtroTexto', 'gendarmeria');
  check('explorador: búsqueda sin tildes', (await page.locator('#resultados .op').count()) === 1 && (await page.innerText('#resultados')).includes('Gendarmería'));
  await page.click('#btnLimpiar');
  await page.selectOption('#filtroZona', 'tucuman');
  check('explorador: «sin mudarme de Tucumán» saca el Ejército', !(await page.innerText('#resultados')).includes('Sargento Cabral'));
  await page.click('#btnLimpiar');
  check('presentación: el acceso docente no se ve para estudiantes', await page.isHidden('#btnDocente'));
  check('presentación: sección de filosofía', txt.includes('Aristóteles') && txt.includes('Sartre') && txt.includes('Byung-Chul Han'));
  const botones = await page.$$eval('button, a.btn', (bs) => bs.filter((x) => x.offsetParent).map((x) => ({ t: x.innerText, bg: getComputedStyle(x).backgroundColor, borde: getComputedStyle(x).borderColor })));
  const conEmoji = botones.filter((x) => /\p{Extended_Pictographic}/u.test(x.t));
  check('presentación: botones sin emojis', conEmoji.length === 0, JSON.stringify(conEmoji));
  check('presentación: botones violetas', botones.length > 0 && botones.every((x) => x.bg.includes('128, 90, 213') || x.borde.includes('128, 90, 213')), JSON.stringify(botones.slice(0, 3)));
  check('presentación: sin scroll horizontal en el celular', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.screenshot({ path: `${SALIDA}/vocacional_presentacion.png`, fullPage: true });
  await Promise.all([page.waitForURL(/chat_vocacional/), page.click('#btnComenzar')]);
  check('presentación: "Comenzar" abre el chat', page.url().includes('dialogo/chat_vocacional.html'));
  check('presentación: sin errores JS', errores.length === 0, JSON.stringify(errores.slice(0, 3)));
  await context.close();

  // Explorador con el perfil del dispositivo y ?op=
  ({ page, errores, context } = await abrir(b, 'themes/orientacion_vocacional/content.html?op=enfermeria_unt#explorar'));
  await page.evaluate(() => localStorage.setItem('vocacional.v2.alu1', JSON.stringify({ respuestas: [], perfil: { S: 100, I: 89, A: 33, R: 22, E: 11, C: 0 }, situacion: { trabajo: 'si' }, mensajes: [] })));
  await page.reload();
  await page.waitForTimeout(800);
  check('explorador: con perfil, avisa y marca lo que encaja', (await page.innerText('#perfilAviso')).includes('ayudar') && (await page.locator('.tag.encaja').count()) > 0 && await page.isVisible('#filtroOrden'));
  const primeraOp = await page.$eval('#resultados .op', (e) => e.innerText);
  check('explorador: lo que más encaja primero (y se puede trabajar)', primeraOp.includes('Encaja con tu perfil') && !primeraOp.includes('tiempo completo'), primeraOp.slice(0, 120));
  check('explorador: ?op= resalta y abre la opción', await page.isVisible('#op-enfermeria_unt.destacada') && await page.$eval('#op-enfermeria_unt details', (d) => d.open));
  check('explorador: sin scroll horizontal en el celular', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.screenshot({ path: `${SALIDA}/vocacional_explorador.png`, fullPage: false });
  check('explorador: sin errores JS', errores.length === 0, JSON.stringify(errores.slice(0, 3)));
  await context.close();

  await b.close();
  process.exit(fin());
}

main_jugar_vocacional();
