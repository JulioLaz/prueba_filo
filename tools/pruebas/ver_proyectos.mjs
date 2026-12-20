/*
 * tools/pruebas/ver_proyectos.mjs — prueba de los dos proyectos y sus guías.
 *
 * Proyectos: Detective filosófico (Unidad II, projects/project_t2.html, 5 casos) y Proyecto
 * Final (Unidad III, projects/project_t3.html, 2 temas). Ambos usan projects/guia.html.
 * En compu y en celular comprueba:
 *  - cada página de entrada carga sin errores ni desborde, con el botón «Inicio» violeta y sin
 *    emojis, los requisitos y una tarjeta por caso o tema que abre su guía;
 *  - cada guía carga sin errores ni desborde, con sus 13 secciones, el título del proyecto y
 *    el botón para volver a su página de entrada;
 *  - el contenido está completo: cada postura con hipótesis, al menos 3 argumentos y 2
 *    objeciones con réplica, y pensadores que existen; entre las dos posturas de cada
 *    pregunta, al menos 6 pensadores; afiche de muestra con al menos 6; al menos 5 casos;
 *  - los enlaces a la app (pensadores y recursos) llevan a temas que existen;
 *  - video de introducción: la guía del sentido de la vida lo muestra al principio (miniatura que
 *    se convierte en el video de youtube-nocookie al tocarla); las guías sin video no muestran nada;
 *  - lectura crítica del video (v1.2.0): aviso «defiende una postura» antes del video; recuadro
 *    «Poné en duda el video» con la tesis, la postura de la guía, las 5 preguntas generales, cada
 *    afirmación con su minuto (abre el video en ese segundo) y pensadores que existen a favor y en
 *    contra, lo que deja afuera y «Discutir el video con un filósofo» con pregunta, postura y etapa;
 *  - videos para orientarse (v1.3.0, Detective filosófico): sección propia después del inicio y en
 *    el índice; una tarjeta por video (menos de 15 min, sin repetir entre casos) con de qué trata,
 *    lo que sostiene, al menos 2 preguntas para ponerlo en duda, pensadores que existen a favor y en
 *    contra, «Discutir el video con un filósofo» (violeta, con pregunta, postura y etapa) y «Abrir en
 *    YouTube»; el aviso y las 5 preguntas generales; al tocar la miniatura se abre el video;
 *  - (compu) el asistente arma todas las posturas, «Llevar al afiche» carga la postura y
 *    el borrador queda guardado con la clave propia de cada proyecto.
 *
 * Uso:  node tools/pruebas/ver_proyectos.mjs
 * Versión: v1.3.0 (2026-12-20) — videos para orientarse de los casos del Detective filosófico
 * v1.2.0 (2026-12-20) — lectura crítica del video de introducción
 * v1.1.0 (2026-12-20) — video de introducción de la guía
 * v1.0.1 (2026-12-16) — los enlaces a temas se buscan solo en tema.html (el diálogo
 *   para el proyecto también lleva «tema=<caso>»)
 * v1.0.0 (2026-12-16)
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { abrirNavegador, servirRepo, controles, BASE } from './comun.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PANTALLAS = [['compu', { width: 1280, height: 800 }], ['celu', { width: 390, height: 780 }]];
const VIOLETA = 'rgb(128, 90, 213)';
const EMOJI = /\p{Extended_Pictographic}/u;
const PROYECTOS = [
  { id: 't2', entrada: 'projects/project_t2.html', nombre: 'Detective filosófico', clave: 'guiaT2', casos: 5 },
  { id: 't3', entrada: 'projects/project_t3.html', nombre: 'Proyecto Final', clave: 'guiaT3', casos: 2 },
];
const temaExiste = (id) => fs.existsSync(path.join(REPO, 'themes', id));
const idsVideos = new Map();   // v1.3.0: un mismo video no se repite entre casos

async function main_ver_proyectos() {
  const { check, fin } = controles();
  const nav = await abrirNavegador();

  for (const [pantalla, viewport] of PANTALLAS) {
    for (const P of PROYECTOS) {
      // Página de entrada
      const ent = await nav.newPage({ viewport });
      const errE = [];
      ent.on('pageerror', (e) => errE.push(e.message));
      ent.on('response', (r) => { if (r.status() >= 400 && r.url().includes('localhost')) errE.push('404 ' + r.url()); });
      await servirRepo(ent);
      await ent.goto(`${BASE}/${P.entrada}`);
      await ent.waitForTimeout(1000);
      const e = await ent.evaluate(() => {
        const ini = document.querySelector('.top .btn');
        return {
          ancho: document.documentElement.scrollWidth,
          inicio: ini && { texto: ini.textContent.trim(), fondo: getComputedStyle(ini).backgroundColor },
          requisitos: document.querySelectorAll('#requisitos li').length,
          guias: [...document.querySelectorAll('a.tema')].map((a) => a.getAttribute('href')),
        };
      });
      check(`${pantalla} ${P.entrada}: carga sin errores`, errE.length === 0, errE.join(' | '));
      check(`${pantalla} ${P.entrada}: sin desborde`, e.ancho <= viewport.width + 1, `${e.ancho}px`);
      check(`${pantalla} ${P.entrada}: botón «Inicio» violeta sin emojis y requisitos`,
        e.inicio && e.inicio.texto === 'Inicio' && e.inicio.fondo === VIOLETA && !EMOJI.test(e.inicio.texto) && e.requisitos >= 6, JSON.stringify(e));
      check(`${pantalla} ${P.entrada}: ${P.casos} tarjetas que abren su guía`, e.guias.length === P.casos && e.guias.every((h) => h.startsWith('guia.html?')), e.guias.join(', '));
      await ent.close();

      // Cada guía
      for (const href of e.guias) {
        const page = await nav.newPage({ viewport });
        const err = [];
        page.on('pageerror', (x) => err.push(x.message));
        page.on('response', (r) => { if (r.status() >= 400 && r.url().includes('localhost')) err.push('404 ' + r.url()); });
        await servirRepo(page);
        await page.goto(`${BASE}/projects/${href}`);
        await page.waitForTimeout(1200);
        const nombre = new URLSearchParams(href.split('?')[1]).get('tema');
        const d = await page.evaluate(() => {
          const T = window.GUIA_TEMA;
          const ids = new Set(T.autores.map((a) => a.id));
          const problemas = [];
          for (const p of T.preguntas) {
            const todos = new Set();
            for (const po of p.posturas) {
              po.autores.forEach((i) => { if (!ids.has(i)) problemas.push(`${po.id}: no existe ${i}`); todos.add(i); });
              if (!po.tesis || po.argumentos.length < 3 || po.objeciones.length < 2 || po.objeciones.some((o) => !o.objecion || !o.replica) || !po.cierre)
                problemas.push(`${po.id}: incompleta`);
            }
            if (p.posturas.length < 2 || todos.size < 6) problemas.push(`${p.id}: ${todos.size} pensadores entre las posturas`);
          }
          if (T.afiche.autores.length < 6) problemas.push('afiche con menos de 6 pensadores');
          if (T.casos.length < 5) problemas.push(`${T.casos.length} casos`);
          T.autores.forEach((a) => { if (!a.idea || !a.cita || !a.argumento || !a.ejemplo) problemas.push(`${a.id}: ficha incompleta`); });
          const enlaces = [...T.autores.filter((a) => a.enlace).map((a) => a.enlace.url), ...T.recursos.app.map((r) => r.url)];
          return {
            titulo: document.getElementById('topTitulo').textContent, volver: document.getElementById('btnOtro').getAttribute('href'),
            secciones: document.querySelectorAll('section.bloque').length, ancho: document.documentElement.scrollWidth,
            problemas, enlaces, preguntas: T.preguntas.map((p) => p.posturas.length),
          };
        });
        const temasMal = d.enlaces.map((u) => (u.match(/tema\.html\?tema=([a-z_]+)/) || [])[1]).filter((t) => t && !temaExiste(t));
        check(`${pantalla} ${nombre}: carga sin errores`, err.length === 0, err.join(' | '));
        check(`${pantalla} ${nombre}: sin desborde`, d.ancho <= viewport.width + 1, `${d.ancho}px`);
        // v1.1.0: video de introducción (solo si la guía lo tiene)
        const vid = await page.evaluate(() => {
          const v = document.querySelector('#inicio #videoIntro');
          const b = v?.querySelector('.miniatura');
          return { esperado: window.GUIA_TEMA.video?.id || null, hay: !!v, id: b?.dataset.video || null,
            antesIntro: !!v && !!(v.compareDocumentPosition(document.querySelector('#inicio .aviso')) & Node.DOCUMENT_POSITION_FOLLOWING),
            ancho: b ? b.getBoundingClientRect().width : 0, alto: b ? b.getBoundingClientRect().height : 0 };
        });
        if (vid.esperado) {
          check(`${pantalla} ${nombre}: video de introducción al principio (16:9)`, vid.hay && vid.id === vid.esperado && vid.antesIntro && Math.abs(vid.ancho / vid.alto - 16 / 9) < 0.05, JSON.stringify(vid));
          // v1.2.0: lectura crítica
          const du = await page.evaluate(() => {
            const V = window.GUIA_TEMA.video, d = document.getElementById('dudarVideo'), av = document.getElementById('avisoVideo');
            const chips = d ? [...d.querySelectorAll('.quienes a.chip')].map((a) => a.getAttribute('href')) : [];
            return { hay: !!d, aviso: av?.textContent || '', avisoAntes: !!av && !!(av.compareDocumentPosition(document.querySelector('#videoIntro .miniatura')) & Node.DOCUMENT_POSITION_FOLLOWING),
              tesis: document.getElementById('tesisVideo')?.textContent === V.tesis, generales: d?.querySelectorAll('ol li').length || 0,
              afirm: d?.querySelectorAll('.afirmacion').length || 0, esperadas: V.afirmaciones.length, saltos: d?.querySelectorAll('.salto').length || 0,
              chips: chips.length, chipsRotos: chips.filter((h) => !document.querySelector(h)), afuera: d?.querySelectorAll('ul.lista li').length || 0,
              postura: /Se acerca a la postura/.test(d?.textContent || ''), dialogo: document.getElementById('btnDudarDialogo')?.getAttribute('href') || '',
              fondo: getComputedStyle(document.getElementById('btnDudarDialogo')).backgroundColor, pregunta: V.pregunta, post: V.postura };
          });
          check(`${pantalla} ${nombre}: aviso «defiende una postura» antes del video`, /defiende una postura/.test(du.aviso) && du.avisoAntes, JSON.stringify(du.aviso));
          check(`${pantalla} ${nombre}: «Poné en duda el video» con tesis, postura, 5 preguntas, afirmaciones con minuto y lo que deja afuera`, du.hay && du.tesis && du.postura && du.generales === 5
            && du.afirm === du.esperadas && du.afirm >= 4 && du.saltos === du.afirm && du.afuera >= 3 && du.chips >= 2 * du.afirm && du.chipsRotos.length === 0, JSON.stringify(du));
          check(`${pantalla} ${nombre}: «Discutir el video con un filósofo» violeta con pregunta, postura y etapa`, du.fondo === VIOLETA
            && du.dialogo === `../dialogo/proyecto.html?proyecto=t3&tema=${nombre}&pregunta=${du.pregunta}&postura=${du.post}&etapa=argumentos`, du.dialogo);
          await page.click('#videoIntro .miniatura');
          await page.waitForTimeout(200);
          const src = await page.evaluate(() => document.querySelector('#videoIntro iframe')?.src || '');
          check(`${pantalla} ${nombre}: al tocarla se abre el video (youtube-nocookie)`, src.startsWith(`https://www.youtube-nocookie.com/embed/${vid.esperado}`), src);
          await page.locator('#dudarVideo .salto').nth(2).click();
          await page.waitForTimeout(300);
          const salto = await page.evaluate(() => ({ src: document.querySelector('#videoIntro iframe')?.src || '', seg: document.querySelectorAll('#dudarVideo .salto')[2].dataset.seg }));
          check(`${pantalla} ${nombre}: tocar el minuto abre el video en ese segundo`, salto.src.includes(`start=${salto.seg}`) && Number(salto.seg) > 0, JSON.stringify(salto));
          if (pantalla === 'compu') await page.locator('#dudarVideo').screenshot({ path: path.join(REPO, `tools/pruebas/salida/guia_dudar_${nombre}.png`) });
          if (pantalla === 'compu') await page.screenshot({ path: path.join(REPO, 'tools/pruebas/salida/guia_video_intro.png'), clip: { x: 0, y: 0, width: 1280, height: 800 } });
        } else {
          check(`${pantalla} ${nombre}: sin video, no muestra el recuadro`, !vid.hay);
        }
        // v1.3.0: videos para orientarse (solo si el caso los tiene)
        const vc = await page.evaluate(() => {
          const V = window.GUIA_TEMA.videos || [], sec = document.getElementById('videos');
          if (!V.length) return { esperados: 0, hay: !!sec };
          const cards = sec ? [...sec.querySelectorAll('.video-caso')] : [];
          const tarjetas = cards.map((c, i) => {
            const v = V[i], chips = [...c.querySelectorAll('.quienes a.chip')].map((a) => a.getAttribute('href'));
            const dl = c.querySelector('a.btn-primary');
            return { id: v.id, dura: v.dura, mini: c.querySelector('.miniatura')?.dataset.videoCaso === String(i),
              trata: !!v.trata && c.textContent.includes(v.trata), tesis: c.querySelector('.tesis')?.textContent.includes(v.tesis),
              dudar: c.querySelectorAll('ul.lista li').length, apoyan: (v.apoyan || []).length, discuten: (v.discuten || []).length,
              chips: chips.length, chipsRotos: chips.filter((h) => !document.querySelector(h)),
              dialogo: dl?.getAttribute('href') || '', fondo: dl ? getComputedStyle(dl).backgroundColor : '', pregunta: v.pregunta, postura: v.postura || '',
              yt: c.querySelector('a[href^="https://www.youtube.com/watch?v="]')?.getAttribute('href') === `https://www.youtube.com/watch?v=${v.id}` };
          });
          return { esperados: V.length, hay: !!sec, despuesInicio: sec?.previousElementSibling?.id === 'inicio',
            indice: !!document.querySelector('#indice a[href="#videos"]'), aviso: /no como la respuesta/.test(sec?.querySelector('.aviso')?.textContent || ''),
            generales: sec?.querySelectorAll('.preguntas-video ol li').length || 0, tarjetas };
        });
        if (vc.esperados) {
          check(`${pantalla} ${nombre}: «Videos para orientarse» después del inicio y en el índice, con aviso y 5 preguntas generales`,
            vc.hay && vc.despuesInicio && vc.indice && vc.aviso && vc.generales === 5 && vc.tarjetas.length === vc.esperados, JSON.stringify({ ...vc, tarjetas: vc.tarjetas.length }));
          const seg = (t) => { const [m, x] = t.split(':').map(Number); return m * 60 + x; };
          const malas = vc.tarjetas.filter((t) => !(t.mini && t.trata && t.tesis && t.dudar >= 2 && t.apoyan >= 1 && t.discuten >= 1
            && t.chips === t.apoyan + t.discuten && t.chipsRotos.length === 0 && t.fondo === VIOLETA && t.yt && /^\d{1,2}:\d{2}$/.test(t.dura) && seg(t.dura) < 15 * 60
            && t.dialogo === `../dialogo/proyecto.html?proyecto=t2&tema=${nombre}&pregunta=${t.pregunta}${t.postura ? `&postura=${t.postura}` : ''}&etapa=argumentos`));
          check(`${pantalla} ${nombre}: ${vc.esperados} videos completos (menos de 15 min, tesis, preguntas, pensadores y diálogo)`, malas.length === 0, JSON.stringify(malas));
          if (pantalla === 'compu') {
            const repetidos = vc.tarjetas.filter((t) => idsVideos.has(t.id) && idsVideos.get(t.id) !== nombre).map((t) => t.id);
            vc.tarjetas.forEach((t) => idsVideos.set(t.id, nombre));
            check(`${nombre}: los videos no se repiten entre casos`, repetidos.length === 0, repetidos.join(', '));
          }
          await page.click('#videos .video-caso [data-video-caso="0"]');
          await page.waitForTimeout(200);
          const src = await page.evaluate(() => document.querySelector('#video-0 iframe')?.src || '');
          check(`${pantalla} ${nombre}: al tocar la miniatura se abre el video (youtube-nocookie)`, src.startsWith(`https://www.youtube-nocookie.com/embed/${vc.tarjetas[0].id}`), src);
          if (pantalla === 'compu' && nombre === 'cuerpo_alma') await page.locator('#videos').screenshot({ path: path.join(REPO, 'tools/pruebas/salida/guia_videos_caso.png') });
          if (pantalla === 'celu' && nombre === 'cuerpo_alma') await page.locator('#video-1').screenshot({ path: path.join(REPO, 'tools/pruebas/salida/guia_videos_caso_celular.png') });
        } else {
          check(`${pantalla} ${nombre}: sin videos, no muestra la sección`, !vc.hay);
        }
        const secEsperadas = vc.esperados ? 14 : 13;
        check(`${pantalla} ${nombre}: ${secEsperadas} secciones, título del proyecto y vuelta a su entrada`,
          d.secciones === secEsperadas && d.titulo.startsWith(P.nombre) && d.volver === path.basename(P.entrada), JSON.stringify([d.secciones, d.titulo, d.volver]));
        if (pantalla === 'compu') {
          check(`${nombre}: contenido completo (posturas, pensadores, afiche y casos)`, d.problemas.length === 0, d.problemas.join(' | '));
          check(`${nombre}: los enlaces a la app llevan a temas que existen`, temasMal.length === 0, temasMal.join(', '));

          // Asistente: todas las posturas
          let ok = true;
          for (let i = 0; i < d.preguntas.length; i++) {
            await page.locator('[data-asis-pregunta]').nth(i).click();
            for (let j = 0; j < d.preguntas[i]; j++) {
              await page.locator('[data-asis-postura]').nth(j).click();
              const r = await page.evaluate(() => ({ chips: document.querySelectorAll('#asisResultado .chip').length, args: document.querySelectorAll('#asisResultado .arg').length }));
              if (r.chips < 6 || r.args < 3) { ok = false; console.log('   ', nombre, i, j, r); }
            }
          }
          check(`${nombre}: el asistente arma todas las posturas`, ok);
          page.on('dialog', (dl) => dl.accept());
          await page.click('#llevarAfiche');
          await page.waitForTimeout(400);
          const af = await page.evaluate((clave) => ({
            pregunta: document.getElementById('f_pregunta').value,
            claves: Object.keys(localStorage).filter((k) => k.startsWith(clave)),
          }), `${P.clave}.${nombre}.`);
          check(`${nombre}: «Llevar al afiche» carga la postura y guarda el borrador (${P.clave}.${nombre})`, af.pregunta.length > 10 && af.claves.length > 0, JSON.stringify(af));
        }
        await page.close();
      }
    }
  }

  // La tarjeta del inicio abre la entrada nueva
  const main = fs.readFileSync(path.join(REPO, 'js/main.js'), 'utf8');
  check('las tarjetas del inicio abren las dos páginas de entrada',
    main.includes('contentFile: "projects/project_t2.html"') && main.includes('contentFile: "projects/project_t3.html"'));
  await nav.close();
  process.exit(fin());
}

main_ver_proyectos();
