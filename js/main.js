// ========================================
// 🎯 SELECTOR DE TEMAS - CUESTIONARIOS DE FILOSOFÍA
// 2026-10-26: el pie de cada tarjeta (actividades / minutos / avance) y los sellos
//   Aprobado/Completo los completa js/progreso-tarjetas.js con datos de Firebase
// 2026-12-23: Relatos nuevos: la leyenda del Kakuy y el Coquena (Leyendas del NOA), Hipatia de Alejandría
//   (Anécdotas de filósofos) y Sor Juana y las ganas de saber (Para creer en vos, borde verde)
// 2026-12-23: Taller «Pensar la política» (taller_politica → politica/politica.html), en el filtro «Taller»
// 2026-12-23: «Relatos»: dos botones propios después de «Todos», «Recorrido interior» y «Para pensar», que
//   muestran solo su tarjeta destacada (TARJETAS_CATEGORIA)
// 2026-12-23: «Relatos»: las 2 tarjetas destacadas van arriba solo en «Todos» (no en cada categoría); tocar el
//   botón «Relatos» abre siempre en «Todos» (al volver a la página se recuerda la última categoría)
// 2026-12-23: «Relatos»: categorías en un recuadro dorado con el título «Categorías de Relatos» (más chicas y
//   distintas de los filtros principales); el Recorrido interior y «Relatos para pensar» se destacan (borde con
//   brillo, una línea arriba del título: «Camino guiado · …» / «Colección completa · …» y etiqueta propia)
// 2026-12-23: «Relatos»: el Recorrido interior y «Relatos para pensar» van fijos arriba (fijoRelatos), con
//   cualquier categoría elegida (antes, con una categoría elegida, el recorrido no se veía)
// 2026-12-23: «Recorrido interior» (relatos/relato.html?recorrido): tarjeta fija al principio de «Relatos» y
//   también en «Todo» (recorrido: true, etiqueta RECORRIDO con badge); 4 tarjetas nuevas: Heráclito y el río,
//   Séneca y el tiempo, La casa de huéspedes (Rumi) y Los pájaros perdidos de Tagore («Poemas y frases»)
// 2026-12-23: «Relatos»: renglón de categorías debajo de los filtros (solo con «Relatos» elegido; la categoría
//   de cada tarjeta sale de relatos/relatos.js, que carga index.html; se recuerda en filosofia.inicio.relatoCat)
//   y, en «Todo», una sola tarjeta «Relatos para pensar» (difficulty 'RELATOS_TODOS') que abre la lista
// 2026-12-23: grupo nuevo «Relatos» (difficulty 'RELATOS'): lectura distendida, sin puntaje ni progreso;
//   cada tarjeta abre relatos/relato.html?r=<id> (prototipo: Giges, Midas y Diógenes; el mismo día, 12 más:
//   Ícaro, Narciso y Eco, los dos lobos, el hilo rojo, el elefante, el anillo, la rana, el águila, las plumas,
//   la camisa del hombre feliz, la abeja haragana y el espejo chino)
// 2026-12-23: Relatos «Para los días difíciles» (8, con borde violeta): la vasija agrietada, el árbol de los
//   problemas, los clavos en la cerca, el principito y el zorro, el albatros, el kintsugi, Viktor Frankl y el algarrobo
// 2026-12-23: Relatos «Para creer en vos» (4, con borde verde): el patito feo, Sócrates y el oráculo, Epicteto y
//   la voz de adentro y la falla del tapiz
// 2026-12-21: Orientación Vocacional v3.0: nueva descripción (autotest con situación, ejercicio con Sartre, opciones con fuerzas de seguridad, fechas y recordatorios)
// 2026-12-16: se quitan los juegos (Dinosaurio y Sudoku) y su filtro «Juegos»: no aportaban al
//   aprendizaje de la materia (se pensará otro tipo de juego, con la filosofía dentro)
// 2026-12-16: tarjeta «Diálogo para tu proyecto» en Diálogos (dialogo/proyecto.html)
// 2026-12-16: el Diálogo con Aristóteles muestra 7 intercambios (questions: 7), como el chat
// 2026-12-16: etapa 1 de facilidad de uso: los proyectos aparecen también al final de su unidad
//   (cierreDe: Unidad 2 y Unidad 3) con la línea «Cierre de la Unidad N», y cada tarjeta de tema
//   muestra «Tema N de M» (orden de la unidad)
// 2026-12-16: Proyecto de la Unidad II renovado (projects/project_t2.html v2.0.0): nueva descripción
// 2026-12-16: grupo nuevo «Vocacional» (difficulty 'VOCACIONAL'): la Orientación vocacional sale
//   de «Diálogos» (que queda con Aristóteles); se abre igual (contentFile) y guarda igual que antes
// 2026-11-19: grupo nuevo «Taller» (difficulty 'TALLER'): abre su contentFile,
//   el taller de cierre «Lo que traje, lo que me llevo» desde el punto 6 (El bambú)
// 2026-11-24: tema nuevo de la Unidad II, «El Dualismo Platónico» (dualismo_platonico)
// 2026-11-24: tema nuevo de la Unidad II, «Antropología de Aristóteles» (antropologia_aristoteles)
// 2026-11-24: Origen revisado (13 preguntas, contentFile corregido a themes/origen)
// 2026-11-24: Presocráticos y Sócrates completos (13 preguntas cada uno)
// 2026-11-26: tema nuevo, primero de la Unidad I: «Línea del tiempo: ¿progresa la humanidad?»
//   (linea_tiempo, actividades propias en ACTIVIDADES_TEMA). «Ramas clásicas» queda oculto (comentado).
// 2026-11-26: Orientación Vocacional v2.0: nueva descripción (autotest, diálogo y plan)
// 2026-11-27: el inicio recuerda el último filtro elegido (Unidad 1, 2, 3...) en el dispositivo
// 2026-12-02: se quita el buscador «Buscar temas» (no se usaba: se elige por categoría)
//   y, al volver, baja hasta la tarjeta del último tema abierto (localStorage, ver «MEMORIA»)
// ========================================
// ⏱️ Tiempo inicio: ${new Date().toLocaleTimeString()}

console.log('🚀 Iniciando selector de temas...');
const startTime = performance.now();

// ========================================
// 🎮 CONFIGURACIÓN DE TEMAS DISPONIBLES
// ========================================

