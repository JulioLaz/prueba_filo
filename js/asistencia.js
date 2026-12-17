/*
 * js/asistencia.js — página de asistencia (asistencia.html).
 *
 * Alumno:  «Esperando al profesor» hasta que el docente abre la asistencia; entonces escribe el
 *          número de 4 cifras (cuenta regresiva de 30 s, 3 intentos) y recibe la confirmación.
 *          Ve su asistencia y el porcentaje por trimestre (mínimo 80 %). Si su cuenta no tiene
 *          DNI, lo carga acá una sola vez.
 * Docente: abre o reabre (número nuevo y cuenta regresiva), ve en vivo los presentes contra la
 *          lista, anula o da el presente a mano (también en días anteriores), cierra (los que no
 *          marcaron quedan ausentes); lista del curso (pegar la oficial, agregar, quitar sin cuenta,
 *          cerrar o reabrir); calendario escolar; resumen por alumno con CSV; fin del ciclo.
 *
 * Lee Firestore en vivo (onSnapshot) y todo lo que cambia datos pasa por las Cloud Functions
 * asistenciaAlumno y asistenciaDocente (functions/asistencia.js): el número, el plazo, el curso y
 * la hora los valida y los pone el servidor. El número solo lo lee el docente.
 *
 * Versión: v1.1.0 (2026-12-17) — si el perfil no tiene nombre y apellido, se piden junto con el DNI
 * v1.0.0 (2026-12-16)
 */
import { app, auth, db, doc, getDoc, collection, query, where, getDocs, onAuthStateChanged, isCurrentUserAdmin, vincularDni } from "/prueba_filo/firebase.js";
import { onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-functions.js";

const ZONA = "America/Argentina/Buenos_Aires";
const MIN_PCT = 80;
const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

const fns = getFunctions(app, "southamerica-east1");
const fnAlumno = httpsCallable(fns, "asistenciaAlumno", { timeout: 30000 });
const fnDocente = httpsCallable(fns, "asistenciaDocente", { timeout: 310000 });

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ver = (el, si) => { if (el) el.hidden = !si; };

// ─────────────────────────── fechas y cálculos

let desfase = 0;   // hora del servidor − hora de este dispositivo (ms)
const ahoraServidor = () => Date.now() + desfase;
const fechaDe = (ms) => new Intl.DateTimeFormat("en-CA", { timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms));
const hoy = () => fechaDe(ahoraServidor());
const partes = (f) => f.split("-").map(Number);
const diaSemana = (f) => { const [y, m, d] = partes(f); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
const fechaCorta = (f) => { const [, m, d] = partes(f); return `${DIAS[diaSemana(f)]} ${d}/${m}`; };
const horaDe = (ts) => {
  const d = ts?.toDate ? ts.toDate() : (typeof ts === "number" ? new Date(ts) : null);
  return d ? d.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", timeZone: ZONA }) : "";
};

/** Presentes y total por trimestre del calendario; lo que cae fuera, aparte. */
function resumenPorTrimestre(registros, calendario) {
  const tris = (calendario?.trimestres || []).map((t) => ({ ...t, presentes: 0, total: 0 }));
  const fuera = { nombre: tris.length ? "Fuera de los trimestres" : "Todo el año", presentes: 0, total: 0 };
  registros.forEach((r) => {
    const g = tris.find((t) => r.fecha >= t.desde && r.fecha <= t.hasta) || fuera;
    g.total++;
    if (r.estado === "presente") g.presentes++;
  });
  const lista = [...tris];
  if (fuera.total || !tris.length) lista.push(fuera);
  return lista.map((g) => ({ ...g, pct: g.total ? Math.round((100 * g.presentes) / g.total) : null }));
}

// Lista pegada desde la planilla (igual que parsearLista de functions/asistencia.js)
const normalizarDni = (v) => { const s = String(v ?? "").replace(/[.\s-]/g, ""); return /^\d{7,8}$/.test(s) ? s : null; };
function parsearLista(texto) {
  const alumnos = []; const errores = []; const vistos = new Set();
  String(texto || "").split(/\r?\n/).forEach((linea, i) => {
    const t = linea.trim();
    if (!t) return;
    const m = t.match(/(?:^|[^\d.])(\d{1,2}\.?\d{3}\.?\d{3})(?![\d.]*\d)/);
    const dni = m ? normalizarDni(m[1]) : null;
    if (!dni) { if (!/dni/i.test(t)) errores.push(i + 1); return; }
    const nombre = t.replace(m[1], " ").replace(/[\t;]+/g, " ").replace(/^[\s,]+|[\s,]+$/g, "")
      .replace(/^\d{1,3}[.)-]?\s+/, "").replace(/\s+,/g, ",").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 80);
    if (!nombre || vistos.has(dni)) { errores.push(i + 1); return; }
    vistos.add(dni);
    alumnos.push({ dni, nombre });
  });
  return { alumnos, errores };
}

