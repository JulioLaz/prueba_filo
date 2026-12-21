/*
  js/vocacional.js — lógica compartida de la Orientación Vocacional Filosófica.

  La usan la presentación (themes/orientacion_vocacional/content.html: explorador de opciones)
  y el chat (dialogo/chat_vocacional.html: autotest, situación, ficha «Mi plan»).
  - AREAS (modelo RIASEC) y SITUACION (preguntas rápidas del autotest, con valores fijos que
    también valida la Cloud Function).
  - cargarBanco(): lee opciones.json (rutas con sus opciones, becas y consejos).
  - evaluarOpcion() / sugerencias(): cruzan cada opción del banco con el perfil y la situación
    (afinidad con las áreas más altas, si se puede cursar trabajando, zona, tiempo, costo) y
    devuelven razones y avisos en lenguaje simple.
  - buscarOpcion(): encuentra en el banco la opción de una ficha (por id o, en fichas viejas, por
    el nombre de la institución).
  - proximaInscripcion() y archivoIcs(): próxima fecha probable de inscripción y recordatorios
    para el calendario del celular (.ics).
  - leerEstadoLocal(): avance del chat guardado en este dispositivo (clave vocacional.v2.<uid>).

  Versión: v1.0.0 (2026-12-21)
*/

export const AREAS = {
  R: { nombre: 'Hacer', desc: 'Te gusta construir, arreglar y trabajar con las manos, con herramientas o al aire libre.', ejemplos: 'electricidad, refrigeración, soldadura, mecatrónica, mantenimiento industrial, ingenierías, agronomía' },
  I: { nombre: 'Investigar', desc: 'Te gusta entender por qué pasan las cosas, analizar y resolver problemas difíciles.', ejemplos: 'análisis clínicos, laboratorio, programación, medicina, ciencias' },
  A: { nombre: 'Crear', desc: 'Te gusta expresarte, diseñar e inventar cosas nuevas.', ejemplos: 'diseño multimedia, peluquería y estética, cerámica y joyería, comunicación, arquitectura, artes, letras' },
  S: { nombre: 'Ayudar', desc: 'Te gusta acompañar, cuidar y enseñar a otras personas.', ejemplos: 'enfermería, profesorados, psicología, acompañamiento terapéutico, educación física, seguridad' },
  E: { nombre: 'Emprender', desc: 'Te gusta organizar grupos, convencer, liderar y vender.', ejemplos: 'negocio propio, administración, logística, abogacía, gastronomía' },
  C: { nombre: 'Organizar', desc: 'Te gusta el orden, los números y seguir un método preciso.', ejemplos: 'contaduría, administración, programación, estadísticas de salud, farmacia, logística' },
};

export const RUTAS = { rapida: 'Ruta rápida', media: 'Ruta media', larga: 'Ruta larga' };

// Preguntas rápidas de situación (opcionales; quedan solo en el dispositivo)
export const SITUACION = {
  trabajo: { pregunta: '¿Vas a necesitar trabajar mientras estudiás?', opciones: [['si', 'Sí, voy a necesitar trabajar'], ['medio', 'Tal vez medio día'], ['no', 'No, puedo dedicarme a estudiar']] },
  zona: { pregunta: '¿Dónde vivís?', opciones: [['capital', 'En la capital o el Gran San Miguel'], ['interior', 'En el interior de Tucumán']] },
  inicio: { pregunta: '¿Cuándo te gustaría empezar?', opciones: [['ya', 'Apenas termine la secundaria'], ['despues', 'Primero trabajo y empiezo en unos meses'], ['nose', 'Todavía no sé']] },
  tiempo: { pregunta: '¿Cuánto tiempo te imaginás estudiando?', opciones: [['corto', 'Menos de un año'], ['medio', '2 o 3 años'], ['largo', '4 años o más'], ['nose', 'No sé']] },
};

