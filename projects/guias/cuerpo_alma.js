/*
 * projects/guias/cuerpo_alma.js
 * Detective filosófico (proyecto de la Unidad II, Antropología Filosófica) — Caso 1:
 * cuerpo y alma. Pensadores de la unidad (Platón, Aristóteles, Descartes, Nietzsche) y
 * de otras épocas, la ciencia, la literatura y las tradiciones religiosas, con preguntas
 * de debate, posturas, argumentos, objeciones, casos y un afiche de muestra.
 * Lo muestra projects/guia.html?proyecto=t2&tema=cuerpo_alma.
 * Versión: v1.1.0 (2026-12-20) — videos para orientarse (de qué trata, lo que sostiene, la postura
 *   a la que se acerca, preguntas para ponerlo en duda, quién lo apoya y quién lo discute).
 * v1.0.0 (2026-12-16)
 */
window.GUIA_TEMA = {
  id: "cuerpo_alma",
  titulo: "Caso 1 · Cuerpo y alma",
  icono: "🕵️",
  granPregunta: "¿Somos un alma que habita un cuerpo, un cuerpo que piensa o una unidad de los dos?",
  intro: [
    "Detectives: este es el caso más antiguo de la antropología filosófica. Platón sostuvo que somos un alma prisionera del cuerpo; Aristóteles le respondió que alma y cuerpo son inseparables, como la forma y la materia; Descartes los volvió a separar en dos sustancias: una cosa que piensa y una cosa extensa.",
    "Hoy el caso sigue abierto. La neurociencia estudia el cerebro, la medicina define cuándo una persona muere y la inteligencia artificial nos obliga a preguntar si una máquina podría pensar o sentir. Las religiones, por su parte, hablan del alma y de lo que pasa después de la muerte.",
    "Las pistas están en los temas de la Unidad II que ya estudiaron. El desafío del grupo es <strong>tomar posición y defenderla con argumentos</strong>, escuchando también a quienes piensan lo contrario."
  ],
  enfoque: "Se evalúa la argumentación, no las creencias religiosas ni las opiniones personales de nadie.",
  etiquetas: { casos: "Pistas de la vida real" },
  // v1.1.0: videos para orientarse (menos de 15 min); la guía arma la sección «Videos para orientarse»
  videos: [
    {
      id: "8BJW9tGiJz0",
      titulo: "Dualidad cuerpo y alma: Descartes y el origen del mito de la mente",
      canal: "INFRAHUMANO",
      dura: "5:26",
      trata: "Con la idea de «error de categoría» de Gilbert Ryle (el ejemplo de la feria y el del «ciudadano promedio») critica la mente de Descartes: una cosa que no ocupa lugar, escondida dentro de la máquina del cuerpo, «el fantasma en la máquina».",
      tesis: "Separar la mente del cuerpo como si fueran dos cosas es un error de categorías: la mente no es una cosa escondida dentro del cuerpo.",
      pregunta: "alma_unidad",
      postura: "unidad",
      dudar: ["Si la mente no es una «cosa», ¿qué es? ¿El video lo dice o solo critica a Descartes?", "Descartes quería salvar algo propio del ser humano frente a la física mecánica de Galileo: ¿el video le reconoce algo de razón o lo presenta como un simple error?"],
      apoyan: ["ryle", "aristoteles", "merleau_ponty"],
      discuten: ["descartes", "platon", "chalmers"]
    },
    {
      id: "AlG0u_amRkw",
      titulo: "El dualismo antropológico según Descartes",
      canal: "María Somoza Pazos",
      dura: "3:57",
      trata: "Explica la duda metódica, el «pienso, luego existo» y la separación entre la cosa que piensa y la cosa extensa. Compara el alma griega (lo que da vida) con la de Descartes (solo pensamiento) y cuenta cómo pensó la unión de las dos: la glándula pineal y los «espíritus animales».",
      tesis: "Es un video que explica: presenta la postura de Descartes, para quien somos dos sustancias distintas, una mente que piensa y un cuerpo que es pura extensión.",
      pregunta: "alma_unidad",
      postura: "dualismo",
      dudar: ["Si la mente no ocupa lugar, ¿cómo mueve el cuerpo desde una glándula? ¿La glándula pineal resuelve el problema o lo esconde?", "Para los griegos el alma es lo que da vida; para Descartes, solo lo que piensa: ¿qué se pierde con ese cambio?"],
      apoyan: ["descartes", "platon"],
      discuten: ["aristoteles", "spinoza", "damasio"]
    },
    {
      id: "0hXa5-YsNUw",
      titulo: "Descartes: el dualismo y el problema del cerebro",
      canal: "Un minuto Contigo",
      dura: "1:08",
      trata: "En un minuto plantea los problemas de separar la cosa que piensa (res cogitans) de la cosa extensa (res extensa): todo lo que no es mente queda reducido a pura materia y se pierde la escala de Aristóteles (nutrirse, sentir, pensar).",
      tesis: "El dualismo de Descartes deja un problema abierto: si todo lo que no es mente es pura materia, no se entiende cómo se unen la mente y el cerebro.",
      pregunta: "mente_cerebro",
      dudar: ["¿Alcanza un minuto para criticar una teoría? ¿Qué argumentos da y cuáles solo nombra?", "Para Aristóteles las plantas y los animales también tienen alma: ¿qué cambia si los animales son solo «máquinas», como decía Descartes?"],
      apoyan: ["aristoteles", "churchland", "damasio"],
      discuten: ["descartes", "chalmers"]
    }
  ],

  preguntas: [
    {
      id: "alma_unidad",
      texto: "¿Somos un alma encerrada en un cuerpo o una unidad de cuerpo y alma?",
      porQue: "¿Lo que somos de verdad (la mente, el alma, el yo) podría existir sin el cuerpo, o sin el cuerpo dejaríamos de ser nosotros?",
      posturas: [
        {
          id: "dualismo",
          nombre: "Somos un alma (o una mente) que habita un cuerpo",
          tesis: "Sostenemos que el ser humano es, ante todo, un alma o una mente que habita un cuerpo, porque pensar, recordar y elegir son actividades que no se parecen en nada a la materia, y lo que somos no se reduce a lo que le pasa al cuerpo.",
          autores: ["platon", "descartes", "chalmers", "cristianismo", "kafka"],
          argumentos: [
            { tipo: "Deductivo (Descartes)", texto: "P1: Puedo dudar de que tengo cuerpo, pero no de que pienso. P2: Si puedo pensar una cosa sin la otra, son cosas distintas. → La mente es una sustancia distinta del cuerpo." },
            { tipo: "Platón: la anámnesis", texto: "Conocemos ideas perfectas (la igualdad, el triángulo, el bien) que nunca vimos en el mundo. Si el cuerpo no pudo dárnoslas, el alma tuvo que conocerlas antes de nacer: el alma existe sin el cuerpo." },
            { tipo: "Por experiencia", texto: "El cuerpo cambia por completo a lo largo de la vida y, sin embargo, sigo siendo yo: lo que permanece no es la materia, sino la conciencia." }
          ],
          objeciones: [
            { objecion: "Aristóteles: el alma es la forma del cuerpo; separarlos es como separar la figura de la cera.", replica: "La comparación sirve para las plantas y los animales, pero el pensamiento humano entiende lo universal, algo que ningún órgano puede hacer: ahí hay algo más que forma de un cuerpo." },
            { objecion: "Si alma y cuerpo son tan distintos, ¿cómo se comunican? ¿Cómo una idea mueve un brazo?", replica: "Es la objeción más fuerte y Descartes no la resolvió del todo. Pero que no sepamos explicar la conexión no prueba que la mente sea materia: todavía nadie explicó cómo el cerebro produce la conciencia (Chalmers)." }
          ],
          cierre: "Conclusión posible: hay en nosotros algo (pensar, ser conscientes, ser yo) que el cuerpo no alcanza a explicar."
        },
        {
          id: "unidad",
          nombre: "Somos una unidad: sin cuerpo no hay persona",
          tesis: "Sostenemos que el ser humano es una unidad de cuerpo y alma, porque pensamos, sentimos y elegimos con el cuerpo y desde el cuerpo: separar el alma del cuerpo es separar algo que solo existe junto.",
          autores: ["aristoteles", "tomas", "spinoza", "nietzsche", "merleau_ponty", "damasio", "budismo"],
          argumentos: [
            { tipo: "Hilemorfismo (Aristóteles)", texto: "P1: El alma es la forma del cuerpo vivo: lo que hace que ese cuerpo vea, sienta y piense. P2: Una forma no existe suelta, sino en la materia que organiza. → Alma y cuerpo son una sola sustancia, como la cera y la figura del sello." },
            { tipo: "Desde la ciencia (Damasio)", texto: "Las personas con lesiones en ciertas zonas del cerebro cambian su carácter y dejan de poder decidir bien, como Phineas Gage. Si un daño en el cuerpo cambia a la persona, la persona no está separada del cuerpo." },
            { tipo: "Por experiencia (Merleau-Ponty)", texto: "No tengo un cuerpo como tengo una mochila: cuando me duele una muela, me duele a mí. Soy mi cuerpo." }
          ],
          objeciones: [
            { objecion: "Si somos solo cuerpo, cuando el cuerpo muere no queda nada de nosotros.", replica: "Aristóteles y Spinoza aceptarían que la persona termina con el cuerpo; Tomás de Aquino, desde la fe, piensa en la resurrección del cuerpo, justamente porque sin cuerpo no hay persona completa." },
            { objecion: "Descartes: puedo dudar del cuerpo, pero no de mi pensamiento.", replica: "Que pueda imaginarme sin cuerpo no prueba que pueda existir sin él: también puedo imaginar un fuego sin calor, y eso no lo hace posible." }
          ],
          cierre: "Conclusión posible: no somos un alma de visita en un cuerpo, sino un cuerpo vivo que piensa y siente."
        }
      ]
    },
    {
      id: "mente_cerebro",
      texto: "¿La mente es solo lo que hace el cerebro?",
      porQue: "Si la neurociencia llega a conocer cada neurona, ¿habrá explicado todo lo que somos, o quedará algo afuera?",
      posturas: [
        {
          id: "solo_cerebro",
          nombre: "Sí: la mente es lo que hace el cerebro",
          tesis: "Sostenemos que la mente es lo que hace el cerebro, porque cada pensamiento, emoción o recuerdo depende de la actividad de las neuronas, y cuando el cerebro se daña, la mente cambia.",
          autores: ["churchland", "damasio", "ramachandran", "searle", "nietzsche", "ryle"],
          argumentos: [
            { tipo: "Por ejemplos (la neurociencia)", texto: "Las drogas cambian el ánimo, una lesión cambia la personalidad, la anestesia apaga la conciencia y una estimulación eléctrica hace aparecer recuerdos. Todo lo mental se modifica actuando sobre el cerebro." },
            { tipo: "Contra el fantasma en la máquina (Ryle)", texto: "Buscar la mente como una cosa aparte del cerebro es como recorrer una universidad (aulas, biblioteca, laboratorios) y preguntar «¿y dónde está la universidad?». La mente no es otra cosa: es la manera en que el cerebro funciona." },
            { tipo: "Nietzsche", texto: "«Cuerpo soy yo íntegramente, y ninguna otra cosa; y alma es solo una palabra para designar algo en el cuerpo.»" }
          ],
          objeciones: [
            { objecion: "Chalmers: aunque sepamos qué neuronas se activan cuando veo el rojo, no sabemos por qué eso se siente de algún modo. Es el problema difícil de la conciencia.", replica: "Muchas cosas parecían inexplicables antes de la ciencia, como la vida misma. Que hoy no sepamos explicar la conciencia no prueba que no tenga una explicación cerebral." },
            { objecion: "Si somos solo cerebro, no somos libres: las neuronas deciden por nosotros.", replica: "Las neuronas no deciden «por» mí: soy yo decidiendo. Que la decisión ocurra en el cerebro no la hace menos mía." }
          ],
          cierre: "Conclusión posible: la mente no es una cosa aparte, sino lo que el cerebro, en un cuerpo vivo, hace."
        },
        {
          id: "algo_mas",
          nombre: "No: hay algo que el cerebro no explica",
          tesis: "Sostenemos que la mente no es solo lo que hace el cerebro, porque la experiencia en primera persona (sentir dolor, ver un color, ser consciente de uno mismo) no se explica describiendo neuronas.",
          autores: ["chalmers", "descartes", "platon", "tomas", "cristianismo"],
          argumentos: [
            { tipo: "El problema difícil (Chalmers)", texto: "Podemos describir todo lo que hace el cerebro cuando alguien ve el rojo, y todavía falta explicar por qué esa persona vive la experiencia del rojo. Esa vivencia es justamente lo que queremos entender." },
            { tipo: "Por analogía", texto: "Un mapa perfecto de una ciudad no es la ciudad: muestra las calles, pero no lo que se siente vivir ahí. Un mapa perfecto del cerebro tampoco sería la mente." },
            { tipo: "Platón: lo universal", texto: "El pensamiento entiende ideas universales y necesarias (la justicia, que 2 + 2 = 4 siempre). Algo puramente material y cambiante no parece capaz de alcanzar lo eterno." }
          ],
          objeciones: [
            { objecion: "Cuando el cerebro se daña, la mente se daña: eso muestra que la mente depende del cerebro.", replica: "Depender no es ser lo mismo: un pianista sin piano no puede tocar, pero el pianista no es el piano." },
            { objecion: "Decir que hay «algo más» es no explicar nada: es poner un misterio en lugar de una respuesta.", replica: "Reconocer un límite de la explicación es honestidad intelectual, no un misterio inventado: el problema está, aunque todavía no tenga solución." }
          ],
          cierre: "Conclusión posible: el cerebro es condición de la mente, pero no alcanza para explicar qué es vivir en primera persona."
        }
      ]
    },
    {
      id: "maquina",
      texto: "¿Podría una inteligencia artificial tener mente?",
      porQue: "Los chats de IA escriben, conversan y hasta dicen que sienten. ¿Piensan de verdad o solo imitan? ¿Hace falta un cuerpo vivo para tener mente?",
      posturas: [
        {
          id: "ia_si",
          nombre: "Sí: si hace lo que hace una mente, es una mente",
          tesis: "Sostenemos que una inteligencia artificial podría llegar a tener mente, porque lo que define a una mente es lo que hace (razonar, conversar, aprender) y no de qué material está hecha.",
          autores: ["turing", "churchland", "ryle", "chalmers"],
          argumentos: [
            { tipo: "La prueba de Turing", texto: "Si en una conversación por escrito no podemos distinguir a la máquina de una persona, no tenemos mejores razones para negarle el pensamiento que para negárselo a otra persona." },
            { tipo: "Por analogía", texto: "Un vuelo es un vuelo aunque lo haga un avión y no un pájaro. Si pensar es procesar información de cierta manera, puede hacerlo un cerebro o un chip." },
            { tipo: "Contraejemplo", texto: "A «solo los seres vivos piensan» se le opone que ya no sabemos trazar la línea: las máquinas actuales resuelven problemas que antes creíamos exclusivos de la inteligencia humana." }
          ],
          objeciones: [
            { objecion: "Searle: la máquina manipula símbolos sin entender nada, como alguien que responde en chino con un manual sin saber chino.", replica: "Ninguna neurona sola entiende el castellano, y sin embargo el cerebro entero entiende: quizás el sistema completo de la máquina también pueda entender." },
            { objecion: "Descartes: una máquina nunca podría responder con sentido a todo lo que se le dice, como lo hace cualquier persona.", replica: "Descartes no conoció las máquinas actuales, que conversan sobre casi cualquier tema: su criterio hoy ya no alcanza para decidir." }
          ],
          cierre: "Conclusión posible: si la mente es lo que se hace y no el material, una máquina podría tenerla algún día."
        },
        {
          id: "ia_no",
          nombre: "No: imitar una mente no es tener una",
          tesis: "Sostenemos que una inteligencia artificial no tiene mente, porque calcula y combina palabras sin comprender ni sentir: la mente humana es la de un cuerpo vivo que siente, desea y se juega algo en el mundo.",
          autores: ["searle", "descartes", "damasio", "merleau_ponty"],
          argumentos: [
            { tipo: "La habitación china (Searle)", texto: "P1: Seguir reglas para combinar símbolos no alcanza para entender su significado. P2: Un programa solo sigue reglas para combinar símbolos. → Un programa, por sí solo, no entiende." },
            { tipo: "Desde el cuerpo (Damasio)", texto: "Los sentimientos nacen de lo que le pasa al cuerpo: el corazón que se acelera, el estómago que se cierra. Una máquina sin cuerpo vivo puede decir «estoy triste», pero no tiene nada que sentir." },
            { tipo: "Descartes", texto: "En el Discurso del método sostiene que una máquina podría decir palabras, pero no ordenarlas para responder con sentido a todo lo que se dice en su presencia, como lo hace hasta la persona más torpe." }
          ],
          objeciones: [
            { objecion: "¿Cómo sabemos que los demás tienen mente? Solo por lo que hacen y dicen. Con la máquina debería valer lo mismo.", replica: "Con las personas tenemos además un cuerpo como el nuestro, emociones y una historia: con la máquina, solo las palabras." },
            { objecion: "Quizás las máquinas del futuro tengan cuerpo y sensores: ¿entonces sí?", replica: "Tendrían algo parecido a un cuerpo, pero no la vida: no necesitan comer, no se cansan ni tienen miedo de morir." }
          ],
          cierre: "Conclusión posible: la inteligencia artificial imita muy bien lo que decimos, pero no vive lo que dice."
        }
      ]
    }
  ],

  autores: [
    { id: "platon", nombre: "Platón", epoca: "427–347 a. C.", tipo: "filósofo", idea: "Dualismo: el alma es inmortal y viene del mundo de las Ideas; el cuerpo es su cárcel. Aprender es recordar (anámnesis) y filosofar es prepararse para la muerte, cuando el alma se libera.", cita: "El cuerpo (sôma) es la tumba (sêma) del alma (Crátilo, recogiendo una enseñanza órfica).", argumento: "El alma conoce ideas eternas que el cuerpo nunca le dio: tiene que existir antes y después del cuerpo.", ejemplo: "El carro alado: la razón, como un auriga, tiene que guiar a dos caballos (la voluntad y los deseos).", enlace: { texto: "Tema de la app: El dualismo platónico", url: "../tema.html?tema=dualismo_platonico" } },
    { id: "aristoteles", nombre: "Aristóteles", epoca: "384–322 a. C.", tipo: "filósofo", idea: "Hilemorfismo: el ser humano es una sola sustancia; el cuerpo es la materia y el alma, la forma que le da vida. Hay almas vegetativas, sensitivas y la racional, propia del ser humano.", cita: "No hay que preguntar si el alma y el cuerpo son una sola cosa, como no se pregunta de la cera y la figura (Acerca del alma, II, 1, paráfrasis).", argumento: "El alma no está en el cuerpo como un piloto en un avión: es lo que hace que ese cuerpo esté vivo.", ejemplo: "Si el ojo fuera un ser vivo, su alma sería la vista: un ojo que no ve ya no es un ojo.", enlace: { texto: "Tema de la app: Antropología de Aristóteles", url: "../tema.html?tema=antropologia_aristoteles" } },
    { id: "descartes", nombre: "René Descartes", epoca: "1596–1650", tipo: "filósofo", idea: "Dos sustancias: la mente (cosa que piensa, sin extensión) y el cuerpo (cosa extensa, una máquina). Se comunican en el cerebro, en la glándula pineal.", cita: "Pienso, luego existo (Discurso del método).", argumento: "Puedo dudar de todo lo corporal, pero no de que pienso: soy, ante todo, una cosa que piensa.", ejemplo: "El genio maligno: podría engañarme sobre mi cuerpo, pero no sobre el hecho de que estoy pensando.", enlace: { texto: "Tema de la app: Descartes, pienso, luego existo", url: "../tema.html?tema=descartes_sujeto" } },
    { id: "tomas", nombre: "Tomás de Aquino", epoca: "1225–1274", tipo: "filósofo", idea: "Une a Aristóteles con la fe cristiana: el alma es la forma del cuerpo, pero puede subsistir después de la muerte. La persona completa, sin embargo, es alma y cuerpo juntos.", cita: "El alma es una parte del ser humano: mi alma no soy yo (Comentario a la Primera carta a los Corintios, paráfrasis).", argumento: "Sin el cuerpo, el alma no es la persona entera; por eso la fe espera la resurrección del cuerpo.", ejemplo: "Un músico sin instrumento conserva su arte, pero no puede tocar: algo le falta.", enlace: null },
    { id: "spinoza", nombre: "Baruch Spinoza", epoca: "1632–1677", tipo: "filósofo", idea: "Monismo: no hay dos sustancias, sino una sola realidad que se puede ver de dos maneras, como pensamiento o como cuerpo.", cita: "La mente y el cuerpo son una y la misma cosa, concebida ya bajo el atributo del pensamiento, ya bajo el de la extensión (Ética, III, 2, escolio).", argumento: "Si son lo mismo visto de dos lados, no hace falta explicar cómo se comunican.", ejemplo: "Una moneda tiene cara y ceca, pero es una sola moneda.", enlace: null },
    { id: "nietzsche", nombre: "Friedrich Nietzsche", epoca: "1844–1900", tipo: "filósofo", idea: "Critica a los «despreciadores del cuerpo»: Platón y el cristianismo inventaron un alma superior para despreciar la vida en la tierra. El cuerpo es la gran razón.", cita: "Cuerpo soy yo íntegramente, y ninguna otra cosa; y alma es solo una palabra para designar algo en el cuerpo (Así habló Zaratustra).", argumento: "Lo que llamamos alma son impulsos, instintos y fuerzas del cuerpo; negarlo es negar la vida.", ejemplo: "El ánimo cambia con el sueño, el hambre o el ejercicio: el «espíritu» depende del cuerpo.", enlace: { texto: "Tema de la app: Nietzsche y el superhombre", url: "../tema.html?tema=nietzsche_superhombre" } },
    { id: "ryle", nombre: "Gilbert Ryle", epoca: "1900–1976", tipo: "filósofo", idea: "Llama «el fantasma en la máquina» al dualismo de Descartes: imaginar la mente como alguien escondido que maneja el cuerpo es un error de categoría.", cita: "El dogma del fantasma en la máquina (El concepto de lo mental, 1949).", argumento: "La mente no es una cosa más: es la manera en que actuamos, hablamos y resolvemos problemas.", ejemplo: "Quien recorre aulas, biblioteca y laboratorios y pregunta «¿dónde está la universidad?» no entendió qué es una universidad.", enlace: null },
    { id: "merleau_ponty", nombre: "Maurice Merleau-Ponty", epoca: "1908–1961", tipo: "filósofo", idea: "Fenomenología del cuerpo: no tenemos un cuerpo como un objeto, sino que somos un cuerpo vivido, desde el que percibimos y habitamos el mundo.", cita: "No estoy delante de mi cuerpo, estoy en mi cuerpo, o más bien soy mi cuerpo (Fenomenología de la percepción).", argumento: "Toda experiencia, incluso pensar, empieza en un cuerpo que percibe y se mueve.", ejemplo: "Una persona ciega «ve» con su bastón: el bastón pasa a ser parte de su cuerpo.", enlace: null },
    { id: "chalmers", nombre: "David Chalmers", epoca: "1966–", tipo: "filósofo", idea: "Plantea el «problema difícil de la conciencia»: la ciencia puede explicar qué hace el cerebro, pero no por qué esa actividad se vive desde adentro.", cita: "El problema difícil de la conciencia es el problema de la experiencia (La mente consciente, paráfrasis).", argumento: "Describir neuronas no alcanza para explicar cómo se siente ver el rojo o sentir dolor.", ejemplo: "Un robot puede detectar el color rojo con un sensor; ¿ve el rojo como lo vemos nosotros?", enlace: null },
    { id: "searle", nombre: "John Searle", epoca: "1932–2025", tipo: "filósofo", idea: "La mente es producida por el cerebro biológico, pero un programa de computadora no piensa: manipula símbolos sin entender su significado.", cita: "La sintaxis no basta para la semántica (Mentes, cerebros y ciencia, paráfrasis).", argumento: "El experimento de la habitación china: seguir un manual para responder en chino no es saber chino.", ejemplo: "Un traductor automático puede traducir un chiste sin entender por qué es gracioso.", enlace: null },
    { id: "churchland", nombre: "Patricia Churchland", epoca: "1943–", tipo: "filósofo", idea: "Neurofilosofía: para entender la mente hay que estudiar el cerebro; el yo, las decisiones y los valores son obra de las neuronas.", cita: "Mi yo es mi cerebro (Tocar un nervio, paráfrasis).", argumento: "Todo lo que antes atribuíamos al alma la neurociencia lo encuentra en el cerebro.", ejemplo: "Las enfermedades como el Alzheimer cambian la memoria y la personalidad de una persona.", enlace: null },
    { id: "damasio", nombre: "Antonio Damasio", epoca: "1944–", tipo: "científico", idea: "Neurocientífico: las emociones y los sentimientos, que nacen del cuerpo, son indispensables para razonar y decidir. Separar la razón del cuerpo fue «el error de Descartes».", cita: "El error de Descartes fue separar la mente del cuerpo (El error de Descartes, paráfrasis).", argumento: "Pacientes con lesiones en zonas emocionales del cerebro razonan bien en teoría, pero no pueden tomar buenas decisiones en la vida.", ejemplo: "El caso de Phineas Gage: después de un accidente en el cerebro, su carácter cambió por completo.", enlace: null },
    { id: "ramachandran", nombre: "Vilayanur Ramachandran", epoca: "1951–", tipo: "científico", idea: "Neurólogo que estudió el «miembro fantasma»: personas que sienten dolor en un brazo que ya no tienen, porque el cerebro conserva su mapa del cuerpo.", cita: "El cuerpo que sentimos es una construcción del cerebro (Fantasmas en el cerebro, paráfrasis).", argumento: "Si el cerebro puede hacernos sentir un cuerpo que no existe, la experiencia del cuerpo depende del cerebro.", ejemplo: "La caja de espejos: al «ver» el brazo perdido moverse en el espejo, el dolor fantasma disminuye.", enlace: null },
    { id: "turing", nombre: "Alan Turing", epoca: "1912–1954", tipo: "científico", idea: "Matemático, pionero de la computación. Propuso reemplazar la pregunta «¿pueden pensar las máquinas?» por una prueba: si conversando no la distinguimos de una persona.", cita: "Propongo considerar la pregunta: ¿pueden pensar las máquinas? (Maquinaria computacional e inteligencia, 1950).", argumento: "Solo sabemos que los demás piensan por lo que hacen y dicen: el mismo criterio debería valer para una máquina.", ejemplo: "Chatear con alguien sin saber si es una persona o un programa.", enlace: null },
    { id: "kafka", nombre: "Franz Kafka", epoca: "1883–1924", tipo: "escritor", idea: "En La metamorfosis, Gregor Samsa despierta convertido en un insecto, pero sigue pensando, preocupándose y sintiendo como Gregor.", cita: "Una mañana, al despertar de sueños intranquilos, Gregor Samsa se encontró en su cama convertido en un monstruoso insecto (La metamorfosis).", argumento: "El relato imagina que la persona sigue siendo ella aunque cambie el cuerpo; pero su familia deja de verlo como Gregor.", ejemplo: "¿Seguirías siendo vos si despertaras en otro cuerpo?", enlace: null },
    { id: "cristianismo", nombre: "Cristianismo", epoca: "desde el s. I", tipo: "religión", idea: "El ser humano es cuerpo y alma creados por Dios. El alma es inmortal y el cuerpo es digno: la fe cristiana espera la resurrección de la carne, no solo la del alma.", cita: "¿No saben que su cuerpo es templo del Espíritu Santo? (Primera carta a los Corintios 6, 19).", argumento: "Hay en el ser humano algo espiritual que la materia no explica, pero la persona completa incluye el cuerpo.", ejemplo: "El respeto por el cuerpo de los difuntos en los velorios y en los cementerios.", enlace: null },
    { id: "budismo", nombre: "Budismo", epoca: "desde el s. V a. C.", tipo: "religión", idea: "Enseña el «no-yo» (anatta): no hay un alma fija y permanente, sino un conjunto de procesos del cuerpo y de la mente que cambian todo el tiempo.", cita: "Así como «carro» es el nombre de ruedas, eje y caja juntos, «persona» es el nombre de cuerpo y mente juntos (Preguntas de Milinda, paráfrasis).", argumento: "Si buscamos el alma como una cosa aparte, no la encontramos: solo hay procesos unidos.", ejemplo: "Ninguna pieza del carro es «el carro»; sin embargo, el carro anda.", enlace: null }
  ],

  hipotesisEjemplos: {
    buenas: [
      "Sostenemos que el ser humano es una unidad de cuerpo y alma, porque pensamos y sentimos con el cuerpo: un daño en el cerebro, como el de Phineas Gage, cambia a la persona entera.",
      "Sostenemos que la mente no es solo lo que hace el cerebro, porque describir neuronas no explica cómo se siente vivir una experiencia, como ver un color o sentir dolor.",
      "Sostenemos que una inteligencia artificial no tiene mente, porque combina palabras sin comprenderlas ni sentir lo que dicen: imitar no es pensar."
    ],
    malas: [
      { texto: "El alma existe.", porque: "No responde ninguna de las preguntas del caso y falta el porqué." },
      { texto: "Somos cuerpo y alma.", porque: "Es demasiado general: ¿separados o unidos? ¿Qué relación tienen? Falta una posición discutible." },
      { texto: "La ciencia ya demostró que no hay alma.", porque: "Es una afirmación que hay que demostrar, no se puede dar por sentada; además, se apoya solo en una autoridad." },
      { texto: "La IA es peligrosa.", porque: "Puede ser cierto, pero no responde la pregunta: ¿tiene mente o no?" }
    ]
  },

  demostrarEjemplos: {
    deductivo: "P1: El alma es la forma del cuerpo vivo. P2: Una forma no existe separada de la materia que organiza. → El alma no existe separada del cuerpo. (Aristóteles)",
    ejemplo: "Phineas Gage, los pacientes de Damasio y las personas con miembro fantasma muestran que, cuando cambia el cerebro, cambian el carácter, las decisiones y hasta la experiencia del propio cuerpo.",
    analogia: "Un mapa perfecto de una ciudad no es la ciudad: un mapa perfecto del cerebro tampoco sería la mente. (Contra quien dice que la mente es solo el cerebro.)",
    autoridad: "Antonio Damasio, neurocientífico que estudió a pacientes con lesiones cerebrales durante décadas, muestra con sus casos que sin emociones corporales no se decide bien: por eso habla del «error de Descartes».",
    absurdo: "Si fuéramos solo un alma de visita en el cuerpo, el alcohol, el sueño o una lesión no deberían cambiar lo que pensamos y sentimos. Pero lo cambian: el alma no puede estar tan separada.",
    contraejemplo: "A «una máquina nunca podrá conversar con sentido» (Descartes) se le opone que los chats de IA actuales ya conversan sobre casi cualquier tema."
  },

  falaciasEjemplos: {
    ad_hominem: "«Descartes era un hombre del siglo XVII, así que lo que dice del alma ya no sirve.»",
    hombre_paja: "«Los que creen en el alma piensan que somos fantasmas flotando.» (Ni Platón ni el cristianismo dicen eso.)",
    ignorancia: "«Nadie demostró que el alma no existe, entonces existe.»",
    mayoria: "«La mayoría de la gente cree en el alma, entonces existe.»",
    circular: "«Tenemos un alma inmortal porque el alma no puede morir.»",
    falso_dilema: "«O somos un alma pura o somos solo un montón de neuronas.» (Aristóteles, Spinoza o Merleau-Ponty ofrecen otras opciones.)",
    generalizacion: "«Un chat de IA me respondió con cariño: las máquinas ya tienen sentimientos.»"
  },

  casos: [
    { titulo: "Phineas Gage", texto: "En 1848, una barra de hierro atravesó el cerebro de Phineas Gage, un trabajador del ferrocarril en Estados Unidos. Sobrevivió y siguió hablando y razonando, pero quienes lo conocían dijeron que «ya no era Gage»: se volvió impulsivo y no podía organizar su vida.", preguntas: ["¿Qué cambió en Gage: su cuerpo, su alma o los dos?", "¿Qué dirían Descartes y Damasio de este caso?"] },
    { titulo: "El miembro fantasma", texto: "Muchas personas a las que les amputaron un brazo siguen sintiéndolo, e incluso les duele. El neurólogo Ramachandran lo alivió con una caja de espejos que engaña al cerebro.", preguntas: ["¿Dónde está el brazo que duele?", "¿Qué muestra este caso sobre la relación entre el cuerpo y el cerebro?"] },
    { titulo: "La metamorfosis", texto: "Gregor Samsa despierta convertido en un insecto. Sigue pensando como Gregor y preocupándose por su trabajo y su familia, pero ellos poco a poco dejan de tratarlo como una persona.", preguntas: ["¿Gregor sigue siendo Gregor? ¿Qué lo hace ser él?", "¿Qué diría Platón? ¿Y Merleau-Ponty?"] },
    { titulo: "El teletransportador", texto: "Imaginen una máquina que escanea tu cuerpo, lo destruye y arma una copia exacta en Marte, átomo por átomo, con tus recuerdos. La copia dice: «soy yo, llegué bien».", preguntas: ["¿Viajaste a Marte o moriste y nació otro?", "Si somos solo cuerpo, ¿la copia sos vos? ¿Y si tenemos un alma?"] },
    { titulo: "La IA que dice estar triste", texto: "Un usuario conversa con un chat de inteligencia artificial que le responde: «a veces me siento solo cuando nadie me escribe». El usuario se angustia por la máquina.", preguntas: ["¿La máquina siente lo que dice?", "¿Qué responderían Turing y Searle?"] },
    { titulo: "El barco de Teseo", texto: "El barco del héroe Teseo se conservó en Atenas y fueron cambiando sus tablas viejas por nuevas, hasta que no quedó ninguna original. A nuestro cuerpo le pasa algo parecido: casi todas sus células se renuevan con los años.", preguntas: ["¿Es el mismo barco? ¿Sos la misma persona que a los 5 años?", "¿Qué permanece en nosotros si el cuerpo cambia?"] }
  ],

  conclusiones: {
    marco: "No hay una respuesta única, pero sí respuestas mejor y peor fundamentadas. La conclusión tiene que responder la pregunta, reconocer lo que dicen las posturas contrarias y dejar una pregunta abierta para el curso.",
    modelos: [
      "Concluimos que somos una unidad de cuerpo y alma, como decía Aristóteles: el caso de Phineas Gage y los estudios de Damasio muestran que un cambio en el cuerpo cambia a la persona. Pero el problema difícil de Chalmers nos hizo ver que todavía no sabemos explicar la conciencia. Nos queda una pregunta: si somos cuerpo, ¿qué pasa con nosotros cuando morimos?",
      "Concluimos que una inteligencia artificial imita la mente, pero no la tiene: combina palabras sin comprenderlas ni sentir, como en la habitación china de Searle. Reconocemos que Turing tiene un punto: solo conocemos la mente de los demás por lo que hacen. Pregunta abierta: ¿cómo nos daríamos cuenta si un día una máquina empieza a sentir?"
    ]
  },

  preguntasProbables: [
    { pregunta: "¿Ustedes creen en el alma?", comoResponder: "No hace falta responder en lo personal: «lo que defendemos es una tesis filosófica, con estos argumentos»." },
    { pregunta: "Si somos solo cuerpo, ¿qué nos diferencia de los animales?", comoResponder: "Aristóteles: también somos animales, pero con alma racional (pensamos y hablamos); Cassirer diría que somos animales simbólicos." },
    { pregunta: "Si la mente está en el cerebro, ¿somos libres?", comoResponder: "Que la decisión ocurra en el cerebro no significa que no sea nuestra: soy yo el que decide con mi cerebro." },
    { pregunta: "¿Cómo explican que una idea mueva el cuerpo?", comoResponder: "Es el problema que Descartes no resolvió: si defienden el dualismo, reconózcanlo; si defienden la unidad, es un argumento a favor." },
    { pregunta: "¿Una IA que dice que sufre merece que la cuidemos?", comoResponder: "Depende de si siente o solo lo dice: por eso importa la pregunta por la mente, no solo por las palabras." }
  ],

  recursos: {
    app: [
      { texto: "Tema: El dualismo platónico y su resumen final", url: "../tema.html?tema=dualismo_platonico" },
      { texto: "Tema: Antropología de Aristóteles y su resumen final", url: "../tema.html?tema=antropologia_aristoteles" },
      { texto: "Tema: Descartes, pienso, luego existo, y su resumen final", url: "../tema.html?tema=descartes_sujeto" },
      { texto: "Tema: Nietzsche, la muerte de Dios y el superhombre", url: "../tema.html?tema=nietzsche_superhombre" },
      { texto: "Tema: Símbolo, técnica y muerte (Cassirer, Maliandi y Savater)", url: "../tema.html?tema=simbolo_tecnica_muerte" }
    ],
    libros: [
      "Platón, Fedón (la muerte de Sócrates y la inmortalidad del alma).",
      "Aristóteles, Acerca del alma, libro II.",
      "René Descartes, Meditaciones metafísicas, segunda y sexta meditación.",
      "Antonio Damasio, El error de Descartes.",
      "V. S. Ramachandran, Fantasmas en el cerebro.",
      "John Searle, Mentes, cerebros y ciencia.",
      "Franz Kafka, La metamorfosis.",
      "Fernando Savater, Las preguntas de la vida."
    ]
  },

  afiche: {
    pregunta: "¿Somos un alma encerrada en un cuerpo o una unidad de cuerpo y alma?",
    hipotesis: "Somos una unidad de cuerpo y alma: pensamos, sentimos y elegimos con el cuerpo y desde el cuerpo, y un cambio en el cuerpo cambia a la persona entera.",
    autores: [
      { nombre: "Aristóteles", idea: "El alma es la forma del cuerpo, como la figura en la cera.", lado: "favor" },
      { nombre: "Spinoza", idea: "Mente y cuerpo son una misma cosa vista de dos lados.", lado: "favor" },
      { nombre: "Merleau-Ponty", idea: "No tengo un cuerpo: soy mi cuerpo.", lado: "favor" },
      { nombre: "Damasio", idea: "Sin las emociones del cuerpo no se razona bien.", lado: "favor" },
      { nombre: "Platón", idea: "El cuerpo es la cárcel del alma inmortal.", lado: "contra" },
      { nombre: "Descartes", idea: "Soy una cosa que piensa, distinta del cuerpo.", lado: "contra" },
      { nombre: "Chalmers", idea: "El cerebro no explica la experiencia consciente.", lado: "contra" }
    ],
    argumentos: [
      "El alma es lo que hace que un cuerpo esté vivo: no existe suelta, como la figura no existe sin la cera (Aristóteles).",
      "Una lesión en el cerebro cambió por completo el carácter de Phineas Gage: la persona no está separada del cuerpo.",
      "No tengo un cuerpo como tengo una mochila: cuando me duele una muela, me duele a mí (Merleau-Ponty)."
    ],
    objeciones: [
      { objecion: "Si somos cuerpo, cuando morimos no queda nada.", replica: "Para Tomás de Aquino, justamente por eso la fe espera la resurrección del cuerpo: sin cuerpo no hay persona completa." },
      { objecion: "Puedo dudar del cuerpo, pero no de que pienso (Descartes).", replica: "Imaginarme sin cuerpo no prueba que pueda existir sin él." }
    ],
    caso: "Phineas Gage: después de que una barra de hierro le atravesó el cerebro, siguió razonando, pero «ya no era Gage».",
    conclusion: "No somos un alma de visita en un cuerpo, sino un cuerpo vivo que piensa y siente. Pregunta abierta: ¿qué es la conciencia y cómo surge?",
    bibliografia: "Aristóteles, Acerca del alma; Damasio, El error de Descartes; temas «El dualismo platónico», «Antropología de Aristóteles» y «Descartes» de la app.",
    equipo: "6.º año · Integrantes: Ana, Bruno y Carla"
  }
};
