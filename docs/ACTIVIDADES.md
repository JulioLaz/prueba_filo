# Actividades de cada tema

Versión del documento: 1.0 (2026-11-19). Cada ficha dice qué archivo del tema usa la actividad, su formato, qué motor la ejecuta, cómo calcula el puntaje y **el estándar de calidad** tomado del tema de referencia, `themes/etica_aristoteles` («Aristóteles: Lo Bueno es la Felicidad»).

Números de los temas ya revisados (salen de `node tools/pruebas/verificar_tema.js <tema>`):

| Tema | Material | Cuestionario | Caza | Crucigrama | Mapa | Cloze | Examen |
|---|---|---|---|---|---|---|---|
| **etica_aristoteles** (referencia) | 15 secciones | 13 preguntas | 8 niveles / 49 conceptos | VIRTUD + 6 | 28 nodos / 15 pares | 17 huecos | Aristóteles |
| hedonismo | 16 | 14 | 8 / 45 | PLACER + 6 | 30 / 15 | 15 | Epicuro |
| utilitarismo | 8 | 12 | 8 / 44 | FELICIDAD + 9 | 43 / 15 | 15 | J. S. Mill |
| etica | 17 | 12 | 8 / 51 | LIBERTAD + 8 | 48 / 15 | 23 | Sócrates |
| origen (Unidad I) | 15 | 13 | 8 / 55 | MILETO + 6 | 29 / 15 | 12 | Tales de Mileto |
| presocraticos (Unidad I) | 16 | 13 | 8 / 55 | PRINCIPIO + 9 | 28 / 15 | 11 | Heráclito |
| socrates (Unidad I) | 16 | 13 | 8 / 50 | SOCRATES + 8 | 28 / 15 | 16 | Sócrates |
| platon (Unidad I) | 17 | 13 | 8 / 52 | CAVERNA + 7 | 35 / 15 | 16 | Platón |
| aristoteles (Unidad I) | 17 | 13 | 8 / 54 | SILOGISMO + 9 | 34 / 15 | 16 | Aristóteles |
| metodo (Unidad I) | 16 | 13 | 8 / 55 | CRITICA + 7 | 33 / 15 | 13 | René Descartes |
| dualismo_platonico (Unidad II) | 16 | 13 | 8 / 55 | DUALISMO + 8 | 34 / 15 | 14 | Platón |
| antropologia_aristoteles (Unidad II) | 16 | 13 | 8 / 55 | SUSTANCIA + 9 | 39 / 15 | 12 | Aristóteles |
| descartes_sujeto (Unidad II) | 20 | 13 | 8 / 51 | COGITO + 6 | 29 / 15 | 16 | René Descartes |
| nietzsche_superhombre (Unidad II) | 19 | 13 | 8 / 47 | NIHILISMO + 9 | 29 / 15 | 13 | Friedrich Nietzsche |
| marx_alienacion (Unidad II) | 20 | 13 | 8 / 54 | TRABAJO + 7 | 31 / 15 | 11 | Karl Marx |
| sartre (Unidad II) | 16 | 13 | 8 / 46 | LIBERTAD + 8 | 30 / 15 | 11 | Jean-Paul Sartre |
| simbolo_tecnica_muerte (Unidad II) | 18 | 13 | 8 / 53 | SIMBOLO + 7 | 33 / 15 | — (sin video) | Ernst Cassirer |

**Aviso de sesión (2026-12-02):** sin sesión, al entrar a un tema, al material o a cualquier actividad aparece el cartel «Iniciá sesión» (`js/requiere-sesion.js`) con «Iniciar sesión» (vuelve a la página después de ingresar) o «Seguir sin guardar» (deja usar todo, con una franja roja fija arriba). Se vuelve a preguntar en cada ingreso a un tema desde el inicio. Una página nueva de tema o actividad tiene que cargar ese archivo.

**Regla general de contenido:** todo lo que se pregunta o se busca en una actividad (cuestionario, caza, crucigrama, mapa, examen) **tiene que estar en el material del tema**. Es el error que más apareció: palabras de crucigrama que el tema no trabaja, material copiado de otro tema, preguntas «según el texto» sin texto.

---

## 1. Material de lectura — `content.html`

- **Motor:** `js/readaloud-system.js` (lectura en voz alta) y `js/material-firebase.js` (guardado). Se abre desde el hub en un panel lateral.
- **Formato:** una `<div class="study-section" data-section="...">` por sección (la primera con `active`). Cada sección tiene:
  - `reading-header` con `<h3>` (emoji + título);
  - `<p class="readaloud" data-lang="es-AR">` con el texto (se permiten `<strong>`, `<em>` y `<br><br>` entre párrafos);
  - `reading-controls` (botón de micrófono y una pista `💡`);
  - `comprehension-check` (oculto) con una pregunta y **4 opciones, una con `data-correct="true"`**.
- **Configuración** en `<head>`: `window.ReadAloudSystemConfig = { tema, threshold: 0.80, sections: N, soundsPath, redirectTo: '../../tema.html?tema=<id>', celebrationEmojis, synonymMap }`. También el contador `0 / N secciones` del encabezado.
- **Puntaje (`material`):** secciones completadas ÷ total. Una sección se completa al leer en voz alta al menos el 80% del texto y responder bien la verificación; si se responde mal, las opciones se mezclan y se vuelve a intentar.
- **Estándar (Aristóteles):** 15 secciones de 40 a 100 palabras cada una (se leen en voz alta: más largas cansan); un recorrido completo del tema de lo básico a la síntesis, con una última sección de **síntesis**; preguntas de verificación sobre la idea central de la sección; `synonymMap` con los términos técnicos del tema.
- **Errores ya vistos:**
  - Material copiado de otro tema (Ética y Moral tenía el de «El Método»).
  - `redirectTo` apuntando a otro tema (Kant iba a `etica-kantiana` y Sartre a `antropocentrismo`; corregidos).
  - `sections` o `config.json` desactualizados respecto de las secciones reales.
- **Ayuda ante errores del micrófono (motor v1.2):** cada error muestra qué hacer y queda visible hasta volver a tocar el micrófono: navegador sin reconocimiento de voz (detecta si se abrió desde WhatsApp/Instagram o en iPhone), permiso denegado, micrófono ocupado, sin internet, no se escuchó la voz y lectura muy rápida (más de 4 palabras por segundo).
- **Resumen para la carpeta:** `resumen_material.html` (preguntas y respuestas de las verificaciones).
- **Prueba:** `ver_material.mjs`. La lectura en voz alta no se puede probar automáticamente.