const AVAILABLE_THEMES = // --- UNIDAD I: ¿QUÉ ES FILOSOFÍA? ---
[
    {
        id: 'linea_tiempo',
        title: 'Línea del tiempo: ¿progresa la humanidad?',
        epoca: 'De la agricultura a la inteligencia artificial',
        lugar: 'El mundo y la Argentina',
        banderas: ['ar'],
        description: 'Recorré 63 hitos en cinco ejes (pensamiento, poder, técnica, violencia y emancipación), ordenalos, descubrí qué pasaba al mismo tiempo y medí con el termómetro si la humanidad progresa.',
        icon: '⏳',
        gradient: 'linear-gradient(135deg, #805ad5 0%, #3182ce 100%)',
        difficulty: 'UNIDAD_I',
        questions: 13,
        timeEstimate: 15,
        prerequisites: [],
        color: '#805ad5',
        contentFile: 'themes/linea_tiempo/content.html'
    },
    {
        id: 'origen',
        title: 'Origen de la Filosofía: Del Mito al Logos',
        epoca: 's. VII–VI a. C.',
        lugar: 'Mileto',
        banderas: ['gr'],
        description: 'Etimología, asombro y el primer gran problema: la búsqueda racional del Arché (principio) en los Presocráticos.',
        icon: '📜',
        gradient: 'linear-gradient(135deg, #1e90ff 0%, #00bfff 100%)',
        difficulty: 'UNIDAD_I',
        questions: 13,
        timeEstimate: 12,
        prerequisites: [],
        color: '#1e90ff',
        contentFile: 'themes/origen/content.html'
    },
    {
        id: 'presocraticos',
        title: 'Los Presocráticos: El Arché y la Naturaleza',
        epoca: 's. VI–V a. C.',
        lugar: 'Costas de Grecia e Italia',
        banderas: ['gr', 'it'],
        description: 'Explora a los primeros filósofos: Tales (agua), Heráclito (cambio) y Parménides (ser inmutable). El nacimiento de la Metafísica.',
        icon: '🌊',
        gradient: 'linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%)',
        difficulty: 'UNIDAD_I',
        questions: 13,
        timeEstimate: 13,
        prerequisites: [],
        // prerequisites: ['origen'],
        color: '#4CAF50',
        contentFile: 'themes/presocraticos/content.html'
    },
    {
        id: 'socrates',
        title: 'Sócrates: El Giro Antropológico y la Mayéutica',
        epoca: 's. V a. C.',
        lugar: 'Atenas',
        banderas: ['gr'],
        description: 'La vida de Sócrates, el "Solo sé que no sé nada", el método de la Mayéutica y la búsqueda de las definiciones universales (intelectualismo moral).',
        icon: '🧠',
        gradient: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
        difficulty: 'UNIDAD_I',
        questions: 13,
        timeEstimate: 13,
        prerequisites: [],
        // prerequisites: ['origen'],
        color: '#FFD700',
        contentFile: 'themes/socrates/content.html'
    },
    {
        id: 'platon',
        title: 'Platón: El Mundo de las Ideas y la Caverna',
        epoca: 's. IV a. C.',
        lugar: 'Atenas',
        banderas: ['gr'],
        description: 'La Teoría de las Ideas, la Idea del Bien y el símil del Sol, la línea dividida, la alegoría de la caverna, la dialéctica y el rey filósofo.',
        icon: '🌌',
        gradient: 'linear-gradient(135deg, #9C27B0 0%, #E91E63 100%)',
        difficulty: 'UNIDAD_I',
        questions: 13,
        timeEstimate: 13,
        prerequisites: [],
        // prerequisites: ['socrates'],
        color: '#9C27B0',
        contentFile: 'themes/platon/content.html'
    },
    {
        id: 'aristoteles',
        title: 'Aristóteles: La Lógica y la Sustancia',
        epoca: 's. IV a. C.',
        lugar: 'Atenas',
        banderas: ['gr'],
        description: 'El Estagirita: Lógica (Órganon), teoría de la Sustancia (Materia y Forma) y su visión sistemática del conocimiento como base de la ciencia.',
        icon: '📐',
        gradient: 'linear-gradient(135deg, #607D8B 0%, #9E9E9E 100%)',
        difficulty: 'UNIDAD_I',
        questions: 13,
        timeEstimate: 13,
        prerequisites: [],
        // prerequisites: ['platon'],
        color: '#607D8B',
        contentFile: 'themes/aristoteles/content.html'
    },
    {
        id: 'metodo',
        title: 'El Método Filosófico: Duda, Diálogo y Crítica',
        epoca: 'De Sócrates a Kant',
        description: 'Las herramientas de la filosofía: el asombro, la duda metódica de Descartes, el diálogo con buenos argumentos (sin falacias) y la crítica: atreverse a pensar.',
        icon: '🔎',
        gradient: 'linear-gradient(135deg, #FF5722 0%, #FF9800 100%)',
        difficulty: 'UNIDAD_I',
        questions: 13,
        timeEstimate: 13,
        prerequisites: [],
        // prerequisites: ['socrates', 'platon', 'aristoteles'],
        color: '#FF5722',
        contentFile: 'themes/metodo/content.html'
    },
    // Oculto el 2026-11-26 (a pedido del docente); para recuperarlo, descomentar.
    // {
    //     id: 'ramas',
    //     title: 'Ramas Clásicas: Metafísica, Ética y Lógica',
    //     epoca: 'Desde la Antigüedad griega',
    //     description: 'Panorama de los grandes campos de estudio: ¿Qué es el ser? (Metafísica), ¿Cómo vivir? (Ética), ¿Cómo razonar? (Lógica).',
    //     icon: '🌳',
    //     gradient: 'linear-gradient(135deg, #009688 0%, #4D96FF 100%)',
    //     difficulty: 'UNIDAD_I',
    //     questions: 10,
    //     timeEstimate: 10,
    //     prerequisites: [],
    //     // prerequisites: ['aristoteles'],
    //     color: '#009688',
    //     contentFile: 'themes/ramas/content.html'
    // },
    {
        id: 'dualismo_platonico',
        title: 'El Dualismo Platónico: El Alma Prisionera del Cuerpo',
        epoca: 's. IV a. C.',
        lugar: 'Atenas',
        banderas: ['gr'],
        description: 'Para Platón somos un alma inmortal encerrada en un cuerpo: los dos mundos, la anámnesis, el cuerpo como cárcel, las tres partes del alma y la filosofía como preparación para la muerte.',
        icon: '🕊️',
        gradient: 'linear-gradient(135deg, #2b6cb0 0%, #805ad5 100%)',
        difficulty: 'UNIDAD_II',
        questions: 13,
        timeEstimate: 13,
        prerequisites: [],
        color: '#805ad5',
        contentFile: 'themes/dualismo_platonico/content.html'
    },
    {
        id: 'antropologia_aristoteles',
        title: 'Aristóteles: El Ser Humano como Unidad de Cuerpo y Alma',
        epoca: 's. IV a. C.',
        lugar: 'Atenas',
        banderas: ['gr'],
        description: 'El hilemorfismo: el cuerpo es la materia y el alma la forma. Potencia y acto, la escala de las almas, el animal racional y político, y en qué se diferencia de Platón.',
        icon: '🌱',
        gradient: 'linear-gradient(135deg, #2f855a 0%, #805ad5 100%)',
        difficulty: 'UNIDAD_II',
        questions: 15,   // 2026-12-16: + principio inmanente y voluntad
        timeEstimate: 13,
        prerequisites: [],
        color: '#2f855a',
        contentFile: 'themes/antropologia_aristoteles/content.html'
    },
    {
        id: 'descartes_sujeto',
        title: 'Descartes: Pienso, Luego Existo — El Sujeto y el Dualismo',
        epoca: 's. XVII',
        lugar: 'Francia y Países Bajos',
        banderas: ['fr', 'nl'],
        description: 'El giro hacia el sujeto: la duda hasta el genio maligno, el cogito, Dios y el error, la mente y el cuerpo como dos sustancias, y por qué vuelve hoy con la IA y la realidad virtual.',
        icon: '🧠',
        gradient: 'linear-gradient(135deg, #2b6cb0 0%, #805ad5 100%)',
        difficulty: 'UNIDAD_II',
        questions: 13,
        timeEstimate: 16,
        prerequisites: [],
        color: '#2b6cb0',
        contentFile: 'themes/descartes_sujeto/content.html'
    },
    {
        id: 'marx_alienacion',
        title: 'Karl Marx: El Trabajo y la Alienación',
        epoca: 's. XIX',
        lugar: 'Alemania y Londres',
        banderas: ['de', 'gb'],
        description: 'El trabajo como lo que nos hace humanos y su deformación en el capitalismo: las cuatro alienaciones, la alienación política y religiosa, el fetichismo de la mercancía y la alienación hoy.',
        icon: '🏭',
        gradient: 'linear-gradient(135deg, #c53030 0%, #805ad5 100%)',
        difficulty: 'UNIDAD_II',
        questions: 13,
        timeEstimate: 15,
        prerequisites: [],
        color: '#c53030',
        contentFile: 'themes/marx_alienacion/content.html'
    },
    {
        id: 'nietzsche_superhombre',
        title: 'Nietzsche: La Muerte de Dios y el Superhombre',
        epoca: 's. XIX',
        lugar: 'Alemania y Suiza',
        banderas: ['de', 'ch'],
        description: 'Dios ha muerto: el nihilismo, la crítica a la moral del rebaño, la voluntad de poder, el eterno retorno, las tres transformaciones y el superhombre, fiel a la tierra.',
        icon: '⚡',
        gradient: 'linear-gradient(135deg, #1a202c 0%, #d69e2e 100%)',
        difficulty: 'UNIDAD_II',
        questions: 13,
        timeEstimate: 15,
        prerequisites: [],
        color: '#d69e2e',
        contentFile: 'themes/nietzsche_superhombre/content.html'
    },
    {
        id: "sartre",
        title: "Jean-Paul Sartre: El ser humano es libertad", 
        epoca: 's. XX',
        lugar: 'París',
        banderas: ['fr'],
        description: "Existencialismo: la existencia precede a la esencia, condenados a ser libres, angustia, desamparo, desesperación, mala fe, la mirada del otro y autenticidad.",
        icon: "🌀",
        gradient: "linear-gradient(135deg, #222831 0%, #393e46 50%, #00adb5 100%)",
        difficulty: "UNIDAD_II",
        questions: 13,
        timeEstimate: 14,
        prerequisites: [],
        color: "#00adb5",
        contentFile: "themes/sartre/content.html" // v2.0 (2026-11-25): tema completo
    },
    // 2026-11-24: reemplaza la tarjeta «Ernst Cassirer: El ser humano como animal simbólico»
    // (id "cassirer"); Cassirer queda dentro de este tema junto con Maliandi y Savater.
    {
        id: 'simbolo_tecnica_muerte',
        title: 'Símbolo, Técnica y Muerte: ¿Qué nos hace humanos?',
        epoca: 's. XX–XXI',
        lugar: 'Alemania, Argentina y España',
        banderas: ['de', 'ar', 'es'],
        description: 'Tres respuestas del siglo XX: el animal simbólico (Cassirer), el animal técnico y su responsabilidad (Maliandi) y el ser que sabe que va a morir (Savater).',
        icon: '🧩',
        gradient: 'linear-gradient(135deg, #805ad5 0%, #2b6cb0 100%)',
        difficulty: 'UNIDAD_II',
        questions: 13,
        timeEstimate: 15,
        prerequisites: [],
        color: '#805ad5',
        contentFile: 'themes/simbolo_tecnica_muerte/content.html'
    },
    {
        id: 'etica',
        title: 'Ética y Moral',
        epoca: 'De Grecia a hoy',
        description: 'Explora dilemas morales, libertad, responsabilidad y los grandes debates sobre cómo debemos actuar.',
        icon: '🧭',
        gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        difficulty: 'UNIDAD_III',
        questions: 12,
        timeEstimate: 8,
        prerequisites: [],
        color: '#667eea',
        contentFile: 'themes/etica/content.html'
    },
    {
        id: 'etica_aristoteles',
        title: 'Aristóteles: Lo Bueno es la Felicidad',
        epoca: 's. IV a. C.',
        lugar: 'Atenas',
        banderas: ['gr'],
        description: 'Descubre la ética aristotélica: la felicidad como fin último, la virtud como término medio y la vida contemplativa.',
        icon: '🏛️',
        gradient: 'linear-gradient(135deg, #d4af37 0%, #ffd700 100%)',
        difficulty: 'UNIDAD_III',
        questions: 13,
        timeEstimate: 10,
        prerequisites: [],
        // prerequisites: ['etica'],
        color: '#d4af37',
        contentFile: 'themes/etica_aristoteles/content.html'
    },
    {
    id: 'hedonismo',
    title: 'Hedonismo: El Placer como Fin de la Vida',
    epoca: 's. IV–III a. C.',
    lugar: 'Atenas',
    banderas: ['gr'],
    description: 'Explora la búsqueda del placer y la felicidad desde Epicuro hasta las interpretaciones modernas: ataraxia, placeres superiores y la vida serena.',
    icon: '🌸',
    gradient: 'linear-gradient(135deg, #ff6b6b 0%, #ffa500 100%)',
    difficulty: 'UNIDAD_III',
    questions: 14,
    timeEstimate: 12,
    prerequisites: [],
    color: '#ff6b6b',
    contentFile: 'themes/hedonismo/content.html'
    },
    {
        id: 'antropocentrismo',
        title: 'Antropocentrismo: El Humano en el Centro del Universo',
        epoca: 's. XV–XVI',
        lugar: 'Italia (Renacimiento)',
        banderas: ['it'],
        description: 'Del teocentrismo medieval al ser humano en el centro: el Renacimiento, el humanismo y la dignidad del hombre según Pico della Mirandola, el dominio de la naturaleza y la crítica ecológica.',
        icon: '🎭',
        gradient: 'linear-gradient(135deg, #d4af37 0%, #ffd700 100%)',
        difficulty: 'UNIDAD_III',
        questions: 13,
        timeEstimate: 15,
        prerequisites: [],
        // prerequisites: ['etica'],
        color: '#d4af37',
        contentFile: 'themes/antropocentrismo/content.html'
    },
    {
    id: 'etica_kant',
    title: 'Ética Kantiana: Lo Bueno es lo que se Hace por Deber',
    epoca: 's. XVIII',
    lugar: 'Königsberg (Prusia)',
    banderas: ['de'],
    description: 'La ética del deber de Kant: buena voluntad, imperativo categórico, la humanidad como fin y la dignidad de las personas.',
    icon: '⚖️',
    gradient: 'linear-gradient(135deg, #1d4ed8 0%, #3b82f6 100%)',
    difficulty: 'UNIDAD_III',
    questions: 13,
    timeEstimate: 15,
    prerequisites: [],
    color: '#1d4ed8',
    contentFile: 'themes/etica_kant/content.html'
    },
    {
        id: 'utilitarismo',
        title: 'Utilitarismo: La Mayor Felicidad para el Mayor Número de Personas',
        epoca: 's. XIX',
        lugar: 'Inglaterra',
        banderas: ['gb'],
        description: 'La ética de la mayor felicidad: Bentham y el cálculo del placer, Mill y los placeres superiores, la imparcialidad, el acto y la regla, y la libertad.',
        icon: '🎯',
        gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        difficulty: 'UNIDAD_III',
        questions: 13,
        timeEstimate: 15,
        prerequisites: [],
        color: '#667eea',
        contentFile: 'themes/utilitarismo/content.html'
    },
    {
        id: 'pragmatismo',
        title: 'Pragmatismo: Lo Verdadero es lo Práctico',
        epoca: 's. XIX–XX',
        lugar: 'Estados Unidos',
        banderas: ['us'],
        description: 'La filosofía americana que evalúa las ideas por sus consecuencias prácticas: el significado según Peirce, la verdad que funciona de James y aprender haciendo con Dewey.',
        icon: '🛠️',
        gradient: 'linear-gradient(135deg, #ff9500 0%, #ff6b35 100%)',
        difficulty: 'UNIDAD_III',
        questions: 13,
        timeEstimate: 15,
        prerequisites: [],
        color: '#ff9500',
        contentFile: 'themes/pragmatismo/content.html' //themes\pragmatismo\content.html
    },    
    // {
    //     id: 'epistemologia',
    //     title: 'Conocimiento y Verdad',
    //     description: 'Analiza qué es el conocimiento, cómo lo adquirimos y los límites de lo que podemos saber.',
    //     icon: '🔍',
    //     gradient: 'linear-gradient(135deg, #4caf50 0%, #a08c45ff 100%)',
    //     difficulty: 'avanzado',
    //     questions: 12,
    //     timeEstimate: 10,
    //     prerequisites: [],
    //     color: '#4caf50',
    //     contentFile: 'content/epistemologia.html'
    // },
    // {
    //     id: 'logica',
    //     title: '🧠 Lógica y Argumentación',
    //     description: 'Domina el arte del razonamiento válido, falacias lógicas y construcción de argumentos sólidos.',
    //     icon: '🧠',
    //     gradient: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
    //     difficulty: 'avanzado',
    //     questions: 15,
    //     timeEstimate: 12,
    //     prerequisites: ['etica'],
    //     color: '#ff9800',
    //     contentFile: 'content/logica.html'
    // },
    // {
    //     id: 'metafisica',
    //     title: '🌌 Realidad y Existencia',
    //     description: 'Profundiza en la naturaleza del ser, la realidad, el tiempo, el espacio y la existencia misma.',
    //     icon: '🌌',
    //     gradient: 'linear-gradient(135deg, #9c27b0 0%, #673ab7 100%)',
    //     difficulty: 'avanzado',
    //     questions: 18,
    //     timeEstimate: 15,
    //     prerequisites: ['epistemologia'],
    //     color: '#9c27b0',
    //     contentFile: 'content/metafisica.html'
    // },
    // {
    //     id: 'estetica',
    //     title: '🎨 Belleza y Arte',
    //     description: 'Examina la naturaleza de la belleza, el arte, el gusto estético y la experiencia artística.',
    //     icon: '🎨',
    //     gradient: 'linear-gradient(135deg, #e91e63 0%, #ad1457 100%)',
    //     difficulty: 'avanzado',
    //     questions: 10,
    //     timeEstimate: 8,
    //     prerequisites: ['etica'],
    //     color: '#e91e63',
    //     contentFile: 'content/estetica.html'
    // },
    // {
    //     id: 'filosofia-politica',
    //     title: '🏛️ Poder y Sociedad',
    //     description: 'Estudia la justicia, el poder, los derechos humanos y las formas ideales de organización social.',
    //     icon: '🏛️',
    //     gradient: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
    //     difficulty: 'avanzado',
    //     questions: 20,
    //     timeEstimate: 18,
    //     prerequisites: ['etica', 'logica'],
    //     color: '#f44336',
    //     contentFile: 'content/filosofia-politica.html'
    // },
    {
    id: "proyecto_T2",
    title: "Proyecto de Antropología Filosófica",
    description: "Detective filosófico: cinco casos sobre el misterio humano (cuerpo y alma, libertad, trabajo y técnica, qué nos hace humanos, individuo y sociedad), con una guía completa paso a paso.",  // 2026-12-16
    icon: "✨",
    gradient: "linear-gradient(135deg, #6b00f5 0%, #9b5cff 50%, #cdb7ff 100%)",
    difficulty: "PROYECTO_TRIMESTRAL",
    cierreDe: "UNIDAD_II",   // 2026-12-16: también aparece al final de la Unidad 2
    questions: 0,
    timeEstimate: 240,
    prerequisites: [],
    //   prerequisites: ["cassirer","sartre","etica","etica_aristoteles","etica_kant"],
    color: "#8a5cf6",
    contentFile: "projects/project_t2.html", //C:\JulioPrograma\prueba_filo\prueba_filo\projects\project_t2.html
    useModularConfig: true,
    type: 'intermedio'
    },
    {
    id: "proyecto_T3",
    title: "Proyecto Final: Grandes preguntas",
    description: "Dios desde la filosofía o el sentido de la vida: investigación, debate en grupos, afiche y exposición, con una guía completa paso a paso.",
    icon: "✨",
    gradient: "linear-gradient(135deg, #f74513ff 0%, #d0e833ff 50%, #42a714ff 100%)",
    difficulty: "PROYECTO_TRIMESTRAL",
    cierreDe: "UNIDAD_III",  // 2026-12-16: también aparece al final de la Unidad 3
    questions: 0,
    timeEstimate: 240,
    prerequisites: [],
    //   prerequisites: ["cassirer","sartre","etica","etica_aristoteles","etica_kant"],
    color: "#264befff",
    contentFile: "projects/project_t3.html", //C:\JulioPrograma\prueba_filo\prueba_filo\projects\project_t2.html
    useModularConfig: true,
    type: 'intermedio'
    },
    {
        id: 'dialogo_aristoteles',
        title: 'Diálogo con Aristóteles',
        description: 'Conversa con el maestro de la ética de la virtud sobre el término medio y la eudaimonía.',
        icon: '🏛️',
        gradient: 'linear-gradient(135deg, #d4af37 0%, #ffd700 100%)',
        difficulty: 'DIALOGO',
        questions: 7,   // 2026-12-16: el chat tiene 7 intercambios
        timeEstimate: 15,
        prerequisites: [],
        // prerequisites: ['etica', 'etica_aristoteles'],
        color: '#d4af37',
        contentFile: 'dialogo/index.html',
        type: 'dialogo'
    },
    {
        id: 'dialogo_proyecto',   // 2026-12-16: «Diálogo para tu proyecto» (dialogo/proyecto.html)
        title: 'Diálogo para tu proyecto',
        description: 'Prepará el Detective filosófico o el Proyecto Final conversando con Sócrates o con un pensador de tu caso: afiná la pregunta, poné a prueba tu hipótesis y llevate tu ficha.',
        icon: '🧭',
        gradient: 'linear-gradient(135deg, #805ad5 0%, #b794f4 100%)',
        difficulty: 'DIALOGO',
        questions: 8,
        timeEstimate: 15,
        prerequisites: [],
        color: '#805ad5',
        contentFile: 'dialogo/proyecto.html',
        type: 'dialogo'
    },
    {
        id: 'orientacion_vocacional',
        title: 'Orientación Vocacional Filosófica',
        description: 'Descubrí qué te gusta y para qué sos buena/o con un autotest, un diálogo reflexivo y un ejercicio con Sartre. Llevate tu plan con opciones gratuitas de Tucumán (oficios, tecnicaturas, carreras y fuerzas de seguridad), fechas de inscripción y recordatorios.',  // v3.0 (2026-12-21)
        icon: '🎓',
        gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        difficulty: 'VOCACIONAL',   // 2026-12-16: grupo propio «Vocacional» (antes 'DIALOGO')
        questions: 10,
        timeEstimate: 20,
        prerequisites: [],
        color: '#667eea',
        contentFile: 'themes/orientacion_vocacional/content.html',
        type: 'dialogo'
    },
    // --- RELATOS (2026-12-23): lectura distendida, sin puntaje ni progreso (relatos/relatos.js) ---
    // Tarjeta única que reemplaza a todos los relatos en «Todo» (no aparece en el filtro «Relatos»)
    {
        id: 'relatos_para_pensar',
        title: 'Relatos para pensar',
        description: 'Mitos, leyendas, parábolas, cuentos y anécdotas que enseñan a vivir mejor, para leer con calma y sin nota. Con «¿Cómo estás hoy?», para elegir según lo que sentís.',
        icon: '📖',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS_TODOS',
        fijoRelatos: 2,      // segunda tarjeta fija en «Relatos»
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html',
        type: 'relato'
    },
    // Recorrido interior: 4 etapas con 16 relatos en orden (se ve en «Todo» y al principio de «Relatos»)
    {
        id: 'relatos_recorrido',
        title: 'Recorrido interior',
        description: 'Un camino en cuatro etapas: mirarse por dentro, sanar y aceptarse, encontrar el para qué y dejar huella. Con relatos para leer en orden, sin preguntas ni notas.',
        icon: '🧭',
        gradient: 'linear-gradient(135deg, #2c5282 0%, #805ad5 100%)',
        difficulty: 'RELATOS',
        badge: 'RECORRIDO',
        recorrido: true,
        fijoRelatos: 1,      // primera tarjeta fija en «Relatos»
        questions: 0,
        timeEstimate: 39,
        prerequisites: [],
        color: '#805ad5',
        contentFile: 'relatos/relato.html?recorrido',
        type: 'relato'
    },
    {
        id: 'relato_giges',
        title: 'El anillo de Giges',
        description: 'Un pastor encuentra un anillo que lo vuelve invisible. ¿Serías justo si nadie pudiera verte? Un mito que cuenta Platón.',
        icon: '💍',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=giges',
        type: 'relato'
    },
    {
        id: 'relato_midas',
        title: 'El rey Midas y el toque de oro',
        description: 'Un rey pide que todo lo que toque se vuelva oro… y descubre el precio de su deseo. Un mito sobre la riqueza y la felicidad.',
        icon: '👑',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=midas',
        type: 'relato'
    },
    {
        id: 'relato_diogenes',
        title: 'Diógenes y Alejandro',
        description: 'El rey más poderoso le ofrece todo a un filósofo que vive en una tinaja. Su respuesta: «Correte, que me tapás el sol».',
        icon: '🏺',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=diogenes',
        type: 'relato'
    },
    {
        id: 'relato_icaro',
        title: 'Ícaro y Dédalo',
        description: 'Un padre fabrica alas para escapar de una isla y le da un consejo a su hijo: volar por el medio. Un mito sobre la prudencia y los límites.',
        icon: '☀️',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=icaro',
        type: 'relato'
    },
    {
        id: 'relato_narciso',
        title: 'Narciso y Eco',
        description: 'Un joven se enamora de su propio reflejo y una ninfa solo puede repetir lo que oye. Un mito sobre la imagen y la escucha.',
        icon: '🌼',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=narciso',
        type: 'relato'
    },
    {
        id: 'relato_dos_lobos',
        title: 'Los dos lobos',
        description: 'Un abuelo le cuenta a su nieto que adentro de cada persona pelean dos lobos. ¿Cuál gana?',
        icon: '🐺',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 2,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=dos_lobos',
        type: 'relato'
    },
    {
        id: 'relato_hilo_rojo',
        title: 'El hilo rojo',
        description: 'Una leyenda china: un hilo invisible une a las personas que están destinadas a encontrarse. Sobre los vínculos y el prejuicio.',
        icon: '🧶',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=hilo_rojo',
        type: 'relato'
    },
    {
        id: 'relato_kakuy',
        title: 'La leyenda del Kakuy',
        description: 'En el monte santiagueño y tucumano, un pájaro llora de noche llamando a su hermano. Una leyenda sobre valorar a tiempo.',
        icon: '🦉',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=kakuy',
        type: 'relato'
    },
    {
        id: 'relato_coquena',
        title: 'El Coquena, cuidador de la Puna',
        description: 'En la Puna, un hombrecito invisible cuida a las vicuñas: castiga la codicia y premia a quien cuida. Una leyenda del norte argentino.',
        icon: '🦙',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=coquena',
        type: 'relato'
    },
    {
        id: 'relato_elefante',
        title: 'El elefante encadenado',
        description: '¿Por qué un elefante enorme no se escapa de una estaca diminuta? Una parábola sobre las creencias que nos atan.',
        icon: '🐘',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 2,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=elefante',
        type: 'relato'
    },
    {
        id: 'relato_anillo',
        title: 'El verdadero valor del anillo',
        description: 'Un joven que se siente poca cosa tiene que vender un anillo. Una parábola sobre el valor de cada persona.',
        icon: '💎',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=anillo',
        type: 'relato'
    },
    {
        id: 'relato_rana',
        title: 'La rana hervida',
        description: 'Una rana en una olla que se calienta de a poco. Una fábula sobre lo que nos daña sin que nos demos cuenta.',
        icon: '🐸',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 2,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=rana',
        type: 'relato'
    },
    {
        id: 'relato_aguila',
        title: 'El águila y la gallina',
        description: 'Un águila criada entre gallinas cree que es una gallina. Una fábula sobre lo que podemos llegar a ser.',
        icon: '🦅',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=aguila',
        type: 'relato'
    },
    {
        id: 'relato_plumas',
        title: 'Las plumas al viento',
        description: 'Un hombre difunde un rumor falso y un sabio le pide que junte las plumas de una almohada. Sobre el poder de las palabras.',
        icon: '🪶',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 2,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=plumas',
        type: 'relato'
    },
    {
        id: 'relato_camisa',
        title: 'La camisa del hombre feliz',
        description: 'Un rey enfermo de tristeza solo se curará con la camisa de un hombre feliz. ¿Dónde encontrarlo?',
        icon: '👕',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=camisa',
        type: 'relato'
    },
    {
        id: 'relato_abeja',
        title: 'La abeja haragana',
        description: 'Una abeja que no quiere trabajar se queda afuera de la colmena una noche de frío. Un cuento de Horacio Quiroga.',
        icon: '🐝',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=abeja',
        type: 'relato'
    },
    {
        id: 'relato_espejo',
        title: 'El espejo chino',
        description: 'Un campesino compra un espejo sin saber qué es, y cada uno de su familia ve en él algo distinto.',
        icon: '🪞',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 2,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=espejo',
        type: 'relato'
    },
    // Recorrido interior (2026-12-23): textos nuevos que lo completan
    {
        id: 'relato_rumi',
        title: 'La casa de huéspedes',
        description: 'Un poeta de hace ochocientos años compara a cada persona con una posada donde llegan visitas: la alegría, la tristeza, el enojo.',
        icon: '🚪',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 2,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=rumi',
        type: 'relato'
    },
    {
        id: 'relato_tagore',
        title: 'Los pájaros perdidos de Tagore',
        description: 'Frases pequeñas como semillas, de un poeta y maestro que daba clases bajo los árboles y que vivió un tiempo en la Argentina.',
        icon: '🐦',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 2,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=tagore',
        type: 'relato'
    },
    {
        id: 'relato_heraclito',
        title: 'Heráclito y el río',
        description: 'Nadie se baña dos veces en el mismo río. Un filósofo solitario que enseña que todo cambia, también lo que hoy duele.',
        icon: '🏞️',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 2,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=heraclito',
        type: 'relato'
    },
    {
        id: 'relato_seneca',
        title: 'Séneca y el tiempo',
        description: 'Un filósofo le escribe a un amigo lleno de ocupaciones: no es que tengamos poco tiempo, es que perdemos mucho.',
        icon: '⏳',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 2,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=seneca',
        type: 'relato'
    },
    {
        id: 'relato_hipatia',
        title: 'Hipatia de Alejandría',
        description: 'Una mujer que enseñaba matemática y filosofía en la calle, cuando casi ninguna podía estudiar. Y una lección sobre las frases falsas.',
        icon: '📐',
        gradient: 'linear-gradient(135deg, #b7791f 0%, #f6e05e 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#b7791f',
        contentFile: 'relatos/relato.html?r=hipatia',
        type: 'relato'
    },
    // «Para creer en vos» (2026-12-23): autoestima de alumnas y alumnos callados y aplicados
    {
        id: 'relato_patito',
        title: 'El patito feo',
        description: 'Un pichón distinto a todos crece creyendo que es feo, hasta que se ve de verdad. El cuento de Andersen, leído de otra manera.',
        icon: '🦢',
        gradient: 'linear-gradient(135deg, #2f855a 0%, #68d391 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#2f855a',
        contentFile: 'relatos/relato.html?r=patito',
        type: 'relato'
    },
    {
        id: 'relato_oraculo',
        title: 'Sócrates y el oráculo',
        description: 'El oráculo dice que nadie es más sabio que Sócrates, y él no lo puede creer. Para cuando dudás de vos aunque te va bien.',
        icon: '🏛️',
        gradient: 'linear-gradient(135deg, #2f855a 0%, #68d391 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#2f855a',
        contentFile: 'relatos/relato.html?r=oraculo',
        type: 'relato'
    },
    {
        id: 'relato_epicteto',
        title: 'Epicteto y la voz de adentro',
        description: 'Un esclavo que llegó a ser filósofo enseña a escuchar con cuidado la voz que nos habla por dentro.',
        icon: '🪔',
        gradient: 'linear-gradient(135deg, #2f855a 0%, #68d391 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 2,
        prerequisites: [],
        color: '#2f855a',
        contentFile: 'relatos/relato.html?r=epicteto',
        type: 'relato'
    },
    {
        id: 'relato_tapiz',
        title: 'La falla del tapiz',
        description: 'Una tejedora quiere deshacer semanas de trabajo por un nudo equivocado, y su abuela le muestra un secreto. Sobre el perfeccionismo.',
        icon: '🧵',
        gradient: 'linear-gradient(135deg, #2f855a 0%, #68d391 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#2f855a',
        contentFile: 'relatos/relato.html?r=tapiz',
        type: 'relato'
    },
    {
        id: 'relato_sor_juana',
        title: 'Sor Juana y las ganas de saber',
        description: 'De chica se cortaba el pelo si no aprendía rápido y quiso disfrazarse de varón para ir a la universidad. Para quien tiene ganas de saber.',
        icon: '📚',
        gradient: 'linear-gradient(135deg, #2f855a 0%, #68d391 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#2f855a',
        contentFile: 'relatos/relato.html?r=sor_juana',
        type: 'relato'
    },
    // «Para los días difíciles» (2026-12-23): relatos para acompañar a quien pasa un mal momento
    {
        id: 'relato_vasija',
        title: 'La vasija agrietada',
        description: 'Una vasija con una grieta se siente inútil porque pierde agua en el camino… hasta que ve lo que crece a su lado. Para los días difíciles.',
        icon: '💧',
        gradient: 'linear-gradient(135deg, #805ad5 0%, #b794f4 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#805ad5',
        contentFile: 'relatos/relato.html?r=vasija',
        type: 'relato'
    },
    {
        id: 'relato_arbol_problemas',
        title: 'El árbol de los problemas',
        description: 'Un carpintero tiene un ritual antes de entrar a su casa: colgar sus problemas en un árbol. Para cuando todo pesa demasiado.',
        icon: '🌳',
        gradient: 'linear-gradient(135deg, #805ad5 0%, #b794f4 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 2,
        prerequisites: [],
        color: '#805ad5',
        contentFile: 'relatos/relato.html?r=arbol_problemas',
        type: 'relato'
    },
    {
        id: 'relato_clavos',
        title: 'Los clavos en la cerca',
        description: 'Un chico clava un clavo en la cerca cada vez que se enoja. Una historia sobre las marcas que quedan y sobre seguir en pie.',
        icon: '🔨',
        gradient: 'linear-gradient(135deg, #805ad5 0%, #b794f4 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 2,
        prerequisites: [],
        color: '#805ad5',
        contentFile: 'relatos/relato.html?r=clavos',
        type: 'relato'
    },
    {
        id: 'relato_zorro',
        title: 'El principito y el zorro',
        description: 'El principito se siente solo y un zorro le enseña qué quiere decir crear lazos. Para cuando te sentís solo o sola.',
        icon: '🦊',
        gradient: 'linear-gradient(135deg, #805ad5 0%, #b794f4 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#805ad5',
        contentFile: 'relatos/relato.html?r=zorro',
        type: 'relato'
    },
    {
        id: 'relato_albatros',
        title: 'El albatros',
        description: 'Un ave majestuosa en el cielo se vuelve torpe en la cubierta de un barco. Un poema de Baudelaire para cuando te sentís fuera de lugar.',
        icon: '🌊',
        gradient: 'linear-gradient(135deg, #805ad5 0%, #b794f4 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 2,
        prerequisites: [],
        color: '#805ad5',
        contentFile: 'relatos/relato.html?r=albatros',
        type: 'relato'
    },
    {
        id: 'relato_kintsugi',
        title: 'El kintsugi',
        description: 'En Japón, lo que se rompe se repara con oro, y las grietas se vuelven parte de su belleza.',
        icon: '🍵',
        gradient: 'linear-gradient(135deg, #805ad5 0%, #b794f4 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 2,
        prerequisites: [],
        color: '#805ad5',
        contentFile: 'relatos/relato.html?r=kintsugi',
        type: 'relato'
    },
    {
        id: 'relato_frankl',
        title: 'Viktor Frankl y el «para qué»',
        description: 'La historia real de un médico que sobrevivió a los campos de concentración y descubrió la fuerza de tener un «para qué».',
        icon: '🕯️',
        gradient: 'linear-gradient(135deg, #805ad5 0%, #b794f4 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 3,
        prerequisites: [],
        color: '#805ad5',
        contentFile: 'relatos/relato.html?r=frankl',
        type: 'relato'
    },
    {
        id: 'relato_algarrobo',
        title: 'El anciano y el algarrobo',
        description: 'Un anciano planta un árbol que va a tardar setenta años en dar frutos. ¿Para qué? Para cuando no ves los resultados.',
        icon: '🌱',
        gradient: 'linear-gradient(135deg, #805ad5 0%, #b794f4 100%)',
        difficulty: 'RELATOS',
        questions: 0,
        timeEstimate: 2,
        prerequisites: [],
        color: '#805ad5',
        contentFile: 'relatos/relato.html?r=algarrobo',
        type: 'relato'
    },
    {
        id: 'taller_lo_que_traje',
        title: 'Taller: Lo que traje, lo que me llevo',
        description: 'Taller de cierre de egresados 2026. Seguimos desde el punto 6: el cuento del bambú, las tarjetas y el consejo para 1° año, el ensayo, lo que me llevo y la visita.',
        icon: '✍️',
        gradient: 'linear-gradient(135deg, #1f2a24 0%, #3d5045 50%, #f2c66d 100%)',
        difficulty: 'TALLER',
        questions: 0,
        timeEstimate: 120,
        prerequisites: [],
        color: '#f2c66d',
        contentFile: 'taller/taller.html?paso=6',
        type: 'taller'
    },
    // 2026-12-23: Taller «Pensar la política» (politica/politica.html): herramientas para analizar a cualquier
    // gobierno en año electoral (relatos, señales de alerta autoritaria, costos ocultos, falacias); sin puntaje
    {
        id: 'taller_politica',
        title: 'Taller: Pensar la política',
        description: 'Herramientas para pensar por tu cuenta en un año electoral: relatos, señales de alerta autoritaria, lo que se ve y lo que no se ve, y un detector de falacias. No te dice a quién votar.',
        icon: '🗳️',
        gradient: 'linear-gradient(135deg, #1a365d 0%, #2c5282 50%, #805ad5 100%)',
        difficulty: 'TALLER',
        questions: 0,
        timeEstimate: 160,
        prerequisites: [],
        color: '#2c5282',
        contentFile: 'politica/politica.html',
        type: 'taller'
    }


];

