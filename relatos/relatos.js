/**
 * relatos/relatos.js
 * Contenido de «Relatos para pensar»: mitos, cuentos y anécdotas contados en versión propia,
 * con lo que enseñan. Lectura distendida: no hay preguntas, puntaje ni progreso
 * (no usa Firebase). Lo muestra relatos/relato.html (?r=<id>).
 *
 * Cada relato: id, titulo, subtitulo, icono (solo decorativo), origen (de dónde viene),
 * narracion (párrafos), ensenanzas ({titulo, texto}), frase (para llevarte) y fuente.
 * Los textos son texto plano (la página los pone con textContent).
 *
 * Versión: v1.0.0 (2026-12-23) — prototipo con Giges, Midas y Diógenes.
 */

const RELATOS = [
  {
    id: 'giges',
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
  }
];

if (typeof module !== 'undefined') module.exports = { RELATOS };
