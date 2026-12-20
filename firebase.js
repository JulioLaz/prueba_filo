/**
 * /prueba_filo/firebase.js
 * Módulo central de Firebase: autenticación (login, registro, logout),
 * perfiles de usuario (users), registro de sesiones (sesiones) y
 * guardado de progreso por tema/actividad (progreso_temas).
 *
 * Versión: v2.0.0 (2026-12-20) — guardado del progreso a prueba de concurrencia y de red mala:
 *   - cada guardado es una transacción (progreso + estadísticas juntos): dos pestañas o dos
 *     guardados a la vez ya no se pisan; intentosRecientes recuerda los últimos 6 intentos
 *     (pestañas intercaladas no cuentan intentos ni tiempo de más). Campo nuevo y aditivo:
 *     los documentos viejos (solo lastAttemptId) se leen igual
 *   - cola en el dispositivo (localStorage «filo.pendiente.*»): el guardado queda ahí ANTES de
 *     mandarse; sin red o si el servidor no responde en 5 s, saveProgress responde «pendiente»
 *     (no error), avisa al alumno y se sube solo (al volver la red, al entrar, al volver a la
 *     pestaña y con reintentos 3 s → 1 min). Reenviar es seguro (idempotente)
 *   - saveProgress devuelve { estado: 'guardado' | 'pendiente' } (antes undefined); sigue tirando
 *     error si no hay sesión o si Firestore lo rechaza (permiso), y eso no queda en la cola
 *   - sincronizarPendientes() y guardadosPendientes() exportadas; evento «filo:progreso-sincronizado»
 * v1.9.0 (2026-12-19) — tiempo ACTIVO: saveProgress no guarda más segundos que los que
 *   el alumno estuvo activo en la página (js/tiempo-activo.js: pausa con la pestaña oculta o tras
 *   90 s sin acciones); es la base de los relojes de arena de la vitrina
 * v1.8.0 (2026-12-17) — faltaNombre() y vincularDni(dni, {nombres, apellidos}): las
 *   cuentas sin nombre lo cargan junto con el DNI (la lista del curso no queda con el DNI como nombre)
 * v1.7.0 (2026-12-16) — registro con DNI (sin selector de curso):
 *   - registerStudent consulta el DNI (dniConsultar) antes de crear la cuenta y lo vincula
 *     después (dniVincular); si el DNI ya tiene cuenta, error 'dni/usado' con el email enmascarado
 *   - vincularDni (cuentas viejas sin DNI), perfilSinDni y recuperarPorDni (email de nueva
 *     contraseña a la cuenta de ese DNI)
 *   - el curso lo pone la función (el perfil nuevo arranca en CURSO_DEFAULT; el docente, «Docente»)
 * v1.6.2 (2026-12-16) — App Check con Fraud Defense (antes reCAPTCHA Enterprise):
 *   reCAPTCHA Classic (v3) quedó obsoleto en la consola de Firebase
 * v1.6.1 (2026-12-16) — clave del sitio de reCAPTCHA v3 cargada: App Check activo en la web
 * v1.6.0 (2026-12-16)
 *   - App Check (reCAPTCHA v3): en la web publicada, y solo cuando APP_CHECK_CLAVE_SITIO tiene
 *     la clave del sitio, cada pedido a las Cloud Functions lleva un token que prueba que sale
 *     de juliolaz.github.io. Sin clave (o en localhost y en las pruebas) no hace nada.
 * v1.5.0 (2026-11-26)
 *   - metadata.planVocacional (ficha «Mi plan» de la orientación vocacional) se guarda
 *     SIEMPRE en el campo planVocacional (la última ficha, aunque no mejore el puntaje)
 * v1.4.0 (2026-10-26)
 *   - saveProgress acepta metadata (antes se descartaba) y acumula
 *     foundConcepts (conceptos encontrados en la caza) entre intentos
 * v1.3.0 (2026-10-20)
 *   - resetPassword(): email para recuperar la contraseña
 *   - authErrorMessage(): errores de login/registro en español
 * v1.2.0 (2026-10-20)
 *   - saveProgress registra TODOS los intentos (uno por apertura de la
 *     actividad) y el tiempo real; score/bestScore/status solo si mejora
 *   - temasCompletados se suma una sola vez por actividad
 *   - getBestScore acepta lessonId (antes siempre devolvía 0)
 *   - migración: usa el ID uid_modulo_actividad y solo "percentage" válido
 * v1.1.0 (2026-10-20)
 *   - login() registra cada ingreso (lastLogin, totalSesiones, sesiones)
 *   - registro: evita que onAuthStateChanged cree un perfil vacío antes
 *     de guardar nombres/apellidos/fecha/curso (y repara si ya existía vacío)
 *   - curso "Docente" solo para el email del admin (validación previa)
 *   - logout y cambio de usuario limpian el progreso local del navegador
 */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, signOut, updateProfile,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import {
  getFirestore, doc, setDoc, getDoc, updateDoc, serverTimestamp,
  collection, query, where, orderBy, limit, getDocs, runTransaction, deleteField
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app-check.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-functions.js";
import { instalarReloj } from "./js/tiempo-activo.js";

// Reloj del tiempo activo de esta página (una apertura = un intento): ver js/tiempo-activo.js
const RELOJ_ACTIVO = typeof window !== "undefined" ? instalarReloj(window) : null;

const firebaseConfig = {
  apiKey: "AIzaSyA8GSBbszBeBIVG3C56xfC5yao_1m2UPcQ",
  authDomain: "filosofia-quiz-prod.firebaseapp.com",
  databaseURL: "https://filosofia-quiz-prod-default-rtdb.firebaseio.com",
  projectId: "filosofia-quiz-prod",
  storageBucket: "filosofia-quiz-prod.firebasestorage.app",
  messagingSenderId: "344375832179",
  appId: "1:344375832179:web:db1ea9ab343fd90b0b4406",
  measurementId: "G-GJ1XNPC80C"
};

export const app = initializeApp(firebaseConfig);

// App Check: clave del SITIO de Fraud Defense / reCAPTCHA Enterprise (es pública, va en la página;
// no tiene clave secreta). Se registra en Firebase Console → App Check con ese proveedor.
const APP_CHECK_CLAVE_SITIO = "6LcXTUkuAAAAAC4juzJe5Y1-9uyc5qcl4jEHSov5";
if (APP_CHECK_CLAVE_SITIO && location.hostname === "juliolaz.github.io") {
  try {
    initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(APP_CHECK_CLAVE_SITIO),
      isTokenAutoRefreshEnabled: true,
    });
  } catch (e) {
    console.warn("App Check no se pudo iniciar:", e.message);
  }
}
export const auth = getAuth(app);
auth.languageCode = "es"; // emails de Firebase (recuperar contraseña) en español
export const db = getFirestore(app);