console.log(`📚 Configuración cargada: ${AVAILABLE_THEMES.length} temas disponibles`);
console.log("📚 Temas disponibles (IDs):");
AVAILABLE_THEMES.forEach(theme => {
  console.log(theme.id);
});

// ========================================
// 🎯 ELEMENTOS DEL DOM
// ========================================

const themesGrid = document.getElementById('themes-grid');
const filterButtons = document.querySelectorAll('.filter-btn');
const statsContainer = document.getElementById('stats-container');
const aboutModal = document.getElementById('about-modal');
const aboutBtn = document.getElementById('about-btn');
const clearDataBtn = document.getElementById('clear-data-btn');
const closeModal = document.querySelector('.close');

// Elementos de estadísticas
const totalCompletedElement = document.getElementById('total-completed');
const totalScoreElement = document.getElementById('total-score');
const totalTimeElement = document.getElementById('total-time');

console.log('🎮 Elementos DOM inicializados');

// ========================================
// 💾 GESTIÓN DE DATOS LOCALES
// ========================================

/**
 * Obtiene el progreso guardado del usuario
 * @returns {Object} Datos de progreso del usuario
 */
function getUserProgress() {
    const defaultProgress = {
        completedThemes: {},
        totalTime: 0,
        lastVisit: new Date().toISOString()
    };
    
    try {
        const saved = localStorage.getItem('filosofia-quiz-progress');
        return saved ? { ...defaultProgress, ...JSON.parse(saved) } : defaultProgress;
    } catch (error) {
        console.warn('⚠️ Error al cargar progreso:', error);
        return defaultProgress;
    }
}