export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export async function cargarBanco(url) {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/** Todas las opciones del banco, cada una con su ruta. */
export function todasLasOpciones(banco) {
  return (banco?.rutas || []).flatMap((r) => (r.opciones || []).map((o) => ({ ...o, ruta: r.id, rutaNombre: r.nombre })));
}

/** Áreas ordenadas de mayor a menor (ya con el desempate del perfil, si lo hay). */
export function areasOrdenadas(perfil, orden = null) {
  if (Array.isArray(orden) && orden.length) return orden.filter((t) => AREAS[t]);
  return Object.entries(perfil || {}).sort((a, b) => b[1] - a[1]).map(([t]) => t);
}

/**
 * Cruce de una opción con el perfil (% por área) y la situación.
 * Devuelve { puntaje, encaja, razones[], avisos[] }.
 */
export function evaluarOpcion(o, perfil = null, situacion = {}, orden = null) {
  const razones = [];
  const avisos = [];
  let puntaje = 0;
  let encaja = false;
  const areas = Array.isArray(o.areas) ? o.areas : [];
  if (perfil) {
    const top2 = areasOrdenadas(perfil, orden).slice(0, 2);
    const afinidad = Math.max(0, ...areas.map((a) => perfil[a] || 0));
    puntaje += afinidad;
    top2.forEach((a) => {
      if (areas.includes(a) && (perfil[a] || 0) >= 50) {
        puntaje += 12;
        encaja = true;
        razones.push(`Tiene que ver con ${AREAS[a].nombre.toLowerCase()} (${perfil[a]}%)`);
      }
    });
  }
  const s = situacion || {};
  if (s.trabajo === 'si' || s.trabajo === 'medio') {
    if (o.trabajando === 'si') { puntaje += 10; razones.push('Se puede cursar trabajando'); }
    else if (o.trabajando === 'no') { puntaje -= s.trabajo === 'si' ? 35 : 15; avisos.push('Es de tiempo completo: no se puede trabajar al mismo tiempo'); }
    else avisos.push('Para trabajar, buscá un turno que te lo permita');
  }
  if (s.zona === 'interior') {
    if (o.zona === 'interior' || o.zona === 'toda') { puntaje += 8; razones.push('Hay sedes en el interior'); }
    else if (o.zona === 'capital') { puntaje -= 5; avisos.push('Se cursa en la capital'); }
  } else if (s.zona === 'capital' && o.zona === 'interior') {
    puntaje -= 5;
    avisos.push('Se cursa en el interior');
  }
  if (o.zona === 'otra_provincia') { puntaje -= 10; avisos.push('Hay que mudarse a otra provincia'); }
  const rutaPrefe = { corto: 'rapida', medio: 'media', largo: 'larga' }[s.tiempo];
  if (rutaPrefe) {
    if (o.ruta === rutaPrefe) { puntaje += 12; razones.push('Dura lo que te imaginás'); }
    else if ((rutaPrefe === 'rapida' && o.ruta === 'larga') || (rutaPrefe === 'larga' && o.ruta === 'rapida')) puntaje -= 10;
  }
  if (o.gratis === 'no') { puntaje -= 8; avisos.push('Tiene costo: preguntá por becas'); }
  return { puntaje, encaja, razones, avisos };
}

/** Las n opciones que mejor encajan, sin repetir y con no más de 2 de la misma ruta. */
export function sugerencias(banco, perfil, situacion = {}, n = 3, orden = null) {
  const evaluadas = todasLasOpciones(banco)
    .map((o) => ({ o, ...evaluarOpcion(o, perfil, situacion, orden) }))
    .sort((a, b) => b.puntaje - a.puntaje);
  const elegidas = [];
  const porRuta = {};
  for (const e of evaluadas) {
    if (elegidas.length >= n) break;
    if ((porRuta[e.o.ruta] || 0) >= 2) continue;
    porRuta[e.o.ruta] = (porRuta[e.o.ruta] || 0) + 1;
    elegidas.push(e);
  }
  return elegidas;
}

const normalizar = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ');
const palabras = (s) => [...new Set(normalizar(s).split(/\s+/).filter((p) => p.length > 3))];

/** Opción del banco que corresponde a una opción de la ficha (por id; si no, por nombre). */
export function buscarOpcion(banco, op) {
  const todas = todasLasOpciones(banco);
  if (op?.id) {
    const o = todas.find((x) => x.id === op.id);
    if (o) return o;
  }
  const buscadas = palabras(`${op?.institucion || ''}`);
  if (!buscadas.length) return null;
  let mejor = null;
  let mejorProp = 0;
  todas.forEach((o) => {
    const texto = normalizar(`${o.nombre} ${o.que}`);
    const prop = buscadas.filter((p) => texto.includes(p)).length / buscadas.length;
    if (prop > mejorProp) { mejor = o; mejorProp = prop; }
  });
  return mejorProp >= 0.6 ? mejor : null;
}

/** Próximo mes probable de inscripción ({anio, mes 1-12, enCurso}) o null. */
export function proximaInscripcion(meses, hoy = new Date()) {
  const lista = (Array.isArray(meses) ? meses : []).filter((m) => Number.isInteger(m) && m >= 1 && m <= 12);
  if (!lista.length) return null;
  const mesHoy = hoy.getMonth() + 1;
  const anioHoy = hoy.getFullYear();
  const candidatos = lista.map((m) => ({ anio: m >= mesHoy ? anioHoy : anioHoy + 1, mes: m }))
    .sort((a, b) => a.anio - b.anio || a.mes - b.mes);
  const p = candidatos[0];
  return { ...p, enCurso: p.anio === anioHoy && p.mes === mesHoy };
}

export const textoInscripcion = (p) => (p ? (p.enCurso ? `este mes (${MESES[p.mes - 1]})` : `${MESES[p.mes - 1]} de ${p.anio}`) : '');

// ---------- Recordatorios para el calendario (.ics) ----------
const icsTexto = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const dosDig = (n) => String(n).padStart(2, '0');
const fechaIcs = (d) => `${d.getFullYear()}${dosDig(d.getMonth() + 1)}${dosDig(d.getDate())}`;
function plegar(linea) {
  // Líneas de hasta 60 caracteres (el estándar pide 75 octetos)
  const partes = [];
  for (let i = 0; i < linea.length; i += 60) partes.push((i ? ' ' : '') + linea.slice(i, i + 60));
  return partes.join('\r\n');
}

/**
 * Arma un .ics con un evento de todo el día por recordatorio ({id, titulo, descripcion, fecha: Date})
 * y un aviso a las 9 de la mañana.
 */
export function archivoIcs(recordatorios, ahora = new Date()) {
  const sello = ahora.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const lineas = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Filosofia App//Orientacion vocacional//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  recordatorios.forEach((r) => {
    const fin = new Date(r.fecha.getFullYear(), r.fecha.getMonth(), r.fecha.getDate() + 1);
    lineas.push('BEGIN:VEVENT', `UID:${r.id}-${fechaIcs(r.fecha)}@filosofia-app`, `DTSTAMP:${sello}`,
      `DTSTART;VALUE=DATE:${fechaIcs(r.fecha)}`, `DTEND;VALUE=DATE:${fechaIcs(fin)}`,
      plegar(`SUMMARY:${icsTexto(r.titulo)}`), plegar(`DESCRIPTION:${icsTexto(r.descripcion)}`),
      'BEGIN:VALARM', 'ACTION:DISPLAY', plegar(`DESCRIPTION:${icsTexto(r.titulo)}`), 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT');
  });
  lineas.push('END:VCALENDAR');
  return lineas.join('\r\n') + '\r\n';
}

/** Fecha del recordatorio: el día 1 del mes (o mañana, si la inscripción es este mes). */
export function fechaRecordatorio(p, hoy = new Date()) {
  if (!p) return null;
  if (p.enCurso) return new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1);
  return new Date(p.anio, p.mes - 1, 1);
}

export function descargarArchivo(nombre, texto, tipo = 'text/calendar;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([texto], { type: tipo }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Avance del chat guardado en este dispositivo (o null). */
export function leerEstadoLocal(uid) {
  try {
    const e = JSON.parse(localStorage.getItem(`vocacional.v2.${uid || 'anon'}`));
    return e && typeof e === 'object' ? e : null;
  } catch { return null; }
}
