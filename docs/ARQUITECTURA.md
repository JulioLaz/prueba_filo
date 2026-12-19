# Arquitectura de la app

Versión del documento: 1.0 (2026-11-19). Escrito a partir del código; si algo no coincide, manda el código y hay que corregir este archivo.

## 1. Visión general

Web estática publicada en GitHub Pages (`https://juliolaz.github.io/prueba_filo/`), sin compilación: cada página es un HTML que carga sus scripts. Todas las rutas absolutas empiezan con `/prueba_filo/` (por eso, para probar en la PC hay que servirla bajo esa ruta: ver `README.md`).

Tres capas:

1. **Contenido** (`themes/<id>/`): un archivo por actividad, con datos (JS o JSON) que leen los motores.
2. **Motores y páginas** (`*.html` en la raíz, `js/`): una página por actividad, el hub de cada tema y los paneles del docente.
3. **Firebase**: login (Auth), progreso y exámenes (Firestore), IA del examen y de los diálogos (Cloud Functions).

## 2. Páginas

| Página | Quién la usa | Qué hace |
|---|---|---|
| `index.html` | todos | Login y registro, tarjetas de temas con filtros por unidad (el último filtro elegido y el último tema abierto se recuerdan en el dispositivo: `localStorage` `filosofia.inicio.filtro` y `filosofia.inicio.ultimoTema`; al volver, la página baja hasta esa tarjeta), panel del admin (tarjeta «Progreso de alumnos»: selector múltiple de temas —todos, una unidad o temas sueltos— y de alumnos, temas con su unidad «I - …» en el orden de `AVAILABLE_THEMES`, id de Firebase de cada alumno con clic para copiarlo). Tarjetas: `js/main.js` (`AVAILABLE_THEMES`; «Tema N de M» en las de unidad; los proyectos con `cierreDe` también aparecen al final de su unidad); su pie con avance real y sellos, y el cartel «Seguí donde quedaste» (último tema trabajado y lo que le falta, o el próximo tema si ya está aprobado; sin sesión, el último tema abierto): `js/progreso-tarjetas.js`. Álbum de figuritas de filósofos (franja y ventana; una figurita por tema de unidad aprobado, brillante con el tema completo; `index.html?album=1` lo abre): `js/album.js`, con el estado que avisa `progreso-tarjetas.js` (evento `progreso:listo`). Pregunta sorpresa del día (repaso espaciado con los cuestionarios de los temas empezados; anuncia la pregunta de mañana, confirma a la semana las acertadas e informa las «ideas que ya dominás») y racha semanal: `js/sorpresa.js` y `js/sorpresa-datos.js` (datos en `localStorage` con copia en el perfil `users/{uid}.sorpresa` —día, historial, racha y `actualizado`—: al entrar desde otro dispositivo se trae la copia más nueva, y cada cambio se sube; las semanas con actividad salen también de las fechas de Firebase). Figurita dorada en el álbum: 3 sorpresas acertadas de un filósofo en días distintos. Vitrina de logros debajo del título (laureles = unidades completas, con todos sus temas aprobados; coronas = temas aprobados; medallas = exámenes orales aprobados, de bronce, plata con 8 u oro con 9 o 10 según la mejor nota, una por color con «×N»; trofeos = actividades aprobadas, sin los exámenes; relojes de arena = uno cada 30 min de estudio; estrellas = sorpresas acertadas; cada 5 coronas, 5 trofeos, 5 relojes o 10 estrellas forman uno grande; lo nuevo se pega con animación, `localStorage` `filosofia.vitrina.<uid>`; al tocarla, el detalle): `js/vitrina.js`, que se dibuja con el evento `sorpresa:lista` de `js/sorpresa.js`. |
| `tema.html?tema=<id>` | alumno | **Hub del tema**: una tarjeta por actividad con su %, barra de avance del tema, sellos «Aprobado/Completo», tarjeta del examen, franja «Tu avance · Siguiente paso» con la próxima actividad bajo el mínimo (o el examen) y su tarjeta resaltada («Seguí por acá»). Festejos al aprobar una actividad o el tema (confeti, cartel, ventana con la figurita nueva): `js/celebrar.js`, con lo ya festejado en `localStorage` `filosofia.logros.<uid>`. Abre cada actividad con `?tema=<id>&theme=<id>`. El material se abre en un panel (iframe) y el video + cloze en un modal dentro del hub. |
| `themes/<id>/content.html` | alumno | Material de lectura (lectura en voz alta + verificación por sección). |
| `quiz.html` | alumno | Cuestionario (`js/quiz-engine.js` carga `themes/<id>/quiz.js`). |
| `caza_conceptos.html` | alumno | Caza de conceptos (`js/caza-conceptos-engine-firebase.js` + `js/caza-conceptos-score.js` + `js/caza-ayuda.js`, lee `themes/<id>/conceptos.js`). Motor v2.2: ventana «Cómo se juega» la primera vez, definición obligatoria en una ventana al centro, leída en voz alta (70%: reconocimiento de voz del navegador o, sin él, grabación transcripta por la Cloud Function `transcribirLectura`; solo sin micrófono, «Entendido» tras unos segundos; la X sin leer no cuenta), archivos con número de versión (`?v=`, para que el celular no use los guardados), segundos de lectura por párrafo, «Completá la frase» al terminar cada uno, puntería (sin vidas), racha ×2/×3 y medalla de oro con 90% de puntería (`mejorPunteria` en el documento de la caza). |
| `crossword.html` | alumno | Crucigrama (`js/crossword_engine.js` + `js/crossword-score.js`, lee `themes/<id>/crossword_config.js`). |
| `themes/<id>/mapa.html` | alumno | Mapa conceptual + juego de pares (`js/mapa-system-fixed.js` + `js/mapa-system-score.js`). |
| `linea.html?tema=<id>&modo=<actividad>` | alumno | Actividades de la línea de tiempo (explorar, ordenar, simultaneo, termometro) con `js/linea-tiempo.js` y `themes/<id>/hitos.js`. |
| `dialogo/examen.html?tema=<id>` | alumno | Examen oral con el filósofo (llama a las Cloud Functions `examen*`). |
| `resumen_conceptos.html`, `resumen_material.html`, `resumen_cuestionario.html` | alumno | Resúmenes para la carpeta (imprimir / PDF / copiar) de la caza, el material y el cuestionario. |
| `resumen_tema.html?tema=<id>` | alumno | Resumen final del tema (lo que se evalúa en el examen), sale de `examen.json`. |
| `progress.html` | admin | Tabla del curso: alumnos × actividades, columna GENERAL (promedio) y EXAMEN (nota). |
| `programa.html` | todos | Programa (planificación anual) vigente adaptado a la app: unidades con sus temas, proyectos, orientación vocacional, taller, evaluación y bibliografía. El año está en un solo dato, `programa/vigente.js`, que usan el botón violeta «Programa AAAA» de la cabecera del inicio, la página y el generador del PDF. «Descargar PDF» baja `programa/programa_filosofia_AAAA.pdf`, que se genera desde la página con `node tools/programa/generar_pdf.mjs` (borra los de años anteriores; volver a generarlo y subirlo cada vez que cambia la página o el año). Si cambian los temas de una unidad, actualizar el programa: `ver_programa.mjs` lo controla. |
| `prueba_escrita.html?tema=<id>` | admin | Prueba escrita para imprimir: cuadernillo A/B, hojas de respuestas A/B y clave (`js/prueba-escrita.js`; preguntas en `themes/<id>/prueba_escrita.json`, texto tomado de `content.html`). Ver `docs/ACTIVIDADES.md` §11. |
| `examenes.html?tema=<id>` | admin | Cada intento de examen: conversación completa, rúbrica y nota. |
| `dialogo/index.html`, `dialogo/chat.html` | alumno | Diálogo con Aristóteles: 7 intercambios, aprueba con 75 % (Cloud Function `chatFilosofo`). |
| `themes/orientacion_vocacional/content.html` → `dialogo/chat_vocacional.html` | alumno | Orientación vocacional: presentación con el mapa de opciones de Tucumán (`opciones.json`), autotest, diálogo de 10 mensajes y ficha «Mi plan» (ver `ACTIVIDADES.md` §10). |
| `planes_vocacionales.html` | admin | Fichas «Mi plan» de la orientación vocacional, por curso. |
| `dialogo/proyecto.html[?proyecto=t2\|t3&tema=<caso>&pregunta=<id>]` | alumno | Diálogo para tu proyecto: elige caso, pregunta, postura, etapa y con quién hablar (Sócrates tutor o un pensador con examen); 8 intercambios y ficha «Lo que me llevo» (Cloud Function `dialogoProyecto`). Lo abren la tarjeta de «Diálogos» y el botón «Consultar a un filósofo» de las guías. |
| `dialogos_proyecto.html` | admin | Diálogos para el proyecto de la clase: quién, caso, etapa, con quién, conversación y ficha. |
| `projects/project_t2.html`, `projects/project_t3.html`, `projects/guia.html` | alumno | Proyectos de las Unidades II («Detective filosófico», 5 casos) y III («Grandes preguntas», 2 temas). Cada entrada abre la guía de un caso o tema: `guia.html?proyecto=t2&tema=<caso>` o `guia.html?tema=<tema>`. Contenido en `projects/guias/` (`comun.js` + un archivo por caso o tema). Guías de trabajo: no registran avance (el borrador queda en el navegador). |

