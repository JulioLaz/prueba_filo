/*
 * projects/guias/trabajo_tecnica.js
 * Detective filosófico (proyecto de la Unidad II, Antropología Filosófica) — Caso 3:
 * trabajo y técnica. Pensadores de la unidad (Marx, Maliandi) y de otras épocas, la
 * ciencia, la literatura, el cine y las tradiciones religiosas, con preguntas de debate,
 * posturas, argumentos, objeciones, casos y un afiche de muestra.
 * Lo muestra projects/guia.html?proyecto=t2&tema=trabajo_tecnica.
 * Versión: v1.1.0 (2026-12-20) — videos para orientarse (de qué trata, lo que sostiene, la postura
 *   a la que se acerca, preguntas para ponerlo en duda, quién lo apoya y quién lo discute).
 * v1.0.0 (2026-12-16)
 */
window.GUIA_TEMA = {
  id: "trabajo_tecnica",
  titulo: "Caso 3 · Trabajo y técnica",
  icono: "🕵️",
  granPregunta: "¿El trabajo y la técnica nos hacen más humanos o nos alienan?",
  intro: [
    "Detectives: los seres humanos transformamos el mundo con las manos y con herramientas, desde el hacha de piedra hasta la inteligencia artificial. Para Marx, el trabajo es lo que nos hace humanos; pero en el capitalismo se vuelve trabajo enajenado, que nos quita lo que producimos y nos separa de los otros.",
    "Ricardo Maliandi nos llamó «animales técnicos»: la técnica es nuestra prótesis, nos permite vivir en cualquier lugar, pero tiene doble filo y exige responsabilidad hacia el futuro. Hoy el celular, las plataformas y los algoritmos reabren el caso: ¿nos dan libertad o nos atan?",
    "El desafío del grupo es <strong>tomar posición y defenderla con argumentos</strong>, con las pistas de la Unidad II y de pensadores de otras épocas."
  ],
  enfoque: "Se evalúa la argumentación, no las ideas políticas ni los trabajos de las familias de nadie.",
  etiquetas: { casos: "Pistas de la vida real" },
  // v1.1.0: videos para orientarse (menos de 15 min); la guía arma la sección «Videos para orientarse»
  videos: [
    {
      id: "SvmGglHoaeM",
      titulo: "Karl Marx: teoría del valor trabajo, alienación",
      canal: "Resúmenes Entelekia",
      dura: "8:42",
      trata: "Explica cómo el trabajo agrega valor a las cosas, de dónde sale la plusvalía (lo que el trabajador produce y no cobra) y la alienación: el trabajador pierde el control del producto y del proceso. También presenta la crítica de Marx a la ideología.",
      tesis: "En el capitalismo el trabajo, que debería realizar al ser humano, lo aliena: el trabajador produce un valor que no recibe y pierde el control de lo que hace.",
      pregunta: "trabajo",
      postura: "aliena",
      dudar: ["¿Todo trabajo asalariado aliena? Pensá en alguien que eligió su oficio y lo disfruta: ¿el video lo tiene en cuenta?", "Marx pensaba en las fábricas del siglo XIX: ¿qué cambia con el trabajo de hoy (aplicaciones, trabajo desde casa, emprendimientos)?"],
      apoyan: ["marx", "weil", "chaplin"],
      discuten: ["sennett", "hegel", "cristianismo"]
    },
    {
      id: "rSDXE1LTEzk",
      titulo: "Marx: alienación, dictadura del proletariado, agentes de IA",
      canal: "Flavio Lepanto",
      dura: "9:20",
      trata: "Recorre las formas de la alienación (frente a la propia actividad, al producto y a la esencia humana), revisa lo que pasó con las ideas de Marx en el siglo XX y lleva la pregunta a hoy: qué pasa cuando le dejamos a la inteligencia artificial el trabajo creativo.",
      tesis: "La alienación sigue vigente y toma formas nuevas: dejarle a la IA lo que hacemos y creamos puede alejarnos de nuestra propia actividad.",
      pregunta: "tecnica",
      postura: "domina",
      dudar: ["Usar una herramienta ¿siempre aliena? La calculadora o el lavarropas también hacen cosas por nosotros: ¿dónde está el límite?", "Separá la crítica de Marx al trabajo de lo que hicieron en el siglo XX los gobiernos que lo invocaron: ¿se puede aceptar una y criticar lo otro?"],
      apoyan: ["marx", "heidegger", "han"],
      discuten: ["bacon", "ortega", "levy"]
    },
    {
      id: "mDTzQMaQTZ0",
      titulo: "Marx y el trabajo: producción, alienación, límites",
      canal: "Un artículo por día",
      dura: "6:19",
      trata: "A partir de un análisis de Richard Sobel ordena lo que Marx dice del trabajo en tres caras: la producción (explotación), lo que el trabajo hace con nosotros (alienación) y cómo nos integra a la sociedad. Cierra con un límite: Marx no explica bien los derechos que los trabajadores conquistaron dentro del trabajo asalariado.",
      tesis: "Marx acierta al ver que el trabajo puede explotar y alienar, pero no alcanza para entender que el trabajo asalariado también integra y que se conquistaron derechos sin salir de él.",
      pregunta: "trabajo",
      dudar: ["El video critica a Marx: ¿la crítica es justa o le pide algo que Marx no se propuso?", "Si el trabajo también nos integra (compañeros, reconocimiento, derechos), ¿alcanza para decir que nos realiza? Pensalo con un caso concreto."],
      apoyan: ["hegel", "sennett", "cristianismo"],
      discuten: ["marx", "weil", "han"]
    }
  ],

  preguntas: [
    {
      id: "trabajo",
      texto: "¿El trabajo nos realiza o nos aliena?",
      porQue: "Para muchos, el trabajo es un orgullo y una forma de ser alguien; para otros, es solo un medio para cobrar a fin de mes. ¿Qué es el trabajo para el ser humano?",
      posturas: [
        {
          id: "realiza",
          nombre: "El trabajo nos realiza: en él nos hacemos humanos",
          tesis: "Sostenemos que el trabajo realiza al ser humano, porque al transformar la naturaleza con un proyecto propio desarrollamos nuestras capacidades y dejamos en el mundo algo de lo que somos.",
          autores: ["marx", "hegel", "sennett", "cristianismo", "maliandi"],
          argumentos: [
            { tipo: "Marx: la objetivación", texto: "P1: A diferencia de la abeja, el ser humano proyecta en su mente lo que va a hacer antes de hacerlo. P2: Al trabajar, pone en el objeto sus capacidades. → En el trabajo libre el ser humano se reconoce en lo que hace: se realiza." },
            { tipo: "Hegel: el amo y el esclavo", texto: "El esclavo, al trabajar, transforma las cosas y se forma a sí mismo, mientras el amo solo consume: por el trabajo el esclavo llega a ser más consciente que el amo." },
            { tipo: "Por experiencia (Sennett)", texto: "Un carpintero, una cocinera o un programador que hacen bien su trabajo sienten orgullo: hacer bien algo es una forma de pensar y de ser alguien." }
          ],
          objeciones: [
            { objecion: "Eso vale para el artesano, pero no para quien repite la misma tarea ocho horas en una fábrica o un call center.", replica: "Justamente: Marx distingue el trabajo como esencia humana del trabajo enajenado. El problema no es el trabajo, sino cómo está organizado." },
            { objecion: "Mucha gente trabaja solo por necesidad: si le pagaran sin trabajar, dejaría.", replica: "Las personas que se jubilan o pierden el trabajo suelen sentir un vacío: el trabajo da algo más que plata (rutina, vínculos, sentido)." }
          ],
          cierre: "Conclusión posible: el trabajo es una forma de hacernos humanos, siempre que sea un trabajo en el que podamos reconocernos."
        },
        {
          id: "aliena",
          nombre: "Tal como está organizado, el trabajo nos aliena",
          tesis: "Sostenemos que el trabajo, tal como está organizado hoy, aliena al ser humano, porque el trabajador no decide qué hace ni cómo, no es dueño de lo que produce y termina sintiéndose una pieza reemplazable.",
          autores: ["marx", "weil", "chaplin", "han", "taylor"],
          argumentos: [
            { tipo: "Las cuatro alienaciones (Marx)", texto: "El trabajador enajenado pierde el producto (es del patrón), la actividad (la hace obligado), su ser genérico (no desarrolla sus capacidades) y a los otros (compite con ellos). Solo se siente libre fuera del trabajo." },
            { tipo: "Por experiencia (Simone Weil)", texto: "Weil dejó de ser profesora para trabajar en una fábrica y comprobó que el ritmo de la máquina y las órdenes no dejan pensar: el cansancio vacía a la persona." },
            { tipo: "Han: la autoexplotación", texto: "Hoy no hace falta un capataz: el «emprendedor de sí mismo» se exige rendir todo el tiempo y se explota solo, creyendo que es libre." }
          ],
          objeciones: [
            { objecion: "Las condiciones laborales mejoraron mucho desde el siglo XIX: hay leyes, vacaciones y jubilación.", replica: "Mejoraron porque hubo luchas, y siguen existiendo trabajos sin derechos: los repartidores de aplicaciones, el trabajo informal." },
            { objecion: "Nadie obliga a nadie a trabajar en algo que no le gusta.", replica: "Quien necesita comer no elige libremente: aceptar cualquier trabajo por necesidad es justo lo que Marx llama trabajo forzado." }
          ],
          cierre: "Conclusión posible: el trabajo podría realizarnos, pero mientras no decidamos sobre él, nos aliena."
        }
      ]
    },
    {
      id: "tecnica",
      texto: "¿La técnica nos libera o nos domina?",
      porQue: "La técnica nos dio medicinas, luz eléctrica e internet; también la bomba atómica y el cambio climático. ¿La técnica es una herramienta a nuestro servicio o algo que se nos fue de las manos?",
      posturas: [
        {
          id: "libera",
          nombre: "La técnica nos libera (si la usamos con responsabilidad)",
          tesis: "Sostenemos que la técnica libera al ser humano, porque es su manera de sobrevivir y de ampliar sus capacidades: sin técnica no habría humanidad, y sus peligros se corrigen con más conocimiento y responsabilidad, no con menos técnica.",
          autores: ["maliandi", "ortega", "bacon", "levy"],
          argumentos: [
            { tipo: "Maliandi: el animal técnico", texto: "P1: El ser humano nace sin garras, sin pelaje y sin instintos que alcancen para sobrevivir. P2: La técnica suple lo que la naturaleza no le dio. → La técnica es parte de lo que somos: nuestra prótesis." },
            { tipo: "Ortega y Gasset", texto: "La técnica es la reforma que el ser humano impone a la naturaleza para satisfacer sus necesidades: con ella no solo sobrevive, sino que crea un mundo a su medida." },
            { tipo: "Por ejemplos", texto: "Las vacunas, los anteojos, el agua potable y los audífonos permiten vivir más y mejor a millones de personas." }
          ],
          objeciones: [
            { objecion: "Heidegger: la técnica moderna trata todo, incluso a las personas, como recursos para explotar.", replica: "Maliandi y Jonas no niegan el peligro: proponen una ética de la responsabilidad para la técnica, no abandonarla." },
            { objecion: "La bomba atómica y el cambio climático también son técnica.", replica: "Por eso la técnica tiene doble filo: el mismo conocimiento sirve para la energía nuclear o para la bomba. La diferencia la hace la decisión humana." }
          ],
          cierre: "Conclusión posible: la técnica nos hace humanos y nos libera, siempre que asumamos la responsabilidad de sus efectos."
        },
        {
          id: "domina",
          nombre: "La técnica nos domina",
          tesis: "Sostenemos que la técnica moderna domina al ser humano, porque crece con una lógica propia (producir más, más rápido) que nadie controla del todo, y termina tratando a la naturaleza y a las personas como recursos.",
          autores: ["heidegger", "jonas", "han", "shelley", "zuboff"],
          argumentos: [
            { tipo: "Heidegger", texto: "La técnica moderna no solo usa la naturaleza: la «provoca» y la trata como depósito de energía. Un río deja de ser un río y pasa a ser «recurso hidroeléctrico». Y con el tiempo, las personas pasan a ser «recursos humanos»." },
            { tipo: "Jonas: el poder sin precedentes", texto: "Por primera vez, la técnica puede destruir la vida en la Tierra. Nuestro poder creció más rápido que nuestra capacidad de prever sus consecuencias." },
            { tipo: "Por analogía (Frankenstein)", texto: "Como el doctor Frankenstein, creamos algo que después no sabemos controlar: la criatura se vuelve contra su creador." }
          ],
          objeciones: [
            { objecion: "Sin técnica no podríamos vivir: ¿proponen volver a la época de las cavernas?", replica: "No: proponemos ver que la técnica no es neutral y que hay que decidir sobre ella, en vez de dejarnos llevar." },
            { objecion: "La técnica es solo una herramienta: depende de cómo la usemos.", replica: "Un martillo es una herramienta; un sistema de plataformas que decide qué vemos durante horas ya no es tan simple de «usar»." }
          ],
          cierre: "Conclusión posible: la técnica no es una herramienta neutral; si no la pensamos, nos piensa ella a nosotros."
        }
      ]
    },
    {
      id: "pantallas",
      texto: "¿El celular y las plataformas nos hacen más libres o más dependientes?",
      porQue: "Con el celular podemos aprender cualquier cosa, comunicarnos y trabajar. También pasamos horas mirando videos que eligió un algoritmo. ¿Quién usa a quién?",
      posturas: [
        {
          id: "dependientes",
          nombre: "Más dependientes: las plataformas nos usan",
          tesis: "Sostenemos que el celular y las plataformas nos hacen más dependientes, porque están diseñados para capturar nuestra atención y nuestros datos, y eso nos quita tiempo, concentración y libertad sin que lo notemos.",
          autores: ["han", "zuboff", "haidt", "marx", "heidegger"],
          argumentos: [
            { tipo: "Zuboff: el capitalismo de la vigilancia", texto: "Las empresas registran lo que hacemos para predecir y orientar nuestra conducta, y venden esas predicciones. El producto no es la aplicación: somos nosotros." },
            { tipo: "Por ejemplos (Haidt)", texto: "El psicólogo Jonathan Haidt señala que desde que los adolescentes tienen celular con redes, alrededor de 2012, aumentaron mucho la ansiedad y la depresión juveniles." },
            { tipo: "Marx actualizado", texto: "Cada vez que scrolleamos, generamos datos que producen ganancias para otros: es un trabajo que no se paga y del que no somos dueños." }
          ],
          objeciones: [
            { objecion: "Otros investigadores dicen que los datos de Haidt muestran una relación, no que el celular sea la causa.", replica: "Es cierto que se discute; pero aunque no sea la única causa, el diseño que busca retenernos existe y está documentado." },
            { objecion: "Nadie te obliga a usar el celular: lo podés apagar.", replica: "Hoy la escuela, el trabajo y los amigos pasan por el celular: apagarlo tiene un costo, y las aplicaciones están hechas para que sea difícil." }
          ],
          cierre: "Conclusión posible: no es que usemos mal el celular: está diseñado para que lo usemos así."
        },
        {
          id: "libres",
          nombre: "Más libres, si aprendemos a usarlos",
          tesis: "Sostenemos que el celular y las plataformas nos hacen más libres, porque ponen el conocimiento y la comunicación al alcance de casi todos; el problema no es la técnica, sino aprender a usarla con criterio.",
          autores: ["levy", "maliandi", "ortega", "bacon"],
          argumentos: [
            { tipo: "Lévy: la inteligencia colectiva", texto: "Internet permite que millones de personas compartan lo que saben: Wikipedia, los tutoriales o los foros son una inteligencia repartida que nadie tiene sola." },
            { tipo: "Por ejemplos", texto: "Un chico de un pueblo de Tucumán puede hacer un curso gratuito de programación, hablar con su familia que emigró o vender lo que produce." },
            { tipo: "Bacon", texto: "Saber es poder: quien tiene acceso al conocimiento tiene más posibilidades de decidir sobre su vida." }
          ],
          objeciones: [
            { objecion: "El acceso no alcanza: las plataformas eligen qué vemos y nos encierran en burbujas.", replica: "Por eso hace falta educación digital: aprender a buscar, comparar fuentes y poner límites." },
            { objecion: "Han: la hiperconexión nos agota y nos deja sin tiempo para pensar.", replica: "El cansancio viene de la exigencia de rendir, no del aparato: se puede usar el celular para aprender y también para descansar." }
          ],
          cierre: "Conclusión posible: la técnica abre posibilidades; ser libres con ella depende de aprender a usarla y de poner reglas a las empresas."
        }
      ]
    }
  ],

  autores: [
    { id: "marx", nombre: "Karl Marx", epoca: "1818–1883", tipo: "filósofo", idea: "El trabajo es lo que nos hace humanos: transformamos la naturaleza con un proyecto. Pero en el capitalismo el trabajo se enajena: el trabajador pierde el producto, la actividad, su ser genérico y a los otros.", cita: "El trabajador solo se siente en sí fuera del trabajo, y en el trabajo fuera de sí (Manuscritos económico-filosóficos, 1844).", argumento: "El problema no es trabajar, sino trabajar para otro, sin decidir y sin reconocerse en lo que se hace.", ejemplo: "Quien arma celulares que nunca podrá comprar.", enlace: { texto: "Tema de la app: Marx, el trabajo y la alienación", url: "../tema.html?tema=marx_alienacion" } },
    { id: "maliandi", nombre: "Ricardo Maliandi", epoca: "1930–2011", tipo: "filósofo", idea: "Filósofo argentino. El ser humano es un animal técnico: la técnica es su prótesis, lo que le permite sobrevivir. Pero tiene doble filo y exige una ética de la responsabilidad hacia el futuro.", cita: "La técnica es inseparable de la condición humana (Ética: conceptos y problemas, paráfrasis).", argumento: "No podemos renunciar a la técnica, pero sí decidir cómo usarla.", ejemplo: "Un cuchillo sirve para cocinar o para herir: la técnica sola no decide.", enlace: { texto: "Tema de la app: Símbolo, técnica y muerte", url: "../tema.html?tema=simbolo_tecnica_muerte" } },
    { id: "hegel", nombre: "G. W. F. Hegel", epoca: "1770–1831", tipo: "filósofo", idea: "En la dialéctica del amo y el esclavo, el esclavo, al trabajar las cosas, se forma a sí mismo y llega a una conciencia más alta que el amo, que solo consume.", cita: "El trabajo forma (Fenomenología del espíritu, 1807, paráfrasis).", argumento: "Trabajando no solo cambiamos el mundo: nos cambiamos a nosotros mismos.", ejemplo: "Quien aprende un oficio ya no ve el mundo igual: ve cómo están hechas las cosas.", enlace: null },
    { id: "sennett", nombre: "Richard Sennett", epoca: "1943–", tipo: "científico", idea: "Sociólogo. Estudió el trabajo artesanal: hacer bien algo por el gusto de hacerlo bien une la mano y la cabeza.", cita: "Hacer es pensar (El artesano, 2008, paráfrasis).", argumento: "El trabajo bien hecho desarrolla capacidades y orgullo; el trabajo fragmentado las destruye.", ejemplo: "Un luthier que tarda meses en hacer una guitarra.", enlace: null },
    { id: "weil", nombre: "Simone Weil", epoca: "1909–1943", tipo: "filósofo", idea: "Profesora de filosofía que trabajó como obrera en fábricas de París (1934–1935) para conocer la condición obrera desde adentro.", cita: "El agotamiento termina por hacerme olvidar la verdadera razón de mi estancia en la fábrica (La condición obrera, paráfrasis).", argumento: "El trabajo en cadena, con ritmo impuesto, no deja lugar al pensamiento.", ejemplo: "Repetir el mismo movimiento cientos de veces por día.", enlace: null },
    { id: "chaplin", nombre: "Charles Chaplin: Tiempos modernos", epoca: "1936", tipo: "artista", idea: "En la película, un obrero ajusta tuercas en una cadena de montaje a un ritmo tan rápido que termina «tragado» por los engranajes de la máquina.", cita: "Tiempos modernos: una historia de la industria, de la iniciativa privada y de la humanidad en busca de la felicidad (cartel inicial).", argumento: "La imagen del obrero convertido en pieza de la máquina.", ejemplo: "La escena de la máquina que da de comer a los obreros para que no paren.", enlace: null },
    { id: "taylor", nombre: "Frederick Taylor", epoca: "1856–1915", tipo: "científico", idea: "Ingeniero que creó la «organización científica del trabajo»: dividir cada tarea en movimientos simples y cronometrados para producir más.", cita: "En el pasado, el hombre fue lo primero; en el futuro, el sistema debe ser lo primero (Principios de la administración científica, 1911).", argumento: "Su método aumentó mucho la producción, pero separó a quien piensa el trabajo de quien lo hace.", ejemplo: "Un repartidor al que una aplicación le marca el recorrido y le mide los minutos.", enlace: null },
    { id: "han", nombre: "Byung-Chul Han", epoca: "1959–", tipo: "filósofo", idea: "Vivimos en la sociedad del rendimiento: ya no nos explota un jefe, sino que nos exigimos rendir todo el tiempo. Eso trae cansancio, ansiedad y depresión.", cita: "El sujeto del rendimiento se explota a sí mismo (La sociedad del cansancio, paráfrasis).", argumento: "Cuanto más «libres» nos sentimos para rendir, más nos agotamos.", ejemplo: "Sentir culpa por descansar o por no estar «produciendo» contenido.", enlace: null },
    { id: "ortega", nombre: "José Ortega y Gasset", epoca: "1883–1955", tipo: "filósofo", idea: "La técnica es la reforma que el ser humano le impone a la naturaleza para satisfacer sus necesidades. El ser humano empieza cuando empieza la técnica.", cita: "Sin la técnica el hombre no existiría ni habría existido nunca (Meditación de la técnica, 1939).", argumento: "La técnica no es un agregado: es la forma humana de estar en el mundo.", ejemplo: "Hacer fuego, construir una casa, sembrar.", enlace: null },
    { id: "bacon", nombre: "Francis Bacon", epoca: "1561–1626", tipo: "filósofo", idea: "Impulsor de la ciencia moderna: conocer la naturaleza permite dominarla y mejorar la vida humana.", cita: "El saber y el poder humano coinciden (Novum Organum, 1620).", argumento: "El conocimiento técnico es la herramienta para aliviar el sufrimiento humano.", ejemplo: "La medicina moderna, que duplicó la esperanza de vida.", enlace: null },
    { id: "levy", nombre: "Pierre Lévy", epoca: "1956–", tipo: "filósofo", idea: "Estudió la cultura digital: internet permite una inteligencia colectiva, repartida en todas partes, en la que cada uno aporta lo que sabe.", cita: "Nadie lo sabe todo, todos saben algo (Inteligencia colectiva, 1994, paráfrasis).", argumento: "La red multiplica el conocimiento disponible y la participación.", ejemplo: "Wikipedia, escrita y corregida por millones de personas.", enlace: null },
    { id: "heidegger", nombre: "Martin Heidegger", epoca: "1889–1976", tipo: "filósofo", idea: "La técnica moderna no es solo un medio: es una manera de ver el mundo que lo convierte todo en recurso disponible para ser explotado.", cita: "La esencia de la técnica no es nada técnico (La pregunta por la técnica, 1954).", argumento: "El peligro no es una máquina en particular, sino que nos acostumbremos a ver todo (y a todos) como recurso.", ejemplo: "Hablar de «recursos humanos» para referirse a personas.", enlace: null },
    { id: "jonas", nombre: "Hans Jonas", epoca: "1903–1993", tipo: "filósofo", idea: "La técnica moderna nos dio un poder capaz de destruir la vida en la Tierra; por eso necesitamos una ética de la responsabilidad hacia las generaciones futuras.", cita: "Obra de tal modo que los efectos de tu acción sean compatibles con la permanencia de una vida humana auténtica en la Tierra (El principio de responsabilidad, 1979).", argumento: "Antes de usar una técnica poderosa, hay que pensar en sus peores consecuencias posibles.", ejemplo: "El cambio climático: decisiones de hoy que afectan a quienes todavía no nacieron.", enlace: null },
    { id: "shelley", nombre: "Mary Shelley: Frankenstein", epoca: "1818", tipo: "escritor", idea: "Un científico da vida a una criatura y después la abandona horrorizado. La criatura, rechazada por todos, se vuelve contra él.", cita: "Yo era bondadoso y bueno; la desdicha me convirtió en un demonio (Frankenstein, palabras de la criatura).", argumento: "Crear sin hacerse responsable de lo creado trae consecuencias terribles.", ejemplo: "Una tecnología que se lanza sin pensar en sus efectos.", enlace: null },
    { id: "zuboff", nombre: "Shoshana Zuboff", epoca: "1951–", tipo: "científico", idea: "Investigadora de Harvard. Llama «capitalismo de la vigilancia» al negocio de recolectar datos de nuestra conducta para predecirla y modificarla.", cita: "Ya no somos los clientes, somos la materia prima (La era del capitalismo de la vigilancia, 2019, paráfrasis).", argumento: "Las aplicaciones gratis se pagan con nuestra atención y nuestros datos.", ejemplo: "Hablar de algo y que después aparezca publicidad de eso.", enlace: null },
    { id: "haidt", nombre: "Jonathan Haidt", epoca: "1963–", tipo: "científico", idea: "Psicólogo social. Sostiene que la infancia basada en el celular y las redes, desde alrededor de 2012, contribuyó al aumento de la ansiedad y la depresión en adolescentes.", cita: "Pasamos de una infancia basada en el juego a una infancia basada en el teléfono (La generación ansiosa, 2024, paráfrasis).", argumento: "Las redes reemplazaron el juego, el sueño y el encuentro cara a cara.", ejemplo: "Escuelas que guardan los celulares durante la jornada.", enlace: null },
    { id: "cristianismo", nombre: "Cristianismo (doctrina social de la Iglesia)", epoca: "desde 1891", tipo: "religión", idea: "El trabajo es un bien para el ser humano: por él transforma la naturaleza y se realiza como persona. Por eso el trabajo está al servicio de la persona, y no al revés.", cita: "Mediante el trabajo el hombre no solo transforma la naturaleza, sino que se realiza a sí mismo como hombre (Juan Pablo II, Laborem exercens, 1981).", argumento: "El trabajo tiene dignidad, y un trabajo que no respeta a la persona es injusto.", ejemplo: "El reclamo por un salario justo y por el descanso.", enlace: null }
  ],

  hipotesisEjemplos: {
    buenas: [
      "Sostenemos que el trabajo realiza al ser humano, porque al transformar la naturaleza con un proyecto propio desarrollamos nuestras capacidades; pero solo cuando podemos reconocernos en lo que hacemos.",
      "Sostenemos que la técnica no es neutral, porque cambia nuestra forma de ver el mundo y de vivir: por eso hay que decidir sobre ella y no solo usarla.",
      "Sostenemos que las plataformas nos hacen más dependientes, porque están diseñadas para capturar nuestra atención y nuestros datos."
    ],
    malas: [
      { texto: "La tecnología es mala.", porque: "Es demasiado general y fácil de refutar con un solo ejemplo (las vacunas). Falta el porqué." },
      { texto: "Trabajar es necesario para vivir.", porque: "Es cierto, pero no responde la pregunta: ¿nos realiza o nos aliena?" },
      { texto: "Depende de cómo se use el celular.", porque: "Puede ser una conclusión, pero así dicha no toma posición ni explica nada." },
      { texto: "Hay que dejar las redes sociales.", porque: "Es un consejo, no una hipótesis filosófica." }
    ]
  },

  demostrarEjemplos: {
    deductivo: "P1: Lo propio del ser humano es transformar la naturaleza con un proyecto. P2: En el trabajo enajenado el trabajador no decide el proyecto ni es dueño del resultado. → En el trabajo enajenado el ser humano pierde lo que le es propio. (Marx)",
    ejemplo: "Tiempos modernos, la experiencia de Simone Weil en la fábrica y los repartidores de aplicaciones muestran trabajos en los que el ritmo lo pone la máquina y no la persona.",
    analogia: "Como el doctor Frankenstein, creamos técnicas que después no sabemos controlar.",
    autoridad: "Hans Jonas, que dedicó su obra a la ética de la técnica, muestra que nuestro poder de destruir la vida en la Tierra exige una responsabilidad nueva hacia el futuro.",
    absurdo: "Si la técnica fuera solo una herramienta neutral, daría lo mismo inventar una vacuna que una bomba. Pero no da lo mismo: la técnica no es neutral.",
    contraejemplo: "A «la técnica siempre mejora la vida» se le opone la contaminación, o el uso de la técnica en las guerras."
  },

  falaciasEjemplos: {
    ad_hominem: "«Marx nunca trabajó en una fábrica, así que no sabe nada del trabajo.»",
    hombre_paja: "«Los que critican la técnica quieren volver a vivir en cuevas.»",
    ignorancia: "«No está probado que el celular haga daño, así que es inofensivo.»",
    mayoria: "«Todos usan redes sociales: no pueden ser malas.»",
    circular: "«El trabajo dignifica porque trabajar es digno.»",
    falso_dilema: "«O usamos la tecnología sin límites o volvemos a la Edad Media.»",
    generalizacion: "«Mi tío ama su trabajo: el trabajo no aliena a nadie.»"
  },

  casos: [
    { titulo: "El repartidor de aplicación", texto: "Un joven reparte pedidos en bicicleta para una aplicación. No tiene jefe a la vista: el algoritmo le asigna viajes, le mide los tiempos y lo «desactiva» si tarda. Dice que es su propio jefe.", preguntas: ["¿Es libre o está alienado?", "¿Qué dirían Marx y Han?"] },
    { titulo: "Tiempos modernos", texto: "En la película de Chaplin, el obrero aprieta tuercas tan rápido que sigue haciendo el movimiento cuando sale de la fábrica. Al final, la máquina lo traga.", preguntas: ["¿Qué alienaciones de Marx aparecen?", "¿Hay trabajos así hoy?"] },
    { titulo: "La máquina que reemplaza", texto: "En un supermercado instalan cajas de autocobro y despiden a la mitad de los cajeros. La empresa dice que es más rápido y más barato.", preguntas: ["¿La técnica liberó a los cajeros de un trabajo repetitivo o los dejó sin trabajo?", "¿Quién debería decidir?"] },
    { titulo: "El luthier", texto: "Un luthier tucumano tarda tres meses en hacer una guitarra a mano. Dice que cada una «tiene algo de él».", preguntas: ["¿Qué diferencia hay con el trabajo en cadena?", "¿Qué diría Sennett? ¿Y Marx?"] },
    { titulo: "Cinco horas de pantalla", texto: "Una estudiante descubre que usa el celular cinco horas por día, la mayoría mirando videos que no eligió. Intenta borrar la aplicación y la vuelve a instalar al día siguiente.", preguntas: ["¿Quién decide: ella o la aplicación?", "¿Qué dirían Zuboff y Lévy?"] },
    { titulo: "Chernóbil", texto: "En 1986 explotó un reactor nuclear en Chernóbil (Ucrania, entonces Unión Soviética). Hubo que evacuar una ciudad entera, que sigue abandonada.", preguntas: ["¿Falló la técnica o fallaron las personas?", "¿Qué diría Hans Jonas?"] }
  ],

  conclusiones: {
    marco: "No hay una respuesta única, pero sí respuestas mejor y peor fundamentadas. La conclusión tiene que responder la pregunta, reconocer lo que dicen las posturas contrarias y dejar una pregunta abierta para el curso.",
    modelos: [
      "Concluimos que el trabajo puede realizarnos, como dice Marx, pero solo cuando podemos reconocernos en lo que hacemos; tal como está organizado hoy, muchas veces nos aliena. Sennett nos mostró que el trabajo bien hecho da orgullo. Nos queda una pregunta: ¿cómo serían los trabajos si los organizaran quienes los hacen?",
      "Concluimos que la técnica no es neutral: nos hizo humanos, como dice Maliandi, pero también puede dominarnos, como advierte Heidegger. Por eso necesitamos la responsabilidad que pide Jonas. Pregunta abierta: ¿quién debería decidir qué técnicas usamos?"
    ]
  },

  preguntasProbables: [
    { pregunta: "Si el trabajo aliena, ¿proponen no trabajar?", comoResponder: "No: proponen otra organización del trabajo. Marx critica el trabajo enajenado, no el trabajo." },
    { pregunta: "¿Ustedes usan el celular? Entonces, ¿por qué lo critican?", comoResponder: "Usar algo no impide pensarlo críticamente; además, decir eso es atacar a la persona y no al argumento." },
    { pregunta: "¿La inteligencia artificial nos va a dejar sin trabajo?", comoResponder: "Puede reemplazar tareas; la pregunta filosófica es quién decide cómo se reparten los beneficios y el tiempo libre." },
    { pregunta: "¿Qué tiene de malo producir más?", comoResponder: "Nada, si sirve a las personas; el problema es cuando las personas pasan a servir a la producción." },
    { pregunta: "¿No es exagerado comparar el celular con una fábrica?", comoResponder: "La comparación es una analogía: muestren en qué se parecen (tiempo, datos, ganancia para otros) y en qué no." }
  ],

  recursos: {
    app: [
      { texto: "Tema: Marx, el trabajo y la alienación, y su resumen final", url: "../tema.html?tema=marx_alienacion" },
      { texto: "Tema: Símbolo, técnica y muerte (Maliandi y el animal técnico)", url: "../tema.html?tema=simbolo_tecnica_muerte" },
      { texto: "Tema: Línea del tiempo: ¿progresa la humanidad? (Unidad I)", url: "../tema.html?tema=linea_tiempo" },
      { texto: "Tema: Antropocentrismo (el dominio de la naturaleza, Unidad III)", url: "../tema.html?tema=antropocentrismo" }
    ],
    libros: [
      "Karl Marx, Manuscritos económico-filosóficos de 1844 (el trabajo enajenado).",
      "Ricardo Maliandi, Ética: conceptos y problemas.",
      "Hans Jonas, El principio de responsabilidad.",
      "Byung-Chul Han, La sociedad del cansancio.",
      "Mary Shelley, Frankenstein.",
      "Charles Chaplin, Tiempos modernos (película, 1936).",
      "Richard Sennett, El artesano."
    ]
  },

  afiche: {
    pregunta: "¿El trabajo nos realiza o nos aliena?",
    hipotesis: "Tal como está organizado hoy, el trabajo aliena al ser humano: el trabajador no decide qué hace ni cómo, no es dueño de lo que produce y se siente una pieza reemplazable.",
    autores: [
      { nombre: "Marx", idea: "El trabajador solo se siente libre fuera del trabajo.", lado: "favor" },
      { nombre: "Simone Weil", idea: "El ritmo de la fábrica no deja pensar.", lado: "favor" },
      { nombre: "Byung-Chul Han", idea: "Hoy nos explotamos a nosotros mismos.", lado: "favor" },
      { nombre: "Chaplin", idea: "El obrero convertido en pieza de la máquina.", lado: "favor" },
      { nombre: "Hegel", idea: "Trabajando nos formamos a nosotros mismos.", lado: "contra" },
      { nombre: "Sennett", idea: "El trabajo bien hecho da orgullo: hacer es pensar.", lado: "contra" },
      { nombre: "Doctrina social de la Iglesia", idea: "Por el trabajo el ser humano se realiza.", lado: "contra" }
    ],
    argumentos: [
      "El trabajador enajenado pierde el producto, la actividad, sus capacidades y a los otros (Marx).",
      "El ritmo impuesto por la máquina vacía a la persona (Simone Weil).",
      "Hoy el algoritmo reemplaza al capataz y nos exigimos rendir todo el tiempo (Han)."
    ],
    objeciones: [
      { objecion: "El trabajo da orgullo y nos forma (Hegel, Sennett).", replica: "De acuerdo, pero eso pasa cuando el trabajo es propio; no en la cadena de montaje ni en la aplicación." },
      { objecion: "Las condiciones mejoraron mucho.", replica: "Mejoraron por las luchas, y todavía hay trabajos sin derechos." }
    ],
    caso: "El repartidor de aplicación: «soy mi propio jefe», pero el algoritmo le marca el ritmo y lo puede desactivar.",
    conclusion: "El trabajo podría realizarnos, pero mientras no decidamos sobre él, nos aliena. Pregunta abierta: ¿cómo serían los trabajos si los organizaran quienes los hacen?",
    bibliografia: "Marx, Manuscritos de 1844; Han, La sociedad del cansancio; Weil, La condición obrera; tema «Marx» de la app.",
    equipo: "6.º año · Integrantes: Gabriela, Hernán e Ivana"
  }
};
