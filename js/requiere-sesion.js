/*
 * js/requiere-sesion.js — aviso de sesión al entrar a un tema o a una actividad.
 *
 * Si el alumno entra sin haber iniciado sesión, aparece un cartel que tapa la página:
 * «Iniciá sesión para que tu trabajo cuente», con dos opciones:
 *   - «Iniciar sesión» (violeta): lleva al inicio con el ingreso abierto y, al entrar,
 *     vuelve a esta misma página (index.html?login=1&volver=...).
 *   - «Seguir sin guardar»: deja usar todo (material y actividades) sabiendo que nada se
 *     guarda. Desde ahí queda arriba una franja roja fija: «Sin sesión: tu avance no se guarda».
 * La elección vale para ese tema mientras no se vuelva al inicio: index.html borra las
 * elecciones, así que en cada ingreso a un tema se vuelve a preguntar.
 *
 * Lo cargan tema.html, el material (js/material-firebase.js), el mapa
 * (js/mapa-system-score.js) y las páginas de las actividades:
 *   <script type="module" src="/prueba_filo/js/requiere-sesion.js"></script>
 * window.exigirSesion() (lo usa el video de tema.html): true si se puede seguir.
 *
 * Mientras Firebase todavía no respondió si hay sesión, no se muestra nada (evita el
 * parpadeo para quien ya está dentro). Si inicia sesión en otra pestaña, todo se quita.
 *
 * Versión: v2.0.0 (2026-12-02) — aviso al entrar a cualquier tema (también el material),
 *   con «Seguir sin guardar» y franja roja fija (una sola: el material dentro del tema no la
 *   repite). (v1.0.0: bloqueaba las actividades.)
 */
import { auth, onAuthStateChanged } from '/prueba_filo/firebase.js';