/**
 * Guarda el progreso del usuario
 * @param {Object} progress - Datos de progreso a guardar
 */
function saveUserProgress(progress) {
    try {
        localStorage.setItem('filosofia-quiz-progress', JSON.stringify({
            ...progress,
            lastVisit: new Date().toISOString()
        }));
        console.log('💾 Progreso guardado exitosamente');
    } catch (error) {
        console.error('❌ Error al guardar progreso:', error);
    }
}

/**
 * Limpia todos los datos guardados
 */
function clearUserData() {
    if (confirm('¿Estás seguro de que quieres eliminar todo tu progreso? Esta acción no se puede deshacer.')) {
        localStorage.removeItem('filosofia-quiz-progress');
        console.log('🗑️ Datos eliminados');
        location.reload();
    }
}

// ========================================
// 📊 ACTUALIZACIÓN DE ESTADÍSTICAS
// ========================================

/**
 * Actualiza las estadísticas globales del usuario
 */
function updateGlobalStats() {
    console.log('📊 Actualizando estadísticas globales...');
    const startStatsTime = performance.now();
    
    const progress = getUserProgress();
    const completed = Object.keys(progress.completedThemes);
    
    // Calcular estadísticas
    const totalCompleted = completed.length;
    const totalScores = completed.map(themeId => progress.completedThemes[themeId].score || 0);
    const averageScore = totalScores.length > 0 
        ? Math.round(totalScores.reduce((a, b) => a + b, 0) / totalScores.length) 
        : 0;
    const totalMinutes = Math.round(progress.totalTime / 60000) || 0;
    
    // Actualizar elementos
    totalCompletedElement.textContent = totalCompleted;
    totalScoreElement.textContent = `${averageScore}%`;
    totalTimeElement.textContent = `${totalMinutes}min`;
    
    const endStatsTime = performance.now();
    console.log(`✅ Estadísticas actualizadas en ${(endStatsTime - startStatsTime).toFixed(2)}ms`);
}

