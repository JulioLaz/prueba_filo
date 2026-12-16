/**
 * functions/dialogo_proyecto.js — «Diálogo para tu proyecto»: datos, validaciones y prompts.
 *
 * Lo usa la Cloud Function dialogoProyecto (functions/index.js). Acá solo hay funciones puras
 * (sin Firebase), para poder probarlas desde la PC con node.
 *
 * El alumno (o el grupo) elige proyecto (t2 Detective filosófico, t3 Proyecto Final), caso o
 * tema, pregunta, postura (opcional), etapa del trabajo y con quién hablar:
 *   - "tutor": Sócrates, que solo pregunta y presenta a los pensadores de la guía;
 *   - <tema>: el pensador de ese tema, armado con su ficha del examen (themes/<tema>/examen.json:
 *     filosofo, intro, conceptosClave y el resumen de cada eje). No hace falta un prompt por filósofo.
 * Reglas: la IA no escribe el trabajo ni da textos para copiar, responde corto y en voseo, no
 * inventa citas textuales y siempre termina con una pregunta.
 *
 * Versión: v1.0.0 (2026-12-16)
 */

const MAX_INTERCAMBIOS = 8;          // respuestas del alumno por diálogo
const LIMITE_DIARIO = 3;             // diálogos nuevos por alumno y por día (el docente no tiene límite)
const MIN_CARACTERES = 10;
const MAX_CARACTERES = 1000;
const MINUTOS_EN_CURSO = 120;        // pasado este tiempo sin actividad, ya no se retoma

const PROYECTOS_DIALOGO = {
  t2: {
    nombre: "Detective filosófico (Unidad II: Antropología Filosófica)",
    casos: ["cuerpo_alma", "libertad_destino", "trabajo_tecnica", "que_nos_hace_humanos", "individuo_sociedad"],
  },
  t3: {
    nombre: "Proyecto Final (Unidad III: las grandes preguntas)",
    casos: ["dios", "sentido"],
  },
};

const ETAPAS = {
  pregunta: {
    nombre: "Entender y afinar la pregunta",
    objetivo: "que el grupo entienda bien la pregunta, qué está en juego y la diga con sus palabras, más precisa",
  },
  investigacion: {
    nombre: "Investigar a los pensadores",
    objetivo: "que el grupo entienda qué sostiene cada pensador y por qué, y lo pueda explicar con un ejemplo propio",
  },
  hipotesis: {
    nombre: "Formular la hipótesis",
    objetivo: "que el grupo llegue a SU hipótesis: una respuesta clara a la pregunta, con su porqué, que se pueda discutir",
  },
  argumentos: {
    nombre: "Argumentos y objeciones",
    objetivo: "que el grupo ponga a prueba sus argumentos, detecte falacias y prepare la réplica a las objeciones más fuertes",
  },
  exposicion: {
    nombre: "Afiche y exposición",
    objetivo: "que el grupo ensaye las preguntas difíciles que puede hacerle el curso y practique respuestas claras y breves",
  },
};

const cad = (v, max) => (typeof v === "string" ? v.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().slice(0, max) : "");

/**
 * Valida y limpia lo que manda la página al iniciar. Devuelve {ctx} o {error}.
 * ctx: proyecto, caso, casoTitulo, pregunta, postura, etapa, personaje, lado, autores.
 */
function validarInicio(data = {}) {
  const proyecto = PROYECTOS_DIALOGO[data.proyecto];
  if (!proyecto) return {error: "Proyecto inválido"};
  if (!proyecto.casos.includes(data.caso)) return {error: "Caso o tema inválido para ese proyecto"};
  if (!ETAPAS[data.etapa]) return {error: "Etapa inválida"};
  const pregunta = cad(data.pregunta, 300);
  if (pregunta.length < 8) return {error: "Falta la pregunta del proyecto"};
  const personaje = data.personaje === "tutor" ? "tutor" : (typeof data.personaje === "string" && /^[a-z0-9_]+$/.test(data.personaje) ? data.personaje : "");
  if (!personaje) return {error: "Personaje inválido"};
  const autores = (Array.isArray(data.autores) ? data.autores : []).slice(0, 10).map((a) => ({
    nombre: cad(a?.nombre, 60), idea: cad(a?.idea, 260), lado: ["propia", "contraria"].includes(a?.lado) ? a.lado : "",
  })).filter((a) => a.nombre);
  return {
    ctx: {
      proyecto: data.proyecto, proyectoNombre: proyecto.nombre,
      caso: data.caso, casoTitulo: cad(data.casoTitulo, 120) || data.caso,
      pregunta, postura: cad(data.postura, 400),
      etapa: data.etapa, personaje,
      lado: ["propia", "contraria"].includes(data.lado) ? data.lado : "",
      autores,
    },
  };
}

