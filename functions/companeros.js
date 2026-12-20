/**
 * functions/companeros.js — Compañeros del curso para el short filosófico en grupo.
 *
 * companerosCurso: devuelve {curso, companeros: [{uid, nombre}]} con los alumnos del mismo curso
 * que quien llama (sin él), ordenados por apellido («Pérez, Ana»). Solo nombre y apellido: nada de
 * email, DNI ni progreso. La hace la función porque las reglas no dejan que un alumno lea perfiles
 * ajenos. El docente (en «Vista: Como alumno») recibe todos los alumnos, con su curso al lado.
 * Lo usa short.html para el selector «Compañeros del grupo».
 *
 * Versión: v1.0.0 (2026-12-20)
 */
"use strict";

const MAX_ALUMNOS = 300;

function crearCompaneros({db, HttpsError, esAdmin}) {
  const nombreDe = (u) => {
    const ap = String(u.apellidos || "").trim();
    const no = String(u.nombres || "").trim();
    return ap && no ? `${ap}, ${no}` : ap || no;
  };

  async function companerosCurso(request) {
    const uid = request.auth?.uid;
    if (!uid) throw new HttpsError("unauthenticated", "Iniciá sesión para ver a tus compañeros.");
    const admin = esAdmin(request.auth);
    let q = db.collection("users").where("role", "==", "student");
    let curso = "";
    if (!admin) {
      const yo = await db.collection("users").doc(uid).get();
      curso = yo.exists ? String(yo.data().curso || "").trim() : "";
      if (!curso) return {curso: "", companeros: []};
      q = q.where("curso", "==", curso);
    }
    const snap = await q.limit(MAX_ALUMNOS).get();
    const companeros = snap.docs
      .filter((d) => d.id !== uid)
      .map((d) => {
        const u = d.data();
        const nombre = nombreDe(u);
        return nombre ? {uid: d.id, nombre: admin && u.curso ? `${nombre} (${u.curso})` : nombre} : null;
      })
      .filter(Boolean)
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    return {curso, companeros};
  }

  return {companerosCurso};
}

module.exports = {crearCompaneros};
