# 🎓 Filosofía App

Aplicación web para estudiar filosofía en el secundario: cada tema reúne material de lectura, quiz, caza de conceptos, mapa conceptual, crucigrama y video con cloze. El progreso de cada alumno se guarda en Firebase y el docente lo sigue desde un panel de administración.

**🔗 App publicada:** https://juliolaz.github.io/prueba_filo/

---

## 📚 Cómo se usa

1. El alumno se registra o ingresa desde la pantalla principal (`index.html`).
   Cada tarjeta de tema muestra su avance real (actividades aprobadas, minutos dedicados y %), con sello dorado **Aprobado** o **Completo** (100%) — `js/progreso-tarjetas.js`. Aprobado: 80% de promedio; en los temas con examen, 60% en cada actividad y el examen aprobado.
2. Elige un tema (filtros por Unidad 1, 2, 3, Proyectos, Diálogos, Vocacional, Taller y Relatos). El botón «Programa AAAA» de la cabecera abre el programa vigente, que se puede descargar en PDF.
3. En el hub del tema (`tema.html?tema=<id>`) hace las actividades; la barra muestra su avance.
4. El docente (cuenta admin) ve el progreso de todos los alumnos en el inicio y en `progress.html`.
5. En «Vocacional», la Orientación Vocacional Filosófica: autotest con su situación, diálogo con un orientador de IA, el ejercicio «¿situación o excusa?» (Sartre) y la ficha «Mi plan» con opciones gratuitas de Tucumán, fechas de inscripción, pasos para tildar y recordatorios para el calendario. La presentación tiene un explorador de todas las opciones con filtros. El docente ve las fichas y el resumen del curso en `planes_vocacionales.html`.
6. En «Relatos» (con un renglón para elegir la categoría; en «Todo» aparecen juntos en una sola tarjeta), **Relatos para pensar**: 35 mitos, leyendas, parábolas, cuentos y anécdotas (Giges, Midas, Ícaro, Narciso y Eco, los dos lobos, el hilo rojo, el elefante encadenado, el valor del anillo, la rana hervida, el águila y la gallina, las plumas al viento, la camisa del hombre feliz, la abeja haragana, el espejo chino, Diógenes con Alejandro, Heráclito y el río, Séneca y el tiempo, la casa de huéspedes de Rumi, los aforismos de Tagore, Hipatia de Alejandría y las leyendas del Kakuy y del Coquena), 4 «Para creer en vos» sobre la autoestima (el patito feo, Sócrates y el oráculo, Epicteto y la voz de adentro, la falla del tapiz) y 8 «Para los días difíciles» que acompañan a quien pasa un mal momento (la vasija agrietada, el árbol de los problemas, los clavos en la cerca, el principito y el zorro, el albatros, el kintsugi, Viktor Frankl y el anciano y el algarrobo), con un recuadro que dice dónde pedir ayuda. Para leer con calma, con lo que enseñan al final. No tienen preguntas ni nota y no guardan progreso (`relatos/relato.html`). Además, un **Recorrido interior** en 4 etapas (mirarse por dentro, sanar y aceptarse, encontrar el para qué y dejar huella), con una «brújula» por etapa y 16 relatos para leer en orden. Cada relato tiene una pausa antes de sus enseñanzas, el botón «Escuchar» y dónde pedir ayuda; la lista empieza con «¿Cómo estás hoy?» para elegir según lo que uno siente, y los relatos de los días difíciles ofrecen un minuto para respirar.
7. En «Taller», **Pensar la política**: herramientas para pensar por cuenta propia en un año electoral (relatos como «La ventana rota» o «Rebelión en la granja», señales de alerta autoritaria, «lo que se ve y lo que no se ve» y un detector de falacias). No dice a quién votar.

## 🧩 Actividades de cada tema

