/*
 * projects/guias/individuo_sociedad.js
 * Detective filosófico (proyecto de la Unidad II, Antropología Filosófica) — Caso 5:
 * individuo o sociedad. Pensadores de la unidad (Aristóteles, Marx, Sartre, Nietzsche) y
 * de otras épocas, la ciencia, la literatura y las tradiciones, con preguntas de debate,
 * posturas, argumentos, objeciones, casos y un afiche de muestra.
 * Lo muestra projects/guia.html?proyecto=t2&tema=individuo_sociedad.
 * Versión: v1.1.0 (2026-12-20) — videos para orientarse (de qué trata, lo que sostiene, la postura
 *   a la que se acerca, preguntas para ponerlo en duda, quién lo apoya y quién lo discute).
 * v1.0.0 (2026-12-16)
 */
window.GUIA_TEMA = {
  id: "individuo_sociedad",
  titulo: "Caso 5 · Individuo o sociedad",
  icono: "🕵️",
  granPregunta: "¿Nos hacemos personas solos o con los otros?",
  intro: [
    "Detectives: queremos ser únicos, pero buscamos pertenecer a un grupo; decimos «yo decido», pero hablamos una lengua que no inventamos y pensamos con ideas que aprendimos de otros. ¿El individuo es primero, o la sociedad nos hace quienes somos?",
    "En la Unidad II encontraron pistas: para Aristóteles somos animales políticos por naturaleza; para Marx, la esencia humana es el conjunto de las relaciones sociales; para Sartre, la mirada del otro nos define y a la vez nos limita; Nietzsche desconfía de la moral del rebaño.",
    "Hoy las redes sociales reabren el caso: estamos más conectados que nunca, pero muchos se sienten solos. El desafío del grupo es <strong>tomar posición y defenderla con argumentos</strong>."
  ],
  enfoque: "Se evalúa la argumentación, no las ideas políticas ni la vida personal de nadie.",
  etiquetas: { casos: "Pistas de la vida real" },
  // v1.1.0: videos para orientarse (menos de 15 min); la guía arma la sección «Videos para orientarse»
  videos: [
    {
      id: "rt7Bu1edaC0",
      titulo: "Resumiendo la filosofía de Marx con Minecraft (ser humano y superestructura)",
      canal: "Platonto",
      dura: "12:07",
      trata: "Define al ser humano por el trabajo, la vida con otros y la historia, y rechaza la idea de un individuo aislado antes de la sociedad. Explica la estructura (la economía) y la superestructura (el Estado, las leyes, la ideología) que sostienen relaciones de poder.",
      tesis: "No hay individuo antes de la sociedad: somos seres sociales e históricos, y lo que pensamos depende en gran parte de la economía y de las relaciones de poder en que vivimos.",
      pregunta: "naturaleza_social",
      postura: "por_naturaleza",
      dudar: ["Si las ideas dependen de la economía, ¿las ideas de Marx también? ¿El argumento se aplica a sí mismo?", "Hobbes y Rousseau imaginaron un individuo antes de la sociedad: ¿el video les responde o solo los descarta?"],
      apoyan: ["marx", "aristoteles", "mead"],
      discuten: ["hobbes", "rousseau", "stirner"]
    },
    {
      id: "YduLzweRXjk",
      titulo: "Sócrates en 5 minutos (animación)",
      canal: "Filosofía en Minutos",
      dura: "5:51",
      trata: "Cuenta cómo Sócrates llevó la filosofía a la vida de la ciudad: el diálogo en la plaza, la mayéutica, la búsqueda de la virtud, el juicio y la condena en Atenas, y el valor de examinar la propia vida.",
      tesis: "La filosofía se hace con otros, en diálogo y en la ciudad; pero pensar por cuenta propia puede chocar con lo que la sociedad acepta, como le pasó a Sócrates.",
      pregunta: "otros_libertad",
      postura: "liberan",
      dudar: ["Sócrates necesitó de los otros para pensar, pero la ciudad lo condenó: ¿su caso muestra que los otros nos hacen libres o que nos limitan?", "Una animación de 5 minutos simplifica mucho: ¿cómo sabemos lo que pensaba Sócrates si no escribió nada? (pista: por Platón)."],
      apoyan: ["freire", "hegel", "aristoteles"],
      discuten: ["thoreau", "nietzsche", "sartre"]
    }
  ],

  preguntas: [
    {
      id: "naturaleza_social",
      texto: "¿Somos sociales por naturaleza o vivimos juntos por conveniencia?",
      porQue: "¿Necesitamos a los otros para ser plenamente humanos, o la sociedad es un acuerdo que hacemos para protegernos y no lastimarnos?",
      posturas: [
        {
          id: "por_naturaleza",
          nombre: "Somos sociales por naturaleza",
          tesis: "Sostenemos que el ser humano es social por naturaleza, porque solo con los otros desarrolla el lenguaje, la razón y su identidad: fuera de la comunidad no hay persona plena.",
          autores: ["aristoteles", "marx", "mead", "ubuntu", "freire"],
          argumentos: [
            { tipo: "Aristóteles", texto: "P1: El ser humano es el único animal con palabra para decir lo justo y lo injusto. P2: La palabra solo tiene sentido con otros. → El ser humano es un animal político por naturaleza; quien vive fuera de la comunidad «es una bestia o un dios»." },
            { tipo: "Mead: el yo se forma con los otros", texto: "Nadie nace con un «yo» armado: el yo se forma al ponernos en el lugar de los otros, en el juego, en la familia, en la escuela. Sin los otros no habría yo." },
            { tipo: "Por ejemplos (los niños aislados)", texto: "Los niños que crecieron sin contacto humano, como Víctor de Aveyron, no desarrollaron el lenguaje ni muchas capacidades humanas." }
          ],
          objeciones: [
            { objecion: "Hobbes: si fuéramos sociales por naturaleza no haría falta la ley ni la policía; el ser humano es un lobo para el ser humano.", replica: "Que haya conflictos no prueba que seamos solitarios: también hay conflictos en las familias, y no por eso la familia es artificial." },
            { objecion: "Hay personas que eligen vivir solas y son felices.", replica: "Aun el ermitaño habla una lengua, piensa con ideas y usa técnicas que aprendió de otros: su soledad está hecha de sociedad." }
          ],
          cierre: "Conclusión posible: no somos individuos que después se juntan; nos volvemos individuos gracias a los otros."
        },
        {
          id: "por_conveniencia",
          nombre: "El individuo es primero: la sociedad es un acuerdo",
          tesis: "Sostenemos que el individuo es primero y la sociedad es un acuerdo que hacemos por conveniencia, porque cada persona busca su propio bien y acepta reglas comunes para vivir con seguridad.",
          autores: ["hobbes", "rousseau", "stirner", "nietzsche", "thoreau"],
          argumentos: [
            { tipo: "Hobbes: el contrato", texto: "P1: Sin un poder común, cada uno buscaría su bien y viviríamos con miedo a los demás. P2: Nadie quiere vivir con miedo. → Los individuos acuerdan obedecer reglas comunes para estar seguros: la sociedad es un contrato." },
            { tipo: "Rousseau", texto: "«El hombre nace libre, y por todas partes se encuentra encadenado.» La sociedad no es natural: es un acuerdo que puede ser justo o injusto." },
            { tipo: "Por ejemplos", texto: "Pagamos impuestos, respetamos semáforos y firmamos contratos aunque no conozcamos a los demás: lo hacemos porque nos conviene, no por amor." }
          ],
          objeciones: [
            { objecion: "Nadie firmó nunca ese contrato: es una ficción.", replica: "Es una forma de explicar por qué aceptamos las leyes: aunque no lo firmemos, lo aceptamos al vivir en sociedad." },
            { objecion: "Un bebé no podría sobrevivir sin otros: la sociedad no es un acuerdo entre adultos libres.", replica: "La familia es natural; la sociedad política, con sus leyes, es un acuerdo. Son cosas distintas." }
          ],
          cierre: "Conclusión posible: vivimos juntos porque nos conviene; por eso la sociedad tiene que respetar la libertad de cada uno."
        }
      ]
    },
    {
      id: "otros_libertad",
      texto: "¿Los otros nos limitan o nos hacen libres?",
      porQue: "La familia, los amigos, el grupo: ¿nos dejan ser quienes somos o nos empujan a ser como ellos esperan?",
      posturas: [
        {
          id: "limitan",
          nombre: "Los otros nos limitan",
          tesis: "Sostenemos que los otros limitan nuestra libertad, porque su mirada y sus expectativas nos empujan a ser lo que esperan de nosotros, y muchas veces renunciamos a lo que somos para ser aceptados.",
          autores: ["sartre", "nietzsche", "stirner", "thoreau", "han"],
          argumentos: [
            { tipo: "Sartre: la mirada", texto: "Cuando el otro me mira, me convierte en objeto: me juzga, me pone un rótulo. «El infierno son los otros», dice un personaje de Sartre: vivimos pendientes de cómo nos ven." },
            { tipo: "Nietzsche: la moral del rebaño", texto: "El rebaño castiga al que se distingue y premia al que es igual a todos. Para crear valores propios hay que animarse a salir del rebaño." },
            { tipo: "Por ejemplos", texto: "Cuántas veces alguien deja una carrera, un gusto o una forma de vestirse por miedo a lo que van a decir." }
          ],
          objeciones: [
            { objecion: "Sin los otros no aprenderíamos a hablar ni a pensar: no tendríamos con qué ser libres.", replica: "De acuerdo, pero que los necesitemos para crecer no impide que después nos limiten: los padres te enseñan a caminar y también te ponen límites." },
            { objecion: "Sartre también dice que necesitamos al otro para conocernos.", replica: "Sí: por eso la relación con el otro es conflictiva. Nos da algo y nos quita algo." }
          ],
          cierre: "Conclusión posible: los otros nos hacen, pero para ser libres hay que animarse a no ser solo lo que esperan de nosotros."
        },
        {
          id: "liberan",
          nombre: "Los otros nos hacen libres",
          tesis: "Sostenemos que los otros nos hacen libres, porque solo con su reconocimiento, su ayuda y su cooperación podemos desarrollar nuestras capacidades y realizar nuestros proyectos: nadie se libera solo.",
          autores: ["hegel", "freire", "beauvoir", "aristoteles", "ubuntu", "marx"],
          argumentos: [
            { tipo: "Hegel: el reconocimiento", texto: "La conciencia de uno mismo necesita ser reconocida por otra conciencia: solo cuando otro me reconoce como persona libre, soy libre de verdad." },
            { tipo: "Freire", texto: "«Nadie libera a nadie, nadie se libera solo: los hombres se liberan en comunión.» La libertad se conquista juntos." },
            { tipo: "Aristóteles: la amistad", texto: "Nadie elegiría vivir sin amigos, aunque tuviera todos los demás bienes: con los amigos pensamos y actuamos mejor." }
          ],
          objeciones: [
            { objecion: "La presión del grupo hace que muchos chicos hagan cosas que no quieren.", replica: "Eso muestra que hay vínculos que oprimen; pero la salida no es la soledad, sino buscar vínculos que reconozcan quién sos." },
            { objecion: "Stirner: los «deberes con la sociedad» son cadenas inventadas para usarnos.", replica: "Sin los otros, el yo de Stirner ni siquiera tendría lenguaje para decir «yo»." }
          ],
          cierre: "Conclusión posible: no somos libres a pesar de los otros, sino gracias a ellos, cuando nos reconocen."
        }
      ]
    },
    {
      id: "redes",
      texto: "¿Las redes sociales nos acercan o nos aíslan?",
      porQue: "Tenemos cientos de contactos y chats abiertos todo el día. ¿Eso es estar con los otros, o una nueva forma de estar solos?",
      posturas: [
        {
          id: "aislan",
          nombre: "Nos aíslan: juntos pero solos",
          tesis: "Sostenemos que las redes sociales nos aíslan, porque reemplazan el encuentro cara a cara por contactos rápidos y controlados, y nos exponen a compararnos con los demás todo el tiempo.",
          autores: ["turkle", "han", "bauman", "sartre"],
          argumentos: [
            { tipo: "Turkle: juntos pero solos", texto: "La investigadora Sherry Turkle entrevistó a cientos de jóvenes: prefieren mandar un mensaje antes que hablar, porque pueden controlar lo que muestran. Pero así se pierde la conversación verdadera." },
            { tipo: "Bauman: los vínculos líquidos", texto: "En las redes, los vínculos se hacen y se deshacen con un clic: son conexiones, no relaciones. Es fácil agregar y fácil borrar." },
            { tipo: "Sartre actualizado", texto: "Los «me gusta» son la mirada del otro multiplicada por mil: vivimos pendientes de cómo nos ven y armamos una imagen para ser aprobados." }
          ],
          objeciones: [
            { objecion: "Para muchos chicos que se sienten distintos, las redes son el lugar donde encuentran a otros como ellos.", replica: "Es cierto, y es valioso; pero eso no compensa la soledad de muchos que tienen cientos de seguidores y nadie con quien hablar de verdad." },
            { objecion: "Las redes también sirvieron para organizar protestas y ayudar en emergencias.", replica: "Sirven para coordinar, pero los vínculos fuertes se siguen construyendo en el encuentro." }
          ],
          cierre: "Conclusión posible: las redes nos conectan, pero conectar no es lo mismo que estar con otros."
        },
        {
          id: "acercan",
          nombre: "Nos acercan: son otra forma de estar con los otros",
          tesis: "Sostenemos que las redes sociales nos acercan, porque permiten mantener vínculos a la distancia, encontrar personas con intereses comunes y organizarse; el problema no es la red, sino cómo la usamos.",
          autores: ["castells", "boyd", "mead", "freire"],
          argumentos: [
            { tipo: "Por autoridad (boyd)", texto: "La investigadora danah boyd estudió a adolescentes y concluyó que usan las redes para hacer lo mismo que siempre hicieron: encontrarse con sus amigos, ahora que tienen menos lugares para hacerlo." },
            { tipo: "Castells", texto: "Las redes permitieron que personas que no se conocían se organizaran para reclamar derechos: la comunicación en red crea nuevas formas de comunidad." },
            { tipo: "Por ejemplos", texto: "Una familia separada por la migración puede verse todos los días por videollamada; un grupo de vecinos se organiza por WhatsApp para una olla popular." }
          ],
          objeciones: [
            { objecion: "Turkle: preferimos mandar mensajes porque evitamos el riesgo de la conversación verdadera.", replica: "Las redes no reemplazan el encuentro si se usan para coordinarlo: «nos vemos en la plaza» también se manda por mensaje." },
            { objecion: "Han: las redes nos muestran solo lo igual a nosotros y expulsan lo distinto.", replica: "Eso depende del algoritmo, que se puede regular, y de que cada uno busque voces distintas." }
          ],
          cierre: "Conclusión posible: las redes pueden acercarnos, siempre que sirvan para encontrarnos y no para reemplazar el encuentro."
        }
      ]
    }
  ],

  autores: [
    { id: "aristoteles", nombre: "Aristóteles", epoca: "384–322 a. C.", tipo: "filósofo", idea: "El ser humano es un animal político (zoon politikon): por naturaleza vive en comunidad, porque tiene palabra para decidir con otros lo justo. La amistad es indispensable para una vida buena.", cita: "El que no puede vivir en sociedad, o no necesita nada por su propia suficiencia, no es miembro de la ciudad, sino una bestia o un dios (Política, I, 2).", argumento: "Solo en la comunidad el ser humano desarrolla lo que es.", ejemplo: "Nadie elegiría vivir sin amigos, aunque tuviera todo lo demás.", enlace: { texto: "Tema de la app: Antropología de Aristóteles", url: "../tema.html?tema=antropologia_aristoteles" } },
    { id: "marx", nombre: "Karl Marx", epoca: "1818–1883", tipo: "filósofo", idea: "No hay un individuo aislado anterior a la sociedad: somos lo que somos por las relaciones sociales, sobre todo las del trabajo. El capitalismo nos enfrenta como competidores (alienación respecto de los otros).", cita: "La esencia humana es el conjunto de las relaciones sociales (Tesis sobre Feuerbach, VI).", argumento: "El individuo que «se hizo solo» es una ilusión: todo lo que tiene lo produjo con otros.", ejemplo: "Un celular es el trabajo de miles de personas de distintos países.", enlace: { texto: "Tema de la app: Marx, el trabajo y la alienación", url: "../tema.html?tema=marx_alienacion" } },
    { id: "mead", nombre: "George Herbert Mead", epoca: "1863–1931", tipo: "científico", idea: "Psicólogo social. El yo (self) no es innato: se forma en la interacción con los otros, cuando aprendemos a vernos como nos ven ellos.", cita: "El yo surge en el proceso de la experiencia social (Espíritu, persona y sociedad, 1934, paráfrasis).", argumento: "Sin los otros no podríamos vernos a nosotros mismos.", ejemplo: "Un chico que juega «a la maestra» aprende a ponerse en el lugar de otro.", enlace: null },
    { id: "ubuntu", nombre: "Ubuntu", epoca: "tradición del sur de África", tipo: "tradición", idea: "Filosofía tradicional de los pueblos del sur de África: la persona existe en sus vínculos con los demás. Lo resume el refrán «una persona es una persona a través de otras personas».", cita: "Yo soy porque nosotros somos (refrán ubuntu).", argumento: "La humanidad de cada uno depende de cómo trata a los otros y de cómo es tratado.", ejemplo: "Una comunidad que se organiza para ayudar a una familia que perdió su casa.", enlace: null },
    { id: "freire", nombre: "Paulo Freire", epoca: "1921–1997", tipo: "filósofo", idea: "Pedagogo brasileño. Nadie se libera solo: la conciencia y la libertad se construyen en el diálogo con los otros.", cita: "Nadie libera a nadie, nadie se libera solo: los hombres se liberan en comunión (Pedagogía del oprimido, 1970).", argumento: "El diálogo es el camino para pensar y transformar la realidad juntos.", ejemplo: "Un grupo de vecinos que aprende a leer hablando de los problemas del barrio.", enlace: null },
    { id: "hobbes", nombre: "Thomas Hobbes", epoca: "1588–1679", tipo: "filósofo", idea: "Sin un poder común, los seres humanos vivirían en guerra de todos contra todos. Por miedo y conveniencia, hacen un contrato y crean el Estado.", cita: "El hombre es un lobo para el hombre (Del ciudadano, dedicatoria, retomando a Plauto).", argumento: "La sociedad no es natural: es un acuerdo para salir del miedo.", ejemplo: "Lo que pasa en un lugar cuando falta toda autoridad durante una catástrofe.", enlace: null },
    { id: "rousseau", nombre: "Jean-Jacques Rousseau", epoca: "1712–1778", tipo: "filósofo", idea: "El ser humano natural era libre y bueno; la sociedad, con la propiedad y la desigualdad, lo corrompió. Propone un contrato social justo, basado en la voluntad general.", cita: "El hombre nace libre, y por todas partes se encuentra encadenado (El contrato social, 1762).", argumento: "La sociedad es un acuerdo: puede encadenarnos o hacernos libres, según cómo se organice.", ejemplo: "Las leyes que se votan entre todos.", enlace: null },
    { id: "stirner", nombre: "Max Stirner", epoca: "1806–1856", tipo: "filósofo", idea: "Individualista radical: el único valor es el propio yo. Dios, la patria, la humanidad o la sociedad son «fantasmas» que nos usan.", cita: "Yo he fundado mi causa en nada (El único y su propiedad, 1844).", argumento: "Toda causa que se pone por encima del individuo termina sometiéndolo.", ejemplo: "Desconfiar de quien te pide sacrificarte «por el bien de todos».", enlace: null },
    { id: "nietzsche", nombre: "Friedrich Nietzsche", epoca: "1844–1900", tipo: "filósofo", idea: "Critica la moral del rebaño, que castiga al que se distingue y premia al que es igual a todos. El último hombre solo quiere comodidad y ser como los demás.", cita: "¡Ningún pastor y un solo rebaño! Todos quieren lo mismo, todos son iguales (Así habló Zaratustra, el último hombre).", argumento: "Para crear valores propios hay que animarse a salir del rebaño.", ejemplo: "Seguir una moda solo porque todos la siguen.", enlace: { texto: "Tema de la app: Nietzsche y el superhombre", url: "../tema.html?tema=nietzsche_superhombre" } },
    { id: "thoreau", nombre: "Henry David Thoreau", epoca: "1817–1862", tipo: "escritor", idea: "Vivió dos años solo en una cabaña junto al lago Walden para vivir con lo esencial, lejos de las exigencias sociales.", cita: "Fui a los bosques porque quería vivir deliberadamente (Walden, 1854).", argumento: "Alejarse de la sociedad ayuda a descubrir qué queremos de verdad.", ejemplo: "Un retiro sin celular para pensar.", enlace: null },
    { id: "sartre", nombre: "Jean-Paul Sartre", epoca: "1905–1980", tipo: "filósofo", idea: "La mirada del otro me convierte en objeto: me juzga y me define. Necesito al otro para saber quién soy, y a la vez su mirada me limita.", cita: "El infierno son los otros (A puerta cerrada, 1944).", argumento: "Vivimos pendientes de la mirada ajena, y eso nos quita libertad.", ejemplo: "Sentir vergüenza cuando alguien nos ve haciendo algo a escondidas.", enlace: { texto: "Tema de la app: Sartre (la mirada del otro)", url: "../tema.html?tema=sartre" } },
    { id: "hegel", nombre: "G. W. F. Hegel", epoca: "1770–1831", tipo: "filósofo", idea: "La autoconciencia necesita el reconocimiento de otra conciencia: solo somos personas libres cuando otros nos reconocen como tales.", cita: "La autoconciencia solo alcanza su satisfacción en otra autoconciencia (Fenomenología del espíritu, 1807).", argumento: "La libertad no es individual: se da en el reconocimiento mutuo.", ejemplo: "La lucha de un grupo para que la sociedad reconozca sus derechos.", enlace: null },
    { id: "beauvoir", nombre: "Simone de Beauvoir", epoca: "1908–1986", tipo: "filósofo", idea: "Mi libertad está unida a la de los demás: no puedo ser libre en un mundo de oprimidos.", cita: "Querer ser libre es también querer libres a los otros (Para una moral de la ambigüedad, 1947).", argumento: "La libertad de cada uno necesita la libertad de todos.", ejemplo: "Defender los derechos de otros aunque a uno no lo afecten.", enlace: null },
    { id: "han", nombre: "Byung-Chul Han", epoca: "1959–", tipo: "filósofo", idea: "Las redes nos rodean de lo igual a nosotros y expulsan lo distinto. Estamos hiperconectados, pero cada vez más solos y cansados.", cita: "Hoy desaparece el otro (La expulsión de lo distinto, 2016, paráfrasis).", argumento: "Sin el encuentro con lo distinto, no hay verdadera relación con los otros.", ejemplo: "Un muro de redes que solo muestra lo que ya nos gusta.", enlace: null },
    { id: "turkle", nombre: "Sherry Turkle", epoca: "1948–", tipo: "científico", idea: "Investigadora del MIT que estudia cómo la tecnología cambia los vínculos. Llama «juntos pero solos» a estar conectados todo el tiempo sin conversar de verdad.", cita: "Esperamos más de la tecnología y menos de los otros (Juntos pero solos, 2011).", argumento: "Los mensajes nos dejan controlar lo que mostramos, pero nos quitan la conversación verdadera.", ejemplo: "Un grupo de amigos en una mesa, cada uno mirando su celular.", enlace: null },
    { id: "bauman", nombre: "Zygmunt Bauman", epoca: "1925–2017", tipo: "científico", idea: "Sociólogo. Vivimos en una «modernidad líquida»: los vínculos son frágiles, se hacen y se deshacen con facilidad, como las conexiones en una red.", cita: "Las conexiones son relaciones virtuales: fáciles de entrar y fáciles de salir (Amor líquido, 2003, paráfrasis).", argumento: "Lo que ganamos en cantidad de contactos lo perdemos en profundidad.", ejemplo: "Eliminar a alguien de los contactos en lugar de hablar de un problema.", enlace: null },
    { id: "castells", nombre: "Manuel Castells", epoca: "1942–", tipo: "científico", idea: "Sociólogo que estudió la sociedad red: internet permite nuevas formas de comunidad y de organización social.", cita: "Redes de indignación y esperanza (título de su libro sobre los movimientos sociales en red, 2012).", argumento: "Las redes permitieron que personas que no se conocían se organizaran para reclamar derechos.", ejemplo: "Una marcha convocada por redes que reúne a miles de personas.", enlace: null },
    { id: "boyd", nombre: "danah boyd", epoca: "1977–", tipo: "científico", idea: "Investigadora que estudió durante años cómo usan las redes los adolescentes: en general, para estar con sus amigos.", cita: "Es complicado: las vidas sociales de los adolescentes en red (título de su libro, 2014).", argumento: "Los adolescentes usan las redes porque tienen menos lugares y tiempo para encontrarse en persona.", ejemplo: "Seguir la charla del recreo en el grupo de WhatsApp a la noche.", enlace: null }
  ],

  hipotesisEjemplos: {
    buenas: [
      "Sostenemos que el ser humano es social por naturaleza, porque solo con los otros desarrolla el lenguaje, la razón y su propia identidad, como muestran Aristóteles y Mead.",
      "Sostenemos que los otros nos hacen libres, porque solo cuando nos reconocen y nos ayudan podemos desarrollar nuestras capacidades: nadie se libera solo.",
      "Sostenemos que las redes sociales nos aíslan, porque reemplazan la conversación cara a cara por contactos rápidos que podemos controlar."
    ],
    malas: [
      { texto: "Necesitamos a los demás.", porque: "Es cierto, pero no toma posición en el debate: ¿por naturaleza o por conveniencia? ¿Nos limitan o nos liberan?" },
      { texto: "Las redes son malas.", porque: "Es demasiado general y no dice por qué; se refuta con un solo ejemplo de uso positivo." },
      { texto: "Hay que ser uno mismo.", porque: "Es un consejo, no una hipótesis filosófica." },
      { texto: "La sociedad es injusta.", porque: "Puede ser verdad, pero no responde la pregunta sobre el individuo y la sociedad." }
    ]
  },

  demostrarEjemplos: {
    deductivo: "P1: Para tener un yo hay que poder verse a uno mismo. P2: Solo nos vemos a nosotros mismos poniéndonos en el lugar de los otros. → Sin los otros no hay yo. (Mead)",
    ejemplo: "Los niños aislados, el grupo de amigos que nos ayuda a animarnos y las comunidades que se organizan muestran que nos hacemos personas con los otros.",
    analogia: "Una persona sin los otros es como una palabra sin idioma: suelta, no significa nada.",
    autoridad: "Sherry Turkle, que entrevistó durante años a cientos de jóvenes y familias, muestra que la comunicación por mensajes está reemplazando la conversación cara a cara.",
    absurdo: "Si el individuo fuera totalmente independiente de la sociedad, podría inventar solo su lengua, sus ideas y su ropa. Nadie lo hace: el individuo aislado es una ficción.",
    contraejemplo: "A «las redes solo aíslan» se le opone el caso de una familia separada por la migración que se ve todos los días por videollamada."
  },

  falaciasEjemplos: {
    ad_hominem: "«Thoreau se fue a vivir solo, así que era un antisocial y no hay que escucharlo.»",
    hombre_paja: "«Los individualistas dicen que no hay que ayudar a nadie.» (Rousseau y Hobbes no dicen eso.)",
    ignorancia: "«Nadie probó que las redes hagan daño, así que no lo hacen.»",
    mayoria: "«Todos mis amigos están en redes: si no estás, no existís.»",
    circular: "«Somos sociales porque vivimos en sociedad, y vivimos en sociedad porque somos sociales.»",
    falso_dilema: "«O hacés lo que hace el grupo o te quedás solo.»",
    generalizacion: "«Mi prima conoció a su mejor amiga por internet: las redes siempre nos acercan.»"
  },

  casos: [
    { titulo: "El náufrago", texto: "En la novela de Daniel Defoe, Robinson Crusoe naufraga en una isla y vive solo durante años. Sobrevive con herramientas que rescata del barco, lleva un calendario, lee la Biblia y escribe un diario.", preguntas: ["¿Robinson está realmente solo?", "¿Qué dirían Aristóteles y Hobbes?"] },
    { titulo: "Víctor de Aveyron", texto: "En 1800 encontraron en un bosque de Francia a un niño de unos 12 años que había vivido solo. No hablaba ni respondía a su nombre. A pesar de años de educación, nunca llegó a hablar.", preguntas: ["¿Qué muestra el caso sobre lo que nos dan los otros?", "¿Qué diría Mead?"] },
    { titulo: "Hacia rutas salvajes", texto: "Christopher McCandless, un joven estadounidense, dejó todo para vivir solo en la naturaleza de Alaska. Murió allí en 1992. En el margen de uno de sus libros había escrito: «la felicidad solo es real cuando es compartida».", preguntas: ["¿Se equivocó al buscar la soledad, o la soledad le enseñó algo?", "¿Qué dirían Thoreau y Aristóteles?"] },
    { titulo: "Los hikikomori", texto: "En Japón se llama hikikomori a jóvenes que se encierran en su cuarto durante meses o años, sin salir ni ver a nadie, conectados solo por internet.", preguntas: ["¿Están solos o conectados?", "¿Qué dirían Turkle y Han?"] },
    { titulo: "La olla popular", texto: "En un barrio de Tucumán, un grupo de vecinas organiza una olla popular. Se coordinan por WhatsApp, consiguen donaciones por redes y cocinan juntas cada sábado.", preguntas: ["¿Las redes acercaron o solo facilitaron un encuentro que ya existía?", "¿Qué diría la tradición ubuntu?"] },
    { titulo: "Los «me gusta»", texto: "Una chica borra una foto porque en una hora tuvo pocos «me gusta». Después sube otra que no le gusta tanto, pero que sabe que va a gustar.", preguntas: ["¿Quién decidió qué foto subir?", "¿Qué diría Sartre sobre la mirada del otro?"] }
  ],

  conclusiones: {
    marco: "No hay una respuesta única, pero sí respuestas mejor y peor fundamentadas. La conclusión tiene que responder la pregunta, reconocer lo que dicen las posturas contrarias y dejar una pregunta abierta para el curso.",
    modelos: [
      "Concluimos que el ser humano es social por naturaleza: el lenguaje, la razón y hasta el yo se forman con los otros, como muestran Aristóteles y Mead. Hobbes nos hizo ver que convivir también implica conflictos y reglas. Nos queda una pregunta: ¿cómo ser uno mismo sin dejar de pertenecer?",
      "Concluimos que las redes nos conectan, pero conectar no es lo mismo que estar con otros: Turkle y Bauman muestran vínculos más frágiles. Reconocemos con boyd y Castells que también sirven para encontrarse y organizarse. Pregunta abierta: ¿cómo usar las redes para encontrarnos y no para reemplazar el encuentro?"
    ]
  },

  preguntasProbables: [
    { pregunta: "Si somos sociales por naturaleza, ¿por qué hay guerras y violencia?", comoResponder: "Ser social no es ser siempre bueno: también los conflictos ocurren entre quienes viven juntos." },
    { pregunta: "¿Ustedes usan redes? Entonces, ¿por qué las critican?", comoResponder: "Usar algo no impide pensarlo críticamente; además, eso es atacar a la persona y no al argumento." },
    { pregunta: "¿No es egoísta pensar primero en uno mismo?", comoResponder: "Distingan individualismo de egoísmo: Rousseau defiende al individuo y también un contrato justo para todos." },
    { pregunta: "¿Y la gente que vive sola y es feliz?", comoResponder: "Vivir solo no es vivir sin otros: aun quien vive solo usa una lengua, ideas y técnicas que aprendió con los demás." },
    { pregunta: "¿Qué tiene de malo querer pertenecer a un grupo?", comoResponder: "Nada: la cuestión es si el grupo te deja ser quien sos o te pide dejar de serlo." }
  ],

  recursos: {
    app: [
      { texto: "Tema: Antropología de Aristóteles (el animal político) y su resumen final", url: "../tema.html?tema=antropologia_aristoteles" },
      { texto: "Tema: Marx, el trabajo y la alienación", url: "../tema.html?tema=marx_alienacion" },
      { texto: "Tema: Sartre (la mirada del otro)", url: "../tema.html?tema=sartre" },
      { texto: "Tema: Nietzsche (la moral del rebaño)", url: "../tema.html?tema=nietzsche_superhombre" }
    ],
    libros: [
      "Aristóteles, Política, libro I, y Ética a Nicómaco, libro VIII (la amistad).",
      "Jean-Jacques Rousseau, El contrato social, libro I.",
      "Jean-Paul Sartre, A puerta cerrada (obra de teatro breve).",
      "Daniel Defoe, Robinson Crusoe.",
      "Zygmunt Bauman, Amor líquido.",
      "Sherry Turkle, En defensa de la conversación.",
      "Película: Hacia rutas salvajes (Sean Penn, 2007)."
    ]
  },

  afiche: {
    pregunta: "¿Somos sociales por naturaleza o vivimos juntos por conveniencia?",
    hipotesis: "El ser humano es social por naturaleza: solo con los otros desarrolla el lenguaje, la razón y su identidad.",
    autores: [
      { nombre: "Aristóteles", idea: "Quien vive fuera de la comunidad es una bestia o un dios.", lado: "favor" },
      { nombre: "Marx", idea: "La esencia humana es el conjunto de las relaciones sociales.", lado: "favor" },
      { nombre: "Mead", idea: "El yo se forma con los otros.", lado: "favor" },
      { nombre: "Ubuntu", idea: "Yo soy porque nosotros somos.", lado: "favor" },
      { nombre: "Hobbes", idea: "La sociedad es un contrato por miedo y conveniencia.", lado: "contra" },
      { nombre: "Rousseau", idea: "El hombre nace libre y la sociedad lo encadena.", lado: "contra" },
      { nombre: "Stirner", idea: "Solo existe el yo; la sociedad es un fantasma.", lado: "contra" }
    ],
    argumentos: [
      "Solo el ser humano tiene palabra para decidir con otros lo justo: es un animal político (Aristóteles).",
      "El yo no es innato: se forma poniéndonos en el lugar de los otros (Mead).",
      "Los niños que crecieron aislados no desarrollaron el lenguaje (Víctor de Aveyron)."
    ],
    objeciones: [
      { objecion: "El hombre es un lobo para el hombre (Hobbes).", replica: "Que haya conflictos no prueba que seamos solitarios: también hay conflictos en las familias." },
      { objecion: "Hay quienes eligen vivir solos (Thoreau).", replica: "Aun solo, usa una lengua, ideas y técnicas que aprendió de otros." }
    ],
    caso: "Víctor de Aveyron: un niño que creció solo en el bosque y nunca llegó a hablar.",
    conclusion: "No somos individuos que después se juntan: nos volvemos individuos gracias a los otros. Pregunta abierta: ¿cómo ser uno mismo sin dejar de pertenecer?",
    bibliografia: "Aristóteles, Política; Mead, Espíritu, persona y sociedad; tema «Antropología de Aristóteles» de la app.",
    equipo: "6.º año · Integrantes: Nicolás, Olivia y Pablo"
  }
};