## 2. Cuestionario — `quiz.js`

- **Motor:** `quiz.html` + `js/quiz-engine.js`. Mezcla preguntas y respuestas, tiene pistas y tiempo límite.
- **Formato:** `window.<ID_EN_MAYÚSCULAS>_THEME = { id, title, description, icon, gradient, difficulty, timeLimit, contentFile, metadata, questions: [...], stats }` (por ejemplo `ETICA_ARISTOTELES_THEME`; si el nombre no coincide, no carga). Cada pregunta: `{ id, question, answers: [{ text, correct, explanation }], hint, difficulty, topic }`, con **una sola** respuesta `correct: true` y una `explanation` en cada opción (también en las incorrectas: por qué está mal).
- **Puntaje (`quiz`):** correctas ÷ total.
- **Estándar (Aristóteles):** 13 preguntas de 5 opciones; distractores verosímiles (errores típicos de los alumnos, no absurdos); cada pregunta se responde con el material; la cantidad coincide con `questions` de la tarjeta en `js/main.js` y con `config.json`. (Ética y Moral usa 8 opciones por pregunta: también funciona.)
- **Resumen para la carpeta:** `resumen_cuestionario.html` (las respuestas se ven al aprobar con 80%).
- **Material en la ventana (botón «Material»):** el motor (v2.1) toma `content.html` y muestra solo el texto: todas las secciones, sin micrófono, barras ni verificaciones. Las pistas no deben repetir la respuesta ni la pregunta («Para qué.», «Dividir.»): tienen que orientar. **Estilo (como `etica_aristoteles`):** una o dos preguntas que guían, en voseo, de unos 100 a 180 caracteres, con un ejemplo cotidiano o un recuerdo del material, sin nombrar la respuesta correcta.
- **Prueba:** `jugar_quiz.mjs`.

## 3. Caza de conceptos — `conceptos.js`

- **Motor:** `caza_conceptos.html` + `js/caza-conceptos-engine-firebase.js` + `js/caza-conceptos-score.js` (+ `js/caza-ayuda.js`, ventana «Cómo se juega»).
- **Formato:** `window.CONCEPT_HUNT_CONFIG = { author, menuUrl: 'tema.html?tema=<id>', levels: [...] }`. Cada nivel: `{ html, hint, concepts: [{ term, meaning }], corollary: [dos frases] }`. El `html` del primer nivel es un `<p>`; los demás, `<div class="highlight-box"><h4>emoji Título</h4><p>...</p></div>`.
- **Mecánica:** el alumno toca las palabras importantes del párrafo. El motor resalta una parte de los conceptos como ayuda (70% en el nivel 1, 60%, 40%, 30% y 20% desde el 5). Al encontrar un concepto se abre una ventana al centro con su definición (motor v2.1): **es obligatoria y en voz alta** (motor v2.3, para practicar la lectura): la única indicación es el botón violeta «Tocá y leé en voz alta (+10)», que late hasta que se toca (no hay botón «Entendido»: motor v2.5). Al leer en voz alta el **70%** de las palabras (se marcan las leídas y la barra muestra el avance) el concepto ya cuenta (10 + 10 puntos), pero no se corta la lectura: la ventana se cierra sola al llegar a la última palabra o tras 2 s de silencio, sin música (motor v2.4). Con reconocimiento de voz (Chrome, Edge) se escucha palabra por palabra; sin él (Firefox, Safari, navegadores de apps) o si falla, el mismo botón graba al alumno (al terminar toca «Te escucho: tocá al terminar de leer») y la Cloud Function `transcribirLectura` lo transcribe con Gemini (si falta, dice qué porcentaje se entendió y pide grabar de nuevo). Solo en un aparato sin micrófono «Entendido» se habilita a los 3 a 8 s. La X violeta cierra siempre, pero antes de tiempo el concepto **no cuenta** y hay que volver a tocarlo. El texto no se puede seleccionar (así el celular no abre la búsqueda de Google al tocar palabras). En el celular la página no se amplía con doble toque y, si quedó con zoom, se quita al abrir el cartel (motor v1.5). Hay que encontrar **todos** los conceptos del nivel para avanzar. **Ayuda (motor v1.3):** cada 3 toques errados seguidos, un concepto oculto que falta se ilumina unos segundos, para que nadie quede trabado.
- **Para que lean el párrafo (motor v2.0, 2026-12-18):**
  - *Ventana «Cómo se juega»* al centro la primera vez en el dispositivo (`localStorage` `filosofia.caza.ayuda`); después, botón «?» del encabezado. Reemplaza las indicaciones fijas.
  - *Segundos de lectura:* al abrir cada párrafo con conceptos pendientes, 4 a 6 s (según el largo) solo para leer, con el aviso «Leé el párrafo con atención» (sin barra de tiempo desde el motor v2.4); tocar no cuenta (no corren mientras está abierta la ayuda).
  - *«Completá la frase»* al terminar cada párrafo: una oración completa del mismo párrafo con un concepto tapado y tres opciones (la correcta y dos conceptos que no están en la oración, primero del mismo párrafo). Desde el motor v2.1 no se pregunta por nombres propios (términos con mayúscula: autores, obras), salvo que el párrafo no tenga otro concepto, y los distractores tampoco son nombres. Se arma sola con el texto (`cazaArmarFrase`); la ventana tapa el párrafo, así se responde con lo leído. La errada se tacha y hay que elegir otra. Después aparece «¡Párrafo superado!» con puntos y puntería y las frases clave del párrafo; no se cierra solo: botón «Continuar» (en el último párrafo abre el resumen final).
  - *Puntería* en lugar de las 10 vidas: aciertos ÷ toques (conceptos y frase). 3 toques errados seguidos bloquean el párrafo 2 s («Leé de nuevo el párrafo») y después se ilumina la ayuda.
  - *Racha:* 3 aciertos seguidos valen ×2 y 5, ×3 (10 puntos por concepto y 20 por frase, con «+puntos» que flotan). La racha sigue entre párrafos.
  - *Medalla de oro:* al completar la caza, puntería final de 90% o más (con al menos 5 aciertos). Se guarda la mejor en `progreso_temas/{uid}_{tema}_caza.mejorPunteria` (`saveCazaPunteria`). Es un reconocimiento dentro de la caza: desde el 2026-12-19 no suma a la vitrina del inicio (las medallas de la vitrina son del examen oral). La partida (aciertos, errores, puntos) se guarda en `localStorage` `filosofia.caza.partida.<tema>` hasta completar la caza. **La nota de la actividad no cambia** (sigue siendo % de conceptos).
  - *Pantalla:* encabezado en una fila con íconos (volver, ?, resumen, sonido), una línea de datos (párrafo, faltan, racha, puntería), botones Anterior/Siguiente violetas.