| Actividad | Archivo del tema | Motor |
|---|---|---|
| 📖 Material de lectura (lectura en voz alta + preguntas de comprensión) | `themes/<id>/content.html` | `js/readaloud-system.js`, `js/material-firebase.js` |
| 📝 Quiz (preguntas y respuestas mezcladas, pistas y timer) | `themes/<id>/quiz.js` | `quiz.html` + `js/quiz-engine.js` |
| 🔎 Caza de conceptos | `themes/<id>/conceptos.js` | `caza_conceptos.html` + `js/caza-conceptos-engine-firebase.js` |
| 📚 Resumen de la caza (para la carpeta: imprimir / PDF / copiar) | `themes/<id>/conceptos.js` | `resumen_conceptos.html` |
| 📚 Resumen del material (preguntas y respuestas para la carpeta) | `themes/<id>/content.html` | `resumen_material.html` |
| 📚 Resumen del cuestionario (respuestas visibles al aprobar con 80%) | `themes/<id>/quiz.js` | `resumen_cuestionario.html` |
| 🗺️ Mapa conceptual + juego de pares | `themes/<id>/mapa.html` | `js/mapa-system-fixed.js`, `js/mapa-system-score.js` |
| 🧩 Crucigrama | `themes/<id>/crossword_config.js` | `crossword.html` + `js/crossword_engine.js` |
| 🎬 Video + cloze | `themes/<id>/cloze_test.js` | `tema.html` (video en `temas_data.js` → `VIDEO_CONFIG`) |
| 🏛️ Examen oral con el filósofo (actividad final) | `themes/<id>/examen.json` | `dialogo/examen.html` + Cloud Functions `examen*` |
| 📜 Resumen final del tema (lo que se evalúa en el examen; se desbloquea con 60% en cada actividad) | `themes/<id>/examen.json` | `resumen_tema.html` |

Cada tema tiene además un `themes/<id>/config.json` con sus metadatos (cantidad de secciones, preguntas, niveles, etc.).

## ✨ Proyectos (Unidades II y III)

`projects/project_t2.html` presenta el **Detective filosófico** (proyecto de Antropología Filosófica, Unidad II) y sus 5 casos: cuerpo y alma, libertad o destino, trabajo y técnica, ¿qué nos hace humanos? e individuo o sociedad; cada uno abre su guía en `projects/guia.html?proyecto=t2&tema=<caso>`. `projects/project_t3.html` presenta el proyecto y los dos temas; cada uno abre su guía en `projects/guia.html?tema=dios|sentido`. Es una guía de trabajo para grupos de 2 o 3 (no registra avance): requisitos (mínimo 6 pensadores, afiche, exposición de 8 minutos + 4 de preguntas), hoja de ruta, preguntas de debate, mapa de pensadores (filósofos, científicos, escritores y tradiciones religiosas), asistente que arma la postura (hipótesis, argumentos, objeciones y réplicas), cómo demostrar y falacias, casos, conclusiones, afiche de muestra y armador de afiche imprimible, guion de la exposición, guía para el público y rúbrica. La hoja de ruta y el borrador del afiche quedan solo en el navegador. Los casos del Detective filosófico tienen además «Videos para orientarse» (2 o 3 videos cortos por caso, con lo que sostiene cada uno y preguntas para ponerlo en duda).

Para preparar el proyecto está el **Diálogo para tu proyecto** (`dialogo/proyecto.html`, tarjeta en «Diálogos» y botón «Consultar a un filósofo» en cada guía): el grupo elige caso, pregunta, postura y etapa, y conversa 8 intercambios con Sócrates tutor o con un pensador del caso que tenga examen en la app. La IA pregunta y objeta sin escribir el trabajo; al final se llevan la ficha «Lo que me llevo». Uso libre, sin nota, 3 por día; el docente lee las conversaciones en `dialogos_proyecto.html`.

Las guías de los dos proyectos tienen las mismas secciones. El contenido se edita en `projects/guias/comun.js` (lo común) y en un archivo por caso o tema: `cuerpo_alma.js`, `libertad_destino.js`, `trabajo_tecnica.js`, `que_nos_hace_humanos.js`, `individuo_sociedad.js` (Unidad II), `dios.js` y `sentido.js` (Unidad III).

## 🏛️ Examen oral (cierra el tema)

Lo tienen **Ética de Aristóteles** (con Aristóteles), **Hedonismo** (con Epicuro), **Utilitarismo** (con John Stuart Mill) y **Ética y Moral** (con Sócrates). Es un diálogo guiado con el filósofo:

- Se habilita con **al menos 60% en cada actividad** del tema (cuestionario, caza, video, crucigrama, material y mapa). No alcanza con el promedio: ninguna puede quedar por debajo.
- **6 preguntas**: 4 ideas centrales sorteadas entre 12, un caso práctico (entre 8) y una reflexión personal (entre 5). La escena de apertura también se sortea, así que no empieza igual para todos.
- El filósofo pregunta de a una, puede repreguntar una vez si la respuesta es vaga, y no da respuestas ni evalúa durante el examen. No se puede pegar texto y hay 5 minutos para cada respuesta (si se pasa, la respuesta queda marcada «fuera de tiempo»).
- Al terminar, la IA corrige con una rúbrica (comprensión, vocabulario, aplicación y argumentación, de 0 a 2 por pregunta) y pone la nota de 1 a 10. **Se aprueba con 6.**
- El alumno recibe una **devolución de cada pregunta**: qué estuvo bien, qué le faltó (orientación, sin la respuesta armada), su nivel en cada criterio y qué idea repasar del resumen final.
- En el intento siguiente **vuelven las 2 ideas más flojas** (las que quedaron por debajo de la nota de aprobación), junto con ideas nuevas.
- **2 intentos por día**, cuenta la mejor nota. Si se cierra la página, se retoma (hasta 45 minutos sin actividad).
- El tema queda **aprobado** con 60% en cada actividad **y** el examen aprobado (sello "Falta examen" mientras tanto). En estos temas, cada actividad cuenta como aprobada desde el 60%.
- En la tabla de progreso del docente (`progress.html`) el examen aparece en su propia columna **EXAMEN** (la nota), al lado de **GENERAL**, y no entra en ese promedio.
- La nota la guarda la Cloud Function: el alumno no puede escribirla (`firestore.rules`).
- El docente ve cada intento, con la conversación completa y la rúbrica, en `examenes.html?tema=<id>` (botón "Exámenes del curso" en la página del examen).

**Resumen final** (`resumen_tema.html`, botón "Resumen final" en la tarjeta del examen): las 12 ideas centrales que se evalúan, cada una con su explicación, palabras clave y un ejemplo, más preguntas "Para practicar" (parecidas a las del examen, pero distintas). Se desbloquea con el mismo requisito que el examen (60% en cada actividad) y se puede imprimir o copiar para la carpeta. Sale del mismo `examen.json`: en cada eje, `guia` y `claves` son para la IA, y `resumen`, `palabras` y `ejemplo` son para el alumno.

Para editar las preguntas, casos o reflexiones: cambiar `themes/<id>/examen.json` y hacer push (no hace falta volver a desplegar la función). Para agregar el examen a otro tema: crear su `examen.json` (copiar el de un tema existente; `conceptosClave` es el vocabulario que la IA tiene en cuenta al corregir) y sumarlo a `EXAMEN_CONFIG` en `temas_data.js`.

## 🗂️ Estructura

```
index.html            Inicio: login/registro, selector de temas, panel admin
tema.html             Hub del tema (actividades + barra de progreso)
quiz.html             Quiz
caza_conceptos.html   Caza de conceptos
crossword.html        Crucigrama
progress.html         Panel de progreso (admin)
firebase.js           Autenticación, perfiles, sesiones y guardado de progreso
firestore.rules       Reglas de seguridad de Firestore (copiar en la consola)
temas_data.js         Datos de las tarjetas del hub (TOPICS) y videos (VIDEO_CONFIG)
js/                   Motores de las actividades
themes/<id>/          Contenido de cada tema
css/, sound/          Estilos y sonidos
dialogo/              Diálogos con filósofos (IA)
functions/            Cloud Functions de Firebase (diálogos y examen oral con IA)
docs/                 Documentación técnica (arquitectura, actividades, objetivos, estado de los temas)
tools/pruebas/        Pruebas automáticas
examenes.html         Exámenes orales del curso (admin): conversación, rúbrica y nota
alumnos_anio_curso.py Reporte de alumnos activos del año y limpieza de anteriores
verificar_email_admin.py Marca verificado el email del admin (lo exigen las reglas)
limpiar_ddbb.py       Borra datos de Firestore (excepto el admin)
```

## 🔥 Firebase