**Derechos de autor (2026-12-05).** La obra es de Julio Alberto Lazarte, con todos los derechos reservados: el archivo `LICENSE` de la raíz lo dice (Ley 11.723; nada de copiar, modificar, redistribuir ni usar para entrenar IA sin permiso escrito). Cada página tiene las metas `author` y `copyright`, y carga `<script src="/prueba_filo/js/derechos.js" defer></script>` antes de `</body>`, que agrega al final el pie «© 2023–<año> Julio Alberto Lazarte. Todos los derechos reservados.». Si la página entra justo en la pantalla, el pie queda chico, fijo abajo a la derecha y sin recibir clics. El inicio usa su propio pie (`#app-footer`). La prueba escrita lleva el © en el pie impreso de cada hoja (`@page @bottom-center`) y oculta el de `derechos.js` al imprimir. Toda página nueva tiene que incluir las metas y el script.

## 3. Archivos de configuración (dónde se «da de alta» un tema)

| Archivo | Qué define | Lo leen |
|---|---|---|
| `js/main.js` → `AVAILABLE_THEMES` | Tarjeta del inicio: `id`, `title`, `description`, `icon`, `gradient`, `cierreDe` (opcional, proyectos: unidad que cierran, p. ej. `UNIDAD_II`), `difficulty` (unidad: `UNIDAD_I`, `UNIDAD_II`, `UNIDAD_III`, `PROYECTO_TRIMESTRAL`, `DIALOGO`, `VOCACIONAL`, `TALLER`, `GAME` (sin tarjetas ni filtro desde el 2026-12-16); los que no son unidad abren `contentFile` directo), `questions` (= preguntas del cuestionario), `timeEstimate`, `contentFile`. | `index.html` (los filtros usan `data-filter` = `difficulty`) |
| `temas_data.js` → `TOPICS` | Datos del hub: `icon`, `name`, `desc`, `biography`. | hub, resúmenes, paneles |
| `temas_data.js` → `VIDEO_CONFIG` | Video del tema: `youtubeId` (11 caracteres, **sin** `&t=` ni `?si=`), `startTime`, `endTime` (segundos), `title`, `duration`. Si el tema no está acá, no tiene actividad de video. | hub (video + cloze), `progreso-tarjetas.js`, `progress.html` |
| `temas_data.js` → `EXAMEN_CONFIG` | Temas con examen oral: `filosofo`, `icono`, `notaAprobacion` (6), `minimoActividad` (60). Estar acá activa la tarjeta del examen, el resumen final, la regla de aprobación con examen y la columna EXAMEN. | hub, `dialogo/examen.html`, `progreso-tarjetas.js`, `progress.html`, `examenes.html` |
| `temas_data.js` → `PRUEBAS_ESCRITAS` | Temas con prueba escrita para imprimir y su nombre en el selector (`{ etica_aristoteles: 'III - …' }`). | `prueba_escrita.html`, `verificar_tema.js` |
| `temas_data.js` → `ACTIVIDADES_TEMA` | Temas con actividades propias (hoy `linea_tiempo`: material, explorar, ordenar, simultaneo, termometro, quiz). Si un tema no está, tiene las de siempre. `examen.json` → `actividadesRequeridas` debe coincidir. Ver `docs/ACTIVIDADES.md` §9. | hub, `progreso-tarjetas.js`, `verificar_tema.js` |
| `themes/<id>/config.json` | Metadatos del tema (cantidad de secciones, preguntas, niveles, nodos; tiempos estimados). Debe coincidir con los archivos reales (`tools/pruebas/verificar_tema.js` lo controla). | hub (información) |
| `themes/<id>/examen.json` | Banco del examen oral y del resumen final. | Cloud Function (desde Pages), `resumen_tema.html` |
| `index.html` → `formatThemeName` | Nombre legible del tema en el panel del admin (`nombreConUnidad` le antepone la unidad: «I - Línea del tiempo»). | `index.html` |

