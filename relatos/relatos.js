/**
 * relatos/relatos.js
 * Contenido de «Relatos para pensar»: mitos, cuentos y anécdotas contados en versión propia,
 * con lo que enseñan. Lectura distendida: no hay preguntas, puntaje ni progreso
 * (no usa Firebase). Lo muestra relatos/relato.html (?r=<id>).
 *
 * Cada relato: id, categoria (agrupa la lista: Mitos, Leyendas, Parábolas y fábulas, Cuentos,
 * Anécdotas de filósofos, Para creer en vos, Para los días difíciles; esta última muestra además un
 * recuadro de ayuda), titulo, subtitulo, icono (solo decorativo), origen (de dónde viene),
 * narracion (párrafos), ensenanzas ({titulo, texto}), frase (para llevarte), autorFrase (opcional,
 * solo si la frase es una cita segura) y fuente.
 * Los textos son texto plano (la página los pone con textContent).
 *
 * Versión: v1.5.0 (2026-12-23) — 4 relatos nuevos (más cercanos y con protagonistas mujeres): la leyenda del
 *   Kakuy y el Coquena (Leyendas del NOA), Hipatia de Alejandría (Anécdotas de filósofos) y Sor Juana y las ganas
 *   de saber (Para creer en vos); ANIMOS: «¿Cómo estás hoy?» (lo que siente el lector → relatos sugeridos)
 * v1.4.0 (2026-12-23) — «Recorrido interior» (RECORRIDO: 4 etapas con su brújula y 16 relatos en orden)
 *   y 4 textos nuevos para completarlo: Heráclito y el río, Séneca y el tiempo (Anécdotas de filósofos), La casa
 *   de huéspedes de Rumi y los aforismos de Tagore (categoría nueva «Poemas y frases»)
 * v1.3.0 (2026-12-23) — categoría «Para creer en vos» (pedido del docente: autoestima de alumnas y
 *   alumnos callados y aplicados): el patito feo, Sócrates y el oráculo, Epicteto y la voz de adentro y la falla
 *   del tapiz
 * v1.2.0 (2026-12-23) — categoría «Para los días difíciles» (pedido del docente: relatos para
 *   alumnas y alumnos que pasan un mal momento): la vasija agrietada, el árbol de los problemas, los clavos
 *   en la cerca, el principito y el zorro, el albatros, el kintsugi, Viktor Frankl y el anciano y el algarrobo
 * v1.1.0 (2026-12-23) — 12 relatos más, de la recopilación del docente: Ícaro, Narciso y Eco,
 *   los dos lobos, el hilo rojo, el elefante encadenado, el valor del anillo, la rana hervida, el águila
 *   y la gallina, las plumas al viento, la camisa del hombre feliz, la abeja haragana y el espejo chino;
 *   campo `categoria` y `autorFrase` (opcional)
 * v1.0.0 (2026-12-23) — prototipo con Giges, Midas y Diógenes.
 */