const celdaCSV = (v) => { const t = String(v ?? ""); return /[;"\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
function descargarCSV(nombre, filas) {
  const texto = "\uFEFF" + filas.map((f) => f.map(celdaCSV).join(";")).join("\r\n") + "\r\n";
  const url = URL.createObjectURL(new Blob([texto], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: nombre });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return nombre;
}

const mensajeError = (e, porDefecto = "No se pudo. Volvé a intentar.") => e?.message || porDefecto;
function mostrar(el, texto, ok = true) {
  el.textContent = texto || "";
  el.className = `msg ${texto ? (ok ? "ok" : "bad") : ""}`;
}

async function leerConfig() {
  const s = await getDoc(doc(db, "curso_config", "general"));
  const d = s.exists() ? s.data() : {};
  return { curso: d.curso || "6to A", listaCerrada: !!d.listaCerrada, calendario: d.calendario || { trimestres: [], sinClase: [] } };
}

async function sincronizarHora() {
  try {
    const antes = Date.now();
    const { data } = await fnAlumno({ accion: "estado" });
    if (data?.ahora) desfase = data.ahora - Math.round((antes + Date.now()) / 2);
  } catch (e) { console.warn("No se pudo leer la hora del servidor:", e); }
}

// ═══════════════════════════ ALUMNO

const A = { uid: null, dni: null, estado: {}, registros: [], config: null, modo: "", intentos: null, enviando: false };

function pintarEstadoAlumno() {
  const card = $("cardEstado");
  const ahora = ahoraServidor();
  const fecha = fechaDe(ahora);
  const e = A.estado || {};
  const presenteHoy = A.registros.find((r) => r.fecha === fecha && r.estado === "presente");
  let modo;
  if (!A.dni) modo = "sinDni";
  else if (presenteHoy) modo = "presente";
  else if (e.abierta && e.fecha === fecha && ahora <= e.vence) modo = `abierta-${e.ronda}`;
  else if (e.abierta && e.fecha === fecha) modo = "vencida";
  else modo = "esperando";

  if (modo !== A.modo) {
    A.modo = modo;
    if (modo === "sinDni") {
      card.innerHTML = `<div class="grande espera">Falta tu DNI</div><p class="sub">Cargalo arriba para poder dar el presente.</p>`;
    } else if (modo === "presente") {
      card.innerHTML = `<div class="grande presente">Presente</div><p class="sub">Registrado hoy${presenteHoy.hora ? ` a las ${esc(horaDe(presenteHoy.hora))}` : ""}.</p>`;
    } else if (modo === "vencida") {
      card.innerHTML = `<div class="grande espera">Se terminó el tiempo</div><p class="sub">Si llegaste tarde, avisale al profesor: puede volver a abrir la asistencia con otro número.</p>`;
    } else if (modo === "esperando") {
      card.innerHTML = `<div class="grande espera"><span class="punto"></span>Esperando al profesor</div><p class="sub">Cuando abra la asistencia vas a poder escribir el número que dice en clase.</p>`;
    } else {
      A.intentos = null;
      card.innerHTML = `
        <div class="sub">Escribí el número que dijo el profesor</div>
        <div class="cuenta" id="cuentaAlumno"></div>
        <form class="fila" id="formNumero" style="justify-content:center">
          <input id="numeroAlumno" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="Número de 4 cifras">
          <button type="submit" class="btn-violeta" id="btnEnviar">Enviar</button>
        </form>
        <div class="msg" id="msgNumero"></div>`;
      $("formNumero").addEventListener("submit", enviarNumero);
      $("numeroAlumno").focus();
    }
  }
  if (modo.startsWith("abierta")) {
    const seg = Math.max(0, Math.ceil((e.vence - ahora) / 1000));
    $("cuentaAlumno").textContent = `${seg} s`;
  }
}

async function enviarNumero(ev) {
  ev.preventDefault();
  if (A.enviando) return;
  const input = $("numeroAlumno");
  const msg = $("msgNumero");
  const numero = input.value.trim();
  if (!/^\d{4}$/.test(numero)) { mostrar(msg, "Son 4 números.", false); return; }
  A.enviando = true;
  $("btnEnviar").disabled = true;
  try {
    const { data } = await fnAlumno({ accion: "marcar", numero });
    if (data?.ok) {
      if (!A.registros.some((r) => r.fecha === hoy() && r.estado === "presente")) {
        A.registros.push({ fecha: hoy(), estado: "presente", hora: data.hora || ahoraServidor() });
      }
      pintarEstadoAlumno();
      pintarResumenAlumno();
    } else {
      const q = data?.quedan ?? 0;
      mostrar(msg, q > 0 ? `Ese no es el número. Te ${q === 1 ? "queda 1 intento" : `quedan ${q} intentos`}.` : "Ese no es el número. Ya no te quedan intentos: avisale al profesor.", false);
      input.value = "";
      if (q === 0) { input.disabled = true; }
      else input.focus();
    }
  } catch (e) {
    mostrar(msg, mensajeError(e), false);
    if (e?.details?.motivo === "intentos") input.disabled = true;
  } finally {
    A.enviando = false;
    const b = $("btnEnviar");
    if (b) b.disabled = !!$("numeroAlumno")?.disabled;
  }
}

function pintarResumenAlumno() {
  const regs = [...A.registros].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const res = resumenPorTrimestre(regs, A.config?.calendario);
  $("miResumen").innerHTML = regs.length ? res.map((g) => `
    <div class="tri">
      <div class="l">${esc(g.nombre)}</div>
      <div class="pct ${g.pct === null ? "" : g.pct >= MIN_PCT ? "ok" : "bad"}">${g.pct === null ? "—" : `${g.pct} %`}</div>
      <div class="l">${g.presentes} de ${g.total} clases${g.pct !== null && g.pct < MIN_PCT ? " · por debajo del 80 %" : ""}</div>
    </div>`).join("") : `<p class="sub">Todavía no hay clases con asistencia.</p>`;
  $("misDias").innerHTML = regs.map((r) => `<span class="chip ${r.estado === "presente" ? "ok" : "bad"}" title="${esc(r.fecha)}">${esc(fechaCorta(r.fecha))} · ${r.estado === "presente" ? "P" : "A"}</span>`).join("");
}

async function iniciarAlumno(user) {
  ver($("vistaAlumno"), true);
  A.uid = user.uid;
  const [perfil, config] = await Promise.all([getDoc(doc(db, "users", user.uid)), leerConfig(), sincronizarHora()]);
  const p = perfil.exists() ? perfil.data() : {};
  A.dni = p.dni || null;
  A.config = config;
  $("subtitulo").textContent = `${config.curso} · ${p.nombreLista || [p.nombres, p.apellidos].filter(Boolean).join(" ") || user.email || ""}`;
  ver($("cardDni"), !A.dni);
  // Perfil sin nombre o apellido: se piden junto con el DNI (v1.1.0)
  const pideNombre = !A.dni && (!(p.nombres || "").trim() || !(p.apellidos || "").trim());
  ver($("dniNombresAlu"), pideNombre);
  ver($("dniApellidosAlu"), pideNombre);
  $("formDni").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    try {
      const r = await vincularDni($("dniAlumno").value,
        pideNombre ? { nombres: $("dniNombresAlu").value, apellidos: $("dniApellidosAlu").value } : null);
      A.dni = r?.dni || normalizarDni($("dniAlumno").value);
      ver($("cardDni"), false);
      pintarEstadoAlumno();
    } catch (e) { mostrar($("msgDni"), mensajeError(e), false); }
  });

  onSnapshot(doc(db, "asistencia_estado", "actual"), (s) => { A.estado = s.exists() ? s.data() : {}; pintarEstadoAlumno(); },
    (e) => console.warn("estado:", e));
  onSnapshot(query(collection(db, "asistencias"), where("uid", "==", user.uid)), (s) => {
    A.registros = s.docs.map((d) => d.data());
    pintarEstadoAlumno();
    pintarResumenAlumno();
  }, (e) => console.warn("asistencias:", e));
  pintarEstadoAlumno();
  pintarResumenAlumno();
  setInterval(pintarEstadoAlumno, 250);
}