// ✅ EXPORTAR FUNCIONES DE FIRESTORE PARA USO EN OTROS MÓDULOS
// IMPORTANTE: Re-exportar las funciones importadas, NO crearlas de nuevo
export { 
  doc, getDoc, setDoc, updateDoc, serverTimestamp, 
  collection, query, where, orderBy, limit, getDocs, 
  onAuthStateChanged 
};

// ====================================
// CONFIGURACIÓN ADMINISTRATIVA
// ====================================
const ADMIN_EMAIL = "julioalbertolazarte00@gmail.com";
const CURSO_DEFAULT = "6to A";

// ====================================
// UTILIDADES
// ====================================
function isAdminEmail(email) {
  return (email || "").trim().toLowerCase() === ADMIN_EMAIL;
}

// Mientras login/registro están en curso, onAuthStateChanged no debe
// crear el perfil por su cuenta (lo hace el propio flujo con los datos completos)
let authFlowInProgress = false;

// Borra el progreso guardado en el navegador para que no se mezcle
// entre alumnos que usan la misma PC
function clearLocalUserData() {
  try {
    sessionStorage.clear();
    Object.keys(localStorage)
      .filter(k => k.startsWith("tema.") || k === "filosofia-quiz-progress")
      .forEach(k => localStorage.removeItem(k));
    console.log("🧹 Datos locales del usuario limpiados");
  } catch (error) {
    console.warn("⚠️  No se pudieron limpiar los datos locales:", error);
  }
}

function getInitialsFrom(user) {
  const base = (user?.displayName || user?.email || "").trim();
  if (!base) return "😊";
  const parts = base.includes("@") ? [base.split("@")[0]] : base.split(/\s+/);
  const letters = parts.flatMap(p => p.slice(0,1)).slice(0,2);
  return letters.join("").toUpperCase() || "😊";
}

function calculateAge(birthDate) {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
}

function isValidAge(age) {
  return age >= 12 && age <= 25;
}

// «30.123.456» → «30123456»; si no tiene 7 u 8 números, null (igual que functions/asistencia.js)
export function normalizarDni(v) {
  const s = String(v ?? "").replace(/[.\s-]/g, "");
  return /^\d{7,8}$/.test(s) ? s : null;
}

function validateStudentData(studentData) {
  const errors = [];
  
  if (!studentData.nombres?.trim()) errors.push("- Nombres es requerido");
  if (!studentData.apellidos?.trim()) errors.push("- Apellidos es requerido");
  if (!studentData.fechaNacimiento) errors.push("- Fecha de nacimiento es requerida");
  if (!studentData.nickname?.trim()) errors.push("- Nickname es requerido");
  // v1.7.0: DNI en lugar del curso (el docente no carga DNI)
  if (!isAdminEmail(studentData.email) && !normalizarDni(studentData.dni)) {
    errors.push("- DNI: 7 u 8 números, sin puntos");
  }

  if (studentData.fechaNacimiento) {
    const edad = calculateAge(studentData.fechaNacimiento);
    if (!isValidAge(edad)) {
      errors.push(`- Edad inválida (${edad} años). Debe estar entre 12 y 25 años.`);
    }
  }
  
  return errors;
}

// ====================================
// RENDERIZADO DE AVATAR
// ====================================
async function renderHeaderAvatar(user) {
  const avatarEl = document.querySelector("#userAvatar");
  if (!avatarEl) return;

  try {
    const ref = doc(db, "users", user.uid);
    const snap = await getDoc(ref);
    const data = snap.data() || {};

    if (data.avatarType === "emoji" && data.avatarValue) {
      avatarEl.textContent = data.avatarValue;
      avatarEl.className = "avatar emoji";
    } else {
      avatarEl.textContent = getInitialsFrom(user);
      avatarEl.className = "avatar initials";
    }
  } catch {
    avatarEl.textContent = getInitialsFrom(user);
    avatarEl.className = "avatar initials";
  }
}

