/*
 * tools/pruebas/verificar_tema.js — revisión estructural de un tema (sin navegador).
 *
 * Compara cada archivo del tema con lo que declaran config.json, js/main.js y
 * temas_data.js, y detecta los errores que ya aparecieron en la app:
 *  - archivos faltantes (content, quiz, conceptos, crucigrama, mapa, cloze);
 *  - material: secciones reales ≠ ReadAloudSystemConfig.sections / contador / config.json,
 *    o que al terminar redirija a otro tema;
 *  - cuestionario: variable <ID>_THEME, cantidad de preguntas, una sola correcta por pregunta,
 *    contentFile = themes/<id>/content.html, y que coincida con la tarjeta de main.js y config.json;
 *  - crucigrama: cada palabra contiene la letra de la central donde cruza;
 *  - mapa: sistema completo (mapa-system-score.js) y juego de 15 pares;
 *  - video: youtubeId válido (11 caracteres), endTime que alcance al último hueco del cloze y pistas
 *    (getHintForItem y videoHints en cada frase);
 *  - examen: si el tema está en EXAMEN_CONFIG, examen.json completo (12 ejes, 8 casos,
 *    5 reflexiones, 6 aperturas, 8 de práctica), con el mismo filósofo y la misma unidad que la
 *    tarjeta de js/main.js (la usan el short filosófico y su pregunta en el examen).
 *
 *  - temas con actividades propias (ACTIVIDADES_TEMA, p. ej. linea_tiempo): solo pide los
 *    archivos de esas actividades; revisa hitos.js (campos, ejes, épocas, ids únicos),
 *    termometro.js (hitos existentes y del eje correcto) y que el examen pida esas actividades.
 *
 *  - prueba escrita (si hay prueba_escrita.json): 18 de opción múltiple (4 opciones distintas,
 *    una correcta, nivel 1-3; las de dos partes con su «porque»), 2 abiertas con criterios,
 *    fragmentos y citas {f:…} que existan en el material, y que esté en PRUEBAS_ESCRITAS.
 *
 * Uso:  node tools/pruebas/verificar_tema.js etica_aristoteles [otro_tema ...]
 * Versión: v1.6.0 (2026-12-20) — examen.json tiene que tener la unidad de la tarjeta (short filosófico)
 * v1.5.0 (2026-12-14) — el material del cuestionario (contentFile) tiene que ser el del tema
 * v1.4.0 (2026-12-14) — el tema tiene que estar en TOPICS (cabecera del hub)
 * v1.3.0 (2026-12-02) — el cloze tiene que tener getHintForItem y pistas en cada frase
 * v1.2.0 (2026-11-30) — prueba escrita para imprimir
 * v1.1.0 (2026-11-26) — actividades propias por tema y línea de tiempo
 * v1.0.0 (2026-11-19)
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const REPO = path.resolve(__dirname, '../..');
const leer = (p) => fs.readFileSync(path.join(REPO, p), 'utf8');
const existe = (p) => fs.existsSync(path.join(REPO, p));
const sinAcentos = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-ZÑ]/g, '');

/** Ejecuta un archivo del tema con window/console/performance falsos y devuelve window. */
function cargar(archivo) {
  const ctx = { window: {}, console: { log() {}, warn() {}, error() {}, info() {} }, performance: { now: () => 0 }, location: { search: '', href: '' }, URLSearchParams, document: undefined };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(leer(archivo), ctx, { filename: archivo });
  return ctx.window;
}

/** VIDEO_CONFIG y EXAMEN_CONFIG de temas_data.js (constantes del nivel superior). */
function datosGlobales() {
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(leer('temas_data.js') + '\n;globalThis.__d = { VIDEO_CONFIG, EXAMEN_CONFIG, TOPICS, ACTIVIDADES_TEMA: typeof ACTIVIDADES_TEMA !== "undefined" ? ACTIVIDADES_TEMA : {}, PRUEBAS_ESCRITAS: typeof PRUEBAS_ESCRITAS !== "undefined" ? PRUEBAS_ESCRITAS : {} };', ctx);
  return ctx.__d;
}