// ═══════════════════════════ DOCENTE

const D = { padron: new Map(), dias: new Map(), registros: new Map(), estado: {}, secreto: null, config: null,
  dia: null, cortarRegistros: null, cortarSecreto: null, sinClase: [] };

const llamarDocente = async (datos) => (await fnDocente(datos)).data;

function pintarTablero() {
  const fecha = hoy();
  const diaHoy = D.dias.get(fecha);
  $("btnAbrir").textContent = diaHoy?.rondas ? "Reabrir con otro número" : "Abrir asistencia";
  const sel = D.dias.get(D.dia);
  $("btnCerrar").disabled = !sel || sel.cerrada;
  $("btnCerrar").textContent = D.dia && D.dia !== fecha ? `Cerrar el ${fechaCorta(D.dia)}` : "Cerrar asistencia";

  const e = D.estado || {};
  const abierta = e.abierta && e.fecha === fecha && D.secreto?.fecha === fecha;
  ver($("numeroBox"), !!abierta);
  if (abierta) {
    $("numeroDocente").textContent = D.secreto.numero;
    const seg = Math.ceil((D.secreto.vence - ahoraServidor()) / 1000);
    $("cuentaDocente").textContent = seg > 0 ? `Ronda ${D.secreto.ronda} · quedan ${seg} s` : `Ronda ${D.secreto.ronda} · tiempo terminado: podés reabrir con otro número o cerrar`;
    $("numeroDocente").style.opacity = seg > 0 ? "1" : ".45";
  }
  let aviso = "";
  if (diaSemana(fecha) !== 3) aviso = "Hoy no es miércoles.";
  if ((D.config?.calendario?.sinClase || []).includes(fecha)) aviso = "Hoy figura como día sin clase en el calendario.";
  $("hoyDocente").textContent = `Hoy: ${fechaCorta(fecha)}${aviso ? ` · ${aviso}` : ""}`;
}

