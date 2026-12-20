/**
 * js/short-hub.js — Tarjeta «Short filosófico» en la página del tema (tema.html).
 *
 * Se muestra solo en los temas con examen oral (EXAMEN_CONFIG), antes del examen. Lee el short del
 * alumno (shorts/{uid}_{tema}) y pone el estado: «Sin entregar · cierre antes del examen»,
 * «En revisión», «Aprobado · en la galería» o «Para corregir». «Abrir» lleva a short.html.
 * No cuenta en el avance del tema ni bloquea el examen.
 *
 * Versión: v1.0.0 (2026-12-19)
 */
import { auth, onAuthStateChanged } from '/prueba_filo/firebase.js';
import { leerMiShort } from './shorts-datos.js';

const TEMA = new URLSearchParams(location.search).get('tema') || '';
const card = document.getElementById('shortCard');
const estado = document.getElementById('statusShort');
const tieneExamen = typeof EXAMEN_CONFIG !== 'undefined' && !!EXAMEN_CONFIG[TEMA];

const TEXTOS = {
  null: 'Sin entregar · cierre antes del examen',
  pendiente: 'En revisión',
  aprobado: 'Aprobado · en la galería',
  cambios: 'Para corregir'
};

if (card && tieneExamen) {
  card.style.display = '';
  document.getElementById('goShort').addEventListener('click', () => {
    location.href = `short.html?tema=${encodeURIComponent(TEMA)}`;
  });
  estado.textContent = TEXTOS.null;
  onAuthStateChanged(auth, async (user) => {
    if (!user) { estado.textContent = TEXTOS.null; return; }
    try {
      const s = await leerMiShort(user.uid, TEMA);
      estado.textContent = TEXTOS[s?.estado ?? null] || TEXTOS.null;
      card.classList.toggle('short-aprobado', s?.estado === 'aprobado');
    } catch (err) {
      console.warn('No se pudo leer el short', err);
    }
  });
}
