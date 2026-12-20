# Pruebas automáticas

Scripts para comprobar que un tema funciona **antes de publicarlo**. Ninguno toca la base de datos real ni gasta cuota de IA: el navegador usa un Firebase simulado y el examen usa el emulador de Firestore con la IA simulada.

Todos se corren **desde la raíz del repo**. Las capturas y PDF quedan en `tools/pruebas/salida/` (no se suben a git).

## Qué prueba cada uno

| Script | Necesita | Qué comprueba |
|---|---|---|
| `verificar_tema.js <tema> [...]` | Node | Lo estructural, sin navegador: archivos, cantidades reales contra `config.json` y la tarjeta de `js/main.js`, que el material vuelva al tema correcto, una sola correcta por pregunta, cruces del crucigrama, mapa con el sistema completo y 15 pares, `youtubeId` válido, video que no corte antes del último hueco del cloze y pistas del cloze (`getHintForItem` y `videoHints` en cada frase), banco del examen completo, que el cuestionario abra el material del tema (`contentFile` = `themes/<tema>/content.html`) y que el tema esté en `TOPICS` (cabecera del hub) y que la `unidad` del `examen.json` coincida con la tarjeta. **Correr siempre primero.** |
| `verificar_caza.js [tema ...]` | Node | El texto de la caza: términos literales en su nivel, sin negritas, sin repetidos, pista y corolarios. Sin temas, revisa todos. |
| `jugar_quiz.mjs <tema>` | Node + Playwright | Cuestionario con reloj simulado: carga sin error, contador 1/N, una pista en cada pregunta, opciones distintas, al errar en el intento 1 no revela la correcta, tiempo agotado cuenta como incorrecta, resultados y revisión, guardado (`quiz`) con el % final, el material de la ventana con todas las secciones como texto (sin micrófono ni verificaciones), «Reintentar» (intento 2), «Volver» al tema y sin desborde en el celular. |
| `jugar_caza.mjs <tema>` | Node + Playwright | Juega todos los niveles (espera la lectura, toca «Entendido» en cada definición con los segundos acortados por `window.__cazaEscalaTiempo` y contesta la frase de cada párrafo); resumen final al 100%, guardado (`caza`), avance para el hub, botón «Resumen para la carpeta». |
| `ver_caza.mjs` | Node + Playwright | Caza de conceptos (motor v2.0, Firebase simulado): ventana «Cómo se juega» la primera vez (no vuelve; el ? la abre; Escape la cierra) y mientras está abierta no corren los segundos de lectura; sin indicaciones fijas, corazones ni puntitos; encabezado de una fila, datos en una línea y párrafo arriba en el celular; botones sin emojis; lectura de 4 a 6 s en la que tocar no cuenta; racha ×2, puntos que flotan, puntería; 3 errores bloquean 2 s y después la ayuda; «Completá la frase» (tapa el párrafo, 3 opciones, oración del texto, la errada se tacha y baja la puntería, la correcta sigue al «¡Párrafo superado!»); la partida sigue al recargar; medalla de oro (se guarda `mejorPunteria`) y sin medalla con puntería baja; la frase se arma en todos los párrafos de todos los temas y sin nombres propios; compu sin desborde. Motor v2.1: definición al centro con «Entendido» desactivado y cuenta regresiva (tiempos reales), la X antes de tiempo no cuenta, sin selección de texto; celular emulado (Galaxy S9+, 320 px) sin desborde en ningún momento y con la definición y la frase centradas. Motor v2.2 (reconocimiento de voz simulado, `window.__decir(texto)`): sin leer en voz alta no se habilita «Entendido», la mitad no alcanza, con el 70% cuenta (+20) y se cierra sola. Motor v2.3 (micrófono y Gemini simulados): graba y manda un WAV de 16 kHz; grabación corta, 60% leído, sin conexión y sin permiso piden de nuevo; con el 75% cuenta; si el reconocimiento falla pasa a grabar. Las partes A a F simulan un aparato sin micrófono. Motor v2.4: aviso del párrafo sin barra de tiempo; botón violeta que late con la indicación y sin otro aviso; al 70% sigue escuchando y aparece «Entendido»; cierra con 2 s de silencio o con la última palabra; nunca suena `celebration.mp3`. Motor v2.5: sin «Entendido» al leer en voz alta; «¡Párrafo superado!» con «Continuar» (no se cierra solo, sin cuenta regresiva) y el resumen final espera a «Continuar». Capturas `salida/caza_*.png`. |
| `lectura_funcion.cjs` | Node | La Cloud Function `transcribirLectura` (`functions/lectura.js`) sin red: sesión, audio inválido, modelo de respaldo, silencio, sin modelos, cupo diario. |
| `retomar_caza.mjs <tema>` | Node + Playwright | Retomar la caza: recargar abre en el párrafo donde quedó con los conceptos marcados (◀ muestra los anteriores completos); con avance solo en Firebase (otro dispositivo) abre en el párrafo correcto; todo completo abre el resumen. |
| `jugar_crucigrama.mjs <tema>` | Node + Playwright | El cartel de inicio no muestra respuestas en «Conceptos clave» ni en «Objetivo»; muestra el tablero, resuelve todas las palabras, cartel final con el cierre del tema y guardado (`cruci`). |
| `jugar_mapa.mjs <tema>` | Node + Playwright | La primera vez muestra el tutorial (cuadros y pares reales, «¡A jugar!» violeta lo cierra) y el botón violeta «Cómo se juega» al lado de «Colapsar Todo» lo vuelve a abrir. Visita todos los nodos, juega los 15 pares (con un error a propósito) y guardado (`mapa`); barra de progreso compacta (mapa y juego completos, medalla de oro) y, al volver a entrar, sin tutorial y con «Cómo se juega» violeta. |
| `jugar_video.mjs <tema>` | Node + Playwright | Video + cloze en `tema.html` (reloj simulado): la primera vez muestra el tutorial con el video en pausa, «¡A jugar!» violeta lo cierra y al reabrir no vuelve, salvo con el botón violeta «Cómo se juega»; abre con el ejercicio desplegado, botón violeta que lo oculta y muestra, ejercicio al lado del video en compu, incompleto guarda menos de 100%, ver el video, reabrir y completar guarda 100% (`video`). |
| `jugar_linea.mjs [tema]` | Node + Playwright | Tema con línea de tiempo (por defecto `linea_tiempo`): hub con solo sus tarjetas y 7 segmentos (incluye el video), examen habilitado con 90%; Explorar (abrir y cerrar no cuenta; lectura en voz alta simulada que marca y guarda; aviso sin reconocimiento de voz; escala real, zoom, retomar solo lo leído en voz alta), Ordenar 8 rondas, Al mismo tiempo 10 preguntas y Termómetro (su ventana no pide lectura; gráfico con saldo, área verde/roja y flechas; resumen con 5 gráficos), todos al 100%. |
| `ver_sesion.mjs` | Node + Playwright | Aviso de sesión: sin sesión, el tema, el material y cada actividad (cuestionario, caza, crucigrama, mapa, línea del tiempo, diálogo, examen) muestran el cartel con «Iniciar sesión» violeta (a `index.html?login=1&volver=…`) y «Seguir sin guardar»; seguir deja la franja roja sin tapar las barras de título y no vuelve a preguntar al recargar ni en el material; en el tema el video se abre; al pasar por el inicio vuelve a preguntar; `index.html?login=1` abre el ingreso. Con sesión: ni cartel ni franja, y el inicio vuelve a la actividad; un «volver» a otro sitio se ignora. |
| `ver_proyectos.mjs` | Node + Playwright | Proyectos de las Unidades II (Detective filosófico, 5 casos) y III (2 temas), en compu y en celular: páginas de entrada sin errores ni desborde, botón «Inicio» violeta sin emojis, requisitos y una tarjeta por caso que abre su guía; cada guía con sus 13 secciones, título del proyecto y vuelta a su entrada; contenido completo (posturas con hipótesis, 3 argumentos y 2 objeciones con réplica, al menos 6 pensadores por pregunta y en el afiche de muestra); enlaces a temas que existen; video de introducción (las guías de Dios y del sentido de la vida lo muestran al principio y se abre con youtube-nocookie; las demás, sin recuadro), con el aviso «defiende una postura» antes y «Poné en duda el video» (tesis, postura, 5 preguntas, afirmaciones con minuto que abre el video en ese segundo, pensadores que existen, lo que deja afuera y «Discutir el video con un filósofo» con pregunta, postura y etapa); el asistente arma todas las posturas y «Llevar al afiche» guarda el borrador con la clave de cada proyecto. |
| `ver_dialogo_proyecto.mjs` | Node + Playwright | Diálogo para tu proyecto (función simulada en el navegador): validaciones, prompts (Sócrates tutor y cada pensador con examen) y ficha de `functions/dialogo_proyecto.js`; llega con la postura elegida desde el video de cada guía y hay pensadores de la otra postura; cada caso tiene pensadores con examen; `dialogo/proyecto.html` en compu y celular (llega con caso y pregunta desde la guía, grupos «de su postura» / «de otra postura», lo que manda a la función, 8 intercambios, ficha, retomar y límite diario; botones violetas sin emojis, sin desborde); botón «Consultar a un filósofo» de las guías; `dialogos_proyecto.html`; tarjeta, reglas y recursos de las guías. |
| `ver_dialogo_aristoteles.mjs` | Node + Playwright | Diálogo con Aristóteles (IA simulada): selector con textos coherentes (7 intercambios, 75 %) y botón violeta; chat en compu y celular con saludo por nombre, contadores «0/7», botones violetas sin emojis, sin desborde; HTML del alumno y de la IA sin ejecutarse; conceptos aunque falten tildes; 3 pistas; IA caída (el mensaje vuelve y no cuenta); cierre después de la respuesta al intercambio 7 con un solo guardado; tarjeta del inicio. |
| `ver_facilidad.mjs` | Node + Playwright | Facilidad de uso (progreso simulado): filtros en dos renglones; «Tema N de M»; proyectos al final de la Unidad 2 y 3, en «Proyectos» y una vez en «Todo»; «Seguí donde quedaste» con la actividad que falta, el próximo tema si está aprobado y, sin sesión, el último tema abierto; en la página del tema, «Tu avance · Siguiente paso», tarjeta resaltada, «Abrir», examen como siguiente paso, tema aprobado sin botón; obras en cursiva sin asteriscos; compu y celular sin desborde ni errores JS. |
| `ver_album.mjs` | Node + Playwright | Álbum de figuritas y festejos (progreso simulado): franja del inicio (conteo, nuevas, botón violeta, lugar); álbum por unidad y numerado, pegadas con el filósofo, brillante, «¡Nueva!» solo la primera vez, vacías con lo que falta y enlace al tema, Esc, `?album=1`, sin sesión sin álbum; en la página del tema, primera vez sin festejo, actividad aprobada (confeti y cartel), tema aprobado (ventana y «Ver mi álbum»), tema completo (brillante), sin repetir al recargar, sin confeti con «reducir movimiento»; compu y celular sin desborde ni errores JS.; figurita dorada (3 sorpresas acertadas en días distintos) y avance «Dorada: 2 de 3». |
| `ver_vitrina.mjs` | Node + Playwright | Vitrina de logros del inicio (progreso, shorts y sorpresas simulados): debajo del subtítulo, laureles/coronas/medallas/claquetas/trofeos/relojes/estrellas en orden (claquetas: una por short hecho del alumno y otra si llegó a la escuela o a las redes; los «aprobado» viejos cuentan como hechos; no cuentan los entregados, los para corregir ni los de otros; la nueva se pega) y con las cantidades del progreso (medallas del examen oral: oro 10, plata 8,5, bronce 6,5, sin medalla con 5; trofeos sin los exámenes; reloj de arena = 30 min de estudio, con el tope de 45 min por intento; detalle «3 h 17 min»); Unidad III completa = un laurel que se pega, «oro ×7» y el detalle «(Unidad III)»; niveles (5 trofeos o 10 estrellas = uno grande; más de 3 grandes = «×N»); tamaños; detalle al tocarla; primera vez sin animación, lo nuevo se pega (también al subir de nivel) y al cerrar la sorpresa acertada se pega una estrella; vacía en gris; sin sesión y docente sin vitrina; compu y celular sin desborde ni errores JS. |
| `ver_tiempo_activo.mjs` | Node + Playwright | Tiempo activo de estudio (`js/tiempo-activo.js`) con el reloj del navegador simulado: con acciones cuenta; tras 90 s sin acciones se detiene; con la pestaña oculta no cuenta; con el foco en un iframe (video) o un audio sonando sigue (hasta 15 min en el iframe). Con el módulo de Firebase real y el SDK simulado (v1.1.0: con `runTransaction` y `deleteField`): `saveProgress` guarda como mucho el tiempo activo (la actividad dice 1 h tras 10 min de trabajo → 600 s) y lo de la actividad si es menor. |
| `ver_sorpresa.mjs` | Node + Playwright | Pregunta sorpresa y racha (progreso simulado): los 21 cuestionarios cargan aislados; franja (tema empezado, racha, botón violeta, lugar); acertar (verde, explicación sin «Correcto.» repetido, racha, confeti) y al recargar la misma pregunta ya respondida; errar (rojo, la correcta, pendiente) y vuelve como repaso a los 2 días; no repite preguntas vistas; racha en juego con aviso y suma al responder; vacaciones de verano no la cortan; sin sesión o sin temas empezados no aparece; compu y celular sin desborde ni errores JS.; intriga (anuncia la pregunta de mañana y al otro día sale esa); acertada «en camino», confirmación a la semana e idea dominada; figurita dorada al tercer día acertado; Firebase (perfil simulado): al responder sube solo el campo `sorpresa`, otro dispositivo trae la copia más nueva (respuesta de hoy, intriga, dominadas, racha y dorada en el álbum) y una copia local más nueva no se pisa. |
| `ver_programa.mjs` | Node + Playwright | Programa vigente (`programa.html`, año en `programa/vigente.js`), en compu y en celular: botón violeta «Programa AAAA» en la cabecera del inicio, visible sin sesión, que abre el programa; el año en el título, la cabecera y los textos, sin años viejos; la sección de orientación vocacional y los diálogos para los proyectos; solo el PDF del año vigente; sin errores ni desborde; las tres unidades con 7 temas cada una, los dos proyectos y el taller; que los temas del programa sean tarjetas de la app (y que la app tenga 21); botones violetas sin emojis; el PDF de «Descargar PDF» existe, se descarga y no es más viejo que la página; al imprimir no salen los botones. |
| `ver_derechos.mjs` | Node + Playwright | Derechos de autor: en compu y en celular, el inicio, el tema, el material, el cuestionario, la caza, el crucigrama, el mapa, la línea del tiempo, los diálogos, el examen, el resumen, la prueba escrita, el programa y la asistencia tienen el pie «© … Julio Alberto Lazarte. Todos los derechos reservados.» visible (al final o flotante), el flotante no tapa botones ni campos, están las metas `author` y `copyright`, y no hay errores de JavaScript. Capturas `salida/derechos_*.png`. |
| `ver_asistencia.mjs` | Node + Playwright | Asistencia (`asistencia.html`, base y funciones simuladas): alumno sin DNI (y sin nombre: lo pide junto con el DNI), esperando, número con cuenta regresiva, número equivocado (intentos que quedan), presente, vencida y su resumen por trimestre; docente: abrir y cerrar, número grande, totales, marcar y anular a mano, día de hoy sin tomar, pegar la lista oficial (DNI con comas, números de orden, renglones basura), agregar y quitar alumnos, cerrar y reabrir la lista, calendario (trimestres y días sin clase), resumen, respaldo CSV y fin del ciclo; compu y celular sin desborde ni errores JS. |
| `asistencia_funciones.cjs` | Node + emulador | Funciones y reglas de DNI y asistencia: consultar, vincular (DNI usado, fuera de la lista, deshacer la cuenta nueva, relinkeo), recuperar por DNI con límites; abrir (número distinto, 30 s), marcar (un presente por día, 3 intentos, vencida, cerrada), cerrar (ausentes), marcar a mano, lista, configurar y fin del ciclo; que el alumno no lea el número, ni el padrón, ni la asistencia de otros, ni cambie su DNI o su curso, ni se haga docente al registrarse. |
| `guardado_resiliente.mjs` | Node + Playwright + emulador (Auth y Firestore, reglas reales) | Guardado del progreso con `firebase.js` real intentando romperlo: dos pestañas a la vez (3 rondas, no se pierde ningún intento ni tiempo, estadísticas correctas), doble envío en la misma pestaña, pestañas intercaladas A-B-A, sin red (responde enseguida, queda en el dispositivo con aviso, se cierra la página y otra la sube al volver la red), servidor que no contesta (pendiente en ≤ 5 s y se sube solo sin recargar, con aviso de «subido»), reenvío del mismo pendiente (idempotente), permiso denegado (error y no queda en la cola), documento viejo sin `intentosRecientes`, otro alumno en la misma compu (no sube ni borra lo ajeno), 8 aperturas (solo 6 intentos recordados) y latencia con 150 ms por pedido. Deja `salida/guardado_resiliente.json` y `salida/guardado_sin_red.png`. Antes de `firebase.js` v2.0.0 daba 12 fallas y 669 ms; ahora todo OK y ~335 ms. |
| `registro_completo.mjs` | Node + Playwright + emulador completo | Registro e ingreso de punta a punta: la página de inicio y `firebase.js` reales contra el emulador con Auth, Firestore (reglas reales) y las Cloud Functions reales. Registro nuevo (avatar, perfil con DNI y curso, `dni/` y `padron/`); el mismo email y DNI, otro email con el mismo DNI y el mismo email con otro DNI (avisos, no se crean cuentas); cuenta vieja sin DNI que lo carga al ingresar; cuenta con el perfil vacío que carga nombre, apellido y DNI (la lista queda con el nombre) y botón «Mostrar» de la contraseña; lista cerrada con DNI fuera de la lista. Necesita el emulador arrancado con `../../firebase_pruebas.json` (ver el comentario del archivo); la primera vez arma el SDK de Firebase en `salida/sdk_firebase` con esbuild. |
| `ver_material.mjs <tema>` | Node + Playwright | Carga el material: contador = secciones reales, primera sección activa, una verificación por sección. La lectura en voz alta no se puede probar (no hay micrófono). |
| `hub_examen.mjs <tema>` | Node + Playwright | Tarjeta del examen en `tema.html`: bloqueada (60% en cada actividad), habilitada, nota baja, sello con nota, enlace a `dialogo/examen.html`. |
| `resumen_final.mjs <tema>` | Node + Playwright | `resumen_tema.html`: tapado si falta una actividad, completo con 60% en todas, copiar, vistas del admin. |
| `jugar_vocacional.mjs` | Node + Playwright | Orientación vocacional: autotest, diálogo de 10 mensajes con el contexto para la función, puntaje por intercambio, retomar, IA caída, ficha «Mi plan» (con la IA y de respaldo), ficha desde otro dispositivo, vista docente y presentación (opciones de Tucumán, botones violetas). |
| `vocacional_funcion.cjs` | Node | `chatFilosofo` con el orientador y la IA simulada (sin emulador): banco de Tucumán, fase y extensión por intercambio, contexto inválido, modo plan con JSON validado, cadena de modelos y que los demás filósofos no cambien. |
| `ia_failover.cjs [--antes]` | Node (sin red ni emulador) | Cadena de modelos de IA (`functions/ia.js`) con la IA simulada y el reloj ×10: todo sano, primer modelo colgado, Gemini lento con OpenRouter sano, 404, Gemini saturado, todos caídos, formato inválido, corrección con el primero colgado, primero lento normal (sin pedidos de más), caída general que se recupera y 5 alumnos a la vez. Controla que responda, que nunca haya más de 2 pedidos a la vez por alumno y que el perdedor se cancele. Con `--antes` corre la versión del commit 8ccc65c (failover en serie) para comparar; deja `salida/ia_failover_{antes,ahora}.json`. |
| `probar_modelos.cjs` | Node, **con claves reales** | Prueba de verdad cada modelo de `MODELOS_GEMINI` y `MODELOS_OPENROUTER` (de `functions/ia.js`; cuáles responden y cuánto tardan). Las claves van solo como variables de entorno en la PC: `GOOGLE_API_KEY=... OPENROUTER_KEY=... node tools/pruebas/probar_modelos.cjs`. |
| `examen_funciones.cjs [tema]` | Node + emulador | Las Cloud Functions del examen con la IA simulada: 6 preguntas, repregunta, IA caída, permisos, nota, récord, 2 intentos por día, abandono, con el short entregado la reflexión pasa a ser «Tu short filosófico» con el campo de la unidad del banco, y cada tema con examen con su filósofo. |
| `shorts_examen.cjs` | Node | `functions/shorts.js` sin red: la pregunta del short reemplaza a la reflexión en el mismo lugar, cita título, idea y el campo de la unidad (I: pregunta filosófica; II: ser humano; III: valor moral; la unidad del banco manda; sin unidad, etiqueta general), lee las fichas viejas (valor), recorta los textos y no deja cerrar las comillas «»; ficha incompleta o sin short no cambia el plan. |
| `shorts_reglas.cjs` | Node + emulador | Reglas de `shorts` (49 comprobaciones): el alumno crea y corrige solo la suya, siempre «entregado», con unidad válida, largos, las dos casillas, los compañeros opcionales (lista de hasta 2 uids, sin el propio) y sin campos de más; no se marca hecho ni escala solo; conserva el alcance y la fecha de creación; hecho ya no la edita; un short viejo «pendiente» pasa a la ficha nueva; el docente solo cambia estado, motivo, alcance y revisado (también en un short viejo «aprobado»); solo leen el dueño y el docente; nadie borra; `reacciones_shorts` bloqueada. |
| `companeros_funcion.cjs` | Node + emulador | La función `companerosCurso`: sin sesión no; un alumno recibe solo los de su curso (sin él, sin el docente, otro curso ni perfiles sin nombre), ordenados por apellido y con solo uid y nombre; sin curso o sin perfil, lista vacía. |
| `ver_shorts.mjs` | Node + Playwright | Short filosófico (Firestore simulado en memoria): página del alumno (misión e ideas según la unidad —III, I y II—, pautas para el celular sin YouTube, errores con la ficha vacía y sin las casillas, selectores de compañeros con la lista del curso (`companerosCurso` simulada; no se repite el mismo; si no carga, aviso y se envía igual conservando los guardados), envío «Entregado» con alcance «curso», los compañeros y solo los campos de la ficha, corrección con la misma fecha de creación, «Para corregir» con el motivo, «Hecho» cerrado con su alcance, short viejo visto como hecho); página del docente (resumen, filtros, compañeros del grupo o «Lo hizo solo», marcar como hecho, alcance escuela/redes —también en un short viejo—, pedir cambios con motivo, alumno sin permiso); tarjeta del tema con cada estado y «Abrir»; compu y celular sin desborde ni errores JS. Capturas `salida/short_*.png`. |