const RELATOS = [
  {
    id: 'giges',
    categoria: 'Mitos',
    titulo: 'El anillo de Giges',
    subtitulo: '¿Serías justo si nadie pudiera verte?',
    icono: '💍',
    origen: 'Mito griego que cuenta Platón en la «República»',
    narracion: [
      'Hace mucho tiempo, en el reino de Lidia, vivía un pastor llamado Giges. Cuidaba los rebaños del rey y llevaba una vida tranquila, sin lujos ni ambiciones.',
      'Un día, mientras sus ovejas pastaban, se desató una tormenta terrible. La tierra tembló con tanta fuerza que se abrió una grieta enorme justo donde él estaba. Cuando todo se calmó, Giges, lleno de curiosidad, bajó por la abertura.',
      'Allá abajo encontró cosas asombrosas. Entre ellas había un caballo de bronce, hueco, con pequeñas puertas a los costados. Se asomó por una de ellas y vio adentro el cuerpo de un hombre muerto, más grande que cualquier persona. No tenía nada encima, salvo un anillo de oro en una mano. Giges se lo sacó, se lo puso y volvió a la superficie.',
      'Pocos días después, los pastores se reunieron, como todos los meses, para informar al rey sobre el estado de los rebaños. Giges estaba sentado entre ellos, jugando distraído con el anillo. En un momento giró la piedra del anillo hacia la palma de su mano… y algo extraño pasó: los demás empezaron a hablar de él como si se hubiera ido. ¡Se había vuelto invisible!',
      'Asustado, giró la piedra hacia afuera y volvió a ser visible. Lo intentó otra vez, y otra más. Siempre pasaba lo mismo: con la piedra hacia adentro nadie lo veía; con la piedra hacia afuera, aparecía de nuevo.',
      'Ese día Giges entendió que tenía un poder enorme: podía hacer cualquier cosa sin que nadie se enterara y sin recibir ningún castigo. Y no tardó en usarlo. Consiguió que lo enviaran como mensajero al palacio, sedujo a la reina, con su ayuda mató al rey y se quedó con el trono de Lidia.',
      'En la «República» de Platón, este mito lo cuenta Glaucón, un joven ateniense, para desafiar a Sócrates. Glaucón propone imaginar dos anillos iguales: uno para una persona justa y otro para una injusta. Según él, al final las dos harían lo mismo: robar, mentir y aprovecharse, porque nadie sería capaz de resistir un poder así. Y concluye que nadie es justo porque quiere, sino por miedo a que lo descubran.',
      'Sócrates no está de acuerdo, y dedica casi todo el libro a responderle. Para él, la injusticia daña primero a quien la comete, aunque nadie lo vea nunca: lo vuelve esclavo de sus deseos y lo desordena por dentro. Una persona justa, en cambio, vive en armonía consigo misma, y eso vale más que cualquier trono.'
    ],
    ensenanzas: [
      { titulo: 'Lo que hacés cuando nadie te ve',
        texto: 'El anillo es una prueba de carácter. Es fácil portarse bien cuando hay alguien mirando; lo que muestra quiénes somos de verdad es lo que hacemos cuando estamos seguros de que nadie se va a enterar.' },
      { titulo: 'Ser justo no es lo mismo que parecer justo',
        texto: 'Glaucón separa dos cosas: la fama de buena persona y la bondad real. Alguien puede cuidar mucho su imagen y, a escondidas, hacer lo contrario. Platón invita a buscar lo segundo: ser, no solo parecer.' },
      { titulo: 'La injusticia daña primero por dentro',
        texto: 'Para Sócrates, quien hace daño a escondidas paga un precio aunque nunca lo castiguen: pierde la paz, vive pendiente de que no lo descubran y termina gobernado por lo que desea. La justicia, en cambio, es como la salud del alma.' },
      { titulo: 'Los anillos de hoy',
        texto: 'Hoy no hace falta un anillo mágico: un perfil anónimo, un mensaje sin firma o una prueba sin control también nos vuelven «invisibles». El mito sigue haciendo la misma pregunta: ¿qué hacemos con ese poder?' }
    ],
    frase: 'Lo que hacés cuando nadie te mira dice quién sos.',
    fuente: 'Platón, «República», libro II (359c-360d). Versión propia para la app.'
  },
  {
    id: 'midas',
    categoria: 'Mitos',
    titulo: 'El rey Midas y el toque de oro',
    subtitulo: 'Cuando lo que deseás se vuelve una trampa',
    icono: '👑',
    origen: 'Mito griego que cuenta Ovidio en las «Metamorfosis»',
    narracion: [
      'En Frigia, una tierra de Asia Menor, reinaba Midas, un rey muy rico que nunca estaba conforme con lo que tenía.',
      'Un día, unos campesinos encontraron a un anciano perdido en los campos, medio dormido después de una fiesta. Lo ataron con guirnaldas de flores y se lo llevaron al rey. Midas lo reconoció enseguida: era Sileno, el viejo maestro de Dioniso, el dios del vino. Lo recibió con honores, organizó banquetes en su nombre durante diez días y después lo llevó de vuelta junto al dios.',
      'Dioniso, feliz de recuperar a su maestro, le ofreció a Midas un premio: le concedería lo que pidiera. El rey no lo pensó dos veces: «Que todo lo que toque se convierta en oro». El dios se lo concedió, aunque le dio pena que no hubiera pedido algo mejor.',
      'Midas volvió a su palacio sin poder creer su suerte. Tocó la rama de un árbol y se volvió de oro. Levantó una piedra del suelo: oro. Arrancó unas espigas de trigo y una manzana: oro puro y brillante. Tocó las columnas de su casa y empezaron a brillar. Se lavó las manos y el agua le corría entre los dedos como oro líquido. Se sentía el hombre más feliz del mundo.',
      'Entonces sus sirvientes le sirvieron la comida. Midas tomó un pedazo de pan y, apenas lo tocó, se endureció. Intentó morder la carne, y entre sus dientes se transformó en una lámina dorada. Quiso beber vino, y le pasó por la garganta oro derretido.',
      'Rodeado de riquezas, el rey no podía comer ni beber. Era el hombre más rico de la tierra y, al mismo tiempo, el más pobre: tenía hambre, tenía sed, y empezó a odiar lo mismo que tanto había deseado. (Siglos después, otras versiones agregaron que su hija corrió a abrazarlo y quedó convertida en una estatua de oro.)',
      'Desesperado, levantó los brazos al cielo y le pidió perdón a Dioniso. El dios tuvo compasión y le indicó que fuera hasta el nacimiento del río Pactolo y se lavara allí, para dejar en el agua aquel poder. Midas obedeció: el don pasó al río, y desde entonces, cuentan, sus arenas arrastran pepitas de oro.',
      'Dicen que, desde ese día, Midas no quiso saber nada más con las riquezas. Se fue a vivir al campo y aprendió a disfrutar de las cosas simples.'
    ],
    ensenanzas: [
      { titulo: 'Confundir los medios con los fines',
        texto: 'El oro sirve para conseguir otras cosas: comida, abrigo, una vida tranquila. Midas lo convirtió en lo más importante, y por eso se quedó sin lo que de verdad necesitaba. Pasa algo parecido cuando el dinero, las cosas o los «me gusta» dejan de ser un medio y se vuelven la meta.' },
      { titulo: 'La riqueza no es la felicidad',
        texto: 'Aristóteles se acuerda de Midas en la «Política»: dice que es extraña una riqueza con la que alguien puede morirse de hambre. Para él, la riqueza es solo una herramienta para vivir bien; la felicidad está en otra parte: en vivir de acuerdo con lo mejor de nosotros, con amigos y en comunidad.' },
      { titulo: 'Lo valioso no se puede comprar',
        texto: 'Un plato de comida, un vaso de agua, el abrazo de alguien que te quiere: nada de eso se volvió más valioso al convertirse en oro. Al revés, se perdió. El mito nos recuerda mirar lo que ya tenemos antes de desear siempre más.' },
      { titulo: 'Reconocer el error y cambiar',
        texto: 'Midas se equivocó, pero supo pedir ayuda y cambió de vida. Equivocarse es humano; lo importante es animarse a ver el error y empezar de nuevo, aunque eso signifique soltar algo que parecía un tesoro.' }
    ],
    frase: 'El oro sirve para vivir; nadie vive del oro.',
    fuente: 'Ovidio, «Metamorfosis», libro XI (85-145); Aristóteles, «Política», libro I (1257b). Versión propia para la app.'
  },
  {
    id: 'diogenes',
    categoria: 'Anécdotas de filósofos',
    titulo: 'Diógenes y Alejandro',
    subtitulo: 'El hombre que no necesitaba nada',
    icono: '🏺',
    origen: 'Anécdotas que cuentan Diógenes Laercio y Plutarco',
    narracion: [
      'Hace unos 2.400 años vivió en Grecia un filósofo muy particular: Diógenes, nacido en Sinope, una ciudad a orillas del mar Negro. Lo habían echado de su ciudad y llegó a Atenas sin nada. Allí decidió que no le hacía falta casi nada para vivir.',
      'Dormía en una gran tinaja de barro, junto a un templo. Todo lo que tenía era un manto, un bastón, una bolsa y un cuenco para beber. Un día vio a un chico tomar agua del río con las manos juntas. Diógenes sacó su cuenco, lo tiró lejos y dijo: «Un chico me ganó en sencillez».',
      'Le gustaba hacer pensar a la gente con gestos raros. Una vez lo vieron caminar por el mercado a pleno mediodía con una lámpara encendida. Cuando le preguntaron qué hacía, contestó: «Busco un hombre». Quería decir una persona de verdad, honesta, que viviera según lo que pensaba.',
      'Tampoco le tenía miedo a los grandes filósofos. Platón había definido al ser humano como «un animal de dos patas y sin plumas». Diógenes desplumó un gallo, entró con él en la escuela de Platón y lo mostró a todos: «¡Acá tienen al hombre de Platón!». Desde entonces, cuentan, Platón le agregó a su definición: «y de uñas anchas».',
      'Por su forma de vivir, sin vergüenza y sin lujos, lo apodaron «el perro» (en griego, kyon). De esa palabra viene el nombre de su escuela: los cínicos.',
      'Ya anciano, Diógenes vivía en Corinto. Allí llegó Alejandro Magno, el joven rey de Macedonia, que estaba a punto de conquistar medio mundo. Todos los sabios y políticos de la ciudad fueron a saludarlo. Todos menos Diógenes. Entonces Alejandro, curioso, fue a buscarlo.',
      'Lo encontró tirado al sol, tranquilo. El rey más poderoso de la tierra se paró frente a él y le dijo: «Soy Alejandro. Pedime lo que quieras y te lo daré». Diógenes lo miró apenas, desde el suelo, y le contestó: «Correte un poco, que me tapás el sol».',
      'Los acompañantes del rey se rieron y se burlaron del viejo. Pero Alejandro se quedó pensando y, mientras se iban, les dijo: «Si yo no fuera Alejandro, querría ser Diógenes». Según una antigua tradición, los dos murieron el mismo año: el que quería tenerlo todo y el que no necesitaba nada.'
    ],
    ensenanzas: [
      { titulo: 'Ser libre es necesitar poco',
        texto: 'Diógenes era pobre, pero nadie podía comprarlo ni manejarlo: no había nada que quisiera tanto como para venderse. Cuantas menos cosas necesitamos para estar bien, más libres somos.' },
      { titulo: 'El poder no puede dar lo que ya tenés',
        texto: 'El rey más poderoso le ofreció cualquier cosa, y lo único que Diógenes quería era el sol, que ya era suyo. Hay bienes que ningún poder puede regalar ni quitar: el sol, la calma, la amistad, la libertad de pensar.' },
      { titulo: 'Animarse a cuestionar lo «normal»',
        texto: 'Con la lámpara y el gallo, Diógenes hacía reír, pero sobre todo hacía pensar. No se trata de imitar sus provocaciones, sino su valentía para preguntar por qué hacemos lo que todos hacen.' },
      { titulo: 'La sencillez como forma de vida',
        texto: 'Hoy vivimos rodeados de publicidades que nos dicen que nos falta algo: el último celular, la ropa de moda. Diógenes nos invita a hacernos una pregunta simple antes de desear algo: ¿lo necesito de verdad?' }
    ],
    frase: 'Correte un poco, que me tapás el sol.',
    fuente: 'Diógenes Laercio, «Vidas de los filósofos ilustres», libro VI; Plutarco, «Vida de Alejandro», 14. Versión propia para la app.'
  },
  {
    id: 'icaro',
    categoria: 'Mitos',
    titulo: 'Ícaro y Dédalo',
    subtitulo: 'Ni tan bajo, ni tan alto',
    icono: '☀️',
    origen: 'Mito griego que cuenta Ovidio en las «Metamorfosis»',
    narracion: [
      'Dédalo era el inventor más ingenioso de Atenas. Trabajaba en la isla de Creta para el rey Minos, y había construido para él un laberinto tan enredado que nadie que entraba podía encontrar la salida. Pero el rey no lo dejaba irse: quería tenerlo siempre a su servicio, y hacía vigilar todos los barcos que salían de la isla.',
      'Dédalo extrañaba su tierra. Un día miró el cielo y pensó: «El rey puede cerrarme la tierra y el mar, pero el cielo está abierto. Por ahí nos vamos a ir».',
      'Empezó a juntar plumas de pájaros. Las ordenó de la más corta a la más larga, las ató con hilo por el medio y las pegó con cera por abajo, y las fue curvando hasta que parecieron alas de verdad. Su hijo Ícaro, que era un muchacho, jugaba a su lado: corría detrás de las plumas que se llevaba el viento y ablandaba la cera con el dedo, sin saber que estaba jugando con su propio destino.',
      'Cuando terminó, Dédalo se puso un par de alas, las movió y quedó flotando en el aire. Después le ató las otras a su hijo y le habló con cuidado: «Escuchame bien, Ícaro. Volá por el medio. Si vas muy bajo, el agua del mar va a mojar las plumas y te van a pesar. Si vas muy alto, el sol va a derretir la cera. Seguime a mí y no te apartes». Mientras le hablaba, le temblaban las manos y se le llenaban los ojos de lágrimas. Le dio un beso que iba a ser el último.',
      'Despegaron. Desde abajo, un pescador con su caña, un pastor apoyado en su bastón y un campesino en su arado los vieron pasar y quedaron con la boca abierta: pensaron que eran dioses. Fueron dejando atrás una isla, después otra y otra más.',
      'Entonces Ícaro empezó a disfrutar del vuelo. Se sentía libre, poderoso, feliz. Se olvidó de las palabras de su padre, dejó de seguirlo y, atraído por el cielo, subió cada vez más alto.',
      'El sol, tan cerca, ablandó la cera. Las plumas se soltaron una a una. Ícaro agitó los brazos, pero ya no tenía alas y el aire no lo sostenía. Gritó el nombre de su padre y cayó al mar, que desde entonces se llama mar Icario.',
      'Dédalo, desesperado, gritaba: «¡Ícaro! ¡Ícaro! ¿Dónde estás?». Hasta que vio las plumas flotando sobre las olas. Entonces maldijo su ingenio, buscó el cuerpo de su hijo y lo enterró en una isla cercana, que hoy lleva su nombre: Icaria.'
    ],
    ensenanzas: [
      { titulo: 'La virtud está en el medio',
        texto: 'Dédalo le pide a su hijo algo muy parecido a lo que siglos después enseñó Aristóteles: la virtud es un término medio entre dos extremos. Volar muy bajo es el miedo que no deja avanzar; volar muy alto es la temeridad que no mide el riesgo. La prudencia es encontrar la altura justa.' },
      { titulo: 'Escuchar a quien ya pasó por ahí',
        texto: 'Ícaro no cae por falta de alas, sino por no escuchar. No se trata de obedecer sin pensar, sino de tomar en serio la experiencia de quien conoce los peligros que nosotros todavía no vemos.' },
      { titulo: 'La euforia hace perder la medida',
        texto: 'Ícaro no quería caerse: se dejó llevar por lo bien que se sentía. Pasa lo mismo con la velocidad en una moto, el alcohol en una fiesta o un desafío viral: el momento de más entusiasmo es justo cuando más falta hace pensar.' },
      { titulo: 'El ingenio también necesita prudencia',
        texto: 'Dédalo inventó unas alas maravillosas, pero al final maldijo su propio invento. Cualquier técnica, de las alas a la tecnología de hoy, puede servir para liberarnos o para hacernos daño: depende de cómo la usemos.' }
    ],
    frase: 'Ni tan bajo que te hundas, ni tan alto que te quemes.',
    fuente: 'Ovidio, «Metamorfosis», libro VIII (183-235); Aristóteles, «Ética a Nicómaco», libro II. Versión propia para la app.'
  },
  {
    id: 'narciso',
    categoria: 'Mitos',
    titulo: 'Narciso y Eco',
    subtitulo: 'El joven que solo podía mirarse a sí mismo',
    icono: '🌼',
    origen: 'Mito griego que cuenta Ovidio en las «Metamorfosis»',
    narracion: [
      'Eco era una ninfa de los bosques a la que le encantaba hablar. Tanto hablaba que un día la diosa Hera, enojada porque Eco la había entretenido con su charla para que no descubriera un engaño, la castigó: desde entonces no pudo decir nada propio. Solo podía repetir las últimas palabras de lo que escuchaba.',
      'En esa misma región vivía Narciso, hijo de una ninfa y de un río. Cuando nació, su madre le preguntó al adivino Tiresias si su hijo viviría muchos años. El adivino contestó algo extraño: «Sí, si no llega a conocerse a sí mismo».',
      'Narciso creció y se volvió un joven tan hermoso que muchos se enamoraban de él. Pero él era orgulloso y despreciaba a todos: nadie le parecía suficiente.',
      'Un día, mientras cazaba ciervos en el bosque, Eco lo vio y se enamoró. Lo siguió a escondidas, con ganas de hablarle, pero no podía decir nada primero. Narciso se separó de sus compañeros y gritó: «¿Hay alguien acá?». «¡Acá!», respondió Eco. «¡Vení!», gritó él. «¡Vení!», repitió ella. «¡Encontrémonos!», dijo Narciso. «¡Encontrémonos!», contestó Eco feliz, y salió del bosque con los brazos abiertos para abrazarlo.',
      'Narciso se apartó con desprecio: «¡Sacá las manos! Prefiero morirme antes que ser tuyo». Y Eco, avergonzada, solo pudo repetir: «Ser tuyo». Se escondió en las cuevas y en las montañas, y de tanta tristeza se fue consumiendo hasta que de ella no quedó nada más que la voz. Por eso todavía hoy, en las montañas, la voz de Eco repite nuestras últimas palabras.',
      'Uno de los jóvenes despreciados por Narciso les pidió a los dioses: «Que él también ame y no pueda tener lo que ama». La diosa de la justicia, Némesis, lo escuchó.',
      'Un día de calor, Narciso llegó a una fuente de agua tan quieta y clara que parecía de plata. Se agachó para beber y vio en el agua un rostro hermosísimo. Se enamoró de inmediato. Intentó besarlo y abrazarlo, pero cada vez que tocaba el agua la imagen se deshacía. Se quedó ahí, sin comer y sin dormir, mirando. Hasta que por fin entendió: «¡Ese soy yo!». Y aun así no pudo dejar de mirarse.',
      'Así se fue apagando, junto a la fuente. Eco, que lo seguía queriendo, repetía con pena sus últimos suspiros: «¡Ay!», «Adiós». Cuando las ninfas fueron a buscar su cuerpo, no lo encontraron. En su lugar había nacido una flor amarilla y blanca, inclinada sobre el agua: el narciso.'
    ],
    ensenanzas: [
      { titulo: 'Conocerse no es admirarse',
        texto: 'En el templo de Delfos estaba escrito «Conocete a vos mismo», y Sócrates hizo de esa frase su tarea: examinar la propia vida, ver lo que hacemos bien y lo que hacemos mal. Narciso hace lo contrario: no se examina, se admira. Y quedarse atrapado en la propia imagen no es conocerse.' },
      { titulo: 'La cultura de la imagen',
        texto: 'Hoy tenemos más espejos que nunca: la cámara del celular, las fotos con filtros, los «me gusta». No está mal cuidar cómo nos vemos, pero el mito avisa del peligro de vivir pendientes de la propia imagen y de la mirada de los demás.' },
      { titulo: 'Escuchar al otro',
        texto: 'Narciso no escucha a nadie: para él los demás no valen nada. Una vida encerrada en uno mismo termina vacía. Los otros, con sus palabras y sus diferencias, son los que nos sacan del espejo.' },
      { titulo: 'No perder la propia voz',
        texto: 'Eco también deja una enseñanza: por querer tanto a alguien que no la quería, se fue borrando hasta ser solo una repetición. Ninguna relación ni ningún grupo vale que dejemos de pensar y de hablar con palabras propias.' }
    ],
    frase: 'Conocerse no es admirarse.',
    fuente: 'Ovidio, «Metamorfosis», libro III (339-510). Versión propia para la app.'
  },
  {
    id: 'dos_lobos',
    categoria: 'Leyendas',
    titulo: 'Los dos lobos',
    subtitulo: 'La pelea que llevamos adentro',
    icono: '🐺',
    origen: 'Relato popular; se suele atribuir a los cheroquis, pero su origen es incierto',
    narracion: [
      'Una noche, un chico volvió a su casa furioso. En la escuela, un compañero se había burlado de él delante de todos. Tiró la mochila en un rincón y, sin saludar, se sentó junto al fuego, donde estaba su abuelo.',
      '«Mañana me las va a pagar», dijo con los puños apretados. «Voy a hacer que todos se rían de él». El abuelo lo dejó hablar un rato, sin interrumpirlo. Después, mirando las llamas, le contestó despacio.',
      '«Yo también sentí mucha bronca en mi vida, contra gente que me lastimó y que ni siquiera se arrepentía. Y aprendí algo. Adentro de cada persona hay una pelea entre dos lobos. Uno es oscuro: es la ira, la envidia, el rencor, la soberbia, las ganas de venganza, la mentira. El otro es claro: es la alegría, la paz, la esperanza, la bondad, la humildad, la empatía, la verdad. Esa pelea pasa adentro mío, adentro tuyo y adentro de todos».',
      'El chico se quedó callado, pensando. El fuego crujía. Al fin levantó la mirada y preguntó: «¿Y cuál de los dos lobos gana?».',
      'El abuelo sonrió, le puso una mano en el hombro y le respondió: «El que vos alimentes».',
      'En algunas versiones, el abuelo agrega algo más: que no sirve hacer de cuenta que el lobo oscuro no existe, porque cuanto más lo escondemos, más hambre tiene. Hay que reconocerlo, escuchar lo que dice, porque muchas veces avisa que algo nos dolió. Pero no hay que dejarlo decidir.'
    ],
    ensenanzas: [
      { titulo: 'No elegimos lo que sentimos, pero sí qué alimentamos',
        texto: 'La bronca, la envidia o el miedo aparecen solos: son humanos. Lo que sí depende de nosotros es qué hacemos después: si les damos de comer con lo que pensamos, decimos y hacemos, o si alimentamos al otro lobo.' },
      { titulo: 'Nos hacemos con lo que repetimos',
        texto: 'Aristóteles enseñaba que nadie nace justo o valiente: nos volvemos justos haciendo cosas justas y valientes haciendo cosas valientes. Cada vez que elegimos, alimentamos un hábito. Con el tiempo, ese hábito es nuestro carácter.' },
      { titulo: 'Reconocer al lobo oscuro',
        texto: 'Negar el enojo no lo hace desaparecer. Ponerle nombre a lo que sentimos y hablarlo con alguien es la mejor forma de que no termine decidiendo por nosotros.' },
      { titulo: '¿Qué estás alimentando hoy?',
        texto: 'Lo que miramos, lo que escuchamos y las conversaciones que seguimos también alimentan a uno u otro lobo. Un video que se burla de alguien o un grupo que solo critica no son comida neutral.' }
    ],
    frase: 'Gana el lobo que alimentás.',
    fuente: 'Relato popular difundido en el siglo XX; Aristóteles, «Ética a Nicómaco», libro II. Versión propia para la app.'
  },
  {
    id: 'hilo_rojo',
    categoria: 'Leyendas',
    titulo: 'El hilo rojo',
    subtitulo: 'Lo que nos une a los demás',
    icono: '🧶',
    origen: 'Leyenda china (relato de la época de la dinastía Tang)',
    narracion: [
      'Una antigua creencia china dice que un hilo rojo invisible une a las personas que están destinadas a encontrarse. El hilo puede estirarse, enredarse o tensarse, pero nunca se corta. Los japoneses cuentan lo mismo, y dicen que el hilo va atado al dedo meñique.',
      'La historia más antigua sobre el hilo es la de un joven llamado Wei Gu, que quería casarse con una mujer de familia rica y poderosa. En uno de sus viajes llegó a una ciudad y se alojó en una posada. Antes del amanecer salió a caminar y encontró, sentado en las escaleras de un templo, a un anciano que leía un libro a la luz de la luna. A su lado tenía una bolsa llena de hilos rojos.',
      'Wei Gu, curioso, le preguntó qué leía. El anciano le contestó que era el libro de los matrimonios del mundo, y que su tarea era atar con esos hilos los tobillos de quienes iban a unirse. «Cuando el hilo ya está atado», le dijo, «no hay distancia, pobreza ni enemistad que pueda separarlos».',
      'Wei Gu le preguntó con quién iba a casarse él. El anciano lo llevó al mercado y le señaló a una anciana pobre que vendía verduras, con una nena de unos tres años en brazos. «Esa es tu futura esposa».',
      'Wei Gu se sintió ofendido: ¿él, casado con la hija de una verdulera pobre? Lleno de orgullo, le ordenó a un sirviente que atacara a la nena. El sirviente la hirió en la frente y huyó entre la gente. Wei Gu creyó que así había cambiado su destino.',
      'Pasaron catorce años. Wei Gu llegó a ser un funcionario importante y se casó con la hija de un gobernador, una joven hermosa y buena. Pero ella siempre llevaba una flor de papel pegada entre las cejas, y nunca se la sacaba. Un día, él le preguntó por qué.',
      'Ella le contó que en realidad era huérfana: el gobernador era su tío y la había adoptado. De muy chica la cuidaba una niñera pobre que vendía verduras en el mercado, y un día un desconocido la atacó y le dejó una cicatriz en la frente, que ella tapaba con la flor.',
      'Wei Gu se quedó helado. Le confesó todo, le pidió perdón, y desde entonces la quiso y la respetó todavía más. Cuando la gente de aquella ciudad conoció la historia, le cambió el nombre a la posada: la llamaron «la posada del compromiso».'
    ],
    ensenanzas: [
      { titulo: 'Estamos más unidos de lo que creemos',
        texto: 'Más allá del amor de pareja, la leyenda habla de algo más amplio: nuestras vidas están enlazadas con la de otras personas, aunque no lo veamos. Lo que hacemos a los demás termina, de algún modo, volviendo a nosotros.' },
      { titulo: 'El orgullo y el prejuicio',
        texto: 'Wei Gu desprecia a la nena solo por ser pobre, y ese desprecio lo lleva a hacer algo terrible. El prejuicio nos hace juzgar a una persona por su origen o por lo que tiene, sin conocerla.' },
      { titulo: 'La amistad, un bien necesario',
        texto: 'Aristóteles decía que nadie elegiría vivir sin amigos, aunque tuviera todos los demás bienes. Los vínculos que construimos, en la familia, con los amigos, en el curso, son de lo más valioso que tenemos: vale la pena cuidarlos.' },
      { titulo: 'Reparar el daño',
        texto: 'Wei Gu no puede borrar lo que hizo, pero sí puede reconocerlo, pedir perdón y cambiar. Asumir la propia culpa es difícil, pero es el primer paso para empezar de nuevo.' }
    ],
    frase: 'El hilo se estira, se enreda, pero no se corta.',
    fuente: 'Li Fuyan, «La posada del compromiso» (China, siglo IX); Aristóteles, «Ética a Nicómaco», libro VIII. Versión propia para la app.'
  },
  {
    id: 'kakuy',
    categoria: 'Leyendas',
    titulo: 'La leyenda del Kakuy',
    subtitulo: 'Las palabras que llegan tarde',
    icono: '🦉',
    origen: 'Leyenda de Santiago del Estero y Tucumán',
    narracion: [
      'En los montes de Santiago del Estero y de Tucumán, cuando cae la noche, a veces se escucha un grito largo y triste que parece de una persona: «¡Turay! ¡Turay!». Los abuelos explican que es el kakuy, un pájaro gris que de día se queda quieto en las ramas, tan parecido a un tronco seco que casi nadie lo ve. Y cuentan de dónde viene su llanto.',
      'Hace mucho tiempo, en un rancho en medio del monte, vivían dos hermanos que se habían quedado solos. El hermano era bueno y trabajador: salía temprano a buscar leña, cazaba, juntaba algarroba y volvía cansado, pero siempre con algo rico para compartir. La hermana, en cambio, lo trataba con desprecio. No le agradecía nada, se burlaba de él y le contestaba de mala manera.',
      'Un día el hermano volvió del monte con sed y con hambre, y le pidió un poco de agua. Ella, sin levantarse, le dijo que se la buscara solo. Otro día él le trajo un panal de miel silvestre, que había sacado con mucho esfuerzo y con picaduras en las manos. Ella lo tiró al suelo y lo pisó. Así pasaron los meses: él seguía cuidándola, y ella seguía hiriéndolo.',
      'Hasta que una tarde el hermano, cansado de tanta crueldad, la invitó a buscar miel en lo alto de un quebracho. La ayudó a subir hasta las ramas más altas y, mientras ella buscaba el panal, él bajó cortando las ramas una por una. Cuando la hermana quiso bajar, ya no pudo. Él se fue sin mirar atrás.',
      'Llegó la noche. La hermana tuvo miedo, frío y una soledad que nunca había sentido. Llamó a su hermano una y otra vez, y recién entonces se dio cuenta de todo lo que él había hecho por ella. Mientras lloraba, sus pies se volvieron garras, sus brazos se cubrieron de plumas y su voz se transformó en un grito.',
      'Desde entonces, la hermana convertida en kakuy recorre los montes en la oscuridad, llamando a su hermano con la palabra que nunca le había dicho con cariño: «¡Turay! ¡Turay!», que en quichua quiere decir «¡hermano!». La leyenda cuenta que todavía lo busca, para pedirle perdón.'
    ],
    ensenanzas: [
      { titulo: 'Valorar a tiempo',
        texto: 'La hermana se dio cuenta de lo que tenía cuando lo perdió. A veces las personas que más nos cuidan son las que menos valoramos, justamente porque siempre están. Un «gracias» dicho hoy vale más que mil lamentos después.' },
      { titulo: 'El desprecio también lastima',
        texto: 'No hace falta pegar para hacer daño. Burlarse, ignorar o tratar mal todos los días va dejando heridas que no se ven. Y como en el relato de las plumas al viento, las palabras dichas no se pueden juntar de nuevo.' },
      { titulo: 'La venganza no arregla nada',
        texto: 'El hermano tenía razones para estar cansado, pero su venganza dejó dos tristezas en lugar de una. Cuando alguien nos trata mal, tenemos derecho a ponerle un límite y a alejarnos, sin convertirnos en lo que nos lastimó.' },
      { titulo: 'Pedir perdón cuando todavía se puede',
        texto: 'El kakuy llora porque ya no puede decir lo que siente. Si le debés una disculpa a alguien, todavía estás a tiempo: pedir perdón no te hace menos, te libera.' }
    ],
    frase: 'No esperes a perder a alguien para decirle que lo querés.',
    fuente: 'Leyenda tradicional del noroeste argentino (Santiago del Estero y Tucumán), con muchas versiones; el kakuy es el ave que también se conoce como urutaú. Versión propia para la app.'
  },
  {
    id: 'coquena',
    categoria: 'Leyendas',
    titulo: 'El Coquena, cuidador de la Puna',
    subtitulo: 'Tomar solo lo necesario',
    icono: '🦙',
    origen: 'Leyenda de la Puna (Jujuy, Salta y Catamarca)',
    narracion: [
      'En la Puna, allá arriba en los cerros del norte argentino, donde el aire es finito y el viento corta la cara, los pastores cuentan que las vicuñas, las llamas y los guanacos tienen un cuidador. Lo llaman Coquena. Dicen que es un hombrecito petiso, vestido con ropa de lana de vicuña y un sombrero de ala ancha, que masca coca y camina sin hacer ruido.',
      'Casi nadie lo vio de cerca. Algunos aseguran haberlo divisado de noche, arreando tropas de vicuñas cargadas con bolsitas de plata y oro de las minas escondidas de la montaña. Otros dicen que se aparece de golpe, en medio de la niebla, y que desaparece igual de rápido. Pero todos están de acuerdo en algo: el Coquena no perdona a quien maltrata a sus animales.',
      'Cuentan que hubo un cazador que subía a los cerros a matar vicuñas para vender sus cueros. No le alcanzaba con una o dos: mataba todas las que podía, aunque fueran crías o madres preñadas, y dejaba la carne tirada para los cóndores. Los pastores le advirtieron que no hiciera eso, que el cerro tiene dueño. Él se rió. Una tarde subió con su rifle y nunca más bajó. Solo encontraron su sombrero, junto a unas huellas pequeñitas que se perdían en las piedras.',
      'También cuentan de una chica pastora, muy pobre, que cuidaba unas pocas llamas de su familia. Una noche de tormenta se le escaparon y, aunque tenía frío y miedo, salió a buscarlas por los cerros, llamándolas por su nombre. Ya de madrugada, agotada, se sentó a llorar sobre una piedra. Entonces sintió que alguien le tocaba el hombro. Era un hombrecito con ropa de lana, que sin decir nada le señaló una quebrada.',
      'Ahí estaban sus llamas, todas sanas. Y entre ellas había una más, joven y fuerte, que no era suya. Cuando la chica se dio vuelta para agradecer, el hombrecito ya no estaba. Desde ese día su rebaño creció año tras año, y nunca le faltó qué comer.',
      'Por eso, cuentan, en la Puna los cazadores toman solo lo que necesitan, y los pastores tratan bien a sus animales. Porque el Coquena siempre está mirando.'
    ],
    ensenanzas: [
      { titulo: 'Lo suficiente',
        texto: 'El cazador no cazaba para comer, sino para tener cada vez más. La leyenda enseña algo que los pueblos andinos saben desde hace siglos: la naturaleza da lo necesario, pero no alcanza para la codicia. Igual que en el mito de Midas, querer todo termina dejándonos sin nada.' },
      { titulo: 'Cuidar a quien no puede defenderse',
        texto: 'Las vicuñas no pueden reclamar. El Coquena aparece justamente para defender a los que no tienen voz. Cómo tratamos a los más débiles, animales o personas, dice mucho de quiénes somos.' },
      { titulo: 'El esfuerzo que nadie ve',
        texto: 'La pastora salió a buscar sus llamas en la tormenta, sin que nadie la obligara ni la mirara. Esa responsabilidad silenciosa, la de cuidar lo que se nos confió, es una forma de grandeza que no necesita aplausos.' },
      { titulo: 'La sabiduría de nuestra tierra',
        texto: 'Las leyendas del norte argentino guardan una ética profunda: respeto por la Pachamama, reciprocidad y medida. No hace falta ir lejos para encontrar enseñanzas de vida: muchas veces están en lo que contaban nuestros abuelos.' }
    ],
    frase: 'La tierra da lo necesario para todos, pero no alcanza para la codicia de uno.',
    fuente: 'Leyenda tradicional de la Puna argentina (Jujuy, Salta y Catamarca), recogida en muchas versiones por la tradición oral. Versión propia para la app.'
  },
  {
    id: 'elefante',
    categoria: 'Parábolas y fábulas',
    titulo: 'El elefante encadenado',
    subtitulo: 'Cuando lo que nos ata es un recuerdo',
    icono: '🐘',
    origen: 'Parábola popular, difundida por el escritor argentino Jorge Bucay',
    narracion: [
      'Cuando era chico, a Tomás le encantaban los circos, y lo que más le gustaba eran los animales. Su preferido era el elefante: enorme, pesadísimo, con una fuerza capaz de arrancar un árbol de raíz. En la función hacía equilibrio sobre una pelota, levantaba a los payasos con la trompa y hacía temblar el piso con cada paso.',
      'Pero después de la función, Tomás descubrió algo que lo dejó pensando. Detrás de la carpa, el elefante quedaba atado con una cadena a una estaca de madera clavada apenas unos centímetros en la tierra. Era una estaca chiquita, casi ridícula al lado de semejante animal. Con un solo tirón, el elefante podía arrancarla y escaparse. Pero no lo hacía. Se quedaba quieto, tranquilo, al lado de la estaca.',
      '«¿Por qué no se escapa?», les preguntó a los grandes. Su papá le dijo que el elefante estaba amaestrado. «Y si está amaestrado», preguntó Tomás, «¿para qué lo atan?». Nadie le supo contestar. Con el tiempo, Tomás se olvidó del asunto.',
      'Muchos años después, ya grande, conoció a una persona que sí sabía la respuesta.',
      'El elefante no se escapa porque estuvo atado a una estaca parecida desde que era muy, muy chiquito. Cuando era un bebé, el elefantito tiraba con todas sus fuerzas para soltarse. Empujaba, tironeaba, se cansaba, dormía y al otro día volvía a intentarlo. Pero la estaca era demasiado fuerte para él.',
      'Hasta que un día, agotado, aceptó que no podía. Dejó de intentarlo.',
      'El elefante enorme que vemos en el circo no se escapa porque cree que no puede. Lleva grabado el recuerdo de aquella impotencia que sintió de chico. Y lo más triste es que nunca más volvió a ponerlo a prueba. Nunca más probó su fuerza.'
    ],
    ensenanzas: [
      { titulo: 'Las estacas invisibles',
        texto: '«No sirvo para la matemática», «no soy de hablar en público», «a mí estas cosas no me salen». Muchas de esas frases nacieron de una mala experiencia de cuando éramos más chicos, y las seguimos creyendo aunque ya crecimos y tenemos otra fuerza.' },
      { titulo: 'Atreverse a pensar por uno mismo',
        texto: 'Kant decía que muchas personas siguen siendo «menores de edad» toda la vida, no porque no puedan pensar solas, sino por pereza y por cobardía. Su consejo: ¡atrevete a usar tu propia razón! Revisar lo que creemos de nosotros mismos es parte de ese coraje.' },
      { titulo: 'No somos lo que nos pasó',
        texto: 'Sartre pensaba que lo importante no es lo que hicieron de nosotros, sino lo que hacemos nosotros con eso. El pasado explica muchas cosas, pero no decide por nosotros: siempre se puede volver a tirar de la cadena.' },
      { titulo: 'No le pongas estacas a los demás',
        texto: 'Los apodos, las burlas y las etiquetas («el burro del curso», «la que nunca habla») también son estacas. Cuidemos lo que les decimos a los otros, sobre todo a los más chicos.' }
    ],
    frase: 'Quizás la estaca que te ata ya no tiene fuerza: probá la tuya.',
    fuente: 'Parábola popular (versión difundida en «Déjame que te cuente», de Jorge Bucay); Kant, «¿Qué es la Ilustración?» (1784). Versión propia para la app.'
  },
  {
    id: 'anillo',
    categoria: 'Parábolas y fábulas',
    titulo: 'El verdadero valor del anillo',
    subtitulo: 'No dejes que te tase cualquiera',
    icono: '💎',
    origen: 'Cuento tradicional, difundido por el escritor argentino Jorge Bucay',
    narracion: [
      'Un joven fue a ver a un maestro, con la cabeza baja. «Vengo porque me siento tan poca cosa que no tengo ganas de hacer nada», le dijo. «Todos me dicen que no sirvo, que soy torpe, que no hago nada bien. ¿Qué puedo hacer para que me valoren más?».',
      'El maestro, sin mirarlo, le contestó: «Lo siento, muchacho, pero ahora no puedo ayudarte. Tengo que resolver un problema mío. Si vos me ayudás primero, quizás después pueda ayudarte yo». El joven, un poco desilusionado, aceptó.',
      'El maestro se sacó un anillo del dedo meñique y se lo dio. «Andá al mercado y vendé este anillo, porque tengo que pagar una deuda. Tratá de conseguir lo más que puedas, pero no aceptes menos de una moneda de oro».',
      'El joven fue al mercado y empezó a ofrecer el anillo a los comerciantes. Lo miraban con algo de interés, pero cuando escuchaban «una moneda de oro», algunos se reían y otros le daban vuelta la cara. Un viejito le explicó con amabilidad que una moneda de oro era demasiado por ese anillo. Alguien le ofreció una moneda de plata y unas de cobre, pero el joven tenía la orden de no aceptar menos de una de oro, y la rechazó.',
      'Después de ofrecerlo a más de cien personas, volvió abatido a la casa del maestro. «Lo siento», le dijo. «No pude conseguir lo que me pidió. Quizás me habrían dado dos o tres monedas de plata, pero no creo que pueda engañar a nadie sobre el valor del anillo».',
      '«Eso que dijiste es muy importante», contestó el maestro sonriendo. «Primero tenemos que conocer el verdadero valor del anillo. Andá a ver al joyero. ¿Quién mejor que él para saberlo? Preguntale cuánto da, pero no se lo vendas».',
      'El joyero examinó el anillo a la luz de una lámpara, lo miró con su lupa, lo pesó y dijo: «Decile a tu maestro que, si quiere venderlo ya, no puedo darle más de cincuenta y ocho monedas de oro». «¡Cincuenta y ocho!», exclamó el joven. «Sí», contestó el joyero. «Con tiempo, quizás podría conseguir setenta. Pero si la venta es urgente…».',
      'El joven corrió emocionado a contarle al maestro. «Sentate», le dijo el maestro después de escucharlo. «Vos sos como este anillo: una joya valiosa y única. Y como tal, solo puede valorarte un verdadero experto. ¿Por qué andás por la vida pretendiendo que cualquiera descubra tu verdadero valor?». Y diciendo esto, volvió a ponerse el anillo en el dedo meñique.'
    ],
    ensenanzas: [
      { titulo: 'Tu valor no depende de lo que opinan otros',
        texto: 'Los comerciantes del mercado no sabían de joyas, y por eso no veían el valor del anillo. Muchas veces las personas que nos desvalorizan simplemente no saben mirar, o no nos conocen.' },
      { titulo: 'Las personas tienen dignidad, no precio',
        texto: 'Kant distinguía entre las cosas, que tienen un precio y pueden cambiarse por otras, y las personas, que tienen dignidad: un valor que no se puede medir ni reemplazar. Nadie, ni siquiera el mejor joyero, puede ponerle precio a una persona.' },
      { titulo: 'Elegir a quién escuchar',
        texto: 'No todas las opiniones valen lo mismo. Las personas que nos conocen de verdad y nos quieren bien, una amiga, un familiar, un buen profesor, suelen ver en nosotros lo que otros no ven. Vale la pena escucharlas más.' },
      { titulo: 'También somos tasadores',
        texto: 'El cuento tiene otra cara: nosotros también miramos y opinamos sobre los demás. ¿Con qué ojos lo hacemos? ¿Con los del comerciante apurado o con los del joyero que se toma su tiempo para ver?' }
    ],
    frase: 'No dejes que te tase cualquiera.',
    fuente: 'Cuento tradicional (versión difundida en «Déjame que te cuente», de Jorge Bucay); Kant, «Fundamentación de la metafísica de las costumbres» (1785). Versión propia para la app.'
  },
  {
    id: 'rana',
    categoria: 'Parábolas y fábulas',
    titulo: 'La rana hervida',
    subtitulo: 'Lo que nos daña de a poco',
    icono: '🐸',
    origen: 'Fábula moderna de origen popular',
    narracion: [
      'Imaginá una olla grande llena de agua fría, y adentro una rana que nada tranquila de un lado a otro. Alguien prende el fuego, muy bajito.',
      'Al principio el agua se entibia, y a la rana le resulta agradable. «Qué rico», piensa, y sigue nadando, cómoda, como en una pileta en verano.',
      'La temperatura sigue subiendo, despacito. El agua ya está un poco caliente. A la rana le cuesta un poco más nadar y se cansa, pero no se asusta: se queda quieta un rato y se acostumbra. «No es para tanto», piensa.',
      'El agua sigue calentándose. Ahora está realmente caliente, y a la rana empieza a molestarle. Pero ya está debilitada, y usa sus fuerzas en aguantar y adaptarse. «Ya va a pasar», se dice.',
      'Cuando por fin el agua quema y la rana se decide a saltar para salir de la olla, ya no tiene fuerzas. Termina hervida.',
      'Lo curioso es que, si a la misma rana la hubieran tirado de golpe en el agua hirviendo, habría pegado un salto inmediato y se habría salvado. Lo que la perdió no fue el calor, sino que llegó de a poco.',
      'Una aclaración: es una fábula, no un experimento. Los biólogos explican que una rana real salta en cuanto el agua se pone demasiado caliente. Pero la imagen se hizo famosa porque describe muy bien algo que nos pasa a las personas.'
    ],
    ensenanzas: [
      { titulo: 'Acostumbrarse a lo que hace mal',
        texto: 'Una relación que maltrata de a poco, un grupo en el que las burlas suben de tono, un consumo que empieza con poquito: los cambios lentos casi no se notan, y por eso nos acostumbramos a cosas que de golpe nunca aceptaríamos.' },
      { titulo: 'Salir a tiempo',
        texto: 'La rana gasta su energía en aguantar, y cuando quiere saltar ya no puede. A veces lo más inteligente no es adaptarse, sino darse cuenta a tiempo de que algo no está bien, pedir ayuda y salir.' },
      { titulo: 'Los hábitos nos forman',
        texto: 'Aristóteles decía que el carácter se forma con lo que repetimos. Eso sirve para lo bueno, pero también para lo malo: lo que se repite de a poco termina siendo parte de nosotros sin que nos demos cuenta.' },
      { titulo: 'Lo que se vuelve «normal»',
        texto: 'También a las sociedades les pasa: una injusticia que se repite todos los días puede empezar a parecer normal. Hacerse preguntas, como hace la filosofía, es una forma de sentir el calor del agua.' }
    ],
    frase: 'Que algo sea costumbre no quiere decir que esté bien.',
    fuente: 'Fábula popular; Aristóteles, «Ética a Nicómaco», libro II. Versión propia para la app.'
  },
  {
    id: 'aguila',
    categoria: 'Parábolas y fábulas',
    titulo: 'El águila y la gallina',
    subtitulo: 'Lo que podés llegar a ser',
    icono: '🦅',
    origen: 'Fábula africana atribuida a James Aggrey (Ghana)',
    narracion: [
      'Un campesino salió una mañana al monte a buscar leña y encontró, caído en el suelo, un pichón de águila. Se lo llevó a su casa y lo puso en el gallinero, con las gallinas.',
      'El aguilucho creció entre las gallinas. Comía el maíz que les tiraban, picoteaba el suelo buscando gusanos, cacareaba a su manera y, cuando quería subir al palo del gallinero, aleteaba torpemente, como las demás. Nunca volaba más alto que un par de metros. Creía que era una gallina.',
      'Pasaron cinco años. Un día visitó la casa un naturalista, que conocía mucho de aves. Al ver el gallinero se quedó mirando y dijo: «Ese pájaro no es una gallina. Es un águila». «Era un águila», contestó el campesino. «Pero la crie como gallina, y ahora es una gallina, aunque sus alas midan casi dos metros». «No», insistió el naturalista. «Tiene corazón de águila. Algún día va a volar».',
      'Decidieron hacer una prueba. El naturalista tomó al águila, la levantó con los brazos y le dijo: «Sos un águila. Pertenecés al cielo, no a la tierra. ¡Abrí las alas y volá!». El águila miró a las gallinas que comían maíz en el suelo y saltó a picotear con ellas.',
      'Al día siguiente, el naturalista subió con ella al techo de la casa y le repitió: «Sos un águila. ¡Volá!». Pero el águila volvió a ver a las gallinas allá abajo y bajó de un salto con ellas. El campesino se reía: «Ya le dije: es una gallina».',
      'El naturalista pidió una última oportunidad. Al otro día, muy temprano, llevó al águila lejos del gallinero, hasta lo alto de una montaña. El sol estaba saliendo y doraba los picos. La levantó hacia el cielo y le dijo: «Sos un águila. Volá».',
      'El águila miró a su alrededor. Tembló, como si sintiera algo nuevo. No vio ninguna gallina. Miró el sol, sintió el viento de la montaña en las plumas… y de golpe abrió sus enormes alas, soltó un grito y se elevó, cada vez más alto, hasta perderse en el cielo. Nunca más volvió al gallinero.'
    ],
    ensenanzas: [
      { titulo: 'Somos más de lo que ya somos',
        texto: 'Aristóteles hablaba de potencia y acto: cada ser tiene capacidades que todavía no se ven (potencia) y que se desarrollan si encuentran las condiciones (acto). El águila siempre tuvo alas; le faltaba descubrirlas.' },
      { titulo: 'El lugar donde crecemos nos forma',
        texto: 'El águila creyó ser gallina porque eso era todo lo que conocía. El entorno nos enseña mucho, pero a veces también nos achica: nos hace creer que no podemos ir más allá de lo que vimos siempre.' },
      { titulo: 'Alguien que crea en vos',
        texto: 'El naturalista no se rindió después de dos fracasos. A veces hace falta una persona, un profesor, una amiga, un familiar, que vea en nosotros lo que nosotros todavía no vemos. Y nosotros podemos ser esa persona para otros.' },
      { titulo: 'Animarse a salir del gallinero',
        texto: 'El águila voló cuando la llevaron lejos de lo conocido. Estudiar algo nuevo, mudarse, probar otro camino da miedo, pero a veces es la única forma de descubrir para qué tenemos alas. No se trata de despreciar a las gallinas, sino de ser lo que cada uno es.' }
    ],
    frase: 'No te conformes con picotear el suelo si naciste para volar.',
    fuente: 'Fábula atribuida a James Aggrey (Ghana, década de 1920), contada también por Anthony de Mello y Leonardo Boff; Aristóteles, «Metafísica», libro IX. Versión propia para la app.'
  },
  {
    id: 'plumas',
    categoria: 'Parábolas y fábulas',
    titulo: 'Las plumas al viento',
    subtitulo: 'Las palabras no se pueden juntar',
    icono: '🪶',
    origen: 'Cuento tradicional judío',
    narracion: [
      'En un pueblo pequeño, un hombre escuchó un comentario sobre un vecino: decían que el vecino se quedaba con dinero que no era suyo. No sabía si era cierto, pero le pareció una historia interesante y se la contó a un amigo. El amigo se la contó a su esposa, la esposa a sus hermanas, y en pocos días todo el pueblo hablaba de lo mismo.',
      'El vecino empezó a notar que la gente le daba vuelta la cara. Los clientes dejaron de comprarle y en la plaza se callaban cuando él pasaba. Al final perdió su trabajo.',
      'Tiempo después se supo la verdad: el rumor era falso. El vecino era un hombre honrado. El que había empezado el chisme se sintió muy mal y fue a ver al sabio del pueblo. «Hice algo terrible», le dijo. «¿Cómo puedo reparar el daño?».',
      'El sabio lo escuchó y le dijo: «Andá a tu casa, buscá una almohada de plumas, llevala a la plaza, abrila y desparramá todas las plumas al viento. Después volvé».',
      'Al hombre le pareció un pedido raro, pero lo hizo. Abrió la almohada en la plaza y el viento se llevó las plumas en un segundo. Volvió con el sabio, aliviado: «Listo, ya está».',
      '«Ahora viene la segunda parte», le dijo el sabio. «Volvé a la plaza y juntá todas las plumas, hasta la última, y metelas otra vez en la almohada».',
      '«¡Pero eso es imposible!», protestó el hombre. «El viento las llevó por todo el pueblo. Algunas estarán sobre los techos, otras en el río, otras quién sabe dónde».',
      '«Así es», le respondió el sabio. «Lo mismo pasa con las palabras. Podés pedir perdón, y está muy bien que lo hagas. Pero nunca vas a poder juntar todas las palabras que soltaste ni todo el daño que hicieron».'
    ],
    ensenanzas: [
      { titulo: 'Las palabras no vuelven',
        texto: 'Un chisme, una captura de pantalla, un audio reenviado o una noticia falsa en el grupo del curso funcionan como las plumas: una vez que salen, se desparraman y nadie puede juntarlas.' },
      { titulo: 'Opinar no es saber',
        texto: 'Platón distinguía la opinión, lo que se dice y se repite sin pruebas, del saber, que busca razones. El hombre del cuento no sabía si el rumor era cierto: solo lo repitió. Antes de contar algo sobre alguien, preguntate si sabés que es verdad.' },
      { titulo: 'El que reenvía también es responsable',
        texto: 'El rumor no lo destruyó solo el primero que habló: lo hicieron todos los que lo pasaron. Cada vez que reenviamos algo, soplamos un poco más el viento.' },
      { titulo: 'Reparar lo que se pueda',
        texto: 'Aunque las plumas no se puedan juntar, siempre se puede hacer algo: pedir perdón, decir la verdad en el mismo lugar donde se dijo la mentira, defender a quien fue dañado.' }
    ],
    frase: 'Antes de soltar una palabra, pensá si vas a poder juntarla.',
    fuente: 'Cuento tradicional judío (atribuido a sabios jasídicos de Europa del Este); Platón, «República», libros V-VII. Versión propia para la app.'
  },
  {
    id: 'camisa',
    categoria: 'Cuentos',
    titulo: 'La camisa del hombre feliz',
    subtitulo: 'Lo que no se puede comprar',
    icono: '👕',
    origen: 'Cuento popular, atribuido a León Tolstói',
    narracion: [
      'Había una vez un rey muy poderoso que se enfermó de una tristeza tan profunda que no podía levantarse de la cama. No comía, no dormía y nada lo alegraba. Los mejores médicos del reino lo revisaron, probaron remedios y tratamientos, pero ninguno sirvió.',
      'Un día llegó al palacio un sabio anciano. Observó al rey un largo rato y dijo: «Hay una sola cura. El rey se va a sanar si duerme una noche con la camisa de un hombre feliz».',
      'Enseguida el rey mandó a sus mensajeros a recorrer el reino. «Busquen a un hombre feliz y tráiganme su camisa. Páguenle lo que pida».',
      'Los mensajeros fueron primero a ver a un noble riquísimo, dueño de tierras y palacios. «¿Usted es feliz?», le preguntaron. «¿Cómo voy a ser feliz?», contestó. «Vivo con miedo de perder lo que tengo». Fueron a ver a un comerciante: tampoco, siempre quería ganar más. Un general famoso les dijo que no podía ser feliz mientras otro general tuviera más medallas que él. Un artista se quejó de que nadie entendía sus obras. Incluso el hijo del rey confesó que no era feliz: estaba aburrido de todo.',
      'Pasaron semanas. Los mensajeros recorrieron ciudades y pueblos, y en cada casa encontraban una queja, una envidia, un miedo o un deseo sin cumplir. Volvían al palacio con las manos vacías.',
      'Una tarde, cuando ya volvían sin esperanzas, pasaron junto a un campo y escucharon a alguien que cantaba. Era un campesino que acababa de terminar su trabajo y descansaba junto a su choza. Lo oyeron decir: «Terminé mi trabajo, comí, tengo a los míos cerca y ahora me voy a dormir. ¿Qué más puedo pedir?».',
      'Los mensajeros se acercaron, emocionados. «¿Vos sos feliz?», le preguntaron. «Sí, soy feliz», contestó el campesino, tranquilo. «Entonces te damos todo el oro que quieras a cambio de tu camisa».',
      'El campesino se largó a reír. Los mensajeros lo miraron mejor y, a la luz del atardecer, se dieron cuenta: el hombre feliz no tenía camisa.'
    ],
    ensenanzas: [
      { titulo: 'La felicidad no se compra ni se presta',
        texto: 'El rey pensó que podía comprar la felicidad de otro, como compraba todo. Pero la felicidad no es un objeto que se pueda pasar de mano en mano: tiene que ver con cómo vive cada uno.' },
      { titulo: 'Necesitar poco',
        texto: 'Epicuro enseñaba que la felicidad está en cosas simples: no sufrir por deseos sin fin, tener amigos, vivir con tranquilidad. El campesino no tiene camisa, pero tiene trabajo, descanso, a los suyos y la paz de no desear más de lo que necesita.' },
      { titulo: 'El problema de compararse',
        texto: 'El general no es feliz porque otro tiene más medallas. Cuando medimos nuestra vida por lo que tienen los demás, siempre nos va a faltar algo. Lo mismo pasa hoy con las vidas «perfectas» que vemos en las redes.' },
      { titulo: 'Agradecer lo que tenemos',
        texto: 'El campesino agradece lo que ya tiene: un día de trabajo terminado, comida, compañía. La gratitud no es conformismo: es saber ver lo bueno que ya está en nuestra vida.' }
    ],
    frase: 'Lo que buscás quizás no se compra.',
    fuente: 'Cuento popular, atribuido a León Tolstói (Italo Calvino recoge una versión italiana en sus «Cuentos populares italianos»); Epicuro, «Carta a Meneceo». Versión propia para la app.'
  },
  {
    id: 'abeja',
    categoria: 'Cuentos',
    titulo: 'La abeja haragana',
    subtitulo: 'El trabajo de todos nos hace fuertes',
    icono: '🐝',
    origen: 'Cuento de Horacio Quiroga, de «Cuentos de la selva» (1918)',
    narracion: [
      'En una colmena de la selva de Misiones vivía una abeja que no quería trabajar. Recorría los árboles uno por uno, tomaba el jugo de las flores y, en vez de convertirlo en miel, se lo tomaba ella. Volaba todo el día de acá para allá, al sol, mientras sus compañeras trabajaban sin parar.',
      'En la puerta de toda colmena hay abejas que hacen de guardianas y no dejan entrar a los bichos extraños. Una tarde, cuando la haragana volvía, la detuvieron: «Compañera, es necesario que trabajes. Todas las abejas tenemos que trabajar». «Yo ando todo el día volando y me canso mucho», respondió. «No es cuestión de que te canses mucho, sino de que trabajes un poco. Es la primera advertencia».',
      'Al día siguiente pasó lo mismo, y las guardianas le dieron la segunda advertencia. Al tercer día le dijeron: «Mañana no vas a entrar». Pero la abeja no cambió. A la tarde siguiente se levantó un viento frío, y cuando quiso entrar a la colmena, las guardianas le cerraron el paso: «No, acá no entra nadie que no trabaje».',
      'Con las alas mojadas por la lluvia que empezaba y entumecida por el frío, la abeja se arrastró hasta un tronco y cayó rodando por un agujero, hasta el fondo de una caverna oscura. Allí la esperaba una culebra verde, que la miró con ojos brillantes. «¿Así que sos una abeja haragana? Te voy a comer».',
      '«¿Por qué querés comerme?», preguntó la abeja, temblando. «¿Porque sos más fuerte que yo?». «No», contestó la culebra, «sino porque sos menos inteligente». La abeja propuso entonces una prueba: «Veamos quién es más inteligente. Si gano yo, me dejás quedarme hasta mañana». La culebra aceptó, segura de ganar. Tomó una semilla y, con la cola, la hizo bailar como un trompo durante un largo rato. «A ver si hacés eso», le dijo.',
      '«Yo no puedo hacer bailar una semilla», respondió la abeja, «pero puedo desaparecer». Junto a la cueva crecía una plantita cuyas hojas se cierran cuando las tocan. La abeja se pegó a una hoja, la tocó, y la hoja se cerró sobre ella y la escondió. La culebra la buscó por todos lados, cada vez más furiosa, y no la encontró. Tuvo que cumplir su palabra.',
      'Fue la noche más larga de la vida de la abeja: el frío, la oscuridad, el miedo a que la culebra se arrepintiera. Al amanecer salió volando y llegó llorando a la colmena. Las guardianas la dejaron pasar sin decirle nada, porque comprendieron que volvía cambiada.',
      'Desde ese día fue la abeja que más trabajó. Y cuando ya era vieja, les contó a las abejas jóvenes que la rodeaban: «Usé mi inteligencia una sola vez, para salvar mi vida, y no la habría necesitado si hubiera trabajado como todas. Me cansaba tanto volando de acá para allá como trabajando. Lo que me faltaba era la noción del deber, que aprendí aquella noche».'
    ],
    ensenanzas: [
      { titulo: 'Vivimos en comunidad',
        texto: 'Aristóteles decía que el ser humano es un «animal político»: no puede vivir bien solo, sino en comunidad. Como en la colmena, lo que tenemos (la escuela, el barrio, el país) existe porque muchos ponen su parte.' },
      { titulo: 'La noción del deber',
        texto: 'La abeja no aprende por miedo al castigo, sino porque entiende que su tarea importa. Kant decía que lo que hace buena una acción es hacerla por deber: porque es lo correcto, no solo porque nos conviene o nos obligan.' },
      { titulo: 'La inteligencia no alcanza',
        texto: 'La abeja era astuta y se salvó, pero esa astucia no le habría hecho falta si hubiera hecho su parte. Ser «vivo» no reemplaza al esfuerzo.' },
      { titulo: 'El trabajo en grupo',
        texto: 'En un trabajo práctico, siempre se nota quién no hizo nada. Las advertencias de las guardianas son oportunidades para cambiar a tiempo, antes de quedarse afuera.' }
    ],
    frase: 'No es nuestra inteligencia, sino nuestro trabajo de todos, lo que nos hace tan fuertes.',
    autorFrase: 'Horacio Quiroga',
    fuente: 'Horacio Quiroga, «La abeja haragana», en «Cuentos de la selva» (1918), obra de dominio público; Aristóteles, «Política», libro I; Kant, «Fundamentación de la metafísica de las costumbres». Versión propia para la app.'
  },
  {
    id: 'espejo',
    categoria: 'Cuentos',
    titulo: 'El espejo chino',
    subtitulo: 'Cada uno ve lo que lleva adentro',
    icono: '🪞',
    origen: 'Cuento popular chino (hay versiones japonesas y coreanas)',
    narracion: [
      'Hace mucho tiempo, en una aldea de China donde nadie había visto nunca un espejo, vivía un campesino con su esposa y su madre. Un día, el campesino viajó a la ciudad para vender su cosecha.',
      'Recorriendo el mercado, vio un objeto que no conocía: una placa redonda de metal pulido. Se acercó, la miró… y se quedó sin aire. Ahí estaba la cara de su padre, que había muerto hacía años. Era igual: los mismos ojos, la misma nariz, las mismas arrugas en la frente. El campesino no sabía que se parecía tanto a su padre.',
      'Emocionado, compró el objeto, lo envolvió con cuidado y, al volver a su casa, lo guardó en un baúl. Todas las mañanas, antes de salir al campo, abría el baúl a escondidas y saludaba a su padre.',
      'Su esposa empezó a sospechar. ¿Qué miraba su marido todos los días, tan en secreto? Una tarde, mientras él trabajaba, abrió el baúl, sacó el objeto, lo miró… y vio a una mujer. Una mujer joven, que la miraba con cara de enojo.',
      'Cuando el campesino volvió, ella lo esperaba furiosa: «¡Tenés escondida a otra mujer en el baúl!». «¡Pero si es mi padre!», respondió él, sin entender nada. «¡Es una mujer!», gritaba ella. «¡Es mi padre!», gritaba él.',
      'Con los gritos llegó la madre del campesino. «¿Qué pasa?». Le contaron todo, y ella tomó el objeto para ver quién tenía razón. Lo miró un rato y dijo, tranquila: «No se peleen más, hijos. Es una vieja arrugada. No hay por qué preocuparse».',
      'Como seguían sin ponerse de acuerdo, llevaron el objeto al templo, para que el monje decidiera. El monje, con la cabeza afeitada, lo miró con atención y sentenció: «Ya pueden quedarse tranquilos. La persona que estaba en el baúl se arrepintió de lo que hizo y se hizo monje».'
    ],
    ensenanzas: [
      { titulo: 'Cada uno ve el mundo desde lo que es',
        texto: 'Todos miran el mismo espejo y cada uno ve algo distinto. Filósofos como Kant pensaron que nunca conocemos las cosas tal como son en sí mismas, sino tal como nos aparecen a nosotros. Por eso dos personas pueden mirar lo mismo y ver otra cosa.' },
      { titulo: 'Los miedos deforman lo que vemos',
        texto: 'La esposa ve una rival porque tiene miedo de perder a su marido. Muchas veces nuestras sospechas y prejuicios dicen más de nosotros que de lo que estamos mirando.' },
      { titulo: 'Preguntar antes de acusar',
        texto: 'Toda la pelea se habría resuelto con una conversación tranquila y un poco de curiosidad: «¿Qué es esto? ¿Qué ves vos?». Escuchar al otro es el primer paso para entendernos.' },
      { titulo: 'Lo que criticamos en otros',
        texto: 'El espejo devuelve nuestra propia cara. A veces lo que más nos molesta de los demás es un reflejo de algo nuestro. Conocerse a uno mismo, como pedía Sócrates, también ayuda a juzgar mejor a los otros.' }
    ],
    frase: 'Antes de acusar, fijate si no estás mirando un espejo.',
    fuente: 'Cuento popular chino, con versiones en Japón y Corea; Kant, «Crítica de la razón pura». Versión propia para la app.'
  },
  {
    id: 'rumi',
    categoria: 'Poemas y frases',
    titulo: 'La casa de huéspedes',
    subtitulo: 'Lo que sentís viene a decirte algo',
    icono: '🚪',
    origen: 'Poema de Rumi (siglo XIII), contado en versión libre',
    narracion: [
      'Yalal al-Din Rumi nació hace unos ochocientos años en Balj, en lo que hoy es Afganistán. De chico tuvo que dejar su tierra con su familia, que huía de la invasión de los mongoles, y después de muchos viajes se instaló en Konya, en la actual Turquía. Fue maestro, poeta y místico. Hoy sus poemas se leen en todo el mundo, y es uno de los poetas más traducidos de la historia.',
      'En uno de sus poemas, Rumi compara a cada persona con una casa de huéspedes, de esas posadas antiguas donde todos los días llegan viajeros distintos.',
      'Cada mañana, dice, golpea la puerta alguien nuevo. Un día llega la alegría. Otro día, la tristeza. A veces se presenta un enojo, una envidia, una vergüenza. Y de vez en cuando aparece un visitante inesperado: una idea, un darse cuenta de algo, que llega de golpe y nos cambia la mirada.',
      'El consejo de Rumi es sorprendente: recibilos a todos. No cierres la puerta ni a los huéspedes que no te gustan. Aunque llegue una multitud de penas que entre como un viento fuerte y te deje la casa desordenada y vacía, tratá a cada visitante con respeto. Quizás está haciendo lugar para algo nuevo que todavía no ves.',
      'Al pensamiento oscuro, a la vergüenza, al rencor, Rumi propone salir a recibirlos a la puerta, invitarlos a pasar y escuchar qué vienen a decir. Porque cada uno trae un mensaje.',
      'Y algo más: los huéspedes no se quedan para siempre. Así como llegaron, un día se van. La casa sigue en pie, y mañana golpeará la puerta alguien distinto.'
    ],
    ensenanzas: [
      { titulo: 'Las emociones son visitas, no dueñas de casa',
        texto: 'La tristeza o el enojo no son lo que vos sos: son algo que te pasa, que llega y que en algún momento se va. Sentir no te define; te atraviesa.' },
      { titulo: 'No hace falta echar lo que sentís',
        texto: 'Muchas veces queremos sacarnos de encima una emoción a la fuerza, o hacer de cuenta que no está. Rumi propone otra cosa: reconocerla, darle lugar y escucharla. A veces la tristeza avisa que algo nos importa mucho.' },
      { titulo: 'Recibir no es obedecer',
        texto: 'Escuchar al huésped no quiere decir dejarlo decidir todo. Como en el relato de los dos lobos, podemos reconocer el enojo sin darle de comer. Y si una visita pesada no se va por más que pasen los días, es momento de pedir ayuda: no hace falta atenderla sola o solo.' },
      { titulo: 'Tratarte con hospitalidad',
        texto: 'Rumi pide tratar a cada huésped con respeto. Eso incluye tratarte con respeto a vos: con la misma paciencia con que recibirías a alguien querido que llega cansado a tu casa.' }
    ],
    frase: 'Cada emoción es un huésped: escuchala, pero no le des las llaves de la casa.',
    fuente: 'Yalal al-Din Rumi, «Masnavi», libro V (el poema conocido como «La casa de huéspedes»). Versión libre propia, en prosa, a partir del sentido del poema.'
  },
  {
    id: 'tagore',
    categoria: 'Poemas y frases',
    titulo: 'Los pájaros perdidos de Tagore',
    subtitulo: 'Frases pequeñas para mirar de nuevo',
    icono: '🐦',
    origen: 'Aforismos de Rabindranath Tagore (1861-1941), traducidos para la app',
    narracion: [
      'Rabindranath Tagore nació en Calcuta, en la India, en una familia enorme: era el menor de trece hijos. No le gustaba la escuela tradicional, donde se aprendía de memoria y con miedo, y de grande fundó su propia escuela en Santiniketan, donde las clases se daban al aire libre, bajo los árboles.',
      'Fue poeta, músico, pintor y educador. Escribió más de dos mil canciones, y dos de ellas son hoy los himnos nacionales de la India y de Bangladés. En 1913 recibió el Premio Nobel de Literatura: fue el primer autor no europeo en ganarlo.',
      'En 1924 viajó a la Argentina. Llegó enfermo y se quedó casi dos meses en San Isidro, en la casa de la escritora Victoria Ocampo, mirando el río desde una barranca. Allí escribió muchos poemas.',
      'Tagore escribió también frases muy cortas, como semillas, que reunió en un libro llamado «Pájaros perdidos». Acá van algunas, traducidas para la app.',
      '«Si llorás porque se fue el sol, las lágrimas no te van a dejar ver las estrellas».',
      '«El pájaro quisiera ser una nube. La nube quisiera ser un pájaro».',
      '«El hombre se mete en la multitud ruidosa para tapar el grito de su propio silencio».',
      '«No digas "es de mañana" y la despaches con un nombre de ayer. Mirala por primera vez, como a un recién nacido que todavía no tiene nombre».',
      '«El que quiere hacer el bien golpea la puerta; el que ama la encuentra abierta».',
      'Y en otro libro, «Luciérnagas», escribió: «La mariposa no cuenta meses sino momentos, y le alcanza el tiempo».'
    ],
    ensenanzas: [
      { titulo: 'Lo que todavía está',
        texto: 'Cuando perdemos algo, es natural estar tristes. Tagore no dice que no llores: dice que no dejes de mirar el cielo, porque además de lo que se fue, hay cosas que siguen brillando.' },
      { titulo: 'Dejar de compararse',
        texto: 'El pájaro envidia a la nube y la nube al pájaro. Muchas veces queremos ser otra persona, sin ver que alguien quizás quisiera ser como nosotros. Cada uno tiene su propia forma de estar en el cielo.' },
      { titulo: 'El silencio propio',
        texto: 'A veces buscamos ruido, pantallas o gente para no escuchar lo que nos pasa por dentro. Tagore invita a no tenerle miedo al propio silencio: ahí también hay algo nuestro que vale la pena escuchar.' },
      { titulo: 'Dejar huella desde el cariño',
        texto: 'Para Tagore, el bien que nace del cariño encuentra las puertas abiertas. No hace falta hacer cosas enormes para dejar huella: alcanza con cuidar de verdad a las personas que tenemos cerca, momento a momento, como la mariposa.' }
    ],
    frase: 'La mariposa no cuenta meses sino momentos, y le alcanza el tiempo.',
    autorFrase: 'Rabindranath Tagore',
    fuente: 'Rabindranath Tagore, «Pájaros perdidos» (1916) y «Luciérnagas» (1928), obras de dominio público; traducción propia para la app.'
  },
  {
    id: 'heraclito',
    categoria: 'Anécdotas de filósofos',
    titulo: 'Heráclito y el río',
    subtitulo: 'Nada es para siempre, tampoco vos',
    icono: '🏞️',
    origen: 'Vida y frases de Heráclito de Éfeso (siglos VI y V a. C.)',
    narracion: [
      'Heráclito vivió hace unos dos mil quinientos años en Éfeso, una ciudad griega a orillas del mar, en lo que hoy es Turquía. Venía de una familia noble, y le correspondía un título importante en la ciudad, pero se lo cedió a su hermano: prefería dedicarse a pensar.',
      'Era un hombre solitario y de pocas palabras. Hablaba de un modo tan difícil de entender que lo apodaron «el Oscuro». Se cuenta que un día los ciudadanos lo encontraron en el templo de Artemisa jugando a los dados con unos chicos. Al ver que lo miraban asombrados, les dijo: «¿De qué se sorprenden? ¿No es mejor hacer esto que andar haciendo política con ustedes?».',
      'Escribió un libro que se perdió. Solo conocemos algunas frases que otros autores copiaron. Una de ellas se volvió famosa: «No es posible bañarse dos veces en el mismo río».',
      'Imaginá que volvés al río donde jugabas de chico. Parece el mismo: las mismas piedras, la misma orilla. Pero el agua que te moja hoy no es la de entonces: aquella ya pasó, y esta también va a pasar. Y vos tampoco sos el mismo chico o la misma chica: creciste, aprendiste, cambiaste. Dos cosas que fluyen se encuentran por un momento.',
      'Para Heráclito, todo en el mundo es así: cambio, movimiento, tensión entre opuestos. El día se vuelve noche y la noche se vuelve día; lo frío se calienta y lo caliente se enfría. Y en medio de ese cambio hay un orden, que él llamaba «logos».',
      'Otras frases suyas parecen escritas para hoy: «El camino hacia arriba y el camino hacia abajo son uno y el mismo». «El carácter de una persona es su destino». Y una muy breve, que resume su vida: «Me busqué a mí mismo».'
    ],
    ensenanzas: [
      { titulo: 'Tampoco el mal momento es para siempre',
        texto: 'Si todo fluye, también fluye lo que hoy duele. Cuando estamos mal, parece que va a ser así siempre. El río de Heráclito recuerda que el agua sigue corriendo, aunque hoy no lo notemos.' },
      { titulo: 'No sos quien eras',
        texto: 'Lo que hiciste o te pasó hace un año no te define para siempre. Vos también sos un río: cambiás, aprendés, te transformás. Nadie puede bañarse dos veces en la misma persona que sos.' },
      { titulo: 'Los desvíos también son camino',
        texto: '«El camino hacia arriba y hacia abajo es el mismo». Las caídas, los errores y los cambios de rumbo no son tiempo perdido: forman parte del mismo camino que nos lleva a ser quienes somos.' },
      { titulo: 'El carácter se hace',
        texto: 'Si el carácter es nuestro destino, entonces el destino no está escrito de antemano: se va formando con lo que elegimos día a día. Buscarse a uno mismo, como Heráclito, es una tarea de toda la vida.' }
    ],
    frase: 'No es posible bañarse dos veces en el mismo río.',
    autorFrase: 'Heráclito',
    fuente: 'Heráclito, fragmentos B 91, B 60, B 119 y B 101 (numeración de Diels-Kranz); la anécdota de los dados y la cesión del título, en Diógenes Laercio, «Vidas de los filósofos ilustres», libro IX. Versión propia para la app.'
  },
  {
    id: 'seneca',
    categoria: 'Anécdotas de filósofos',
    titulo: 'Séneca y el tiempo',
    subtitulo: 'Lo único que es de verdad tuyo',
    icono: '⏳',
    origen: 'Cartas y libros de Séneca (siglo I)',
    narracion: [
      'Lucio Anneo Séneca nació en Córdoba, en Hispania (la actual España), cuando ese territorio era parte del Imperio romano. Fue a Roma de joven y llegó a ser uno de los hombres más importantes de su tiempo: abogado, senador, escritor y maestro del joven emperador Nerón. Pero sobre todo fue un filósofo estoico.',
      'Ya mayor, Séneca le escribía cartas a un amigo más joven, Lucilio, que tenía un cargo importante y vivía lleno de ocupaciones. La primera carta empieza con un consejo directo: «Hacé así, querido Lucilio: reclamate a vos mismo».',
      'Y le explica: «Algunos momentos nos los arrancan, otros nos los roban, y otros se nos escapan. Pero la pérdida más vergonzosa es la que ocurre por descuido. Mirá bien y vas a ver que una gran parte de la vida se nos va haciendo cosas que no valen la pena, otra gran parte sin hacer nada, y toda la vida haciendo otra cosa que lo que tendríamos que hacer».',
      'Más adelante agrega: «Todas las cosas, Lucilio, son ajenas; solo el tiempo es nuestro». Y advierte: «Mientras dejamos la vida para más adelante, la vida pasa».',
      'En otro libro, «Sobre la brevedad de la vida», Séneca discute con quienes se quejan de que la vida es corta. «No es que tengamos poco tiempo», escribe, «sino que perdemos mucho. La vida es bastante larga si se sabe usar».',
      'Séneca también pensaba que el tiempo vivido con otros vale doble. En otra carta le dice a Lucilio que busque la compañía de personas que lo hagan mejor, y que él pueda hacer mejores a otros, porque «mientras enseñamos, aprendemos».'
    ],
    ensenanzas: [
      { titulo: 'El tiempo es lo más tuyo que tenés',
        texto: 'Las cosas se compran, se prestan y se pierden. El tiempo no se recupera. Por eso Séneca dice que es lo único verdaderamente nuestro, y que vale la pena cuidarlo como un tesoro.' },
      { titulo: 'No dejar la vida para después',
        texto: '«Cuando termine la escuela», «cuando tenga plata», «cuando sea grande». Está bien tener planes, pero la vida también es ahora: hoy también se puede disfrutar, aprender y querer.' },
      { titulo: 'Usar bien el tiempo no es llenarlo de tareas',
        texto: 'Séneca no pide producir todo el día. Descansar, jugar, mirar el cielo o charlar con una amiga no es tiempo perdido: es vida. Lo que se pierde es el tiempo que se va sin que nos demos cuenta, por ejemplo deslizando el dedo por una pantalla sin ganas.' },
      { titulo: 'El tiempo compartido deja huella',
        texto: '«Mientras enseñamos, aprendemos». El tiempo que dedicamos a otros, a ayudar a un compañero, a escuchar a alguien, no se pierde: se multiplica, y es una de las formas más claras de dejar huella.' }
    ],
    frase: 'No es que tengamos poco tiempo: es que perdemos mucho.',
    autorFrase: 'Séneca',
    fuente: 'Séneca, «Cartas a Lucilio» 1 y 7, y «Sobre la brevedad de la vida» 1, obras de dominio público; traducción propia para la app.'
  },
  {
    id: 'hipatia',
    categoria: 'Anécdotas de filósofos',
    titulo: 'Hipatia de Alejandría',
    subtitulo: 'Enseñar en voz alta',
    icono: '📐',
    origen: 'Vida de Hipatia de Alejandría (siglos IV y V)',
    narracion: [
      'Hace unos mil seiscientos años, Alejandría, en Egipto, era una de las ciudades más grandes del mundo. Tenía un puerto enorme, un faro famoso y una tradición de sabios y bibliotecas. Allí creció Hipatia, hija de Teón, un matemático y astrónomo que le enseñó desde chica a calcular, a observar el cielo y a hacerse preguntas.',
      'Hipatia llegó a saber más que su padre. Estudió geometría, astronomía y filosofía, y escribió comentarios sobre los libros más difíciles de su época, como los de Diofanto sobre los números y los de Apolonio sobre las curvas que hoy llamamos cónicas. Pero lo que más la hizo famosa fue su manera de enseñar.',
      'En una época en la que casi ninguna mujer podía estudiar, Hipatia daba clases a las que iban jóvenes de lugares lejanos. Se ponía el manto sencillo de los filósofos y, según cuentan, a veces caminaba por el centro de la ciudad explicando las ideas de Platón y de Aristóteles a cualquiera que quisiera escucharla. Su casa estaba siempre llena de alumnos.',
      'Uno de ellos, Sinesio, que después fue obispo en otra ciudad, le siguió escribiendo cartas toda la vida. En ellas la llamaba «madre, hermana, maestra y benefactora», le pedía consejo y le consultaba cómo construir instrumentos para estudiar los astros. Los alumnos de Hipatia tenían creencias distintas, pero en sus clases todos podían pensar juntos.',
      'Las autoridades de la ciudad la respetaban y le pedían opinión. Pero Alejandría vivía tiempos violentos, con peleas por el poder entre los gobernantes y los grupos religiosos. En el año 415, en medio de esas luchas, una multitud enfurecida la atacó en la calle y la mató. Su muerte conmovió a toda la región.',
      'Hoy un cráter de la Luna y un asteroide llevan su nombre. Y en internet circulan muchas frases atribuidas a ella, como «Defendé tu derecho a pensar». Pero los historiadores advierten que esas frases fueron inventadas mucho después: de Hipatia no se conserva ningún escrito con frases así. Lo que sí sabemos es lo que hizo.'
    ],
    ensenanzas: [
      { titulo: 'Ocupar el lugar que te corresponde',
        texto: 'Hipatia enseñó en un mundo que no esperaba que una mujer lo hiciera. No pidió permiso para ser inteligente. Si alguna vez sentiste que tus ideas no valen porque nadie espera que las tengas, su historia dice lo contrario.' },
      { titulo: 'Compartir lo que sabés',
        texto: 'Hipatia no guardaba el conocimiento para ella: lo enseñaba en la calle, a quien quisiera. Saber algo y explicárselo a un compañero es una de las formas más lindas de aprender y de ayudar.' },
      { titulo: 'Pensar juntos aunque pensemos distinto',
        texto: 'En sus clases se encontraban personas de creencias diferentes que la respetaban por igual. La filosofía puede ser un lugar donde dialogar sin pelear, algo muy necesario cuando alrededor hay violencia y odio.' },
      { titulo: 'Desconfiar de las frases lindas',
        texto: 'Que haya frases falsas de Hipatia en internet es una lección en sí misma: no todo lo que se comparte es verdad, aunque suene bien. Preguntar «¿de dónde sale esto?» es un gesto filosófico, y a ella seguramente le habría gustado.' }
    ],
    frase: 'Lo que aprendés y compartís no te lo puede quitar nadie.',
    fuente: 'Sócrates Escolástico, «Historia eclesiástica» VII 15; Sinesio de Cirene, «Cartas» (10, 15, 16 y otras); Damascio, «Vida de Isidoro» (fragmentos) y la enciclopedia bizantina «Suda». La frase final es propia: las que circulan atribuidas a Hipatia no aparecen en las fuentes antiguas. Versión propia para la app.'
  },
  {
    id: 'patito',
    categoria: 'Para creer en vos',
    titulo: 'El patito feo',
    subtitulo: 'No eras un error',
    icono: '🦢',
    origen: 'Cuento de Hans Christian Andersen (1843)',
    narracion: [
      'Era verano en el campo. Junto a un viejo castillo, entre las hojas grandes de un estanque, una pata empollaba sus huevos. Uno a uno fueron naciendo los patitos, amarillos y chiquitos. Pero el huevo más grande tardaba. Cuando por fin se rompió, salió un patito enorme, gris y desgarbado, distinto a todos.',
      '«Qué feo es», pensó la pata. Pero al otro día lo llevó al agua y vio que nadaba muy bien, mejor que sus hermanos. «Es mío», dijo, «y no es tan feo si se lo mira bien».',
      'En el corral, sin embargo, nadie lo miraba bien. Los patos lo mordían, las gallinas lo picoteaban, la chica que les daba de comer lo apartaba con el pie. Hasta sus hermanos le decían: «¡Ojalá te agarre el gato!». Y un día su propia madre suspiró: «Ojalá estuvieras lejos de acá».',
      'Entonces el patito se escapó. Llegó a la casa de una anciana que vivía con un gato y una gallina, que se creían lo más importante del mundo. «¿Sabés poner huevos?», le preguntó la gallina. «No». «¿Sabés arquear el lomo y ronronear?», le preguntó el gato. «No». El patito les contó que lo que más le gustaba era nadar y sumergirse en el agua fresca. «¡Qué tontería!», le dijeron. «Nadie entiende eso». Y el patito se fue otra vez.',
      'Un atardecer de otoño vio pasar en lo alto una bandada de aves blancas, hermosísimas, de cuellos largos, que volaban hacia tierras cálidas. Sintió por ellas algo que no sabía explicar, como si las conociera. Pero enseguida pensó que alguien como él nunca podría estar a su lado.',
      'El invierno fue largo y duro. El patito pasó frío, hambre y soledad entre los juncos del pantano. Sería demasiado triste contar todo lo que sufrió.',
      'Cuando volvió la primavera, sintió que sus alas estaban más fuertes. Voló hasta un jardín y allí vio a tres de aquellas aves blancas nadando en el lago. Decidió acercarse, aunque estaba seguro de que lo iban a rechazar. Bajó la cabeza hacia el agua… y vio su reflejo. Ya no era un pato gris y torpe: era un cisne.',
      'Los otros cisnes lo rodearon y lo acariciaron con el pico. Unos chicos que jugaban en la orilla gritaron: «¡Hay uno nuevo, y es el más lindo de todos!». El cisne joven se sintió tímido y escondió la cabeza bajo el ala. Estaba feliz, pero no se volvió orgulloso, porque un buen corazón nunca se vuelve orgulloso. Se acordaba de cuando todos lo despreciaban, y pensó: «Nunca soñé con tanta felicidad cuando era el patito feo».'
    ],
    ensenanzas: [
      { titulo: 'No eras un error',
        texto: 'El patito nunca fue un pato feo: era un cisne entre patos. Lo que estaba mal no era él, sino la forma en que lo miraban. Que en un lugar no te vean no quiere decir que no tengas valor.' },
      { titulo: 'La regla equivocada',
        texto: 'La gallina lo medía por si sabía poner huevos, y el gato por si sabía ronronear. Con esas reglas, el patito siempre perdía. A veces nos medimos con reglas que no son las nuestras, y nos sentimos menos aunque seamos muy buenos en lo que de verdad nos importa.' },
      { titulo: 'La voz de los otros adentro tuyo',
        texto: 'Lo más duro no fueron los picotazos, sino que el patito terminó creyendo que era feo. Sartre escribió que podemos quedar atrapados en la mirada de los demás, como si su juicio fuera la verdad sobre nosotros. No lo es: es solo su mirada.' },
      { titulo: 'El final no es una revancha',
        texto: 'El cuento no termina con el cisne burlándose de los que lo maltrataron. Termina con alguien que, por fin, deja de creerse un error, y sigue siendo humilde. No se trata de demostrarle nada a nadie, sino de reconocerte.' }
    ],
    frase: 'No eras un error: te miraban con los ojos equivocados.',
    fuente: 'Hans Christian Andersen, «El patito feo» (1843), obra de dominio público; Sartre, «A puerta cerrada» (1944). Versión propia para la app.'
  },
  {
    id: 'oraculo',
    categoria: 'Para creer en vos',
    titulo: 'Sócrates y el oráculo',
    subtitulo: 'Dudar no es ser menos',
    icono: '🏛️',
    origen: 'Lo cuenta Platón en la «Apología de Sócrates»',
    narracion: [
      'Sócrates tenía un amigo de la infancia llamado Querefonte, un hombre entusiasta e impulsivo. Un día, Querefonte viajó hasta el templo de Delfos, donde una sacerdotisa, la pitia, respondía en nombre del dios Apolo. Y le hizo una pregunta atrevida: «¿Hay alguien más sabio que Sócrates?». La respuesta fue: «Nadie es más sabio».',
      'Cuando Sócrates se enteró, quedó desconcertado. «¿Qué quiere decir el dios?», pensó. «Yo sé muy bien que no soy sabio, ni mucho ni poco. Pero el dios no puede mentir». Decidió averiguar qué significaba aquello.',
      'Fue a ver a un político famoso, que tenía fama de sabio. Conversó con él y le hizo preguntas. Pronto descubrió que aquel hombre creía saber muchas cosas, pero cuando había que explicarlas, no sabía. Sócrates se fue pensando: «Soy un poco más sabio que él. Ninguno de los dos sabe nada importante, pero él cree que sabe y no sabe; yo, como no sé, tampoco creo saber».',
      'Después fue a ver a los poetas. Escribían versos hermosos, pero cuando les preguntaba qué querían decir, no podían explicarlo. Fue también a ver a los artesanos. Ellos sí sabían mucho de su oficio, pero, justamente por eso, creían saber también de todo lo demás.',
      'Al final, Sócrates entendió el mensaje del oráculo. El dios no decía que él supiera más que los demás. Decía algo distinto: que el más sabio es el que, como Sócrates, se da cuenta de que su saber vale poco.',
      'Desde entonces, Sócrates pasó su vida haciendo preguntas por las calles de Atenas: ¿qué es la justicia?, ¿qué es el valor?, ¿cómo hay que vivir? Preguntas que muchos creían obvias. Y nunca le dio vergüenza decir «no sé». La famosa frase «solo sé que no sé nada» no aparece así en Platón: es una forma de resumir esta historia.'
    ],
    ensenanzas: [
      { titulo: 'Dudar de vos no quiere decir que sepas menos',
        texto: 'El político estaba seguro de todo y sabía poco. Sócrates dudaba de sí mismo y era el más sabio. Muchas veces, quienes más saben son quienes más dudan, porque ven todo lo que todavía les falta. Si sentís que «no sabés lo suficiente» aunque te va bien, puede ser justamente porque pensás en serio.' },
      { titulo: 'No hay preguntas tontas',
        texto: 'Sócrates hizo de la pregunta su forma de vivir. Preguntar lo que parece obvio no es de tontos: es el comienzo de la filosofía. Una duda en voz alta suele ser la que medio curso tenía y no se animaba a decir.' },
      { titulo: 'Sentirse un impostor',
        texto: 'A veces, aunque nos va bien, sentimos que no lo merecemos y que en cualquier momento «se van a dar cuenta». Sócrates convierte esa sensación en un punto de partida: no saber todo no es un fracaso, es la condición de cualquiera que aprende.' },
      { titulo: 'Tu valor no está en saberlo todo',
        texto: 'El oráculo no eligió a Sócrates por tener todas las respuestas, sino por su honestidad. Reconocer lo que no sabemos es una forma de valentía, y vale más que aparentar.' }
    ],
    frase: 'Saber que no sabés es el comienzo de la sabiduría.',
    fuente: 'Platón, «Apología de Sócrates» (20e-23b). Versión propia para la app.'
  },
  {
    id: 'epicteto',
    categoria: 'Para creer en vos',
    titulo: 'Epicteto y la voz de adentro',
    subtitulo: 'Lo que te decís sobre lo que te pasa',
    icono: '🪔',
    origen: 'Vida y enseñanzas de Epicteto (siglos I y II), filósofo estoico',
    narracion: [
      'Epicteto nació hace casi dos mil años en Frigia, en lo que hoy es Turquía, y fue esclavo desde chico. Su nombre, en griego, quiere decir «adquirido», como si fuera una cosa comprada. Lo llevaron a Roma, al servicio de un funcionario del emperador Nerón.',
      'Era rengo. Una vieja anécdota cuenta que su amo, por crueldad, le retorcía la pierna. Epicteto, sin enojarse, le advirtió: «La vas a romper». El amo siguió, y la pierna se rompió. Entonces Epicteto le dijo, tranquilo: «¿No te dije que la ibas a romper?». Otros dicen que quedó rengo por una enfermedad. Lo seguro es que vivió con dolor y sin libertad.',
      'Sin embargo, le permitieron estudiar filosofía con un maestro estoico, Musonio Rufo. Más tarde quedó libre y empezó a enseñar en Roma. Cuando el emperador Domiciano expulsó a los filósofos de la ciudad, se fue a Grecia, a Nicópolis, y abrió allí una escuela a la que llegaban jóvenes de todas partes.',
      'Vivía con muy poco. Se cuenta que una noche le robaron su lámpara de hierro. Al día siguiente se compró una de barro y dijo: «La próxima vez, el ladrón no va a encontrar nada que valga la pena».',
      'Epicteto nunca escribió libros. Un alumno, Arriano, anotó sus clases, y gracias a él conocemos sus enseñanzas. Una de las más famosas dice: «No nos perturban las cosas, sino las opiniones que tenemos sobre las cosas».',
      'Y daba un consejo práctico. Cuando aparece en tu mente una idea dura, que te angustia, no la aceptes enseguida como si fuera la verdad. Decile: «Sos una impresión, y no necesariamente lo que parecés ser». Después examinala con calma, como un juez que escucha antes de decidir.'
    ],
    ensenanzas: [
      { titulo: 'El hecho y lo que te decís',
        texto: '«Me saqué un 8» es un hecho. «No sirvo para nada» es una opinión que te dice una voz de adentro. Epicteto enseñaba a separar las dos cosas: lo que pasa y lo que nos contamos sobre lo que pasa. Muchas veces lo que duele es lo segundo.' },
      { titulo: 'Ponerle nombre a la voz crítica',
        texto: 'Cuando aparezca la voz que dice «no sos suficiente», podés hacer lo que proponía Epicteto: «Sos una impresión, no la verdad». Preguntate: ¿es cierto?, ¿qué pruebas tengo?, ¿qué diría alguien que me conoce bien?' },
      { titulo: 'Hablate como a alguien que querés',
        texto: 'Si una amiga se sacara un 8, ¿le dirías que no sirve? Seguramente no. Tratarte con la misma justicia con que tratás a los demás no es ser blando: es ser justo también con vos.' },
      { titulo: 'La libertad de adentro',
        texto: 'Epicteto fue esclavo, rengo y pobre, y aun así se sentía libre, porque nadie podía obligarlo a pensar de sí mismo lo que otros decían. Lo que pensás de vos también es tuyo.' }
    ],
    frase: 'No nos perturban las cosas, sino las opiniones que tenemos sobre las cosas.',
    autorFrase: 'Epicteto',
    fuente: 'Epicteto, «Manual» (1 y 5) y «Disertaciones» (I, 18), recogidos por Arriano; la anécdota de la pierna, en Orígenes, «Contra Celso» (VII, 53). Versión propia para la app.'
  },
  {
    id: 'tapiz',
    categoria: 'Para creer en vos',
    titulo: 'La falla del tapiz',
    subtitulo: 'Para cuando un error parece arruinarlo todo',
    icono: '🧵',
    origen: 'Relato inspirado en una creencia popular sobre los tapices persas',
    narracion: [
      'En una antigua ciudad de Persia, una chica llamada Laleh aprendía a tejer alfombras con su abuela. Era un trabajo lentísimo: cada alfombra llevaba miles y miles de nudos, hechos uno por uno con hilos de colores, y podía tardar meses en terminarse.',
      'Laleh era muy buena tejedora, la más prolija de todas las aprendices. Pero era tan exigente consigo misma que sufría. Si descubría un nudo apenas torcido, deshacía filas enteras de trabajo. A veces lloraba de noche, convencida de que nunca iba a ser lo bastante buena.',
      'Una tarde, después de semanas de trabajo en su primera alfombra grande, encontró un error: en una esquina, un nudo de un color equivocado. Desesperada, tomó la tijera para deshacer todo. Su abuela le sostuvo la mano.',
      '«Vení», le dijo, y la llevó hasta el cofre de la familia. De ahí sacó una alfombra antigua, la más hermosa que Laleh había visto, un tesoro que había pasado de madre a hija durante generaciones. «Buscá en esta esquina», le pidió la abuela. Laleh miró de cerca y encontró un nudo de un color distinto, que no seguía el dibujo. «¡Tiene un error!».',
      '«No es un error», sonrió la abuela. «Lo puso mi abuela a propósito. Las tejedoras decimos que solo Dios es perfecto. Por eso dejamos una falla en cada alfombra, como señal de que somos humanas. Una alfombra sin ninguna falla sería pretender algo que no nos toca».',
      'Laleh miró su propia alfombra. «¿Y la mía?», preguntó. «La tuya ya tiene su falla», le dijo la abuela. «No tuviste que ponerla: vino sola. Ahora seguí tejiendo».',
      'Esta creencia se cuenta de las alfombras persas, de las mantas de los navajos y de las colchas de los amish. Los historiadores dudan de que haya sido una costumbre de verdad; Laleh y su abuela las imaginamos para la app. Pero la idea viajó por muchas culturas porque dice algo cierto.'
    ],
    ensenanzas: [
      { titulo: 'Un error no arruina todo',
        texto: 'Un nudo distinto entre miles no hace fea una alfombra. Un 8, una respuesta equivocada o una tarea con un tachón tampoco borran todo lo que hiciste bien. Mirar solo la falla es como mirar una alfombra con lupa en una sola esquina.' },
      { titulo: 'Exigirse, en su justa medida',
        texto: 'Aristóteles decía que la virtud está en el término medio. Exigirse es bueno: es lo que hace que aprendas y que tu trabajo sea valioso. Pero exigirse hasta sufrir, hasta deshacer todo por un detalle, es pasarse al otro extremo.' },
      { titulo: 'El borrador es parte del oficio',
        texto: 'Los grandes escritores tachan, los científicos se equivocan antes de acertar, los filósofos corrigen sus ideas toda la vida. Equivocarse, borrar y volver a empezar no es señal de que no servís: es la manera en que trabaja cualquiera que piensa en serio.' },
      { titulo: 'Lo humano también es valioso',
        texto: 'La alfombra de la abuela era un tesoro con su falla incluida. No hace falta ser perfecto para valer. Lo que hace única a una persona no es no equivocarse nunca, sino el cuidado y el corazón que pone en lo que hace.' }
    ],
    frase: 'Un nudo distinto no arruina el tapiz: lo hace tuyo.',
    fuente: 'Relato propio de la app, basado en una creencia popular sobre los tapices persas (también contada sobre tejidos navajos y colchas amish); Aristóteles, «Ética a Nicómaco», libro II.'
  },
  {
    id: 'sor_juana',
    categoria: 'Para creer en vos',
    titulo: 'Sor Juana y las ganas de saber',
    subtitulo: 'Tu curiosidad no es un defecto',
    icono: '📚',
    origen: 'Vida de Sor Juana Inés de la Cruz (siglo XVII) y su «Respuesta a Sor Filotea»',
    narracion: [
      'Juana Inés nació en México hace casi cuatrocientos años, cuando todavía era parte del Imperio español y se llamaba Nueva España. Desde muy chica tuvo una curiosidad imposible de frenar. Ella misma contó que, con tres años, siguió a escondidas a su hermana mayor a la escuela y le dijo a la maestra que su mamá quería que también a ella le enseñara a leer. No era cierto, pero aprendió.',
      'Leía todo lo que encontraba en la biblioteca de su abuelo. Escuchó que comer queso volvía torpe a la gente y dejó de comerlo: contó que en ella podían más las ganas de saber que las de comer. Cuando supo que en la ciudad de México había una universidad, le rogó a su madre que la vistiera de varón para poder ir, porque las mujeres no podían estudiar allí. Su madre no la dejó.',
      'También era muy dura consigo misma. Contó que se cortaba el pelo y se proponía aprender ciertas cosas antes de que le volviera a crecer; si no lo lograba, se lo cortaba otra vez, porque le parecía que una cabeza tan vacía de conocimientos no merecía estar adornada de cabellos.',
      'De adolescente fue a vivir a la corte del virrey. Allí, según cuenta su primer biógrafo, unos cuarenta sabios la pusieron a prueba con preguntas de todas las ciencias, y ella respondió a todos. Después eligió entrar a un convento, porque era el único lugar donde una mujer como ella podía tener tiempo y libros. Llegó a reunir una enorme biblioteca y escribió poemas, obras de teatro y textos que hoy se leen en todo el mundo.',
      'Pero no a todos les gustaba que una mujer pensara tanto. Un obispo, escondido bajo el nombre de «Sor Filotea», le escribió que debía dejar los estudios y dedicarse solo a lo religioso. Sor Juana le contestó con una carta famosa, la «Respuesta a Sor Filotea», donde defendió el derecho de las mujeres a aprender. Allí contó que, cuando le prohibieron los libros, siguió estudiando en todo lo que veía: en cómo giraba un trompo, en cómo se freía un huevo. Y escribió con humor: «Si Aristóteles hubiera guisado, mucho más hubiera escrito».',
      'Al final de su vida, presionada por las autoridades, se desprendió de sus libros. Murió en 1695, cuidando a sus compañeras durante una epidemia. Hoy su rostro está en los billetes de México y la llaman «la Décima Musa».'
    ],
    ensenanzas: [
      { titulo: 'Tus ganas de saber valen',
        texto: 'Si alguna vez te dijeron «sos un traga», «preguntás demasiado» o «no es para vos», Sor Juana te acompaña. La curiosidad no es un defecto ni algo de qué avergonzarse: es una de las fuerzas más lindas que tiene una persona.' },
      { titulo: 'Exigirte no es castigarte',
        texto: 'Admiramos sus ganas, pero no hace falta cortarse el pelo para aprender. Muchas personas inteligentes y aplicadas se tratan con una dureza que no usarían con nadie. Podés querer mejorar y, al mismo tiempo, ser amable con vos mismo o con vos misma.' },
      { titulo: 'Se aprende en todas partes',
        texto: 'Le quitaron los libros y siguió pensando en la cocina. El conocimiento no está solo en la escuela: está en lo que observás, en lo que te preguntás y en cómo mirás lo de todos los días.' },
      { titulo: 'Defender lo que sos con argumentos',
        texto: 'Sor Juana no respondió con insultos, sino con razones, con humor y con una carta brillante. Cuando alguien te desvaloriza, una respuesta pensada y serena puede ser más fuerte que un grito.' }
    ],
    frase: 'Si Aristóteles hubiera guisado, mucho más hubiera escrito.',
    autorFrase: 'Sor Juana Inés de la Cruz, «Respuesta a Sor Filotea»',
    fuente: 'Sor Juana Inés de la Cruz, «Respuesta de la poetisa a la muy ilustre Sor Filotea de la Cruz» (1691), obra de dominio público; la prueba ante los sabios de la corte, en la biografía de Diego Calleja (1700). Versión propia para la app.'
  },
  {
    id: 'vasija',
    categoria: 'Para los días difíciles',
    titulo: 'La vasija agrietada',
    subtitulo: 'Para cuando te sentís insuficiente',
    icono: '💧',
    origen: 'Cuento popular de la India',
    narracion: [
      'En un pueblo de la India, un aguador llevaba todos los días agua desde el río hasta la casa de su patrón. Cargaba dos grandes vasijas colgadas de los extremos de un palo que apoyaba sobre los hombros.',
      'Una de las vasijas era perfecta: llegaba a destino con toda el agua. La otra tenía una grieta, y por el camino iba perdiendo agua gota a gota. Cuando llegaban a la casa, solo le quedaba la mitad.',
      'Así pasaron dos años. La vasija perfecta estaba orgullosa de sí misma. La vasija agrietada, en cambio, se sentía avergonzada: hacía la mitad de lo que se esperaba de ella, y por su culpa el trabajo del aguador valía menos. Cada viaje se sentía un poco más inútil.',
      'Un día, junto al río, no aguantó más y le habló al aguador: «Te quiero pedir perdón. Por mi grieta llego siempre a medias. Vos te esforzás igual que con la otra vasija, y por mi culpa no recibís lo que merecés».',
      'El aguador la miró con cariño y le contestó: «Cuando volvamos a la casa, quiero que mires las flores que crecen al costado del camino».',
      'Mientras subían la colina, la vasija miró. A un lado del sendero había flores silvestres de todos los colores, brillando al sol. Eso la alegró un poco. Pero al llegar a la casa seguía teniendo solo la mitad del agua, y volvió a pedir disculpas.',
      'Entonces el aguador le dijo: «¿Te diste cuenta de que las flores crecen solamente de tu lado del camino? Siempre supe de tu grieta. Por eso sembré semillas de ese lado, y todos los días, mientras volvíamos del río, vos las regabas. Durante dos años pude juntar esas flores para adornar la casa. Si no fueras exactamente como sos, ese camino no tendría tanta belleza».'
    ],
    ensenanzas: [
      { titulo: 'Sentirse menos no es ser menos',
        texto: 'La vasija se medía solo con una regla: cuánta agua llegaba. Con esa regla, siempre perdía. A veces nos pasa lo mismo: nos comparamos con alguien que parece «perfecto» y nos sentimos de menos. Pero esa regla no mide todo lo que somos.' },
      { titulo: 'Tu valor no depende de cuánto rendís',
        texto: 'Kant decía que las cosas tienen precio, pero las personas tienen dignidad: un valor que no se gana ni se pierde según lo que producimos. En un mal momento rendimos menos, y eso no nos hace valer menos.' },
      { titulo: 'Las grietas también dan algo',
        texto: 'Muchas veces, quien pasó por momentos difíciles es quien mejor entiende a otros cuando les toca. Lo que hoy duele puede volverse, con el tiempo, una forma de acompañar.' },
      { titulo: 'Otra mirada ve lo que vos no ves',
        texto: 'La vasija no veía las flores: tuvo que mostrárselas el aguador. Cuando estamos mal, nos cuesta ver lo bueno que hay en nosotros. Por eso ayuda tanto hablar con alguien que nos quiere: ve lo que nosotros, en ese momento, no podemos ver.' }
    ],
    frase: 'Tus grietas también riegan flores.',
    fuente: 'Cuento popular de la India; Kant, «Fundamentación de la metafísica de las costumbres». Versión propia para la app.'
  },
  {
    id: 'arbol_problemas',
    categoria: 'Para los días difíciles',
    titulo: 'El árbol de los problemas',
    subtitulo: 'Para cuando todo pesa demasiado',
    icono: '🌳',
    origen: 'Relato anónimo',
    narracion: [
      'Una vez contraté a un carpintero para que me ayudara a arreglar una vieja casa de campo. Su primer día de trabajo fue terrible: una rueda pinchada le hizo perder una hora, la sierra eléctrica se le rompió a media mañana y, al final de la tarde, su vieja camioneta no quiso arrancar.',
      'Me ofrecí a llevarlo hasta su casa. Durante todo el viaje no dijo una palabra. Iba serio, cansado, con la mirada perdida en la ruta.',
      'Cuando llegamos, me invitó a conocer a su familia. Mientras caminábamos hacia la puerta, se detuvo un momento junto a un arbolito del jardín y tocó las puntas de las ramas con las dos manos. No entendí qué hacía.',
      'Al abrir la puerta, el hombre se transformó. Sonrió, abrazó a sus dos hijos que corrieron a recibirlo y le dio un beso a su esposa. Era otra persona. Me presentó a todos y conversamos un rato.',
      'Después me acompañó hasta el auto. Al pasar junto al arbolito, no pude con la curiosidad y le pregunté qué había hecho antes de entrar.',
      '«Ah», me dijo, «ese es mi árbol de los problemas. Sé que no puedo evitar tener problemas en el trabajo, pero esos problemas no son de mi esposa ni de mis hijos. Así que, cuando llego a casa a la noche, los cuelgo en el árbol. A la mañana siguiente, cuando salgo, los vuelvo a buscar».',
      'Y agregó, sonriendo: «Lo curioso es que, cuando salgo a buscarlos a la mañana, nunca hay tantos como los que recuerdo haber colgado la noche anterior».'
    ],
    ensenanzas: [
      { titulo: 'Soltar un rato no es hacer de cuenta',
        texto: 'El carpintero no niega sus problemas: sabe que al otro día van a seguir ahí. Solo se da permiso para descansar de ellos un rato. Descansar no es rendirse; es juntar fuerzas.' },
      { titulo: 'A la mañana, algunas cosas pesan menos',
        texto: 'Lo que a la noche parece enorme, después de dormir y de que pase un poco de tiempo, muchas veces se ve más chico. Cuando estamos muy cansados o muy angustiados, no es el mejor momento para decidir cosas importantes.' },
      { titulo: 'Lo que depende de vos',
        texto: 'Epicteto, un filósofo que había sido esclavo, enseñaba a separar lo que depende de nosotros de lo que no. Hay problemas que no podemos resolver hoy. Lo que sí podemos elegir es dónde ponemos nuestra atención y nuestra energía.' },
      { titulo: 'Tu propio árbol',
        texto: 'Cada uno puede buscar su forma de «colgar» un rato lo que pesa: escribir, salir a caminar, escuchar música, dibujar, hablar con alguien. Y si un problema no se achica por más que lo cuelgues, es señal de que no hace falta cargarlo sola o solo: compartilo con alguien de confianza.' }
    ],
    frase: 'Colgá un rato lo que pesa: mañana quizás pese menos.',
    fuente: 'Relato anónimo; Epicteto, «Manual», 1. Versión propia para la app.'
  },
  {
    id: 'clavos',
    categoria: 'Para los días difíciles',
    titulo: 'Los clavos en la cerca',
    subtitulo: 'Las marcas quedan, la cerca sigue en pie',
    icono: '🔨',
    origen: 'Relato anónimo',
    narracion: [
      'Había una vez un chico que tenía muy mal carácter. Se enojaba por cualquier cosa, gritaba, decía cosas hirientes y después se arrepentía.',
      'Un día su papá le dio una bolsa llena de clavos y un martillo. «Cada vez que pierdas la paciencia o te enojes con alguien», le dijo, «vas a clavar un clavo en la cerca de madera del fondo».',
      'El primer día, el chico clavó treinta y siete clavos. Terminó con el brazo cansado. En las semanas siguientes, a medida que aprendía a controlarse, la cantidad de clavos fue bajando. Descubrió que era más fácil respirar hondo y calmarse que ir hasta el fondo a clavar un clavo.',
      'Por fin llegó un día en que no clavó ninguno. Fue corriendo a contárselo a su papá, orgulloso. Su papá lo felicitó y le propuso algo nuevo: «Ahora, cada día que logres no enojarte, vas a sacar un clavo de la cerca».',
      'Pasaron los días, y una tarde el chico le contó que ya había sacado todos los clavos.',
      'El papá lo tomó de la mano y lo llevó hasta la cerca. «Hiciste un gran trabajo, hijo. Pero mirá todos esos agujeros. La cerca nunca va a ser la misma que antes. Cuando decimos cosas con enojo, dejan marcas como estas. Podés pedir perdón, y está muy bien hacerlo, pero la herida queda».',
      'El chico miró la cerca largo rato. Estaba llena de agujeros. Y, sin embargo, seguía en pie.'
    ],
    ensenanzas: [
      { titulo: 'Si alguna vez fuiste la cerca',
        texto: 'Este cuento suele leerse desde el chico que clava. Pero también se puede leer desde la cerca. Si alguien te lastimó con palabras o con hechos, es normal que las marcas duelan, y no tenés que hacer de cuenta que no pasó nada.' },
      { titulo: 'Las marcas no son todo lo que sos',
        texto: 'Una cerca con agujeros sigue siendo cerca: sigue en pie, sigue sosteniendo. Las heridas forman parte de tu historia, pero no la cuentan entera. Con el tiempo, y con ayuda, los bordes se suavizan.' },
      { titulo: 'Aprender lleva tiempo',
        texto: 'El chico no cambió en un día: fue clavando cada vez menos. Aristóteles decía que el carácter se forma con lo que repetimos. Eso vale para enojarse menos y también para cuidarse más: cada pequeño paso cuenta.' },
      { titulo: 'Pedir perdón sigue valiendo',
        texto: 'Que los agujeros no desaparezcan no quiere decir que pedir perdón no sirva. Sirve, y mucho: no borra lo que pasó, pero ayuda a sanar a los dos.' }
    ],
    frase: 'Las marcas quedan, pero la cerca sigue en pie.',
    fuente: 'Relato anónimo; Aristóteles, «Ética a Nicómaco», libro II. Versión propia para la app.'
  },
  {
    id: 'zorro',
    categoria: 'Para los días difíciles',
    titulo: 'El principito y el zorro',
    subtitulo: 'Para cuando te sentís solo o sola',
    icono: '🦊',
    origen: 'Episodio de «El principito», de Antoine de Saint-Exupéry (1943)',
    narracion: [
      'El principito vivía en un planeta muy pequeño, donde cuidaba a una rosa. La rosa era hermosa, pero también orgullosa y difícil, y un día, confundido, el principito se fue a recorrer otros planetas. Así llegó a la Tierra.',
      'Caminando, encontró un jardín con cinco mil rosas, todas iguales a la suya. Se le partió el corazón: él creía tener una flor única en el universo, y resultaba ser una rosa como cualquier otra. Se tiró en el pasto y se puso a llorar.',
      'Entonces apareció un zorro. «Vení a jugar conmigo», le pidió el principito. «Estoy tan triste…». «No puedo jugar con vos», dijo el zorro. «No estoy domesticado». «¿Qué quiere decir domesticar?». «Es algo que se olvidó mucho», contestó el zorro. «Quiere decir crear lazos. Para mí, vos no sos todavía más que un chico parecido a otros cien mil chicos. No te necesito, y vos tampoco me necesitás. Pero si me domesticás, vamos a necesitarnos. Vas a ser para mí único en el mundo, y yo voy a ser para vos único en el mundo».',
      'El zorro le explicó que su vida era aburrida: todas las gallinas eran iguales, todos los hombres eran iguales. «Pero si me domesticás, mi vida se va a llenar de sol. Mirá esos campos de trigo. Yo no como pan: el trigo no me dice nada. Pero vos tenés el pelo color de oro. Cuando me hayas domesticado, el trigo dorado me va a hacer acordar de vos, y me va a gustar el ruido del viento en el trigo».',
      'Para domesticarlo hacía falta paciencia: sentarse un poco lejos, en silencio, y cada día un poco más cerca, siempre a la misma hora. Así lo hizo el principito, y se hicieron amigos.',
      'Cuando llegó la hora de despedirse, el zorro dijo: «Voy a llorar». «¿Entonces no ganaste nada?», preguntó el principito. «Gano», respondió el zorro, «por el color del trigo».',
      'El zorro le pidió que volviera a mirar las rosas del jardín. El principito fue y les dijo: «No se parecen en nada a mi rosa. Son lindas, pero están vacías: nadie las domesticó. Mi rosa sola es más importante que todas ustedes, porque es a ella a la que cuidé».',
      'Al volver, el zorro le regaló su secreto: «Solo se ve bien con el corazón. Lo esencial es invisible a los ojos. Es el tiempo que perdiste por tu rosa lo que hace que tu rosa sea tan importante».'
    ],
    ensenanzas: [
      { titulo: 'La soledad también se dice',
        texto: 'El principito no esconde su tristeza: «Estoy tan triste». Ponerle nombre a lo que sentimos y decirlo, aunque sea a una sola persona, es muchas veces el primer paso para que alguien se acerque.' },
      { titulo: 'Los lazos se construyen de a poco',
        texto: 'El zorro y el principito no se hacen amigos de un día para el otro: se van acercando cada día un poco. Si hoy te sentís solo o sola, no hace falta un gran cambio: alcanza con un primer paso pequeño hacia alguien.' },
      { titulo: 'Ser único para alguien',
        texto: 'La rosa no es única por ser distinta a todas, sino por los lazos que tiene. Aristóteles decía que un amigo es «otro yo»: alguien para quien somos importantes y que es importante para nosotros. Vos ya sos, o vas a ser, el trigo dorado de alguien.' },
      { titulo: 'Lo esencial no se ve',
        texto: 'Lo que más vale, el cariño, la compañía, ser importante para alguien, no se ve en las fotos ni se cuenta en seguidores. Cuando todo parece vacío, vale la pena buscar esas cosas invisibles que siguen ahí.' }
    ],
    frase: 'Solo se ve bien con el corazón. Lo esencial es invisible a los ojos.',
    autorFrase: 'Antoine de Saint-Exupéry',
    fuente: 'Antoine de Saint-Exupéry, «El principito» (1943), capítulos XX y XXI, obra de dominio público en la Argentina; Aristóteles, «Ética a Nicómaco», libro IX. Versión propia para la app.'
  },
  {
    id: 'albatros',
    categoria: 'Para los días difíciles',
    titulo: 'El albatros',
    subtitulo: 'Para cuando te sentís fuera de lugar',
    icono: '🌊',
    origen: 'Poema de Charles Baudelaire, en «Las flores del mal» (1861)',
    narracion: [
      'Cuando Charles Baudelaire tenía veinte años, su familia, preocupada porque no encajaba en lo que esperaban de él, lo mandó en un largo viaje en barco hacia el océano Índico. Fue un viaje triste: se sentía solo y fuera de lugar entre los marineros. Años después escribió un poema sobre algo que, según se cuenta, vio en aquel barco.',
      'El albatros es una de las aves más grandes del mar. Con las alas abiertas puede medir más de tres metros. En el aire es majestuoso: planea durante horas sobre el océano casi sin mover las alas, sigue a los barcos por días enteros y atraviesa tormentas sin esfuerzo. Baudelaire lo llama «rey del azul».',
      'A veces, para divertirse, los marineros atrapaban algún albatros y lo subían a la cubierta del barco.',
      'Allí, el rey del azul se volvía torpe y avergonzado. Sus alas enormes, que en el cielo eran su fuerza, ahora le estorbaban: las arrastraba por el piso como si fueran remos pesados, se tropezaba, no sabía cómo caminar. El ave que hacía un rato parecía tan hermosa, ahora parecía ridícula.',
      'Los marineros se reían. Uno le acercaba la pipa al pico para molestarlo. Otro lo imitaba, rengueando, como burlándose de su manera de caminar.',
      'Baudelaire termina su poema diciendo que el poeta se parece a ese albatros: es príncipe de las nubes, se ríe de las tormentas, pero desterrado en el suelo, entre burlas, sus alas de gigante le impiden caminar.',
      'El albatros no estaba fallado. Estaba en el lugar equivocado.'
    ],
    ensenanzas: [
      { titulo: 'Fuera de lugar no es estar mal hecho',
        texto: 'Muchas veces nos sentimos torpes en la escuela, en un grupo o incluso en casa, y pensamos que algo está mal en nosotros. El albatros no tenía nada roto: simplemente lo habían sacado de su cielo.' },
      { titulo: 'Lo que estorba en un lugar es fuerza en otro',
        texto: 'Las mismas alas que en la cubierta eran un problema, en el aire eran su maravilla. La sensibilidad, la imaginación, la forma distinta de ver las cosas pueden parecer un estorbo en algunos lugares y ser un don en otros.' },
      { titulo: 'Las burlas hablan de quien se burla',
        texto: 'Los marineros se ríen de lo que no entienden. Que otros se burlen de cómo sos no dice la verdad sobre vos; dice algo sobre ellos.' },
      { titulo: 'Buscar tu cielo',
        texto: 'Nietzsche usaba una frase muy antigua como consejo de vida: «Llegá a ser el que sos». A veces eso significa buscar los lugares y las personas donde tus alas sirven: un taller, un deporte, un grupo de amigos, una carrera, un proyecto. Ese cielo existe, aunque todavía no lo hayas encontrado.' }
    ],
    frase: 'Que te cueste caminar en cubierta no quiere decir que no sepas volar.',
    fuente: 'Charles Baudelaire, «El albatros», en «Las flores del mal» (2.ª ed., 1861), obra de dominio público; Nietzsche, «Ecce homo». Versión propia para la app.'
  },
  {
    id: 'kintsugi',
    categoria: 'Para los días difíciles',
    titulo: 'El kintsugi',
    subtitulo: 'Lo que se rompe puede volver a unirse',
    icono: '🍵',
    origen: 'Arte y tradición de Japón (siglo XV)',
    narracion: [
      'Se cuenta que, hace más de quinientos años, en Japón, un poderoso señor llamado Ashikaga Yoshimasa tenía un tazón de té que quería muchísimo. Un día, el tazón se cayó y se rompió.',
      'Yoshimasa lo mandó a reparar a China, donde estaban los mejores artesanos. Pero cuando el tazón volvió, lo habían arreglado con unas grapas de metal gruesas y feas. El tazón servía otra vez, pero había perdido su belleza.',
      'Desilusionado, Yoshimasa les pidió a los artesanos japoneses que buscaran una forma más hermosa de reparar lo que se rompe. Ellos inventaron una técnica nueva: unir los pedazos con una laca especial, sacada de la savia de un árbol, mezclada con polvo de oro.',
      'Así nació el kintsugi, que en japonés quiere decir «unión con oro».',
      'El trabajo es lento. Primero se juntan todos los pedazos, incluso los más chiquitos. Después se pegan con la laca, con mucho cuidado. Y después hay que esperar: la laca tarda días, a veces semanas, en secarse. No se puede apurar. Al final se cubren las uniones con oro.',
      'Lo más sorprendente es el resultado. Las grietas no se esconden: brillan. Cada pieza reparada queda distinta a cualquier otra, porque nadie se rompe igual que otro. Y en Japón, muchas veces, una pieza reparada con kintsugi se valora más que antes de romperse, porque ahora lleva su historia a la vista.'
    ],
    ensenanzas: [
      { titulo: 'Las heridas no son una vergüenza',
        texto: 'El kintsugi no hace de cuenta que el tazón nunca se rompió. Muestra la rotura y la vuelve parte de su belleza. Lo que te pasó, lo que te dolió, forma parte de tu historia, y no tenés que esconderlo para valer.' },
      { titulo: 'Sanar lleva su tiempo',
        texto: 'La laca no se seca en un día, y no se puede apurar. Repararse por dentro tampoco es inmediato. Está bien ir despacio. Tener días malos en el medio no quiere decir que no estés avanzando.' },
      { titulo: 'Nadie se repara solo',
        texto: 'El tazón no se arregla a sí mismo: hace falta alguien con paciencia y con manos cuidadosas. A las personas nos pasa igual. Una amiga, la familia, un profesor, un psicólogo o una psicóloga pueden ser esas manos.' },
      { titulo: 'La belleza de lo imperfecto',
        texto: 'Detrás del kintsugi hay una forma japonesa de mirar la vida, el wabi-sabi: encontrar belleza en lo imperfecto, en lo que cambia, en lo que tiene marcas del tiempo. No hace falta ser perfecto para ser valioso.' }
    ],
    frase: 'Lo que se rompió puede volver a unirse, y brillar.',
    fuente: 'Tradición japonesa del kintsugi y del wabi-sabi (el origen con Ashikaga Yoshimasa es una leyenda). Versión propia para la app.'
  },
  {
    id: 'frankl',
    categoria: 'Para los días difíciles',
    titulo: 'Viktor Frankl y el «para qué»',
    subtitulo: 'Encontrar un sentido incluso en lo peor',
    icono: '🕯️',
    origen: 'Historia real de Viktor Frankl (1905-1997), médico y pensador',
    narracion: [
      'Viktor Frankl era un médico psiquiatra de Viena, en Austria. Desde joven le interesaba una pregunta: ¿qué ayuda a las personas a seguir adelante cuando sufren? En 1942, por ser judío, los nazis lo deportaron a un campo de concentración junto con su familia. Pasó casi tres años en distintos campos, entre ellos Auschwitz.',
      'Allí lo perdió casi todo. Le quitaron su ropa, su nombre (pasó a ser un número) y el manuscrito de un libro que había escrito y llevaba cosido dentro del abrigo. Su padre murió a su lado en el primer campo. Su madre, su hermano y su esposa también murieron, aunque él recién lo supo al terminar la guerra.',
      'En medio del hambre, el frío y el trabajo forzado, Frankl, como médico, observaba a sus compañeros. Y notó algo: los que lograban resistir no eran siempre los más fuertes físicamente. Eran, muchas veces, los que tenían un «para qué»: alguien que los esperaba, una tarea que terminar, algo que todavía querían hacer.',
      'Él mismo se sostenía así. Mientras caminaba hacia el trabajo, en la oscuridad, pensaba en su esposa y conversaba con ella en su imaginación. Cuando estuvo enfermo de tifus, con fiebre, reconstruía su libro perdido en pedacitos de papel. Y a veces se imaginaba a sí mismo después de la guerra, dando una clase sobre lo que estaba viviendo.',
      'Un día, dos compañeros le dijeron que ya no esperaban nada de la vida. Frankl no les contestó con frases de consuelo. Les preguntó otra cosa: qué esperaba la vida de ellos. Uno tenía un hijo que lo esperaba en otro país. El otro era un científico que tenía una serie de libros sin terminar, que nadie más podía escribir. Los dos descubrieron que todavía había algo que solo ellos podían hacer.',
      'En abril de 1945, Frankl fue liberado. Volvió a Viena, supo que su familia había muerto, y aun así, en solo nueve días, escribió un libro sobre lo que había vivido. Una de sus ediciones en alemán se llamó «Decir sí a la vida, a pesar de todo». Hoy se lo conoce como «El hombre en busca de sentido», y lo leyeron millones de personas.',
      'Frankl vivió hasta los noventa y dos años. Se volvió a casar, tuvo una hija, enseñó en universidades de todo el mundo y dedicó su vida a ayudar a otras personas a encontrar su propio «para qué».'
    ],
    ensenanzas: [
      { titulo: 'El dolor no se niega',
        texto: 'Frankl nunca dijo que sufrir fuera bueno ni que hubiera que sonreír a la fuerza. Dijo algo más profundo: que incluso en el peor momento puede haber un sentido, aunque cueste verlo.' },
      { titulo: 'La última libertad',
        texto: 'Cuando una situación se puede cambiar, hay que cambiarla. Cuando no se puede, Frankl decía que todavía nos queda una libertad: elegir cómo la enfrentamos. Esa libertad nadie nos la puede quitar.' },
      { titulo: 'Cambiar la pregunta',
        texto: 'En lugar de «¿qué espero yo de la vida?», Frankl proponía preguntarse «¿qué espera la vida de mí?». A veces la respuesta es pequeña y cercana: alguien a quien querés, algo que te gusta hacer, algo que solo vos podés aportar.' },
      { titulo: 'Pedir ayuda también es encontrar un sentido',
        texto: 'Frankl era médico, y toda su vida ayudó a personas que la estaban pasando mal. Si hoy te cuesta encontrar tu «para qué», no tenés que buscarlo sola o solo: hablar con alguien de confianza es el primer paso.' }
    ],
    frase: 'Quien tiene un porqué para vivir puede soportar casi cualquier cómo.',
    autorFrase: 'Friedrich Nietzsche, frase que Viktor Frankl citaba',
    fuente: 'Viktor Frankl, «El hombre en busca de sentido» (1946): historia contada con palabras propias, sin citas del libro; Nietzsche, «El ocaso de los ídolos» (1889). Versión propia para la app.'
  },
  {
    id: 'algarrobo',
    categoria: 'Para los días difíciles',
    titulo: 'El anciano y el algarrobo',
    subtitulo: 'Para cuando no ves los frutos',
    icono: '🌱',
    origen: 'Relato tradicional judío del Talmud',
    narracion: [
      'Hace muchos siglos vivía un sabio llamado Honi. Un día, caminando por un camino de tierra, vio a un anciano arrodillado que cavaba un pozo pequeño y plantaba un arbolito.',
      'Honi se acercó con curiosidad. «¿Qué árbol estás plantando?», le preguntó. «Un algarrobo», le contestó el anciano, sin dejar de trabajar.',
      '«¿Y cuántos años tarda un algarrobo en dar frutos?». «Setenta años», respondió el anciano.',
      'Honi lo miró sorprendido. El hombre ya era muy viejo. «¿Y vos estás seguro de que vas a vivir setenta años más para comer sus frutos?».',
      'El anciano se secó la frente, apoyó las manos en la tierra recién removida y le sonrió: «Cuando yo nací, el mundo ya estaba lleno de algarrobos. Alguien los había plantado antes que yo, sin saber quién iba a comer de ellos. Así como mis abuelos plantaron para mí, yo planto para los que vienen».',
      'Honi siguió su camino pensando en esas palabras. La tradición cuenta que, muchísimos años después, volvió a pasar por el mismo lugar. Donde había un arbolito ahora había un algarrobo enorme, cargado de frutos, y debajo de su sombra un hombre joven juntaba vainas. «¿Vos plantaste este árbol?», le preguntó Honi. «No», le contestó el joven. «Lo plantó mi abuelo».',
      'En el norte argentino también tenemos nuestros algarrobos. Los pueblos que hablaban quechua lo llamaban «taku», que quiere decir simplemente «el árbol»: daba sombra, alimento y madera a todos.'
    ],
    ensenanzas: [
      { titulo: 'Hacer algo aunque no veas el resultado',
        texto: 'Cuando estamos mal, todo parece no tener sentido porque no vemos frutos. El anciano nos recuerda que muchas de las cosas más valiosas que hacemos dan su fruto más adelante, aunque hoy no lo veamos.' },
      { titulo: 'Un paso pequeño por día',
        texto: 'No hace falta cambiar todo de golpe. A veces alcanza con plantar algo chiquito: levantarse a una hora, cuidar una planta, mandar un mensaje a alguien, ordenar un rincón, salir un rato al sol.' },
      { titulo: 'Somos parte de algo más grande',
        texto: 'El anciano disfruta de árboles que plantaron otros, y planta para otros. Cada persona es un eslabón entre los que estuvieron antes y los que vienen. Tu vida importa también para gente que todavía no conocés.' },
      { titulo: 'Un «para qué» al alcance de la mano',
        texto: 'Como decía Viktor Frankl, tener un «para qué» ayuda a seguir. El anciano encontró el suyo en algo simple: plantar para otros. Ayudar a alguien, aunque sea en algo pequeño, también nos ayuda a nosotros.' }
    ],
    frase: 'Plantá hoy, aunque todavía no veas el fruto.',
    fuente: 'Talmud de Babilonia, tratado Taanit 23a (la historia de Honi); Viktor Frankl, «El hombre en busca de sentido». Versión propia para la app.'
  }
];