// ========================================
// 🎨 RENDERIZADO DE TEMAS
// ========================================

/**
 * Verifica si un tema está desbloqueado
 * @param {Object} theme - Tema a verificar
 * @returns {boolean} True si está desbloqueado
 */
function isThemeUnlocked(theme) {
    if (theme.prerequisites.length === 0) return true;
    
    const progress = getUserProgress();
    return theme.prerequisites.every(prereq => 
        progress.completedThemes[prereq] && 
        progress.completedThemes[prereq].score >= 0
    );
}

/**
 * Obtiene el progreso de un tema específico
 * @param {string} themeId - ID del tema
 * @returns {Object|null} Datos de progreso del tema
 */
function getThemeProgress(themeId) {
    const progress = getUserProgress();
    return progress.completedThemes[themeId] || null;
}

/**
 * Renderiza una tarjeta de tema
 * @param {Object} theme - Datos del tema
 * @returns {HTMLElement} Elemento de la tarjeta
 */

// Orientación espacio-temporal (2026-11-25): siglo y lugar con banderas bajo el título.
// Las banderas son SVG propios (img/banderas/): Windows no dibuja los emojis de bandera.
const NOMBRES_BANDERA = { gr: 'Grecia', it: 'Italia', fr: 'Francia', nl: 'Países Bajos', de: 'Alemania', gb: 'Reino Unido', ch: 'Suiza', ar: 'Argentina', es: 'España', us: 'Estados Unidos' };
function lineaEpoca(theme) {
    if (!theme.epoca) return '';
    const banderas = (theme.banderas || []).map(c =>
        `<img class="theme-bandera" src="img/banderas/${c}.svg" alt="${NOMBRES_BANDERA[c] || c}" title="${NOMBRES_BANDERA[c] || c}" width="18" height="12">`).join('');
    const lugar = theme.lugar ? ` · ${banderas} ${theme.lugar}` : '';
    return `<p class="theme-epoca">🕰️ ${theme.epoca}${lugar}</p>`;
}