function main_verificar_tema() {
  const temas = process.argv.slice(2);
  if (!temas.length) { console.error('Uso: node tools/pruebas/verificar_tema.js <tema> [otro_tema ...]'); process.exit(2); }
  const { VIDEO_CONFIG, EXAMEN_CONFIG, ACTIVIDADES_TEMA, PRUEBAS_ESCRITAS, TOPICS } = datosGlobales();
  const mainJs = leer('js/main.js');
  let fallasTotales = 0;

  for (const t of temas) {
    const dir = `themes/${t}`;
    const problemas = [];
    const info = [];
    const prob = (m) => problemas.push(m);
    if (!existe(dir)) { console.log(`${t}: no existe ${dir}`); fallasTotales++; continue; }
    const cfg = existe(`${dir}/config.json`) ? JSON.parse(leer(`${dir}/config.json`)) : null;
    const act = cfg?.activities || {};
    if (!cfg) prob('falta config.json');
    // Cabecera del hub (tema.html) y subtítulo del examen: nombre, descripción y biografía
    const tp = TOPICS[t];
    if (!tp?.name || !tp?.desc || !tp?.icon) prob('falta el tema en TOPICS (temas_data.js): el hub muestra el id en mayúsculas');

    // Archivos que necesita cada actividad del tema
    const ACTS = ACTIVIDADES_TEMA[t] || null;
    const ARCHIVOS = { material: ['content.html'], quiz: ['quiz.js'], caza: ['conceptos.js'], cruci: ['crossword_config.js'],
      mapa: ['mapa.html'], video: ['cloze_test.js'], explorar: ['hitos.js'], ordenar: ['hitos.js'], simultaneo: ['hitos.js'],
      termometro: ['hitos.js', 'termometro.js'] };
    const requeridos = ACTS ? [...new Set(ACTS.flatMap((a) => ARCHIVOS[a] || []))]
      : ['content.html', 'quiz.js', 'conceptos.js', 'crossword_config.js', 'mapa.html', 'cloze_test.js'];
    if (ACTS) {
      info.push(`actividades: ${ACTS.join(', ')}`);
      ACTS.filter((a) => !ARCHIVOS[a]).forEach((a) => prob(`actividad desconocida en ACTIVIDADES_TEMA: ${a}`));
    }
    for (const f of requeridos) {
      if (!existe(`${dir}/${f}`)) prob(`falta ${f}`);
    }

    // Línea de tiempo: hitos y termómetro
    if (existe(`${dir}/hitos.js`)) {
      const w = cargar(`${dir}/hitos.js`);
      const H = w.LINEA_HITOS || [], EJ = w.LINEA_EJES || {}, ER = w.LINEA_ERAS || [];
      info.push(`línea ${H.length} hitos`);
      const ids = new Set();
      H.forEach((h) => {
        ['id', 'year', 'era', 'axis', 'title', 'intro', 'desc', 'philosophy'].forEach((k) => { if (!h[k]) prob(`hitos: "${h.title || h.id}" no tiene ${k}`); });
        if (typeof h.sort !== 'number') prob(`hitos: "${h.title}" sin sort numérico`);
        if (!EJ[h.axis]) prob(`hitos: "${h.title}" tiene un eje desconocido (${h.axis})`);
        if (!ER.includes(h.era)) prob(`hitos: "${h.title}" tiene una época que no está en LINEA_ERAS`);
        if (ids.has(h.id)) prob(`hitos: id repetido ${h.id}`);
        ids.add(h.id);
      });
      const enCfg = act.explorar?.hitos;
      if (enCfg !== undefined && enCfg !== H.length) prob(`hitos: config.json dice ${enCfg} y hay ${H.length}`);
      if (existe(`${dir}/termometro.js`)) {
        const T = cargar(`${dir}/termometro.js`).LINEA_TERMOMETRO;
        if (!T) prob('termómetro: no define window.LINEA_TERMOMETRO');
        else {
          [...T.ejes, T.final].forEach((e, i) => { if (!(e.correcta >= 0 && e.correcta < e.opciones.length) || !e.porque) prob(`termómetro: la pregunta ${i + 1} no tiene correcta válida o porqué`); });
          T.ejes.forEach((e) => e.hitos.forEach((id) => {
            const h = H.find((x) => x.id === id);
            if (!h) prob(`termómetro: el hito ${id} no existe en hitos.js`);
            else if (h.axis !== e.eje) prob(`termómetro: ${id} es de ${h.axis}, no de ${e.eje}`);
          }));
          info.push(`termómetro ${T.ejes.length} ejes`);
        }
      }
    }

    // Tarjeta del inicio (js/main.js)
    const tarjeta = mainJs.match(new RegExp(`id: ['"]${t}['"],[\\s\\S]*?\\n\\s*\\}`));
    if (!tarjeta) prob('no tiene tarjeta en js/main.js');

    // Material
    if (existe(`${dir}/content.html`)) {
      const html = leer(`${dir}/content.html`);
      const reales = (html.match(/class="study-section/g) || []).length;
      const declaradas = Number((html.match(/sections:\s*(\d+)/) || [])[1]);
      const contador = Number((html.match(/0 \/ (\d+) secciones/) || [])[1]);
      const redirect = (html.match(/redirectTo:\s*'([^']+)'/) || [])[1] || '';
      const correctas = (html.match(/data-correct="true"/g) || []).length;
      info.push(`material ${reales} secciones`);
      if (declaradas !== reales) prob(`material: ReadAloudSystemConfig.sections=${declaradas} pero hay ${reales} secciones`);
      if (contador !== reales) prob(`material: el contador dice ${contador} secciones y hay ${reales}`);
      if (act.material?.sections !== undefined && act.material.sections !== reales) prob(`material: config.json dice ${act.material.sections} secciones y hay ${reales}`);
      if (!redirect.includes(`tema=${t}`)) prob(`material: al terminar redirige a "${redirect}"`);
      if (correctas !== reales) prob(`material: ${correctas} respuestas correctas marcadas para ${reales} secciones`);
    }

    // Cuestionario
    if (existe(`${dir}/quiz.js`)) {
      const w = cargar(`${dir}/quiz.js`);
      const tema = w[`${t.toUpperCase()}_THEME`];
      if (!tema) prob(`quiz: no define window.${t.toUpperCase()}_THEME`);
      else {
        const n = tema.questions.length;
        info.push(`quiz ${n} preguntas`);
        tema.questions.forEach((q, i) => {
          const ok = (q.answers || []).filter((a) => a.correct).length;
          if (ok !== 1) prob(`quiz: la pregunta ${i + 1} tiene ${ok} respuestas correctas`);
        });
        const enCfg = act.quiz?.questions;
        if (enCfg !== undefined && enCfg !== n) prob(`quiz: config.json dice ${enCfg} preguntas y hay ${n}`);
        const enTarjeta = Number((tarjeta?.[0].match(/questions:\s*(\d+)/) || [])[1]);
        if (tarjeta && enTarjeta !== n) prob(`quiz: la tarjeta de main.js dice ${enTarjeta} preguntas y hay ${n}`);
        // El botón «Material» del cuestionario tiene que abrir el material actual del tema
        if (existe(`${dir}/content.html`) && tema.contentFile !== `themes/${t}/content.html`)
          prob(`quiz: contentFile es «${tema.contentFile}» y debería ser themes/${t}/content.html`);
      }
    }

    // Caza de conceptos (el detalle del texto lo revisa verificar_caza.js)
    if (existe(`${dir}/conceptos.js`)) {
      const niveles = cargar(`${dir}/conceptos.js`).CONCEPT_HUNT_CONFIG?.levels || [];
      info.push(`caza ${niveles.length} niveles`);
      const enCfg = (act.concepts || act.conceptos)?.levels;
      if (enCfg !== undefined && enCfg !== niveles.length) prob(`caza: config.json dice ${enCfg} niveles y hay ${niveles.length}`);
      if (niveles.length < 8) prob(`caza: ${niveles.length} niveles (el estándar es 8)`);
      if (niveles.some((l) => /<strong>|<b>/.test(l.html))) prob('caza: tiene negritas en el texto (correr verificar_caza.js)');
    }

    // Crucigrama
    if (existe(`${dir}/crossword_config.js`)) {
      const c = cargar(`${dir}/crossword_config.js`).CROSSWORD_CONFIG;
      if (!c) prob('crucigrama: no define window.CROSSWORD_CONFIG');
      else {
        const central = sinAcentos(c.central);
        info.push(`crucigrama ${central} + ${c.entries.length} palabras`);
        c.entries.forEach((e) => {
          const letra = central[e.crossIndex];
          if (!letra) prob(`crucigrama: ${e.answer} cruza en la posición ${e.crossIndex}, fuera de ${central}`);
          else if (!sinAcentos(e.answer).includes(letra)) prob(`crucigrama: ${e.answer} no contiene la letra ${letra} de ${central}`);
        });
      }
    }

    // Mapa conceptual
    if (existe(`${dir}/mapa.html`)) {
      const html = leer(`${dir}/mapa.html`);
      const nodos = (html.match(/class="node"/g) || []).length;
      const gd = html.match(/gameData:\s*\[([\s\S]*?)\]/);
      const pares = gd ? (gd[1].match(/term:/g) || []).length : 0;
      info.push(`mapa ${nodos} nodos, ${pares} pares`);
      if (!html.includes('mapa-system-score.js')) prob('mapa: usa el sistema viejo (sin mapa-system-score.js ni juego de pares)');
      if (pares !== 15) prob(`mapa: ${pares} pares en el juego (el estándar es 15)`);
    }

    // Video + cloze
    const v = VIDEO_CONFIG[t];
    if (v && existe(`${dir}/cloze_test.js`)) {
      const cloze = cargar(`${dir}/cloze_test.js`).CLOZE_TEST || {};
      const items = cloze.items || [];
      const ultimo = Math.max(0, ...items.map((i) => i.videoSegment?.end || 0));
      const alcanza = v.startTime + ultimo;
      info.push(`video+cloze ${items.length} huecos`);
      if (!/^[A-Za-z0-9_-]{11}$/.test(v.youtubeId)) prob(`video: youtubeId "${v.youtubeId}" no es un ID válido de 11 caracteres`);
      if (v.endTime < alcanza) {
        const fuera = items.filter((i) => v.startTime + (i.videoSegment?.end || 0) > v.endTime).length;
        prob(`video: corta en ${v.endTime}s y el cloze llega a ${alcanza}s (${fuera} huecos sin video)`);
      }
      if (items.some((i) => !i.videoSegment)) prob('cloze: hay huecos sin videoSegment');
      if (typeof cloze.getHintForItem !== 'function') prob('cloze: falta getHintForItem (el botón «Pista» no anda)');
      if (items.some((i) => !i.videoHints?.length)) prob('cloze: hay frases sin videoHints');
    } else if (!v) info.push('sin video');

    // Examen oral + resumen final
    const ex = EXAMEN_CONFIG[t];
    if (ex) {
      if (!existe(`${dir}/examen.json`)) prob('examen: está en EXAMEN_CONFIG pero falta examen.json');
      else {
        const b = JSON.parse(leer(`${dir}/examen.json`));
        const esperado = { ejes: 12, casos: 8, reflexiones: 5, aperturas: 6, practica: 8 };
        for (const [k, n] of Object.entries(esperado)) if ((b[k] || []).length !== n) prob(`examen: ${(b[k] || []).length} ${k} (el estándar es ${n})`);
        if (b.filosofo !== ex.filosofo) prob(`examen: examen.json dice "${b.filosofo}" y EXAMEN_CONFIG "${ex.filosofo}"`);
        const unidad = (tarjeta?.[0].match(/difficulty:\s*['"](\w+)['"]/) || [])[1];
        if (b.unidad !== unidad) prob(`examen: examen.json dice unidad "${b.unidad}" y la tarjeta de main.js "${unidad}"`);
        (b.ejes || []).forEach((e) => ['guia', 'claves', 'resumen', 'palabras', 'ejemplo'].forEach((k) => { if (!e[k] || !e[k].length) prob(`examen: el eje ${e.id} no tiene ${k}`); }));
        info.push(`examen con ${b.filosofo}`);
        if (ACTS) {
          const req = b.actividadesRequeridas || [];
          if (req.length !== ACTS.length || ACTS.some((a) => !req.includes(a))) prob(`examen: actividadesRequeridas (${req.join(', ')}) no coincide con ACTIVIDADES_TEMA (${ACTS.join(', ')})`);
        }
      }
    } else if (existe(`${dir}/examen.json`)) prob('examen: hay examen.json pero el tema no está en EXAMEN_CONFIG');

    // Prueba escrita para imprimir
    if (existe(`${dir}/prueba_escrita.json`)) {
      const pe = JSON.parse(leer(`${dir}/prueba_escrita.json`));
      const secciones = [...leer(`${dir}/content.html`).matchAll(/data-section="([^"]+)"/g)].map((m) => m[1]);
      const usadas = pe.fragmentos === 'todos' ? secciones : (pe.fragmentos || []);
      usadas.filter((f) => !secciones.includes(f)).forEach((f) => prob(`prueba escrita: el fragmento «${f}» no está en el material`));
      const preg = pe.preguntas || [];
      if (preg.length !== 18) prob(`prueba escrita: ${preg.length} preguntas de opción múltiple (el estándar es 18)`);
      if ((pe.abiertas || []).length !== 2) prob(`prueba escrita: ${(pe.abiertas || []).length} preguntas abiertas (el estándar es 2)`);
      const parteOk = (x) => Array.isArray(x.opciones) && x.opciones.length === 4 && new Set(x.opciones).size === 4 && Number.isInteger(x.correcta) && x.correcta >= 0 && x.correcta < 4;
      const ids = new Set();
      preg.forEach((q) => {
        if (ids.has(q.id)) prob(`prueba escrita: id repetido «${q.id}»`); ids.add(q.id);
        if (!parteOk(q)) prob(`prueba escrita: «${q.id}» necesita 4 opciones distintas y una correcta (0-3)`);
        if (![1, 2, 3].includes(q.nivel)) prob(`prueba escrita: «${q.id}» sin nivel 1-3`);
        if (q.tipo === 'dos_niveles' && !(q.porque && parteOk(q.porque))) prob(`prueba escrita: «${q.id}» es de dos partes y le falta «porque» completo`);
        if (!['opcion', 'dos_niveles'].includes(q.tipo)) prob(`prueba escrita: «${q.id}» tipo desconocido «${q.tipo}»`);
      });
      (pe.abiertas || []).forEach((a) => { if (!a.texto || !a.puntos || !(a.criterios || []).length) prob(`prueba escrita: la abierta «${a.id}» necesita texto, puntos y criterios`); });
      const citas = [...JSON.stringify(pe).matchAll(/\{f:([\w-]+)\}/g)].map((m) => m[1]);
      citas.filter((c) => !usadas.includes(c)).forEach((c) => prob(`prueba escrita: cita {f:${c}} y ese fragmento no está en el texto`));
      if (!PRUEBAS_ESCRITAS[t]) prob('prueba escrita: falta el tema en PRUEBAS_ESCRITAS (temas_data.js)');
      info.push(`prueba escrita (${preg.length} + ${(pe.abiertas || []).length})`);
    } else if (PRUEBAS_ESCRITAS[t]) prob('prueba escrita: está en PRUEBAS_ESCRITAS pero falta prueba_escrita.json');

    console.log(`${t}: ${info.join(' · ')}`);
    console.log(problemas.length ? '  ' + problemas.join('\n  ') : '  OK');
    if (problemas.length) fallasTotales++;
  }
  process.exit(fallasTotales ? 1 : 0);
}

main_verificar_tema();
