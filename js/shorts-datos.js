/**
 * js/shorts-datos.js — Datos de los shorts filosóficos (lo comparten la página del alumno
 * short.html, la tarjeta del tema js/short-hub.js, la vitrina js/vitrina.js y la revisión del
 * docente shorts_docente.html).
 *
 * Firestore (reglas en firestore.rules v1.4.0):
 *  - shorts/{uid}_{tema}: un short por alumno y tema. Campos: uid, tema, videoId, url, titulo,
 *    autor (nombre de pila), idea, valor, ejemplo, ia (qué hizo la IA y qué hizo el alumno),
 *    sinRostro (declaración: sin cara, voz ni nombre completo), canal (acepta el canal del curso),
 *    estado ('pendiente' | 'aprobado' | 'cambios'), motivo (lo escribe el docente), creado,
 *    actualizado, revisado.
 *  - reacciones_shorts/{shortId}__{uid}__{tipo}: tipo 'pensar' | 'aplicar'; solo en shorts
 *    aprobados ajenos; el alumno pone o saca la suya.
 *
 * El video queda en el YouTube del alumno como «No listado» y se mira dentro de la app
 * (youtube-nocookie). Funciones puras (idDeYoutube, validarFicha) para probarlas sin navegador.
 *
 * Versión: v1.0.0 (2026-12-19)
 */
export const LIMITES = {
  titulo: [3, 80], autor: [1, 30], idea: [80, 700], valor: [3, 60], ejemplo: [20, 400], ia: [20, 500]
};
export const REACCIONES = { pensar: 'Me hizo pensar', aplicar: 'Lo voy a aplicar' };
export const ESTADOS = { pendiente: 'En revisión', aprobado: 'Aprobado', cambios: 'Para corregir' };
export const VALORES = ['justicia', 'libertad', 'dignidad', 'verdad', 'respeto', 'solidaridad',
  'responsabilidad', 'honestidad', 'amistad', 'felicidad', 'igualdad', 'paz', 'tolerancia', 'bien común'];

/** Id de 11 caracteres de un enlace de YouTube (shorts, youtu.be, watch, embed, live) o null. */
export function idDeYoutube(enlace) {
  let u;
  try { u = new URL(String(enlace || '').trim()); } catch { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  const host = u.hostname.replace(/^(www|m|music)\./, '');
  let id = null;
  if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const m = u.pathname.match(/^\/(shorts|embed|live|v)\/([^/?#]+)/);
    id = m ? m[2] : (u.pathname === '/watch' ? u.searchParams.get('v') : null);
  }
  return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
}

export const urlEmbed = (id) => `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`;
export const urlMiniatura = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

const largo = (v) => String(v || '').trim().length;

/** Errores de la ficha (lista de textos para el alumno; vacía si está bien). */
export function validarFicha(f) {
  const errores = [];
  if (!idDeYoutube(f.url)) errores.push('Pegá el enlace de tu video de YouTube (por ejemplo, https://youtube.com/shorts/...).');
  const nombres = { titulo: 'El título', autor: 'El nombre con que firmás', idea: 'La idea del filósofo', valor: 'El valor universal',
    ejemplo: 'El ejemplo de la vida diaria', ia: 'Qué hizo la IA y qué hiciste vos' };
  for (const [campo, [min, max]] of Object.entries(LIMITES)) {
    const n = largo(f[campo]);
    if (n < min) errores.push(`${nombres[campo]}: escribí al menos ${min} caracteres (van ${n}).`);
    else if (n > max) errores.push(`${nombres[campo]}: como mucho ${max} caracteres (van ${n}).`);
  }
  if (f.sinRostro !== true) errores.push('Confirmá que tu video no muestra tu cara, no usa tu voz ni tu nombre completo.');
  return errores;
}

const escapar = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export { escapar };

// ---------- Firestore (solo en el navegador) ----------
async function fb() {
  const m = await import('/prueba_filo/firebase.js');
  const fs = await import('https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js');
  return { ...m, deleteDoc: fs.deleteDoc };
}

export const idShort = (uid, tema) => `${uid}_${tema}`;

/** El short del alumno en un tema (o null). */
export async function leerMiShort(uid, tema) {
  const { db, doc, getDoc } = await fb();
  const s = await getDoc(doc(db, 'shorts', idShort(uid, tema)));
  return s.exists() ? s.data() : null;
}

/** Guarda (o corrige) el short: siempre vuelve a «pendiente». */
export async function guardarShort(uid, tema, ficha, previo) {
  const { db, doc, setDoc, serverTimestamp } = await fb();
  const t = (v) => String(v || '').trim();
  const datos = {
    uid, tema, videoId: idDeYoutube(ficha.url), url: t(ficha.url).slice(0, 200),
    titulo: t(ficha.titulo), autor: t(ficha.autor), idea: t(ficha.idea), valor: t(ficha.valor).toLowerCase(),
    ejemplo: t(ficha.ejemplo), ia: t(ficha.ia), sinRostro: ficha.sinRostro === true, canal: ficha.canal === true,
    estado: 'pendiente', motivo: '',
    creado: previo?.creado || serverTimestamp(), actualizado: serverTimestamp()
  };
  await setDoc(doc(db, 'shorts', idShort(uid, tema)), datos);
  return datos;
}

/** Shorts aprobados de un tema y sus reacciones: [{...short, id, reacciones: {pensar, aplicar}, mias: Set}] */
export async function galeria(tema, uid) {
  const { db, collection, query, where, getDocs } = await fb();
  const [sh, re] = await Promise.all([
    getDocs(query(collection(db, 'shorts'), where('tema', '==', tema), where('estado', '==', 'aprobado'))),
    getDocs(query(collection(db, 'reacciones_shorts'), where('tema', '==', tema)))
  ]);
  const lista = sh.docs.map((d) => ({ ...d.data(), id: d.id, reacciones: { pensar: 0, aplicar: 0 }, mias: new Set() }));
  const porId = new Map(lista.map((s) => [s.id, s]));
  re.docs.forEach((d) => {
    const r = d.data();
    const s = porId.get(r.shortId);
    if (!s || !(r.tipo in s.reacciones)) return;
    s.reacciones[r.tipo]++;
    if (r.uid === uid) s.mias.add(r.tipo);
  });
  // Primero los más reaccionados; después los más nuevos
  const ms = (v) => (v && typeof v.toMillis === 'function') ? v.toMillis() : (Date.parse(v) || 0);
  return lista.sort((a, b) => (b.reacciones.pensar + b.reacciones.aplicar) - (a.reacciones.pensar + a.reacciones.aplicar)
    || ms(b.actualizado) - ms(a.actualizado));
}

/** Pone o saca una reacción del alumno en un short aprobado ajeno. */
export async function reaccionar(short, uid, tipo, poner) {
  const { db, doc, setDoc, serverTimestamp, deleteDoc } = await fb();
  const ref = doc(db, 'reacciones_shorts', `${short.id}__${uid}__${tipo}`);
  if (poner) await setDoc(ref, { uid, shortId: short.id, de: short.uid, tema: short.tema, tipo, ts: serverTimestamp() });
  else await deleteDoc(ref);
}

/** Cantidad de shorts aprobados del alumno (claquetas de la vitrina). */
export async function contarAprobados(uid) {
  const { db, collection, query, where, getDocs } = await fb();
  const s = await getDocs(query(collection(db, 'shorts'), where('uid', '==', uid), where('estado', '==', 'aprobado')));
  return s.docs.length;
}
