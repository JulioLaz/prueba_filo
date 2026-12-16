/**
 * functions/asistencia.js — DNI de los alumnos, lista del curso (padrón) y toma de asistencia.
 *
 * Lo usa functions/index.js, que publica cada función con onCall:
 *  - dniConsultar  (sin sesión, antes de crear la cuenta): ¿el DNI está libre, ya tiene cuenta
 *                  (devuelve el email enmascarado) o no está en la lista cerrada del curso?
 *  - dniVincular   (alumno con sesión): ata el DNI a su cuenta, una sola vez; lo anota en la lista
 *                  del curso y le pone el curso. Si la cuenta es nueva y falla, la borra.
 *  - dniRecuperar  (sin sesión): manda el email de Firebase para crear una nueva contraseña a la
 *                  cuenta de ese DNI y devuelve el email enmascarado.
 *  - asistenciaAlumno  (alumno): «estado» (hora del servidor) y «marcar» (número de 4 cifras).
 *  - asistenciaDocente (solo el docente): abrir o reabrir (número nuevo, 30 s), cerrar (los que no
 *                  marcaron quedan ausentes), marcar a mano, lista del curso, configuración
 *                  (curso y calendario) y fin del ciclo.
 *
 * Colecciones (ver firestore.rules):
 *  dni/{dni}                       {uid}                          solo la función
 *  padron/{dni}                    {dni, nombre, uid, origen}     lee el docente
 *  curso_config/general            {curso, listaCerrada, calendario}   leen todos los que ingresaron
 *  asistencia_estado/actual        {abierta, fecha, ronda, vence} leen todos (sin el número)
 *  asistencia_secreto/{fecha}      {numero, ronda, vence}         lee solo el docente
 *  asistencia_dias/{fecha}         {cerrada, rondas, presentes, ausentes}  leen todos
 *  asistencias/{fecha}_{dni}       {fecha, dni, uid, nombre, estado, hora, ronda, origen}
 *                                  el alumno lee las suyas (uid) y el docente todas
 *  asistencia_intentos/{fecha}_{ronda}_{uid}, asistencia_limites/{clave}   solo la función
 *
 * La fecha es la de Argentina; la hora la pone el servidor. Estados: presente y ausente.
 *
 * Versión: v1.0.0 (2026-12-16)
 */
const crypto = require("crypto");
const {FieldValue} = require("firebase-admin/firestore");
const {borrarAlumno} = require("./alumnos");

const ZONA_HORARIA = "America/Argentina/Buenos_Aires";
const CURSO_INICIAL = "6to A";            // el docente lo cambia desde la página de asistencia
const PLAZO_MS = 30000;                   // el alumno tiene 30 s para mandar el número
const TOLERANCIA_MS = 5000;               // demora de la red
const MAX_INTENTOS = 3;                   // por alumno y por ronda
const MAX_LISTA = 200;
const MAX_SIN_CLASE = 80;
const HORA_MS = 60 * 60 * 1000;
const MINUTOS_CUENTA_NUEVA = 15;          // si el vínculo falla, solo se borran cuentas recién creadas
const DNI_VALIDO = /^\d{7,8}$/;
const FECHA_VALIDA = /^\d{4}-\d{2}-\d{2}$/;
// Clave web de Firebase: es pública (la misma de firebase.js), no es un secreto.
// Se usa para pedirle a Firebase el email de «nueva contraseña».
const WEB_API_KEY = "AIzaSyA8GSBbszBeBIVG3C56xfC5yao_1m2UPcQ";
const SITIO = "https://juliolaz.github.io/";

const COLECCIONES_CICLO = ["asistencias", "asistencia_dias", "asistencia_secreto", "asistencia_intentos",
  "asistencia_estado", "asistencia_limites", "padron", "dni"];

// ─────────────────────────── utilidades (también las usan las pruebas)

const fechaArgentina = (ms = Date.now()) =>
  new Intl.DateTimeFormat("en-CA", {timeZone: ZONA_HORARIA, year: "numeric", month: "2-digit", day: "2-digit"}).format(new Date(ms));