// ====================================
// CREACIÓN/ACTUALIZACIÓN DE PERFIL DE USUARIO
// ====================================
async function ensureUserDoc(user, profileData = {}) {
  console.log(`📝 Verificando perfil de usuario: ${user.uid}`);
  
  const userRef = doc(db, "users", user.uid);
  const userSnap = await getDoc(userRef);
  
  const now = serverTimestamp();
  const isAdmin = user.email === ADMIN_EMAIL;
  
  if (!userSnap.exists()) {
    const newUserData = {
      email: user.email,
      displayName: user.displayName || "",
      nombres: profileData.nombres || "",
      apellidos: profileData.apellidos || "",
      fechaNacimiento: profileData.fechaNacimiento || null,
      edad: profileData.fechaNacimiento ? calculateAge(profileData.fechaNacimiento) : null,
      nickname: profileData.nickname || "",
      curso: isAdmin ? "Docente" : CURSO_DEFAULT,   // v1.7.0: el curso del alumno lo pone dniVincular
      role: isAdmin ? "admin" : "student",
      createdAt: now,
      lastLogin: now,
      avatarType: null,
      avatarValue: null,
      estadisticas: {
        totalSesiones: 0,
        tiempoTotalSegundos: 0,
        temasCompletados: 0,
        ultimaActividad: now,
        primeraActividad: now
      }
    };
    
    await setDoc(userRef, newUserData);
    console.log(`✅ Nuevo perfil creado para: ${user.email}`);
    await registrarSesion(user.uid, 'login');
    
  } else {
    const existingData = userSnap.data();
    const updates = {
      lastLogin: now,
      'estadisticas.ultimaActividad': now,
      'estadisticas.totalSesiones': (existingData.estadisticas?.totalSesiones || 0) + 1
    };

    // Si viene del registro (perfil creado vacío antes), completar los datos
    if (profileData.nombres) {
      Object.assign(updates, {
        displayName: user.displayName || existingData.displayName || "",
        nombres: profileData.nombres,
        apellidos: profileData.apellidos || "",
        fechaNacimiento: profileData.fechaNacimiento || null,
        edad: profileData.fechaNacimiento ? calculateAge(profileData.fechaNacimiento) : null,
        nickname: profileData.nickname || ""
      });
    }

    await updateDoc(userRef, updates);
    
    console.log(`🔄 Login actualizado para: ${user.email}`);
    await registrarSesion(user.uid, 'login');
  }
}

// ====================================
// REGISTRO DE SESIONES
// ====================================
async function registrarSesion(uid, tipo, metadata = {}) {
  try {
    const sessionId = Date.now().toString();
    const sessionRef = doc(db, "sesiones", `${uid}_${sessionId}`);
    
    await setDoc(sessionRef, {
      uid,
      tipo,
      timestamp: serverTimestamp(),
      metadata: {
        userAgent: navigator.userAgent,
        viewport: `${window.innerWidth}x${window.innerHeight}`,
        ...metadata
      }
    });
    
    console.log(`📊 Sesión registrada: ${tipo} para ${uid}`);
  } catch (error) {
    console.error("Error registrando sesión:", error);
  }
}

// ====================================
// GUARDAR PROGRESO CON CONTROL DE BEST SCORE (v2.0.0: transacción + cola en el dispositivo)
// ====================================
// Un "intento" = una apertura de la actividad (cada carga de página/iframe
// genera un ATTEMPT_ID nuevo). Las actividades guardan varias veces por
// intento y mandan "seconds" acumulado desde que se abrió la actividad.
// ATTEMPT_ID empieza con Date.now(): ordenados como texto quedan en orden de tiempo.
const ATTEMPT_ID = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

const PREFIJO_PENDIENTE = "filo.pendiente.";   // logout NO lo borra (solo "tema.*")
const ESPERA_SERVIDOR_MS = 5000;               // después, el guardado sigue en segundo plano
const MAX_INTENTOS_RECIENTES = 6;              // intentos recordados por actividad (pestañas intercaladas)
const REINTENTOS_MS = [3000, 10000, 30000, 60000];
// Errores que no se arreglan reintentando (el resto: red, servidor, cuota, tiempo agotado)
const NO_REINTENTAR = new Set(["permission-denied", "invalid-argument", "out-of-range", "unimplemented", "not-found"]);