- **Puntaje (`caza`):** conceptos encontrados ÷ total (los encontrados se acumulan entre intentos y dispositivos).
- **Retomar (motor v1.4):** al entrar se juntan los conceptos ya encontrados (pestaña + `foundConcepts` de Firestore, leídos con `loadCazaFoundConcepts()` de `js/caza-conceptos-score.js`); el juego abre en el primer párrafo con conceptos pendientes y muestra marcados los ya encontrados (también al volver con ◀). Si ya estaba todo, abre el resumen final. Prueba: `retomar_caza.mjs`.
- **Estándar (Aristóteles, revisado en v2):**
  - **8 niveles** de unos 6 conceptos (entre 44 y 55 en total), siguiendo el orden de las secciones del material.
  - **Sin `<strong>` ni `<b>`** en el texto: el motor resalta solo, y las negritas sueltas confunden y bajan la puntería.
  - Oraciones completas con punto: «Completá la frase» toma una oración (de punto a punto) que tenga un concepto; si son muy cortas (menos de 6 palabras) no se usan.
  - Los conceptos ocultos son los de término más corto: que sean conceptos reconocibles (no «latín» o «mos» sueltos), y si una palabra parecida del párrafo no es concepto, reformular (p. ej. «griego» no y «latín» sí confunde).
  - Cada `term` aparece **literal** en el texto de su nivel, como palabra completa (sin distinguir mayúsculas). Términos de varias palabras **con espacios**, no con guiones (`virtudes éticas`, no `virtudes-eticas`).
  - Sin términos repetidos en un nivel y, en lo posible, sin uno contenido en otro.
  - `meaning` claro para un alumno de 17 años; pista en voseo («Identificá…»); dos corolarios.
- **Errores ya vistos:** cazas viejas de 2 o 3 niveles, negritas en todo el texto, términos con guiones que no coincidían con el texto, niveles sobre otro tema.
- **Resumen para la carpeta:** `resumen_conceptos.html`.
- **Pruebas:** `verificar_caza.js` (texto), `jugar_caza.mjs` (la juega completa) y `ver_caza.mjs` (pantalla, ayuda, lectura, puntería, frase en todos los temas, medalla).

## 4. Crucigrama — `crossword_config.js`

- **Motor:** `crossword.html` + `js/crossword_engine.js` + `js/crossword-score.js`.
- **Formato:** `window.CROSSWORD_CONFIG = { title, central, entries: [{ answer, clue, crossIndex, seccion?, frase? }], promptText, sounds, options, educational: { introduction, conclusion, keyWords }, metadata }`, dentro del bloque `try` con la validación que traen los archivos. `central` es la palabra vertical; `crossIndex` es la posición de la letra de la central por la que cruza cada palabra horizontal, y la palabra **tiene que contener esa letra**. Respuestas sin acentos ni espacios.
- **Mecánica (motor v3.2, 2026-11-19):** el alumno elige una palabra tocando el tablero o la **lista de definiciones numeradas** (o con «Otra palabra») y escribe tocando las casillas (el campo de texto está encima, así se abre el teclado del celular). La letra del cruce aparece como guía. Mientras escribe solo ve cuántas letras faltan; al verificar una respuesta equivocada, las letras bien ubicadas quedan en verde y las demás en rojo, y cuenta como intento. Las palabras resueltas se recuerdan al recargar (por alumno, en ese navegador).
- **Pistas (motor v3.3):** botón «Pista», hasta 3 por palabra: 1) la sección del material donde está (si el título contiene la palabra, se tapa); 2) la primera letra (queda de guía); 3) la oración del material con la palabra como «_____» (si no hay, otra letra). Se sacan solas de `content.html`, eligiendo la oración sin otras respuestas del crucigrama y que no sea una lista; si no sirven, se fijan a mano en la entrada con `seccion` y `frase` (como en `etica_aristoteles`). Cada pista resta 3 puntos de juego a esa palabra; no cambia el %. Si la palabra no está en el material, la pista 1 lo indica sin mentir: es señal de que hay que cambiar la palabra.
- **Puntaje (`cruci`):** palabras resueltas ÷ total (100% al completar). El puntaje de juego y la precisión que se ven en pantalla son aparte.
- **Estándar (Aristóteles):** la central es el concepto clave del tema (VIRTUD) y hay **una palabra por letra**; todas las palabras y pistas salen del material; definiciones que no regalen la respuesta; `seccion` y `frase` revisadas para cada palabra (la frase no debe contener otras respuestas del crucigrama).
- **Cartel de inicio y cierre** (`js/educational-modal.js` v1.1.0, motor v3.4): al empezar se ven `educational.introduction`, los `keyWords` que **no** son respuestas (ni las contienen) y un objetivo propio; `educational.conclusion` («¡Razonaste como…! Repasaste…») se muestra en el cartel de crucigrama completo. Antes, en 14 temas, «Conceptos clave» y el «Objetivo» mostraban todas las respuestas antes de jugar.
- **Errores ya vistos:** palabras que el tema no trabaja (Ética y Moral tenía existencialismo, teleología, casuística y altruismo); pistas casi iguales para dos palabras (Kant: DEBER y OBLIGACION); pistas genéricas que no son del tema. Del motor (corregidos para todos): contaba doble cada respuesta (2026-10-28); en el celular podía no abrirse el teclado, decía «¡Respuesta correcta!» mientras se escribía y no dejaba verificar una respuesta equivocada (2026-11-19).
- **Pruebas:** `verificar_tema.js` (controla los cruces) y `jugar_crucigrama.mjs`.

## 5. Mapa conceptual + juego de pares — `mapa.html`

- **Motor:** `js/mapa-system-fixed.js` + `js/mapa-system-score.js` (módulo).
- **Formato:**
  - En `<head>`, `window.MapaSystemConfig = { tema: '<id>', redirectTo: '../../tema.html', soundsPath, gameEnabled: true, autoTrackProgress: true, gameData: [15 × { term, definition }], sounds, celebrationEmojis, gameEmojis }`.
  - El árbol en `<section class="tree">` con `<ul>/<li>` anidados. Cada nodo es `<div class="node" data-title="...">` con `toggle`, `title`, `desc` y, si corresponde, un `badge`.
  - Panel «Palabras Clave» con **los mismos 15 pares** que `gameData`, ventana del juego (`#gameOverlay`) y un panel de «Guía rápida».
  - Copiar la estructura completa de `themes/etica_aristoteles/mapa.html`.
