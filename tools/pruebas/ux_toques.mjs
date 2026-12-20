/*
 * tools/pruebas/ux_toques.mjs — Auditoría, fase 5 (UX): cuenta los toques de las acciones principales,
 * en un celular (390 × 844, táctil), con firebase.js real contra el emulador (Auth y Firestore, reglas
 * reales, docente de prueba, proyecto demo-filo-ux).
 *
 * Cada recorrido arranca en el inicio y toca, en cada página, el botón que un alumno o el docente
 * tocaría para llegar a la meta (reglas fijas, iguales para las dos versiones). Se cuentan solo los
 * toques: bajar con el dedo (scroll) y escribir no cuentan.
 *   ANTES:   index.html, tema.html, js/progreso-tarjetas.js y examenes.html del commit 0036e6b
 *   DESPUÉS: los del repo
 *
 * Alumno
 *   A1  seguir con la actividad que le falta («Seguí donde quedaste») → se abre la caza de conceptos
 *   A2  rendir el examen (todas las actividades aprobadas) → «Comenzar examen» llama a examenIniciar
 *   A3  abrir el cuestionario de otro tema (Kant) desde el inicio
 *   A4  ver su álbum
 *   A5  las tarjetas del hub no contradicen el récord (Material «Sin avances» con 100 %; cuestionario
 *       con 83 % cuando el récord es 80 %)
 * Docente
 *   D1  ver el avance del curso (tabla del panel con alumnos)
 *   D2  ver los exámenes orales del curso
 *   D3  ver los diálogos para el proyecto de la clase
 *   D4  ver los planes vocacionales de la clase
 * Meta: 2 toques o menos (A1-A4, D1-D4). Las funciones del examen se simulan (examenEstado contesta
 * que está habilitado; examenIniciar solo se registra).
 *
 *   (cd tools/pruebas && npx firebase emulators:start --only firestore,auth --project demo-filo --config ../../firebase_pruebas.json)
 *   node tools/pruebas/ux_toques.mjs            # SOLO=antes o SOLO=después para una sola versión
 * Deja salida/ux_toques.json y capturas salida/ux_<recorrido>_<versión>.png (pantalla de llegada).
 *
 * Versión: v1.0.0 (2026-12-20)
 */
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { createRequire } from 'module';
import { REPO, SALIDA } from './comun.mjs';
import { BASE, FLAGS, PROY_AUTH, emuladorVivo, armarSdk, firebaseJsEmulador, rutasEmulador, entrar,
  prepararEmulador, crearCuenta, escritura, commit } from './comun_emulador.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const PROY = 'demo-filo-ux';
const DOCENTE = 'docente@prueba.test';
const COMMIT_ANTES = '0036e6b';
const ARCHIVOS_ANTES = ['index.html', 'tema.html', 'js/progreso-tarjetas.js', 'examenes.html'];
const MAX_TOQUES = 6;
const META_TOQUES = 2;

const git = (f) => execSync(`git show ${COMMIT_ANTES}:${f}`, { cwd: REPO, maxBuffer: 64 << 20 }).toString();
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