## 4. Firebase

### Autenticación
Email y contraseña (`firebase.js`: `login`, `registerStudent`, `resetPassword`, `logout`). Desde 2026-12-16 (v1.7.0) el registro pide **DNI** (7 u 8 números) y no curso: `registerStudent` consulta el DNI antes de crear la cuenta y lo vincula después; las cuentas viejas lo cargan una vez (ventana «Cargá tu DNI» del inicio, `vincularDni`); en el ingreso, «Recuperá tu cuenta con tu DNI» (`recuperarPorDni`). El **admin** es el docente: `isCurrentUserAdmin()` en el cliente y `ADMIN_EMAIL` (con email verificado) en `functions/index.js`. Sin sesión (desde 2026-12-02, `js/requiere-sesion.js` v2): al entrar a cualquier tema, al material o a una actividad aparece el cartel «Iniciá sesión para que tu trabajo cuente» con dos opciones: «Iniciar sesión» (violeta; lleva a `index.html?login=1&volver=<página>`, el inicio abre el ingreso y al entrar vuelve a esa página, solo de `/prueba_filo/`) o «Seguir sin guardar» (deja usar todo y queda una franja roja fija arriba: «Sin sesión: tu avance no se guarda»). La elección se guarda en `sessionStorage` (`sinSesion.<tema>`) y el inicio la borra, así que en cada ingreso a un tema se vuelve a preguntar. Lo cargan `tema.html`, el material (`js/material-firebase.js`), los mapas (`js/mapa-system-score.js`), `quiz.html`, `caza_conceptos.html`, `crossword.html`, `linea.html`, `dialogo/chat.html`, `dialogo/chat_vocacional.html` y `dialogo/examen.html`. El docente nunca lo ve porque tiene sesión.

