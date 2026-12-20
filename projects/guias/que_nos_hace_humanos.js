/*
 * projects/guias/que_nos_hace_humanos.js
 * Detective filosófico (proyecto de la Unidad II, Antropología Filosófica) — Caso 4:
 * ¿qué nos hace humanos? Pensadores de la unidad (Aristóteles, Descartes, Sartre, Cassirer,
 * Maliandi, Savater) y de otras épocas, la ciencia, la literatura y las tradiciones
 * religiosas, con preguntas de debate, posturas, argumentos, objeciones, casos y un afiche.
 * Lo muestra projects/guia.html?proyecto=t2&tema=que_nos_hace_humanos.
 * Versión: v1.1.0 (2026-12-20) — videos para orientarse (de qué trata, lo que sostiene, la postura
 *   a la que se acerca, preguntas para ponerlo en duda, quién lo apoya y quién lo discute).
 * v1.0.0 (2026-12-16)
 */
window.GUIA_TEMA = {
  id: "que_nos_hace_humanos",
  titulo: "Caso 4 · ¿Qué nos hace humanos?",
  icono: "🕵️",
  granPregunta: "¿Qué es lo propio del ser humano: la razón, el símbolo, la técnica, la libertad o saber que va a morir?",
  intro: [
    "Detectives: compartimos con los chimpancés casi todo el ADN; los cuervos usan herramientas, las ballenas tienen cantos y algunos animales parecen llorar a sus muertos. ¿Hay algo que solo tenga el ser humano, o la diferencia es solo de grado?",
    "La Unidad II les dio varias respuestas: el animal racional y político (Aristóteles), la cosa que piensa (Descartes), la libertad sin naturaleza fija (Sartre) y las tres miradas del siglo XX: el animal simbólico (Cassirer), el animal técnico (Maliandi) y el animal que sabe que va a morir (Savater).",
    "El desafío del grupo es <strong>tomar posición y defenderla con argumentos</strong>, escuchando también a la biología, a la literatura y a las tradiciones religiosas."
  ],
  enfoque: "Se evalúa la argumentación, no las creencias religiosas ni las opiniones personales de nadie.",
  etiquetas: { casos: "Pistas de la vida real" },
  // v1.1.0: videos para orientarse (menos de 15 min); la guía arma la sección «Videos para orientarse»
  videos: [
    {
      id: "5ytQe6IUmDs",
      titulo: "E. Cassirer: el ser humano, animal simbólico",
      canal: "Tuercas y Tornillos",
      dura: "10:43",
      trata: "Distingue las señales (respuestas a un estímulo inmediato) de los símbolos (representaciones flexibles y universales) y sostiene que vivimos en un mundo simbólico: el lenguaje, el arte y la ciencia nos dejan pensar el pasado, el futuro y lo abstracto.",
      tesis: "Lo propio del ser humano es el símbolo: no vivimos solo entre cosas, sino en un universo de lenguaje, mito, arte y ciencia.",
      pregunta: "animales",
      postura: "distintos",
      dudar: ["Algunos chimpancés aprendieron señas y fabrican herramientas (Goodall, De Waal): ¿la frontera entre señal y símbolo es tan clara como dice el video?", "Si lo humano es el símbolo, ¿una inteligencia artificial que maneja el lenguaje tiene algo de humana?"],
      apoyan: ["cassirer", "aristoteles", "descartes"],
      discuten: ["darwin", "goodall", "de_waal"]
    },
    {
      id: "jgEC-kr73XQ",
      titulo: "Antropología de Aristóteles",
      canal: "Filosofía: aprende y aprueba",
      dura: "5:55",
      trata: "Presenta al ser humano como unión de cuerpo (materia) y alma (forma), los tres grados de vida (vegetativa, sensitiva y racional) y menciona la discusión sobre el «entendimiento agente».",
      tesis: "Es un video que explica: presenta la postura de Aristóteles, para quien hay una naturaleza humana y lo que nos distingue de plantas y animales es el alma racional.",
      pregunta: "naturaleza_cultura",
      postura: "nacemos",
      dudar: ["Compartimos con los animales nutrirnos y sentir: ¿la diferencia con ellos es de clase o de grado? ¿Qué diría Darwin?", "Si hay una naturaleza humana, ¿quién decide qué es lo «natural»? ¿Qué le responderían Beauvoir o Sartre?"],
      apoyan: ["aristoteles", "pinker", "cristianismo"],
      discuten: ["sartre", "beauvoir", "pico"]
    }
  ],

  preguntas: [
    {
      id: "animales",
      texto: "¿Hay algo que nos separa de los animales, o solo somos más complejos?",
      porQue: "¿El ser humano es un animal más, con un cerebro más grande, o hay en él algo distinto en su clase?",
      posturas: [
        {
          id: "distintos",
          nombre: "Somos distintos: hay algo propio del ser humano",
          tesis: "Sostenemos que el ser humano es distinto de los demás animales, porque solo él crea símbolos, se pregunta por el sentido de su vida y sabe que va a morir: no es más de lo mismo, es otra manera de estar en el mundo.",
          autores: ["cassirer", "aristoteles", "savater", "pico", "descartes", "cristianismo"],
          argumentos: [
            { tipo: "Cassirer: el animal simbólico", texto: "P1: Los animales responden a señales (el perro de Pavlov saliva con la campana). P2: Solo el ser humano usa símbolos: palabras, mitos, arte, ciencia, que se refieren a cosas ausentes o imaginadas. → El ser humano vive en un universo simbólico que ningún animal habita." },
            { tipo: "Aristóteles: el logos", texto: "Los animales tienen voz para expresar placer y dolor; solo el ser humano tiene palabra (logos) para decir lo justo y lo injusto: por eso es un animal político." },
            { tipo: "Savater: la conciencia de la muerte", texto: "Ningún otro animal sabe que va a morir. Esa conciencia nos obliga a preguntarnos qué hacer con la vida: de ahí nacen la filosofía, la religión y la ética." }
          ],
          objeciones: [
            { objecion: "Darwin: la diferencia entre el ser humano y los animales es de grado, no de clase.", replica: "En el cuerpo puede ser de grado; pero ningún animal escribió un poema, fundó una religión ni se preguntó si es libre: eso ya es otra clase de vida." },
            { objecion: "Los chimpancés usan herramientas y algunos simios aprendieron cientos de señas.", replica: "Usan señas para pedir comida, no para contar historias, mentir sobre el pasado ni hablar del futuro: les falta el símbolo en sentido pleno." }
          ],
          cierre: "Conclusión posible: somos animales, pero animales que viven en un mundo de símbolos y saben que van a morir."
        },
        {
          id: "grado",
          nombre: "La diferencia es de grado, no de clase",
          tesis: "Sostenemos que la diferencia entre el ser humano y los demás animales es de grado y no de clase, porque la evolución muestra que todo lo que tenemos (inteligencia, emociones, herramientas, cooperación) existe en otros animales en menor medida.",
          autores: ["darwin", "goodall", "de_waal", "singer", "montaigne"],
          argumentos: [
            { tipo: "Darwin", texto: "«La diferencia entre el hombre y los animales superiores, grande como es, es ciertamente de grado y no de clase.» Venimos del mismo árbol de la vida." },
            { tipo: "Por ejemplos (Goodall y de Waal)", texto: "Jane Goodall vio chimpancés fabricando herramientas para cazar termitas; Frans de Waal documentó primates que consuelan, reconcilian y comparten. Lo que creíamos humano aparece en otros animales." },
            { tipo: "Contraejemplo", texto: "A «solo los humanos usan herramientas» se le oponen los chimpancés, los cuervos de Nueva Caledonia y las nutrias que rompen almejas con piedras." }
          ],
          objeciones: [
            { objecion: "Ningún animal tiene ciencia, arte, religión ni leyes.", replica: "Son diferencias enormes, pero construidas sobre capacidades que compartimos; un salto grande sigue siendo un salto en la misma escala." },
            { objecion: "Si somos animales como los otros, ¿de dónde viene la dignidad humana?", replica: "La dignidad no depende de ser superiores: Singer propone extender el respeto a todos los seres que pueden sufrir." }
          ],
          cierre: "Conclusión posible: somos un animal muy particular, pero un animal; reconocerlo nos hace más humildes y más responsables con los demás seres vivos."
        }
      ]
    },
    {
      id: "naturaleza_cultura",
      texto: "¿Nacemos humanos o nos hacemos humanos?",
      porQue: "¿Hay una naturaleza humana que traemos al nacer, o lo humano se construye con la cultura, el lenguaje y los otros?",
      posturas: [
        {
          id: "nos_hacemos",
          nombre: "Nos hacemos humanos: no hay una naturaleza fija",
          tesis: "Sostenemos que el ser humano se hace humano, porque no tiene una naturaleza fija: lo que somos lo construimos con la cultura, el lenguaje, la técnica y nuestras elecciones.",
          autores: ["sartre", "pico", "cassirer", "maliandi", "beauvoir"],
          argumentos: [
            { tipo: "Sartre", texto: "P1: Un cortapapeles se fabrica según una idea previa (su esencia). P2: El ser humano no tiene un fabricante que haya pensado su esencia. → Primero existe y después se define: la existencia precede a la esencia." },
            { tipo: "Pico della Mirandola", texto: "Dios le dice al ser humano: «no te di un lugar fijo ni un rostro propio, para que tú mismo te forjes la forma que prefieras». Lo propio del ser humano es no tener forma fija." },
            { tipo: "Por ejemplos (los niños salvajes)", texto: "Víctor, el niño encontrado en un bosque de Francia en 1800, no hablaba ni se comportaba como los demás chicos: sin los otros y sin cultura no se desarrolla lo humano." }
          ],
          objeciones: [
            { objecion: "Todos los bebés del mundo sonríen, lloran y aprenden a hablar a la misma edad: hay una naturaleza humana.", replica: "Hay capacidades comunes, pero qué lengua hablamos, qué valores tenemos y quiénes somos lo da la cultura." },
            { objecion: "Si no hay naturaleza humana, ¿en qué se basan los derechos humanos?", replica: "En la dignidad de un ser que se elige a sí mismo: Pico ve la dignidad justamente en esa libertad." }
          ],
          cierre: "Conclusión posible: nacemos con posibilidades, pero nos hacemos humanos con los otros, el lenguaje y nuestras elecciones."
        },
        {
          id: "nacemos",
          nombre: "Nacemos humanos: hay una naturaleza humana",
          tesis: "Sostenemos que hay una naturaleza humana, porque todos los seres humanos compartimos capacidades, emociones y necesidades que traemos al nacer, y la cultura se construye sobre ellas, no desde cero.",
          autores: ["aristoteles", "darwin", "pinker", "cristianismo", "de_waal"],
          argumentos: [
            { tipo: "Aristóteles", texto: "Cada ser tiene una naturaleza que lo orienta a un fin: la del ser humano es vivir según la razón y en comunidad. La educación desarrolla esa naturaleza, no la inventa." },
            { tipo: "Por ejemplos (Pinker)", texto: "En todas las culturas conocidas hay lenguaje, música, duelo por los muertos, celos, humor y reglas sobre lo justo: si fuéramos una página en blanco, no se repetirían tanto." },
            { tipo: "Desde la biología", texto: "Los bebés recién nacidos prefieren mirar caras, reconocen la voz de la madre y lloran cuando otro bebé llora: hay algo humano antes de cualquier aprendizaje." }
          ],
          objeciones: [
            { objecion: "Sartre: si hubiera una naturaleza humana, no seríamos libres.", replica: "Tener una naturaleza no elimina la libertad: un músico tiene un instrumento con límites y, aun así, crea música nueva." },
            { objecion: "Lo que llamamos «natural» muchas veces fue cultural: decían que era natural que las mujeres no votaran.", replica: "Es cierto que se abusó de la idea; pero que se la haya usado mal no prueba que no haya rasgos humanos comunes." }
          ],
          cierre: "Conclusión posible: nacemos humanos, con una naturaleza común; la cultura la desarrolla de mil maneras distintas."
        }
      ]
    },
    {
      id: "muerte",
      texto: "¿Saber que vamos a morir es lo que nos hace humanos?",
      porQue: "Si fuéramos inmortales, ¿seguiríamos siendo humanos? ¿La muerte le quita sentido a la vida o se lo da?",
      posturas: [
        {
          id: "muerte_si",
          nombre: "Sí: la conciencia de la muerte nos hace humanos",
          tesis: "Sostenemos que saber que vamos a morir es lo que nos hace humanos, porque esa conciencia nos obliga a elegir qué hacer con un tiempo limitado: sin muerte no habría urgencia, ni proyecto, ni preguntas filosóficas.",
          autores: ["savater", "heidegger", "borges", "platon"],
          argumentos: [
            { tipo: "Savater", texto: "P1: Solo el ser humano sabe que va a morir. P2: Saberlo nos obliga a preguntarnos qué vale la pena hacer con la vida. → La muerte está en el origen de la filosofía y de lo propiamente humano." },
            { tipo: "Por analogía (Borges)", texto: "En «El inmortal», Borges imagina hombres que no mueren: como tienen tiempo infinito, nada les importa y ningún acto es valioso. La muerte hace valiosos nuestros actos." },
            { tipo: "Heidegger", texto: "Asumir que somos «seres para la muerte» nos saca de la vida impersonal del «se dice, se hace» y nos permite vivir de manera auténtica." }
          ],
          objeciones: [
            { objecion: "Epicuro: la muerte no es nada para nosotros; pensar en ella solo trae angustia.", replica: "Epicuro quiere liberarnos del miedo, no de la conciencia: justamente porque sabemos que vamos a morir, necesitamos su filosofía." },
            { objecion: "Algunos animales, como los elefantes, parecen hacer duelo por sus muertos.", replica: "Pueden sentir la pérdida del otro; no hay indicios de que sepan que ellos mismos van a morir y organicen su vida en función de eso." }
          ],
          cierre: "Conclusión posible: somos el animal que sabe que va a morir, y por eso tiene que decidir qué hacer con su vida."
        },
        {
          id: "muerte_no",
          nombre: "No: lo humano es la vida, no la muerte",
          tesis: "Sostenemos que no es la muerte lo que nos hace humanos, sino la manera de vivir: pensar, crear, amar y convivir; la muerte es un límite que compartimos con todos los seres vivos.",
          autores: ["epicuro", "spinoza", "bostrom", "nietzsche"],
          argumentos: [
            { tipo: "Epicuro", texto: "«La muerte no es nada para nosotros: mientras existimos, ella no está; y cuando ella llega, ya no existimos.» Lo humano está en vivir bien, no en temer el final." },
            { tipo: "Spinoza", texto: "«El hombre libre en nada piensa menos que en la muerte, y su sabiduría es una meditación no de la muerte, sino de la vida.»" },
            { tipo: "Por reducción al absurdo (Bostrom)", texto: "Si lo que nos hace humanos fuera morir, alargar la vida con la medicina nos haría menos humanos. Pero nadie piensa que quien vive 90 años es menos humano que quien vivía 40." }
          ],
          objeciones: [
            { objecion: "Borges: un inmortal no tendría razones para hacer nada.", replica: "Es una ficción; y aun con tiempo infinito podríamos amar, crear y aprender. El sentido no depende solo de que el tiempo se acabe." },
            { objecion: "Todas las culturas tienen ritos para los muertos: la muerte está en el centro de lo humano.", replica: "Esos ritos celebran la vida de quien murió: muestran que lo central es la vida compartida." }
          ],
          cierre: "Conclusión posible: lo humano no es morir, sino la manera en que vivimos sabiendo que la vida es frágil."
        }
      ]
    }
  ],

  autores: [
    { id: "cassirer", nombre: "Ernst Cassirer", epoca: "1874–1945", tipo: "filósofo", idea: "El ser humano no vive solo en un mundo físico, sino en un universo simbólico: lenguaje, mito, arte, religión y ciencia. Por eso lo define como animal simbólico, más que como animal racional.", cita: "En lugar de definir al hombre como un animal racional, lo definiremos como un animal simbólico (Antropología filosófica, 1944).", argumento: "Los animales reaccionan a señales; el ser humano interpreta símbolos y crea cultura.", ejemplo: "Una bandera no es solo una tela: significa algo para quienes la miran.", enlace: { texto: "Tema de la app: Símbolo, técnica y muerte", url: "../tema.html?tema=simbolo_tecnica_muerte" } },
    { id: "maliandi", nombre: "Ricardo Maliandi", epoca: "1930–2011", tipo: "filósofo", idea: "Filósofo argentino. El ser humano es un animal técnico: nace desprotegido y la técnica es su prótesis. Esa técnica tiene doble filo y exige responsabilidad.", cita: "La técnica es inseparable de la condición humana (Ética: conceptos y problemas, paráfrasis).", argumento: "Sin técnica, el ser humano no habría sobrevivido: ella es parte de su naturaleza.", ejemplo: "La ropa, el fuego y la casa: lo que la naturaleza no nos dio.", enlace: { texto: "Tema de la app: Símbolo, técnica y muerte", url: "../tema.html?tema=simbolo_tecnica_muerte" } },
    { id: "savater", nombre: "Fernando Savater", epoca: "1947–", tipo: "filósofo", idea: "El ser humano es el animal que sabe que va a morir. Esa certeza nos lleva a pensar, a preguntarnos por el sentido y a valorar la vida.", cita: "Saber que vamos a morir es lo que nos hace pensar (Las preguntas de la vida, paráfrasis).", argumento: "La filosofía nace de la conciencia de la muerte: si no muriéramos, no nos preguntaríamos qué hacer con la vida.", ejemplo: "La muerte de un abuelo que nos hace pensar en la propia vida.", enlace: { texto: "Tema de la app: Símbolo, técnica y muerte", url: "../tema.html?tema=simbolo_tecnica_muerte" } },
    { id: "aristoteles", nombre: "Aristóteles", epoca: "384–322 a. C.", tipo: "filósofo", idea: "El ser humano es un animal racional (tiene logos, razón y palabra) y político (vive en comunidad). Tiene una naturaleza que se desarrolla con la educación y los hábitos.", cita: "El hombre es el único animal que tiene palabra (Política, I, 2).", argumento: "La voz expresa placer y dolor; la palabra permite decir lo justo y lo injusto.", ejemplo: "Discutir en asamblea qué es lo mejor para todos.", enlace: { texto: "Tema de la app: Antropología de Aristóteles", url: "../tema.html?tema=antropologia_aristoteles" } },
    { id: "descartes", nombre: "René Descartes", epoca: "1596–1650", tipo: "filósofo", idea: "El ser humano es una cosa que piensa. Los animales son máquinas complejas sin pensamiento: la prueba es que no usan el lenguaje para expresar ideas.", cita: "Pienso, luego existo (Discurso del método).", argumento: "Solo el ser humano ordena palabras para responder con sentido a cualquier cosa que se le diga.", ejemplo: "Un loro repite palabras, pero no conversa.", enlace: { texto: "Tema de la app: Descartes, pienso, luego existo", url: "../tema.html?tema=descartes_sujeto" } },
    { id: "sartre", nombre: "Jean-Paul Sartre", epoca: "1905–1980", tipo: "filósofo", idea: "No hay naturaleza humana: la existencia precede a la esencia. El ser humano primero existe y después se define por lo que hace.", cita: "El hombre no es otra cosa que lo que él se hace (El existencialismo es un humanismo).", argumento: "Lo propio del ser humano es no tener un «para qué» fijo, como sí lo tiene un cortapapeles.", ejemplo: "Nadie nace médico, artista o cobarde: se hace con sus actos.", enlace: { texto: "Tema de la app: Sartre, el ser humano es libertad", url: "../tema.html?tema=sartre" } },
    { id: "pico", nombre: "Pico della Mirandola", epoca: "1463–1494", tipo: "filósofo", idea: "Humanista del Renacimiento. La dignidad del ser humano está en que no tiene un lugar fijo en la creación: puede elevarse o degradarse según elija.", cita: "No te di un lugar determinado ni un rostro propio, para que tú mismo te forjes la forma que prefieras (Discurso sobre la dignidad del hombre, 1486).", argumento: "Lo humano es la libertad de hacerse a sí mismo.", ejemplo: "Elegir un camino que nadie en la familia había tomado.", enlace: { texto: "Tema de la app: Antropocentrismo (Unidad III)", url: "../tema.html?tema=antropocentrismo" } },
    { id: "darwin", nombre: "Charles Darwin", epoca: "1809–1882", tipo: "científico", idea: "El ser humano desciende, por evolución, de ancestros comunes con los demás primates. Sus capacidades mentales y morales tienen raíces en las de otros animales.", cita: "La diferencia entre el hombre y los animales superiores, grande como es, es ciertamente de grado y no de clase (El origen del hombre, 1871).", argumento: "Si venimos del mismo árbol de la vida, no hay un salto absoluto entre nosotros y ellos.", ejemplo: "Compartimos con los chimpancés cerca del 98% del ADN.", enlace: null },
    { id: "goodall", nombre: "Jane Goodall", epoca: "1934–2025", tipo: "científico", idea: "Primatóloga que estudió durante décadas a los chimpancés de Gombe (Tanzania). En 1960 los vio fabricar herramientas, algo que se creía exclusivo del ser humano.", cita: "Ahora debemos redefinir «herramienta», redefinir «hombre» o aceptar a los chimpancés como humanos (Louis Leakey, al conocer su hallazgo).", argumento: "Los chimpancés tienen herramientas, emociones, personalidad y cultura propias de cada grupo.", ejemplo: "Un chimpancé que pela una rama para «pescar» termitas.", enlace: null },
    { id: "de_waal", nombre: "Frans de Waal", epoca: "1948–2024", tipo: "científico", idea: "Primatólogo. Mostró que los primates consuelan, se reconcilian, comparten y reaccionan ante la injusticia: la moral tiene raíces animales.", cita: "La empatía no es un invento humano (La edad de la empatía, 2009, paráfrasis).", argumento: "Si la empatía y la cooperación existen en otros animales, lo humano no empieza de cero.", ejemplo: "Monos que rechazan un premio cuando ven que a su compañero le dan uno mejor.", enlace: null },
    { id: "singer", nombre: "Peter Singer", epoca: "1946–", tipo: "filósofo", idea: "Llama especismo a discriminar a un ser solo por su especie. Lo que importa moralmente es la capacidad de sufrir, que compartimos con muchos animales.", cita: "La pregunta no es ¿pueden razonar?, ni ¿pueden hablar?, sino ¿pueden sufrir? (cita de Bentham que retoma en Liberación animal, 1975).", argumento: "Si la diferencia es de grado, el respeto también debe alcanzar a los animales.", ejemplo: "El debate sobre las granjas industriales.", enlace: null },
    { id: "montaigne", nombre: "Michel de Montaigne", epoca: "1533–1592", tipo: "escritor", idea: "En sus Ensayos critica la arrogancia humana: nos creemos superiores a los animales sin saber realmente qué piensan ni qué sienten.", cita: "Cuando juego con mi gata, ¿quién sabe si ella no se divierte más conmigo que yo con ella? (Ensayos, II, 12).", argumento: "Juzgamos a los animales desde nuestra perspectiva, sin poder entrar en la suya.", ejemplo: "Creer que un perro «no entiende» porque no habla nuestra lengua.", enlace: null },
    { id: "pinker", nombre: "Steven Pinker", epoca: "1954–", tipo: "científico", idea: "Psicólogo cognitivo. Critica la idea de que la mente es una «tabla rasa»: hay una naturaleza humana con capacidades y tendencias que traemos al nacer.", cita: "La mente no es una pizarra en blanco (La tabla rasa, 2002, paráfrasis).", argumento: "Los rasgos que aparecen en todas las culturas muestran una naturaleza común.", ejemplo: "Todos los pueblos conocidos tienen música, humor y duelo por los muertos.", enlace: null },
    { id: "beauvoir", nombre: "Simone de Beauvoir", epoca: "1908–1986", tipo: "filósofo", idea: "Existencialista. Lo que se presenta como «naturaleza» (por ejemplo, de las mujeres) es muchas veces una construcción social.", cita: "No se nace mujer: se llega a serlo (El segundo sexo, 1949).", argumento: "Lo humano se hace en una situación social, no viene dado de antemano.", ejemplo: "Los roles que se enseñan a varones y mujeres desde chicos.", enlace: null },
    { id: "heidegger", nombre: "Martin Heidegger", epoca: "1889–1976", tipo: "filósofo", idea: "El ser humano es un «ser para la muerte»: asumir la propia muerte le permite vivir de manera auténtica, en vez de perderse en lo que «se» hace y «se» dice.", cita: "La muerte es la posibilidad más propia (Ser y tiempo, 1927, paráfrasis).", argumento: "Solo quien sabe que su tiempo se acaba puede tomar en serio sus elecciones.", ejemplo: "Alguien que, después de un susto de salud, cambia de vida.", enlace: null },
    { id: "borges", nombre: "Jorge Luis Borges", epoca: "1899–1986", tipo: "escritor", idea: "En el cuento «El inmortal» imagina una ciudad de hombres que no mueren: con tiempo infinito, nada tiene valor y todo da lo mismo.", cita: "Ser inmortal es baladí; menos el hombre, todas las criaturas lo son, pues ignoran la muerte (El Aleph, 1949).", argumento: "La conciencia de la muerte es lo que distingue al ser humano y da valor a sus actos.", ejemplo: "Si tuvieras tiempo infinito, ¿estudiarías hoy?", enlace: null },
    { id: "platon", nombre: "Platón", epoca: "427–347 a. C.", tipo: "filósofo", idea: "Filosofar es aprender a morir: prepararse para la separación del alma y el cuerpo. La muerte de Sócrates, sereno ante ella, es su modelo.", cita: "Los que filosofan de verdad se ejercitan en morir (Fedón, 67e).", argumento: "Pensar la muerte nos ayuda a ordenar la vida según lo que de verdad importa.", ejemplo: "Sócrates conversando con sus amigos el día de su muerte.", enlace: { texto: "Tema de la app: El dualismo platónico", url: "../tema.html?tema=dualismo_platonico" } },
    { id: "epicuro", nombre: "Epicuro", epoca: "341–270 a. C.", tipo: "filósofo", idea: "El miedo a la muerte es uno de los grandes obstáculos para la felicidad. Pero la muerte no es nada para nosotros, porque donde está ella no estamos nosotros.", cita: "La muerte no es nada para nosotros: mientras existimos, ella no está; y cuando ella llega, ya no existimos (Carta a Meneceo).", argumento: "No tiene sentido que lo que no vamos a experimentar nos arruine la vida.", ejemplo: "Nadie sufre por los años en que todavía no había nacido.", enlace: { texto: "Tema de la app: Hedonismo (Unidad III)", url: "../tema.html?tema=hedonismo" } },
    { id: "spinoza", nombre: "Baruch Spinoza", epoca: "1632–1677", tipo: "filósofo", idea: "La sabiduría está en afirmar la vida y comprender la naturaleza, no en vivir pendientes del miedo a morir.", cita: "El hombre libre en nada piensa menos que en la muerte, y su sabiduría es una meditación no de la muerte, sino de la vida (Ética, IV, 67).", argumento: "Lo propiamente humano es la alegría de comprender y actuar.", ejemplo: "Disfrutar de aprender algo nuevo.", enlace: null },
    { id: "bostrom", nombre: "Nick Bostrom", epoca: "1973–", tipo: "filósofo", idea: "Defiende el transhumanismo: usar la ciencia para superar el envejecimiento y ampliar las capacidades humanas. Compara la vejez con un dragón al que nos resignamos sin necesidad.", cita: "La fábula del dragón tirano (2005, título de su relato sobre el envejecimiento).", argumento: "Que siempre hayamos muerto no prueba que morir sea lo que nos hace humanos.", ejemplo: "La medicina ya duplicó la esperanza de vida en el último siglo.", enlace: null },
    { id: "nietzsche", nombre: "Friedrich Nietzsche", epoca: "1844–1900", tipo: "filósofo", idea: "El ser humano es «una cuerda tendida entre el animal y el superhombre»: no es algo terminado, sino algo que tiene que superarse, fiel a la tierra y a esta vida.", cita: "El hombre es una cuerda tendida entre el animal y el superhombre (Así habló Zaratustra).", argumento: "Lo humano está en crear y afirmar la vida, no en mirar hacia la muerte o el más allá.", ejemplo: "El niño de las tres transformaciones: un nuevo comienzo, un juego.", enlace: { texto: "Tema de la app: Nietzsche y el superhombre", url: "../tema.html?tema=nietzsche_superhombre" } },
    { id: "cristianismo", nombre: "Cristianismo", epoca: "desde el s. I", tipo: "religión", idea: "El ser humano es creado a imagen y semejanza de Dios: tiene razón, libertad y capacidad de amar. Esa es la raíz de su dignidad, que no depende de sus capacidades.", cita: "Y creó Dios al hombre a su imagen (Génesis 1, 27).", argumento: "Hay en el ser humano algo que lo distingue en su clase, no solo en grado.", ejemplo: "La dignidad de un bebé o de una persona con discapacidad grave.", enlace: null }
  ],

  hipotesisEjemplos: {
    buenas: [
      "Sostenemos que lo propio del ser humano es el símbolo, porque solo nosotros vivimos en un mundo de palabras, mitos, arte y ciencia que se refieren a cosas ausentes, como dice Cassirer.",
      "Sostenemos que la diferencia con los animales es de grado y no de clase, porque la evolución muestra que nuestras capacidades existen, en menor medida, en otros animales.",
      "Sostenemos que saber que vamos a morir nos hace humanos, porque esa conciencia nos obliga a decidir qué hacer con un tiempo limitado."
    ],
    malas: [
      { texto: "Los humanos somos superiores.", porque: "¿Superiores en qué? Falta decir qué nos distingue y por qué eso nos haría superiores." },
      { texto: "Somos animales.", porque: "Es cierto, pero no responde la pregunta: ¿qué nos distingue, si algo nos distingue?" },
      { texto: "Lo humano es tener sentimientos.", porque: "Hay que fundamentarlo y responder a quienes muestran emociones en otros animales." },
      { texto: "Cada uno es humano a su manera.", porque: "Es una frase amable, pero no es una tesis que se pueda discutir." }
    ]
  },

  demostrarEjemplos: {
    deductivo: "P1: Lo propio de un ser es lo que solo él tiene. P2: Solo el ser humano crea símbolos (palabras, arte, mitos, ciencia). → Lo propio del ser humano es el símbolo. (Cassirer)",
    ejemplo: "Los chimpancés de Goodall, los primates de de Waal y los cuervos que usan herramientas muestran capacidades que creíamos exclusivas del ser humano.",
    analogia: "El ser humano es como un músico con un instrumento: la naturaleza le da el instrumento, pero la música la hace él con la cultura.",
    autoridad: "Jane Goodall, que estudió a los chimpancés durante más de 60 años, observó que fabrican herramientas y tienen tradiciones distintas en cada grupo.",
    absurdo: "Si lo humano fuera solo morir, cuanto antes muriéramos más humanos seríamos. Es absurdo: lo humano tiene que estar en cómo vivimos.",
    contraejemplo: "A «solo los humanos usan herramientas» se le opone el chimpancé que fabrica una vara para pescar termitas."
  },

  falaciasEjemplos: {
    ad_hominem: "«Darwin no era filósofo, así que no puede opinar sobre el ser humano.»",
    hombre_paja: "«Los evolucionistas dicen que somos iguales a los monos.» (Darwin dice que venimos de ancestros comunes.)",
    ignorancia: "«No se probó que los animales tengan conciencia, así que no la tienen.»",
    mayoria: "«Todo el mundo sabe que somos superiores a los animales.»",
    circular: "«Somos humanos porque tenemos humanidad.»",
    falso_dilema: "«O somos animales sin nada especial o somos seres completamente distintos de la naturaleza.»",
    generalizacion: "«Mi perro entiende todo lo que le digo: los animales piensan como nosotros.»"
  },

  casos: [
    { titulo: "Víctor de Aveyron", texto: "En 1800 encontraron en un bosque de Francia a un niño de unos 12 años que había vivido solo. No hablaba, comía con las manos y no respondía a su nombre. Un médico, Jean Itard, intentó educarlo durante años, con avances limitados.", preguntas: ["¿Víctor era humano antes de que lo encontraran? ¿En qué sentido?", "¿Qué dirían Aristóteles y Sartre?"] },
    { titulo: "Los chimpancés de Gombe", texto: "En 1960, Jane Goodall vio a un chimpancé pelar una rama y meterla en un termitero para sacar termitas. Hasta entonces se creía que solo los humanos fabricaban herramientas.", preguntas: ["¿Qué queda de lo «exclusivamente humano»?", "¿La diferencia es de grado o de clase?"] },
    { titulo: "Koko, la gorila", texto: "Koko aprendió cientos de señas de una lengua de señas adaptada. Sus cuidadores contaban que pedía cosas, expresaba tristeza y nombraba a su gatito.", preguntas: ["¿Koko usaba símbolos o señales?", "¿Qué diría Cassirer?"] },
    { titulo: "El inmortal", texto: "En el cuento de Borges, un soldado romano bebe de un río que da la inmortalidad. Encuentra a los inmortales viviendo como animales, indiferentes a todo, porque con tiempo infinito todo acto da lo mismo.", preguntas: ["¿Querrías ser inmortal?", "¿Qué dirían Savater y Bostrom?"] },
    { titulo: "El robot ciudadano", texto: "En 2017, Arabia Saudita le dio la ciudadanía a Sophia, un robot con forma humana que conversa y gesticula. Muchos lo criticaron como un truco publicitario.", preguntas: ["¿Qué le faltaría a Sophia para ser humana?", "¿Es la forma, la razón, el símbolo o la muerte?"] },
    { titulo: "El duelo de los elefantes", texto: "Investigadores han observado elefantes que se quedan junto al cuerpo de un compañero muerto, lo tocan con la trompa y vuelven al lugar tiempo después.", preguntas: ["¿Saben los elefantes que ellos también van a morir?", "¿Qué muestra el caso sobre la tesis de Savater?"] }
  ],

  conclusiones: {
    marco: "No hay una respuesta única, pero sí respuestas mejor y peor fundamentadas. La conclusión tiene que responder la pregunta, reconocer lo que dicen las posturas contrarias y dejar una pregunta abierta para el curso.",
    modelos: [
      "Concluimos que lo propio del ser humano es vivir en un mundo de símbolos, como dice Cassirer, y saber que va a morir, como dice Savater. Darwin y Goodall nos hicieron ver que compartimos mucho con otros animales, y que la diferencia no es tan absoluta como creíamos. Nos queda una pregunta: si una máquina llegara a usar símbolos, ¿sería humana?",
      "Concluimos que no nacemos del todo humanos: nos hacemos humanos con los otros, el lenguaje y nuestras elecciones, como muestran Sartre, Pico y el caso de Víctor de Aveyron. Reconocemos con Pinker que hay capacidades comunes que traemos al nacer. Pregunta abierta: ¿qué parte de lo que somos es naturaleza y qué parte es cultura?"
    ]
  },

  preguntasProbables: [
    { pregunta: "¿Ustedes creen que los animales tienen alma?", comoResponder: "Pueden distinguir: «defendemos una tesis sobre lo propio del ser humano»; Aristóteles, por ejemplo, decía que plantas y animales también tienen alma." },
    { pregunta: "Si un bebé todavía no usa símbolos, ¿no es humano?", comoResponder: "Cassirer habla de una capacidad de la especie, que el bebé tiene aunque todavía no la desarrolló." },
    { pregunta: "¿Y la inteligencia artificial? ¿También es humana si usa palabras?", comoResponder: "Usar palabras no es lo mismo que comprender ni saber que uno va a morir: eso la distingue." },
    { pregunta: "¿No es soberbio decir que somos distintos de los animales?", comoResponder: "Distinto no significa superior: reconocer lo propio no impide respetar a los demás seres vivos." },
    { pregunta: "Si fuéramos inmortales, ¿dejaríamos de ser humanos?", comoResponder: "Usen a Borges (nada tendría valor) y a Bostrom (alargar la vida no nos quita humanidad), y tomen posición." }
  ],

  recursos: {
    app: [
      { texto: "Tema: Símbolo, técnica y muerte (Cassirer, Maliandi y Savater)", url: "../tema.html?tema=simbolo_tecnica_muerte" },
      { texto: "Tema: Antropología de Aristóteles y su resumen final", url: "../tema.html?tema=antropologia_aristoteles" },
      { texto: "Tema: Sartre, el ser humano es libertad", url: "../tema.html?tema=sartre" },
      { texto: "Tema: Descartes, pienso, luego existo", url: "../tema.html?tema=descartes_sujeto" },
      { texto: "Tema: Antropocentrismo (Pico della Mirandola, Unidad III)", url: "../tema.html?tema=antropocentrismo" }
    ],
    libros: [
      "Ernst Cassirer, Antropología filosófica, capítulo 2 («Una clave de la naturaleza del hombre: el símbolo»).",
      "Fernando Savater, Las preguntas de la vida, capítulo 1 («La muerte para empezar»).",
      "Jorge Luis Borges, «El inmortal», en El Aleph.",
      "Jane Goodall, A la sombra del hombre.",
      "Frans de Waal, La edad de la empatía.",
      "Pico della Mirandola, Discurso sobre la dignidad del hombre.",
      "Película: El niño salvaje (François Truffaut, 1970)."
    ]
  },

  afiche: {
    pregunta: "¿Hay algo que nos separa de los animales, o solo somos más complejos?",
    hipotesis: "El ser humano es distinto de los demás animales: solo él crea símbolos, se pregunta por el sentido de su vida y sabe que va a morir.",
    autores: [
      { nombre: "Cassirer", idea: "Somos animales simbólicos, no solo racionales.", lado: "favor" },
      { nombre: "Aristóteles", idea: "Solo el ser humano tiene palabra para decir lo justo.", lado: "favor" },
      { nombre: "Savater", idea: "Somos el animal que sabe que va a morir.", lado: "favor" },
      { nombre: "Pico della Mirandola", idea: "Nuestra dignidad es no tener forma fija.", lado: "favor" },
      { nombre: "Darwin", idea: "La diferencia es de grado, no de clase.", lado: "contra" },
      { nombre: "Jane Goodall", idea: "Los chimpancés fabrican herramientas.", lado: "contra" },
      { nombre: "Frans de Waal", idea: "La empatía no es un invento humano.", lado: "contra" }
    ],
    argumentos: [
      "Los animales responden a señales; solo el ser humano usa símbolos para hablar de lo ausente (Cassirer).",
      "La voz expresa placer y dolor; la palabra permite decir lo justo y lo injusto (Aristóteles).",
      "Solo el ser humano sabe que va a morir y se pregunta qué hacer con su vida (Savater)."
    ],
    objeciones: [
      { objecion: "La diferencia es de grado, no de clase (Darwin).", replica: "En el cuerpo, sí; pero ningún animal escribió un poema ni se preguntó si es libre." },
      { objecion: "Koko aprendió cientos de señas.", replica: "Las usaba para pedir y expresar, no para contar historias ni hablar del futuro." }
    ],
    caso: "Los chimpancés de Gombe fabrican herramientas, pero no se preguntan para qué viven.",
    conclusion: "Somos animales, pero animales que viven en un mundo de símbolos y saben que van a morir. Pregunta abierta: si una máquina usara símbolos, ¿sería humana?",
    bibliografia: "Cassirer, Antropología filosófica; Savater, Las preguntas de la vida; tema «Símbolo, técnica y muerte» de la app.",
    equipo: "6.º año · Integrantes: Julieta, Lautaro y Martina"
  }
};