- **Tutorial de la primera vez** (`js/mapa-system-fixed.js` v2.0, vale para todos los mapas): ventana tipo juego («Misión: recorré el mapa y ganá el juego de pares») con las dos fases (recorrer los N cuadros, 30%; juego de pares, 70%) y la meta. Se cierra con «¡A jugar!» (violeta) o Escape y se ve una sola vez por dispositivo (`localStorage` → `tutorialMapa.visto`). El botón violeta «Cómo se juega», que el motor agrega al lado de «Expandir Todo» (con 12 px de espacio), lo vuelve a abrir. Desde v2.1 «Expandir Todo / Colapsar Todo» es **un solo botón** (`#expandAll`) que cambia según el estado del árbol; `#collapseAll` queda oculto. No hay que tocar el `mapa.html` de cada tema.
- **Barra de progreso** (`js/mapa-system-score.js` v3.3): una sola línea tipo juego dentro de la barra superior (que queda fija al bajar): MAPA con un bloque por cuadro visitado (x/N), JUEGO con candado hasta completar el mapa y después un bloque por par, y una medalla con el % (gris; bronce desde 60, plata desde 80, oro en 100) y el récord (en el celular, el récord queda en el globito de la medalla). Los avisos «100% para jugar» y «80% para aprobar» están en el globito y en el tutorial.
- **Puntaje (`mapa`):** 30% nodos recorridos + 70% juego de pares; el juego se habilita al recorrer todo el mapa.
- **Estándar (Aristóteles):** 28 nodos o más (concepto raíz → ramas por eje del tema → hojas con ejemplos), descripciones de una o dos líneas con `<strong>` en lo central, 15 pares que coinciden con los conceptos del material.
- **Errores ya vistos:** mapas del sistema viejo (`js/mapa-firebase-simple.js`), que puntúan solo el recorrido y no tienen juego que sume (Origen y Sartre siguen así).
- **Prueba:** `jugar_mapa.mjs`.

## 6. Video + cloze — `VIDEO_CONFIG` + `cloze_test.js`

- **Motor:** el modal del hub (`tema.html`): abre el video y el cálculo del puntaje está en el «parche de integración Firebase» del final de `tema.html`. (`js/cloze_&_video-config.js` no se usa: su integración se omite al cargar.)
- **Pantalla:** el ejercicio se abre desplegado junto al video (en compu, video a la izquierda y ejercicio a la derecha; en celular, video arriba y ejercicio abajo, con su propio scroll). El botón violeta «Ocultar ejercicio / Mostrar ejercicio» solo lo pliega.
- **Tutorial de la primera vez** (`tema.html` v2.5): al abrir por primera vez un video con ejercicio (cualquier tema) aparece una ventana tipo juego («Misión: completá las N frases del video») con los 3 pasos, las ayudas (Pista, Ver video, Ocultar ejercicio) y la meta (todas en verde = 100%). El video espera en pausa hasta «¡A jugar!» (violeta) o Escape. Se ve una sola vez por dispositivo (`localStorage` → `tutorialVideo.visto`; para volver a verlo está el botón violeta «Cómo se juega» en el encabezado del ejercicio, v2.6).
- **Formato del video** (`temas_data.js` → `VIDEO_CONFIG[<id>]`): `{ youtubeId, startTime, endTime, title, duration }`; para un video vertical (YouTube Short) se agrega `type: 'short'` y el hub lo muestra en 9:16 (al costado del ejercicio en compu, más chico arriba en el celular), como en `linea_tiempo`. El `youtubeId` son los 11 caracteres del video (de `https://youtu.be/XXXXXXXXXXX` o `watch?v=XXXXXXXXXXX`), sin `&t=`, `?si=` ni nada más.
- **Formato del cloze:** `window.CLOZE_TEST = { title, items: [...] }`. Cada ítem: `{ id, text, feedbackOK, feedbackKO, videoHints: [3 pistas], videoSegment: { start, end } }`. En `text`, cada hueco es `[[respuesta|alternativa aceptada|...]]`. `videoSegment` está en segundos **contados desde `startTime`**. Ojo: varios archivos tienen primero un bloque viejo comentado y después el real (`window.CLOZE_TEST = {` sin `//`).
- **Puntaje (`video`):** ejercicio completo = **100%**. Si no está completo: 30% ver el video + 70% del cloze (el video se da por visto al pasar la duración del segmento `endTime - startTime` con la ventana abierta; reabrirlo ya no lo borra). El avance del ejercicio vive en `sessionStorage` (se pierde al cerrar la pestaña); Firestore guarda el mejor puntaje.
- **Estándar (Aristóteles):** 17 huecos en orden con el video; `endTime` ≥ `startTime` + el `end` del último hueco (si no, los últimos huecos quedan sin video); la frase del hueco reproduce lo que se dice en ese tramo.
- **Errores ya vistos:** `youtubeId` con `&t` pegado (Kant: el video no cargaba), `endTime` que cortaba antes del cloze (Kant, Antropocentrismo, Ética y Moral, Hedonismo).
- **Prueba:** `verificar_tema.js` (ID y corte) y `jugar_video.mjs` (ejercicio desplegado, botón, completar y guardar 100%). Que cada hueco coincida con lo que dice el video hay que mirarlo a mano.

## 7. Examen oral con el filósofo — `examen.json` (solo temas con examen)

- **Motor:** `dialogo/examen.html` + Cloud Functions `examenEstado`, `examenIniciar` y `examenResponder` (ver `docs/ARQUITECTURA.md` §7). El tema tiene que estar en `EXAMEN_CONFIG` (`temas_data.js`).
- **Formato del banco:**
  - `_info` y `version`; `filosofo` (igual que en `EXAMEN_CONFIG`); `unidad` (`UNIDAD_I/II/III`, igual que la tarjeta de `js/main.js`: la usan el short y su pregunta); `tema` (título largo); `intro`;
  - `conceptosClave` (vocabulario que la IA tiene en cuenta al corregir);
  - `notaAprobacion` (6), `intentosPorDia` (2), `minimoPorActividad` (60), `actividadesRequeridas` (`["quiz","caza","video","cruci","material","mapa"]`), `cantidadEjes` (4);
  - `aperturas`: 6 escenas `{ id, texto }`: momentos de la vida del filósofo con los que abre el examen;
  - `ejes`: 12 × `{ id, titulo, guia, claves, resumen, palabras: [5], ejemplo }`. `guia` y `claves` son para la IA (qué preguntar y qué esperar); `resumen`, `palabras` y `ejemplo` son para el alumno (resumen final);
  - `casos`: 8 × `{ id, texto, claves }`: situaciones de la vida de un adolescente para aplicar el tema;
  - `reflexiones`: 5 × `{ id, texto }`: preguntas personales;
  - `practica`: 8 preguntas para el resumen final (parecidas a las del examen, pero distintas).