function pintarDia() {
  const filtro = $("buscarAlumno").value.trim().toLowerCase();
  const sel = D.dias.get(D.dia);
  const filas = [...D.padron.values()];
  D.registros.forEach((r, dni) => { if (!D.padron.has(dni)) filas.push({ dni, nombre: r.nombre, uid: r.uid, quitado: true }); });
  filas.sort((a, b) => (a.nombre || "").localeCompare(b.nombre || "", "es"));
  const presentes = [...D.registros.values()].filter((r) => r.estado === "presente").length;
  $("totPresentes").textContent = presentes;
  $("totLista").textContent = D.padron.size;
  const aviso = sel ? "" : `<tr><td colspan="4" class="sub">Todavía no se tomó asistencia este día.</td></tr>`;
  $("tablaDia").innerHTML = aviso + filas.filter((p) => !filtro || `${p.nombre} ${p.dni}`.toLowerCase().includes(filtro)).map((p) => {
      const r = D.registros.get(p.dni);
      const estado = r?.estado === "presente"
        ? `<span class="chip ok">Presente${r.hora ? ` ${esc(horaDe(r.hora))}` : ""}${r.origen === "docente" ? " (a mano)" : ""}</span>`
        : r?.estado === "ausente" || sel?.cerrada ? `<span class="chip bad">Ausente</span>` : `<span class="chip">—</span>`;
      const boton = r?.estado === "presente"
        ? `<button type="button" data-marcar="ausente" data-dni="${esc(p.dni)}">Anular</button>`
        : `<button type="button" data-marcar="presente" data-dni="${esc(p.dni)}">Dar presente</button>`;
      return `<tr><td>${esc(p.nombre)}${p.uid ? "" : ' <span class="chip">sin cuenta</span>'}</td><td class="ocultar-movil">${esc(p.dni)}</td><td>${estado}</td><td>${p.quitado || !sel ? "" : boton}</td></tr>`;
    }).join("") || `<tr><td colspan="4" class="aviso">La lista del curso está vacía.</td></tr>`;
}