// «Recorrido interior» (v1.4.0): cuatro etapas para leer en orden. La brújula orienta la mirada sin decir qué
// pensar. Sin preguntas ni escritura: solo se marca en el dispositivo qué relatos ya se leyeron.
const RECORRIDO = [
  { titulo: 'Mirarse por dentro',
    subtitulo: 'El despertar',
    brujula: 'Antes de buscar respuestas afuera, fijate quién le está poniendo precio a lo que sos. Tu valor no lo deciden una nota ni la mirada de los demás.',
    relatos: ['anillo', 'aguila', 'oraculo', 'rumi'] },
  { titulo: 'Sanar y aceptarse',
    subtitulo: 'La reconciliación',
    brujula: 'Ser sensible, callado o estar pasando un mal momento no es un defecto: es parte de ser humano. A veces lo que nos frena es una cadena vieja que ya no tiene fuerza.',
    relatos: ['elefante', 'vasija', 'kintsugi', 'epicteto'] },
  { titulo: 'Encontrar el para qué',
    subtitulo: 'El sentido',
    brujula: 'No siempre podemos elegir lo que nos pasa, pero sí qué hacemos con eso. La pregunta cambia de «¿por qué me pasa esto?» a «¿qué hago yo con esto?».',
    relatos: ['frankl', 'zorro', 'albatros', 'heraclito'] },
  { titulo: 'Dejar huella',
    subtitulo: 'El propósito',
    brujula: 'Tu presencia mejora la vida de otros más de lo que creés. La vida no se mide por los días del calendario, sino por los momentos en que estuviste de verdad.',
    relatos: ['algarrobo', 'camisa', 'seneca', 'tagore'] },
];