### Firestore (colecciones)
| Colección / documento | Contenido | Quién escribe |
|---|---|---|
| `users/{uid}` | Perfil: `nombres`, `apellidos`, `curso`, `role`, avatar, `estadisticas` (tiempo total, actividades completadas); `dni`, `curso` y `nombreLista` los pone la función al vincular el DNI (el alumno no los cambia). | alumno (lo suyo), admin, función |
| `dni/{dni}` | Índice: qué cuenta (`uid`) tiene ese DNI (uno por cuenta). | solo la Cloud Function (nadie lo lee) |
| `padron/{dni}` | Lista del curso: `dni`, `nombre` (el de la lista oficial si se pegó), `uid` (null si todavía no tiene cuenta), `origen` (`lista` o `registro`). | solo la Cloud Function; la lee el admin |
| `curso_config/general` | `curso` (hoy «6to A»), `listaCerrada`, `calendario` {`trimestres` [{nombre, desde, hasta}], `sinClase` [fechas]}. | solo la Cloud Function; la leen todos los que ingresaron |
| `asistencia_estado/actual` | `abierta`, `fecha`, `ronda`, `vence` (ms): lo escucha el alumno para pasar de «Esperando al profesor» a escribir el número. **No tiene el número.** | solo la Cloud Function; lo leen todos los que ingresaron |
| `asistencia_secreto/{fecha}` | El número de 4 cifras de la ronda, `ronda`, `vence`. | solo la Cloud Function; lo lee solo el admin |
| `asistencia_dias/{fecha}` | Días con toma de asistencia: `cerrada`, `rondas`, `presentes`, `ausentes`. | solo la Cloud Function; lo leen todos |
| `asistencias/{fecha}_{dni}` | Un registro por alumno y día: `estado` (`presente` / `ausente`), `hora` (del servidor), `ronda`, `origen` (`numero`, `docente`, `cierre`), `uid`, `nombre`. | solo la Cloud Function; el alumno lee los suyos, el admin todos |
| `asistencia_intentos/…`, `asistencia_limites/…` | Intentos por ronda (3) y límites de pedidos (consultas y recuperar por DNI). | solo la Cloud Function (nadie los lee) |
| `sesiones/{uid_timestamp}` | Cada login y logout. | alumno |
| `progreso_temas/{uid}_{tema}_{actividad}` | Una por alumno, tema y actividad: `score` y `bestScore` (récord), `lastScore`, `status`, `attempts`, `timeSpentSeconds` (tiempo **activo**: `saveProgress` nunca guarda más que lo que mide `js/tiempo-activo.js` en la página —pausa con la pestaña oculta o tras 90 s sin acciones; con video/audio sonando o el foco en un iframe sigue, hasta 15 min en el iframe—; al sumarlo, `js/progreso-tarjetas.js` le pone un tope de 45 min por intento, para el tiempo guardado antes de esta medición; el del examen lo mide la función), `lastAttemptId`, `updatedAt`; en la caza, `foundConcepts` y `mejorPunteria` (mejor puntería de una caza completa; ≥ 90 = medalla de oro de puntería, que se muestra solo en la caza); en la orientación vocacional, `planVocacional` (última ficha «Mi plan», se guarda siempre). | alumno (salvo `examen`) |
| `progreso_temas/{uid}_{tema}_examen` | Nota del examen: `score` = nota × 10, `bestNota`, `lastNota`, `attempts`. | **solo la Cloud Function** |
| `examenes/{uid}_{tema}_{ms}` | Un intento de examen: plan (preguntas sorteadas), turnos, estado, rúbrica, nota. | solo la Cloud Function |
| `examenes_estado/{uid}_{tema}` | Intentos del día, examen en curso, mejor nota. | solo la Cloud Function |
| `dialogos_proyecto/{uid}_{ms}` | Un diálogo para el proyecto: proyecto, caso, pregunta, postura, etapa, personaje (`id`, `nombre`, `lado`), turnos, estado (`en_curso`, `finalizado`, `cancelado`) y ficha «Lo que me llevo». | solo la Cloud Function |
| `dialogos_proyecto_estado/{uid}` | Diálogos usados hoy (`dia`, `usadosHoy`) y diálogo en curso (`enCursoId`). | solo la Cloud Function |
| `lectura_voz/{uid}` | Lecturas grabadas de la caza transcriptas hoy (`uid`, `dia`, `cantidad`, `total`; tope 400 por día). | solo la Cloud Function |