// Aplica UN guardado en Firestore dentro de una transacción: lee el progreso y el perfil, calcula y
// escribe todo junto. Si otra pestaña guarda a la vez, Firestore la repite con los datos nuevos (no se
// pierde nada). Es idempotente: el mismo guardado (mismo intento, mismos segundos) aplicado dos veces
// no suma de nuevo; por eso la cola puede reenviarlo sin miedo.
async function aplicarProgreso(item) {
  const { uid, moduleId, lessonId = null, status = "in_progress", attemptId } = item;
  const metadata = item.metadata || {};
  const progressId = lessonId ? `${moduleId}_${lessonId}` : moduleId;
  const progressRef = doc(db, "progreso_temas", `${uid}_${progressId}`);
  const userRef = doc(db, "users", uid);

  return runTransaction(db, async (t) => {
    const [existingSnap, userSnap] = await Promise.all([t.get(progressRef), t.get(userRef)]);
    const existingData = existingSnap.exists() ? existingSnap.data() : {};
    const previousScore = existingData.bestScore ?? existingData.score ?? 0;
    const previousStatus = existingData.status || null;

    // Intentos y tiempo: se registran SIEMPRE (no solo al mejorar). Se recuerdan los últimos
    // intentos (no solo el último) para que dos pestañas intercaladas no cuenten de más.
    const recientes = { ...(existingData.intentosRecientes || {}) };
    if (existingData.lastAttemptId && !(existingData.lastAttemptId in recientes)) {
      recientes[existingData.lastAttemptId] = existingData.lastAttemptSeconds || 0;   // documentos viejos
    }
    const isNewAttempt = !(attemptId in recientes);
    const attempts = (existingData.attempts || 0) + (isNewAttempt ? 1 : 0);
    const prevAttemptSeconds = recientes[attemptId] || 0;
    const attemptSeconds = Math.max(Number(item.seconds) || 0, prevAttemptSeconds);
    const deltaSeconds = attemptSeconds - prevAttemptSeconds;
    recientes[attemptId] = attemptSeconds;
    const claves = Object.keys(recientes).sort();
    const intentosRecientes = { ...recientes };
    for (const k of claves.slice(0, Math.max(0, claves.length - MAX_INTENTOS_RECIENTES))) intentosRecientes[k] = deleteField();

    const newScore = Math.max(0, Math.min(Number(item.score) || 0, 100));
    const improved = !existingSnap.exists() || newScore > previousScore;

    const progressData = {
      uid,
      moduleId,
      lessonId,
      attempts,
      timeSpentSeconds: (existingData.timeSpentSeconds || 0) + deltaSeconds,
      lastScore: newScore,
      lastAttemptId: attemptId,
      lastAttemptSeconds: attemptSeconds,
      intentosRecientes,
      lastActivityAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    // Lista de conceptos encontrados (caza): se acumula entre intentos y dispositivos
    if (Array.isArray(metadata.foundConceptsList)) {
      progressData.foundConcepts = [...new Set([...(existingData.foundConcepts || []), ...metadata.foundConceptsList])];
    }

    // Ficha «Mi plan» (orientación vocacional): se guarda siempre la última
    const { planVocacional, ...metadataSinPlan } = metadata;
    if (planVocacional && typeof planVocacional === 'object') {
      progressData.planVocacional = planVocacional;
    }

    // Score, bestScore y status: solo si mejora el récord
    if (improved) {
      Object.assign(progressData, {
        status,
        score: newScore,
        bestScore: newScore,
        metadata: {
          ...metadataSinPlan,
          scoreDifference: newScore - previousScore,
          updatedReason: 'better_score'
        }
      });
    }
    t.set(progressRef, progressData, { merge: true });

    // Estadísticas del usuario: tiempo real sumado y "completado" una sola vez (en la misma transacción)
    const newlyCompleted = improved && status === "completed" && previousStatus !== "completed";
    if (userSnap.exists() && (deltaSeconds > 0 || newlyCompleted)) {
      const currentStats = userSnap.data().estadisticas || {};
      t.update(userRef, {
        'estadisticas.tiempoTotalSegundos': (currentStats.tiempoTotalSegundos || 0) + deltaSeconds,
        'estadisticas.temasCompletados': (currentStats.temasCompletados || 0) + (newlyCompleted ? 1 : 0),
        'estadisticas.ultimaActividad': serverTimestamp()
      });
    }
    return { progressId, attempts, deltaSeconds, improved, previousScore, newScore };
  });
}

// ---------- Cola de guardados pendientes (localStorage; si no hay, en memoria) ----------
const memoriaPendientes = new Map();
const almacen = {
  get(k) { try { return localStorage.getItem(k); } catch { return memoriaPendientes.get(k) ?? null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { memoriaPendientes.set(k, v); } },
  remove(k) { try { localStorage.removeItem(k); } catch {} memoriaPendientes.delete(k); },
  keys() {
    let ks = [];
    try { ks = Object.keys(localStorage); } catch {}
    return [...new Set([...ks, ...memoriaPendientes.keys()])].filter((k) => k.startsWith(PREFIJO_PENDIENTE));
  },
};
const leerPendiente = (k) => { try { return JSON.parse(almacen.get(k)); } catch { return null; } };
const clavePendiente = (it) => `${PREFIJO_PENDIENTE}${it.uid}_${it.lessonId ? `${it.moduleId}_${it.lessonId}` : it.moduleId}.${it.attemptId}`;

// Guarda el pedido en el dispositivo ANTES de mandarlo. Si ya había uno del mismo intento sin subir,
// los junta: mejor puntaje (con su estado), más segundos, conceptos sumados y la última ficha.
function encolar(item) {
  const k = clavePendiente(item);
  const prev = leerPendiente(k);
  let nuevo = item;
  if (prev && prev.uid === item.uid) {
    const mejor = (Number(item.score) || 0) >= (Number(prev.score) || 0) ? item : prev;
    const metadata = { ...(mejor.metadata || {}) };
    const conceptos = [...(prev.metadata?.foundConceptsList || []), ...(item.metadata?.foundConceptsList || [])];
    if (conceptos.length) metadata.foundConceptsList = [...new Set(conceptos)];
    const plan = item.metadata?.planVocacional || prev.metadata?.planVocacional;
    if (plan) metadata.planVocacional = plan;
    nuevo = { ...item, score: mejor.score, status: mejor.status, metadata,
      seconds: Math.max(Number(prev.seconds) || 0, Number(item.seconds) || 0), creado: prev.creado || item.creado };
  }
  nuevo.rev = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  almacen.set(k, JSON.stringify(nuevo));
  return k;
}

const conLimite = (promesa, ms) => new Promise((ok, mal) => {
  const t = setTimeout(() => mal(Object.assign(new Error("El servidor no respondió a tiempo"), { code: "timeout" })), ms);
  promesa.then((v) => { clearTimeout(t); ok(v); }, (e) => { clearTimeout(t); mal(e); });
});

// Un envío por clave a la vez en esta pestaña (el doble envío espera al primero y manda lo último)
const cadenas = new Map();
function enviarPendiente(k) {
  const anterior = cadenas.get(k) || Promise.resolve();
  const siguiente = anterior.catch(() => {}).then(() => enviarAhora(k));
  cadenas.set(k, siguiente);
  siguiente.finally(() => { if (cadenas.get(k) === siguiente) cadenas.delete(k); });
  return siguiente;
}

async function enviarAhora(k) {
  const item = leerPendiente(k);
  if (!item) return { estado: "guardado" };                       // ya lo subió otra pestaña
  if (auth.currentUser?.uid !== item.uid) return { estado: "pendiente" };   // de otro alumno: se queda
  if (typeof navigator !== "undefined" && navigator.onLine === false) return { estado: "pendiente" };
  const envio = aplicarProgreso(item);
  try {
    await conLimite(envio, ESPERA_SERVIDOR_MS);
    const actual = leerPendiente(k);
    if (actual && actual.rev === item.rev) almacen.remove(k);
    else if (actual) return enviarAhora(k);                       // llegó algo nuevo mientras se subía
    return { estado: "guardado" };
  } catch (error) {
    if (error?.code === "timeout") {
      // Firestore sigue intentando en segundo plano: si termina bien, sale de la cola y se avisa
      envio.then(() => {
        const actual = leerPendiente(k);
        if (actual && actual.rev === item.rev) { almacen.remove(k); avisarSubidos(1); }
      }, () => {});
    }
    if (NO_REINTENTAR.has(error?.code) && auth.currentUser?.uid === item.uid) {
      console.error("❌ Guardado rechazado por Firestore (no se reintenta):", error.code, item);
      const actual = leerPendiente(k);
      if (actual && actual.rev === item.rev) almacen.remove(k);
      return { estado: "rechazado", error };
    }
    console.warn("⏳ Guardado pendiente (se reintenta solo):", error?.code || error?.message);
    return { estado: "pendiente", error };
  }
}

// ---------- Aviso discreto al alumno ----------
let avisoTimer = null;
function avisarGuardado(texto) {
  if (typeof document === "undefined" || !document.body) return;
  let el = document.getElementById("filo-guardado-aviso");
  if (!el) {
    el = document.createElement("div");
    el.id = "filo-guardado-aviso";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    el.style.cssText = "position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483000;" +
      "max-width:min(440px,calc(100% - 32px));box-sizing:border-box;padding:10px 14px;border-radius:10px;" +
      "background:#2d3748;color:#fff;border-left:4px solid #805ad5;box-shadow:0 6px 20px rgba(0,0,0,.25);" +
      "font:500 14px/1.4 system-ui,-apple-system,'Segoe UI',sans-serif;pointer-events:none;transition:opacity .3s";
    document.body.appendChild(el);
  }
  el.textContent = texto;
  el.style.opacity = "1";
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => { el.style.opacity = "0"; }, 7000);
}

// ---------- Reintentos automáticos ----------
let reintentoTimer = null;
let reintentoN = 0;
function programarReintento() {
  if (reintentoTimer || typeof window === "undefined") return;
  const ms = REINTENTOS_MS[Math.min(reintentoN, REINTENTOS_MS.length - 1)];
  reintentoN++;
  reintentoTimer = setTimeout(() => { reintentoTimer = null; sincronizarPendientes(); }, ms);
}

/** Pendientes del alumno con sesión en este dispositivo (los de otros alumnos no se cuentan). */
export function guardadosPendientes() {
  const uid = auth.currentUser?.uid;
  return uid ? almacen.keys().filter((k) => leerPendiente(k)?.uid === uid).length : 0;
}

/** Sube los guardados pendientes del alumno con sesión. Se llama sola (al entrar, al volver la red, al volver a la pestaña y con reintentos). */
export async function sincronizarPendientes() {
  const uid = auth.currentUser?.uid;
  if (!uid) return { subidos: 0, pendientes: 0 };
  const mias = almacen.keys().filter((k) => leerPendiente(k)?.uid === uid);
  let subidos = 0, pendientes = 0;
  for (const k of mias) {
    const r = await enviarPendiente(k);
    if (r.estado === "guardado") subidos++;
    else if (r.estado === "pendiente") pendientes++;
  }
  if (subidos) avisarSubidos(subidos);
  if (pendientes) programarReintento();
  return { subidos, pendientes };
}

function avisarSubidos(subidos) {
  reintentoN = 0;
  avisarGuardado("Listo: tu avance guardado sin conexión ya se subió.");
  try { window.dispatchEvent(new CustomEvent("filo:progreso-sincronizado", { detail: { subidos } })); } catch {}
}

if (typeof window !== "undefined") {
  window.addEventListener("online", () => { reintentoN = 0; sincronizarPendientes(); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") sincronizarPendientes(); });
  onAuthStateChanged(auth, (u) => { if (u) setTimeout(sincronizarPendientes, 300); });
}

// ====================================
// API PÚBLICA - OBTENER DATOS DE USUARIO
// ====================================

/**
 * Obtiene todos los datos del usuario actual logueado
 * @returns {Promise<Object|null>} Objeto con todos los datos del usuario o null si no está autenticado
 */
export async function getCurrentUserData() {
  const user = auth.currentUser;
  if (!user) {
    console.warn("⚠️  No hay usuario autenticado");
    return null;
  }
  
  try {
    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      const userData = userSnap.data();
      console.log(`✅ Datos obtenidos para: ${user.email}`);
      return {
        uid: user.uid,
        email: user.email,
        ...userData
      };
    }
    
    console.warn(`⚠️  No se encontró perfil para: ${user.uid}`);
    return null;
    
  } catch (error) {
    console.error("❌ Error obteniendo datos de usuario:", error);
    return null;
  }
}

/**
 * Obtiene solo la fecha de nacimiento del usuario
 * @param {string|null} uid - ID del usuario (opcional, usa el usuario actual si no se proporciona)
 * @returns {Promise<string|null>} Fecha en formato "YYYY-MM-DD" o null
 */
export async function getUserBirthDate(uid = null) {
  const userId = uid || auth.currentUser?.uid;
  
  if (!userId) {
    console.warn("⚠️  No se proporcionó UID y no hay usuario autenticado");
    return null;
  }
  
  try {
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      const fechaNacimiento = userSnap.data().fechaNacimiento;
      console.log(`📅 Fecha de nacimiento obtenida: ${fechaNacimiento}`);
      return fechaNacimiento;
    }
    
    return null;
    
  } catch (error) {
    console.error("❌ Error obteniendo fecha de nacimiento:", error);
    return null;
  }
}

/**
 * Obtiene datos específicos de un usuario por su UID
 * @param {string} uid - ID del usuario
 * @returns {Promise<Object|null>} Datos del usuario o null
 */
export async function getUserDataByUid(uid) {
  if (!uid) {
    console.error("❌ Se requiere un UID");
    return null;
  }
  
  try {
    const userRef = doc(db, "users", uid);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      return {
        uid,
        ...userSnap.data()
      };
    }
    
    return null;
    
  } catch (error) {
    console.error(`❌ Error obteniendo datos del usuario ${uid}:`, error);
    return null;
  }
}