/** «30.123.456», «30 123 456» o «30123456» → «30123456»; si no tiene 7 u 8 números, null. */
function normalizarDni(v) {
  const s = String(v ?? "").replace(/[.\s-]/g, "");
  return DNI_VALIDO.test(s) ? s : null;
}

/** «juan.perez@gmail.com» → «ju•••@gm•••.com» */
function enmascararEmail(email) {
  const [local = "", dominio = ""] = String(email || "").split("@");
  const punto = dominio.lastIndexOf(".");
  const nombre = punto > 0 ? dominio.slice(0, punto) : dominio;
  const final = punto > 0 ? dominio.slice(punto) : "";
  return `${local.slice(0, 2)}•••@${nombre.slice(0, 2)}•••${final}`;
}

const limpiarNombre = (v) => String(v ?? "").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 80);

/**
 * Lista pegada desde una planilla: una línea por alumno con el DNI y «Apellido y Nombre»,
 * separados por tabulación, punto y coma o coma (en cualquier orden). Ignora el encabezado.
 * @returns {{alumnos: {dni, nombre}[], errores: {linea, texto}[]}}
 */
function parsearLista(texto) {
  const alumnos = [];
  const errores = [];
  const vistos = new Set();
  String(texto || "").split(/\r?\n/).forEach((linea, i) => {
    const t = linea.trim();
    if (!t) return;
    const m = t.match(/(?:^|[^\d.])(\d{1,2}\.?\d{3}\.?\d{3})(?![\d.]*\d)/);
    const dni = m ? normalizarDni(m[1]) : null;
    if (!dni) {
      if (!/dni/i.test(t)) errores.push({linea: i + 1, texto: t.slice(0, 60)});
      return;
    }
    const nombre = limpiarNombre(t.replace(m[1], " ").replace(/[\t;]+/g, " ").replace(/^[\s,]+|[\s,]+$/g, "")
      .replace(/^\d{1,3}[.)-]?\s+/, "").replace(/\s+,/g, ","));   // sin el número de orden de la planilla
    if (!nombre || vistos.has(dni)) {
      errores.push({linea: i + 1, texto: t.slice(0, 60)});
      return;
    }
    vistos.add(dni);
    alumnos.push({dni, nombre});
  });
  return {alumnos, errores};
}

/** Valida el calendario que manda el panel. Devuelve el calendario limpio o lanza un Error. */
function validarCalendario(c) {
  const trimestres = Array.isArray(c?.trimestres) ? c.trimestres : [];
  const sinClase = Array.isArray(c?.sinClase) ? c.sinClase : [];
  if (trimestres.length > 4) throw new Error("Hasta 4 trimestres.");
  if (sinClase.length > MAX_SIN_CLASE) throw new Error("Demasiadas fechas sin clase.");
  const limpios = trimestres.map((t, i) => {
    const nombre = limpiarNombre(t?.nombre).slice(0, 30) || `Trimestre ${i + 1}`;
    if (!FECHA_VALIDA.test(t?.desde || "") || !FECHA_VALIDA.test(t?.hasta || "") || t.desde > t.hasta) {
      throw new Error(`Revisá las fechas de «${nombre}».`);
    }
    return {nombre, desde: t.desde, hasta: t.hasta};
  });
  if (sinClase.some((f) => !FECHA_VALIDA.test(f || ""))) throw new Error("Hay una fecha sin clase inválida.");
  return {trimestres: limpios, sinClase: [...new Set(sinClase)].sort()};
}

const hash = (texto) => crypto.createHash("sha256").update(String(texto)).digest("hex").slice(0, 20);

// ─────────────────────────── funciones

