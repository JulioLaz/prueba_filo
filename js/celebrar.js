/**
 * js/celebrar.js — Festejos al aprobar (página del tema, tema.html).
 *
 * tema.html llama a window.celebrar.revisar(datos) cada vez que dibuja el progreso, una vez que
 * llegó el progreso de Firebase del alumno. Se compara con lo que se vio la última vez en este
 * dispositivo (localStorage filosofia.logros.<uid>) y:
 *  - actividad que llega al mínimo por primera vez → confeti breve y cartel «¡Aprobaste X!» con
 *    lo que falta para el examen (o el avance del tema, si no tiene examen);
 *  - tema aprobado por primera vez → ventana «¡Tema aprobado!» con la figurita nueva del
 *    filósofo y el botón «Ver mi álbum» (index.html?album=1);
 *  - tema completo (100 % y examen aprobado) → «¡Figurita brillante!».
 * La primera vez que se abre un tema en un dispositivo solo se anota el estado, sin festejar
 * (para no festejar logros viejos). No guarda nada en Firebase. Sin movimiento si el sistema
 * pide «reducir movimiento».
 *
 * Versión: v1.0.1 (2026-12-16) — confeti() se puede usar solo (pregunta sorpresa del inicio)
 * v1.0.0 (2026-12-16)
 */