Reglas en `firestore.rules` (v1.3.0): cada alumno lee y escribe solo lo suyo; el admin lee todo; las notas, los exámenes y toda la asistencia solo los escribe la función; el alumno no cambia su curso, su DNI ni el nombre de la lista. **Se pegan a mano en la consola.**

### Cloud Functions (`functions/index.js`)
- `chatFilosofo`: diálogos libres con filósofos (personajes definidos en el mismo archivo). Para `orientador_vocacional` (V8.7) recibe `contexto` (intercambio, edad, autotest) y arma la fase y el banco de opciones de Tucumán leído de Pages (`themes/orientacion_vocacional/opciones.json`); con `modo: "plan"` devuelve la ficha en JSON (`plan`).
- `examenEstado`, `examenIniciar`, `examenResponder`: examen oral (ver §7).
- `dialogoProyecto` (V8.9): Diálogo para tu proyecto, con `accion` `estado` (diálogos que quedan hoy y el que quedó sin terminar), `iniciar` (valida, controla 3 por día con la fecha argentina y el personaje abre), `responder` (un intercambio, con candado; hasta 8) y `cerrar` (ficha «Lo que me llevo» en JSON). El personaje `tutor` es Sócrates; cualquier otro es un tema con `examen.json` (se lee con `cargarBanco`). Datos, validaciones y prompts en `functions/dialogo_proyecto.js` (funciones puras, se prueban sin Firebase).
- `adminBorrarAlumnos` (V8.8, solo el docente): borra la cuenta de ingreso y todos los datos de hasta 50 alumnos por llamada (`users`, y en `progreso_temas`, `examenes`, `examenes_estado`, `sesiones`, `dialogos_proyecto` y `dialogos_proyecto_estado` lo que tiene su `uid` o empieza con `<uid>_`). Nunca borra perfiles que no son `student` ni la cuenta propia. La lógica está en `functions/alumnos.js` (`borrarAlumno`, `respaldoCSV`), que también usa `tools/limpieza/limpiar_progreso.cjs` (`--borrar-alumno`, `--fin-de-ciclo`). La llaman el botón «Borrar» de cada alumno y «Fin del ciclo lectivo» en la tarjeta «Progreso de alumnos» del inicio (que antes descarga el respaldo de notas en CSV).
- **DNI y asistencia** (V8.11, lógica en `functions/asistencia.js`): `dniConsultar` (sin sesión: libre, usado con el email enmascarado, o fuera de la lista cerrada; límite por IP), `dniVincular` (ata el DNI a la cuenta una sola vez, la anota en `padron` y le pone el curso; si la cuenta es nueva y falla, la borra), `dniRecuperar` (email de nueva contraseña a la cuenta del DNI por la API de Identity Toolkit con la clave web pública; 3 por hora por DNI), `asistenciaAlumno` (`estado`: hora del servidor; `marcar`: número de 4 cifras, 30 s + 5 s de tolerancia, 3 intentos por ronda, un presente por día) y `asistenciaDocente` (solo el docente: `abrir` —también reabre con otro número y cierra los días viejos que quedaron abiertos—, `cerrar` —los de la lista sin registro quedan ausentes—, `marcar` a mano, `padronCargar`, `padronQuitar`, `configurar` —curso, lista cerrada, calendario— y `finCiclo`). Fecha de Argentina; el docente se reconoce por su email verificado, nunca por el curso elegido.
- IA: Gemini, con respaldo en OpenRouter; claves como secretos (`GOOGLE_API_KEY`, `OPENROUTER_KEY`). Listas `MODELOS_GEMINI` y `MODELOS_OPENROUTER` al principio del archivo (revisadas el 2026-11-26: Gemini 3.5 Flash-Lite, 3.8 Flash y 3.1 Flash-Lite; Gemma 4, Nemotron 3.5 y `openrouter/free`). Para comprobar con las claves reales qué modelos responden: `tools/pruebas/probar_modelos.cjs` (en la PC del docente).
- `transcribirLectura` (V8.12, lógica en `functions/lectura.js`): recibe un WAV mono de 16 kHz (hasta ~45 s, en base64) con la lectura en voz alta de una definición de la caza y devuelve el texto transcripto por Gemini (`MODELOS_GEMINI` en orden; a Gemini no se le manda el texto esperado). Pide sesión y cuenta 400 por alumno y por día (`lectura_voz/{uid}`). El 70% lo controla el navegador. La llama `window.cazaTranscribir` (`js/caza-conceptos-score.js`).
- **App Check** (V8.10): `chatFilosofo`, las del examen y `dialogoProyecto` usan `OPCIONES_APP_CHECK` (`enforceAppCheck: APP_CHECK_OBLIGATORIO`) y anotan «🛡️ Sin App Check» si el pedido no trae token. La web lo manda desde `firebase.js` (Fraud Defense / reCAPTCHA Enterprise, `APP_CHECK_CLAVE_SITIO`, solo en la web publicada). Estado y pasos en `docs/ESTADO_TEMAS.md`.
- Se publican con `firebase deploy --only functions` (lo hace el usuario). El banco `examen.json` **no** requiere publicar la función.

