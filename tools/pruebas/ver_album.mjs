/*
 * tools/pruebas/ver_album.mjs — etapa 2 de facilidad de uso: álbum de figuritas (inicio) y
 * festejos al aprobar (página del tema), con Firebase simulado y progreso de prueba.
 *
 * Comprueba:
 *  - inicio: franja «Mi álbum de filósofos» (N de M, «¡N nuevas!», botón violeta) entre «Seguí
 *    donde quedaste» y los filtros; sin sesión no aparece;
 *  - álbum: figuritas por unidad y numeradas; pegadas con el nombre del filósofo, brillante con
 *    el tema completo, «¡Nueva!» solo la primera vez; vacías con lo que falta y enlace al tema;
 *    Esc cierra; index.html?album=1 lo abre solo y limpia la dirección; compu y celular sin desborde;
 *  - página del tema: la primera vez solo anota (sin festejo); actividad nueva al mínimo →
 *    confeti y cartel con lo que falta para el examen; tema aprobado → ventana con la figurita
 *    y «Ver mi álbum» (abre el álbum en el inicio); tema completo → «¡Figurita brillante!»; al
 *    recargar no se repite; con «reducir movimiento» no hay confeti;
 *  - sin errores JS.
 *
 * Uso:  node tools/pruebas/ver_album.mjs
 * Versión: v1.1.0 (2026-12-17) — figuritas doradas (preguntas sorpresa acertadas)
 * v1.0.1 (2026-12-16) — después de la franja del álbum puede ir la pregunta sorpresa
 * v1.0.0 (2026-12-16)
 */
import path from 'path';
import { abrirNavegador, servirRepo, controles, BASE, SALIDA, STUB_FIREBASE, STUB_FIRESTORE, STUB_FUNCTIONS, STUB_AUTH } from './comun.mjs';

const VIOLETA = 'rgb(128, 90, 213)';

// Firebase simulado: getDocs devuelve window.__progreso filtrado por los where() de la consulta
const GET_DOCS = `export async function getDocs(q){
     const lista = (window.__progreso || []).filter((d) => (q?.f || []).every((w) => d[w.c] === w.v));
     const docs = lista.map((d) => ({ id: d.uid + '_' + d.moduleId + '_' + d.lessonId, data: () => d }));
     return { docs, size: docs.length, empty: !docs.length, forEach: (fn) => docs.forEach(fn) };
   }`;
const VACIO = 'export async function getDocs(){ return { docs: [], forEach(){} }; }';
const FIREBASE = STUB_FIREBASE.replace(VACIO, GET_DOCS);
const SIN_SESION = FIREBASE.replace("export const auth={currentUser:{uid:'alu1'}};", 'export const auth={currentUser:null};');
const FIRESTORE = STUB_FIRESTORE.replace(VACIO, GET_DOCS);
const gstatic = (url) => (url.includes('firestore') ? FIRESTORE : url.includes('functions') ? STUB_FUNCTIONS
  : url.includes('firebase-app') ? 'export function initializeApp(){ return {}; } export function getApp(){ return {}; }' : STUB_AUTH);
// El Firebase falso no trae todo lo que usa el login del inicio: esos errores no son de la app
const propios = (errores) => errores.filter((e) => !/does not provide an export named/.test(e));

const ahora = Date.now();
const doc = (moduleId, lessonId, score, minutos = 5) => ({ uid: 'alu1', moduleId, lessonId, score, bestScore: score,
  timeSpentSeconds: 120, updatedAt: new Date(ahora - minutos * 60000).toISOString() });
const ACTS = ['material', 'caza', 'video', 'cruci', 'quiz', 'mapa'];
const tema = (id, score, examen, min) => ACTS.map((a) => doc(id, a, score, min)).concat(examen ? [doc(id, 'examen', examen, min)] : []);
// Inicio: Ética de Aristóteles completa (brillante), Sartre aprobado, Epicuro empezado, Kant esperando el examen
const ALBUM = [...tema('etica_aristoteles', 100, 90, 5), ...tema('sartre', 70, 70, 50), doc('hedonismo', 'material', 40, 3),
  ...tema('etica_kant', 65, 0, 80)];