function pintarDias() {
  const fechas = [...D.dias.keys()].sort().reverse();
  if (!D.dia) D.dia = hoy();
  const opciones = new Set([hoy(), ...fechas]);
  $("selDia").innerHTML = [...opciones].sort().reverse().map((f) => {
    const d = D.dias.get(f);
    const extra = !d ? " (sin tomar)" : d.cerrada ? ` · ${d.presentes ?? 0} P / ${d.ausentes ?? 0} A` : " · abierta";
    return `<option value="${f}">${fechaCorta(f)}${f === hoy() ? " (hoy)" : ""}${extra}</option>`;
  }).join("");
  $("selDia").value = D.dia;
}

function escucharDia(fecha) {
  D.dia = fecha;
  D.cortarRegistros?.();
  D.registros = new Map();
  D.cortarRegistros = onSnapshot(query(collection(db, "asistencias"), where("fecha", "==", fecha)), (s) => {
    D.registros = new Map(s.docs.map((d) => [d.data().dni, d.data()]));
    pintarDia();
  }, (e) => console.warn("asistencias del día:", e));
  pintarTablero();
  pintarDia();
}

function pintarLista() {
  const cerrada = !!D.config?.listaCerrada;
  $("estadoLista").textContent = cerrada ? "Lista cerrada" : "Lista abierta";
  $("estadoLista").className = `chip ${cerrada ? "bad" : "ok"}`;
  $("btnLista").textContent = cerrada ? "Reabrir lista" : "Cerrar lista";
  $("ayudaLista").textContent = cerrada
    ? "Solo se pueden registrar los DNI de la lista que todavía no tienen cuenta. Los demás ven «Tu DNI no está en la lista del curso: avisale al profesor»."
    : "Cualquier alumno con un DNI válido que no esté usado puede registrarse y queda en la lista. Cuando esté completa, cerrala.";
  const filas = [...D.padron.values()].sort((a, b) => (a.nombre || "").localeCompare(b.nombre || "", "es"));
  $("tablaLista").innerHTML = filas.map((p) => `<tr><td>${esc(p.nombre)}</td><td>${esc(p.dni)}</td>
    <td>${p.uid ? '<span class="chip ok">Sí</span>' : '<span class="chip">No</span>'}</td>
    <td>${p.uid ? "" : `<button type="button" data-quitar="${esc(p.dni)}">Quitar</button>`}</td></tr>`).join("") ||
    `<tr><td colspan="4" class="aviso">Todavía no hay alumnos en la lista.</td></tr>`;
}

function pintarCalendario() {
  const cal = D.config?.calendario || {};
  $("cursoNombre").value = D.config?.curso || "6to A";
  const tris = [...(cal.trimestres || [])];
  while (tris.length < 3) tris.push({ nombre: `${tris.length + 1}.º trimestre`, desde: "", hasta: "" });
  $("trimestresEdit").innerHTML = tris.map((t, i) => `
    <div class="tri-edit" data-tri="${i}">
      <input data-campo="nombre" value="${esc(t.nombre)}" maxlength="30" aria-label="Nombre del trimestre">
      <input type="date" data-campo="desde" value="${esc(t.desde)}" aria-label="Inicio">
      <input type="date" data-campo="hasta" value="${esc(t.hasta)}" aria-label="Fin">
    </div>`).join("");
  D.sinClase = [...(cal.sinClase || [])];
  pintarSinClase();
}

function pintarSinClase() {
  $("sinClaseLista").innerHTML = D.sinClase.length ? D.sinClase.map((f) =>
    `<span class="chip">${esc(fechaCorta(f))} <button type="button" data-sinclase="${esc(f)}" aria-label="Quitar ${esc(f)}" style="padding:0 6px;margin-left:4px">Quitar</button></span>`).join("")
    : '<span class="sub">Ninguno.</span>';
}

async function todasLasAsistencias() {
  const s = await getDocs(collection(db, "asistencias"));
  return s.docs.map((d) => d.data());
}