// «Tema N de M» (orden de la unidad) y «Cierre de la Unidad N» (proyectos), 2026-12-16
const NUMERO_UNIDAD = { UNIDAD_I: 1, UNIDAD_II: 2, UNIDAD_III: 3 };
function lineaOrden(theme) {
    if (/^UNIDAD_/.test(theme.difficulty || '')) {
        const temas = AVAILABLE_THEMES.filter(t => t.difficulty === theme.difficulty);
        return `<p class="theme-orden">Tema ${temas.indexOf(theme) + 1} de ${temas.length}</p>`;
    }
    if (theme.cierreDe) return `<p class="theme-orden">Cierre de la Unidad ${NUMERO_UNIDAD[theme.cierreDe]}</p>`;
    // 2026-12-23: tarjetas destacadas de Relatos (no son un relato más)
    if (typeof RELATOS !== 'undefined') {
        if (theme.recorrido && typeof RECORRIDO !== 'undefined') {
            return `<p class="theme-orden orden-destacada">Camino guiado · ${RECORRIDO.length} etapas · ${RECORRIDO.reduce((n, e) => n + e.relatos.length, 0)} relatos</p>`;
        }
        if (theme.difficulty === 'RELATOS_TODOS') return `<p class="theme-orden orden-destacada">Colección completa · ${RELATOS.length} relatos</p>`;
    }
    return '';
}

function createThemeCard(theme) {
    const isUnlocked = isThemeUnlocked(theme);
    const esUnidad = /^UNIDAD_/.test(theme.difficulty || '');
    
    const card = document.createElement('div');
    card.className = `theme-card ${!isUnlocked ? 'locked' : ''}`;
    // 2026-12-23: Recorrido interior y «Relatos para pensar» resaltan (no son un relato más)
    if (theme.fijoRelatos) card.classList.add('tarjeta-destacada', theme.recorrido ? 'destacada-recorrido' : 'destacada-coleccion');
    card.dataset.themeId = theme.id;
    card.style.setProperty('--card-gradient', theme.gradient);
    card.style.setProperty('--progress', '0%');
    
    const lockIcon = !isUnlocked ? '🔒' : '';

    // FORMATO A DIFICULTAD EN TARGET DE TEMAS EXTREMO SUP DERECHO

    let dificultadFormateada = theme.difficulty;
    let style_difficulty = '';

    if (!['PROYECTO_TRIMESTRAL', 'GAME', 'DIALOGO', 'VOCACIONAL', 'TALLER', 'RELATOS', 'RELATOS_TODOS'].includes(dificultadFormateada)) {
        dificultadFormateada = dificultadFormateada.replace(/_/g, ' ');

        if (dificultadFormateada == 'basico' || dificultadFormateada == 'UNIDAD I') {
            style_difficulty = 'basico';
        }
        else if (dificultadFormateada == 'intermedio' || dificultadFormateada == 'UNIDAD II') {
            style_difficulty = 'intermedio';
        }
        else if (dificultadFormateada == 'avanzado' || dificultadFormateada == 'UNIDAD III') {
            style_difficulty = 'avanzado';
        }
    } else if(dificultadFormateada === 'PROYECTO_TRIMESTRAL' ){
        dificultadFormateada = 'PROYECTO';
        style_difficulty = 'PROYECTO';
    } else if(dificultadFormateada === 'GAME' ){
        dificultadFormateada = 'GAME';
        style_difficulty = 'game';
    } else if(dificultadFormateada === 'DIALOGO' ){
        dificultadFormateada = 'DIÁLOGO';
        style_difficulty = 'game';
    } else if(dificultadFormateada === 'VOCACIONAL' ){
        dificultadFormateada = 'VOCACIONAL';
        style_difficulty = 'vocacional';
    } else if(dificultadFormateada === 'TALLER' ){
        dificultadFormateada = 'TALLER';
        style_difficulty = 'taller';
    } else if(dificultadFormateada === 'RELATOS' ){
        dificultadFormateada = 'RELATO';
        style_difficulty = 'relatos';
    } else if(dificultadFormateada === 'RELATOS_TODOS' ){
        dificultadFormateada = 'RELATOS';
        style_difficulty = 'relatos';
    }
    if (theme.badge) dificultadFormateada = theme.badge;   // 2026-12-23: etiqueta propia (Recorrido interior)
    if (theme.recorrido) style_difficulty = 'recorrido';
    if (theme.difficulty === 'RELATOS_TODOS') dificultadFormateada = 'COLECCIÓN';


    card.innerHTML = `
        <div class="theme-header">
            <span class="difficulty-badge difficulty-${style_difficulty}">
                ${dificultadFormateada}
            </span>
            <span class="theme-icon">${lockIcon || theme.icon}</span>
            ${lineaOrden(theme)}
            <h3 class="theme-title">${theme.title}</h3>
            ${lineaEpoca(theme)}
            <p class="theme-description">${theme.description}</p>
        </div>
        ${esUnidad ? `
        <!-- Valores reales los completa js/progreso-tarjetas.js (Firebase) -->
        <div class="theme-stats">
            <div class="theme-stat">
                <span class="theme-stat-number" data-stat="actividades">${(typeof VIDEO_CONFIG !== 'undefined' && VIDEO_CONFIG[theme.id]) ? 6 : 5}</span>
                <span class="theme-stat-label" data-stat-label="actividades">Actividades</span>
            </div>
            <div class="theme-stat">
                <span class="theme-stat-number" data-stat="tiempo">~${theme.timeEstimate}</span>
                <span class="theme-stat-label" data-stat-label="tiempo">Minutos</span>
            </div>
            <div class="theme-stat">
                <span class="theme-stat-number" data-stat="avance">—</span>
                <span class="theme-stat-label" data-stat-label="avance">Avance</span>
            </div>
        </div>` : `
        <div class="theme-stats">
            <div class="theme-stat">
                <span class="theme-stat-number">~${theme.timeEstimate}</span>
                <span class="theme-stat-label">Minutos</span>
            </div>
        </div>`}
        <div class="theme-progress"></div>
    `;
    
    if (isUnlocked) {
    card.addEventListener('click', () => {
        console.log(`🎯 Navegando al tema: ${theme.id}`);
        recordar(CLAVE_ULTIMO_TEMA, theme.id);

        const isProyecto = theme.difficulty === 'PROYECTO_TRIMESTRAL';
        const isGame     = theme.difficulty === 'GAME';
        const isDialogo     = ['DIALOGO', 'VOCACIONAL'].includes(theme.difficulty);
        const isTaller   = theme.difficulty === 'TALLER';
        const isRelato   = ['RELATOS', 'RELATOS_TODOS'].includes(theme.difficulty);   // 2026-12-23

        if (isProyecto || isGame || isDialogo || isTaller || isRelato) {
        window.location.href = theme.contentFile;   // ✅ ahora GAME abre su HTML
        console.log(`➡️ Abriendo: ${theme.contentFile}`);
        } else {
        window.location.href = `tema.html?tema=${theme.id}`;
        }
    });
    }
  
    else {
        card.addEventListener('click', () => {
            const prereqNames = theme.prerequisites.map(id => 
                AVAILABLE_THEMES.find(t => t.id === id)?.title || id
            ).join(', ');
            alert(`🔒 Para desbloquear este tema, primero completa: ${prereqNames}`);
        });
    }
    
    return card;
}