- **Estándar (Aristóteles, Hedonismo, Utilitarismo, Ética y Moral):** los 12 ejes recorren el material completo; `claves` con lo mínimo que tiene que decir un alumno para aprobar; `resumen` de 2 o 3 oraciones en voseo; `ejemplo` cotidiano (escuela, amigos, familia, redes); casos sin respuesta única, que obliguen a usar los conceptos.
- **Puntaje (`examen`):** nota × 10, la guarda solo la función. Aprueba con 6.
- **Devolución:** al terminar, el alumno ve la nota, un mensaje general y la devolución de cada pregunta (qué estuvo bien, para mejorar, nivel por criterio, qué idea repasar del resumen final). Las 2 ideas más flojas vuelven en el intento siguiente, junto con 2 nuevas.
- **Respuestas escritas, sin pegar y con tiempo:** no se puede pegar ni insertar un bloque de golpe (queda registrado). Hay 5 min por respuesta (V8.16): si se pasa, la termina igual, pero queda marcada «fuera de tiempo», el docente lo ve y la corrección lo tiene en cuenta.
- **Sin corregir:** si la IA no responde al terminar, el examen queda «Sin corregir» con las respuestas guardadas; lo puede corregir el alumno («Reintentar corrección») o el docente desde `examenes.html` (botón «Corregir», functions V8.4).
- **Pruebas:** `hub_examen.mjs`, `examen_funciones.cjs` y `examen_reloj.mjs` (con el emulador; la IA está simulada). El examen con la IA real hay que probarlo a mano, en «Vista: Como alumno».
- **Con short filosófico:** si el alumno completó la ficha del short del tema (§7 bis), la pregunta de reflexión se reemplaza por una sobre su video, con el campo de la unidad (V8.14).

## 7 bis. Short filosófico — `short.html?tema=<id>` (solo temas con examen, antes del examen)

Cierre creativo del tema: el alumno hace **con su celular** un video corto que transmite una idea del tema y que impacte y llegue a la mayor cantidad de personas posible. La forma la elige él (puede aparecer, actuar, dibujar, usar texto o IA como ayuda). Se hace **solo o en grupo de 2 o 3**: cada integrante completa su propia ficha con sus palabras y el filósofo le pregunta a cada uno en su examen. Se simplificó el 2026-12-20 para ver si escala; si escala, se mejora.

- **Misión según la unidad** (del `unidad` del `examen.json`): Unidad I, despertar el asombro y dejar una **pregunta filosófica**; Unidad II, **qué dice el filósofo sobre el ser humano**; Unidad III, **el valor moral** que defiende y cómo cambia una decisión de la vida diaria.
- **Ideas del tema para elegir:** los títulos de los 12 ejes del `examen.json`.
- **Cómo hacerlo:** guion de gancho, idea y cierre; un ejemplo cercano; vertical, 30 a 60 s; luz, sonido y subtítulos; edición con el celular y música sin derechos de autor.
- **Cuidados:** que estén de acuerdo los que aparecen; sin datos personales; **no subirlo a YouTube ni a redes**.
- **Cómo se comparte:** en el grupo de WhatsApp del curso, donde el docente hace una encuesta. Si gusta y el docente lo decide, llega a otros grupos de la escuela y, más adelante, a las redes; recién ahí se piden los permisos de los padres.
- **Ficha mínima:** título (3-80), la idea con sus palabras (20-400), el campo de la unidad (3-200), los compañeros del grupo (opcional: hasta 2, elegidos de la lista del curso: el primer selector dice «Lo hice solo» y el segundo aparece al elegir el primero, que da la función `companerosCurso`) y dos casillas obligatorias: «Lo compartí en el grupo» y «Todas las personas que aparecen aceptaron aparecer». Contadores y errores claros antes de enviar.
- **Estados:** Entregado → el docente lo marca como Hecho o pide cambios con un motivo (`shorts_docente.html`); cada corrección vuelve a Entregado. Hecho ya no se edita; el docente anota hasta dónde llegó: el curso, la escuela o las redes.
- **Puntaje:** ninguno; no cuenta en el avance del tema ni bloquea el examen. Vitrina: una claqueta por short hecho y otra si llegó a la escuela o a las redes. En el examen oral, el filósofo le pregunta por su video (en lugar de la reflexión personal).
- **Datos:** `shorts/{uid}_{tema}` (ver `docs/ARQUITECTURA.md` §4). Reglas en `firestore.rules` v1.6.0.
- **Pruebas:** `ver_shorts.mjs`, `shorts_reglas.cjs` y `shorts_examen.cjs`; las claquetas, en `ver_vitrina.mjs`; la unidad del `examen.json`, en `verificar_tema.js`.

## 8. Resumen final del tema — `resumen_tema.html` (solo temas con examen)

Sale del mismo `examen.json`: intro, los 12 ejes (resumen, palabras clave, ejemplo) y las 8 preguntas de práctica. Se desbloquea con el mismo requisito que el examen (60% en cada actividad); el admin en vista Docente lo ve siempre. Se puede imprimir o copiar para la carpeta. Prueba: `resumen_final.mjs`.

## 9. Actividades de la línea de tiempo — `hitos.js` + `termometro.js` (tema `linea_tiempo`)

Un tema puede tener **actividades propias** en lugar de las de siempre: se listan en `temas_data.js` → `ACTIVIDADES_TEMA` (`linea_tiempo`: material, video, explorar, ordenar, simultaneo, termometro, quiz; y `orientacion_vocacional`: dialogo). Con eso, el hub muestra solo esas tarjetas y promedia esas actividades, las tarjetas del inicio cuentan «x / 8» con ellas, y `examen.json` → `actividadesRequeridas` debe tener la misma lista (lo controla `verificar_tema.js`).

