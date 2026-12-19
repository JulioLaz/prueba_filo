/**
 * js/caza-ayuda.js — Ventana «Cómo se juega» de la caza de conceptos (caza_conceptos.html).
 *
 * Reemplaza las indicaciones fijas que ocupaban lugar arriba del párrafo: se abre sola al centro
 * la primera vez que se entra a la caza en este dispositivo (localStorage «filosofia.caza.ayuda»)
 * y después solo con el botón «?» del encabezado. Explica los pasos (leer, tocar, leer la
 * definición, completar la frase) y las reglas de juego (puntería, bloqueo por tocar al azar,
 * racha ×2/×3, medalla de oro).
 *
 * El motor (js/caza-conceptos-engine-firebase.js) no empieza a contar los segundos de lectura
 * mientras esta ventana está abierta: pregunta window.CazaAyuda.abierta() y espera el evento
 * «caza:ayuda-cerrada».
 *
 * Versión: v1.2.0 (2026-12-19) — la medalla de oro de puntería ya no va a la vitrina del inicio.
 * v1.1.0 (2026-12-18) — el paso 3 pide leer la definición en voz alta.
 * v1.0.0 (2026-12-18)
 */
(function () {
  const CLAVE = 'filosofia.caza.ayuda';
  let dlg = null;
  let ultimoFoco = null;

  const yaVista = () => { try { return localStorage.getItem(CLAVE) === '1'; } catch { return false; } };
  const marcarVista = () => { try { localStorage.setItem(CLAVE, '1'); } catch {} };

  function crear() {
    dlg = document.createElement('div');
    dlg.id = 'caza-ayuda';
    dlg.className = 'caza-dlg';
    dlg.hidden = true;
    dlg.setAttribute('role', 'dialog');
    dlg.setAttribute('aria-modal', 'true');
    dlg.setAttribute('aria-labelledby', 'caza-ayuda-titulo');
    dlg.innerHTML = `
      <div class="caza-card">
        <h2 id="caza-ayuda-titulo">Cómo se juega</h2>
        <p class="caza-sub">Cazá los conceptos clave de cada párrafo.</p>
        <ol class="caza-pasos">
          <li><span class="caza-num">1</span><span><strong>Leé el párrafo.</strong> Los primeros segundos son solo para leer; después podés tocar.</span></li>
          <li><span class="caza-num">2</span><span><strong>Tocá los conceptos importantes.</strong> Algunos están marcados en amarillo; otros están escondidos en el texto.</span></li>
          <li><span class="caza-num">3</span><span><strong>Leé la definición en voz alta</strong> de cada concepto que encontrás: recién ahí cuenta.</span></li>
          <li><span class="caza-num">4</span><span><strong>Completá la frase</strong> al terminar el párrafo, con lo que leíste.</span></li>
        </ol>
        <div class="caza-reglas">
          <p><strong>Puntería:</strong> cuenta cuántas veces acertás. Si tocás 3 palabras al azar seguidas, el párrafo se bloquea un momento para que lo vuelvas a leer.</p>
          <p><strong>Racha:</strong> 3 aciertos seguidos valen el doble (×2) y 5, el triple (×3).</p>
          <p><strong>Medalla de oro:</strong> terminá la caza con 90% de puntería o más.</p>
        </div>
        <button type="button" class="caza-btn" id="caza-ayuda-empezar">Empezar</button>
      </div>`;
    document.body.appendChild(dlg);
    dlg.querySelector('#caza-ayuda-empezar').addEventListener('click', cerrar);
    dlg.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
  }

  function abrir() {
    if (!dlg) crear();
    ultimoFoco = document.activeElement;
    dlg.hidden = false;
    dlg.querySelector('#caza-ayuda-empezar').focus();
  }

  function cerrar() {
    if (!dlg || dlg.hidden) return;
    dlg.hidden = true;
    marcarVista();
    if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
    document.dispatchEvent(new CustomEvent('caza:ayuda-cerrada'));
  }

  window.CazaAyuda = { abrir, cerrar, abierta: () => !!dlg && !dlg.hidden };

  function iniciar() {
    const btn = document.getElementById('ayuda-btn');
    if (btn) btn.addEventListener('click', abrir);
    if (!yaVista()) abrir();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