// «¿Cómo estás hoy?» (v1.5.0): el lector elige lo que más se parece a lo que siente y la lista le sugiere relatos.
// Poner nombre a lo que uno siente ya ayuda a calmarlo. «ayuda: true» muestra además dónde pedir ayuda.
const ANIMOS = [
  { id: 'poca_cosa', texto: 'Me siento poca cosa',
    acompana: 'Esa sensación miente más de lo que parece. Estas historias hablan de un valor que los demás no supieron ver.',
    relatos: ['anillo', 'patito', 'aguila'] },
  { id: 'exigencia', texto: 'Me exijo demasiado',
    acompana: 'Querer hacer las cosas bien es valioso; castigarte por no ser perfecto o perfecta, no. Leé con calma.',
    relatos: ['tapiz', 'sor_juana', 'epicteto'] },
  { id: 'triste', texto: 'Estoy triste',
    acompana: 'Está bien estar triste: no hace falta que lo arregles ya. Estos relatos pueden acompañarte un rato.',
    relatos: ['rumi', 'heraclito', 'kintsugi'], ayuda: true },
  { id: 'solo', texto: 'Me siento solo o sola',
    acompana: 'Sentirse solo es mucho más común de lo que parece, aunque cada uno lo viva en silencio.',
    relatos: ['zorro', 'albatros', 'hilo_rojo'], ayuda: true },
  { id: 'pelea', texto: 'Me peleé con alguien',
    acompana: 'El enojo también trae un mensaje. Estas historias ayudan a mirarlo antes de actuar.',
    relatos: ['dos_lobos', 'kakuy', 'plumas'] },
  { id: 'agobio', texto: 'Tengo demasiados problemas',
    acompana: 'Cuando todo pesa junto, ayuda separar lo que depende de vos de lo que no, y no cargarlo en soledad.',
    relatos: ['arbol_problemas', 'frankl', 'seneca'], ayuda: true },
  { id: 'error', texto: 'Me equivoqué en algo',
    acompana: 'Equivocarse es parte de aprender y de vivir. Lo que importa es qué hacés después.',
    relatos: ['vasija', 'clavos', 'icaro'] },
  { id: 'rumbo', texto: 'No sé qué hacer con mi vida',
    acompana: 'No saberlo todavía no es un fracaso: es el comienzo de buscar.',
    relatos: ['oraculo', 'tagore', 'algarrobo'] },
];

if (typeof module !== 'undefined') module.exports = { RELATOS, RECORRIDO, ANIMOS };