- **Página y motor:** `linea.html?tema=<id>&modo=<actividad>` con `js/linea-tiempo.js` (módulo; guarda con `saveProgress`, `lessonId` = modo).
- **Datos:** `themes/<id>/hitos.js`: `LINEA_EJES` (5 ejes con color), `LINEA_ERAS` (épocas en orden) y `LINEA_HITOS` (id, year, sort, clave, era, axis, title, intro, desc, philosophy, figures). `sort` es el año para ordenar; en los filósofos, el de su obra clave (Kant 1781), y `clave` dice qué pasó ese año. La época sale de `sort`. `themes/<id>/termometro.js`: `LINEA_TERMOMETRO` (por eje: 4 hitos, pregunta, 3 opciones, correcta y porqué; y la pregunta final).
- **Explorar (`explorar`):** hitos por épocas o a escala real (zoom 12.000 años / desde la escritura / 1000 / 200 años) y el reloj de la humanidad. Cada ventana se lee **en voz alta** (desde 2026-11-27: mismo lector que el material, `ReadAloudParagraph` de `js/readaloud-system.js`, 80% de las palabras y control de velocidad); recién ahí el hito cuenta como leído. Abrir y cerrar no cuenta. Sin reconocimiento de voz (Firefox, apps, algunos iPhone) la ventana avisa que hay que usar Chrome o Edge con micrófono. % = hitos leídos ÷ total; los leídos se guardan en `foundConcepts` con el prefijo `voz:` (lo marcado antes sin leer no cuenta) y se retoman en otro dispositivo. En el Termómetro la misma ventana se abre sin pedir lectura.
- **Ordenar (`ordenar`):** 8 rondas de 5 hitos, de lo lejano a lo cercano (distancia mínima entre hitos de 600 a 12 años). % = posiciones correctas ÷ 40.
- **Al mismo tiempo (`simultaneo`):** 10 preguntas: dado un hito, elegir el de otro eje con menos de 50 años de diferencia (los otros tres están a 250 años o más). % = aciertos ÷ 10.
- **Termómetro (`termometro`):** por eje, juzgar 3 pasos (avanzó / siguió igual / retrocedió; sin respuesta correcta, dibuja el gráfico del alumno: saldo acumulado desde el punto de partida con área verde si queda mejor que al inicio y roja si queda peor, flecha ▲ = ▼ en cada paso, año de cada hito, saldo grande «+2 Avanzó / 0 Igual / -1 Retrocedió» y animación al elegir; el resumen muestra los 5 gráficos con su saldo) y elegir la conclusión mejor fundada; al final, ¿progresa la humanidad? % = 40 × pasos ÷ 15 + 60 × conclusiones bien fundadas ÷ 6.
- **Pruebas:** `verificar_tema.js linea_tiempo` (hitos, termómetro, examen) y `jugar_linea.mjs` (hub, las 4 actividades jugadas al 100%, lectura en voz alta simulada en Explorar y retomar).

## 10. Orientación Vocacional Filosófica — `themes/orientacion_vocacional/` (tarjeta «Vocacional»)

No es un tema con hub: la tarjeta abre la presentación (`content.html`) y el botón «Comenzar mi exploración» abre `dialogo/chat_vocacional.html`. Una sola actividad (`ACTIVIDADES_TEMA.orientacion_vocacional = ['dialogo']`). La lógica que comparten las dos páginas (áreas, situación, cruce con el banco, calendario) está en `js/vocacional.js`.

- **Datos de Tucumán:** `opciones.json` v2.0 (rutas rápida, media y larga; 23 opciones con nombre, qué, duración, costo, dónde, contacto, inscripción y fuente, más `id` —no cambiarlo: lo guardan las fichas—, `areas` RIASEC, `zona` (capital, interior, toda u otra_provincia), `trabajando` (si, depende o no), `meses` típicos de inscripción y `gratis`; becas con sus meses y consejos). Incluye oficios, institutos, UNT por áreas, UTN y las fuerzas de seguridad y armadas (Policía de Tucumán, Gendarmería, Ejército). Lo usan la presentación, la ficha y el orientador (la función lo lee desde Pages, así que **se actualiza con git, sin deploy**). Revisarlo cada año (fechas de inscripción, convocatorias, contactos, montos) y cambiar `actualizado`.
- **Presentación y explorador:** `content.html` muestra las rutas y un explorador de todas las opciones con filtros (área, ruta, zona, cursado trabajando, gratuitas, búsqueda) y la próxima inscripción probable de cada una. Si el alumno ya hizo el autotest en ese dispositivo, marca «Encaja con tu perfil» y ordena por eso. `content.html?op=<id>#explorar` abre y resalta una opción.
- **Paso 1, autotest:** 18 frases (3 por área del modelo RIASEC: Hacer, Investigar, Crear, Ayudar, Emprender, Organizar) con «Me encanta / Me gusta / Más o menos / No me gusta». Da el perfil en %, las 2 áreas más altas con ejemplos y 3 opciones del banco que encajan. Desempate: cantidad de «Me encanta» y, si sigue, la persona elige. **«Tu situación»** (opcional): 4 preguntas (trabajar, zona, cuándo empezar, cuánto tiempo) que quedan solo en el dispositivo y van a la función en `contexto.situacion`.
- **Paso 2, diálogo:** 10 mensajes con el orientador (`chatFilosofo`, `orientador_vocacional`). El chat manda `contexto` (número de intercambio, edad, año, perfil, situación) y la función arma la fase: I pasiones y contexto (1-3; si ya marcó su situación, no se la pregunta), II fortalezas (4-5), III valores, filosofía y rutas con años reales (6-8), IV opciones concretas del banco (9) y cierre con primer paso sin preguntas (10). Mínimo 20 caracteres por mensaje. Si la IA no responde, el mensaje vuelve al cuadro y no cuenta.
- **Ejercicio «¿Situación o excusa?» (Sartre):** antes de armar la ficha, 6 frases para marcar con devolución; «Armar mi plan» se habilita al marcarlas. Opcional: una frase propia y cómo decirla de otra manera (queda en la ficha y la ve el docente).
- **Paso 3, «Mi plan»:** pedido con `modo: "plan"`; la IA devuelve JSON (resumen, intereses, fortalezas, valores, 2-3 opciones del banco con id, ruta, porqué y primer paso, próximos pasos con fecha, becas y una pregunta filosófica). Cada opción muestra la inscripción, la próxima fecha probable y el contacto del banco, con enlace al explorador. Los pasos se tildan (`hechos`, se guardan también en Firebase) y «Agregar recordatorios al calendario» baja un .ics con las inscripciones y Progresar. Si la IA no responde, la ficha de respaldo trae el perfil, 3 opciones del banco con pasos y la síntesis del orientador. Se imprime o guarda en PDF.
- **Puntaje:** 9% por intercambio (90% al terminar el diálogo) y 100% con la ficha (`lessonId` `dialogo`).
- **Retomar y privacidad:** autotest, situación y conversación quedan en el dispositivo (`localStorage`, clave `vocacional.v2.<uid>`); en Firebase se guarda solo la última ficha (`planVocacional`, sin datos económicos ni familiares ni la situación). En otro dispositivo se muestra la ficha guardada y se pueden seguir tildando los pasos.
- **Docente:** `planes_vocacionales.html` (fichas de la clase por curso, resumen del curso: sin ficha, rutas, % de pasos tildados, área más fuerte y opciones más elegidas; se abre desde el inicio, la presentación o el chat con la cuenta docente).
- **Pruebas:** `jugar_vocacional.mjs` (páginas) y `vocacional_funcion.cjs` (función con IA simulada).