// ====================================
// API PÚBLICA - GUARDAR PROGRESO
// ====================================
export async function saveProgress({ moduleId, lessonId = null, status = "in_progress", score = 0, seconds = 0, metadata = {} }) {
  const user = auth.currentUser;
  if (!user) throw new Error("No autenticado");
  
  const validScore = Math.max(0, Math.min(score, 100));
  console.log(`🎯 Guardando progreso: ${moduleId} | Score: ${validScore}% | Tiempo: ${seconds}s`);

  // Los segundos que manda la actividad, pero nunca más que el tiempo activo de la página
  const activos = RELOJ_ACTIVO ? RELOJ_ACTIVO.segundos() : Infinity;
  // 1) Primero queda en el dispositivo (si se corta la red o se cierra la página, no se pierde)
  const clave = encolar({
    v: 1,
    uid: user.uid,
    moduleId,
    lessonId,
    status,
    score: validScore,
    seconds: Math.min(Math.round(seconds) || 0, activos),
    metadata: {
      ...metadata,
      timestamp: Date.now(),
      url: window.location.href
    },
    attemptId: ATTEMPT_ID,
    creado: Date.now()
  });

  // 2) Después se sube: si el servidor no responde en 5 s o no hay red, queda pendiente y se reintenta solo
  const r = await enviarPendiente(clave);
  if (r.estado === "rechazado") throw r.error;
  if (r.estado === "pendiente") {
    avisarGuardado("Sin conexión: tu avance quedó guardado en este dispositivo y se sube solo cuando vuelva la red.");
    programarReintento();
  }

  const sessionKey = `tema.${moduleId}.progress`;
  try {
    sessionStorage.setItem(sessionKey, JSON.stringify({
      moduleId,
      lessonId,
      status,
      score: validScore,
      seconds,
      updatedAt: new Date().toISOString()
    }));
  } catch (error) {
    console.warn("⚠️  No se pudo guardar en sessionStorage:", error);
  }
  // Antes devolvía undefined; ahora dice si quedó en el servidor o pendiente en el dispositivo
  return { estado: r.estado };
}