Todos terminan con `TODO OK` o `N FALLA(S)` (y código de salida 0 o 1).

## Preparar la máquina (una vez)

**En la sesión de Claude Code en la nube** ya está todo: Node y Playwright con Chromium vienen instalados. Para el examen hace falta además:

```
cd functions && npm ci && cd ..
cd tools/pruebas && npm install && cd ../..     # instala firebase-tools (emulador; usa Java)
```

**En la PC (Windows, Git Bash):** instalar Node 22. Después, dentro de `tools/pruebas`:

```
npm install
npm install playwright@1.56.1
npx playwright install chromium
```

(Para el examen también: `cd functions && npm ci`, y Java para el emulador.)

## Cómo correr el examen

En una terminal (queda abierta):

```
cd tools/pruebas && npm run emulador
```

En otra, desde la raíz del repo:

```
node tools/pruebas/examen_funciones.cjs etica
```

Para probar también el acceso del admin, definir antes la variable `EXAMEN_ADMIN_EMAIL` con el email del admin (no está escrito en el script a propósito).

## Recorrido recomendado al terminar un tema

```
node tools/pruebas/verificar_tema.js <tema>
node tools/pruebas/verificar_caza.js <tema>
node tools/pruebas/ver_material.mjs <tema>
node tools/pruebas/jugar_quiz.mjs <tema>
node tools/pruebas/jugar_caza.mjs <tema>
node tools/pruebas/ver_caza.mjs                   # pantalla y reglas de la caza (ayuda, lectura, puntería, frase, medalla)
node tools/pruebas/jugar_crucigrama.mjs <tema>
node tools/pruebas/jugar_mapa.mjs <tema>
# si el tema tiene examen:
node tools/pruebas/hub_examen.mjs <tema>
node tools/pruebas/resumen_final.mjs <tema>
node tools/pruebas/ver_prueba_escrita.mjs [tema]   # prueba escrita para imprimir: texto del material, 18 + 2 preguntas, versiones A/B, clave, páginas A4 (PDF en salida/)
node tools/pruebas/ver_admin_progreso.mjs     # inicio, tarjeta del admin «Progreso de alumnos»: unidad y orden de los temas, selectores de temas y alumnos, id visible, borrar un alumno y fin del ciclo lectivo (función simulada)
node tools/pruebas/ver_inicio.mjs              # inicio: línea de época y lugar con banderas en cada tarjeta; recuerda el filtro (Unidad 1) y vuelve a la última tarjeta; filtros «Diálogos» y «Vocacional»
node tools/pruebas/ver_proyectos.mjs           # proyectos de las Unidades II y III: entradas, las 7 guías, contenido, enlaces, asistente y afiche
node tools/pruebas/ver_dialogo_proyecto.mjs    # Diálogo para tu proyecto: lógica de la función, página del alumno, guía, vista docente
node tools/pruebas/ver_dialogo_aristoteles.mjs # Diálogo con Aristóteles: selector, chat en compu y celular, pistas, cierre y guardado
node tools/pruebas/ver_facilidad.mjs            # inicio y página del tema: Seguí donde quedaste, siguiente paso, proyectos en las unidades
node tools/pruebas/ver_album.mjs                # álbum de figuritas (inicio) y festejos al aprobar (página del tema)
node tools/pruebas/ver_sorpresa.mjs             # pregunta sorpresa del día (repaso espaciado) y racha semanal en el inicio
node tools/pruebas/ver_vitrina.mjs              # vitrina de logros (laureles, coronas, medallas, claquetas, trofeos, relojes, estrellas) debajo del título
node tools/pruebas/ver_shorts.mjs               # short filosófico: guía por unidad y ficha del alumno, página del docente y tarjeta del tema
node tools/pruebas/shorts_examen.cjs            # pregunta del short en el examen oral (sin red)
node tools/pruebas/ia_failover.cjs              # cadena de modelos de IA con fallas simuladas (agregar --antes para comparar)
node tools/pruebas/ver_tiempo_activo.mjs        # tiempo activo de estudio (reloj y saveProgress con el SDK simulado)
node tools/pruebas/examen_funciones.cjs <tema>    # con el emulador corriendo
node tools/pruebas/borrar_alumnos.cjs            # con el emulador corriendo: adminBorrarAlumnos (también shorts y reacciones), respaldo CSV y limpiar_progreso.cjs --borrar-alumno / --fin-de-ciclo
node tools/pruebas/shorts_reglas.cjs             # con el emulador corriendo: reglas del short (ficha mínima)
node tools/pruebas/companeros_funcion.cjs       # con el emulador corriendo: compañeros del curso para el short en grupo
node tools/pruebas/ver_asistencia.mjs           # página de asistencia (alumno y docente), con base simulada
node tools/pruebas/asistencia_funciones.cjs     # con el emulador corriendo: funciones y reglas de DNI y asistencia
# registro e ingreso de punta a punta (emulador completo, con las funciones):
(cd tools/pruebas && npx firebase emulators:start --project demo-filo --config ../../firebase_pruebas.json)   # en otra terminal
node tools/pruebas/registro_completo.mjs
# guardado a prueba de concurrencia y red mala (alcanza con Auth y Firestore):
(cd tools/pruebas && npx firebase emulators:start --only firestore,auth --project demo-filo --config ../../firebase_pruebas.json)   # en otra terminal
node tools/pruebas/guardado_resiliente.mjs
```

## Lo que NO prueban (hay que mirarlo a mano)

- Que los huecos del cloze coincidan con lo que se dice en el video (YouTube no se puede reproducir en las pruebas).
- La lectura en voz alta del material y de la caza (micrófono).
- El examen con la IA real (cómo pregunta el filósofo, calidad de la corrección).
- El guardado real en Firestore y las reglas de seguridad (`firestore.rules`).

## Cómo funcionan por dentro

`comun.mjs` sirve el repo como si fuera la web publicada (`http://localhost:5000/prueba_filo/...`) interceptando los pedidos con Playwright, sin levantar servidor. `firebase.js` y el SDK de `www.gstatic.com` se reemplazan por módulos falsos: el alumno de prueba es `alu1` y lo que la actividad guardaría en Firestore queda en `window.__saves`. Si una página nueva importa algo más de `firebase.js`, hay que agregarlo a `STUB_FIREBASE` en `comun.mjs`.