// ─── Datos ───────────────────────────────────────────────────────────────────
const ACTIVIDADES = ['material', 'quiz', 'caza', 'video', 'cruci', 'mapa'];
async function sembrar() {
  await fetch(`http://127.0.0.1:9099/emulator/v1/projects/${PROY_AUTH}/accounts`, { method: 'DELETE' });
  const uidDoc = await prepararEmulador(PROY, DOCENTE);
  const uidA = await crearCuenta('alumna.a@prueba.test', true);
  const uidB = await crearCuenta('alumno.b@prueba.test', true);
  const w = (ruta, campos, conFecha = true) => escritura(PROY, ruta, campos, conFecha);
  const act = (uid, l, s) => w(`progreso_temas/${uid}_etica_aristoteles_${l}`, { uid, moduleId: 'etica_aristoteles', lessonId: l,
    score: s, bestScore: s, status: s >= 60 ? 'completed' : 'in_progress', attempts: 1, timeSpentSeconds: 300 });
  await commit(PROY, [
    w(`users/${uidDoc}`, { role: 'admin', email: DOCENTE, nombres: 'Doc', apellidos: 'Ente', curso: 'Docente' }, false),
    w(`users/${uidA}`, { role: 'student', email: 'alumna.a@prueba.test', nombres: 'Ana', apellidos: 'Prueba', curso: '6to A', dni: '30111222' }, false),
    w(`users/${uidB}`, { role: 'student', email: 'alumno.b@prueba.test', nombres: 'Beto', apellidos: 'Prueba', curso: '6to A', dni: '30111223' }, false),
    act(uidA, 'material', 100), act(uidA, 'quiz', 80), act(uidA, 'caza', 40),
    ...ACTIVIDADES.map((l) => act(uidB, l, 90)),
  ]);
}

// ─── Navegador ───────────────────────────────────────────────────────────────
async function abrirContexto(nav, version, fbJs) {
  const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const propios = version === 'antes' ? Object.fromEntries(ARCHIVOS_ANTES.map((f) => [`/${f}`, git(f)])) : {};
  await rutasEmulador(ctx, { fbJs, propios });
  // Funciones del examen simuladas (no hay emulador de funciones)
  ctx.llamadas = [];
  await ctx.route(/cloudfunctions\.net\/(examenEstado|examenIniciar)/, async (r) => {
    const fn = r.request().url().split('/').pop();
    ctx.llamadas.push(fn);
    const esDoc = (await ctx.esDocente?.()) || false;
    if (fn === 'examenEstado') {
      return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ result: {
        cantidadPreguntas: 5, notaAprobacion: 6, intentosPorDia: 3, faltan: [], minimoPorActividad: 60, avance: 90,
        esAdmin: esDoc, intentosRestantes: 3, mejorNota: 0, aprobado: false, habilitado: true } }) });
    }
    return r.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: { status: 'UNAVAILABLE', message: 'simulado' } }) });
  });
  return ctx;
}

// Una página «quieta»: cargó y le dimos tiempo a Firebase
async function asentar(page) {
  try { await page.waitForLoadState('load', { timeout: 10000 }); } catch {}
  await page.waitForTimeout(2500);
}

/**
 * Recorrido genérico: en cada página toca el primer control visible de `reglas` cuya página coincide,
 * hasta cumplir `meta`. Devuelve { toques, llego, camino }.
 */
async function recorrido(page, { reglas, meta }) {
  const camino = [];
  await page.goto(`${BASE}/index.html`);
  await asentar(page);
  for (let toques = 0; toques <= MAX_TOQUES; toques++) {
    for (let i = 0; i < 8; i++) { if (await meta(page)) return { toques, llego: true, camino }; await page.waitForTimeout(500); }
    let tocado = false;
    const pagina = new URL(page.url()).pathname.replace('/prueba_filo/', '') || 'index.html';
    for (const [patron, selector, nombre] of reglas) {
      if (!patron.test(pagina)) continue;
      const loc = page.locator(selector).first();
      if (!(await loc.count()) || !(await loc.isVisible().catch(() => false)) || !(await loc.isEnabled().catch(() => false))) continue;
      await loc.scrollIntoViewIfNeeded();
      await loc.click();
      camino.push(`${pagina}: ${nombre}`);
      tocado = true;
      break;
    }
    if (!tocado) return { toques, llego: false, camino: [...camino, `${pagina}: sin control para seguir`] };
    await asentar(page);
  }
  return { toques: MAX_TOQUES, llego: false, camino };
}

const en = (re) => async (page) => re.test(new URL(page.url()).pathname);
const INICIO = /^(index\.html)?$/;
const TEMA = /^tema\.html$/;
const SEGUIR = [
  [INICIO, '#seguir-tema .seguir-btn', '«Continuar»'],
  [TEMA, '#spIr', '«Siguiente paso: Abrir»'],
  [/^dialogo\/examen\.html$/, '#btnComenzar', '«Comenzar examen»'],
];