- **Authentication:** email y contraseña (con recuperación de contraseña).
- **Firestore:**
  - `users/{uid}`: perfil del alumno (nombre, curso, rol, avatar, estadísticas).
  - `sesiones/{uid_timestamp}`: registro de cada login y logout.
  - `progreso_temas/{uid}_{tema}_{actividad}`: récord (`score`, `bestScore`), último intento (`lastScore`), intentos y tiempo.
  - `examenes/{uid}_{tema}_{ms}` y `examenes_estado/{uid}_{tema}`: intentos del examen oral (los escribe solo la Cloud Function).
- **Cloud Functions** (`functions/index.js`, región southamerica-east1): `chatFilosofo` (diálogos) y `examenEstado`, `examenIniciar`, `examenResponder` (examen oral). Usan Gemini con respaldo en OpenRouter; las claves van como secretos (`GOOGLE_API_KEY`, `OPENROUTER_KEY`). Publicar con `firebase deploy --only functions`.
- **Reglas:** `firestore.rules`. Cada alumno lee y escribe solo lo suyo; el admin lee todo. Si se cambian, hay que pegarlas en la consola de Firebase → Firestore → Reglas.
- **Scripts de administración (Python):** usan la clave de service account (`*firebase-adminsdk*.json`), que **no se sube al repo** (está en `.gitignore`).
  ```
  pip install firebase-admin pandas openpyxl
  python alumnos_anio_curso.py            # reporte de activos del año
  python alumnos_anio_curso.py --borrar   # borra alumnos sin actividad en el año
  python verificar_email_admin.py         # marca verificado el email del admin (requerido por las reglas)
  ```

## ➕ Agregar un tema

1. Crear `themes/<id>/` con `config.json`, `content.html`, `quiz.js`, `conceptos.js`, `mapa.html`, `crossword_config.js` y `cloze_test.js` (copiar de un tema existente, por ejemplo `etica_aristoteles`).
2. En `quiz.js`, la variable debe llamarse `<ID_EN_MAYÚSCULAS>_THEME` (ej.: `ETICA_ARISTOTELES_THEME`).
3. Agregar la tarjeta en `js/main.js` (`AVAILABLE_THEMES`) y los datos del hub y del video en `temas_data.js`.

## 🔄 Flujo de trabajo con git

Trabajar siempre en la rama `main` (GitHub Pages publica desde `main`):

```
git pull origin main                  # antes de empezar
git add .
git commit -m "descripción del cambio"
git push origin main                  # publica en la web en 1-2 minutos
```

## 💻 Probar la app en la PC

Abrir `index.html` con doble clic o Ctrl+F5 **no funciona** para el login: el navegador bloquea los módulos de Firebase con `file://`, y el código usa rutas `/prueba_filo/...` como en la web publicada.

La solución es servirla con un servidor local en la misma ruta `/prueba_filo/`. En PowerShell, una sola vez:

```
cd C:\JulioPrograma\filo_app
New-Item -ItemType Junction -Path prueba_filo -Target .\filo_app
```

Esto crea un acceso `prueba_filo` que apunta a tu carpeta `filo_app`. No copia ni mueve nada.
Después, cada vez que quieras probar:

```
cd C:\JulioPrograma\filo_app
python -m http.server 8000
```

Y abrí en Chrome: http://localhost:8000/prueba_filo/index.html

## 📝 Pendientes

El estado de cada tema (qué está revisado y qué falta) y los pendientes de Firebase están en [`docs/ESTADO_TEMAS.md`](docs/ESTADO_TEMAS.md).

## ©️ Derechos de autor

© 2023–2026 Julio Alberto Lazarte. Todos los derechos reservados. Que el código esté a la vista no da permiso para copiarlo, modificarlo ni publicarlo en otro lado: ver [`LICENSE`](LICENSE).

## 📐 Documentación técnica y pruebas

- [`CLAUDE.md`](CLAUDE.md): guía para continuar el desarrollo con Claude Code (preferencias, reglas, mapa de documentos).
- [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md), [`docs/ACTIVIDADES.md`](docs/ACTIVIDADES.md), [`docs/OBJETIVOS.md`](docs/OBJETIVOS.md), [`docs/GUIA_TEMA.md`](docs/GUIA_TEMA.md): cómo está armada la app, formato y estándar de cada actividad (referencia: Ética de Aristóteles), objetivos y guía para crear o mejorar un tema.
- [`tools/pruebas/`](tools/pruebas/README.md): pruebas automáticas (verificar un tema, jugar cada actividad, examen con el emulador).
