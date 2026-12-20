/**
 * js/progreso-sync.js
 * Progreso de TODO el curso para los paneles del docente (tarjetas del inicio, tarjeta
 * «Progreso de alumnos» de index.html y progress.html) sin releer la colección entera
 * en cada carga.
 *
 * - Guarda en el navegador (IndexedDB, base «filo-docente») una copia liviana de los
 *   documentos de progreso_temas y la fecha (updatedAt) más nueva que vio.
 * - En las cargas siguientes pide solo lo que cambió desde esa fecha
 *   (where updatedAt >= cursor − SOLAPE_MS) y lo mezcla por id de documento.
 * - Lee todo de nuevo si no hay copia, si es de otro docente, si la última lectura
 *   completa tiene más de MAX_EDAD_COMPLETA_MS o si se pide { completo: true }
 *   (respaldo CSV y «Fin del ciclo», para no respaldar datos viejos).
 * - Si IndexedDB no anda (modo privado, bloqueado), funciona igual: lee todo cada vez.
 * - Dos llamadas a la vez al mismo sincronizador comparten la misma lectura. Cada módulo
 *   crea el suyo; todos comparten la copia de IndexedDB (el segundo solo pide lo nuevo).
 *
 * Las funciones del SDK se reciben por parámetro (cada página usa las suyas y las
 * pruebas pueden simularlas).
 *
 * Límite conocido: un documento borrado a mano en la consola sigue en la copia hasta
 * la próxima lectura completa (como mucho 24 h). Los alumnos borrados desde la app
 * se filtran con la lista de users, que cada panel sigue leyendo completa.
 *
 * Versión: v1.1.0 (2026-12-20) — el cursor ignora fechas del futuro (más de FUTURO_MAX_MS): un
 *   documento con updatedAt falso ya no deja al panel sin ver lo nuevo (auditoría, fase 4)
 * v1.0.0 (2026-12-20)
 */

export const BASE_IDB = 'filo-docente';
const ALMACEN = 'progreso';
const CLAVE = 'curso';
const VERSION_FORMATO = 1;
export const MAX_EDAD_COMPLETA_MS = 24 * 60 * 60 * 1000;
export const SOLAPE_MS = 60 * 1000;
// Si IndexedDB no contesta en este tiempo, se sigue sin copia (el panel nunca queda colgado)
export const ESPERA_IDB_MS = 3000;
// Fechas más adelantadas que esto (reloj del docente) no mueven el cursor
export const FUTURO_MAX_MS = 10 * 60 * 1000;
// Campos grandes que ningún panel usa
const CAMPOS_PESADOS = ['metadata', 'planVocacional', 'foundConcepts', 'intentosRecientes'];

const esFecha = (v) => v && typeof v === 'object' && typeof v.toMillis === 'function';
const msDe = (v) => (esFecha(v) ? v.toMillis() : (v instanceof Date ? v.getTime() : (Date.parse(v) || Number(v) || 0)));

// Copia liviana de un documento: sin campos pesados y con las fechas pasadas a milisegundos
export function docLiviano(datos) {
  const d = {};
  Object.entries(datos || {}).forEach(([k, v]) => {
    if (CAMPOS_PESADOS.includes(k)) return;
    d[k] = esFecha(v) ? v.toMillis() : (v instanceof Date ? v.getTime() : v);
  });
  return d;
}

// ---------- IndexedDB (con respaldo en memoria) ----------
const conTope = (promesa, ms) => Promise.race([promesa,
  new Promise((_, mal) => setTimeout(() => mal(new Error('IndexedDB no contesta')), ms))]);

function abrirBase() {
  return new Promise((ok, mal) => {
    try {
      if (typeof indexedDB === 'undefined') { mal(new Error('sin IndexedDB')); return; }
      const pedido = indexedDB.open(BASE_IDB, 1);
      pedido.onupgradeneeded = () => pedido.result.createObjectStore(ALMACEN);
      pedido.onsuccess = () => ok(pedido.result);
      pedido.onerror = () => mal(pedido.error || new Error('IndexedDB no abre'));
      pedido.onblocked = () => mal(new Error('IndexedDB bloqueada'));
    } catch (e) { mal(e); }
  });
}