const RECORRIDOS = {
  A1: { quien: 'alumna.a@prueba.test', nombre: 'Seguir con la actividad que falta', reglas: SEGUIR, meta: en(/caza_conceptos\.html$/) },
  A2: { quien: 'alumno.b@prueba.test', nombre: 'Rendir el examen', reglas: SEGUIR, meta: async (page) => page.context().llamadas.includes('examenIniciar') },
  A3: { quien: 'alumna.a@prueba.test', nombre: 'Abrir el cuestionario de otro tema (Kant)',
    reglas: [[INICIO, '.theme-card[data-theme-id="etica_kant"]', 'tarjeta de Kant'], [TEMA, '#goQuiz', '«Cuestionario: Abrir»']], meta: en(/quiz\.html$/) },
  A4: { quien: 'alumna.a@prueba.test', nombre: 'Ver mi álbum',
    reglas: [[INICIO, 'button:has-text("Ver álbum"), a:has-text("Ver álbum")', '«Ver álbum»']],
    meta: async (page) => page.locator('#album-modal').isVisible().catch(() => false) },
  D1: { quien: DOCENTE, nombre: 'Ver el avance del curso',
    reglas: [[INICIO, '#adminLoadBtn', '«Cargar»']],
    meta: async (page) => page.locator('#adminTableBody tr').first().isVisible().catch(() => false) },
  D2: { quien: DOCENTE, nombre: 'Ver los exámenes orales',
    reglas: [[INICIO, 'a:has-text("Exámenes orales")', '«Exámenes orales»'], [INICIO, '.theme-card[data-theme-id="etica_aristoteles"]', 'tarjeta de Aristóteles'],
      [TEMA, '#goExamen', '«Examen: Abrir»'], [/^dialogo\/examen\.html$/, '#btnDocente', '«Exámenes del curso»']], meta: en(/examenes\.html$/) },
  D3: { quien: DOCENTE, nombre: 'Ver los diálogos para el proyecto',
    reglas: [[INICIO, 'a:has-text("Diálogos para el proyecto")', '«Diálogos para el proyecto»'], [INICIO, '.theme-card[data-theme-id="dialogo_proyecto"]', 'tarjeta del diálogo'],
      [/^dialogo\/proyecto\.html$/, '#btnDocente', '«Diálogos de la clase»']], meta: en(/dialogos_proyecto\.html$/) },
  D4: { quien: DOCENTE, nombre: 'Ver los planes vocacionales',
    reglas: [[INICIO, 'a:has-text("Planes vocacionales")', '«Planes vocacionales»'], [INICIO, '.theme-card[data-theme-id="orientacion_vocacional"]', 'tarjeta vocacional'],
      [/content\.html$/, '#btnDocente', '«Planes de la clase»']], meta: en(/planes_vocacionales\.html$/) },
};

// A5: textos de las tarjetas del hub (alumna A: material 100, cuestionario 80, caza 40)
async function textosHub(page) {
  await page.goto(`${BASE}/tema.html?tema=etica_aristoteles`);
  await asentar(page);
  return page.evaluate(() => ({
    material: document.getElementById('statusMaterial')?.textContent.trim(),
    quiz: document.getElementById('statusQuiz')?.textContent.trim(),
    caza: document.getElementById('statusCaza')?.textContent.trim(),
    barra: [...document.querySelectorAll('#segments .seg .label')].map((e) => e.textContent.trim()),
  }));
}

