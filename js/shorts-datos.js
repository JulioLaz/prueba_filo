/**
 * js/shorts-datos.js — Datos del short filosófico (lo comparten la página del alumno short.html,
 * la tarjeta del tema js/short-hub.js, la vitrina js/vitrina.js y la página del docente
 * shorts_docente.html).
 *
 * El alumno hace el video con el celular y lo comparte en el grupo de WhatsApp del curso (nada de
 * YouTube ni redes). En la app completa una ficha mínima. El docente lo marca como hecho y anota
 * hasta dónde llegó: el curso, la escuela o las redes.
 *
 * Firestore (reglas en firestore.rules v1.5.0):
 *  - shorts/{uid}_{tema}: un short por alumno y tema. Campos: uid, tema, unidad (UNIDAD_I/II/III,
 *    del examen.json del tema), titulo, idea (la idea del tema, con sus palabras), foco (el campo
 *    de la unidad: la pregunta filosófica, qué dice sobre el ser humano o el valor moral),
 *    companeros (opcional: hasta 2 uids de compañeros del curso, elegidos de la lista que da la
 *    Cloud Function companerosCurso; cada integrante completa su propia ficha),
 *    compartido y consentimiento (true), estado ('entregado' | 'hecho' | 'cambios'),
 *    alcance ('curso' | 'escuela' | 'redes', lo cambia el docente), motivo (lo escribe el
 *    docente), creado, actualizado, revisado.
 *  - Los documentos de la versión anterior (con YouTube) se leen igual: «pendiente» cuenta como
 *    entregado, «aprobado» como hecho y «valor» como foco.
 *
 * Funciones puras (validarFicha, claquetas, normalizar) para probarlas sin navegador.
 *
 * Versión: v2.2.0 (2026-12-20) — compañeros elegidos de la lista del curso (companeros: uids)
 * v2.1.0 (2026-12-20) — se puede hacer en grupo de 2 o 3: campo opcional «grupo»
 * v2.0.0 (2026-12-20) — ficha mínima: video con el celular, WhatsApp del curso y alcance
 * v1.0.0 (2026-12-19) — enlace de YouTube, ficha de autoría, galería y reacciones
 */
export const LIMITES = { titulo: [3, 80], idea: [20, 400], foco: [3, 200] };
export const MAX_COMPANEROS = 2;   // grupos de 2 o 3
export const ESTADOS = { entregado: 'Entregado', hecho: 'Hecho', cambios: 'Para corregir' };
export const ALCANCES = { curso: 'el curso', escuela: 'la escuela', redes: 'las redes' };

/** Enfoque del short en cada unidad: qué tiene que transmitir y el campo de la ficha. */
export const UNIDADES = {
  UNIDAD_I: {
    nombre: 'Unidad I: ¿Qué es la filosofía? y filosofía antigua',
    enfoque: 'Tu video tiene que despertar el asombro: mostrar cómo empieza a pensar la filosofía, la pregunta que se hace este filósofo y las razones con que la responde, y dejar al que lo mira pensando.',
    campo: 'La pregunta filosófica que deja tu video',
    ayuda: 'Por ejemplo: ¿de qué está hecho todo lo que existe? o ¿sabemos de verdad lo que creemos saber?'
  },
  UNIDAD_II: {
    nombre: 'Unidad II: Antropología filosófica',
    enfoque: 'Tu video tiene que mostrar qué dice este filósofo sobre el ser humano: qué somos, qué nos hace humanos y cómo vivimos con el cuerpo, con los otros, con el trabajo, con la técnica o con la libertad.',
    campo: 'Qué dice sobre el ser humano',
    ayuda: 'Por ejemplo: somos libres y responsables de lo que hacemos con nuestra vida.'
  },
  UNIDAD_III: {
    nombre: 'Unidad III: Ética',
    enfoque: 'Tu video tiene que mostrar cómo responde este filósofo qué está bien y qué está mal, y qué valor moral defiende: cómo cambia una decisión concreta de la vida diaria.',
    campo: 'El valor moral que transmite',
    ayuda: 'Por ejemplo: la dignidad, la justicia, la felicidad, la libertad, la verdad.'
  }
};

