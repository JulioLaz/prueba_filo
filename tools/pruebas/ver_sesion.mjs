/*
 * tools/pruebas/ver_sesion.mjs — las actividades con puntaje piden iniciar sesión.
 *
 * Sin sesión (Firebase falso sin usuario):
 *  - cuestionario, caza, crucigrama, mapa, línea del tiempo, diálogo y examen quedan
 *    tapados por el cartel «Iniciá sesión» (js/requiere-sesion.js), con el botón violeta
 *    que lleva a index.html?login=1&volver=<la actividad>;
 *  - tema.html se ve (el material es libre), pero el video no se abre y muestra el cartel;
 *    «Volver» lo cierra;
 *  - index.html?login=1 abre la ventana de ingreso.
 * Con sesión: ninguna actividad muestra el cartel, el video se abre, e
 * index.html?login=1&volver=<actividad> vuelve directo a la actividad.
 *
 * Uso:  node tools/pruebas/ver_sesion.mjs
 * Versión: v1.0.0 (2026-12-02)
 */
import { abrirNavegador, servirRepo, controles, BASE, STUB_FIREBASE, STUB_FIRESTORE, STUB_FUNCTIONS } from './comun.mjs';

const T = 'platon';
const SIN_USUARIO = STUB_FIREBASE.replace("currentUser:{uid:'alu1'}", 'currentUser:null');
const AUTH_SIN_USUARIO = `export function getAuth(){ return { currentUser:null, onAuthStateChanged(cb){ setTimeout(()=>cb(null),10); return ()=>{}; } }; }
export function onAuthStateChanged(a,cb){ setTimeout(()=>cb(null),10); return ()=>{}; }
export function setPersistence(){ return Promise.resolve(); } export const browserLocalPersistence = {};`;
const gstaticSin = (url) => (url.includes('firestore') ? STUB_FIRESTORE : url.includes('functions') ? STUB_FUNCTIONS
  : url.includes('firebase-app') ? 'export function initializeApp(){ return {}; } export function getApp(){ return {}; }' : AUTH_SIN_USUARIO);

// index.html usa más funciones de Firebase que las del stub común: se agregan para esta prueba
const EXTRA_INDEX = `export async function login(){} export async function logout(){} export async function registerStudent(){}
export async function resetPassword(){} export function authErrorMessage(e,f){ return f; } export async function lockAvatar(){}
export async function migrateLocalProgressToFirebase(){} export function updateDoc(){}`;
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
    const opciones = url.startsWith('index.html')
      ? { firebaseJs: (conUsuario ? STUB_FIREBASE : SIN_USUARIO) + EXTRA_INDEX, gstatic: gstaticIndex(conUsuario ? 'alu1' : null) }
      : conUsuario ? {} : { firebaseJs: SIN_USUARIO, gstatic: gstaticSin };
    await servirRepo(page, opciones);
    await page.goto(`${BASE}/${url}`);
    await page.waitForTimeout(2500);
    return page;
  };
  const cartel = (page) => page.locator('#reqSesion').isVisible().catch(() => false);

  for (const [nombre, url] of ACTIVIDADES) {
    const page = await abrir(url, false);
    const visible = await cartel(page);
    const href = visible ? await page.getAttribute('#reqSesionIngresar', 'href') : '';
    const fondo = visible ? await page.$eval('#reqSesionIngresar', (e) => getComputedStyle(e).backgroundColor) : '';
    const tapa = visible ? await page.evaluate(() => {
      const r = document.getElementById('reqSesion').getBoundingClientRect();
      return r.width >= innerWidth - 1 && r.height >= innerHeight - 1;
    }) : false;
    const volver = '/' + url;
    check(`sin sesión, ${nombre}: cartel que tapa la actividad`, visible && tapa);
    check(`  botón violeta a index.html?login=1&volver=…`, href === `/prueba_filo/index.html?login=1&volver=${encodeURIComponent('/prueba_filo' + volver)}`
      && fondo === 'rgb(128, 90, 213)', href);
    await page.close();
    const con = await abrir(url, true);
    check(`con sesión, ${nombre}: sin cartel`, !(await cartel(con)));
    await con.close();
  }

  // tema.html: material libre, el video pide sesión
  let page = await abrir(`tema.html?tema=${T}&theme=${T}`, false);
  check('sin sesión, tema.html se ve sin cartel (material libre)', !(await cartel(page)));
  await page.click('#goVideo');
  await page.waitForTimeout(800);
  const videoAbierto = () => page.evaluate(() => !!document.querySelector('#videoFrameSlot iframe'));
  check('sin sesión, «Ver video»: cartel y el video no se abre', (await cartel(page)) && !(await videoAbierto()));
  await page.click('#reqSesionVolver');
  await page.waitForTimeout(300);
  check('  «Volver» cierra el cartel y queda en el tema', !(await cartel(page)) && page.url().includes('tema.html'));
  await page.close();
  page = await abrir(`tema.html?tema=${T}&theme=${T}`, true);
  await page.click('#goVideo');
  await page.waitForTimeout(1500);
  check('con sesión, «Ver video» abre el video sin cartel', !(await cartel(page)) && (await videoAbierto()));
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
