/*
 * politica/politica.js — contenido del taller «Pensar la política».
 *
 * Herramientas para analizar a cualquier gobierno, de cualquier signo, con argumentos y evidencia.
 * No dice a quién votar ni señala partidos: los ejemplos de política argentina son casos genéricos
 * («una medida», «un gobierno») y los ejemplos históricos de autoritarismo incluyen gobiernos de
 * izquierda y de derecha. Cada relato trae «La otra mirada» (el contraargumento más fuerte).
 *
 * Partes: REGLAS (para debatir), relatos (con «para debatir» y «la otra mirada»), alertas (señales
 * de alerta autoritaria + termómetro para usar con cualquier líder), costos («Lo que se ve y lo que
 * no se ve»: método y casos) y falacias (lista y práctica).
 *
 * Textos en versión propia: Bastiat, Andersen, La Boétie, Homero, Orwell (dominio público en
 * Argentina desde 2021; las traducciones no, por eso va contado con palabras propias) y los
 * Grimm. De autores con derechos vigentes (Read, Hardin, Ostrom, Levitsky y Ziblatt) se cuenta
 * solo la idea, citándolos.
 *
 * Versión: v1.0.0 (2026-12-23) — primera versión del taller.
 */

const POLITICA = {
  reglas: [
    { titulo: 'Principios no son candidatos',
      texto: 'Una cosa es discutir ideas (el tamaño del Estado, la libertad, la igualdad, la propiedad) y otra es decidir a quién votar. Acá trabajamos con ideas y herramientas; tu voto es tuyo y es secreto: nadie te puede obligar a decirlo.' },
    { titulo: 'El argumento más fuerte del otro',
      texto: 'Antes de rechazar una idea, explicala tan bien que alguien que la defiende diga «sí, eso pienso». Discutir contra una caricatura es fácil y no sirve para nada.' },
    { titulo: 'Evidencia antes que eslóganes',
      texto: '¿Qué dato lo muestra? ¿De qué fuente? ¿Qué dicen otras fuentes? Una frase pegadiza no es un argumento, aunque la repita mucha gente.' },
    { titulo: 'Ideas, no personas',
      texto: 'Se critican propuestas y hechos, no a las personas que piensan distinto, ni a sus familias. En el aula hay compañeros que vienen de casas con opiniones diferentes: todos merecen respeto.' },
    { titulo: 'La misma vara para todos',
      texto: 'Si algo te parece mal cuando lo hace un gobierno que no te gusta, tiene que parecerte mal también cuando lo hace uno que te gusta. Esa es la prueba de que estás pensando y no solo hinchando.' },
  ],

  relatos: [
    {
      id: 'ventana',
      titulo: 'La ventana rota',
      subtitulo: 'Lo que se ve y lo que no se ve',
      icono: '🪟',
      origen: 'Frédéric Bastiat, Francia, 1850',
      narracion: [
        'Un comerciante, al que llamaremos Jacobo, abre su tienda una mañana y encuentra que su hijo, jugando con una pelota, le rompió el vidrio de la vidriera. Jacobo se enoja: arreglarlo le va a costar seis francos.',
        'Se junta gente en la vereda. Uno de los vecinos, queriendo consolarlo, le dice: «No hay mal que por bien no venga. Si nunca se rompieran vidrios, ¿de qué vivirían los vidrieros?». Otros asienten: el vidriero va a cobrar seis francos, con eso va a comprar pan, el panadero va a comprar zapatos… ¡el vidrio roto puso a andar la economía!',
        'El economista francés Frédéric Bastiat, que escribió esta historia en 1850, dice que ese razonamiento mira solo la mitad de la escena: la que se ve. Lo que se ve es el vidriero trabajando y cobrando seis francos.',
        'Pero hay otra parte, la que no se ve. Si el vidrio no se hubiera roto, Jacobo habría gastado esos mismos seis francos en otra cosa: un par de zapatos nuevos o un libro. El zapatero o el librero habrían ganado ese trabajo. Y Jacobo tendría su vidrio y además sus zapatos.',
        'Con el vidrio roto, la ciudad no ganó nada: el vidriero ganó lo que perdió el zapatero, y Jacobo se quedó con lo mismo que tenía antes, pero seis francos más pobre. Destruir algo no crea riqueza: solo cambia de lugar el gasto.',
        'Para Bastiat, la diferencia entre un mal economista y uno bueno es esa: el malo se queda con el efecto visible e inmediato; el bueno se pregunta también por los efectos que no se ven y por los que llegan más tarde.'
      ],
      idea: 'Cada decisión tiene un costo de oportunidad: lo que se deja de hacer con ese dinero o ese tiempo. Una política no se evalúa solo por lo que se ve, sino también por lo que no se ve y por sus efectos a largo plazo.',
      debatir: [
        '¿Qué otras «ventanas rotas» escuchaste presentar como algo bueno para la economía (una guerra, una catástrofe, gastar por gastar)?',
        'Cuando un gobierno anuncia una obra o un gasto, ¿qué preguntas habría que hacer sobre lo que no se ve?',
        '¿Por qué los políticos de todos los signos prefieren mostrar lo que se ve?'
      ],
      otra: 'Muchos economistas, siguiendo a John Maynard Keynes, responden que en una crisis, con fábricas paradas y gente desocupada, el dinero no siempre se gastaría en otra cosa: quizás quedaría guardado por miedo. En ese caso, que alguien gaste (incluso el Estado) puede reactivar trabajo que de otro modo no existiría. La discusión real es cuándo pasa una cosa y cuándo la otra, y eso se resuelve mirando datos, no con eslóganes.',
      fuente: 'Frédéric Bastiat, «Lo que se ve y lo que no se ve» (1850), capítulo 1, obra de dominio público. Versión propia para la app.'
    },
    {
      id: 'velas',
      titulo: 'La petición de los fabricantes de velas',
      subtitulo: 'Cuando unos pocos ganan y todos pagan',
      icono: '🕯️',
      origen: 'Frédéric Bastiat, Francia, 1845',
      narracion: [
        'En 1845 Bastiat publicó una carta inventada, dirigida a los diputados de Francia. La firmaban, supuestamente, los fabricantes de velas, faroles, lámparas, aceite, sebo y todo lo que sirviera para iluminar.',
        'La carta decía, muy seria: «Señores diputados: sufrimos la competencia intolerable de un rival extranjero que produce luz en condiciones tan superiores a las nuestras que inunda el mercado a un precio increíblemente bajo. En cuanto aparece, nuestras ventas se detienen. Este rival desleal no es otro que el Sol».',
        'Los fabricantes pedían una ley que obligara a cerrar todas las ventanas, claraboyas, persianas, cortinas y rendijas por donde entra la luz del día. Y daban argumentos que sonaban muy razonables: con la ley, se venderían más velas; se necesitaría más sebo, entonces habría más ganado; más aceite, entonces más cultivos; más empleo en las fábricas, más trabajo para todos. ¡La industria nacional de la iluminación florecería!',
        'Bastiat escribió esta sátira para burlarse de un tipo de reclamo muy común: el de un sector que pide al Estado que lo proteja de la competencia. Los beneficiados son pocos, están organizados y saben exactamente lo que ganan. Los perjudicados son todos los demás, que pagan más caro, pero están dispersos y casi no se dan cuenta.',
        'Por eso, decía Bastiat, esas leyes suelen aprobarse: el que gana grita fuerte, y el que pierde ni se entera de que está pagando.'
      ],
      idea: 'Los grupos de presión (de empresarios, de sindicatos o de cualquier sector) pueden conseguir beneficios concentrados para ellos con costos repartidos entre todos. Es una de las formas en que la política puede trabajar para unos pocos.',
      debatir: [
        '¿Por qué a un grupo pequeño y organizado le resulta más fácil conseguir una ley que a millones de consumidores?',
        '¿Se te ocurren ejemplos de protecciones o privilegios que pagamos todos sin darnos cuenta?',
        '¿Cuándo proteger a un sector puede ser razonable y cuándo es solo un privilegio?'
      ],
      otra: 'Desde el siglo XIX, autores como Alexander Hamilton en Estados Unidos y Friedrich List en Alemania defendieron proteger por un tiempo a las industrias nuevas («industrias nacientes») hasta que pudieran competir; varios países se industrializaron así. Además, abrir la economía de golpe puede dejar sin trabajo a regiones enteras que no se reconvierten de un día para el otro. La pregunta es cuánto, por cuánto tiempo y quién controla que la protección no se vuelva eterna.',
      fuente: 'Frédéric Bastiat, «Petición de los fabricantes de velas», en «Sofismas económicos» (1845), obra de dominio público. Versión propia para la app.'
    },
    {
      id: 'lapiz',
      titulo: 'El lápiz que nadie sabe hacer',
      subtitulo: 'Millones cooperando sin conocerse',
      icono: '✏️',
      origen: 'Idea popularizada por Leonard Read (Estados Unidos, 1958)',
      narracion: [
        'Mirá un lápiz común, de esos que cuestan casi nada. Ahora hacete una pregunta rara: ¿hay alguna persona en el mundo que sepa fabricarlo entero, desde cero?',
        'La madera suele venir de cedros que crecen lejos, y para cortarlos hacen falta sierras, camiones, sogas y aserraderos. El grafito de la mina se extrae en otros países, se mezcla con arcilla y se hornea. La goma de borrar lleva aceites vegetales y otros materiales; la arandela de metal que la sostiene es de latón, una mezcla de cobre y cinc que salen de minas distintas. Y la pintura amarilla y las letras también tienen su propia historia.',
        'Detrás de un lápiz hay miles de personas: leñadores, mineros, camioneros, químicos, operarios, contadores. La mayoría no sabe que está ayudando a hacer un lápiz. Ninguno conoce a los demás. Muchos hablan idiomas distintos y quizás ni se caerían bien.',
        'Y sin embargo el lápiz llega a tus manos. Nadie dio la orden general, no hubo un ministro del lápiz que coordinara todo. Cada uno hizo su parte guiado por precios: cuánto pagan por la madera, cuánto cuesta el grafito, cuánto se gana con cada trabajo.',
        'El escritor estadounidense Leonard Read contó esta historia en 1958, con el lápiz hablando en primera persona. La idea viene del economista Friedrich Hayek, que en 1945 explicó que el conocimiento de una sociedad está repartido en millones de cabezas, y que ningún planificador, por más inteligente que sea, puede reunirlo todo en una oficina.'
      ],
      idea: 'Los precios y el intercambio voluntario permiten que millones de personas cooperen sin conocerse. Por eso la planificación centralizada de toda una economía tiende a fracasar: nadie tiene toda la información.',
      debatir: [
        'Elegí un objeto que uses todos los días y pensá cuántas personas intervienen para que llegue a vos.',
        '¿Por qué en los países donde el Estado planificó toda la economía faltaban productos básicos?',
        '¿Qué cosas no se coordinan bien solo con precios?'
      ],
      otra: 'El mercado necesita cosas que el propio mercado no siempre produce: leyes que se cumplan, jueces, rutas, escuelas, contratos respetados. Además, los precios no registran todos los costos: si la mina de grafito contamina un río, el lápiz sale barato porque otros pagan el daño (los economistas lo llaman «externalidad»). Por eso casi todos los países combinan mercado y Estado; la discusión es en qué proporción.',
      fuente: 'Idea de Leonard Read, «Yo, el lápiz» (1958), y de Friedrich Hayek, «El uso del conocimiento en la sociedad» (1945), contada con palabras propias (esos textos tienen derechos vigentes).'
    },
    {
      id: 'granja',
      titulo: 'Rebelión en la granja',
      subtitulo: 'Algunos son más iguales que otros',
      icono: '🐷',
      origen: 'George Orwell, Inglaterra, 1945',
      narracion: [
        'En la Granja Manor, los animales trabajan de sol a sol y el dueño, el señor Jones, se queda con todo. Un viejo cerdo sabio, el Viejo Mayor, les cuenta un sueño: un día los animales serán libres, nadie los explotará y todos serán iguales. Poco después muere, pero su idea queda.',
        'Los animales se rebelan, echan a Jones y rebautizan el lugar como Granja Animal. Pintan en la pared del granero siete mandamientos. El último dice: «Todos los animales son iguales». Al principio todo parece funcionar: trabajan con ganas porque sienten que la granja es de todos.',
        'Los cerdos, que son los más astutos, se ocupan de organizar. Dos de ellos, Napoleón y Snowball, discuten todo el tiempo. Un día Napoleón aparece con nueve perros enormes que crió en secreto y echa a Snowball de la granja. Desde entonces, cada problema es culpa de Snowball, el traidor, aunque nadie lo haya vuelto a ver.',
        'Poco a poco, los cerdos se mudan a la casa, duermen en camas, toman la leche y las manzanas. Cuando alguien protesta, el cerdo Chillón, encargado de la propaganda, explica con palabras complicadas por qué es necesario. Y de noche, los mandamientos de la pared van cambiando: «Ningún animal dormirá en una cama»… «con sábanas». Boxer, el caballo más trabajador, repite siempre: «Trabajaré más duro» y «Napoleón siempre tiene razón». Cuando ya no puede trabajar, lo venden.',
        'Al final queda un solo mandamiento en la pared: «Todos los animales son iguales, pero algunos animales son más iguales que otros». Y una noche, los animales miran por la ventana a los cerdos jugando a las cartas con los granjeros vecinos, y ya no pueden distinguir quién es cerdo y quién es hombre.'
      ],
      idea: 'Una revolución que promete igualdad puede terminar creando una nueva élite con privilegios, si el poder no tiene límites ni controles. La propaganda, el enemigo inventado, la fuerza y la reescritura del lenguaje y de la historia son herramientas de todo autoritarismo.',
      debatir: [
        '¿Qué herramientas usan los cerdos para mantener el poder? ¿Las reconocés en otros momentos de la historia?',
        '¿Qué podrían haber hecho los animales para evitar que esto pasara?',
        '¿Por qué Boxer, que es el más trabajador, es también el que menos se pregunta?'
      ],
      otra: 'Orwell no escribió contra la igualdad: él mismo se definía como socialista democrático y luchó contra el fascismo en la Guerra Civil Española. Su blanco era el totalitarismo de la Unión Soviética de Stalin, que traicionó las ideas que decía defender. La lección vale para cualquier poder, de izquierda o de derecha, que concentra todo, no rinde cuentas y controla lo que se puede decir.',
      fuente: 'George Orwell, «Rebelión en la granja» (1945); Orwell murió en 1950 y su obra es de dominio público en la Argentina desde 2021 (las traducciones al castellano tienen sus propios derechos). Resumen y frases en versión propia para la app.'
    },
    {
      id: 'emperador',
      titulo: 'El traje nuevo del emperador',
      subtitulo: 'El miedo a decir lo obvio',
      icono: '👘',
      origen: 'Hans Christian Andersen, Dinamarca, 1837',
      narracion: [
        'Había una vez un emperador al que le importaba tanto la ropa que se cambiaba de traje a cada hora. Un día llegaron a la ciudad dos estafadores que dijeron ser tejedores. Prometieron hacerle la tela más maravillosa del mundo, con una propiedad especial: sería invisible para cualquier persona tonta o que no mereciera su cargo.',
        'El emperador les pagó mucho oro. Los estafadores armaron dos telares y se pusieron a hacer como que tejían, sin ningún hilo. El emperador mandó a su ministro más honesto a ver cómo iba el trabajo. El ministro no vio nada, pero pensó: «¿Seré tonto? ¿No mereceré mi cargo?». Y dijo: «¡Es preciosa!». Lo mismo le pasó al segundo funcionario, y al tercero.',
        'Hasta el emperador, cuando fue a verla, no vio nada. Pero como todos la elogiaban, él también la elogió. Los estafadores le «pusieron» el traje y el emperador salió en un gran desfile por la ciudad.',
        'La gente en la calle tampoco veía nada, pero nadie quería parecer tonto: «¡Qué traje magnífico!», «¡Qué colores!», gritaban todos. Hasta que un chico dijo en voz alta: «¡Pero si no lleva nada puesto!».',
        'La frase corrió de boca en boca, y al final toda la ciudad gritaba lo mismo. El emperador sintió que tenían razón, pero pensó que tenía que seguir hasta el final. Y siguió caminando, más erguido que nunca, mientras sus ayudantes sostenían una cola que no existía.'
      ],
      idea: 'El conformismo y el miedo a quedar mal pueden hacer que una sociedad entera repita algo que nadie cree. Pasa con la adulación al poderoso, con la propaganda y con las consignas de cualquier grupo, incluido el nuestro.',
      debatir: [
        '¿Por qué los ministros mienten si nadie los obliga directamente?',
        '¿Te pasó alguna vez quedarte callado o callada para no quedar mal con un grupo?',
        '¿En qué se parece el traje invisible a una consigna política que nadie se anima a cuestionar dentro de su propio grupo?'
      ],
      otra: 'No todo el que dice «¡está desnudo!» tiene razón: a veces lo que parece obvio es falso, y llevarle la contra a todos no garantiza estar en lo cierto. La valentía del chico vale porque dice lo que ve. La lección no es desconfiar de todo, sino animarse a mirar con los propios ojos y a decirlo, también cuando el emperador es de los nuestros.',
      fuente: 'Hans Christian Andersen, «El traje nuevo del emperador» (1837), obra de dominio público. Versión propia para la app.'
    },
    {
      id: 'boetie',
      titulo: 'La servidumbre voluntaria',
      subtitulo: '¿Por qué tantos obedecen a uno solo?',
      icono: '⛓️',
      origen: 'Étienne de La Boétie, Francia, hacia 1548',
      narracion: [
        'Étienne de La Boétie tenía unos dieciocho años cuando escribió un texto que todavía hoy incomoda. Era un estudiante francés, amigo íntimo del filósofo Montaigne, y se hizo una pregunta que parece simple: ¿cómo puede ser que millones de personas soporten a un solo tirano, que no tiene más que dos brazos y dos ojos como cualquiera?',
        'Su respuesta fue sorprendente: el tirano no tiene más poder que el que le dan los demás. Si nadie le obedeciera, si nadie cobrara sus impuestos, si nadie le hiciera de soldado ni de espía, el tirano caería solo, «como un gran coloso al que le quitaron la base». Ni siquiera haría falta pelear: alcanzaría con dejar de servirlo. «Decidid no servir más, y seréis libres», escribió.',
        '¿Por qué entonces la gente obedece? La Boétie da tres razones. La primera es la costumbre: los que nacieron sometidos creen que así fue siempre y así debe ser. La segunda es la distracción: los tiranos regalan fiestas, espectáculos y banquetes para que el pueblo no piense.',
        'La tercera razón es la más interesante. El tirano no gobierna solo: tiene cerca a cinco o seis personas de confianza que se benefician de él. Cada una de ellas tiene debajo a otras seiscientas, que reciben cargos y favores. Y esas seiscientas tienen debajo a seis mil más. Así se arma una pirámide enorme de gente que gana algo con que todo siga igual, y que por eso defiende al tirano.',
        'La Boétie murió joven, a los treinta y dos años, y su texto se publicó después de su muerte. Siglos más tarde inspiró a pensadores de la desobediencia pacífica, como el estadounidense Henry David Thoreau, el indio Mahatma Gandhi y el ruso León Tolstói.'
      ],
      idea: 'Ningún poder autoritario se sostiene solo: necesita la obediencia de muchos y una red de personas que se benefician de él. Los favores, los cargos y el reparto de privilegios a cambio de lealtad son una forma de comprar obediencia.',
      debatir: [
        '¿Qué es la «pirámide» de La Boétie? ¿Dónde aparece hoy, en gobiernos, empresas o incluso en grupos de amigos?',
        '¿Por qué la costumbre puede ser tan fuerte como el miedo?',
        '¿Qué diferencia hay entre obedecer una ley justa y servir a un tirano?'
      ],
      otra: 'Decir que la gente «elige» obedecer puede ser injusto con quienes viven bajo el terror: cuando desobedecer cuesta la cárcel, la tortura o la vida, no es tan sencillo. Por eso los movimientos de desobediencia que funcionaron fueron colectivos y organizados: uno solo no puede, muchos juntos sí. Tampoco se trata de desobedecer cualquier ley: en una democracia, las leyes se cambian votando y discutiendo.',
      fuente: 'Étienne de La Boétie, «Discurso de la servidumbre voluntaria» (escrito hacia 1548, publicado en 1576), obra de dominio público; traducción y versión propias para la app.'
    },
    {
      id: 'flautista',
      titulo: 'El flautista de Hamelin',
      subtitulo: 'Las cuentas que pagan los que vienen después',
      icono: '🪈',
      origen: 'Leyenda alemana, recogida por los hermanos Grimm (1816)',
      narracion: [
        'En el año 1284, cuenta la leyenda, la ciudad de Hamelin, en Alemania, estaba invadida por ratas. Se comían los granos, mordían a los bebés, nadaban en la sopa. Nadie sabía qué hacer, y la gente estaba furiosa con el alcalde.',
        'Un día apareció un hombre extraño, con ropa de muchos colores y una flauta. Prometió una solución mágica: libraría a la ciudad de todas las ratas a cambio de mil monedas. El alcalde, desesperado, aceptó enseguida, sin preguntar mucho.',
        'El flautista empezó a tocar una melodía y, de todas las casas, salieron las ratas detrás de él, hipnotizadas. Las llevó hasta el río y todas se ahogaron. La ciudad festejó.',
        'Pero cuando el flautista volvió a cobrar, el alcalde y los concejales, que ya no tenían el problema, le dijeron que mil monedas era demasiado, que el trabajo había sido fácil, y le ofrecieron apenas cincuenta. El flautista se fue sin decir nada.',
        'Volvió poco después y tocó otra melodía. Esta vez no salieron las ratas: salieron los chicos de la ciudad, todos, bailando detrás de él. Los padres miraban sin poder moverse. El flautista los llevó hacia una montaña que se abrió y se cerró detrás de ellos. Nunca más los volvieron a ver.'
      ],
      idea: 'Dos lecciones para la vida pública: desconfiar de las soluciones mágicas que alguien promete sin explicar cómo ni a qué costo, y cumplir los compromisos. Cuando los adultos no pagan sus deudas, a menudo las terminan pagando los que vienen después.',
      debatir: [
        '¿Quién se equivoca en esta historia: el alcalde, el flautista, los vecinos? ¿Puede haber más de un culpable?',
        '¿Qué preguntas tendría que haber hecho el alcalde antes de aceptar la solución mágica?',
        '¿Qué deudas o problemas que dejan los adultos de hoy van a tener que pagar los jóvenes de mañana (económicos, ambientales, sociales)?'
      ],
      otra: 'La leyenda no dice que esté mal buscar soluciones: las ratas eran un problema real y había que hacer algo. Tampoco justifica al flautista, que se vengó con inocentes. A veces una crisis pide medidas rápidas; lo importante es que se expliquen, que tengan controles y que alguien se haga cargo de sus costos.',
      fuente: 'Hermanos Grimm, «Los niños de Hamelin», en «Leyendas alemanas» (1816), y Robert Browning, «El flautista de Hamelin» (1842), obras de dominio público. Versión propia para la app.'
    },
    {
      id: 'ulises',
      titulo: 'Ulises y las sirenas',
      subtitulo: 'Atarse las manos a tiempo',
      icono: '⛵',
      origen: 'Homero, «Odisea», canto XII (Grecia, siglo VIII a. C.)',
      narracion: [
        'Después de la guerra de Troya, Ulises navegaba de regreso a su casa con sus compañeros. La hechicera Circe le advirtió de un peligro: iban a pasar cerca de la isla de las sirenas, criaturas que cantaban tan hermoso que los marineros que las oían se tiraban al mar o estrellaban el barco contra las rocas para ir hacia ellas. La playa estaba llena de huesos.',
        'Ulises quería escuchar ese canto, pero sabía que, cuando lo oyera, ya no iba a poder pensar con claridad. Entonces armó un plan. A sus compañeros les tapó los oídos con cera, para que remaran sin escuchar nada. Y les pidió que lo ataran a él al mástil del barco, de pies y manos.',
        'Les dio una orden muy precisa: «Si les pido que me desaten, si les ruego o les grito, átenme más fuerte».',
        'Cuando pasaron frente a la isla, el canto empezó. Las sirenas le prometían a Ulises sabiduría, gloria, conocer todo lo que pasa en el mundo. Ulises desesperó: les hacía señas a sus compañeros, les ordenaba que lo soltaran. Ellos, fieles a lo que había pedido antes, apretaron los nudos.',
        'El barco pasó de largo. Cuando el canto se apagó, los compañeros se sacaron la cera y desataron a Ulises. Estaba vivo gracias a una decisión que había tomado cuando todavía pensaba con calma.'
      ],
      idea: 'Las constituciones, la división de poderes, la justicia independiente y los límites a la reelección funcionan como las sogas de Ulises: atan al poder antes de que escuche el canto de las sirenas, incluso al que ganó las elecciones con muchos votos.',
      debatir: [
        '¿Cuáles serían hoy las «sirenas» del poder: la popularidad, la urgencia, el miedo, la tentación de quedarse para siempre?',
        '¿Por qué conviene que los límites se decidan antes, con calma, y no en medio de la crisis?',
        '¿Qué pasa cuando un gobernante dice «desátenme, que yo sé lo que hago»?'
      ],
      otra: 'Atarse demasiado también puede ser un problema: si las sogas no se pueden aflojar nunca, un país no puede adaptarse a situaciones nuevas. Por eso las constituciones se pueden reformar, pero con reglas especiales, mayorías amplias y tiempo para pensar. El filósofo noruego Jon Elster estudió este dilema en su libro «Ulises y las sirenas» (1979).',
      fuente: 'Homero, «Odisea», canto XII, obra de dominio público; la lectura política, a partir de la idea de Jon Elster, «Ulises y las sirenas» (1979). Versión propia para la app.'
    },
    {
      id: 'comunes',
      titulo: 'Los pastores y el prado de todos',
      subtitulo: 'Ni solo mercado ni solo Estado',
      icono: '🐄',
      origen: 'William Forster Lloyd (1833), Garrett Hardin (1968) y Elinor Ostrom (1990)',
      narracion: [
        'Imaginá un pueblo con un prado que es de todos. Cada pastor lleva ahí a sus vacas a comer pasto. A cada uno le conviene sumar una vaca más: la ganancia de esa vaca es toda suya, y el daño al pasto se reparte entre todos. Pero si todos piensan igual, el prado se llena de vacas, el pasto se acaba, la tierra se seca y al final pierden todos.',
        'Esta historia la contó el economista inglés William Forster Lloyd en 1833, y en 1968 el biólogo Garrett Hardin la hizo famosa con el nombre de «la tragedia de los comunes». Hardin pensaba que había solo dos salidas: que el Estado controle el prado, o que se divida en parcelas privadas, para que cada uno cuide la suya.',
        'Pero una politóloga estadounidense, Elinor Ostrom, salió a mirar qué pasaba en la realidad. Y encontró comunidades que cuidaban sus recursos compartidos desde hacía siglos sin ninguna de esas dos soluciones.',
        'En el pueblo suizo de Törbel, los campesinos comparten pastos de montaña desde la Edad Media con una regla sencilla: nadie puede llevar en verano más vacas de las que puede alimentar en invierno. En Valencia, en España, los regantes que comparten el agua de un río se reúnen todos los jueves frente a la puerta de la catedral, en el Tribunal de las Aguas, para resolver sus conflictos en voz alta, como hace siglos.',
        'Ostrom descubrió que esas comunidades tenían cosas en común: reglas claras hechas por los mismos usuarios, vigilancia entre ellos, castigos graduales para quien hace trampa y formas baratas de resolver peleas. En 2009 recibió el Premio Nobel de Economía: fue la primera mujer en ganarlo.'
      ],
      idea: 'Cuando un recurso es de todos, el interés individual puede destruirlo. Pero además del Estado y del mercado existe una tercera vía: comunidades que se organizan con sus propias reglas. La realidad suele ser más rica que las teorías de un solo color.',
      debatir: [
        '¿Qué «prados de todos» conocés (el agua, el aire, los peces del mar, la limpieza del aula, internet)?',
        '¿Qué haría falta para que tu curso cuide algo compartido sin que nadie lo obligue desde afuera?',
        '¿Por qué Ostrom tuvo que «salir a mirar» para encontrar la respuesta?'
      ],
      otra: 'Las soluciones comunitarias funcionan bien en grupos chicos donde todos se conocen; para problemas gigantes, como el cambio climático o la pesca en alta mar, hacen falta acuerdos entre Estados. Y en otros casos, la propiedad privada bien definida también ayudó a cuidar recursos. Ostrom misma insistía en que no hay una receta única: hay que mirar cada caso.',
      fuente: 'William Forster Lloyd, «Dos lecciones sobre el control de la población» (1833); idea de Garrett Hardin, «La tragedia de los comunes» (1968), y de Elinor Ostrom, «El gobierno de los bienes comunes» (1990), contadas con palabras propias.'
    },
  ],

  alertas: {
    intro: 'Las democracias no siempre mueren con un golpe militar. Muchas veces se debilitan de a poco, desde adentro, con gobernantes que ganaron elecciones. Los politólogos Steven Levitsky y Daniel Ziblatt estudiaron casos de todo el mundo y propusieron señales para detectarlo a tiempo. Estas señales sirven para mirar a cualquier líder, de izquierda o de derecha, oficialista u opositor.',
    senales: [
      { id: 'reglas', titulo: 'No acepta las reglas del juego',
        texto: 'Dice que no va a reconocer un resultado electoral si pierde, propone suspender elecciones o cambiar la constitución para quedarse indefinidamente.',
        pregunta: '¿Aceptó siempre sus derrotas? ¿Propuso reelecciones sin límite o postergar elecciones?' },
      { id: 'enemigo', titulo: 'Trata al adversario como enemigo',
        texto: 'Presenta a quienes piensan distinto como traidores, enemigos de la patria o criminales, y no como rivales legítimos con los que se compite y se negocia.',
        pregunta: '¿Cómo habla de la oposición? ¿Los llama traidores, enemigos o «el mal»?' },
      { id: 'violencia', titulo: 'Tolera o alienta la violencia',
        texto: 'Justifica agresiones de sus seguidores, tiene vínculos con grupos violentos o no condena con claridad la violencia política de su lado.',
        pregunta: '¿Condena la violencia también cuando viene de sus seguidores?' },
      { id: 'prensa', titulo: 'Ataca a la prensa y a los críticos',
        texto: 'Persigue, insulta o intenta controlar a periodistas y medios críticos, propone leyes para callarlos o usa el dinero del Estado para premiar a los amigos y castigar a los que critican.',
        pregunta: '¿Cómo reacciona ante una crítica periodística? ¿Busca responderla con datos o castigar al que la hizo?' },
      { id: 'jueces', titulo: 'Quiere controlar a los jueces',
        texto: 'Intenta poner jueces propios, aumentar el número de miembros de la Corte para tener mayoría o desconoce los fallos que no le gustan.',
        pregunta: '¿Respeta los fallos judiciales que lo perjudican? ¿Intentó cambiar la Corte a su favor?' },
      { id: 'estado', titulo: 'Usa el Estado como si fuera propio',
        texto: 'Confunde el gobierno con su partido o su persona: reparte cargos, planes o contratos a cambio de lealtad política (clientelismo), o usa los recursos públicos para su campaña.',
        pregunta: '¿Los beneficios del Estado llegan a todos por igual o dependen de ser leal a alguien?' },
      { id: 'culto', titulo: 'Culto a la persona',
        texto: 'Todo gira alrededor del líder: su cara en todos lados, el que lo critica es traidor, sus seguidores repiten que «siempre tiene razón» (como Boxer en «Rebelión en la granja»).',
        pregunta: '¿Se puede criticar al líder desde adentro de su propio espacio sin ser expulsado?' },
      { id: 'historia', titulo: 'Reescribe la historia y el lenguaje',
        texto: 'Cambia los datos oficiales que no le convienen, niega hechos documentados o redefine las palabras para que signifiquen lo contrario.',
        pregunta: '¿Los datos oficiales son confiables y los controlan organismos independientes?' },
      { id: 'emergencia', titulo: 'Gobierna siempre «en emergencia»',
        texto: 'Usa una crisis real o inventada para pedir poderes especiales, gobernar sin el Congreso o saltear controles «por única vez», y esa excepción se vuelve permanente.',
        pregunta: '¿Los poderes especiales tienen fecha de vencimiento? ¿El Congreso sigue controlando?' },
      { id: 'miedo', titulo: 'Divide con el miedo',
        texto: 'Divide a la sociedad entre «el pueblo bueno» y un grupo culpable de todos los males (una minoría, un sector social, un país, «la casta», «los oligarcas», «los zurdos», «los fachos»), y pide lealtad total para enfrentarlo.',
        pregunta: '¿Explica los problemas con datos o le echa la culpa de todo a un grupo?' },
    ],
    ejemplos: [
      { titulo: 'Alemania, 1933', texto: 'Hitler llegó al gobierno por vías legales. En pocos meses, usando el incendio del Parlamento como «emergencia», obtuvo poderes para gobernar sin el Congreso, prohibió los demás partidos y persiguió a la prensa. Terminó en el totalitarismo nazi y el Holocausto.' },
      { titulo: 'Unión Soviética, años 30', texto: 'Stalin concentró todo el poder en el Partido Comunista y en su persona: juicios armados contra antiguos compañeros, millones de personas presas o muertas en campos de trabajo, fotos retocadas para borrar a los caídos en desgracia y culto a su figura.' },
      { titulo: 'Argentina, 1976-1983', texto: 'La última dictadura militar disolvió el Congreso, prohibió los partidos, censuró a la prensa y llevó adelante un plan sistemático de secuestro, tortura y desaparición de personas. Desde 1983 la democracia argentina se sostiene sobre el «Nunca más».' },
      { titulo: 'Perú, 1992', texto: 'Alberto Fujimori, elegido presidente, cerró el Congreso y tomó el control de la justicia con el apoyo de las Fuerzas Armadas («autogolpe»). Años después fue condenado por violaciones a los derechos humanos y corrupción.' },
      { titulo: 'Venezuela, desde 2000', texto: 'Hugo Chávez y luego Nicolás Maduro, llegados por elecciones, ampliaron el Tribunal Supremo con jueces afines, habilitaron la reelección indefinida, cerraron medios críticos e inhabilitaron opositores. Organismos internacionales documentaron presos políticos y elecciones sin garantías.' },
      { titulo: 'Hungría, desde 2010', texto: 'Viktor Orbán, con mayoría en el Parlamento, reformó la constitución, cambió las reglas electorales a su favor y fue concentrando los medios en manos de empresarios cercanos. La Unión Europea abrió procesos por el deterioro del Estado de derecho.' },
    ],
    cierre: 'Una sola señal no alcanza para decir que alguien es autoritario, y todos los gobiernos, de cualquier color, pueden tener alguna. Lo que preocupa es cuando se acumulan y se sostienen en el tiempo. Para evaluarlo, buscá hechos concretos, no opiniones, y consultá fuentes que piensen distinto entre sí.',
  },

  costos: {
    intro: 'Bastiat proponía mirar siempre lo que no se ve. Con estas preguntas podés analizar cualquier medida de gobierno, te guste o no te guste quien la toma.',
    preguntas: [
      '¿Qué se ve? ¿Cuál es el efecto inmediato y visible?',
      '¿Quién gana y quién paga? ¿Los que pagan se dan cuenta?',
      '¿Qué no se ve? ¿Qué se deja de hacer con ese dinero o ese tiempo?',
      '¿Qué pasa a largo plazo? ¿Hay consecuencias que nadie buscaba?',
      '¿Cuál es el mejor argumento de quienes la defienden (o la critican)?',
      '¿Qué datos necesitaría para saber si funcionó?',
    ],
    casos: [
      { id: 'emision', titulo: 'Imprimir dinero para pagar gastos',
        seve: 'El Estado paga sueldos, obras y subsidios sin subir impuestos ni pedir prestado.',
        noseve: 'Si se emite más dinero que lo que crece la producción, los precios suben: es la inflación. Funciona como un impuesto escondido que pagan sobre todo quienes cobran en pesos y no pueden protegerse, es decir, los que menos tienen.',
        otra: 'En situaciones puntuales (una recesión fuerte, una pandemia) muchos bancos centrales emitieron sin causar inflación alta, porque la gente quería guardar dinero. El problema aparece cuando se vuelve una costumbre para cubrir un déficit permanente.' },
      { id: 'precios', titulo: 'Congelar los precios por ley',
        seve: 'Los productos quedan baratos en las góndolas, por lo menos al principio.',
        noseve: 'Si el precio no cubre los costos, se produce menos: aparecen faltantes, colas, mercado negro y productos «nuevos» que esquivan el control. Muchas veces, cuando se levanta el congelamiento, los precios saltan de golpe.',
        otra: 'En una emergencia de corto plazo, o en mercados con muy pocos vendedores que abusan, un control temporario y bien diseñado puede evitar abusos. La clave es que sea acotado y que se ataquen las causas.' },
      { id: 'tarifas', titulo: 'Subsidiar la luz y el gas a todos por igual',
        seve: 'Las facturas llegan baratas y la gente tiene más plata para otras cosas.',
        noseve: 'El subsidio lo pagan todos con impuestos o inflación, y lo reciben también los que más consumen y más tienen (una pileta climatizada recibe más subsidio que una casa humilde). Con tarifas que no cubren costos, falta inversión y aparecen cortes.',
        otra: 'Para las familias pobres, la luz y el gas son servicios esenciales y un aumento brusco puede ser devastador. Por eso muchos proponen subsidiar a quien lo necesita (tarifa social), y no a todos por igual.' },
      { id: 'ajuste', titulo: 'Recortar mucho el gasto público de golpe',
        seve: 'El Estado deja de gastar más de lo que recauda: baja el déficit y con eso puede bajar la inflación.',
        noseve: 'Detrás de cada número hay personas: obras que se frenan, servicios que se resienten, empleos que se pierden y consumo que cae. Si el recorte es parejo, puede cortar cosas valiosas junto con las innecesarias.',
        otra: 'Quienes lo defienden dicen que gastar siempre más de lo que entra termina en inflación y crisis que golpean más a los pobres, y que cuanto antes se ordena, menos duele. La discusión es qué se recorta, a qué ritmo y cómo se protege a los más vulnerables.' },
      { id: 'importar', titulo: 'Bajar de golpe los impuestos a las importaciones',
        seve: 'Productos importados más baratos y más variedad para los consumidores.',
        noseve: 'Fábricas locales que no pueden competir cierran, y el desempleo se concentra en ciertas ciudades o regiones que no se reconvierten de un día para el otro.',
        otra: 'Protegiendo para siempre, los consumidores pagan más caro y las empresas protegidas no tienen incentivo para mejorar (como en la petición de las velas). Muchos economistas proponen abrir de forma gradual y con ayuda para reconvertir.' },
      { id: 'cepo', titulo: 'Prohibir o limitar la compra de dólares',
        seve: 'El dólar oficial se mantiene quieto y el Banco Central no pierde reservas.',
        noseve: 'Aparece un dólar paralelo más caro, se frenan las exportaciones y las inversiones, y los que tienen contactos o permisos especiales ganan con la diferencia entre los dos precios.',
        otra: 'En una corrida, cuando todos quieren dólares al mismo tiempo y el país no los tiene, una restricción temporaria puede evitar un derrumbe. El problema es cuando se vuelve permanente.' },
      { id: 'planes', titulo: 'Ayudas sociales que se reparten a través de intermediarios',
        seve: 'Familias que no llegan a fin de mes reciben una ayuda que necesitan.',
        noseve: 'Si para cobrar hay que pasar por un intermediario (un dirigente, un puntero, una organización), se abre la puerta al clientelismo: la ayuda se cambia por lealtad, por ir a una marcha o por un voto, y quien la recibe queda dependiendo de alguien.',
        otra: 'Sin ayuda, muchas familias pasarían hambre: la pobreza es real y el Estado tiene responsabilidad. La salida que proponen muchos especialistas no es eliminar la ayuda, sino que llegue directo, a una cuenta bancaria, con reglas claras e iguales para todos.' },
    ],
  },

  falacias: {
    intro: 'Una falacia es un razonamiento que parece convincente pero está mal armado. En época de campaña se usan muchísimo, desde todos los sectores. Aprender a reconocerlas es la mejor defensa contra la manipulación.',
    lista: [
      { id: 'hominem', nombre: 'Ataque a la persona (ad hominem)', texto: 'En lugar de responder el argumento, se ataca a quien lo dice.', ejemplo: '«¿Qué va a saber de economía ese, si nunca trabajó en una empresa?»' },
      { id: 'paja', nombre: 'Hombre de paja', texto: 'Se deforma la idea del otro para que sea más fácil de atacar.', ejemplo: '«Mi rival quiere bajar los impuestos: o sea, quiere que se cierren todas las escuelas y hospitales.»' },
      { id: 'dilema', nombre: 'Falso dilema', texto: 'Se presentan solo dos opciones cuando hay más.', ejemplo: '«O estás con nosotros o estás con los que destruyeron el país.»' },
      { id: 'vosmas', nombre: '«Y vos más» (tu quoque)', texto: 'Se responde una crítica señalando que el otro hizo lo mismo, sin defender lo propio.', ejemplo: '«¿Nos critican por la inflación? ¡Cuando gobernaban ellos fue peor!»' },
      { id: 'pendiente', nombre: 'Pendiente resbaladiza', texto: 'Se afirma que un primer paso llevará sí o sí a una catástrofe, sin mostrar por qué.', ejemplo: '«Si aprueban esta ley, en cinco años vamos a ser como los peores países del mundo.»' },
      { id: 'mayoria', nombre: 'Apelación a la mayoría', texto: 'Algo es verdad o está bien porque mucha gente lo cree o lo apoya.', ejemplo: '«Si lo votaron millones de personas, no puede estar equivocado.»' },
      { id: 'miedo', nombre: 'Apelación al miedo', texto: 'Se busca convencer asustando, en lugar de dar razones.', ejemplo: '«Si gana el otro, te vas a quedar sin trabajo y sin casa.»' },
      { id: 'generalizacion', nombre: 'Generalización apresurada', texto: 'Se saca una conclusión general a partir de pocos casos.', ejemplo: '«Conozco a dos que cobran un plan y no trabajan: todos los que cobran planes son vagos.»' },
      { id: 'causa', nombre: 'Falsa causa', texto: 'Como algo pasó después de otra cosa, se dice que fue su consecuencia.', ejemplo: '«Asumió el nuevo gobierno y al mes subieron los precios: la culpa es toda del nuevo gobierno.»' },
      { id: 'ventana', nombre: 'La ventana rota', texto: 'Se mira solo el efecto visible de una medida y se ignora lo que cuesta.', ejemplo: '«Esta obra dio trabajo a mil personas, así que fue una gran idea» (sin preguntar cuánto costó ni qué se dejó de hacer con ese dinero).' },
    ],
    practica: [
      { frase: '«Ese diputado propone controlar el gasto, pero se compró un auto carísimo: no hay que escucharlo.»', correcta: 'hominem', opciones: ['hominem', 'mayoria', 'pendiente'],
        explica: 'Puede que el auto sea criticable, pero eso no dice nada sobre si su propuesta es buena o mala. Hay que discutir la propuesta.' },
      { frase: '«O apoyás este plan económico o querés que el país se hunda.»', correcta: 'dilema', opciones: ['causa', 'dilema', 'hominem'],
        explica: 'Hay muchas otras posibilidades: apoyar otro plan, apoyarlo con cambios, criticar una parte.' },
      { frase: '«Ellos dicen que queremos privatizar la educación y dejar a los chicos en la calle.» (respondiendo a una propuesta de cambiar la forma de financiar las escuelas)', correcta: 'paja', opciones: ['paja', 'vosmas', 'miedo'],
        explica: 'Se deforma la propuesta del otro hasta convertirla en algo fácil de rechazar, en lugar de discutir lo que realmente dice.' },
      { frase: '«¿Hablan de corrupción? ¡Miren lo que hicieron ellos cuando gobernaban!»', correcta: 'vosmas', opciones: ['generalizacion', 'vosmas', 'dilema'],
        explica: 'Que el otro también haya hecho algo mal no responde la crítica. Las dos cosas pueden estar mal.' },
      { frase: '«Todas las encuestas dicen que la mayoría está de acuerdo, así que es la medida correcta.»', correcta: 'mayoria', opciones: ['mayoria', 'causa', 'paja'],
        explica: 'Que algo sea popular no lo hace verdadero ni justo. La mayoría puede equivocarse, y la historia tiene muchos ejemplos.' },
      { frase: '«Desde que se aprobó la ley, aumentaron los robos. La ley es la culpable.»', correcta: 'causa', opciones: ['ventana', 'causa', 'hominem'],
        explica: 'Que algo pase después no prueba que sea su causa. Puede haber muchos otros factores; hacen falta datos que lo muestren.' },
      { frase: '«Si permitimos esta protesta, mañana van a tomar todas las escuelas y después el Congreso.»', correcta: 'pendiente', opciones: ['pendiente', 'dilema', 'mayoria'],
        explica: 'Se salta de un primer paso a una catástrofe sin mostrar por qué tendría que pasar.' },
      { frase: '«El gobierno regaló heladeras en el barrio: eso mueve la economía y es pura ganancia para todos.»', correcta: 'ventana', opciones: ['vosmas', 'ventana', 'generalizacion'],
        explica: 'Se ve la heladera regalada, pero no se ve quién la pagó ni qué se dejó de hacer con ese dinero. Puede ser una buena medida o no: hay que mirar las dos partes.' },
      { frase: '«Vi un video de un turista robado en el centro: la ciudad entera es peligrosísima.»', correcta: 'generalizacion', opciones: ['generalizacion', 'paja', 'miedo'],
        explica: 'Un caso, por impactante que sea, no alcanza para describir toda una ciudad. Hacen falta datos generales.' },
      { frase: '«Si no nos votan, sus hijos no van a tener futuro.»', correcta: 'miedo', opciones: ['miedo', 'hominem', 'causa'],
        explica: 'No da ninguna razón: solo busca asustar para que no se piense en las propuestas.' },
    ],
  },

  docente: [
    'Clase 1 — Reglas del debate y «La ventana rota»: practicar «lo que se ve y lo que no se ve» con un caso.',
    'Clase 2 — «Rebelión en la granja» y «La servidumbre voluntaria»: señales de alerta autoritaria con los ejemplos históricos.',
    'Clase 3 — Casos de «Lo que se ve y lo que no se ve» en grupos: cada grupo defiende y critica la misma medida.',
    'Clase 4 — Detector de falacias: buscar falacias en discursos o publicaciones reales de distintos sectores (tantas de un lado como del otro).',
    'Cuidados: no pedir que nadie diga a quién vota; si un alumno nombra a un político, aplicar la misma vara a los de todos los sectores; corregir argumentos, no opiniones; el objetivo es que piensen por su cuenta, no que lleguen a una conclusión determinada.',
  ],
};

if (typeof module !== 'undefined') module.exports = { POLITICA };