## 10 bis. Diálogo para tu proyecto — `dialogo/proyecto.html` (tarjeta en «Diálogos»)

No es un tema con hub: ayuda a preparar los dos proyectos (Detective filosófico, Unidad II; Proyecto Final, Unidad III). Se abre desde la tarjeta o desde el botón «Consultar a un filósofo» de cada guía (`projects/guia.html`, con proyecto, caso y pregunta ya elegidos).

- **Elegir:** proyecto, caso o tema, pregunta (de la guía o propia), postura (opcional), etapa (entender la pregunta, investigar pensadores, hipótesis, argumentos y objeciones, afiche y exposición) y con quién hablar. Los datos salen de `projects/guias/<caso>.js`.
- **Personajes:** Sócrates tutor (viene elegido: solo pregunta y presenta a los pensadores de la guía) o un pensador del caso que tenga tema y examen en la app (su `enlace` apunta a un tema cuyo `examen.json` tiene `filosofo` igual a su nombre). Se agrupan «de su postura» y «de otra postura»; el de otra postura plantea objeciones. El personaje se arma con `intro`, `conceptosClave` y el resumen de cada eje del `examen.json`: para sumar un pensador basta con que tenga examen.
- **Diálogo:** 8 intercambios, mínimo 10 caracteres por mensaje; desde el 2.º se puede terminar antes. Respuestas de 2 a 4 oraciones que terminan con una pregunta; no escribe la hipótesis, argumentos ni textos para copiar, y no inventa citas.
- **Ficha «Lo que me llevo»:** pregunta afinada, lo que aclararon, objeciones a responder, pensadores para leer, preguntas probables del curso y próximo paso. Copiar o imprimir.
- **Puntaje:** ninguno (uso libre). Límite: 3 diálogos nuevos por día (el docente sin límite). El que queda sin terminar se puede retomar (hasta 2 horas sin actividad).
- **Guardado y docente:** la Cloud Function `dialogoProyecto` guarda conversación y ficha (`dialogos_proyecto`); el alumno ve el aviso de que el docente las lee en `dialogos_proyecto.html`.
- **Prueba:** `ver_dialogo_proyecto.mjs`.

## 10 ter. Diálogo con Aristóteles — `dialogo/index.html` + `dialogo/chat.html` (tarjeta en «Diálogos»)

Conversación libre con Aristóteles sobre la virtud, el término medio y la eudaimonía (Cloud Function `chatFilosofo`, prompt `PROMPTS_SISTEMA.aristoteles` en `functions/index.js`).

- **Diálogo:** 7 intercambios, mínimo 30 caracteres por mensaje, 3 pistas fijas. Saludo con el nombre, la edad y el signo del alumno (el horóscopo como anzuelo: el carácter se forma por hábitos). Si la IA no responde, el mensaje vuelve al cuadro y no cuenta.
- **Puntaje:** intercambios (40 %), conceptos clave usados (30 %; se reconocen aunque falten tildes), largo promedio de las respuestas (20 %) y participación (10 %). Aprueba con 75 %. Se guarda al recibir la respuesta al intercambio 7 (`dialogo_aristoteles`, `lessonId` `dialogo`); si sale antes, no se guarda.
- **Prueba:** `ver_dialogo_aristoteles.mjs`.

## 11. Prueba escrita para imprimir — `prueba_escrita.json` (opcional, la arma el docente)

No es una actividad de la app: es una evaluación en papel de 100 minutos para quien no puede o no quiere hacerla en pantalla. La abre el docente desde la tarjeta «Progreso de alumnos» del inicio → «Pruebas escritas para imprimir» (`prueba_escrita.html`, solo admin; motor `js/prueba-escrita.js`). Temas que la tienen: `PRUEBAS_ESCRITAS` en `temas_data.js`.

- **Texto:** se toma **tal cual del material** (`content.html`: título `h3` y párrafo `p.readaloud` de cada `.study-section`, sin emojis), así que no hay que escribirlo. `fragmentos`: `"todos"` o la lista de `data-section` a usar. Los fragmentos se numeran (1, 2, 3…) y las preguntas los citan con `{f:<data-section>}` («según el fragmento 6»).
- **Formato impreso:** A4, márgenes 1,2 cm, Arial 10, interlineado 1,15, texto y preguntas a dos columnas. Pie de cada hoja: «Profesor Julio A. Lazarte» y número de página (recuadros `@page`; con ellos Chrome no imprime su encabezado ni su pie, que mostraban la fecha y la dirección de la página). **Cuadernillo** (texto + preguntas, máximo 4 caras = 2 hojas doble faz; no se escribe en él y se puede volver a usar), **hojas de respuestas** (2 por A4, cortar por la línea: grilla para rodear A-D y renglones para las abiertas) y **clave** (1 hoja: letras de las dos versiones, qué evalúa cada pregunta, criterios de las abiertas y escala de notas).
- **Versiones A y B:** mismas preguntas. La A respeta el orden del archivo; la B las mezcla dentro de cada nivel (se mantiene la escalera fácil → difícil). Las opciones se mezclan siempre igual (semilla fija) y las respuestas correctas quedan repartidas por igual entre A, B, C y D.
- **Formato del archivo:** `preguntas` (18): `{id, tipo: "opcion" | "dos_niveles", nivel: 1-3, evalua, texto, opciones[4], correcta: 0-3}`; las de dos niveles tienen además `porque: {texto, opciones[4], correcta}`. `abiertas` (2): `{id, texto, lineas, puntos, criterios[]}`. `glosario`: `{termino, definicion}`. En el archivo la correcta puede estar en cualquier posición (la página la reubica).
- **Puntaje:** 1 punto por pregunta de opción múltiple (las de dos partes, solo si acierta a y b) + puntos de las abiertas (hoy 18 + 6 = 24). Escala del 60%: el 60% del puntaje (redondeado hacia arriba) es 6.
- **Estándar de calidad:** ninguna pregunta se responde copiando una frase: inferencia, aplicación a casos de la vida de los alumnos (Tucumán, escuela, trabajo, barrio, redes), análisis de argumentos, distinguir conceptos y evaluar objeciones. Niveles: unas 6 de nivel 1, 7 de nivel 2 y 5 de nivel 3; 3 de dos niveles (respuesta + por qué). Opciones incorrectas armadas con los errores típicos (felicidad = placer, término medio = mitad, prudencia = viveza…), sin «todas las anteriores» ni dobles negaciones, y de largo parecido a la correcta (que la correcta no sea siempre la más larga). Sin trampas.
- **Pruebas:** `verificar_tema.js` (formato) y `ver_prueba_escrita.mjs` (páginas A4, clave, versiones).

