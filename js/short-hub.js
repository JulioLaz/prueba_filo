/**
 * js/short-hub.js — Tarjeta «Short filosófico» en la página del tema (tema.html).
 *
 * Se muestra solo en los temas con examen oral (EXAMEN_CONFIG), antes del examen. Lee el short del
 * alumno (shorts/{uid}_{tema}) y pone el estado: «Sin entregar · cierre antes del examen»,
 * «Entregado», «Para corregir», «Hecho» o «Hecho · llegó a la escuela / a las redes».
 * «Abrir» lleva a short.html. No cuenta en el avance del tema ni bloquea el examen.
 *
 * Versión: v2.0.0 (2026-12-20) — estados de la ficha mínima (entregado, para corregir, hecho y alcance)
 * v1.0.0 (2026-12-19)
 */
import { auth, onAuthStateChanged } from '/prueba_filo/firebase.js';
import { leerMiShort, escalo, ALCANCES } from './shorts-datos.js';

const TEMA = new URLSearchParams(location.search).get('tema') || '';
const card = document.getElementById('shortCard');
const estado = document.getElementById('statusShort');
const tieneExamen = typeof EXAMEN_CONFIG !== 'undefined' && !!EXAMEN_CONFIG[TEMA];

const SIN = 'Sin entregar · cierre antes del examen';
const TEXTOS = { entregado: 'Entregado', cambios: 'Para corregir', hecho: 'Hecho' };
const texto = (s) => (!s ? SIN : s.estado === 'hecho' && escalo(s) ? `Hecho · llegó a ${ALCANCES[s.alcance]}` : TEXTOS[s.estado] || SIN);

if (card && tieneExamen) {
  card.style.display = '';
  document.getElementById('goShort').addEventListener('click', () => {
    location.href = `short.html?tema=${encodeURIComponent(TEMA)}`;
  });
  estado.textContent = SIN;
  onAuthStateChanged(auth, async (user) => {
    if (!user) { estado.textContent = SIN; return; }
    try {
      const s = await leerMiShort(user.uid, TEMA);
      estado.textContent = texto(s);
      card.classList.toggle('short-aprobado', s?.estado === 'hecho');
    } catch (err) {
      console.warn('No se pudo leer el short', err);
    }
  });
}
