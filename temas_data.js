const TOPICS = {
  linea_tiempo: {
    icon: '⏳',
    name: 'Línea del tiempo',
    desc: '¿Progresa la humanidad? Hitos del pensamiento, el poder, la técnica, la violencia y la emancipación, de la agricultura a la inteligencia artificial, con la historia argentina.',
    biography: 'Walter Benjamin (1892–1940), filósofo alemán de la Escuela de Frankfurt. En sus Tesis sobre la filosofía de la historia criticó la idea de un progreso automático: el «ángel de la historia» mira hacia atrás y ve una catástrofe que acumula ruinas, mientras la tormenta del progreso lo empuja hacia el futuro.'
  },

  // v2026-12-14: faltaban los temas de la Unidad 1; sin entrada, el hub mostraba el id en
  // mayúsculas («PLATON») con una descripción genérica, y el examen no mostraba el nombre.
  origen: {
    icon: '📜',
    name: 'Origen de la Filosofía',
    desc: 'Del mito al logos: el asombro, la palabra filosofía, Mileto como cuna de la razón y el primer gran problema, el arché, en Tales, Anaximandro y Anaxímenes.',
    biography: 'Tales de Mileto (c. 624–546 a. C.), considerado el primer filósofo: dejó de explicar la naturaleza con mitos y buscó con la razón el arché, el principio de todas las cosas, que para él era el agua. Según la tradición, predijo un eclipse y midió las pirámides por su sombra.'
  },

  presocraticos: {
    icon: '🌊',
    name: 'Los Presocráticos',
    desc: 'El arché y la naturaleza: de los milesios a Pitágoras, Heráclito y Parménides, Zenón, Empédocles, Anaxágoras y los atomistas. El nacimiento de la metafísica.',
    biography: 'Heráclito de Éfeso (c. 540–480 a. C.), llamado «el Oscuro». Para él todo fluye (panta rhei): nadie se baña dos veces en el mismo río. El fuego es el arché y un logos, una razón común, ordena la lucha de los contrarios.'
  },

  socrates: {
    icon: '🧠',
    name: 'Sócrates',
    desc: 'El giro antropológico: del cosmos al ser humano. Los sofistas, «solo sé que no sé nada», la ironía y la mayéutica, las definiciones universales y el intelectualismo moral.',
    biography: 'Filósofo ateniense (470–399 a. C.). No escribió nada: lo conocemos por Platón y Jenofonte. Dialogaba en el ágora para que cada uno examinara su vida y buscara definiciones universales. Acusado de corromper a los jóvenes y de no creer en los dioses de la ciudad, fue condenado a beber la cicuta.'
  },

  platon: {
    icon: '🌌',
    name: 'Platón',
    desc: 'La teoría de las Ideas, la Idea del Bien y el símil del Sol, la línea dividida, la alegoría de la caverna, la dialéctica y el rey filósofo. (Ej. República)',
    biography: 'Filósofo ateniense (427–347 a. C.), discípulo de Sócrates y maestro de Aristóteles. Fundó la Academia. Distinguió el mundo sensible, cambiante, del mundo inteligible de las Ideas, eternas e inmutables, y pensó una ciudad justa gobernada por filósofos. Obra clave: República.'
  },

  aristoteles: {
    icon: '📐',
    name: 'Aristóteles',
    desc: 'La lógica (Órganon), el silogismo, la clasificación de las ciencias, la sustancia (materia y forma), acto y potencia y las cuatro causas. (Ej. Órganon, Metafísica)',
    biography: 'Filósofo griego (384–322 a. C.), nacido en Estagira, discípulo de Platón durante veinte años y fundador del Liceo. Ordenó el saber de su tiempo: creó la lógica formal, clasificó las ciencias y explicó la realidad y el cambio con la sustancia, la materia y la forma, el acto y la potencia y las cuatro causas.'
  },

  metodo: {
    icon: '🔎',
    name: 'El Método Filosófico',
    desc: 'Las herramientas de la filosofía: el asombro, la duda metódica de Descartes, el diálogo con buenos argumentos (sin falacias) y la crítica: atreverse a pensar. (Ej. Discurso del método)',
    biography: 'René Descartes (1596–1650), filósofo y matemático francés, padre de la filosofía moderna. Dudó de todo lo que se podía dudar para encontrar una verdad segura: «pienso, luego existo». Propuso cuatro reglas del método: evidencia, análisis, síntesis y enumeración. Obra clave: Discurso del método.'
  },

  dualismo_platonico: {
    icon: '🕊️',
    name: 'Platón',
    desc: 'El alma prisionera del cuerpo: dos mundos, anámnesis y las tres partes del alma. (Ej. Fedón, Fedro)',
    biography: 'Filósofo griego (427–347 a. C.), discípulo de Sócrates y fundador de la Academia. Sostuvo que el ser humano es un alma inmortal encerrada en un cuerpo mortal, que conocer es recordar las Ideas (anámnesis) y que filosofar es aprender a morir. Obras: Fedón, Fedro, Menón, República.'
  },

  antropologia_aristoteles: {
    icon: '🌱',
    name: 'Aristóteles',
    desc: 'El ser humano como unidad de cuerpo y alma: materia y forma, la escala de las almas, animal racional y político. (Ej. Acerca del alma, Política)',
    biography: 'Filósofo griego (384–322 a. C.), discípulo de Platón durante veinte años y fundador del Liceo. Rechazó el dualismo de su maestro: para él el alma es la forma del cuerpo, una sola sustancia con él. Definió al ser humano como animal racional y animal político. Obras: Acerca del alma, Política, Ética a Nicómaco.'
  },

  simbolo_tecnica_muerte: {
    icon: '🧩',
    name: 'Cassirer, Maliandi y Savater',
    desc: 'Tres respuestas a qué nos hace humanos: el animal simbólico, el animal técnico y el ser que sabe que va a morir. (Ej. Antropología filosófica, Ética: dilemas y convergencias, Las preguntas de la vida)',
    biography: 'Ernst Cassirer (1874–1945), filósofo alemán exiliado por el nazismo: el ser humano vive en un universo de símbolos (lenguaje, mito, arte, ciencia). Ricardo Maliandi (1930–2023), filósofo argentino: somos seres carenciales que sobrevivimos gracias a la técnica, y por eso necesitamos una ética de la responsabilidad. Fernando Savater (1947), filósofo español: saber que vamos a morir nos hace humanos y libres.'
  },

  cassirer: {
    icon: '🎭',
    name: 'Ernst Cassirer',
    desc: 'El hombre como creador de símbolos y cultura. (Ej. *Antropología Filosófica*)',
    biography: 'Filósofo neokantiano alemán (1874–1945). Desarrolló la teoría de las “formas simbólicas”: el ser humano conoce y crea mundo a través de sistemas simbólicos (lenguaje, mito, arte, ciencia). Obras destacadas: *Filosofía de las formas simbólicas*, *Antropología filosófica*.'
  },

  descartes_sujeto: {
    icon: '🧠',
    name: 'René Descartes',
    desc: 'Pienso, luego existo: la duda, el sujeto y el dualismo mente-cuerpo. (Ej. Discurso del método, Meditaciones metafísicas)',
    biography: 'Filósofo y matemático francés (1596–1650), padre de la filosofía moderna y del racionalismo. Buscó una certeza absoluta: dudó de los sentidos, del mundo y hasta de las matemáticas, y encontró la primera verdad en «pienso, luego existo». Separó la mente (res cogitans) del cuerpo (res extensa). Obras: Discurso del método, Meditaciones metafísicas, Las pasiones del alma.'
  },

  nietzsche_superhombre: {
    icon: '⚡',
    name: 'Friedrich Nietzsche',
    desc: 'Dios ha muerto: nihilismo, moral del rebaño, voluntad de poder, eterno retorno y superhombre. (Ej. Así habló Zaratustra, La genealogía de la moral)',
    biography: 'Filósofo alemán (1844–1900), profesor de filología que dejó la universidad por su salud. Anunció la muerte de Dios, criticó la moral del rebaño nacida del resentimiento y propuso crear valores nuevos desde la voluntad de poder. Su hermana modificó sus escritos y el nazismo los usó, pero su superhombre no es una raza: es un horizonte de autocreación. Obras: La gaya ciencia, Así habló Zaratustra, Más allá del bien y del mal, La genealogía de la moral.'
  },

  marx_alienacion: {
    icon: '🏭',
    name: 'Karl Marx',
    desc: 'El trabajo y la alienación: cuando lo que creamos se vuelve contra nosotros. (Ej. Manuscritos económico-filosóficos de 1844, El capital)',
    biography: 'Filósofo y economista alemán (1818–1883). Vivió exiliado en Londres y trabajó junto a Friedrich Engels. Sostuvo que el trabajo es lo que nos hace humanos, pero que en el capitalismo se vuelve trabajo enajenado, y que la filosofía no debe solo interpretar el mundo, sino transformarlo. Obras: Manuscritos económico-filosóficos de 1844, Tesis sobre Feuerbach, El capital.'
  },

  sartre: {
    icon: '🌀',
    name: 'Jean-Paul Sartre',
    desc: 'La existencia precede a la esencia: condenados a ser libres, angustia, mala fe y autenticidad. (Ej. El ser y la nada, El existencialismo es un humanismo)',
    biography: 'Filósofo, novelista y dramaturgo francés (1905–1980), figura del existencialismo. Sostuvo que «la existencia precede a la esencia»: no hay naturaleza humana previa, somos lo que hacemos y estamos condenados a ser libres; la mala fe es el autoengaño para huir de esa responsabilidad. Compañero de Simone de Beauvoir; rechazó el Premio Nobel en 1964. Obras: La náusea, El ser y la nada, El existencialismo es un humanismo.'
  },

  etica: {
    icon: '🧭',
    name: 'Ética y Moral',
    desc: 'Dilemas morales y responsabilidad. Exponentes: Aristóteles, Kant. (Ej. *Ética a Nicómaco*)',
    expositores: ['Aristóteles', ' Immanuel Kant', ' Jeremy Bentham', ' John Stuart Mill', ' Rosalind Hursthouse']
  },

  etica_aristoteles: {
    icon: '🏛️',
    name: 'Aristóteles',
    desc: `Felicidad como fin, virtud y término medio. (Ej. Ética a Nicómaco)`,
    biography: 'Filósofo griego (384–322 a. C.). Defendió la eudaimonía (florecimiento) como fin humano y la virtud como hábito adquirido que halla el “término medio”, guiado por la prudencia (phronesis). Obra clave: *Ética a Nicómaco*.'
  },

  hedonismo: {
    icon: '🌸',
    name: 'Hedonismo',
    desc: 'El placer como fin de la vida. Exponentes: Epicuro, J. Bentham. (Ej. *Carta a Meneceo*)',
    expositores: ['Epicuro', ' Aristipo de Cirene', ' Jeremy Bentham']
  },

  utilitarismo: {
    icon: '🎯',
    name: 'Utilitarismo',
    desc: 'La mayor felicidad para el mayor número. Exponentes: J. Bentham, J.S. Mill. (Ej. *El Utilitarismo*)',
    expositores: ['Jeremy Bentham', ' John Stuart Mill', ' Henry Sidgwick', ' Peter Singer']
  },

  pragmatismo: {
    icon: '🛠️',
    name: 'Pragmatismo',
    desc: 'La verdad se evalúa por su utilidad práctica. Exponentes: Ch. Peirce, W. James. (Ej. *Pragmatismo*)',
    expositores: ['Charles S. Peirce', ' William James', ' John Dewey']
  },

  etica_kant: {
    icon: '⚖️',
    name: 'Ética Kantiana',
    desc: 'La moral reside en el deber y la intención. (Ej. *Fundamentación de la metafísica de las costumbres*)',
    biography: 'Filósofo alemán (1724–1804). Propuso una ética deontológica basada en el imperativo categórico: obrar según máximas universalizables y tratar a las personas siempre como fines. Obras: *Fundamentación de la metafísica de las costumbres*, *Crítica de la razón práctica*.'
  },

  antropocentrismo: {
    icon: '👤',
    name: 'Antropocentrismo',
    desc: 'El ser humano como centro. Exponentes: Pico della Mirandola, L. da Vinci. (Ej. *Discurso sobre la dignidad del hombre*)',
    expositores: ['Giovanni Pico della Mirandola', ' Leonardo da Vinci', ' René Descartes']
  },

  epistemologia: {
    icon: '🔍',
    name: 'Epistemología',
    desc: 'Naturaleza, adquisición y límites del conocimiento. Exponentes: Platón, Descartes. (Ej. *Meditaciones Metafísicas*)',
    expositores: ['Platón', ' René Descartes', ' David Hume', ' Immanuel Kant', ' Karl Popper', ' Thomas Kuhn']
  },

  logica: {
    icon: '🧠',
    name: 'Lógica y Argumentación',
    desc: 'Razonamiento válido y construcción de argumentos. Exponentes: Aristóteles, B. Russell. (Ej. *Primeros Analíticos*)',
    expositores: ['Aristóteles', ' Gottlob Frege', ' Bertrand Russell', ' Alfred Tarski']
  },

  metafisica: {
    icon: '🌌',
    name: 'Metafísica',
    desc: 'Naturaleza del ser, realidad y existencia. Exponentes: Aristóteles, Kant. (Ej. *Metafísica*)',
    expositores: ['Aristóteles', ' Tomás de Aquino', ' Immanuel Kant', ' Martin Heidegger']
  },

  estetica: {
    icon: '🎨',
    name: 'Estética',
    desc: 'La naturaleza de la belleza y el arte. Exponentes: Platón, Kant. (Ej. *Crítica del juicio*)',
    expositores: ['Platón', ' Immanuel Kant', ' David Hume', ' Friedrich Nietzsche', ' Theodor W. Adorno']
  },

  'filosofia-politica': {
    icon: '🏛️',
    name: 'Filosofía Política',
    desc: 'La justicia, el poder y la sociedad. Exponentes: Platón, Maquiavelo, J. Rawls. (Ej. *El Príncipe*)',
    expositores: ['Platón', ' Nicolás Maquiavelo', ' Thomas Hobbes', ' John Locke', ' Jean-Jacques Rousseau', ' John Rawls', ' Hannah Arendt']
  }
};

    const VIDEO_CONFIG = {
      linea_tiempo: { // https://youtube.com/shorts/8m1OOYHsdsk — Short vertical hecho con NotebookLM (2026-11-27)
        youtubeId: '8m1OOYHsdsk',
        startTime: 0,
        endTime: 83,
        title: '¿Progresa la humanidad o solo nuestra tecnología?',
        duration: '1:23',
        type: 'short'   // video vertical: el hub lo muestra en 9:16
      },
      antropologia_aristoteles: { // https://www.youtube.com/watch?v=jgEC-kr73XQ (FILOSOFÍA: APRENDE Y APRUEBA); arranca después del saludo
        youtubeId: 'jgEC-kr73XQ',
        startTime: 23,
        endTime: 327,
        title: 'Antropología de Aristóteles',
        duration: '5:27'
      },
      dualismo_platonico: { // https://www.youtube.com/watch?v=pP53wnoy3Vc (teXin - Educación Virtual); 2026-11-25: cloze revisado con la transcripción, el video termina en 2:38
        youtubeId: 'pP53wnoy3Vc',
        startTime: 1,
        endTime: 158,
        title: 'Dualismo antropológico de Platón: cuerpo y alma',
        duration: '2:38'
      },
      descartes_sujeto: { // https://youtu.be/trwXp6hMN8M — 2026-11-25: hasta 14:20 (después, despedida); cloze de 16 frases con la transcripción
        youtubeId: 'trwXp6hMN8M',
        startTime: 1,
        endTime: 861,
        title: 'Descartes: de la duda al dualismo',
        duration: '14:20'
      },
      nietzsche_superhombre: { // https://youtu.be/FbvXaVJTKrU — 2026-11-25: hasta 6:48 (después el video habla de Hegel); cloze de 13 frases con la transcripción
        youtubeId: 'FbvXaVJTKrU',
        startTime: 1,
        endTime: 409,
        title: 'Nietzsche: Dios ha muerto y el superhombre',
        duration: '6:48'
      },
      marx_alienacion: { // https://youtu.be/MNamo55NDp4 — 2026-11-25: cloze de 11 frases armado con la transcripción
        youtubeId: 'MNamo55NDp4',
        startTime: 1,
        endTime: 482,
        title: 'Alienación y enajenación en Marx',
        duration: '8:01'
      },
      sartre: { // https://youtu.be/wz_1sOjHT1A — 2026-11-25: cloze de 11 frases armado con la transcripción
        youtubeId: 'wz_1sOjHT1A',
        startTime: 1,
        endTime: 260,
        title: 'Sartre: existencia, libertad y angustia',
        duration: '4:19'
      },
      etica: { // 2026-11-25: cloze revisado con la transcripción; el video se mira completo (10:31)
        youtubeId: 'eHIDwx6J-lA',
        startTime: 1,
        endTime: 632,
        title: 'Ética y Moral',
        duration: '10:31'
      }, // https://www.youtube.com/shorts/0s73cG7fJoA
      etica_aristoteles: {
        youtubeId: 'qYU0hTprTAc',
        startTime: 1,
        endTime: 361, // 2026-11-25: cloze revisado con la transcripción; corta al terminar la ética (6:01), antes de la parte de política
        title: 'Ética de Aristóteles',
        duration: '6:01'
      }, // https://www.youtube.com/shorts/0s73cG7fJoA
      hedonismo: {
        youtubeId: 'Yt0Yjtn0VSc', //https://www.youtube.com/watch?v=Yt0Yjtn0VSc
        // youtubeId: '0s73cG7fJoA', //https://www.youtube.com/watch?v=Yt0Yjtn0VSc
        startTime: 1,
        endTime: 191, // 2026-11-25: cloze revisado con la transcripción; termina en 3:10, antes del saludo final
        title: 'Hedonismo',
        duration: '3:10',
        // type: 'short'
      },
      utilitarismo: { //https://youtu.be/YU19bTA656I?si=ns1OzYx5AZyJPQKV
        youtubeId: 'YU19bTA656I', // 2026-11-25: cloze revisado con la transcripción; termina antes de la despedida
        startTime: 1,
        endTime: 117,
        title: 'Utilitarismo',
        duration: '1:57',
        // type: 'short'
      },
      pragmatismo: { // https://youtu.be/jHix800gjVQ?si=CXmquX1hq3CiA3fa
        youtubeId: 'jHix800gjVQ', // 2026-11-25: cloze revisado con la transcripción; termina antes de la invitación a suscribirse
        startTime: 1,
        endTime: 151,
        title: 'Pragmatismo',
        duration: '2:31',
        // type: 'short'
      },
      etica_kant: { // https://youtu.be/Lq0ZGcqn-Zg (La Ética en Kant); corta en la frase final (5:26), antes de las preguntas del video
        youtubeId: 'Lq0ZGcqn-Zg',
        startTime: 1,
        endTime: 326,
        title: 'Ética de Kant',
        duration: '5:26',
        // type: 'short'
      },
      antropocentrismo: { // https://www.youtube.com/watch?v=xf96Q4NAdwY — 2026-11-25: cloze revisado con la transcripción
        youtubeId: 'xf96Q4NAdwY',
        startTime: 1,
        endTime: 152,
        title: 'Antropocentrismo',
        duration: '2:32',
        // type: 'short'
      },
// 1.1 - Etimología y Origen Histórico: Del Mito al Logos
    // origen: {
    //     youtubeId: 'L2144lY93WI',
    //     startTime: 1,
    //     endTime: 481, // 8 minutos
    //     title: 'El origen de la Filosofía. El paso del mito al logos',
    //     duration: '8:00'
    // },
    // 1.1 - Etimología y Origen Histórico: Del Mito al Logos
    origen: {
      youtubeId: '4-6_Rmf6nh0',          // Del Mito al Logos: El Nacimiento de la Razón
      startTime: 1,
      endTime: 389,                       // 2026-11-24: el video dura 6:28 (antes pedía 11 minutos)
      title: 'Del Mito al Logos: Etimología y origen histórico',
      duration: '6:28'
    },


    // 1.2 - Los Inicios del Pensamiento Filosófico (Presocráticos)
    presocraticos: {
        youtubeId: 'vlIM-okP9I0',
        startTime: 1,
        endTime: 1023, // 2026-11-24: hasta 17:03 para cubrir los 11 huecos del cloze (antes cortaba en 10:01)
        title: 'Los Filósofos Presocráticos (Resumen Fácil)',
        duration: '17:03'
    },
    // 1.3 - El Giro Antropológico: Sócrates
    socrates: {
        youtubeId: 'OD7klEUAq1Y',
        // youtubeId: '81l43tKcMxQ',
        startTime: 1,
        endTime: 437, // 2026-11-24: el video dura 7:16 (antes pedía 7:30)
        title: 'La mayéutica de Sócrates',
        duration: '7:16'
    },
    // 1.4 - Platón: Mundo de las Ideas y Conocimiento
    platon: {
        youtubeId: '0cqb5BBcctY',
        startTime: 1,
        endTime: 601, // 2026-11-24: hasta 10:00 para cubrir los 16 huecos del cloze (antes cortaba en 9:01)
        title: 'Platón: ideas, alma y política',
        duration: '14:00'
    },
    // 1.5 - Aristóteles: Lógica, Ética y Metafísica
    aristoteles: {
        // youtubeId: 'jAnCP68Ch1s',
        youtubeId: 'K0Dn-_ZhmyM',
        startTime: 1,
        endTime: 1021, // 2026-11-24: hasta 17:00 para cubrir los 16 huecos del cloze (antes cortaba en 6:31)
        title: 'Aristóteles: El concepto de Sustancia',
        duration: '18:30'
    },
    // 1.6 - El Método Filosófico: Duda, Diálogo y Crítica
    metodo: {
        youtubeId: 'sdGQcNaz4JM',
        startTime: 1,
        endTime: 493, // 2026-11-24: video completo (8:12); el cloze de 13 frases lo recorre entero (antes pedía ver 12 minutos)
        title: 'El Método Filosófico: La Duda Metódica',
        duration: '8:12'
    },
    // 1.7 - Ramas Clásicas: Metafísica, Ética y Lógica
    ramas: {
        youtubeId: 'U7fqKBvsSRQ',
        startTime: 1,
        endTime: 661, // 11 minutos
        title: 'Ramas Clásicas de la Filosofía',
        duration: '11:00'
    }
    };
    // Examen oral con el filósofo: actividad final que cierra el tema.
    // Se habilita con al menos minimoActividad (60%) en CADA actividad del tema, y el
    // tema se aprueba con eso Y el examen aprobado (nota ≥ notaAprobacion).
    // El banco de preguntas está en themes/<tema>/examen.json (lo lee la Cloud Function).
    const EXAMEN_CONFIG = {
      origen: {
        filosofo: 'Tales de Mileto',
        icono: '📜',
        notaAprobacion: 6,
        minimoActividad: 60
      },
      presocraticos: {
        filosofo: 'Heráclito de Éfeso',
        icono: '🌊',
        notaAprobacion: 6,
        minimoActividad: 60
      },
      socrates: {
        filosofo: 'Sócrates',
        icono: '🧠',
        notaAprobacion: 6,
        minimoActividad: 60
      },
      platon: {
        filosofo: 'Platón',
        icono: '🌌',
        notaAprobacion: 6,
        minimoActividad: 60
      },
      aristoteles: {
        filosofo: 'Aristóteles',
        icono: '📐',
        notaAprobacion: 6,
        minimoActividad: 60
      },
      metodo: {
        filosofo: 'René Descartes',
        icono: '🔎',
        notaAprobacion: 6,
        minimoActividad: 60
      },
      descartes_sujeto: {
        filosofo: 'René Descartes',
        icono: '🧠',
        notaAprobacion: 6,
        minimoActividad: 60
      },
      nietzsche_superhombre: {
        filosofo: 'Friedrich Nietzsche',
        icono: '⚡',
        notaAprobacion: 6,
        minimoActividad: 60
      },
      marx_alienacion: {
        filosofo: 'Karl Marx',
        icono: '🏭',
        notaAprobacion: 6,
        minimoActividad: 60
      },
      sartre: {
        filosofo: 'Jean-Paul Sartre',
        icono: '🌀',
        notaAprobacion: 6,
        minimoActividad: 60
      },
      simbolo_tecnica_muerte: {
        filosofo: 'Ernst Cassirer',
        icono: '🧩',
        notaAprobacion: 6,
        minimoActividad: 60
      },
      antropologia_aristoteles: {
        filosofo: 'Aristóteles',
        icono: '🌱',
        notaAprobacion: 6,
        minimoActividad: 60
      },
      dualismo_platonico: {
        filosofo: 'Platón',
        icono: '🕊️',
        notaAprobacion: 6,
        minimoActividad: 60
      },
      etica_aristoteles: {
        filosofo: 'Aristóteles',
        icono: '🏛️',
        notaAprobacion: 6,
        minimoActividad: 60
      },
      hedonismo: {
        filosofo: 'Epicuro',
        icono: '🌸',
        notaAprobacion: 6,
        minimoActividad: 60
      },
      antropocentrismo: {
        filosofo: 'Pico della Mirandola',
        icono: '🎭',
        notaAprobacion: 6,
        minimoActividad: 60
      },
      etica_kant: {
        filosofo: 'Immanuel Kant',
        icono: '⚖️',
        notaAprobacion: 6,
        minimoActividad: 60
      },
      pragmatismo: {
        filosofo: 'William James',
        icono: '🛠️',
        notaAprobacion: 6,
        minimoActividad: 60
      },
      utilitarismo: {
        filosofo: 'John Stuart Mill',
        icono: '🎯',
        notaAprobacion: 6,
        minimoActividad: 60
      },
      etica: {
        filosofo: 'Sócrates',
        icono: '🧭',
        notaAprobacion: 6,
        minimoActividad: 60
      },
      linea_tiempo: {
        filosofo: 'Walter Benjamin',
        icono: '⏳',
        notaAprobacion: 6,
        minimoActividad: 60
      }
    };

    // Actividades propias de un tema (si no está acá, tiene las de siempre: material, caza,
    // cuestionario, crucigrama, mapa y, si está en VIDEO_CONFIG, video). Lo leen el hub,
    // las tarjetas del inicio (js/progreso-tarjetas.js) y, para el examen, examen.json
    // (actividadesRequeridas) debe tener la misma lista.
    // explorar, ordenar, simultaneo y termometro son las actividades de linea.html.
    const ACTIVIDADES_TEMA = {
      linea_tiempo: ['material', 'video', 'explorar', 'ordenar', 'simultaneo', 'termometro', 'quiz'],  // 2026-11-27: + video (Short)
      // 2026-11-26: la orientación vocacional tiene una sola actividad (autotest + diálogo + plan)
      orientacion_vocacional: ['dialogo']
    };

    // Prueba escrita para imprimir (prueba_escrita.html, solo docente): temas que la tienen y nombre en
    // el selector. Preguntas: themes/<tema>/prueba_escrita.json; el texto sale del material (content.html).
    // 2026-11-30: Ética de Aristóteles, Ética y Moral y Hedonismo.
    const PRUEBAS_ESCRITAS = {
      linea_tiempo: 'I - Línea del tiempo',
      origen: 'I - Origen de la Filosofía: Del Mito al Logos',
      presocraticos: 'I - Los Presocráticos: El Arché y la Naturaleza',
      dualismo_platonico: 'II - El Dualismo Platónico: El Alma Prisionera del Cuerpo',
      antropologia_aristoteles: 'II - Aristóteles: El Ser Humano como Unidad de Cuerpo y Alma',
      descartes_sujeto: 'II - Descartes: Pienso, Luego Existo',
      etica: 'III - Ética y Moral',
      etica_aristoteles: 'III - Aristóteles: Lo Bueno es la Felicidad',
      hedonismo: 'III - Hedonismo: El Placer como Fin de la Vida'
    };