## 12. Relatos para pensar — `relatos/relatos.js` + `relatos/relato.html` (filtro «Relatos»)

Lectura distendida, sin conexión con el resto de la app: no es una actividad con puntaje, no tiene preguntas y no guarda progreso. Cada relato tiene su tarjeta en el inicio (`difficulty: 'RELATOS'`) que abre `relatos/relato.html?r=<id>`.

- **Formato** (un objeto por relato en `RELATOS`): `id`, `categoria` (Mitos, Leyendas, Parábolas y fábulas, Cuentos, Anécdotas de filósofos, Para creer en vos o Para los días difíciles: agrupa la lista), `titulo`, `subtitulo` (la pregunta o idea que despierta), `icono` (decorativo), `origen` («Mito griego que cuenta Platón…»), `narracion` (párrafos de texto plano), `ensenanzas` (`{titulo, texto}`), `frase` (para llevarte), `autorFrase` (opcional, solo si la frase es una cita segura) y `fuente` (obra y pasaje, con «Versión propia para la app»).
- **Estándar de calidad:** versión propia (no copiada de una traducción), en castellano sencillo para alumnos de 17 años, con voseo en los diálogos y las enseñanzas; 6 a 10 párrafos y 300 a 500 palabras de narración (las parábolas breves, desde 200), unos 2 o 3 minutos con las enseñanzas; fiel a la fuente antigua, y si se suma algo de versiones posteriores se dice (p. ej. la hija de Midas); 3 o 4 enseñanzas que explican lo narrado sin pedir análisis al alumno, al menos una ligada a un filósofo y una a la vida de hoy; la frase final, breve y sin atribuir a un autor si no es una cita segura. Contenido: valores y principios éticos (justicia, medida, libertad, verdad…). **Derechos de autor:** solo mitos, leyendas, cuentos populares y obras de dominio público (en Argentina, 70 años después de la muerte del autor), siempre contados en versión propia; si una parábola tradicional la difundió un autor actual (p. ej. Bucay), se cuenta la historia con palabras propias y se lo nombra en `origen`. Nada de cuentos de autores con derechos vigentes (García Márquez, Cortázar, Bucay o de Mello cuando el cuento es suyo).
- **«Para los días difíciles»** (relatos para quien pasa un mal momento: vacío, tristeza, sentirse insuficiente, solo o fuera de lugar): acompañan sin «positivismo tóxico» (nada de «todo va a estar bien» ni «sonreí»): reconocen el dolor, le ponen nombre y muestran un camino posible, pequeño y concreto; al menos una enseñanza invita a hablar con alguien de confianza. La página les agrega sola el recuadro de ayuda (líneas 135 y (011) 5275-1135, 107, 911): no hace falta escribirlo en el relato. Lenguaje que no dé por sentado el género (`sola o solo`).
- **Criterios psicopedagógicos** (2026-12-23): el lector piensa primero qué le dejó la historia (pausa antes de las enseñanzas); se puede entrar por lo que uno siente («¿Cómo estás hoy?», `ANIMOS`: ponerle nombre a la emoción ya ayuda a regularla); el acceso a la ayuda está en todos los relatos, no solo en los de días difíciles; «Escuchar» para quien lee con dificultad; un minuto de respiración guiada antes de los relatos de días difíciles. Sin registro de lecturas por alumno: la confianza es lo que hace funcionar la sección. Protagonistas diversos (mujeres: Hipatia, Sor Juana) y leyendas del NOA (Kakuy, Coquena). Al citar a alguien, verificar que la frase sea suya (ver Hipatia).
- **Recorrido interior** (`relato.html?recorrido`, `RECORRIDO` en `relatos.js`): 4 etapas con 4 relatos cada una (16 en total). La brújula de cada etapa orienta la mirada sin decir qué pensar ni hacer preguntas. Se presenta como recorrido «interior» (búsqueda de sentido y autoconocimiento, sin religión). Sin espacio de escritura (decisión del docente). Para cambiar el orden o los relatos de una etapa, editar solo `RECORRIDO`.
- **«Para creer en vos»** (autoestima, pensada para alumnas y alumnos callados, aplicados y exigentes consigo mismos, que dudan de sí aunque les vaya bien): el valor propio más allá del rendimiento y de la mirada ajena, la voz crítica interna, la duda como parte de pensar y el perfeccionismo. Sin recuadro de ayuda.
- **Prueba:** `ver_relatos.mjs`.

## 13. Taller «Pensar la política» — `politica/politica.js` + `politica/politica.html` (filtro «Taller»)

- **Qué es:** herramientas de pensamiento crítico para un año electoral, sin puntaje ni Firebase. Cuatro partes: relatos (9, con «La idea», «Para debatir» y «La otra mirada»), señales de alerta autoritaria (10, con termómetro y ejemplos históricos), «Lo que se ve y lo que no se ve» (6 preguntas y 7 casos) y detector de falacias (10 y práctica de 10 frases). Inicio con 5 reglas para debatir y una guía para usarlo en 4 clases.
- **Estándar:** no dice a quién votar ni nombra partidos ni políticos argentinos actuales (la prueba lo controla); cada relato y cada caso trae el mejor argumento del otro lado; los ejemplos de autoritarismo incluyen gobiernos de izquierda y de derecha; los casos de costos incluyen medidas que suelen defender sectores distintos. Textos en versión propia y de dominio público (Bastiat, Andersen, La Boétie, Homero, Orwell —dominio público en la Argentina desde 2021, sin usar traducciones—, Grimm); de autores con derechos vigentes (Read, Hayek, Hardin, Ostrom, Levitsky y Ziblatt, Elster) solo se cuenta la idea, citándolos.
- **Prueba:** `ver_politica.mjs`.