/**
 * Renderiza todos los temas en el grid
 * @param {Array} themes - Array de temas a renderizar
 */
function renderThemes(themes = AVAILABLE_THEMES) {
    console.log(`🎨 Renderizando ${themes.length} temas...`);
    const renderStart = performance.now();
    
    themesGrid.innerHTML = '';
    
    themes.forEach((theme, index) => {
        const card = createThemeCard(theme);
        card.style.animationDelay = `${index * 0.1}s`;
        card.classList.add('fade-in');
        themesGrid.appendChild(card);
    });
    
    // Pie de tarjetas con progreso real y sellos (js/progreso-tarjetas.js)
    window.aplicarProgresoTarjetas?.();
    
    const renderEnd = performance.now();
    console.log(`✅ Temas renderizados en ${(renderEnd - renderStart).toFixed(2)}ms`);
}

// ========================================
// 🔍 BÚSQUEDA Y FILTRADO
// ========================================

let currentFilter = 'all';

// ---------- MEMORIA del inicio (2026-11-27) ----------
// Último filtro elegido y último tema abierto, en este dispositivo (sobreviven a otro día).
const CLAVE_FILTRO = 'filosofia.inicio.filtro';
const CLAVE_ULTIMO_TEMA = 'filosofia.inicio.ultimoTema';
const recordar = (clave, valor) => { try { localStorage.setItem(clave, valor); } catch {} };
const recuperar = (clave) => { try { return localStorage.getItem(clave); } catch { return null; } };

/** Activa el filtro guardado (si su botón existe). */
function restaurarFiltro() {
    const guardado = recuperar(CLAVE_FILTRO);
    const boton = guardado && [...filterButtons].find(b => b.dataset.filter === guardado);
    if (!boton) return;
    filterButtons.forEach(b => b.classList.remove('active'));
    boton.classList.add('active');
    currentFilter = guardado;
}

// ---------- CATEGORÍAS DE LOS RELATOS (2026-12-23) ----------
// Renglón de botones chicos debajo de los filtros, visible solo con «Relatos» elegido.
const CLAVE_RELATO_CAT = 'filosofia.inicio.relatoCat';
const ORDEN_CATEGORIAS_RELATO = ['Mitos', 'Leyendas', 'Parábolas y fábulas', 'Cuentos', 'Poemas y frases', 'Anécdotas de filósofos', 'Para creer en vos', 'Para los días difíciles'];
const NOMBRE_CORTO_CATEGORIA = { 'Anécdotas de filósofos': 'Anécdotas' };
const CLASE_CATEGORIA = { 'Para creer en vos': 'cat-creer', 'Para los días difíciles': 'cat-dificil' };
let currentRelatoCat = 'todas';
// Botones que muestran una sola tarjeta destacada (no son categorías de relatos)
const TARJETAS_CATEGORIA = [
    { cat: 'recorrido', texto: 'Recorrido interior', clase: 'cat-recorrido', id: 'relatos_recorrido' },
    { cat: 'coleccion', texto: 'Para pensar', clase: 'cat-coleccion', id: 'relatos_para_pensar' },
];

/** Categoría de una tarjeta de relato, según relatos/relatos.js (?r=<id> de su contentFile). */
function categoriaRelato(theme) {
    const id = new URLSearchParams((theme.contentFile || '').split('?')[1] || '').get('r');
    const relato = (typeof RELATOS !== 'undefined') ? RELATOS.find(r => r.id === id) : null;
    return relato?.categoria || 'Otros';
}

/** Marca la categoría elegida (y la recuerda), sin redibujar las tarjetas. */
function elegirCategoriaRelato(cat) {
    currentRelatoCat = cat;
    recordar(CLAVE_RELATO_CAT, cat);
    document.querySelectorAll('#filtrosRelatos .relato-cat').forEach(x => x.classList.toggle('active', x.dataset.cat === cat));
}

/** Arma los botones de categoría (con la cantidad) y recupera la última elegida. */
function armarSelectorRelatos() {
    const caja = document.getElementById('filtrosRelatos');
    if (!caja) return;
    const relatos = AVAILABLE_THEMES.filter(t => t.difficulty === 'RELATOS' && !t.recorrido);
    const posicion = (c) => { const i = ORDEN_CATEGORIAS_RELATO.indexOf(c); return i < 0 ? 99 : i; };
    const categorias = [...new Set(relatos.map(categoriaRelato))].sort((a, b) => posicion(a) - posicion(b));
    const guardada = recuperar(CLAVE_RELATO_CAT);
    const propias = TARJETAS_CATEGORIA.filter(t => AVAILABLE_THEMES.some(x => x.id === t.id));
    currentRelatoCat = (categorias.includes(guardada) || propias.some(t => t.cat === guardada)) ? guardada : 'todas';

    const boton = (cat, texto, cantidad, clase) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `filter-btn relato-cat ${clase || CLASE_CATEGORIA[cat] || ''}`.trim();
        b.dataset.cat = cat;
        b.textContent = cantidad == null ? texto : `${texto} (${cantidad})`;
        b.classList.toggle('active', cat === currentRelatoCat);
        b.addEventListener('click', () => { elegirCategoriaRelato(cat); updateThemeDisplay(); });
        return b;
    };
    const titulo = document.createElement('span');
    titulo.className = 'filtros-relatos-titulo';
    titulo.textContent = 'Categorías de Relatos';
    caja.replaceChildren(
        titulo,
        boton('todas', 'Todos', relatos.length),
        ...propias.map(t => boton(t.cat, t.texto, null, t.clase)),
        ...categorias.map(c => boton(c, NOMBRE_CORTO_CATEGORIA[c] || c, relatos.filter(t => categoriaRelato(t) === c).length))
    );
}

/** Baja hasta la tarjeta del último tema abierto (si está a la vista con el filtro actual). */
function irAlUltimoTema() {
    const id = recuperar(CLAVE_ULTIMO_TEMA);
    const card = id && [...themesGrid.querySelectorAll('.theme-card, [data-theme-id]')].find(c => c.dataset.themeId === id);
    if (!card) return;
    setTimeout(() => {
        card.scrollIntoView({ block: 'center', behavior: 'smooth' });
        card.classList.add('tema-reciente');
        setTimeout(() => card.classList.remove('tema-reciente'), 2500);
    }, 400);
}

/**
 * Filtra los temas según criterios activos
 * @returns {Array} Temas filtrados
 */
function getFilteredThemes() {
    let filtered = AVAILABLE_THEMES;
    
    // Filtro por dificultad
    if (currentFilter === 'all') {
        // En «Todo», los relatos van en una sola tarjeta («Relatos para pensar», RELATOS_TODOS)
        filtered = filtered.filter(theme => theme.difficulty !== 'RELATOS' || theme.recorrido);
    } else {
        // Los proyectos de cierre también aparecen al final de su unidad (cierreDe)
        filtered = filtered.filter(theme => theme.difficulty === currentFilter || theme.cierreDe === currentFilter);
        // Relatos: en «Todos», arriba el Recorrido interior y «Relatos para pensar»; en una categoría, solo sus relatos
        if (currentFilter === 'RELATOS') {
            const relatos = filtered.filter(t => !t.fijoRelatos);
            const propia = TARJETAS_CATEGORIA.find(t => t.cat === currentRelatoCat);
            if (propia) {
                filtered = AVAILABLE_THEMES.filter(t => t.id === propia.id);
            } else if (currentRelatoCat === 'todas') {
                const fijas = AVAILABLE_THEMES.filter(t => t.fijoRelatos).sort((a, b) => a.fijoRelatos - b.fijoRelatos);
                filtered = [...fijas, ...relatos];
            } else {
                filtered = relatos.filter(theme => categoriaRelato(theme) === currentRelatoCat);
            }
        }
    }
    
    console.log(`🔍 Filtros aplicados: ${filtered.length}/${AVAILABLE_THEMES.length} temas`);
    return filtered;
}

/**
 * Actualiza la visualización con los filtros activos
 */