async function pintarResumenDocente() {
  const regs = await todasLasAsistencias();
  const cal = D.config?.calendario;
  const porDni = new Map();
  regs.forEach((r) => { if (!porDni.has(r.dni)) porDni.set(r.dni, []); porDni.get(r.dni).push(r); });
  const alumnos = [...D.padron.values()].sort((a, b) => (a.nombre || "").localeCompare(b.nombre || "", "es"));
  const columnas = resumenPorTrimestre([], cal).map((g) => g.nombre);
  if (regs.some((r) => !(cal?.trimestres || []).some((t) => r.fecha >= t.desde && r.fecha <= t.hasta)) && cal?.trimestres?.length) columnas.push("Fuera de los trimestres");
  $("resumenDocente").innerHTML = `<table><thead><tr><th>Alumno</th>${columnas.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>` +
    alumnos.map((p) => {
      const res = resumenPorTrimestre(porDni.get(p.dni) || [], cal);
      return `<tr><td>${esc(p.nombre)}</td>${columnas.map((c) => {
        const g = res.find((x) => x.nombre === c);
        return `<td>${!g || g.pct === null ? "—" : `<span class="chip ${g.pct >= MIN_PCT ? "ok" : "bad"}">${g.pct} %</span> <span class="sub">${g.presentes}/${g.total}</span>`}</td>`;
      }).join("")}</tr>`;
    }).join("") + "</tbody></table>";
  return regs;
}

function respaldoAsistencia(regs) {
  const filas = [["dni", "alumno", "fecha", "estado", "hora", "origen"]];
  [...regs].sort((a, b) => (a.nombre || "").localeCompare(b.nombre || "", "es") || a.fecha.localeCompare(b.fecha))
    .forEach((r) => filas.push([r.dni, r.nombre, r.fecha, r.estado, horaDe(r.hora), r.origen || ""]));
  [...D.padron.values()].filter((p) => !regs.some((r) => r.dni === p.dni)).forEach((p) => filas.push([p.dni, p.nombre, "", "", "", ""]));
  return descargarCSV(`asistencia_${hoy()}_${(D.config?.curso || "curso").normalize("NFD").replace(/[^A-Za-z0-9]/g, "")}.csv`, filas);
}

