/*
 * projects/guias/libertad_destino.js
 * Detective filosófico (proyecto de la Unidad II, Antropología Filosófica) — Caso 2:
 * libertad o destino. Pensadores de la unidad (Sartre, Marx, Nietzsche, Aristóteles) y de
 * otras épocas, la ciencia, la literatura y las tradiciones religiosas, con preguntas de
 * debate, posturas, argumentos, objeciones, casos y un afiche de muestra.
 * Lo muestra projects/guia.html?proyecto=t2&tema=libertad_destino.
 * Versión: v1.1.0 (2026-12-20) — videos para orientarse (de qué trata, lo que sostiene, la postura
 *   a la que se acerca, preguntas para ponerlo en duda, quién lo apoya y quién lo discute).
 * v1.0.0 (2026-12-16)
 */
window.GUIA_TEMA = {
  id: "libertad_destino",
  titulo: "Caso 2 · Libertad o destino",
  icono: "🕵️",
  granPregunta: "¿Somos libres de elegir quiénes somos, o todo lo que hacemos ya está decidido por causas que no controlamos?",
  intro: [
    "Detectives: cada día decidimos qué decir, qué estudiar, a quién querer. Sentimos que elegimos. Pero los genes, la familia, el barrio, la plata, el inconsciente y hasta las neuronas parecen decidir antes que nosotros. ¿Dónde queda la libertad?",
    "En la Unidad II encontraron pistas opuestas: para Sartre estamos «condenados a ser libres»; para Marx, las condiciones materiales y el trabajo moldean lo que somos; Nietzsche propone amar el propio destino y, a la vez, «darse estilo». La ciencia (Laplace, Freud, la neurociencia) y las religiones también tienen algo que decir.",
    "El desafío del grupo es <strong>tomar posición y defenderla con argumentos</strong>: si somos libres, hasta dónde; si estamos determinados, qué queda de la responsabilidad."
  ],
  enfoque: "Se evalúa la argumentación, no las creencias religiosas ni las historias personales de nadie.",
  etiquetas: { casos: "Pistas de la vida real" },
  // v1.1.0: videos para orientarse (menos de 15 min); la guía arma la sección «Videos para orientarse»
  videos: [
    {
      id: "Qd-yKAvT2cY",
      titulo: "Spinoza vs. Sartre: ¿somos libres o estamos determinados?",
      canal: "Ergo Sum",
      dura: "3:58",
      trata: "Enfrenta el determinismo de Spinoza (ser libre es comprender la necesidad de lo que nos pasa) con la libertad radical de Sartre (estamos «condenados a ser libres») y discute si elegir sin fundamentos lleva al caos o a la responsabilidad.",
      tesis: "Presenta dos respuestas opuestas: para Spinoza todo tiene una causa y la libertad está en comprenderla; para Sartre nada nos determina y somos responsables de todo lo que elegimos.",
      pregunta: "libres_determinados",
      dudar: ["¿Les da el mismo espacio y la misma fuerza a los dos? ¿Se nota de qué lado está el video?", "¿Son las únicas dos opciones? Beauvoir, Bourdieu y Freire hablan de una libertad «situada»: ¿hay un punto intermedio?"],
      apoyan: ["spinoza", "sartre"],
      discuten: ["beauvoir", "bourdieu", "freire"]
    },
    {
      id: "XnerVpCTrI0",
      titulo: "El existencialismo de Sartre explicado con Minecraft",
      canal: "Platonto",
      dura: "11:14",
      trata: "Usa el juego como un mundo sin un sentido previo en el que cada uno crea su propósito eligiendo. Explica la «mala fe» (escapar de la angustia escondiéndose en un rol), el «en sí» y el «para sí», y la mirada del otro («el infierno son los otros»).",
      tesis: "No hay un sentido ni una esencia dados: el ser humano es libre, se hace con sus elecciones y es responsable de ellas, aunque eso le dé angustia.",
      pregunta: "libres_determinados",
      postura: "libres",
      dudar: ["En Minecraft vos ponés las reglas: ¿en la vida también? ¿Qué deja afuera la comparación (el dinero, la familia, el lugar donde naciste)?", "Si decir «yo soy así» es mala fe, ¿nunca hay nada que nos condicione de verdad? ¿Qué le responderían Freud o Bourdieu?"],
      apoyan: ["sartre", "beauvoir", "frankl"],
      discuten: ["spinoza", "freud", "bourdieu"]
    },
    {
      id: "vJG1pST-oeQ",
      titulo: "¿Qué es el existencialismo? Resumen",
      canal: "Cuaderno de Historia",
      dura: "9:06",
      trata: "Ubica el existencialismo entre fines del siglo XIX y la posguerra del siglo XX y resume sus ideas: la existencia precede a la esencia, la angustia de elegir y los aportes de Kierkegaard, Sartre y Camus.",
      tesis: "El existencialismo sostiene que primero existimos y después nos definimos: no hay una naturaleza humana fija, y elegir es inevitable y angustiante.",
      pregunta: "libres_determinados",
      postura: "libres",
      dudar: ["El video cuenta el contexto (las guerras, la posguerra): ¿una filosofía nacida en una época de crisis sirve igual para hoy?", "Es un resumen de historia: ¿te da argumentos para el afiche o solo información? Buscá los argumentos en «Pensadores»."],
      apoyan: ["sartre", "beauvoir", "nietzsche"],
      discuten: ["spinoza", "laplace", "skinner"]
    }
  ],

  preguntas: [
    {
      id: "libres_determinados",
      texto: "¿Somos libres o nuestras elecciones están determinadas?",
      porQue: "Si cada decisión tiene causas (genes, crianza, cerebro), ¿elegimos de verdad o solo creemos que elegimos?",
      posturas: [
        {
          id: "libres",
          nombre: "Somos libres: elegimos y somos responsables",
          tesis: "Sostenemos que el ser humano es libre, porque ante cada situación puede elegir cómo responder, y por eso es responsable de lo que hace: las causas nos influyen, pero no deciden por nosotros.",
          autores: ["sartre", "kant", "aristoteles", "james", "frankl", "cristianismo"],
          argumentos: [
            { tipo: "Existencialista (Sartre)", texto: "P1: La existencia precede a la esencia: no hay una naturaleza que nos defina antes de actuar. P2: Lo que somos se define por lo que elegimos. → Estamos condenados a ser libres, y somos responsables de nuestras elecciones." },
            { tipo: "Desde la moral (Kant)", texto: "Si no fuéramos libres, no tendría sentido decir que alguien actuó bien o mal, ni elogiar, ni culpar, ni castigar. La moral supone la libertad." },
            { tipo: "Por ejemplos (Frankl)", texto: "En los campos de concentración, donde a los presos les habían quitado todo, Frankl vio que algunos elegían compartir su pan: siempre queda la libertad de elegir la actitud." }
          ],
          objeciones: [
            { objecion: "Spinoza: nos creemos libres porque conocemos lo que hacemos, pero ignoramos las causas que nos llevan a hacerlo.", replica: "Conocer las causas no las vuelve obligatorias: saber por qué tengo ganas de pegar me ayuda, justamente, a elegir no hacerlo." },
            { objecion: "Experimentos como los de Libet muestran actividad en el cerebro antes de que la persona sea consciente de decidir.", replica: "Son experimentos sobre mover un dedo en un momento cualquiera, no sobre decisiones importantes; y la persona todavía puede frenar el movimiento." }
          ],
          cierre: "Conclusión posible: no elegimos las circunstancias, pero sí qué hacemos con ellas; por eso somos responsables."
        },
        {
          id: "determinados",
          nombre: "Estamos determinados: nuestras elecciones tienen causas",
          tesis: "Sostenemos que nuestras elecciones están determinadas, porque cada decisión es efecto de causas anteriores (el cuerpo, la crianza, el entorno, el inconsciente) que no elegimos: la libertad absoluta es una ilusión.",
          autores: ["spinoza", "laplace", "freud", "skinner", "libet", "marx"],
          argumentos: [
            { tipo: "Deductivo (todo tiene causa)", texto: "P1: Todo lo que ocurre en la naturaleza tiene una causa. P2: Nuestras decisiones ocurren en la naturaleza (en un cerebro). → Nuestras decisiones tienen causas que las determinan." },
            { tipo: "Por autoridad (Freud)", texto: "Freud mostró que deseos y miedos inconscientes guían lo que hacemos sin que lo sepamos: el yo no es dueño en su propia casa." },
            { tipo: "Por ejemplos", texto: "Los publicistas y las redes saben qué nos va a hacer comprar o mirar: si nuestras elecciones fueran libres, no serían tan fáciles de predecir." }
          ],
          objeciones: [
            { objecion: "Si todo está determinado, nadie es responsable de nada: ni el que roba ni el que salva una vida.", replica: "Spinoza responde que igual podemos y debemos evitar el daño; y que la verdadera libertad es comprender las causas, no ignorarlas." },
            { objecion: "Si estamos determinados a creer en el determinismo, ¿por qué deberíamos creer que es verdad?", replica: "Que una creencia tenga causas no la hace falsa: también hay causas de que creamos que 2 + 2 = 4." }
          ],
          cierre: "Conclusión posible: no somos tan libres como creemos; conocer lo que nos determina es el primer paso para ser un poco más libres."
        }
      ]
    },
    {
      id: "condiciones",
      texto: "¿Las condiciones sociales deciden quiénes somos?",
      porQue: "Nacer en una familia rica o pobre, en una ciudad o en el campo, ser varón o mujer: ¿eso marca el camino, o siempre se puede hacer algo distinto?",
      posturas: [
        {
          id: "condicionan",
          nombre: "Sí: las condiciones nos marcan más de lo que creemos",
          tesis: "Sostenemos que las condiciones sociales deciden en gran parte quiénes somos, porque las oportunidades, los gustos y hasta los sueños se forman en la familia, la clase social y la época en que nacemos.",
          autores: ["marx", "bourdieu", "beauvoir", "freud", "skinner"],
          argumentos: [
            { tipo: "Marx", texto: "«Los hombres hacen su propia historia, pero no la hacen a su libre arbitrio, bajo circunstancias elegidas por ellos mismos.» El trabajo y la clase social moldean la vida y la conciencia." },
            { tipo: "Por autoridad (Bourdieu)", texto: "El sociólogo Bourdieu mostró que los gustos, la forma de hablar y las expectativas se aprenden en la familia y la clase social (el habitus): lo que parece elección personal es, en gran parte, herencia." },
            { tipo: "Beauvoir", texto: "«No se nace mujer: se llega a serlo.» Lo que una sociedad espera de cada uno moldea su vida desde la infancia." }
          ],
          objeciones: [
            { objecion: "Hay personas que salieron adelante en condiciones muy difíciles: el destino no está escrito.", replica: "Son excepciones, y por eso llaman la atención: los datos muestran que la mayoría sigue el camino que marcan sus condiciones. Generalizar desde un caso es una falacia." },
            { objecion: "Si las condiciones deciden todo, nadie es responsable de su vida.", replica: "No decimos que deciden todo, sino mucho: por eso la responsabilidad también es social, y hay que cambiar las condiciones, no solo exigir a cada uno." }
          ],
          cierre: "Conclusión posible: la libertad no se ejerce en el vacío; para que todos sean libres hay que cambiar las condiciones."
        },
        {
          id: "hacemos",
          nombre: "Siempre podemos hacer algo con lo que hicieron de nosotros",
          tesis: "Sostenemos que las condiciones no deciden quiénes somos, porque aunque no las elegimos, siempre podemos elegir qué hacer con ellas: la situación limita, pero no reemplaza la libertad.",
          autores: ["sartre", "frankl", "nietzsche", "freire", "james"],
          argumentos: [
            { tipo: "Sartre", texto: "Lo importante no es lo que han hecho de nosotros, sino lo que nosotros hacemos con lo que han hecho de nosotros." },
            { tipo: "Freire", texto: "La educación permite tomar conciencia de la propia situación y transformarla: nadie está condenado a quedarse donde lo puso la sociedad, aunque nadie se libera solo." },
            { tipo: "Por ejemplos", texto: "Dos hermanos crecen en la misma casa, con las mismas condiciones, y eligen caminos muy distintos: algo de la elección es propia." }
          ],
          objeciones: [
            { objecion: "Es fácil decir «podés elegir» desde una vida cómoda: hay chicos que tienen que trabajar en vez de estudiar.", replica: "Por eso la libertad no es solo individual: Freire une la conciencia de cada uno con la lucha colectiva por mejores condiciones." },
            { objecion: "Bourdieu: lo que creemos que elegimos ya está moldeado por nuestra clase social.", replica: "Darse cuenta de eso ya es empezar a ser libre: lo que se conoce se puede cambiar." }
          ],
          cierre: "Conclusión posible: no elegimos dónde nacemos, pero sí, en parte, quiénes llegamos a ser."
        }
      ]
    },
    {
      id: "aceptar_rebelarse",
      texto: "¿Hay que aceptar el destino o rebelarse contra él?",
      porQue: "Ante lo que no podemos cambiar (una enfermedad, una pérdida, una injusticia), ¿la sabiduría está en aceptarlo o en luchar?",
      posturas: [
        {
          id: "aceptar",
          nombre: "Aceptar lo que no depende de nosotros",
          tesis: "Sostenemos que lo sabio es aceptar lo que no depende de nosotros y concentrarnos en lo que sí depende, porque rebelarse contra lo inevitable solo trae sufrimiento.",
          autores: ["estoicos", "nietzsche", "spinoza", "sofocles"],
          argumentos: [
            { tipo: "Estoico (Epicteto)", texto: "P1: Algunas cosas dependen de nosotros (nuestros juicios y acciones) y otras no (el cuerpo, la fama, lo que pasa afuera). P2: Sufrimos cuando queremos controlar lo que no depende de nosotros. → Aceptarlo es el camino a la serenidad." },
            { tipo: "Nietzsche: amor fati", texto: "La grandeza está en no querer que nada sea distinto, ni hacia adelante ni hacia atrás: amar el propio destino. El eterno retorno pregunta: ¿repetirías tu vida tal como es?" },
            { tipo: "Por analogía", texto: "Un marinero no puede cambiar el viento, pero puede ajustar las velas: aceptar no es rendirse, es dejar de pelear contra lo que no se puede cambiar." }
          ],
          objeciones: [
            { objecion: "Marx: aceptar el destino es justo lo que conviene a los que se benefician de las injusticias.", replica: "Los estoicos no piden aceptar la injusticia, sino distinguir: lo que depende de nosotros, como actuar con justicia, hay que hacerlo." },
            { objecion: "Si todos aceptaran su destino, nunca se habría abolido la esclavitud ni conseguido el voto de las mujeres.", replica: "Aceptar lo inevitable (la muerte, el pasado) no es aceptar lo que sí se puede cambiar (las leyes)." }
          ],
          cierre: "Conclusión posible: la libertad empieza por distinguir lo que depende de nosotros de lo que no."
        },
        {
          id: "rebelarse",
          nombre: "Rebelarse y transformar la realidad",
          tesis: "Sostenemos que hay que rebelarse contra el destino, porque mucho de lo que se presenta como destino (la pobreza, la desigualdad) es obra humana, y lo que hicieron los seres humanos lo pueden cambiar.",
          autores: ["marx", "sartre", "freire", "beauvoir"],
          argumentos: [
            { tipo: "Marx", texto: "«Los filósofos no han hecho más que interpretar el mundo de diversos modos; de lo que se trata es de transformarlo.»" },
            { tipo: "Por ejemplos (la historia)", texto: "El voto femenino, los derechos laborales o la educación pública gratuita parecían imposibles y fueron conquistados por personas que no aceptaron su «destino»." },
            { tipo: "Sartre: el compromiso", texto: "No elegir también es elegir: quien acepta una injusticia sin hacer nada es responsable de que siga." }
          ],
          objeciones: [
            { objecion: "Hay cosas que no se pueden cambiar, como la muerte o el pasado: rebelarse contra ellas solo trae angustia.", replica: "De acuerdo: la rebelión es contra lo que es obra humana, no contra los límites de la condición humana." },
            { objecion: "Las revoluciones muchas veces terminaron en algo peor.", replica: "Transformar no siempre es hacer una revolución violenta: Freire habla de educar y organizarse." }
          ],
          cierre: "Conclusión posible: lo que llamamos destino muchas veces es una injusticia con otro nombre, y se puede cambiar."
        }
      ]
    }
  ],

  autores: [
    { id: "sartre", nombre: "Jean-Paul Sartre", epoca: "1905–1980", tipo: "filósofo", idea: "La existencia precede a la esencia: no hay una naturaleza humana previa, cada uno se hace a sí mismo con sus elecciones. Estamos condenados a ser libres y somos responsables de todo lo que hacemos.", cita: "El hombre está condenado a ser libre (El existencialismo es un humanismo).", argumento: "Aun no elegir es una elección; por eso no hay excusas: la mala fe es echarle la culpa a las circunstancias.", ejemplo: "El mozo de café que actúa «de mozo» como si no pudiera ser otra cosa: eso es mala fe.", enlace: { texto: "Tema de la app: Sartre, el ser humano es libertad", url: "../tema.html?tema=sartre" } },
    { id: "kant", nombre: "Immanuel Kant", epoca: "1724–1804", tipo: "filósofo", idea: "La libertad es la condición de la moral: si no pudiéramos elegir, no tendría sentido hablar de deber ni de responsabilidad. Ser libre es darse a uno mismo la ley (autonomía).", cita: "Debes, luego puedes (idea de la Crítica de la razón práctica, paráfrasis).", argumento: "Si la moral nos manda algo, es porque somos capaces de hacerlo: el deber prueba la libertad.", ejemplo: "Aunque tengas ganas de mentir, sabés que podés decir la verdad: esa conciencia es la libertad.", enlace: { texto: "Tema de la app: Ética kantiana (Unidad III)", url: "../tema.html?tema=etica_kant" } },
    { id: "aristoteles", nombre: "Aristóteles", epoca: "384–322 a. C.", tipo: "filósofo", idea: "Distingue lo voluntario de lo involuntario: somos responsables de lo que hacemos sabiendo y sin que nos fuercen. También somos responsables de nuestros hábitos, porque los formamos con actos repetidos.", cita: "Somos en cierto modo causa de nuestro propio carácter (Ética a Nicómaco, III, paráfrasis).", argumento: "El carácter no es destino: se forma con lo que elegimos hacer una y otra vez.", ejemplo: "Nadie nace valiente o cobarde: se hace valiente actuando con valentía.", enlace: { texto: "Tema de la app: Antropología de Aristóteles", url: "../tema.html?tema=antropologia_aristoteles" } },
    { id: "james", nombre: "William James", epoca: "1842–1910", tipo: "filósofo", idea: "Pragmatista y psicólogo. Ante la duda entre libertad y determinismo, elige creer en la libertad, porque esa creencia cambia cómo vivimos.", cita: "Mi primer acto de libre albedrío será creer en el libre albedrío (Diario, 1870).", argumento: "Si creer en la libertad nos hace actuar mejor y asumir responsabilidades, esa creencia «funciona».", ejemplo: "Quien cree que puede cambiar un hábito tiene más chances de cambiarlo.", enlace: { texto: "Tema de la app: Pragmatismo (Unidad III)", url: "../tema.html?tema=pragmatismo" } },
    { id: "frankl", nombre: "Viktor Frankl", epoca: "1905–1997", tipo: "científico", idea: "Psiquiatra que sobrevivió a Auschwitz. Observó que, aunque se le quite todo a una persona, conserva la libertad de elegir su actitud.", cita: "Al hombre se le puede arrebatar todo salvo una cosa: la última de las libertades humanas, la elección de la actitud personal (El hombre en busca de sentido).", argumento: "Las condiciones extremas no eliminan la libertad interior.", ejemplo: "Presos que compartían su último pedazo de pan con otros.", enlace: null },
    { id: "spinoza", nombre: "Baruch Spinoza", epoca: "1632–1677", tipo: "filósofo", idea: "Todo en la naturaleza ocurre por causas necesarias, también nuestras acciones. La libertad no es elegir sin causas, sino comprender las causas que nos mueven.", cita: "Los hombres se creen libres porque son conscientes de sus acciones e ignorantes de las causas que las determinan (Ética, II, escolio, paráfrasis).", argumento: "Una piedra lanzada, si pudiera pensar, creería que vuela por su voluntad.", ejemplo: "El que se enoja «sin querer» cree que eligió gritar, pero no ve todo lo que lo llevó a eso.", enlace: null },
    { id: "laplace", nombre: "Pierre-Simon Laplace", epoca: "1749–1827", tipo: "científico", idea: "Matemático y astrónomo. Imaginó una inteligencia que, conociendo la posición y las fuerzas de todo el universo en un instante, podría calcular todo el futuro (el «demonio de Laplace»).", cita: "Para esa inteligencia nada sería incierto, y el futuro, como el pasado, estaría presente ante sus ojos (Ensayo filosófico sobre las probabilidades, 1814).", argumento: "Si el universo sigue leyes, nuestras decisiones también: el futuro ya está determinado.", ejemplo: "Así como se predice un eclipse con siglos de anticipación.", enlace: null },
    { id: "freud", nombre: "Sigmund Freud", epoca: "1856–1939", tipo: "científico", idea: "Médico, creador del psicoanálisis. Gran parte de lo que hacemos está guiado por deseos y conflictos inconscientes que no conocemos.", cita: "El yo no es dueño en su propia casa (Una dificultad del psicoanálisis, 1917).", argumento: "Si no sabemos por qué hacemos lo que hacemos, nuestra libertad es mucho menor de lo que creemos.", ejemplo: "Los actos fallidos: decir el nombre de una ex en lugar del de la novia actual.", enlace: null },
    { id: "skinner", nombre: "B. F. Skinner", epoca: "1904–1990", tipo: "científico", idea: "Psicólogo conductista: la conducta se explica por los premios y castigos del ambiente. La libertad y la dignidad son ideas que nos impiden ver cómo se forma la conducta.", cita: "Más allá de la libertad y la dignidad (título de su libro, 1971).", argumento: "Si cambiando el ambiente cambiamos la conducta, la conducta depende del ambiente, no de una voluntad libre.", ejemplo: "Las notificaciones y los «me gusta» de las redes nos hacen volver una y otra vez.", enlace: null },
    { id: "libet", nombre: "Benjamin Libet", epoca: "1916–2007", tipo: "científico", idea: "Neurocientífico. En 1983 midió que el cerebro empieza a preparar un movimiento unos instantes antes de que la persona sea consciente de haber decidido hacerlo.", cita: "La voluntad consciente podría funcionar más como un freno que como un arranque (Mind Time, paráfrasis).", argumento: "Si el cerebro decide antes de que lo sepamos, la sensación de elegir llega tarde.", ejemplo: "Mover un dedo «cuando quieras» mientras se mide la actividad del cerebro.", enlace: null },
    { id: "marx", nombre: "Karl Marx", epoca: "1818–1883", tipo: "filósofo", idea: "Las condiciones materiales (cómo se produce y quién es dueño de qué) moldean la vida y la conciencia. Pero las personas pueden organizarse para transformar esas condiciones.", cita: "Los hombres hacen su propia historia, pero no la hacen a su libre arbitrio, bajo circunstancias elegidas por ellos mismos (El 18 Brumario de Luis Bonaparte).", argumento: "No es la conciencia la que determina la vida, sino la vida la que determina la conciencia; y la vida se puede cambiar.", ejemplo: "Un chico que tiene que trabajar de chico no «elige» dejar la escuela.", enlace: { texto: "Tema de la app: Marx, el trabajo y la alienación", url: "../tema.html?tema=marx_alienacion" } },
    { id: "bourdieu", nombre: "Pierre Bourdieu", epoca: "1930–2002", tipo: "científico", idea: "Sociólogo. Llamó habitus a las formas de pensar, sentir y actuar que se aprenden en la familia y la clase social, y que vivimos como si fueran naturales o elegidas.", cita: "El gusto clasifica, y clasifica al que clasifica (La distinción, 1979).", argumento: "Lo que parece una preferencia personal (la música, la carrera, la forma de hablar) se repite según la clase social.", ejemplo: "Elegir una carrera «porque me gusta» cuando nadie en la familia conoce otras opciones.", enlace: null },
    { id: "beauvoir", nombre: "Simone de Beauvoir", epoca: "1908–1986", tipo: "filósofo", idea: "Existencialista. La libertad es real, pero siempre está situada: la sociedad impone a las mujeres un destino que se presenta como natural y no lo es.", cita: "No se nace mujer: se llega a serlo (El segundo sexo, 1949).", argumento: "Lo que parece destino es una construcción social, y lo construido se puede cambiar.", ejemplo: "Los juguetes «de nena» y «de nene» que orientan desde chicos lo que se espera de cada uno.", enlace: null },
    { id: "nietzsche", nombre: "Friedrich Nietzsche", epoca: "1844–1900", tipo: "filósofo", idea: "Propone el amor fati (amar el propio destino) y el eterno retorno: querer la propia vida tal como es. Pero también «darse estilo»: crear valores propios.", cita: "Mi fórmula para la grandeza en el hombre es amor fati: no querer que nada sea distinto (Ecce homo).", argumento: "En lugar de lamentar lo que nos pasó, hacerlo parte de lo que elegimos ser.", ejemplo: "¿Repetirías tu vida, con todo lo bueno y lo malo, infinitas veces?", enlace: { texto: "Tema de la app: Nietzsche y el superhombre", url: "../tema.html?tema=nietzsche_superhombre" } },
    { id: "estoicos", nombre: "Los estoicos (Epicteto, Séneca, Marco Aurelio)", epoca: "s. I–II", tipo: "filósofo", idea: "La serenidad está en distinguir lo que depende de nosotros (nuestros juicios y actos) de lo que no (el cuerpo, la fama, los hechos externos), y aceptar esto último.", cita: "De las cosas existentes, unas dependen de nosotros y otras no (Epicteto, Enquiridión, 1).", argumento: "Sufrimos por querer controlar lo que no está en nuestras manos.", ejemplo: "No podés controlar si llueve el día del partido, pero sí cómo reaccionás.", enlace: null },
    { id: "freire", nombre: "Paulo Freire", epoca: "1921–1997", tipo: "filósofo", idea: "Pedagogo brasileño. Los oprimidos pueden tomar conciencia de su situación y transformarla con una educación que pregunta y no solo deposita saberes.", cita: "Nadie libera a nadie, nadie se libera solo: los hombres se liberan en comunión (Pedagogía del oprimido, 1970).", argumento: "La libertad se conquista colectivamente, tomando conciencia de lo que nos oprime.", ejemplo: "Una escuela nocturna de adultos que aprenden a leer leyendo su propia realidad.", enlace: null },
    { id: "sofocles", nombre: "Sófocles: Edipo rey", epoca: "s. V a. C.", tipo: "escritor", idea: "En la tragedia, el oráculo anuncia que Edipo matará a su padre y se casará con su madre. Todo lo que hace para escapar del destino lo lleva a cumplirlo.", cita: "No llamen feliz a ningún mortal hasta que haya llegado al término de su vida (Edipo rey, final).", argumento: "La tragedia griega muestra un destino que se cumple a pesar de la libertad de los personajes.", ejemplo: "Huir del destino y encontrarlo en el camino.", enlace: null },
    { id: "cristianismo", nombre: "Cristianismo", epoca: "desde el s. I", tipo: "religión", idea: "Dios creó al ser humano libre (libre albedrío): puede elegir el bien o el mal, y por eso es responsable. La gracia de Dios ayuda a la libertad, no la reemplaza.", cita: "Te he puesto delante la vida y la muerte, la bendición y la maldición: elige la vida (Deuteronomio 30, 19).", argumento: "Sin libertad no habría responsabilidad ni amor verdadero: amar por obligación no es amar.", ejemplo: "El perdón: solo puede perdonar quien eligió y quien pudo haber elegido otra cosa.", enlace: null }
  ],

  hipotesisEjemplos: {
    buenas: [
      "Sostenemos que somos libres, porque aunque no elegimos las circunstancias, siempre podemos elegir qué hacer con ellas, y por eso somos responsables.",
      "Sostenemos que las condiciones sociales deciden gran parte de lo que somos, porque las oportunidades y hasta los gustos se forman en la familia y la clase social, como muestra Bourdieu.",
      "Sostenemos que hay que aceptar lo que no depende de nosotros, porque pelear contra lo inevitable solo trae sufrimiento, como enseñan los estoicos."
    ],
    malas: [
      { texto: "Cada uno hace lo que quiere.", porque: "Es una afirmación sin argumento y no responde a quienes muestran que lo que queremos tiene causas." },
      { texto: "Todo pasa por algo.", porque: "Es una frase hecha: ¿quiere decir que todo tiene causa o que todo tiene un propósito? Hay que precisarla." },
      { texto: "Depende de cada persona.", porque: "Puede ser una conclusión, pero así dicha no toma posición ni se puede discutir." },
      { texto: "El destino existe porque lo dice el horóscopo.", porque: "Se apoya en una autoridad sin razones y no tiene en cuenta las objeciones." }
    ]
  },

  demostrarEjemplos: {
    deductivo: "P1: Si no fuéramos libres, no tendría sentido culpar ni elogiar a nadie. P2: Tiene sentido culpar y elogiar (lo hacemos y lo exigimos). → Somos libres. (Argumento moral, en la línea de Kant)",
    ejemplo: "Frankl en Auschwitz, los hermanos que eligen caminos distintos y quienes estudian de adultos muestran que las condiciones no deciden todo.",
    analogia: "Un marinero no elige el viento, pero sí cómo acomodar las velas. Así somos con las circunstancias.",
    autoridad: "El sociólogo Pierre Bourdieu, que estudió durante décadas cómo se transmiten los gustos y las oportunidades en Francia, muestra que la clase social predice muchas «elecciones» personales.",
    absurdo: "Si todo estuviera determinado y nadie fuera responsable, no tendría sentido ningún juicio, ninguna escuela ni ningún consejo: ni siquiera tendría sentido discutir si somos libres.",
    contraejemplo: "A «el que nace pobre muere pobre» se le opone cualquier caso de alguien que, en condiciones difíciles, logró estudiar o cambiar su vida."
  },

  falaciasEjemplos: {
    ad_hominem: "«Sartre era un burgués acomodado; qué va a saber de libertad.»",
    hombre_paja: "«Los deterministas dicen que somos robots sin sentimientos.» (Spinoza y Freud no dicen eso.)",
    ignorancia: "«Nadie probó que el destino no existe, así que existe.»",
    mayoria: "«Casi todos sienten que eligen libremente, así que somos libres.»",
    circular: "«Somos libres porque podemos elegir, y podemos elegir porque somos libres.»",
    falso_dilema: "«O somos totalmente libres o somos marionetas.» (Hay grados de libertad, como dicen Beauvoir y Marx.)",
    generalizacion: "«Mi primo salió adelante sin ayuda: el que no progresa es porque no quiere.»"
  },

  casos: [
    { titulo: "Edipo rey", texto: "Un oráculo anuncia que Edipo matará a su padre y se casará con su madre. Para evitarlo, se va de la casa de quienes cree sus padres, y en el camino termina cumpliendo la profecía sin saberlo.", preguntas: ["¿Edipo es culpable de lo que hizo?", "¿Qué dirían Sartre y un estoico de esta historia?"] },
    { titulo: "Frankl en Auschwitz", texto: "En el campo de concentración, a los presos les quitaron el nombre, la ropa y la familia. Frankl observó que, aun así, algunos elegían consolar a otros o regalar su pan.", preguntas: ["¿Qué libertad les quedaba?", "¿Alcanza la libertad interior cuando no hay libertad exterior?"] },
    { titulo: "El experimento de Libet", texto: "Libet pidió a personas que movieran un dedo cuando quisieran, mientras medía su cerebro. La actividad empezaba unos instantes antes de que sintieran que habían decidido.", preguntas: ["¿Prueba esto que no somos libres?", "¿Qué diferencia hay entre mover un dedo y elegir una carrera?"] },
    { titulo: "Dos hermanos", texto: "Dos hermanos crecen en el mismo barrio y la misma casa. Uno termina la secundaria y estudia enfermería; el otro deja la escuela a los 15 años.", preguntas: ["¿Qué explica la diferencia: la libertad, el carácter o circunstancias que no se ven?", "¿Qué dirían Bourdieu y Sartre?"] },
    { titulo: "El algoritmo que te conoce", texto: "Una aplicación de videos sabe, por lo que mirás, qué video te va a mantener más tiempo. Muchas veces acierta mejor que vos mismo.", preguntas: ["Si una máquina predice tus elecciones, ¿siguen siendo libres?", "¿Qué diría Skinner? ¿Y Spinoza?"] },
    { titulo: "La sentencia", texto: "Un joven de 18 años roba un celular. El defensor dice que creció en la pobreza y sin escuela; el fiscal dice que él eligió robar.", preguntas: ["¿Quién tiene razón? ¿Pueden tener razón los dos?", "¿Qué responsabilidad tiene él y cuál la sociedad?"] }
  ],

  conclusiones: {
    marco: "No hay una respuesta única, pero sí respuestas mejor y peor fundamentadas. La conclusión tiene que responder la pregunta, reconocer lo que dicen las posturas contrarias y dejar una pregunta abierta para el curso.",
    modelos: [
      "Concluimos que somos libres, aunque no de manera absoluta: no elegimos dónde nacemos ni nuestro cuerpo, pero, como dicen Sartre y Frankl, siempre elegimos qué hacer con eso. Freud y Bourdieu nos hicieron ver que muchas causas actúan sin que lo sepamos. Nos queda una pregunta: ¿cuánto de lo que llamamos «mis decisiones» es realmente mío?",
      "Concluimos que mucho de lo que se presenta como destino es obra humana y se puede cambiar, como sostienen Marx y Freire. Reconocemos con los estoicos que hay cosas que no dependen de nosotros, como la muerte. Pregunta abierta: ¿cómo saber qué se puede cambiar y qué no?"
    ]
  },

  preguntasProbables: [
    { pregunta: "Si estamos determinados, ¿para qué estudiar o esforzarse?", comoResponder: "El esfuerzo también es una de las causas: que algo tenga causas no significa que dé lo mismo lo que hagamos." },
    { pregunta: "¿Ustedes creen en el destino?", comoResponder: "No hace falta responder en lo personal: «lo que defendemos es una tesis filosófica, con estos argumentos»." },
    { pregunta: "Si la sociedad nos condiciona, ¿el que roba no tiene culpa?", comoResponder: "Distingan: explicar las causas no es justificar. Puede haber responsabilidad personal y también social." },
    { pregunta: "¿La ciencia no demostró que no somos libres?", comoResponder: "Los experimentos como el de Libet se discuten mucho: miden movimientos simples, no decisiones complejas." },
    { pregunta: "¿Aceptar el destino no es conformismo?", comoResponder: "Los estoicos distinguen: se acepta lo que no depende de nosotros, no las injusticias que sí se pueden cambiar." }
  ],

  recursos: {
    app: [
      { texto: "Tema: Sartre, el ser humano es libertad, y su resumen final", url: "../tema.html?tema=sartre" },
      { texto: "Tema: Marx, el trabajo y la alienación", url: "../tema.html?tema=marx_alienacion" },
      { texto: "Tema: Nietzsche (el eterno retorno y darse estilo)", url: "../tema.html?tema=nietzsche_superhombre" },
      { texto: "Tema: Antropología de Aristóteles", url: "../tema.html?tema=antropologia_aristoteles" },
      { texto: "Tema: Ética kantiana (Unidad III)", url: "../tema.html?tema=etica_kant" }
    ],
    libros: [
      "Jean-Paul Sartre, El existencialismo es un humanismo.",
      "Viktor Frankl, El hombre en busca de sentido.",
      "Epicteto, Enquiridión (manual breve).",
      "Sófocles, Edipo rey.",
      "Simone de Beauvoir, El segundo sexo (fragmentos).",
      "Paulo Freire, Pedagogía del oprimido (fragmentos).",
      "Fernando Savater, Ética para Amador, capítulo 1 («De qué va la ética»)."
    ]
  },

  afiche: {
    pregunta: "¿Somos libres o nuestras elecciones están determinadas?",
    hipotesis: "Somos libres, aunque no de manera absoluta: no elegimos las circunstancias, pero siempre podemos elegir qué hacer con ellas, y por eso somos responsables.",
    autores: [
      { nombre: "Sartre", idea: "Estamos condenados a ser libres.", lado: "favor" },
      { nombre: "Frankl", idea: "Siempre queda la libertad de elegir la actitud.", lado: "favor" },
      { nombre: "Kant", idea: "La moral supone la libertad.", lado: "favor" },
      { nombre: "Aristóteles", idea: "Somos responsables de nuestros hábitos.", lado: "favor" },
      { nombre: "Spinoza", idea: "Nos creemos libres porque ignoramos las causas.", lado: "contra" },
      { nombre: "Freud", idea: "El yo no es dueño en su propia casa.", lado: "contra" },
      { nombre: "Bourdieu", idea: "La clase social moldea nuestros gustos y elecciones.", lado: "contra" }
    ],
    argumentos: [
      "No hay una naturaleza que nos defina antes de actuar: nos hacemos con lo que elegimos (Sartre).",
      "Si no fuéramos libres, no tendría sentido culpar ni elogiar a nadie (Kant).",
      "Aun en Auschwitz, algunos presos elegían compartir su pan (Frankl)."
    ],
    objeciones: [
      { objecion: "Nos creemos libres porque ignoramos las causas (Spinoza).", replica: "Conocer las causas nos ayuda a elegir mejor: no las vuelve obligatorias." },
      { objecion: "El cerebro decide antes de que lo sepamos (Libet).", replica: "El experimento mide mover un dedo, no decisiones importantes; y podemos frenar el movimiento." }
    ],
    caso: "Dos hermanos del mismo barrio y la misma casa eligen caminos muy distintos.",
    conclusion: "No elegimos dónde nacemos, pero sí, en parte, quiénes llegamos a ser. Pregunta abierta: ¿cuánto de lo que decidimos es realmente nuestro?",
    bibliografia: "Sartre, El existencialismo es un humanismo; Frankl, El hombre en busca de sentido; tema «Sartre» de la app.",
    equipo: "6.º año · Integrantes: Diego, Emilia y Franco"
  }
};