function updateThemeDisplay() {
    // El renglón de categorías de los relatos se ve solo con «Relatos» elegido
    document.getElementById('filtrosRelatos')?.toggleAttribute('hidden', currentFilter !== 'RELATOS');
    const filteredThemes = getFilteredThemes();
    renderThemes(filteredThemes);
    
    // Mostrar mensaje si no hay resultados
    if (filteredThemes.length === 0) {
        themesGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: var(--text-secondary);">
                <div style="font-size: 3em; margin-bottom: 20px;">🔍</div>
                <h3>No se encontraron temas</h3>
                <p>Probá con otra categoría.</p>
            </div>
        `;
    }
}

// ========================================
// 🎧 EVENT LISTENERS
// ========================================

/**
 * Configura todos los event listeners
 */
function setupEventListeners() {
    console.log('🎧 Configurando event listeners...');
    
    // Filtros de dificultad
    filterButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            // Actualizar botones activos
            filterButtons.forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');
            
            currentFilter = e.target.dataset.filter;
            recordar(CLAVE_FILTRO, currentFilter);
            // «Relatos» abre siempre en «Todos», con el Recorrido y la colección arriba (2026-12-23)
            if (currentFilter === 'RELATOS') elegirCategoriaRelato('todas');
            console.log(`🏷️ Filtro activo: ${currentFilter}`);
            updateThemeDisplay();
        });
    });
    
    // Modal de información
    aboutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        console.log('ℹ️ Abriendo modal de información');
        aboutModal.style.display = 'block';
    });
    
    closeModal.addEventListener('click', () => {
        console.log('❌ Cerrando modal');
        aboutModal.style.display = 'none';
    });
    
    window.addEventListener('click', (e) => {
        if (e.target === aboutModal) {
            aboutModal.style.display = 'none';
        }
    });
    
    // Limpiar datos
    // clearDataBtn.addEventListener('click', (e) => {
    //     e.preventDefault();
    //     clearUserData();
    // });
    // Limpiar datos (solo si el botón existe y está visible)
    if (clearDataBtn) {
        clearDataBtn.addEventListener('click', (e) => {
            e.preventDefault();
            clearUserData();
        });
    }
    
    // Escape cierra el modal de información
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') aboutModal.style.display = 'none';
    });
    
    console.log('✅ Event listeners configurados');
}

// ========================================
// 🚀 INICIALIZACIÓN
// ========================================

/**
 * Inicializa la aplicación
 */
function initializeApp() {
    console.log('🚀 Inicializando aplicación del selector...');
    const initStart = performance.now();
    
    // Configurar event listeners
    setupEventListeners();
    
    // Actualizar estadísticas
    updateGlobalStats();
    
    // Renderizar temas iniciales, con el último filtro elegido, y volver a la última tarjeta
    restaurarFiltro();
    armarSelectorRelatos();
    updateThemeDisplay();
    irAlUltimoTema();
    
    // Animación de entrada
    document.body.classList.add('fade-in');
    
    const initEnd = performance.now();
    console.log(`✅ Aplicación inicializada en ${(initEnd - initStart).toFixed(2)}ms`);
    
    // Mostrar tiempo total de carga
    const totalTime = performance.now() - startTime;
    console.log(`⚡ Tiempo total de carga: ${totalTime.toFixed(2)}ms`);
    console.log('🎮 ¡Selector de temas listo para usar!');
}

// ========================================
// 🎯 UTILIDADES ADICIONALES
// ========================================

/**
 * Maneja la navegación desde el cuestionario de vuelta al selector
 */
function handleReturnFromQuiz() {
    const urlParams = new URLSearchParams(window.location.search);
    const returning = urlParams.get('returning');
    const completedTheme = urlParams.get('completed');
    
    if (returning === 'true') {
        console.log('🔄 Usuario regresando del cuestionario');
        
        if (completedTheme) {
            // Mostrar notificación de tema completado
            setTimeout(() => {
                const theme = AVAILABLE_THEMES.find(t => t.id === completedTheme);
                if (theme) {
                    alert(`🎉 ¡Felicitaciones! Has completado: ${theme.title}`);
                }
            }, 1000);
        }
        
        // Limpiar URL
        window.history.replaceState({}, document.title, window.location.pathname);
    }
}

/**
 * Exporta estadísticas para análisis (función futura)
 */
function exportStats() {
    const progress = getUserProgress();
    const stats = {
        export_date: new Date().toISOString(),
        themes_completed: Object.keys(progress.completedThemes).length,
        total_themes: AVAILABLE_THEMES.length,
        completion_rate: (Object.keys(progress.completedThemes).length / AVAILABLE_THEMES.length * 100).toFixed(1),
        total_time_minutes: Math.round(progress.totalTime / 60000),
        detailed_progress: progress.completedThemes
    };
    
    console.log('📈 Estadísticas exportadas:', stats);
    return stats;
}

// ========================================
// 🏁 INICIO DE LA APLICACIÓN
// ========================================

// Verificar si el usuario regresa del cuestionario
// document.addEventListener('DOMContentLoaded', () => {
//     handleReturnFromQuiz();
//     initializeApp();
// });

document.addEventListener('DOMContentLoaded', () => {
    console.log('📱 DOM completamente cargado');
    handleReturnFromQuiz();
    
    // Esperar un frame para asegurar que todo esté listo
    requestAnimationFrame(() => {
        initializeApp();
        console.log('✅ Temas renderizados inicialmente');
    });
});

// Fallback: si DOMContentLoaded ya pasó
if (document.readyState === 'loading') {
    // DOM aún no cargó, esperar evento
} else {
    // DOM ya está listo, inicializar inmediatamente
    console.log('⚡ Inicialización inmediata (DOM ya listo)');
    requestAnimationFrame(() => {
        handleReturnFromQuiz();
        initializeApp();
    });
}

// ========================================

// Manejar errores globales
window.addEventListener('error', (e) => {
    console.error('❌ Error global:', e.error);
});

// Logs de rendimiento en desarrollo
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window.addEventListener('load', () => {
        setTimeout(() => {
            const stats = exportStats();
            console.log('🔧 Modo desarrollo - Estadísticas:', stats);
        }, 2000);
    });
}

// ========================================
// 🔧 CARGADOR DINÁMICO DE TEMAS
// ========================================

/**
 * Carga la configuración de un tema desde su archivo config.json
 * @param {string} themeId - ID del tema a cargar
 * @returns {Promise<Object>} Configuración del tema
 */
async function loadThemeConfig(themeId) {
    console.log(`🔧 Cargando configuración para tema: ${themeId}`);
    
    try {
        const configUrl = new URL(`themes/${themeId}/config.json`, location.href);
        const response = await fetch(configUrl.toString(), { cache: 'no-cache' });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: No se pudo cargar config.json para ${themeId}`);
        }
        
        const config = await response.json();
        
        // Validar estructura mínima
        if (!config.id || !config.meta || !config.activities) {
            throw new Error(`Configuración inválida para tema ${themeId}`);
        }
        
        console.log(`✅ Configuración de ${themeId} cargada desde config.json`);
        return config;
        
    } catch (error) {
        console.error(`❌ Error cargando configuración de ${themeId}:`, error);
        
        // Fallback a configuración hardcodeada si existe
        const fallback = AVAILABLE_THEMES.find(t => t.id === themeId);
        if (fallback) {
            console.warn(`⚠️ Usando configuración fallback para ${themeId}`);
            return convertLegacyToModular(fallback);
        }
        
        throw error;
    }
}

/**
 * Convierte tema legacy al formato modular para compatibilidad
 * @param {Object} legacyTheme - Tema en formato anterior
 * @returns {Object} Tema en formato modular
 */
function convertLegacyToModular(legacyTheme) {
    return {
        id: legacyTheme.id,
        meta: {
            title: legacyTheme.title,
            author: legacyTheme.title.split(':')[0]?.trim() || legacyTheme.id,
            icon: legacyTheme.icon,
            gradient: legacyTheme.gradient,
            difficulty: legacyTheme.difficulty,
            description: legacyTheme.description
        },
        activities: {
            quiz: {
                enabled: true,
                questions: legacyTheme.questions || 10,
                timeLimit: 50,
                timeEstimate: legacyTheme.timeEstimate || 10
            },
            conceptos: { enabled: true, levels: 6, timeEstimate: 8 },
            material: { enabled: true, sections: 8, timeEstimate: 10 },
            mapa: { enabled: true, nodes: 10, timeEstimate: 5 }
        },
        files: {
            content: legacyTheme.contentFile || `content/${legacyTheme.id}.html`,
            quiz: `${legacyTheme.id}.js`,
            conceptos: `${legacyTheme.id}.js`,
            mapa: `${legacyTheme.id}_mapa_conceptual.html`
        },
        prerequisites: legacyTheme.prerequisites || [],
        color: legacyTheme.color,
        _legacy: true // Flag interno
    };
}

/**
 * Obtiene la configuración de un tema (modular o legacy)
 * @param {string} themeId - ID del tema
 * @returns {Promise<Object>} Configuración del tema
 */
async function getThemeConfig(themeId) {
    const legacyTheme = AVAILABLE_THEMES.find(t => t.id === themeId);
    
    // Si el tema usa configuración modular, cargarla
    if (legacyTheme?.useModularConfig) {
        try {
            return await loadThemeConfig(themeId);
        } catch (error) {
            console.warn(`Fallback a configuración legacy para ${themeId}`);
            return convertLegacyToModular(legacyTheme);
        }
    }
    
    // Usar configuración legacy
    return legacyTheme ? convertLegacyToModular(legacyTheme) : null;
}

  (function () {
    const y = new Date().getFullYear();
    document.querySelectorAll('[data-year]').forEach(el => el.textContent = y);
    // Si querés que cuando cambie el año quede "2023–2026", mantiene el "desde" fijo:
    document.querySelectorAll('[data-year-range]').forEach(el => {
      const since = (el.getAttribute('data-since') || '2023').trim();
      el.innerHTML = `${since}–<span data-year>${y}</span>`;
    });
  })();