function almacenIDB() {
  let base = null;
  const usar = async (modo, fn) => {
    base ||= await abrirBase();
    return new Promise((ok, mal) => {
      const tx = base.transaction(ALMACEN, modo);
      const pedido = fn(tx.objectStore(ALMACEN));
      tx.oncomplete = () => ok(pedido?.result);
      tx.onerror = () => mal(tx.error);
      tx.onabort = () => mal(tx.error || new Error('transacción cancelada'));
    });
  };
  return {
    leer: () => usar('readonly', (s) => s.get(CLAVE)),
    escribir: (valor) => usar('readwrite', (s) => s.put(valor, CLAVE)),
    borrar: () => usar('readwrite', (s) => s.delete(CLAVE))
  };
}

function almacenMemoria() {
  let valor;
  return { leer: async () => valor, escribir: async (v) => { valor = v; }, borrar: async () => { valor = undefined; } };
}

export function crearSincronizadorProgreso({ db, collection, query, where, getDocs, uidDocente, almacen, ahora }) {
  const reloj = ahora || (() => Date.now());
  let guardado = almacen || null;
  let enCurso = null;
  let memoria = null;   // última copia en esta página (evita releer IndexedDB)

  async function leerCopia() {
    if (memoria) return memoria;
    try {
      guardado ||= almacenIDB();
      const c = await conTope(guardado.leer(), ESPERA_IDB_MS);
      return c && c.formato === VERSION_FORMATO ? c : null;
    } catch {
      guardado = almacenMemoria();   // IndexedDB no anda: seguimos sin copia
      return null;
    }
  }

  async function escribirCopia(copia) {
    memoria = copia;
    try { await conTope((guardado ||= almacenIDB()).escribir(copia), ESPERA_IDB_MS); } catch { guardado = almacenMemoria(); }
  }

  // El cursor avanza con la fecha del documento, salvo que sea del futuro (dato falso o reloj roto)
  const avanzar = (cursor, fecha) => {
    const ms = msDe(fecha);
    return ms > reloj() + FUTURO_MAX_MS ? cursor : Math.max(cursor, ms);
  };

  async function lectura({ completo = false } = {}) {
    const t0 = reloj();
    const copia = await leerCopia();
    const vieja = !copia || copia.uid !== uidDocente || !copia.cursor || (reloj() - (copia.completoEn || 0)) > MAX_EDAD_COMPLETA_MS;

    if (completo || vieja) {
      const snap = await getDocs(query(collection(db, 'progreso_temas')));
      const docs = {};
      let cursor = 0;
      snap.docs.forEach((s) => {
        const d = docLiviano(s.data());
        docs[s.id] = d;
        cursor = avanzar(cursor, d.updatedAt);
      });
      await escribirCopia({ formato: VERSION_FORMATO, uid: uidDocente, cursor, completoEn: reloj(), docs });
      return { docs: Object.values(docs), modo: 'completa', lecturas: Math.max(1, snap.docs.length), nuevos: snap.docs.length, ms: reloj() - t0 };
    }

    const desde = new Date(Math.max(0, copia.cursor - SOLAPE_MS));
    const snap = await getDocs(query(collection(db, 'progreso_temas'), where('updatedAt', '>=', desde)));
    const docs = { ...copia.docs };
    let cursor = copia.cursor;
    snap.docs.forEach((s) => {
      const d = docLiviano(s.data());
      docs[s.id] = d;
      cursor = avanzar(cursor, d.updatedAt);
    });
    await escribirCopia({ ...copia, cursor, docs });
    return { docs: Object.values(docs), modo: 'incremental', lecturas: Math.max(1, snap.docs.length), nuevos: snap.docs.length, ms: reloj() - t0 };
  }

  return {
    // { docs, modo: 'completa'|'incremental', lecturas, nuevos, ms }
    cargar(opciones = {}) {
      // Si ya hay una lectura en curso, se comparte (salvo que se pida una completa y la actual no lo sea)
      if (enCurso && !(opciones.completo && !enCurso.completo)) return enCurso.promesa;
      const promesa = lectura(opciones).finally(() => { if (enCurso?.promesa === promesa) enCurso = null; });
      enCurso = { promesa, completo: !!opciones.completo };
      return promesa;
    },
    // Saca de la copia los documentos de alumnos borrados desde la app
    async olvidarAlumnos(uids) {
      const fuera = new Set(uids);
      const copia = await leerCopia();
      if (!copia) return;
      const docs = {};
      Object.entries(copia.docs).forEach(([id, d]) => { if (!fuera.has(d.uid)) docs[id] = d; });
      await escribirCopia({ ...copia, docs });
    },
    async borrarCopia() {
      memoria = null;
      try { await conTope((guardado ||= almacenIDB()).borrar(), ESPERA_IDB_MS); } catch { /* nada que borrar */ }
    }
  };
}