## 5. Recorrido de un puntaje

1. La actividad calcula su porcentaje (0-100) y llama a `saveProgress({ moduleId: <tema>, lessonId: <actividad>, status, score, seconds, metadata })` de `firebase.js`. Se guarda varias veces durante un intento (no solo al final).
2. `saveProgressToFirebase` escribe `progreso_temas/{uid}_{tema}_{actividad}`:
   - **Intentos y tiempo siempre**: cada carga de página es un intento (`ATTEMPT_ID`); el tiempo se suma una sola vez por intento.
   - **`score`, `bestScore` y `status` solo si mejora el récord**: un intento peor no baja nada.
   - En `users/{uid}.estadisticas` suma el tiempo y cuenta la actividad como completada la primera vez que llega a «completed».
3. También deja una copia en `sessionStorage` (`tema.<tema>.<...>`), que el hub usa para refrescarse sin esperar a Firestore.
4. **Lectores** (todos usan el mayor entre `bestScore` y `score`):
   - Hub (`tema.html`): consulta `progreso_temas` del alumno y el tema, y muestra el % de cada tarjeta y la barra del tema (promedio de las actividades).
   - Inicio (`js/progreso-tarjetas.js`): una consulta al cargar; pie de cada tarjeta (actividades aprobadas, avance, minutos) y sellos.
   - Docente (`progress.html`): todos los alumnos del curso.
   - Examen (Cloud Function): verifica el mínimo por actividad antes de habilitar.

