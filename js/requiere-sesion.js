/*
 * js/requiere-sesion.js — las actividades con puntaje se hacen solo con la sesión iniciada.
 *
 * Si el alumno abre una actividad sin haber iniciado sesión, aparece un cartel que tapa
 * la actividad: «Para que tu trabajo cuente, iniciá sesión», con el botón violeta
 * «Iniciar sesión» (lleva al inicio con el ingreso abierto y, al entrar, vuelve a esta
 * misma actividad) y «Volver». No hay opción de seguir sin guardar.
 * El material de lectura queda libre (no carga este archivo).
 *
 * Uso:
 *   <script type="module" src="/prueba_filo/js/requiere-sesion.js"></script>
 *     → bloquea la página si no hay sesión (cuestionario, caza, crucigrama, mapa, ...).
 *   <script type="module" src="/prueba_filo/js/requiere-sesion.js" data-modo="manual"></script>
 *     → no bloquea la página; deja window.exigirSesion() para llamarlo antes de abrir
 *       una actividad con puntaje dentro de la página (el video de tema.html).
 *       Devuelve true si se puede seguir; si no hay sesión muestra el cartel y devuelve false.
 *
 * Mientras Firebase todavía no respondió si hay sesión, no se bloquea (evita el parpadeo
 * del cartel para quien ya está dentro). Si inicia sesión en otra pestaña, el cartel se va.
 *
 * Versión: v1.0.0 (2026-12-02)
 */
import { auth, onAuthStateChanged } from '/prueba_filo/firebase.js';

const MODO = document.currentScript?.dataset.modo
  || document.querySelector('script[src*="requiere-sesion.js"]')?.dataset.modo
  || 'pagina';

let respondio = false;   // Firebase ya dijo si hay sesión
let usuario = null;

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
      border: none; border-radius: 12px; background: #805ad5; color: #fff; font-size: 1.05rem;
      font-weight: 700; cursor: pointer; text-decoration: none; }
    .req-sesion-btn:hover { background: #6b46c1; }
    .req-sesion-volver { display: inline-block; margin-top: 14px; background: none; border: none;
      color: #b9a6ec; font-size: .92rem; cursor: pointer; text-decoration: underline; }
  `;
  document.head.appendChild(st);
}

function urlIngreso() {
  const volver = location.pathname + location.search + location.hash;
  return `/prueba_filo/index.html?login=1&volver=${encodeURIComponent(volver)}`;
}

function volverAtras() {
  const tema = new URLSearchParams(location.search).get('tema');
  if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) {
    history.back();
  } else {
    location.href = tema ? `/prueba_filo/tema.html?tema=${encodeURIComponent(tema)}` : '/prueba_filo/index.html';
  }
}

function mostrarCartel({ puedeCerrar = false } = {}) {
  if (document.getElementById('reqSesion')) return;
  estilos();
  const caja = document.createElement('div');
  caja.id = 'reqSesion';
  caja.className = 'req-sesion';
  caja.setAttribute('role', 'dialog');
  caja.setAttribute('aria-modal', 'true');
  caja.innerHTML = `
    <div class="req-sesion-card">
      <div class="req-sesion-candado" aria-hidden="true">🔒</div>
      <h2>Para que tu trabajo cuente, iniciá sesión</h2>
      <p>Esta actividad suma puntaje. Sin sesión, lo que hagas <strong>no se guarda</strong>
        y no cuenta para tu avance ni para el examen.</p>
      <a class="req-sesion-btn" id="reqSesionIngresar" href="${urlIngreso()}">Iniciar sesión</a>
      <button type="button" class="req-sesion-volver" id="reqSesionVolver">Volver</button>
    </div>`;
  document.body.appendChild(caja);
  caja.querySelector('#reqSesionVolver').addEventListener('click', () => {
    if (puedeCerrar) caja.remove();
    else volverAtras();
  });
  // Escape solo cierra el cartel de una actividad dentro de la página (no el de la página entera)
  caja.addEventListener('keydown', (e) => { if (e.key === 'Escape' && puedeCerrar) caja.remove(); });
  caja.querySelector('#reqSesionIngresar').focus({ preventScroll: true });
}

function quitarCartel() {
  document.getElementById('reqSesion')?.remove();
}

/** Para actividades dentro de una página (modo manual): true si se puede seguir. */
window.exigirSesion = function exigirSesion() {
  usuario = auth.currentUser || usuario;
  if (usuario || !respondio) return true;
  mostrarCartel({ puedeCerrar: true });
  return false;
};

onAuthStateChanged(auth, (u) => {
  respondio = true;
  usuario = u || null;
  if (usuario) { quitarCartel(); return; }
  if (MODO !== 'manual') mostrarCartel();
});