/** Estado en el formato nuevo (los documentos viejos decían «pendiente» y «aprobado»). */
export const normalizarEstado = (e) => ({ pendiente: 'entregado', aprobado: 'hecho' }[e] || e || null);
/** El short con estado, foco y alcance en el formato nuevo. */
export const normalizar = (s) => (s ? { ...s, estado: normalizarEstado(s.estado), foco: s.foco || s.valor || '', alcance: s.alcance || 'curso' } : null);
export const escalo = (s) => s?.alcance === 'escuela' || s?.alcance === 'redes';

/** Claquetas de una lista de shorts: una por short hecho y otra si llegó a la escuela o a las redes. */
export function claquetas(lista) {
  const hechos = (lista || []).map(normalizar).filter((s) => s.estado === 'hecho');
  const escalados = hechos.filter(escalo).length;
  return { hechos: hechos.length, escalados, total: hechos.length + escalados };
}

const largo = (v) => String(v || '').trim().length;

/** Errores de la ficha (lista de textos para el alumno; vacía si está bien). */
export function validarFicha(f, unidad) {
  const errores = [];
  const nombres = { titulo: 'El título', idea: 'La idea del tema', foco: UNIDADES[unidad]?.campo || 'El campo de la unidad' };
  for (const [campo, [min, max]] of Object.entries(LIMITES)) {
    const n = largo(f[campo]);
    if (n < min) errores.push(`${nombres[campo]}: escribí al menos ${min} caracteres (van ${n}).`);
    else if (n > max) errores.push(`${nombres[campo]}: como mucho ${max} caracteres (van ${n}).`);
  }
  if (f.compartido !== true) errores.push('Primero compartí tu video en el grupo de WhatsApp del curso y marcá la casilla.');
  if (f.consentimiento !== true) errores.push('Confirmá que todas las personas que aparecen en el video aceptaron aparecer.');
  return errores;
}

const escapar = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export { escapar };

// ---------- Firestore (solo en el navegador) ----------
const fb = () => import('/prueba_filo/firebase.js');

export const idShort = (uid, tema) => `${uid}_${tema}`;

/** El short del alumno en un tema (o null), en el formato nuevo. */
export async function leerMiShort(uid, tema) {
  const { db, doc, getDoc } = await fb();
  const s = await getDoc(doc(db, 'shorts', idShort(uid, tema)));
  return s.exists() ? normalizar(s.data()) : null;
}

/** Guarda (o corrige) la ficha: queda «entregado» y conserva el alcance y la fecha de creación. */
export async function guardarShort(uid, tema, unidad, ficha, previo) {
  const { db, doc, setDoc, serverTimestamp } = await fb();
  const t = (v) => String(v || '').trim();
  const datos = {
    uid, tema, unidad, titulo: t(ficha.titulo), idea: t(ficha.idea), foco: t(ficha.foco),
    companeros: [...new Set((ficha.companeros || []).filter((c) => typeof c === 'string' && c && c !== uid))].slice(0, MAX_COMPANEROS),
    compartido: ficha.compartido === true, consentimiento: ficha.consentimiento === true,
    estado: 'entregado', alcance: previo?.alcance || 'curso', motivo: '',
    creado: previo?.creado || serverTimestamp(), actualizado: serverTimestamp()
  };
  await setDoc(doc(db, 'shorts', idShort(uid, tema)), datos);
  return datos;
}

/** Compañeros del curso para el selector: { curso, companeros: [{ uid, nombre }] } (Cloud Function). */
export async function companerosDelCurso() {
  const { app } = await fb();
  const { getFunctions, httpsCallable } = await import('https://www.gstatic.com/firebasejs/10.12.5/firebase-functions.js');
  const fn = httpsCallable(getFunctions(app, 'southamerica-east1'), 'companerosCurso', { timeout: 30000 });
  return (await fn({})).data || { curso: '', companeros: [] };
}

/** Claquetas del alumno para la vitrina: { hechos, escalados, total }. */
export async function contarClaquetas(uid) {
  const { db, collection, query, where, getDocs } = await fb();
  const s = await getDocs(query(collection(db, 'shorts'), where('uid', '==', uid)));
  return claquetas(s.docs.map((d) => d.data()));
}
