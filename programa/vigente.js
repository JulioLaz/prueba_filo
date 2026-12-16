/*
 * programa/vigente.js — año del programa vigente: el único dato que hay que cambiar cada año.
 *
 * Lo usan el botón «Programa AAAA» del inicio (index.html), la página programa.html (título,
 * cabecera, «Año», fundamentación, taller y el PDF que baja «Descargar PDF») y el generador
 * del PDF (tools/programa/generar_pdf.mjs), que guarda programa/programa_filosofia_AAAA.pdf
 * y borra los de años anteriores. Se publica solo el programa vigente.
 * Al cambiar el año: editar esta línea, correr node tools/programa/generar_pdf.mjs y subir.
 *
 * Versión: v1.0.0 (2026-12-16)
 */
window.PROGRAMA_VIGENTE = { anio: 2027 };