// ====================================
// API PÚBLICA - OBTENER MEJOR SCORE
// ====================================
export async function getBestScore(uid, moduleId, lessonId = null) {
  try {
    const progressId = lessonId ? `${moduleId}_${lessonId}` : moduleId;
    const progressRef = doc(db, "progreso_temas", `${uid}_${progressId}`);
    const progressSnap = await getDoc(progressRef);
    
    if (progressSnap.exists()) {
      const data = progressSnap.data();
      return data.bestScore || data.score || 0;
    }
    
    return 0;
  } catch (error) {
    console.error("❌ Error obteniendo best score:", error);
    return 0;
  }
}

// ====================================
// API PÚBLICA - LOGIN
// ====================================
export async function login(email, password) {
  authFlowInProgress = true;
  try {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    // Registra el ingreso: lastLogin, totalSesiones y documento en "sesiones"
    // (si el perfil no existe, lo crea)
    try {
      await ensureUserDoc(cred.user);
    } catch (error) {
      console.error("⚠️  Login OK pero no se pudo registrar la sesión:", error);
    }
    return cred;
  } finally {
    authFlowInProgress = false;
  }
}

// ====================================
// API PÚBLICA - RECUPERAR CONTRASEÑA
// ====================================
export function resetPassword(email) {
  return sendPasswordResetEmail(auth, (email || "").trim());
}

// ====================================
// API PÚBLICA - MENSAJES DE ERROR EN ESPAÑOL
// ====================================
const AUTH_ERRORS = {
  "auth/invalid-credential": "Email o contraseña incorrectos.",
  "auth/wrong-password": "Email o contraseña incorrectos.",
  "auth/user-not-found": "No hay ninguna cuenta con ese email.",
  "auth/invalid-email": "El formato del email no es válido.",
  "auth/missing-email": "Escribí tu email.",
  "auth/missing-password": "Escribí tu contraseña.",
  "auth/user-disabled": "Esta cuenta está deshabilitada. Consultá con el profesor.",
  "auth/too-many-requests": "Demasiados intentos. Esperá unos minutos y volvé a probar.",
  "auth/network-request-failed": "Sin conexión a internet. Revisá tu conexión y volvé a probar.",
  "auth/email-already-in-use": "Este email ya está registrado. Intentá con otro email o iniciá sesión.",
  "auth/weak-password": "La contraseña es muy débil. Usá al menos 6 caracteres."
};

export function authErrorMessage(error, fallback = "Ocurrió un error. Volvé a intentar.") {
  return AUTH_ERRORS[error?.code] || fallback;
}

// ====================================
// API PÚBLICA - LOGOUT
// ====================================
export async function logout() {
  if (auth.currentUser) {
    await registrarSesion(auth.currentUser.uid, 'logout');
  }
  await signOut(auth);
  clearLocalUserData();
}

// ====================================
// API PÚBLICA - GESTIÓN DE AVATAR
// ====================================
export async function lockAvatar(type, value = null) {
  const user = auth.currentUser;
  if (!user) throw new Error("No autenticado");

  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error("Perfil no encontrado.");

  const data = snap.data() || {};
  if (data.avatarType) {
    throw new Error("El avatar ya fue elegido y no se puede cambiar.");
  }

  await updateDoc(ref, {
    avatarType: type,
    avatarValue: value ?? null
  });

  await renderHeaderAvatar(user);
}

// ====================================
// API PÚBLICA - FUNCIONES ADMIN
// ====================================
export async function isCurrentUserAdmin() {
  const user = auth.currentUser;
  if (!user) return false;
  return user.email === ADMIN_EMAIL;
}