function validarMensaje(mensaje) {
  if (typeof mensaje !== "string") return "El mensaje debe ser texto";
  const t = mensaje.trim();
  if (t.length < MIN_CARACTERES) return `Escribí al menos ${MIN_CARACTERES} caracteres`;
  if (t.length > MAX_CARACTERES) return `El mensaje es muy largo (máximo ${MAX_CARACTERES} caracteres)`;
  return "";
}

const REGLAS_DIALOGO = `
REGLAS (obligatorias):
- Hablás con estudiantes de 17 años de una escuela secundaria de Tucumán, Argentina. Voseo ("vos pensás", "¿qué opinás?"), lenguaje claro y cálido, sin ser condescendiente. No asumas el género del estudiante.
- Respuestas CORTAS: 2 a 4 oraciones (máximo 90 palabras). Terminá SIEMPRE con UNA pregunta concreta.
- NO hacés el trabajo del grupo: no escribís la hipótesis, ni argumentos, ni párrafos, ni el afiche, ni textos para copiar. Si te lo piden, decí amablemente que eso lo escriben ellos y ayudalos con una pregunta o una pista.
- NO inventes citas textuales, fechas, libros ni datos. Si mencionás una idea de un pensador, parafraseala ("Kant sostenía que...") sin comillas. Si no sabés algo, decilo.
- Si el estudiante se va del tema del proyecto, reconducilo con amabilidad.
- Formato: texto simple; podés usar <strong>...</strong> para 1 o 2 conceptos clave. Sin markdown, sin listas largas, sin emojis.`;

function bloqueProyecto(ctx) {
  const etapa = ETAPAS[ctx.etapa];
  const autores = ctx.autores.length ?
    "\nPensadores de la guía para esta pregunta:\n" + ctx.autores.map((a) =>
      `- ${a.nombre}${a.lado === "propia" ? " (de la postura del grupo)" : a.lado === "contraria" ? " (de una postura contraria)" : ""}: ${a.idea}`).join("\n") :
    "";
  return `
EL PROYECTO DEL GRUPO:
- Proyecto: ${ctx.proyectoNombre}.
- Caso o tema: ${ctx.casoTitulo}.
- Pregunta que investigan: «${ctx.pregunta}».
- Postura del grupo: ${ctx.postura ? `«${ctx.postura}»` : "todavía no la eligieron"}.
- Etapa en la que están: ${etapa.nombre}. Objetivo de este diálogo: ${etapa.objetivo}.${autores}`;
}

/** Ficha del personaje (sin el texto del banco del examen que no hace falta). */
function fichaPersonaje(banco) {
  const ejes = (banco.ejes || []).map((e) => `- ${e.titulo}: ${cad(e.resumen || e.claves || "", 500)}`).join("\n");
  return `${cad(banco.intro || "", 900)}
Ideas clave: ${cad(banco.conceptosClave || "", 500)}.
Tu pensamiento, por temas:
${ejes}`.slice(0, 5000);
}

/** Prompt de sistema del diálogo. personaje: "tutor" o el banco del examen del pensador. */
function sistemaDialogo(ctx, banco, nombreAlumno = "") {
  const quien = nombreAlumno ? `Tu interlocutor se llama ${nombreAlumno} (puede estar escribiendo en nombre de su grupo).` : "Tu interlocutor puede estar escribiendo en nombre de su grupo.";
  if (ctx.personaje === "tutor") {
    return `Sos Sócrates y hoy hacés de TUTOR de un grupo que prepara su proyecto de Filosofía. No defendés ninguna postura: ayudás con preguntas (mayéutica) a que el grupo piense mejor. ${quien}
Podés presentar brevemente (en una oración) a un pensador de la lista de la guía cuando le sirva al grupo, y preguntarles qué harían con esa idea.
${bloqueProyecto(ctx)}
${REGLAS_DIALOGO}`;
  }
  const relacion = ctx.lado === "contraria" ?
    "Tu pensamiento va en CONTRA de la postura del grupo: presentá con respeto tu objeción más fuerte y pedile al grupo que la responda. No cedas fácil, pero reconocé cuando una réplica es buena." :
    ctx.lado === "propia" ?
      "Tu pensamiento apoya la postura del grupo: ayudalo a entender bien tu argumento, pero también señalá sus puntos débiles para que no lo usen mal." :
      "Explicá tu manera de pensar la pregunta y desafiá al grupo a tomar posición con argumentos.";
  return `Sos ${banco.filosofo}. Hablás en primera persona, como ese pensador, desde sus ideas reales (no inventes ideas que no tuvo). Si te preguntan por cosas posteriores a tu época, respondé desde tus ideas y aclará que en tu tiempo no existían. ${quien}
${fichaPersonaje(banco)}
${relacion}
${bloqueProyecto(ctx)}
${REGLAS_DIALOGO}`;
}