const TEMA = new URLSearchParams(location.search).get('tema')
  || (location.pathname.match(/\/themes\/([^/]+)\//) || [])[1] || 'general';
const CLAVE = `sinSesion.${TEMA}`;
const ALTO_FRANJA = 26;

let respondio = false;   // Firebase ya dijo si hay sesión
let usuario = null;

const aceptoSinGuardar = () => { try { return sessionStorage.getItem(CLAVE) === '1'; } catch { return false; } };
const guardarAceptacion = () => { try { sessionStorage.setItem(CLAVE, '1'); } catch {} };

function estilos() {
  if (document.getElementById('reqSesionCss')) return;
  const st = document.createElement('style');
  st.id = 'reqSesionCss';
  st.textContent = `
    .req-sesion { position: fixed; inset: 0; z-index: 2147483000; display: flex;
      align-items: center; justify-content: center; padding: 16px; box-sizing: border-box;
      background: rgba(15, 12, 30, .72); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
      font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }
    .req-sesion-card { width: 100%; max-width: 420px; box-sizing: border-box; text-align: center;
      background: #1e1b2e; color: #f1f0f7; border: 2px solid #805ad5; border-radius: 18px;
      padding: 26px 22px 22px; box-shadow: 0 0 28px rgba(128, 90, 213, .45);
      animation: reqSesionEntra .25s ease-out; }
    @keyframes reqSesionEntra { from { transform: translateY(14px); opacity: 0; } to { transform: none; opacity: 1; } }
    .req-sesion-candado { font-size: 2.4rem; line-height: 1; margin-bottom: 8px; }
    .req-sesion-card h2 { margin: 0 0 10px; font-size: 1.3rem; color: #fff; }
    .req-sesion-card p { margin: 0 0 18px; font-size: .98rem; line-height: 1.5; color: #d6d3e6; }
    .req-sesion-btn { display: block; width: 100%; box-sizing: border-box; padding: 13px 16px;
      border: 2px solid #805ad5; border-radius: 12px; background: #805ad5; color: #fff; font-size: 1.05rem;
      font-weight: 700; cursor: pointer; text-decoration: none; font-family: inherit; }
    .req-sesion-btn:hover { background: #6b46c1; border-color: #6b46c1; }
    .req-sesion-btn.secundario { margin-top: 10px; background: transparent; color: #c9b8f5;
      font-size: .95rem; font-weight: 600; padding: 10px 16px; }
    .req-sesion-btn.secundario:hover { background: rgba(128, 90, 213, .18); }
    .req-sesion-franja { position: fixed; top: 0; left: 0; right: 0; height: ${ALTO_FRANJA}px;
      z-index: 2147482999; display: flex; align-items: center; justify-content: center; gap: 10px;
      background: #c53030; color: #fff; font: 600 13px/1 system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      box-shadow: 0 2px 6px rgba(0,0,0,.3); white-space: nowrap; overflow: hidden; padding: 0 8px; }
    .req-sesion-franja a { color: #fff; text-decoration: underline; }
    body.req-sesion-con-franja { padding-top: ${ALTO_FRANJA}px !important; }
  `;
  document.head.appendChild(st);
}

function urlIngreso() {
  const volver = location.pathname + location.search + location.hash;
  return `/prueba_filo/index.html?login=1&volver=${encodeURIComponent(volver)}`;
}

// Dentro del material (iframe de tema.html), «Iniciar sesión» abre el inicio en la pestaña entera
const destino = () => (window.top !== window ? '_top' : '_self');

function mostrarCartel() {
  if (document.getElementById('reqSesion')) return;
  estilos();
  const caja = document.createElement('div');
  caja.id = 'reqSesion';
  caja.className = 'req-sesion';
  caja.setAttribute('role', 'dialog');
  caja.setAttribute('aria-modal', 'true');
  const volver = window.top !== window ? window.top.location.pathname + window.top.location.search : null;
  caja.innerHTML = `
    <div class="req-sesion-card">
      <div class="req-sesion-candado" aria-hidden="true">🔒</div>
      <h2>Iniciá sesión para que tu trabajo cuente</h2>
      <p>No iniciaste sesión. Si seguís así, <strong>no se guarda nada</strong>: ni tu lectura
        ni tus puntajes cuentan para tu avance ni para el examen.</p>
      <a class="req-sesion-btn" id="reqSesionIngresar" target="${destino()}"
        href="${volver ? `/prueba_filo/index.html?login=1&volver=${encodeURIComponent(volver)}` : urlIngreso()}">Iniciar sesión</a>
      <button type="button" class="req-sesion-btn secundario" id="reqSesionSeguir">Seguir sin guardar</button>
    </div>`;
  document.body.appendChild(caja);
  caja.querySelector('#reqSesionSeguir').addEventListener('click', () => {
    guardarAceptacion();
    caja.remove();
    mostrarFranja();
  });
  caja.querySelector('#reqSesionIngresar').focus({ preventScroll: true });
}

// Lo que está fijo arriba (barras de título) baja lo que mide la franja, para no quedar tapado
function correrFijosArriba() {
  for (const el of document.body.querySelectorAll('*')) {
    if (el.id === 'reqSesionFranja' || el.id === 'reqSesion' || el.dataset.reqCorrido) continue;
    const cs = getComputedStyle(el);
    if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
    const top = parseFloat(cs.top);
    if (!(top >= 0 && top < ALTO_FRANJA)) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.height > innerHeight * 0.4) continue;  // ocultas o capas grandes (ventanas)
    el.dataset.reqCorrido = '1';
    el.style.top = `${top + ALTO_FRANJA}px`;
  }
}

function mostrarFranja() {
  // El material abierto dentro de tema.html (iframe) no repite la franja: ya está en el tema
  let franjaArriba = false;
  try { franjaArriba = window.top !== window && !!window.top.document.getElementById('reqSesionFranja'); } catch {}
  if (franjaArriba) return;
  if (document.getElementById('reqSesionFranja')) return;
  estilos();
  const f = document.createElement('div');
  f.id = 'reqSesionFranja';
  f.className = 'req-sesion-franja';
  f.setAttribute('role', 'status');
  const volver = window.top !== window ? window.top.location.pathname + window.top.location.search : null;
  f.innerHTML = `<span>Sin sesión: tu avance no se guarda</span>
    <a target="${destino()}" href="${volver ? `/prueba_filo/index.html?login=1&volver=${encodeURIComponent(volver)}` : urlIngreso()}">Iniciar sesión</a>`;
  document.body.appendChild(f);
  document.body.classList.add('req-sesion-con-franja');
  correrFijosArriba();
  setTimeout(correrFijosArriba, 1500);   // barras que se dibujan después
}

function quitarTodo() {
  document.getElementById('reqSesion')?.remove();
  document.getElementById('reqSesionFranja')?.remove();
  document.body.classList.remove('req-sesion-con-franja');
  document.querySelectorAll('[data-req-corrido]').forEach((el) => {
    el.style.top = '';
    delete el.dataset.reqCorrido;
  });
}

/** true si se puede seguir (con sesión, o si aceptó seguir sin guardar); si no, muestra el cartel. */
window.exigirSesion = function exigirSesion() {
  usuario = auth.currentUser || usuario;
  if (usuario || !respondio || aceptoSinGuardar()) return true;
  mostrarCartel();
  return false;
};

onAuthStateChanged(auth, (u) => {
  respondio = true;
  usuario = u || null;
  if (usuario) { quitarTodo(); return; }
  if (aceptoSinGuardar()) mostrarFranja();
  else mostrarCartel();
});