async function correrVersion(nav, version, fbJs) {
  const res = {};
  const porPersona = {};
  for (const [id, r] of Object.entries(RECORRIDOS)) (porPersona[r.quien] ||= []).push(id);
  for (const [quien, ids] of Object.entries(porPersona)) {
    const ctx = await abrirContexto(nav, version, fbJs);
    ctx.esDocente = async () => quien === DOCENTE;
    const page = await ctx.newPage();
    const errores = [];
    page.on('pageerror', (e) => errores.push(e.message));
    page.on('dialog', (d) => d.dismiss().catch(() => {}));
    await entrar(page, quien);
    for (const id of ids) {
      ctx.llamadas.length = 0;
      const t0 = Date.now();
      const r = await recorrido(page, RECORRIDOS[id]);
      r.ms = Date.now() - t0;
      await page.screenshot({ path: path.join(SALIDA, `ux_${id}_${version}.png`) }).catch(() => {});
      res[id] = r;
      console.log(`  ${id} ${RECORRIDOS[id].nombre}: ${r.llego ? `${r.toques} toque(s)` : 'NO LLEGÓ'} — ${r.camino.join(' → ') || '(sin toques)'}`);
    }
    if (quien === 'alumna.a@prueba.test') {
      res.A5 = await textosHub(page);
      await page.screenshot({ path: path.join(SALIDA, `ux_A5_${version}.png`), fullPage: true }).catch(() => {});
      console.log(`  A5 tarjetas del hub: Material «${res.A5.material}», Cuestionario «${res.A5.quiz}», Caza «${res.A5.caza}»; barra: ${res.A5.barra.join(' | ')}`);
    }
    res[`errores_${quien}`] = errores.filter((e) => !/Failed to fetch|network|firebase-app-check/i.test(e));
    await ctx.close();
  }
  return res;
}

async function main_ux_toques() {
  await emuladorVivo();
  await armarSdk();
  fs.mkdirSync(SALIDA, { recursive: true });
  await sembrar();
  const fbJs = firebaseJsEmulador(PROY, DOCENTE);
  const nav = await chromium.launch({ args: FLAGS });
  const solo = process.env.SOLO;
  const salida = {};
  for (const version of ['antes', 'después']) {
    if (solo && solo !== version) continue;
    console.log(`\n${version.toUpperCase()}`);
    // Base limpia de copias del navegador para cada versión: contextos nuevos; datos sembrados de nuevo
    await sembrar();
    salida[version] = await correrVersion(nav, version, fbJs);
  }
  await nav.close();

  let fallas = 0;
  const check = (ok, texto, detalle = '') => { console.log(`${ok ? '✅' : '❌'} ${texto}${detalle ? ` — ${detalle}` : ''}`); if (!ok) fallas++; };
  const D = salida['después'];
  const A = salida.antes;
  if (D) {
    console.log('\nResultado (DESPUÉS)');
    for (const [id, r] of Object.entries(RECORRIDOS)) {
      const x = D[id];
      const antes = A?.[id] ? ` (antes: ${A[id].llego ? A[id].toques : 'no llegaba'})` : '';
      check(x.llego && x.toques <= META_TOQUES, `${id} ${r.nombre}: ${x.llego ? x.toques : 'no llegó'} toque(s)${antes}`, x.camino.join(' → '));
    }
    check(!/Sin avances/.test(D.A5.material) && /100/.test(D.A5.material), 'A5 el Material muestra su récord (100 %)', D.A5.material);
    check(/80/.test(D.A5.quiz) && D.A5.barra.some((b) => /Cuestionario · 80%/.test(b)), 'A5 el cuestionario muestra 80 % (su récord), no 83 %', `${D.A5.quiz}; ${D.A5.barra.find((b) => /Cuestionario/.test(b))}`);
    for (const [k, v] of Object.entries(D)) if (k.startsWith('errores_')) check(v.length === 0, `sin errores de JavaScript (${k.slice(8)})`, v.slice(0, 3).join(' | '));
  }
  fs.writeFileSync(path.join(SALIDA, 'ux_toques.json'), JSON.stringify(salida, null, 2));
  console.log(fallas ? `\n${fallas} falla(s)` : '\nTODO OK');
  process.exit(fallas ? 1 : 0);
}

main_ux_toques().catch((e) => { console.error(e); process.exit(1); });