async function iniciarDocente() {
  ver($("vistaDocente"), true);
  await sincronizarHora();
  D.config = await leerConfig();
  $("subtitulo").textContent = `${D.config.curso} · Vista docente`;
  pintarCalendario();

  onSnapshot(doc(db, "curso_config", "general"), (s) => {
    const d = s.exists() ? s.data() : {};
    const antes = JSON.stringify(D.config?.calendario || {});
    D.config = { curso: d.curso || "6to A", listaCerrada: !!d.listaCerrada, calendario: d.calendario || { trimestres: [], sinClase: [] } };
    $("subtitulo").textContent = `${D.config.curso} · Vista docente`;
    pintarLista();
    if (JSON.stringify(D.config.calendario) !== antes) pintarCalendario();
    pintarTablero();
  });
  onSnapshot(collection(db, "padron"), (s) => {
    D.padron = new Map(s.docs.map((d) => [d.id, d.data()]));
    pintarLista();
    pintarDia();
  }, (e) => console.warn("padrón:", e));
  onSnapshot(collection(db, "asistencia_dias"), (s) => {
    D.dias = new Map(s.docs.map((d) => [d.id, d.data()]));
    const antes = D.dia;
    pintarDias();
    if (D.dia !== antes || !D.cortarRegistros) escucharDia(D.dia);
    else { pintarTablero(); pintarDia(); }
  }, (e) => console.warn("días:", e));
  onSnapshot(doc(db, "asistencia_estado", "actual"), (s) => { D.estado = s.exists() ? s.data() : {}; pintarTablero(); });
  D.cortarSecreto = onSnapshot(doc(db, "asistencia_secreto", hoy()), (s) => { D.secreto = s.exists() ? s.data() : null; pintarTablero(); },
    (e) => console.warn("número:", e));
  setInterval(pintarTablero, 250);

  $("selDia").addEventListener("change", () => escucharDia($("selDia").value));
  $("buscarAlumno").addEventListener("input", pintarDia);

  $("btnAbrir").addEventListener("click", async () => {
    const b = $("btnAbrir");
    b.disabled = true;
    mostrar($("msgDocente"), "");
    try {
      const r = await llamarDocente({ accion: "abrir" });
      if (r?.ahora) desfase = r.ahora - Date.now();
      D.secreto = { fecha: r.fecha, numero: r.numero, ronda: r.ronda, vence: r.vence };
      D.estado = { abierta: true, fecha: r.fecha, ronda: r.ronda, vence: r.vence };
      if (D.dia !== r.fecha) escucharDia(r.fecha);
      pintarTablero();
    } catch (e) { mostrar($("msgDocente"), mensajeError(e), false); }
    finally { b.disabled = false; }
  });

  $("btnCerrar").addEventListener("click", async () => {
    const fecha = D.dia;
    if (!confirm(`Cerrar la asistencia del ${fechaCorta(fecha)}: los que no marcaron quedan ausentes. Después podés corregir a mano.`)) return;
    const b = $("btnCerrar");
    b.disabled = true;
    try {
      const r = await llamarDocente({ accion: "cerrar", fecha });
      mostrar($("msgDocente"), `Asistencia cerrada: ${r.presentes} presentes y ${r.ausentes} ausentes.`);
    } catch (e) { mostrar($("msgDocente"), mensajeError(e), false); b.disabled = false; }
  });

  $("tablaDia").addEventListener("click", async (ev) => {
    const b = ev.target.closest("button[data-marcar]");
    if (!b) return;
    b.disabled = true;
    try {
      await llamarDocente({ accion: "marcar", fecha: D.dia, dni: b.dataset.dni, estado: b.dataset.marcar });
    } catch (e) { mostrar($("msgDocente"), mensajeError(e), false); b.disabled = false; }
  });

  // Lista del curso
  $("btnLista").addEventListener("click", async () => {
    const cerrar = !D.config?.listaCerrada;
    if (cerrar && !confirm("Cerrar la lista: desde ahora solo se registran los DNI que están en la lista. ¿Seguir?")) return;
    try { await llamarDocente({ accion: "configurar", listaCerrada: cerrar }); mostrar($("msgLista"), cerrar ? "Lista cerrada." : "Lista abierta."); }
    catch (e) { mostrar($("msgLista"), mensajeError(e), false); }
  });
  $("textoLista").addEventListener("input", () => {
    const { alumnos, errores } = parsearLista($("textoLista").value);
    $("previaLista").textContent = $("textoLista").value.trim()
      ? `${alumnos.length} alumnos listos${errores.length ? ` · revisá ${errores.length === 1 ? "la línea" : "las líneas"} ${errores.slice(0, 8).join(", ")}${errores.length > 8 ? "…" : ""}` : ""}` : "";
  });
  $("btnCargarLista").addEventListener("click", async () => {
    const { alumnos, errores } = parsearLista($("textoLista").value);
    if (!alumnos.length) { mostrar($("msgLista"), "No encontré alumnos: cada línea necesita el DNI y el apellido y nombre.", false); return; }
    if (errores.length && !confirm(`Hay ${errores.length} líneas que no se pueden leer (${errores.slice(0, 8).join(", ")}). ¿Cargar igual los ${alumnos.length} alumnos?`)) return;
    try {
      const r = await llamarDocente({ accion: "padronCargar", alumnos });
      mostrar($("msgLista"), `Lista cargada: ${r.nuevos} nuevos y ${r.actualizados} actualizados.`);
      $("textoLista").value = "";
      $("previaLista").textContent = "";
    } catch (e) { mostrar($("msgLista"), mensajeError(e), false); }
  });
  $("formAgregar").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const dni = normalizarDni($("agregarDni").value);
    const nombre = $("agregarNombre").value.trim();
    if (!dni || !nombre) { mostrar($("msgLista"), "Escribí el DNI (7 u 8 números) y el apellido y nombre.", false); return; }
    try {
      await llamarDocente({ accion: "padronCargar", alumnos: [{ dni, nombre }] });
      mostrar($("msgLista"), `${nombre} quedó en la lista.`);
      $("agregarDni").value = ""; $("agregarNombre").value = "";
    } catch (e) { mostrar($("msgLista"), mensajeError(e), false); }
  });
  $("tablaLista").addEventListener("click", async (ev) => {
    const b = ev.target.closest("button[data-quitar]");
    if (!b) return;
    const p = D.padron.get(b.dataset.quitar);
    if (!confirm(`Quitar a ${p?.nombre || b.dataset.quitar} de la lista (y su asistencia)?`)) return;
    try { await llamarDocente({ accion: "padronQuitar", dni: b.dataset.quitar }); }
    catch (e) { mostrar($("msgLista"), mensajeError(e), false); }
  });

  // Calendario
  $("btnSinClase").addEventListener("click", () => {
    const f = $("sinClaseFecha").value;
    if (!f || D.sinClase.includes(f)) return;
    D.sinClase = [...D.sinClase, f].sort();
    $("sinClaseFecha").value = "";
    pintarSinClase();
  });
  $("sinClaseLista").addEventListener("click", (ev) => {
    const b = ev.target.closest("button[data-sinclase]");
    if (!b) return;
    D.sinClase = D.sinClase.filter((f) => f !== b.dataset.sinclase);
    pintarSinClase();
  });
  $("btnGuardarCal").addEventListener("click", async () => {
    const trimestres = [...document.querySelectorAll("#trimestresEdit [data-tri]")].map((row) => {
      const v = (c) => row.querySelector(`[data-campo="${c}"]`).value.trim();
      return { nombre: v("nombre"), desde: v("desde"), hasta: v("hasta") };
    }).filter((t) => t.desde || t.hasta);
    try {
      await llamarDocente({ accion: "configurar", curso: $("cursoNombre").value, calendario: { trimestres, sinClase: D.sinClase } });
      mostrar($("msgCal"), "Calendario guardado.");
    } catch (e) { mostrar($("msgCal"), mensajeError(e), false); }
  });

  // Resumen y respaldo
  $("btnResumen").addEventListener("click", () => pintarResumenDocente().catch((e) => { $("resumenDocente").textContent = mensajeError(e); }));
  $("cardResumen").addEventListener("toggle", () => { if ($("cardResumen").open) $("btnResumen").click(); });
  $("btnRespaldo").addEventListener("click", async () => { respaldoAsistencia(await todasLasAsistencias()); });

  // Fin del ciclo
  $("btnFinCiclo").addEventListener("click", async () => {
    const regs = await todasLasAsistencias();
    const archivo = respaldoAsistencia(regs);
    if (!confirm(`Se descargó el respaldo (${archivo}).\n\nBorrar toda la asistencia (${regs.length} registros), la lista del curso (${D.padron.size} alumnos) y los DNI. No se puede deshacer.`)) {
      mostrar($("msgFin"), "Cancelado: no se borró nada (el respaldo quedó descargado).", false); return;
    }
    if ((prompt("Para confirmar, escribí BORRAR") || "").trim().toUpperCase() !== "BORRAR") {
      mostrar($("msgFin"), "Cancelado: no se borró nada (el respaldo quedó descargado).", false); return;
    }
    try {
      const r = await llamarDocente({ accion: "finCiclo", confirmar: "BORRAR" });
      mostrar($("msgFin"), `Listo: se borraron ${r.borrados?.asistencias ?? 0} registros de asistencia y ${r.borrados?.padron ?? 0} alumnos de la lista.`);
    } catch (e) { mostrar($("msgFin"), mensajeError(e), false); }
  });
}

// ═══════════════════════════ inicio

let iniciado = false;
onAuthStateChanged(auth, async (user) => {
  if (iniciado) return;
  if (!user) {
    $("subtitulo").textContent = "Sin sesión";
    ver($("sinSesion"), true);
    return;
  }
  iniciado = true;
  ver($("sinSesion"), false);
  try {
    if (await isCurrentUserAdmin()) await iniciarDocente();
    else await iniciarAlumno(user);
  } catch (e) {
    console.error("Error iniciando la asistencia:", e);
    $("subtitulo").textContent = "No se pudo cargar la asistencia. Recargá la página.";
  }
});

// Para las pruebas
window.__asistencia = { resumenPorTrimestre, parsearLista, fechaCorta };
