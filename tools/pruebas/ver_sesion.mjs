/*
 * tools/pruebas/ver_sesion.mjs — aviso de sesión al entrar a un tema o a una actividad.
 *
 * Sin sesión (Firebase falso sin usuario):
 *  - tema.html, el material y cada actividad (cuestionario, caza, crucigrama, mapa, línea
 *    del tiempo, diálogo, examen) muestran el cartel «Iniciá sesión» con el botón violeta
 *    a index.html?login=1&volver=<la página> y «Seguir sin guardar»;
 *  - «Seguir sin guardar» quita el cartel y deja la franja roja fija arriba (sin tapar la
 *    barra del título); al recargar no vuelve a preguntar, en ese tema;
 *  - en tema.html, después de aceptar, el video se abre y el material no vuelve a preguntar;
 *  - al pasar por el inicio se olvida la elección: el tema vuelve a preguntar;
 *  - index.html?login=1 abre la ventana de ingreso.
 * Con sesión: ni cartel ni franja, e index.html?login=1&volver=<actividad> vuelve directo.
 *
 * Uso:  node tools/pruebas/ver_sesion.mjs
 * Versión: v2.0.2 (2026-12-17) — el stub del inicio suma faltaNombre
 * v2.0.1 (2026-12-16) — el stub del inicio trae las funciones de DNI (vincularDni, perfilSinDni, recuperarPorDni)
 * v2.0.0 (2026-12-02) — «Seguir sin guardar» y franja roja (v1.0.0: bloqueo).
 */
import { abrirNavegador, servirRepo, controles, BASE, STUB_FIREBASE, STUB_FIRESTORE, STUB_FUNCTIONS } from './comun.mjs';

const T = 'platon';
const SIN_USUARIO = STUB_FIREBASE.replace("currentUser:{uid:'alu1'}", 'currentUser:null');
// index.html usa más funciones de Firebase que las del stub común: se agregan para esta prueba
const EXTRA_INDEX = `export async function login(){} export async function logout(){} export async function registerStudent(){}
export async function resetPassword(){} export function authErrorMessage(e,f){ return f; } export async function lockAvatar(){}
export async function migrateLocalProgressToFirebase(){} export function updateDoc(){}
export async function vincularDni(){} export async function perfilSinDni(){ return false; } export async function faltaNombre(){ return false; } export async function recuperarPorDni(){ return {}; }`;
const authStub = (uid) => `const A = { currentUser: ${uid ? `{uid:'${uid}'}` : 'null'}, onAuthStateChanged(cb){ setTimeout(()=>cb(this.currentUser),10); return ()=>{}; } };
export function getAuth(){ return A; } export function onAuthStateChanged(a,cb){ return A.onAuthStateChanged(cb); }
export function setPersistence(){ return Promise.resolve(); } export const browserLocalPersistence = {};`;
const gstaticIndex = (uid) => (url) => (url.includes('firestore') ? STUB_FIRESTORE + ' export function updateDoc(){}' : url.includes('functions') ? STUB_FUNCTIONS
  : url.includes('firebase-app') ? 'export function initializeApp(){ return {}; } export function getApp(){ return {}; }' : authStub(uid));

const ACTIVIDADES = [
  ['cuestionario', `quiz.html?tema=${T}&theme=${T}`],
  ['caza de conceptos', `caza_conceptos.html?tema=${T}&theme=${T}`],
  ['crucigrama', `crossword.html?tema=${T}&theme=${T}`],
  ['mapa conceptual', `themes/${T}/mapa.html?tema=${T}&theme=${T}`],
  ['línea del tiempo', 'linea.html?tema=linea_tiempo&modo=ordenar'],
  ['diálogo con el filósofo', `dialogo/chat.html?tema=${T}`],
  ['examen oral', `dialogo/examen.html?tema=${T}`],
];