export async function getAllStudents() {
  if (!await isCurrentUserAdmin()) {
    throw new Error("Acceso denegado: Solo para administradores");
  }
  
  try {
    const studentsQuery = query(
      collection(db, "users"),
      where("role", "==", "student"),
      orderBy("apellidos")
    );
    
    const snapshot = await getDocs(studentsQuery);
    return snapshot.docs.map(d => ({
      id: d.id,
      ...d.data()
    }));
    
  } catch (error) {
    console.error("Error obteniendo estudiantes:", error);
    throw error;
  }
}

export async function getStudentProgress(studentId) {
  if (!await isCurrentUserAdmin()) {
    throw new Error("Acceso denegado: Solo para administradores");
  }
  
  try {
    const progressQuery = query(
      collection(db, "progreso_temas"),
      where("uid", "==", studentId)
    );
    
    const snapshot = await getDocs(progressQuery);
    return snapshot.docs.map(d => d.data());
    
  } catch (error) {
    console.error("Error obteniendo progreso:", error);
    throw error;
  }
}

// ====================================
// API PÚBLICA - REGISTRO DE ESTUDIANTE
// ====================================
export async function registerStudent(email, password, studentData) {
  console.log("🎓 Iniciando registro de estudiante...");
  
  const validationErrors = validateStudentData({ ...studentData, email });
  if (validationErrors.length > 0) {
    throw new Error(`Datos inválidos:\n${validationErrors.join('\n')}`);
  }
  
  const esDocente = isAdminEmail(email);
  const dni = normalizarDni(studentData.dni);

  // v1.7.0: antes de crear la cuenta, el DNI tiene que estar libre (y en la lista, si está cerrada)
  if (!esDocente) {
    const { data } = await llamar("dniConsultar", { dni });
    if (data?.estado === "usado") throw errorDni("dni/usado", data.email);
    if (data?.estado === "fuera_de_lista") throw errorDni("dni/fuera-de-lista");
  }

  authFlowInProgress = true;
  try {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);

    const fullName = `${studentData.nombres.trim()} ${studentData.apellidos.trim()}`;
    await updateProfile(user, { displayName: fullName });

    await ensureUserDoc(user, {
      nombres: studentData.nombres.trim(),
      apellidos: studentData.apellidos.trim(),
      fechaNacimiento: studentData.fechaNacimiento,
      nickname: studentData.nickname.trim()
    });

    // Vincula el DNI. Si falla (otro lo registró al mismo tiempo), la función borra la cuenta nueva
    if (!esDocente) {
      try {
        await llamar("dniVincular", { dni, nuevo: true });
      } catch (error) {
        await signOut(auth).catch(() => {});
        throw errorDesdeFuncion(error);
      }
    }

    console.log(`✅ Estudiante registrado exitosamente: ${email}`);
    return user;
    
  } catch (error) {
    console.error("Error en registro:", error);
    throw error;
  } finally {
    authFlowInProgress = false;
  }
}

// ====================================
// API PÚBLICA - DNI (v1.7.0)
// ====================================
const llamar = (nombre, datos) =>
  httpsCallable(getFunctions(app, "southamerica-east1"), nombre, { timeout: 60000 })(datos);

const MENSAJES_DNI = {
  "dni/usado": (email) => `Ese DNI ya tiene cuenta${email ? ` (${email})` : ""}. Si es tuya, recuperala con tu DNI.`,
  "dni/fuera-de-lista": () => "Tu DNI no está en la lista del curso: avisale al profesor.",
  "dni/invalido": () => "El DNI tiene que tener 7 u 8 números, sin puntos."
};

function errorDni(code, email = null) {
  const e = new Error(MENSAJES_DNI[code](email));
  e.code = code;
  e.email = email;
  return e;
}

// Error de una Cloud Function de DNI → error con código 'dni/…' cuando corresponde
function errorDesdeFuncion(error) {
  const motivo = error?.details?.motivo;
  if (motivo === "usado") return errorDni("dni/usado", error.details.email || null);
  if (motivo === "fuera_de_lista") return errorDni("dni/fuera-de-lista");
  const e = new Error(error?.message || "No se pudo guardar el DNI. Volvé a intentar.");
  e.code = error?.code || "dni/error";
  return e;
}

/**
 * Cuentas viejas (sin DNI): lo vincula una sola vez.
 * v1.8.0: si el perfil no tiene nombre y apellido, se pasan en `nombre` ({nombres, apellidos}) y se
 * guardan antes de vincular, así la lista del curso no queda con el DNI en lugar del nombre.
 */
export async function vincularDni(dniTexto, nombre = null) {
  const dni = normalizarDni(dniTexto);
  if (!dni) throw errorDni("dni/invalido");
  if (nombre) {
    const nombres = (nombre.nombres || "").trim().replace(/\s+/g, " ");
    const apellidos = (nombre.apellidos || "").trim().replace(/\s+/g, " ");
    if (nombres.length < 2 || apellidos.length < 2 || nombres.length > 60 || apellidos.length > 60) {
      const e = new Error("Escribí tu nombre y tu apellido.");
      e.code = "dni/nombre";
      throw e;
    }
    const user = auth.currentUser;
    const displayName = `${nombres} ${apellidos}`;
    await updateDoc(doc(db, "users", user.uid), { nombres, apellidos, displayName });
    await updateProfile(user, { displayName }).catch(() => {});
  }
  try {
    const { data } = await llamar("dniVincular", { dni });
    return data;
  } catch (error) {
    throw errorDesdeFuncion(error);
  }
}

/** true si el usuario actual es alumno y su perfil todavía no tiene DNI. */
export async function perfilSinDni() {
  const user = auth.currentUser;
  if (!user || isAdminEmail(user.email)) return false;
  const snap = await getDoc(doc(db, "users", user.uid));
  return !snap.exists() || !snap.data().dni;
}