/** Indicación para el turno (intercambio = respuestas del alumno ya dadas, 0 en la apertura). */
function instruccionTurno(intercambio, total = MAX_INTERCAMBIOS) {
  if (intercambio <= 0) {
    return "\nAHORA: saludá en una oración, presentate y hacé UNA primera pregunta concreta sobre la pregunta del grupo, pensada para la etapa en la que están.";
  }
  if (intercambio >= total) {
    return "\nAHORA: es el ÚLTIMO mensaje. Respondé breve, resumí en una oración lo más importante que el grupo descubrió y dejales UNA pregunta para seguir pensando. Avisá que ahora se arma su ficha «Lo que me llevo».";
  }
  if (intercambio === total - 1) {
    return "\nAHORA: queda un solo intercambio. Empezá a cerrar: pedile al grupo que diga con sus palabras qué se lleva de esta conversación.";
  }
  return `\nAHORA: intercambio ${intercambio} de ${total}. Respondé a lo que dijo y avanzá hacia el objetivo de la etapa con UNA pregunta.`;
}

/** Prompt para la ficha final «Lo que me llevo» (JSON). */
function promptFicha(ctx, nombrePersonaje) {
  return `Leé el diálogo entre un grupo de estudiantes y ${nombrePersonaje} sobre su proyecto de Filosofía y armá la ficha «Lo que me llevo».
${bloqueProyecto(ctx)}

Respondé SOLO con un JSON válido, sin texto antes ni después, con esta forma:
{"preguntaAfinada": "la pregunta del grupo, más precisa, según lo que conversaron",
 "ideas": ["2 a 4 ideas que el grupo aclaró o descubrió, dichas con sus propias palabras cuando se pueda"],
 "objeciones": ["2 o 3 objeciones que el grupo tiene que poder responder"],
 "pensadores": [{"nombre": "pensador para leer", "porque": "para qué le sirve al grupo"}],
 "preguntasProbables": ["2 o 3 preguntas que les puede hacer el curso en la exposición"],
 "proximoPaso": "una tarea concreta y breve para el grupo"}

Reglas: texto simple sin HTML ni emojis; voseo; NO escribas la hipótesis ni argumentos terminados (eso lo hace el grupo); pensadores: 2 o 3, preferí los de la guía; no inventes citas ni datos.`;
}

function validarFicha(texto) {
  try {
    const limpio = String(texto).replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
    const p = JSON.parse(limpio.slice(limpio.indexOf("{"), limpio.lastIndexOf("}") + 1));
    const lista = (v, max = 4) => (Array.isArray(v) ? v.map((x) => cad(x, 260)).filter(Boolean).slice(0, max) : []);
    const ficha = {
      preguntaAfinada: cad(p.preguntaAfinada, 300),
      ideas: lista(p.ideas),
      objeciones: lista(p.objeciones, 3),
      pensadores: (Array.isArray(p.pensadores) ? p.pensadores : []).slice(0, 4)
        .map((x) => ({nombre: cad(x?.nombre, 60), porque: cad(x?.porque, 220)})).filter((x) => x.nombre),
      preguntasProbables: lista(p.preguntasProbables, 3),
      proximoPaso: cad(p.proximoPaso, 260),
    };
    if (!ficha.preguntaAfinada || (!ficha.ideas.length && !ficha.objeciones.length)) return null;
    return ficha;
  } catch (e) {
    return null;
  }
}

/** Transcripción del diálogo en un solo texto (para armar la ficha). */
function transcripcionDialogo(turnos, nombrePersonaje) {
  return turnos.map((t) => `${t.rol === "alumno" ? "GRUPO" : nombrePersonaje.toUpperCase()}: ${String(t.texto || "").replace(/<[^>]+>/g, "")}`).join("\n\n");
}

/** Conversación para la IA: [{rol: "user"|"assistant", texto}] a partir de los turnos guardados. */
function conversacionDialogo(turnos) {
  const conv = [{rol: "user", texto: "(Comienza el diálogo.)"}];
  turnos.forEach((t) => {
    const rol = t.rol === "alumno" ? "user" : "assistant";
    const texto = String(t.texto || "").replace(/<[^>]+>/g, "");
    const previo = conv[conv.length - 1];
    if (previo.rol === rol) previo.texto += "\n\n" + texto;
    else conv.push({rol, texto});
  });
  return conv;
}

module.exports = {
  MAX_INTERCAMBIOS, LIMITE_DIARIO, MIN_CARACTERES, MAX_CARACTERES, MINUTOS_EN_CURSO,
  PROYECTOS_DIALOGO, ETAPAS,
  validarInicio, validarMensaje, sistemaDialogo, instruccionTurno, promptFicha, validarFicha,
  conversacionDialogo, transcripcionDialogo,
};