async function main_ver_sesion() {
  const { check, fin } = controles();
  const b = await abrirNavegador();
  const abrir = async (url, conUsuario) => {
    const page = await b.newPage({ viewport: { width: 400, height: 820 } });
    page.on('dialog', (d) => d.dismiss());
    const opciones = { firebaseJs: (conUsuario ? STUB_FIREBASE : SIN_USUARIO) + EXTRA_INDEX, gstatic: gstaticIndex(conUsuario ? 'alu1' : null) };
    await servirRepo(page, opciones);
    await page.goto(`${BASE}/${url}`);
    await page.waitForTimeout(2500);
    return page;
  };
  const cartel = (page) => page.locator('#reqSesion').isVisible().catch(() => false);

  const franja = (page) => page.locator('#reqSesionFranja').isVisible().catch(() => false);
  const seguir = async (page) => { await page.click('#reqSesionSeguir'); await page.waitForTimeout(400); };

  for (const [nombre, url] of [...ACTIVIDADES, ['material', `themes/${T}/content.html?tema=${T}`]]) {
    const page = await abrir(url, false);
    const visible = await cartel(page);
    const href = visible ? await page.getAttribute('#reqSesionIngresar', 'href') : '';
    const fondo = visible ? await page.$eval('#reqSesionIngresar', (e) => getComputedStyle(e).backgroundColor) : '';
    const tapa = visible ? await page.evaluate(() => {
      const r = document.getElementById('reqSesion').getBoundingClientRect();
      return r.width >= innerWidth - 1 && r.height >= innerHeight - 1;
    }) : false;
    check(`sin sesión, ${nombre}: cartel al entrar`, visible && tapa);
    check(`  «Iniciar sesión» violeta a index.html?login=1&volver=…`, href === `/prueba_filo/index.html?login=1&volver=${encodeURIComponent('/prueba_filo/' + url)}`
      && fondo === 'rgb(128, 90, 213)', href);
    if (visible) await seguir(page);
    const tapados = await page.evaluate(() => {
      // barras fijas arriba que la franja tapa
      const f = document.getElementById('reqSesionFranja'); if (!f) return ['sin franja'];
      const alto = f.getBoundingClientRect().bottom;
      return [...document.body.querySelectorAll('*')].filter((el) => {
        if (el === f || f.contains(el)) return false;
        const cs = getComputedStyle(el); if (cs.position !== 'fixed' && cs.position !== 'sticky') return false;
        const r = el.getBoundingClientRect();
        return r.width && r.height && r.height < innerHeight * 0.4 && r.top < alto - 1 && r.bottom > 0;
      }).map((el) => el.tagName + '.' + el.className);
    });
    check(`  «Seguir sin guardar»: sin cartel, franja roja arriba sin tapar barras`, !(await cartel(page)) && (await franja(page)) && tapados.length === 0, JSON.stringify(tapados));
    await page.reload(); await page.waitForTimeout(2500);
    check(`  al recargar no vuelve a preguntar (franja sí)`, !(await cartel(page)) && (await franja(page)));
    await page.close();
    const con = await abrir(url, true);
    check(`con sesión, ${nombre}: sin cartel ni franja`, !(await cartel(con)) && !(await franja(con)));
    await con.close();
  }

  // tema.html: aviso al entrar; después de aceptar, video y material sin volver a preguntar
  let page = await abrir(`tema.html?tema=${T}&theme=${T}`, false);
  check('sin sesión, tema.html: cartel al entrar', await cartel(page));
  await seguir(page);
  check('  «Seguir sin guardar»: franja roja', (await franja(page)) && !(await cartel(page)));
  const videoAbierto = () => page.evaluate(() => !!document.querySelector('#videoFrameSlot iframe'));
  await page.click('#goVideo');
  await page.waitForTimeout(1500);
  check('  «Ver video» abre el video sin cartel', !(await cartel(page)) && (await videoAbierto()));
  await page.goto(`${BASE}/themes/${T}/content.html?tema=${T}`); await page.waitForTimeout(2500);
  check('  el material del mismo tema no vuelve a preguntar', !(await cartel(page)) && (await franja(page)));
  await page.goto(`${BASE}/index.html`); await page.waitForTimeout(1500);
  await page.goto(`${BASE}/tema.html?tema=${T}&theme=${T}`); await page.waitForTimeout(2500);
  check('  después de pasar por el inicio, el tema vuelve a preguntar', await cartel(page));
  await page.close();
  page = await abrir(`tema.html?tema=${T}&theme=${T}`, true);
  await page.click('#goVideo');
  await page.waitForTimeout(1500);
  check('con sesión, tema.html sin cartel y el video se abre', !(await cartel(page)) && !(await franja(page)) && (await videoAbierto()));
  await page.close();

  // index.html?login=1&volver=…
  const destino = encodeURIComponent(`/prueba_filo/quiz.html?tema=${T}&theme=${T}`);
  page = await abrir(`index.html?login=1&volver=${destino}`, false);
  const login = await page.$eval('#loginModal', (m) => getComputedStyle(m).display).catch(() => 'none');
  check('sin sesión, index.html?login=1 abre la ventana de ingreso', login !== 'none', login);
  await page.close();
  page = await abrir(`index.html?login=1&volver=${destino}`, true);
  await page.waitForTimeout(1500);
  check('con sesión, index.html?login=1&volver=… vuelve a la actividad', page.url().includes(`quiz.html?tema=${T}`), page.url());
  await page.close();
  page = await abrir(`index.html?login=1&volver=${encodeURIComponent('https://otro.sitio/x')}`, true);
  await page.waitForTimeout(1000);
  check('un «volver» a otro sitio se ignora', page.url().includes('index.html'), page.url());
  await page.close();

  await b.close();
  process.exit(fin());
}

main_ver_sesion();