/** true si el usuario actual es alumno y su perfil no tiene nombre o apellido (v1.8.0). */
export async function faltaNombre() {
  const user = auth.currentUser;
  if (!user || isAdminEmail(user.email)) return false;
  const snap = await getDoc(doc(db, "users", user.uid));
  const d = snap.exists() ? snap.data() : {};
  return !(d.nombres || "").trim() || !(d.apellidos || "").trim();
}

/** Email de nueva contraseña a la cuenta de ese DNI. Devuelve {enviado, email enmascarado}. */
export async function recuperarPorDni(dniTexto) {
  const dni = normalizarDni(dniTexto);
  if (!dni) throw errorDni("dni/invalido");
  const { data } = await llamar("dniRecuperar", { dni });
  return data || { enviado: false };
}

// ====================================
// API PÚBLICA - MIGRACIÓN
// ====================================
export async function migrateLocalProgressToFirebase() {
  const user = auth.currentUser;
  if (!user) return;
  
  console.log("🔄 Iniciando migración de progreso local a Firebase...");
  
  // Solo claves tema.<modulo>.<actividad> de actividades conocidas y con
  // "percentage" explícito (en sessionStorage "score" suele ser cantidad de
  // aciertos, no porcentaje, y no sirve para migrar)
  const ACTIVIDADES = ['quiz', 'caza', 'cruci', 'material', 'mapa', 'video'];
  
  try {
    const keys = [];
    for (let i = 0; i < sessionStorage.length; i++) keys.push(sessionStorage.key(i));
    
    for (const key of keys) {
      const [prefix, moduleId, lessonId, ...rest] = (key || '').split('.');
      if (prefix !== 'tema' || !moduleId || !ACTIVIDADES.includes(lessonId) || rest.length) continue;
      
      try {
        const data = JSON.parse(sessionStorage.getItem(key));
        const percentage = Number(data?.percentage);
        if (data?.syncedFromFirebase || !Number.isFinite(percentage) || percentage <= 0) continue;
        
        const activos = RELOJ_ACTIVO ? RELOJ_ACTIVO.segundos() : Infinity;
        await aplicarProgreso({
          uid: user.uid,
          moduleId,
          lessonId,
          status: percentage >= 100 ? "completed" : percentage >= 80 ? "approved" : "in_progress",
          score: percentage,
          seconds: Math.min(Math.round(data.timeSpent || data.seconds || 0) || 0, activos),
          metadata: { migratedFrom: 'sessionStorage' },
          attemptId: ATTEMPT_ID
        });
        
        console.log(`✅ Migrado: ${moduleId}/${lessonId} (${percentage}%)`);
      } catch (parseError) {
        console.warn(`Error migrando ${key}:`, parseError);
      }
    }
    
    console.log("🎉 Migración completada");
  } catch (error) {
    console.error("Error en migración:", error);
  }
}

// ====================================
// LISTENER DE AUTENTICACIÓN
// ====================================
onAuthStateChanged(auth, async (user) => {
  const userNameEl = document.querySelector("#userName");
  // Se toma al inicio: login()/registerStudent() ya crean/actualizan el perfil
  const flowActive = authFlowInProgress;
  
  if (user) {
    // Si en esta pestaña había otro usuario, limpiar su progreso local
    // ANTES de marcar data-logged (que dispara la migración a Firebase)
    try {
      const prevUid = sessionStorage.getItem("auth.uid");
      if (prevUid && prevUid !== user.uid) clearLocalUserData();
      sessionStorage.setItem("auth.uid", user.uid);
    } catch {}

    // ✅ ESTABLECER ATRIBUTO data-logged PARA CONTROLAR LA UI
    document.documentElement.setAttribute("data-logged", "1");
    
    // ✅ Verificar si el usuario tiene perfil en Firestore
    try {
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists() && !flowActive) {
        // Si no existe el perfil, crearlo (caso de usuario registrado antes de este sistema)
        await ensureUserDoc(user);
      }
      
      // Actualizar nombre de usuario en el header
      if (userNameEl) {
        const userData = userSnap.exists() ? userSnap.data() : {};
        const displayName = userData?.nickname || userData?.nombres || user.displayName || user.email;
        userNameEl.textContent = displayName;
      }
      
      // Renderizar avatar
      await renderHeaderAvatar(user);
      
      console.log(`✅ Usuario autenticado: ${user.email}`);
      
    } catch (error) {
      console.error("❌ Error obteniendo datos del usuario:", error);
      // En caso de error, mostrar al menos el email
      if (userNameEl) {
        userNameEl.textContent = user.email.split('@')[0];
      }
    }
    
  } else {
    // ✅ REMOVER ATRIBUTO data-logged CUANDO NO HAY USUARIO
    document.documentElement.removeAttribute("data-logged");
    
    // Limpiar UI
    if (userNameEl) userNameEl.textContent = "";
    
    console.log("🚪 Usuario desconectado");
  }
});

// ====================================
// 🎯 RESUMEN DE EXPORTS DISPONIBLES
// ====================================
// Configuración: app, auth, db
// Funciones Firebase re-exportadas: doc, getDoc, setDoc, updateDoc, serverTimestamp, collection, query, where, orderBy, limit, getDocs, onAuthStateChanged
// 
// Autenticación: login, logout, registerStudent
// DNI (v1.7.0): normalizarDni, vincularDni, perfilSinDni, recuperarPorDni; v1.8.0: faltaNombre
// 
// Datos de usuario: getCurrentUserData, getUserBirthDate, getUserDataByUid
// 
// Progreso: saveProgress, getBestScore, migrateLocalProgressToFirebase
// 
// Avatar: lockAvatar
// 
// Admin: isCurrentUserAdmin, getAllStudents, getStudentProgress