Identificadores de actividad (`lessonId`): `material`, `quiz`, `caza` (en datos viejos `caza_conceptos`, que se toma como alias), `cruci`, `mapa`, `video` (video + cloze), `examen` y, en la línea de tiempo, `explorar`, `ordenar`, `simultaneo` y `termometro`.

## 6. Reglas de aprobación

| | Tema **sin** examen | Tema **con** examen (`EXAMEN_CONFIG`) |
|---|---|---|
| Actividad aprobada | ≥ 80% | ≥ 60% (`minimoActividad`) |
| Tema «Aprobado» | promedio de actividades ≥ 80% | ≥ 60% en **cada** actividad **y** examen ≥ 6 |
| Sello intermedio | — | «Falta examen» (todas ≥ 60% sin examen aprobado) |
| Tema «Completo» | 100% | 100% en todas y examen aprobado |
| «Aprobadas» en la tarjeta | x / 6 | x / 7 (6 actividades + examen) |

Las actividades son 5 (material, cuestionario, caza, crucigrama, mapa) más el video si el tema está en `VIDEO_CONFIG`. Constantes: `UMBRAL_APROBADO` (`js/progreso-tarjetas.js`), `UMBRAL_APROBADA` (`tema.html`), `minimoActividad` (`temas_data.js`), `minimoPorActividad` (`examen.json`). El admin no tiene bloqueos.

## 7. Examen oral (resumen técnico)

- `examenEstado`: avance del alumno, si está habilitado (60% en cada actividad de `actividadesRequeridas`), intentos que quedan hoy, examen en curso, mejor nota.
- `examenIniciar`: sortea un plan de **6 preguntas**: 4 ejes (de 12), 1 caso (de 8) y 1 reflexión (de 5), más una escena de apertura (de 6). Desde V8.3, el intento siguiente **repite las 2 ideas más flojas** del último examen corregido (`examenes_estado.ejesARepetir`: ejes con puntaje por debajo de la nota de aprobación) y completa con ideas distintas de las del intento anterior; si no hubo ideas flojas, todas son nuevas. Máximo **2 intentos por día** (hora de Argentina); un examen sin actividad por 45 minutos queda abandonado.
- `examenResponder`: la IA hace de `filosofo` (voseo, cálido), pregunta de a una, puede **repreguntar una vez** si la respuesta es vaga, no da respuestas. No se puede pegar texto (se registra si se intenta). Al terminar, otra llamada a la IA corrige con rúbrica: comprensión, vocabulario, aplicación y argumentación, de 0 a 2 por pregunta (máximo 48 puntos) → nota de 1 a 10; se aprueba con 6. Si la corrección falla, el examen queda «corrigiendo» y se puede reintentar sin perder respuestas.
- **Devolución al alumno (V8.3):** la corrección también escribe, por pregunta, «qué estuvo bien» (`logrado`) y una orientación sobre lo que faltó (`orientacion`). `resultado.porPregunta` reúne, para cada pregunta, la pregunta tal como se formuló, la idea evaluada, el nivel por criterio (logrado / en proceso / a mejorar), esos textos y si vuelve en el próximo intento. `dialogo/examen.html` lo muestra al terminar y en «Último intento»; `examenes.html` también se lo muestra al docente.
- Guarda `progreso_temas/{uid}_{tema}_examen` (récord) y el intento completo en `examenes/`.

## 8. Admin (docente)

- En el inicio y en el hub ve todo y no tiene bloqueos.
- Selector **«Vista: Docente / Como alumno»** (guardado en `localStorage` como `admin.vistaAlumno`) para ver la app con su propio progreso, como la vería un alumno.
- `asistencia.html` (`js/asistencia.js`): tomar asistencia (abrir, número y cuenta regresiva, presentes en vivo, dar presente o anular a mano, reabrir, cerrar), lista del curso (pegar la oficial, agregar, quitar, cerrar o reabrir), calendario escolar (trimestres y miércoles sin clase), resumen por alumno con CSV y fin del ciclo. El alumno usa la misma página para dar el presente y ver su porcentaje por trimestre.
- `progress.html` (tabla del curso), `examenes.html` (exámenes con conversación y rúbrica) `planes_vocacionales.html` (fichas «Mi plan» de la orientación vocacional) y `dialogos_proyecto.html` (diálogos para el proyecto, con conversación y ficha).
- Scripts Python de administración en la raíz (`alumnos_anio_curso.py`, `verificar_email_admin.py`, `limpiar_ddbb.py`): usan la clave de service account, que no se sube al repo.