function crearAsistencia({db, getAuth, HttpsError, logger, esAdmin, fetchFn = (...a) => fetch(...a)}) {
  const servidor = () => FieldValue.serverTimestamp();

  async function leerConfig(t) {
    const ref = db.doc("curso_config/general");
    const s = t ? await t.get(ref) : await ref.get();
    const d = s.exists ? s.data() : {};
    return {
      curso: d.curso || CURSO_INICIAL,
      listaCerrada: !!d.listaCerrada,
      calendario: d.calendario || {trimestres: [], sinClase: []},
    };
  }

  // Límite de pedidos: hasta max en la ventana (por IP o por DNI). Devuelve false si se pasó.
  async function limitar(clave, max, ventanaMs) {
    const ref = db.collection("asistencia_limites").doc(clave);
    return db.runTransaction(async (t) => {
      const s = await t.get(ref);
      const ahora = Date.now();
      const marcas = (s.exists ? s.data().marcas || [] : []).filter((m) => ahora - m < ventanaMs);
      if (marcas.length >= max) return false;
      t.set(ref, {marcas: [...marcas, ahora]});
      return true;
    });
  }

  const ipDe = (request) => request.rawRequest?.ip || "sin-ip";

  async function emailDeUid(uid) {
    try {
      return (await getAuth().getUser(uid)).email || null;
    } catch (e) {
      if (e.code === "auth/user-not-found") return undefined;   // la cuenta ya no existe
      throw e;
    }
  }

  // Vínculo vigente de un DNI: {uid, email} o null. Si la cuenta se borró, libera el DNI.
  async function vinculoDe(dni) {
    const s = await db.doc(`dni/${dni}`).get();
    if (!s.exists) return null;
    const email = await emailDeUid(s.data().uid);
    if (email === undefined) {
      await s.ref.delete();
      await db.doc(`padron/${dni}`).set({uid: null}, {merge: true}).catch(() => {});
      return null;
    }
    return {uid: s.data().uid, email};
  }

  // Si el vínculo de una cuenta recién creada falla, se borra (cuenta y perfil) para no dejar
  // alumnos sin DNI. Nunca toca cuentas viejas ni cuentas que ya tienen DNI.
  async function deshacerCuentaNueva(uid) {
    try {
      const u = await getAuth().getUser(uid);
      const creada = Date.parse(u.metadata.creationTime);
      if (!(Date.now() - creada < MINUTOS_CUENTA_NUEVA * 60000)) return;
      const perfil = await db.doc(`users/${uid}`).get();
      if (perfil.exists && (perfil.data().dni || perfil.data().role !== "student")) return;
      if (perfil.exists) await borrarAlumno(db, getAuth(), uid);
      else await getAuth().deleteUser(uid);
      logger.info(`🧹 Cuenta nueva sin DNI borrada (${uid})`);
    } catch (e) {
      logger.warn(`No se pudo deshacer la cuenta nueva ${uid}: ${e.message}`);
    }
  }

  async function enviarNuevaContrasena(email) {
    const host = process.env.FIREBASE_AUTH_EMULATOR_HOST ?
      `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com` : "https://identitytoolkit.googleapis.com";
    const r = await fetchFn(`${host}/v1/accounts:sendOobCode?key=${WEB_API_KEY}`, {
      method: "POST",
      headers: {"Content-Type": "application/json", "Referer": SITIO, "X-Firebase-Locale": "es"},
      body: JSON.stringify({requestType: "PASSWORD_RESET", email}),
    });
    if (!r.ok) {
      logger.error(`sendOobCode respondió ${r.status}: ${(await r.text()).slice(0, 300)}`);
      throw new HttpsError("internal", "No se pudo enviar el email. Volvé a probar en un rato.");
    }
  }

  const dniDe = (data) => {
    const dni = normalizarDni(data?.dni);
    if (!dni) throw new HttpsError("invalid-argument", "El DNI tiene que tener 7 u 8 números, sin puntos.");
    return dni;
  };

  // ── dniConsultar: antes de crear la cuenta
  async function dniConsultar(request) {
    const dni = dniDe(request.data);
    if (!await limitar(`consulta_${hash(ipDe(request))}`, 40, HORA_MS)) {
      throw new HttpsError("resource-exhausted", "Demasiadas consultas. Esperá un rato y volvé a probar.");
    }
    const vinculo = await vinculoDe(dni);
    if (vinculo) return {estado: "usado", email: vinculo.email ? enmascararEmail(vinculo.email) : null};
    const config = await leerConfig();
    if (config.listaCerrada && !(await db.doc(`padron/${dni}`).get()).exists) return {estado: "fuera_de_lista"};
    return {estado: "libre", curso: config.curso};
  }

  // ── dniVincular: ata el DNI a la cuenta del alumno (una sola vez)
  async function dniVincular(request) {
    if (!request.auth) throw new HttpsError("unauthenticated", "Tenés que iniciar sesión.");
    const uid = request.auth.uid;
    const dni = dniDe(request.data);
    const nuevo = request.data?.nuevo === true;
    try {
      if (esAdmin(request.auth)) throw new HttpsError("failed-precondition", "El docente no carga DNI.");
      const vinculo = await vinculoDe(dni);   // también libera el DNI de una cuenta borrada
      if (vinculo && vinculo.uid !== uid) {
        throw new HttpsError("already-exists", `Ese DNI ya tiene cuenta (${enmascararEmail(vinculo.email)}).`,
          {motivo: "usado", email: enmascararEmail(vinculo.email)});
      }
      const r = await db.runTransaction(async (t) => {
        const config = await leerConfig(t);
        const refDni = db.doc(`dni/${dni}`);
        const refPad = db.doc(`padron/${dni}`);
        const refUser = db.doc(`users/${uid}`);
        const [sDni, sPad, sUser] = await Promise.all([t.get(refDni), t.get(refPad), t.get(refUser)]);
        if (!sUser.exists) throw new HttpsError("failed-precondition", "Tu perfil todavía no está creado. Salí y volvé a ingresar.");
        const u = sUser.data();
        if (u.role !== "student") throw new HttpsError("failed-precondition", "Solo los alumnos cargan DNI.");
        if (u.dni && u.dni !== dni) {
          throw new HttpsError("failed-precondition", "Tu cuenta ya tiene otro DNI cargado. Si está mal, avisale al profesor.");
        }
        const otro = (sDni.exists && sDni.data().uid !== uid) || (sPad.exists && sPad.data().uid && sPad.data().uid !== uid);
        if (otro) throw new HttpsError("already-exists", "Ese DNI ya tiene cuenta.", {motivo: "usado"});
        if (config.listaCerrada && !sPad.exists) {
          throw new HttpsError("failed-precondition", "Tu DNI no está en la lista del curso: avisale al profesor.", {motivo: "fuera_de_lista"});
        }
        const nombreLista = sPad.exists ? sPad.data().nombre : null;
        const nombreRegistro = limpiarNombre(`${u.apellidos || ""}, ${u.nombres || ""}`.replace(/^, |, $/g, "")) || limpiarNombre(u.nickname) || dni;
        t.set(refDni, {uid, creado: servidor()});
        t.set(refPad, {
          dni, uid, nombre: nombreLista || nombreRegistro,
          origen: sPad.exists ? sPad.data().origen || "lista" : "registro",
          actualizado: servidor(), ...(sPad.exists ? {} : {creado: servidor()}),
        }, {merge: true});
        t.update(refUser, {dni, curso: config.curso, ...(nombreLista ? {nombreLista} : {})});
        return {dni, curso: config.curso, nombreLista};
      });
      // Presentes que el docente le cargó a mano antes de que tuviera cuenta
      const previas = await db.collection("asistencias").where("dni", "==", dni).get();
      const lote = db.batch();
      previas.docs.filter((d) => d.data().uid !== uid).forEach((d) => lote.update(d.ref, {uid}));
      await lote.commit();
      logger.info(`🪪 DNI vinculado (${uid})`);
      return {ok: true, ...r};
    } catch (error) {
      if (nuevo) await deshacerCuentaNueva(uid);
      throw error;
    }
  }

  // ── dniRecuperar: email para crear una nueva contraseña
  async function dniRecuperar(request) {
    const dni = dniDe(request.data);
    const okIp = await limitar(`recuperar_ip_${hash(ipDe(request))}`, 10, HORA_MS);
    const okDni = okIp && await limitar(`recuperar_dni_${hash(dni)}`, 3, HORA_MS);
    if (!okIp || !okDni) throw new HttpsError("resource-exhausted", "Ya pediste varios emails. Esperá una hora y revisá también la carpeta de spam.");
    const vinculo = await vinculoDe(dni);
    if (!vinculo?.email) return {enviado: false};
    await enviarNuevaContrasena(vinculo.email);
    logger.info(`🔑 Email de nueva contraseña por DNI (${vinculo.uid})`);
    return {enviado: true, email: enmascararEmail(vinculo.email)};
  }

  // ── asistenciaAlumno
  async function asistenciaAlumno(request) {
    if (!request.auth) throw new HttpsError("unauthenticated", "Tenés que iniciar sesión.");
    const accion = request.data?.accion;
    if (accion === "estado") return {ahora: Date.now(), hoy: fechaArgentina()};
    if (accion !== "marcar") throw new HttpsError("invalid-argument", "Acción desconocida");
    const uid = request.auth.uid;
    const numero = String(request.data?.numero ?? "").trim();
    if (!/^\d{4}$/.test(numero)) throw new HttpsError("invalid-argument", "Escribí el número de 4 cifras que dijo el profesor.");
    const ahora = Date.now();
    const hoy = fechaArgentina(ahora);
    return db.runTransaction(async (t) => {
      const [sUser, sEstado, sSec] = await Promise.all([
        t.get(db.doc(`users/${uid}`)), t.get(db.doc("asistencia_estado/actual")), t.get(db.doc(`asistencia_secreto/${hoy}`))]);
      const dni = sUser.exists ? sUser.data().dni : null;
      if (!dni) throw new HttpsError("failed-precondition", "Primero cargá tu DNI.", {motivo: "sin_dni"});
      const est = sEstado.exists ? sEstado.data() : {};
      if (!est.abierta || est.fecha !== hoy || !sSec.exists) {
        throw new HttpsError("failed-precondition", "La asistencia no está abierta. Esperá a que el profesor la abra.", {motivo: "cerrada"});
      }
      const sec = sSec.data();
      const refAsis = db.doc(`asistencias/${hoy}_${dni}`);
      const refInt = db.doc(`asistencia_intentos/${hoy}_${sec.ronda}_${uid}`);
      const [sAsis, sInt, sPad] = await Promise.all([t.get(refAsis), t.get(refInt), t.get(db.doc(`padron/${dni}`))]);
      if (sAsis.exists && sAsis.data().estado === "presente") {
        return {ok: true, yaEstaba: true, hora: sAsis.data().hora?.toMillis?.() || null};
      }
      if (ahora > sec.vence + TOLERANCIA_MS) {
        throw new HttpsError("failed-precondition", "Se terminó el tiempo. Si llegaste tarde, avisale al profesor.", {motivo: "vencida"});
      }
      if (!sPad.exists) throw new HttpsError("failed-precondition", "Tu DNI no está en la lista del curso: avisale al profesor.", {motivo: "fuera_de_lista"});
      const usados = sInt.exists ? sInt.data().n || 0 : 0;
      if (usados >= MAX_INTENTOS) {
        throw new HttpsError("resource-exhausted", "Ya usaste los 3 intentos. Avisale al profesor.", {motivo: "intentos"});
      }
      t.set(refInt, {uid, n: usados + 1});
      if (numero !== sec.numero) return {ok: false, quedan: MAX_INTENTOS - usados - 1};
      t.set(refAsis, {fecha: hoy, dni, uid, nombre: sPad.data().nombre, estado: "presente",
        hora: servidor(), ronda: sec.ronda, origen: "numero"});
      return {ok: true, hora: ahora};
    });
  }

  // ── asistenciaDocente
  async function cerrarDia(fecha) {
    const [padron, ya] = await Promise.all([db.collection("padron").get(), db.collection("asistencias").where("fecha", "==", fecha).get()]);
    const conRegistro = new Set(ya.docs.map((d) => d.data().dni));
    const faltan = padron.docs.map((d) => d.data()).filter((p) => !conRegistro.has(p.dni));
    for (let i = 0; i < faltan.length; i += 400) {
      const lote = db.batch();
      faltan.slice(i, i + 400).forEach((p) => lote.set(db.doc(`asistencias/${fecha}_${p.dni}`), {
        fecha, dni: p.dni, uid: p.uid || null, nombre: p.nombre, estado: "ausente", hora: null, ronda: null, origen: "cierre"}));
      await lote.commit();
    }
    const presentes = ya.docs.filter((d) => d.data().estado === "presente").length;
    const ausentes = ya.size - presentes + faltan.length;
    await db.doc(`asistencia_dias/${fecha}`).set({fecha, cerrada: true, cerradaEn: servidor(), presentes, ausentes}, {merge: true});
    await db.runTransaction(async (t) => {
      const ref = db.doc("asistencia_estado/actual");
      const s = await t.get(ref);
      if (s.exists && s.data().fecha === fecha) t.update(ref, {abierta: false});
    });
    return {presentes, ausentes, nuevosAusentes: faltan.length};
  }

  async function abrir() {
    const ahora = Date.now();
    const hoy = fechaArgentina(ahora);
    // Días anteriores que quedaron sin cerrar: se cierran (los que no marcaron, ausentes)
    const abiertos = await db.collection("asistencia_dias").where("cerrada", "==", false).get();
    for (const d of abiertos.docs) if (d.id !== hoy) await cerrarDia(d.id);
    return db.runTransaction(async (t) => {
      const refDia = db.doc(`asistencia_dias/${hoy}`);
      const refSec = db.doc(`asistencia_secreto/${hoy}`);
      const [sDia, sSec] = await Promise.all([t.get(refDia), t.get(refSec)]);
      const ronda = (sDia.exists ? sDia.data().rondas || 0 : 0) + 1;
      let numero;
      do numero = String(crypto.randomInt(1000, 10000)); while (sSec.exists && numero === sSec.data().numero);
      const vence = ahora + PLAZO_MS;
      t.set(refSec, {fecha: hoy, numero, ronda, vence});
      t.set(db.doc("asistencia_estado/actual"), {abierta: true, fecha: hoy, ronda, vence});
      t.set(refDia, {fecha: hoy, cerrada: false, rondas: ronda, ...(sDia.exists ? {} : {abiertaEn: servidor()})}, {merge: true});
      return {numero, ronda, vence, ahora, fecha: hoy};
    });
  }

  const fechaDe = (data) => {
    const f = data?.fecha || fechaArgentina();
    if (!FECHA_VALIDA.test(f)) throw new HttpsError("invalid-argument", "Fecha inválida");
    return f;
  };

  async function marcarManual(data) {
    const fecha = fechaDe(data);
    const dni = dniDe(data);
    const estado = data?.estado;
    if (!["presente", "ausente"].includes(estado)) throw new HttpsError("invalid-argument", "Estado inválido");
    const [sDia, sPad] = await Promise.all([db.doc(`asistencia_dias/${fecha}`).get(), db.doc(`padron/${dni}`).get()]);
    if (!sDia.exists) throw new HttpsError("failed-precondition", "Ese día no se tomó asistencia.");
    if (!sPad.exists) throw new HttpsError("not-found", "Ese DNI no está en la lista del curso.");
    const p = sPad.data();
    await db.doc(`asistencias/${fecha}_${dni}`).set({fecha, dni, uid: p.uid || null, nombre: p.nombre, estado,
      hora: estado === "presente" ? servidor() : null, ronda: null, origen: "docente"});
    if (sDia.data().cerrada) await recontarDia(fecha);
    return {ok: true};
  }

  async function recontarDia(fecha) {
    const ya = await db.collection("asistencias").where("fecha", "==", fecha).get();
    const presentes = ya.docs.filter((d) => d.data().estado === "presente").length;
    await db.doc(`asistencia_dias/${fecha}`).set({presentes, ausentes: ya.size - presentes}, {merge: true});
  }

  async function padronCargar(data) {
    const lista = Array.isArray(data?.alumnos) ? data.alumnos : [];
    if (!lista.length || lista.length > MAX_LISTA) throw new HttpsError("invalid-argument", `La lista tiene que tener entre 1 y ${MAX_LISTA} alumnos.`);
    const limpios = lista.map((a) => ({dni: normalizarDni(a?.dni), nombre: limpiarNombre(a?.nombre)}));
    if (limpios.some((a) => !a.dni || !a.nombre)) throw new HttpsError("invalid-argument", "Hay alumnos sin DNI válido o sin nombre.");
    const existentes = await Promise.all(limpios.map((a) => db.doc(`padron/${a.dni}`).get()));
    const lote = db.batch();
    let nuevos = 0;
    limpios.forEach((a, i) => {
      const s = existentes[i];
      if (!s.exists) nuevos++;
      lote.set(s.ref, {dni: a.dni, nombre: a.nombre, origen: "lista", actualizado: servidor(),
        ...(s.exists ? {} : {uid: null, creado: servidor()})}, {merge: true});
      if (s.exists && s.data().uid) lote.set(db.doc(`users/${s.data().uid}`), {nombreLista: a.nombre}, {merge: true});
    });
    await lote.commit();
    return {nuevos, actualizados: limpios.length - nuevos};
  }

  async function padronQuitar(data) {
    const dni = dniDe(data);
    const s = await db.doc(`padron/${dni}`).get();
    if (!s.exists) return {ok: true};
    if (s.data().uid) throw new HttpsError("failed-precondition", "Ese alumno ya tiene cuenta: no se quita de la lista.");
    const suyas = await db.collection("asistencias").where("dni", "==", dni).get();
    const lote = db.batch();
    suyas.docs.forEach((d) => lote.delete(d.ref));
    lote.delete(s.ref);
    await lote.commit();
    return {ok: true, asistenciasBorradas: suyas.size};
  }

  async function configurar(data) {
    const cambios = {};
    if (data?.curso !== undefined) {
      const curso = limpiarNombre(data.curso).slice(0, 30);
      if (!curso || /docente/i.test(curso)) throw new HttpsError("invalid-argument", "Nombre de curso inválido.");
      cambios.curso = curso;
    }
    if (data?.listaCerrada !== undefined) cambios.listaCerrada = data.listaCerrada === true;
    if (data?.calendario !== undefined) {
      try {
        cambios.calendario = validarCalendario(data.calendario);
      } catch (e) {
        throw new HttpsError("invalid-argument", e.message);
      }
    }
    if (!Object.keys(cambios).length) throw new HttpsError("invalid-argument", "Nada para guardar.");
    await db.doc("curso_config/general").set({...cambios, actualizado: servidor()}, {merge: true});
    return {ok: true, ...(await leerConfig())};
  }

  async function finCiclo(data) {
    if (data?.confirmar !== "BORRAR") throw new HttpsError("invalid-argument", "Falta confirmar con BORRAR.");
    const borrados = {};
    for (const c of COLECCIONES_CICLO) {
      const docs = (await db.collection(c).get()).docs;
      for (let i = 0; i < docs.length; i += 400) {
        const lote = db.batch();
        docs.slice(i, i + 400).forEach((d) => lote.delete(d.ref));
        await lote.commit();
      }
      borrados[c] = docs.length;
    }
    await db.doc("curso_config/general").set({listaCerrada: false, calendario: {trimestres: [], sinClase: []}, actualizado: servidor()}, {merge: true});
    logger.info(`🗓️ Fin del ciclo: asistencia y lista borradas ${JSON.stringify(borrados)}`);
    return {borrados};
  }

  async function asistenciaDocente(request) {
    if (!esAdmin(request.auth)) throw new HttpsError("permission-denied", "Solo el docente maneja la asistencia.");
    const data = request.data || {};
    switch (data.accion) {
      case "abrir": return abrir();
      case "cerrar": return cerrarDia(fechaDe(data));
      case "marcar": return marcarManual(data);
      case "padronCargar": return padronCargar(data);
      case "padronQuitar": return padronQuitar(data);
      case "configurar": return configurar(data);
      case "finCiclo": return finCiclo(data);
      default: throw new HttpsError("invalid-argument", "Acción desconocida");
    }
  }

  return {dniConsultar, dniVincular, dniRecuperar, asistenciaAlumno, asistenciaDocente};
}

module.exports = {
  crearAsistencia, fechaArgentina, normalizarDni, enmascararEmail, parsearLista, validarCalendario,
  CURSO_INICIAL, PLAZO_MS, TOLERANCIA_MS, MAX_INTENTOS, COLECCIONES_CICLO,
};