// Hub: la caza llega al 70 (mínimo 60) con el material ya aprobado antes
const CAZA_NUEVA = [doc('etica_aristoteles', 'material', 100), doc('etica_aristoteles', 'caza', 70)];
const TEMA_OK = tema('etica_aristoteles', 70, 70);
const TEMA_COMPLETO = tema('etica_aristoteles', 100, 90);
const CLAVES_HUB = ['mat', 'caza', 'video', 'cruci', 'quiz', 'mapa'];
// Preguntas sorpresa acertadas (figurita dorada: 3 días distintos): Sartre 3 (dorada), Epicuro 2
const HIST_ORO = { vistas: [], pendientes: [], aciertos: [
  { tema: 'sartre', fecha: '2026-11-02' }, { tema: 'sartre', fecha: '2026-11-09' }, { tema: 'sartre', fecha: '2026-11-09' }, { tema: 'sartre', fecha: '2026-11-16' },
  { tema: 'hedonismo', fecha: '2026-11-03' }, { tema: 'hedonismo', fecha: '2026-11-10' }] };

async function abrir(b, url, { progreso = [], viewport = { width: 1280, height: 900 }, sinSesion = false, logros = null, reducir = false } = {}) {
  const ctx = await b.newContext({ viewport, reducedMotion: reducir ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  await page.addInitScript(([p, l, h]) => {
    window.__progreso = p;
    try {
      sessionStorage.setItem('sinSesion.etica_aristoteles', '1');
      localStorage.setItem('filosofia.sorpresa.historial.alu1', JSON.stringify(h));
      // Lo que «ya se vio» en este dispositivo: se siembra una sola vez (no en cada recarga)
      if (l && !localStorage.getItem('__sembrado')) { localStorage.setItem('filosofia.logros.alu1', JSON.stringify(l)); localStorage.setItem('__sembrado', '1'); }
    } catch {}
  }, [progreso, logros, HIST_ORO]);
  await servirRepo(page, { firebaseJs: sinSesion ? SIN_SESION : FIREBASE, gstatic });
  await page.goto(`${BASE}/${url}`);
  await page.waitForTimeout(2500);
  return { page, errores, ctx };
}

async function main_ver_album() {
  const { check, fin } = controles();
  const b = await abrirNavegador();

  // ---------- Inicio: franja y álbum ----------
  for (const [nombre, viewport] of [['compu', { width: 1280, height: 900 }], ['celu', { width: 390, height: 844 }]]) {
    const { page, errores, ctx } = await abrir(b, 'index.html', { progreso: ALBUM, viewport });
    const franja = await page.$eval('#album-resumen', (e) => ({ texto: e.textContent.replace(/\s+/g, ' ').trim(),
      fondo: getComputedStyle(e.querySelector('.album-btn')).backgroundColor,
      lugar: e.previousElementSibling?.id === 'seguir-tema' && e.nextElementSibling?.matches('.search-container, #sorpresa-dia'),
      mini: e.querySelectorAll('.album-mini span.pegada').length })).catch(() => null);
    const total = await page.evaluate(() => AVAILABLE_THEMES.filter((t) => /^UNIDAD_/.test(t.difficulty)).length);
    check(`${nombre}: franja del álbum con el conteo y las nuevas`, franja && franja.texto.includes(`2 de ${total} figuritas`) && /¡2 nuevas!/.test(franja.texto)
      && franja.fondo === VIOLETA && franja.lugar && franja.mini === 2, JSON.stringify(franja));
    await page.screenshot({ path: path.join(SALIDA, `album_inicio_${nombre}.png`) });

    await page.click('#album-resumen .album-btn');
    await page.waitForTimeout(900);
    const album = await page.evaluate(() => {
      const m = document.getElementById('album-modal');
      const figs = [...m.querySelectorAll('.figurita')];
      const de = (id) => figs.find((f) => f.dataset.tema === id);
      const info = (f) => f && { clase: f.className, texto: f.textContent.replace(/\s+/g, ' ').trim(), href: f.getAttribute('href') };
      return { total: figs.length, unidades: [...m.querySelectorAll('.album-unidad h3')].map((h) => h.textContent.replace(/\s+/g, ' ').trim()),
        numeros: figs.map((f) => f.querySelector('.fig-numero').textContent),
        etica: info(de('etica_aristoteles')), sartre: info(de('sartre')), hedonismo: info(de('hedonismo')), kant: info(de('etica_kant')),
        origen: info(de('origen')), cerrar: getComputedStyle(m.querySelector('.album-cerrar')).backgroundColor,
        ancho: document.documentElement.scrollWidth, anchoHoja: m.querySelector('.album-hoja').scrollWidth <= m.querySelector('.album-hoja').clientWidth };
    });
    check(`${nombre}: álbum con todas las figuritas numeradas por unidad`, album.total === total && album.numeros[0] === 'N.º 1' && album.numeros.at(-1) === `N.º ${total}`
      && album.unidades.length === 3 && album.unidades[1].endsWith('1 de 7') && album.unidades[2].endsWith('1 de 7'), JSON.stringify(album.unidades));
    check(`${nombre}: pegadas con el filósofo, brillante y «¡Nueva!»`, /pegada/.test(album.etica.clase) && /brillante/.test(album.etica.clase) && /nueva/.test(album.etica.clase)
      && /Aristóteles/.test(album.etica.texto) && /Brillante/.test(album.etica.texto)
      && /pegada/.test(album.sartre.clase) && !/brillante/.test(album.sartre.clase) && /Jean-Paul Sartre/.test(album.sartre.texto), JSON.stringify([album.etica, album.sartre]));
    const cabecera = await page.$eval('#album-modal .album-cabecera p', (e) => e.textContent.replace(/\s+/g, ' '));
    check(`${nombre}: figurita dorada (3 sorpresas acertadas en días distintos) y avance en las otras`, /dorada/.test(album.sartre.clase) && /★ Dorada/.test(album.sartre.texto)
      && !/dorada/.test(album.etica.clase) && /Dorada: 2 de 3/.test(album.hedonismo.texto) && /1 dorada\b/.test(cabecera) && /Acertá 3 preguntas sorpresa/.test(cabecera),
    JSON.stringify([album.sartre.clase, album.hedonismo.texto, cabecera]));
    check(`${nombre}: vacías con lo que falta y enlace al tema`, /vacia/.test(album.hedonismo.clase) && /Epicuro/.test(album.hedonismo.texto) && /Avance 7%/.test(album.hedonismo.texto)
      && /Falta el examen/.test(album.kant.texto) && /Sin empezar/.test(album.origen.texto) && album.origen.href === 'tema.html?tema=origen',
    JSON.stringify([album.hedonismo, album.kant, album.origen]));
    check(`${nombre}: botón violeta y sin desborde`, album.cerrar === VIOLETA && album.ancho <= viewport.width && album.anchoHoja, `${album.cerrar} ${album.ancho}`);
    await page.evaluate(() => document.querySelector('.figurita.pegada')?.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(SALIDA, `album_${nombre}.png`) });

    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    const cerrado = !(await page.$('#album-modal'));
    const sinNuevas = await page.$eval('#album-resumen', (e) => !/nueva/.test(e.textContent));
    await page.click('#album-resumen .album-btn');
    await page.waitForTimeout(400);
    const nuevas = await page.$$eval('#album-modal .fig-nueva', (n) => n.length);
    check(`${nombre}: Esc cierra y «¡Nueva!» sale solo la primera vez`, cerrado && sinNuevas && nuevas === 0, `${cerrado} ${sinNuevas} ${nuevas}`);
    if (nombre === 'compu') {
      await page.click('#album-modal .figurita[data-tema="origen"]');
      await page.waitForURL(/tema\.html\?tema=origen/, { timeout: 5000 }).catch(() => {});
      check('una figurita vacía lleva a su tema', page.url().includes('tema.html?tema=origen'), page.url());
    }
    check(`${nombre}: sin errores JS`, propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }
  {
    const { page, errores, ctx } = await abrir(b, 'index.html?album=1', { progreso: ALBUM });
    check('index.html?album=1 abre el álbum y limpia la dirección', !!(await page.$('#album-modal')) && !page.url().includes('album='), page.url());
    check('?album=1: sin errores JS', propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }
  {
    const { page, ctx } = await abrir(b, 'index.html?album=1', { sinSesion: true });
    check('sin sesión: sin franja ni álbum', !(await page.$('#album-resumen')) && !(await page.$('#album-modal')));
    await ctx.close();
  }

  // ---------- Página del tema: festejos ----------
  const HUB = 'tema.html?tema=etica_aristoteles';
  {
    const { page, errores, ctx } = await abrir(b, HUB, { progreso: CAZA_NUEVA });
    const anotado = await page.evaluate(() => JSON.parse(localStorage.getItem('filosofia.logros.alu1') || 'null'));
    check('tema: la primera vez solo anota, sin festejo', !(await page.$('.festejo-cartel, .festejo-modal'))
      && anotado?.etica_aristoteles?.a?.includes('caza'), JSON.stringify(anotado));
    check('tema primera vez: sin errores JS', errores.length === 0, errores.join(' | '));
    await ctx.close();
  }
  for (const [nombre, viewport] of [['compu', { width: 1280, height: 900 }], ['celu', { width: 390, height: 844 }]]) {
    const { page, errores, ctx } = await abrir(b, HUB, { progreso: CAZA_NUEVA, viewport, logros: { etica_aristoteles: { a: ['mat'], t: 0 } } });
    const cartel = await page.$eval('.festejo-cartel', (e) => e.textContent.replace(/\s+/g, ' ').trim()).catch(() => '');
    const confeti = await page.$$eval('.festejo-confeti i', (n) => n.length);
    check(`tema ${nombre}: actividad aprobada → confeti y cartel con lo que falta`, /¡Aprobaste Caza de conceptos!/.test(cartel)
      && /Te faltan 4 actividades para habilitar el examen con Aristóteles/.test(cartel) && confeti > 0, `${cartel} | confeti ${confeti}`);
    const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
    check(`tema ${nombre}: el cartel no desborda`, ancho <= viewport.width, String(ancho));
    await page.screenshot({ path: path.join(SALIDA, `festejo_actividad_${nombre}.png`) });
    if (nombre === 'compu') {
      await page.reload();
      await page.waitForTimeout(2500);
      check('tema: al recargar no se repite el festejo', !(await page.$('.festejo-cartel')));
    }
    check(`tema ${nombre}: sin errores JS`, errores.length === 0, errores.join(' | '));
    await ctx.close();
  }
  {
    const { page, errores, ctx } = await abrir(b, HUB, { progreso: TEMA_OK, logros: { etica_aristoteles: { a: CLAVES_HUB, t: 0 } }, viewport: { width: 390, height: 844 } });
    const v = await page.$eval('.festejo-modal', (m) => ({ texto: m.textContent.replace(/\s+/g, ' ').trim(),
      botones: [...m.querySelectorAll('button')].map((x) => [x.textContent, getComputedStyle(x).borderColor]) })).catch(() => null);
    check('tema aprobado → ventana con la figurita nueva', v && /¡Tema aprobado!/.test(v.texto) && /figurita de Aristóteles/.test(v.texto)
      && v.botones[0][0] === 'Ver mi álbum' && v.botones.every((x) => x[1] === VIOLETA), JSON.stringify(v));
    await page.screenshot({ path: path.join(SALIDA, 'festejo_tema.png') });
    await page.click('.festejo-modal .fb-album');
    await page.waitForURL(/index\.html/, { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(2500);
    check('«Ver mi álbum» abre el álbum en el inicio', page.url().includes('index.html') && !!(await page.$('#album-modal .figurita.pegada[data-tema="etica_aristoteles"]')), page.url());
    check('tema aprobado: sin errores JS', propios(errores).length === 0, propios(errores).join(' | '));
    await ctx.close();
  }
  {
    const { page, errores, ctx } = await abrir(b, HUB, { progreso: TEMA_COMPLETO, logros: { etica_aristoteles: { a: CLAVES_HUB, t: 1 } } });
    const texto = await page.$eval('.festejo-modal', (m) => m.textContent).catch(() => '');
    check('tema completo → «¡Figurita brillante!»', /¡Figurita brillante!/.test(texto) && !!(await page.$('.festejo-figurita.brillante')), texto.slice(0, 120));
    check('tema completo: sin errores JS', errores.length === 0, errores.join(' | '));
    await ctx.close();
  }
  {
    const { page, ctx } = await abrir(b, HUB, { progreso: CAZA_NUEVA, logros: { etica_aristoteles: { a: ['mat'], t: 0 } }, reducir: true });
    check('«reducir movimiento»: cartel sin confeti', !!(await page.$('.festejo-cartel')) && !(await page.$('.festejo-confeti')));
    await ctx.close();
  }

  await b.close();
  process.exitCode = fin();
}

main_ver_album();