(function () {
  const CLAVE = (uid) => `filosofia.logros.${uid}`;
  const leer = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const escaparHTML = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sinMovimiento = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const ESTILOS = `
  .festejo-confeti { position: fixed; inset: 0; pointer-events: none; z-index: 4000; overflow: hidden; }
  .festejo-confeti i { position: absolute; top: -14px; width: 9px; height: 14px; border-radius: 2px;
    animation: festejo-caer var(--dur) ease-in var(--delay) forwards; }
  @keyframes festejo-caer { to { transform: translate(var(--dx), 105vh) rotate(var(--giro)); opacity: .9; } }
  .festejo-cartel { position: fixed; left: 50%; bottom: 22px; transform: translateX(-50%); z-index: 4001;
    width: min(440px, calc(100vw - 24px)); background: #1d1b33; color: #fff; border: 2px solid #805ad5;
    border-radius: 14px; padding: 14px 16px; box-shadow: 0 12px 34px rgba(0,0,0,.5);
    display: flex; gap: 12px; align-items: flex-start; animation: festejo-subir .45s ease-out; }
  .festejo-cartel .fc-icono { font-size: 30px; line-height: 1; }
  .festejo-cartel .fc-texto { flex: 1; min-width: 0; line-height: 1.35; }
  .festejo-cartel .fc-titulo { display: block; font-weight: 800; font-size: 17px; color: #f6e05e; margin-bottom: 2px; }
  .festejo-cartel .fc-cerrar { background: none; border: 0; color: #c4b5fd; font-size: 20px; cursor: pointer; padding: 0 4px; line-height: 1; }
  @keyframes festejo-subir { from { transform: translate(-50%, 30px); opacity: 0; } to { transform: translate(-50%, 0); opacity: 1; } }
  .festejo-modal { position: fixed; inset: 0; z-index: 4002; background: rgba(8,10,24,.8);
    display: flex; align-items: center; justify-content: center; padding: 16px; }
  .festejo-caja { width: min(420px, 100%); background: linear-gradient(180deg,#1d1b33,#15142a); color: #fff;
    border: 1px solid rgba(128,90,213,.6); border-radius: 18px; padding: 24px 20px; text-align: center;
    box-shadow: 0 20px 60px rgba(0,0,0,.55); }
  .festejo-caja h2 { margin: 0 0 6px; color: #f6e05e; font-size: 26px; }
  .festejo-caja p { margin: 0 0 16px; color: #e2e8f0; line-height: 1.4; }
  .festejo-figurita { width: 160px; margin: 4px auto 18px; padding: 22px 10px 14px; border-radius: 12px;
    background: linear-gradient(135deg, #805ad5 0%, #3182ce 100%); border: 3px solid #fff;
    box-shadow: 0 8px 22px rgba(0,0,0,.5); text-shadow: 0 1px 3px rgba(0,0,0,.5);
    display: flex; flex-direction: column; gap: 4px; align-items: center; position: relative; overflow: hidden;
    animation: festejo-pegar .8s ease-out both; }
  .festejo-figurita.brillante { background: linear-gradient(135deg, #d69e2e 0%, #f6e05e 100%); border-color: #fffbea;
    box-shadow: 0 0 24px rgba(246,224,94,.8); }
  .festejo-figurita .ff-icono { font-size: 46px; line-height: 1.2; }
  .festejo-figurita .ff-nombre { font-weight: 800; font-size: 18px; }
  .festejo-figurita .ff-tema { font-size: 13px; opacity: .95; }
  @keyframes festejo-pegar { 0% { transform: scale(1.6) rotate(12deg); opacity: 0; }
    60% { transform: scale(.95) rotate(-3deg); opacity: 1; } 100% { transform: scale(1) rotate(-2deg); } }
  .festejo-botones { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
  .festejo-botones button { border-radius: 10px; padding: 11px 18px; font-weight: 700; font-size: 15px; cursor: pointer;
    background: #805ad5; color: #fff; border: 2px solid #805ad5; }
  .festejo-botones button:hover { background: #6b46c1; border-color: #6b46c1; }
  .festejo-botones button.fb-segundo { background: transparent; color: #c4b5fd; }
  .festejo-botones button.fb-segundo:hover { background: rgba(128,90,213,.2); }
  @media (max-width: 480px) { .festejo-botones button { flex: 1 1 100%; } }
  @media (prefers-reduced-motion: reduce) { .festejo-cartel, .festejo-figurita { animation: none; } }`;

  function estilos() {
    if (document.getElementById('festejo-estilos')) return;
    const s = document.createElement('style');
    s.id = 'festejo-estilos';
    s.textContent = ESTILOS;
    document.head.appendChild(s);
  }

  function confeti(cantidad = 70) {
    if (sinMovimiento()) return;
    estilos();
    const colores = ['#805ad5', '#f6e05e', '#68d391', '#63b3ed', '#f687b3', '#fbd38d'];
    const caja = document.createElement('div');
    caja.className = 'festejo-confeti';
    for (let i = 0; i < cantidad; i++) {
      const p = document.createElement('i');
      p.style.left = `${Math.random() * 100}%`;
      p.style.background = colores[i % colores.length];
      p.style.setProperty('--dur', `${1.6 + Math.random() * 1.4}s`);
      p.style.setProperty('--delay', `${Math.random() * 0.5}s`);
      p.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 220)}px`);
      p.style.setProperty('--giro', `${Math.round(Math.random() * 720)}deg`);
      caja.appendChild(p);
    }
    document.body.appendChild(caja);
    setTimeout(() => caja.remove(), 3800);
  }

  function cartel(icono, titulo, texto) {
    document.querySelector('.festejo-cartel')?.remove();
    const c = document.createElement('div');
    c.className = 'festejo-cartel';
    c.setAttribute('role', 'status');
    c.innerHTML = `<span class="fc-icono" aria-hidden="true">${escaparHTML(icono)}</span>
      <div class="fc-texto"><span class="fc-titulo">${escaparHTML(titulo)}</span>${escaparHTML(texto)}</div>
      <button type="button" class="fc-cerrar" aria-label="Cerrar">×</button>`;
    c.querySelector('.fc-cerrar').addEventListener('click', () => c.remove());
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 7000);
  }

  function ventanaTema(d, brillante) {
    document.querySelector('.festejo-modal')?.remove();
    const m = document.createElement('div');
    m.className = 'festejo-modal';
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.innerHTML = `<div class="festejo-caja">
        <h2>${brillante ? '¡Figurita brillante!' : '¡Tema aprobado!'}</h2>
        <p>${brillante
          ? `Llevaste el tema al 100 %: tu figurita de ${escaparHTML(d.figurita.nombre)} ahora brilla en el álbum.`
          : `Ganaste la figurita de ${escaparHTML(d.figurita.nombre)} para tu álbum de filósofos.`}</p>
        <div class="festejo-figurita${brillante ? ' brillante' : ''}">
          <span class="ff-icono">${escaparHTML(d.figurita.icono)}</span>
          <span class="ff-nombre">${escaparHTML(d.figurita.nombre)}</span>
          ${d.figurita.tema ? `<span class="ff-tema">${escaparHTML(d.figurita.tema)}</span>` : ''}
        </div>
        <div class="festejo-botones">
          <button type="button" class="fb-album">Ver mi álbum</button>
          <button type="button" class="fb-segundo">Seguir acá</button>
        </div>
      </div>`;
    const cerrar = () => { m.remove(); document.removeEventListener('keydown', teclas); };
    const teclas = (e) => { if (e.key === 'Escape') cerrar(); };
    document.addEventListener('keydown', teclas);
    m.querySelector('.fb-album').addEventListener('click', () => { window.location.href = '/prueba_filo/index.html?album=1'; });
    m.querySelector('.fb-segundo').addEventListener('click', cerrar);
    m.addEventListener('click', (e) => { if (e.target === m) cerrar(); });
    document.body.appendChild(m);
    m.querySelector('.fb-album').focus();
    confeti(110);
  }

  function festejarActividades(d, nuevas) {
    const nombres = nuevas.map((a) => a.nombre);
    const titulo = nombres.length === 1 ? `¡Aprobaste ${nombres[0]}!` : `¡Aprobaste ${nombres.length} actividades!`;
    let texto;
    if (d.examen?.requiere) {
      texto = d.faltan === 0
        ? `¡Examen habilitado! Ya podés rendir con ${d.figurita.nombre}.`
        : `Te ${d.faltan === 1 ? 'falta 1 actividad' : `faltan ${d.faltan} actividades`} para habilitar el examen con ${d.figurita.nombre}.`;
    } else {
      texto = `Avance del tema: ${d.avance}%.`;
    }
    if (nombres.length > 1) texto = `${nombres.join(', ')}. ${texto}`;
    confeti();
    cartel('🎉', titulo, texto);
  }

  /**
   * datos: { uid, tema, actividades: [{ key, nombre, pct }], umbral, avance, temaAprobado,
   *          temaCompleto, examen: { requiere, ... }, faltan, figurita: { nombre, icono, tema } }
   * Devuelve qué se festejó ('tema', 'brillante', 'actividad' o null), para las pruebas.
   */
  function revisar(d) {
    if (!d?.uid || !d.tema) return null;
    estilos();
    const todo = leer(CLAVE(d.uid)) || {};
    const previo = todo[d.tema];
    const aprobadas = d.actividades.filter((a) => a.pct >= d.umbral).map((a) => a.key);
    const nivel = d.temaCompleto ? 2 : d.temaAprobado ? 1 : 0;
    // Se guarda la unión: si un valor baja un momento (datos locales viejos), no se vuelve a festejar
    todo[d.tema] = { a: [...new Set([...(previo?.a || []), ...aprobadas])], t: Math.max(previo?.t || 0, nivel) };
    guardar(CLAVE(d.uid), todo);
    if (!previo) return null;

    const nivelAntes = previo.t || 0;
    if (nivel >= 1 && nivelAntes < 1) { ventanaTema(d, nivel === 2); return 'tema'; }
    if (nivel === 2 && nivelAntes < 2) { ventanaTema(d, true); return 'brillante'; }
    const nuevas = d.actividades.filter((a) => a.pct >= d.umbral && !previo.a?.includes(a.key));
    if (nuevas.length) { festejarActividades(d, nuevas); return 'actividad'; }
    return null;
  }

  window.celebrar = { revisar, confeti };
})();
