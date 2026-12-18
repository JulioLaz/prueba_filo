// ========================================
// 🎯 CAZA-CONCEPTOS-ENGINE-FIREBASE.JS
// Motor integrado con Firebase para caza de conceptos
// Basado en el motor enhanced pero con integración Firebase completa
// v1.1 (2026-10-21): un concepto corto ya no se marca dentro de otro más largo
// v1.2 (2026-10-21): no se traba al cerrar el cartel sin leer; avance contado con
//   los conceptos reales; el resumen final muestra cuántos faltan y en qué párrafos
// v1.3 (2026-11-19): ayuda para no trabarse: cada 3 toques errados seguidos en un
//   párrafo, un concepto oculto que falta encontrar se ilumina unos segundos
//   (v1.3.1: elige primero un oculto, no uno ya resaltado)
// v1.4 (2026-11-26): retomar donde se dejó: al entrar junta los conceptos ya
//   encontrados (pestaña + Firebase), abre en el primer párrafo incompleto y muestra
//   marcados los ya encontrados (también al volver con ◀). Si ya estaba todo, abre el resumen.
// v1.5 (2026-12-02): botón X del cartel (vuelve al texto sin leer) y, si el celular
//   quedó con zoom, se quita al abrir el cartel o al tocar «Comenzar Lectura»
// v1.6 (2026-12-14): conceptos resaltados sin relleno lateral (el color se extiende con
//   box-shadow): la coma o el punto pegados ya no quedan separados («Platón ,»)
// v2.0 (2026-12-18): para que lean el párrafo y no solo busquen palabras:
//   - unos segundos de lectura al empezar cada párrafo (4 a 6 s según el largo; no corren
//     mientras está abierta la ventana «Cómo se juega» de js/caza-ayuda.js);
//   - al terminar el párrafo, «Completá la frase»: una oración del mismo párrafo con un concepto
//     tapado y tres opciones (se arma sola con el texto; la ventana tapa el párrafo);
//   - sin corazones: puntería (aciertos / toques) y 3 toques errados seguidos bloquean el
//     párrafo 2 s («Leé de nuevo») antes de iluminar la ayuda;
//   - racha ×2 (3 seguidos) y ×3 (5 seguidos) con «+puntos» que flotan; la racha sigue entre párrafos;
//   - al completar la caza: puntería final y medalla de oro con 90% o más (al menos 5 aciertos),
//     guardada con window.saveCazaPunteria (progreso_temas …_caza.mejorPunteria) para la vitrina.
//   La partida (aciertos, errores, puntos) se guarda en localStorage filosofia.caza.partida.<tema>
//   hasta completar la caza. La nota de la actividad no cambia (sigue siendo % de conceptos).
// v2.1 (2026-12-18): la definición del concepto es una ventana al centro (no un cartel que sube
//   desde abajo) y es obligatoria: el concepto cuenta recién con «Entendido», que se habilita a
//   los 3 a 8 s según el largo; leerla en voz alta la confirma con +10 puntos; cerrar con la X
//   antes de tiempo no cuenta (antes saltaba a «Completá la frase» sin leer). Ya no usa
//   js/readaloud-modal-wrapper.js. La frase para completar no pregunta nombres propios.
//   Los «+puntos» no salen de la pantalla (en el celular hacían alejar la vista).
// v2.2 (2026-12-18): para practicar la lectura, si el navegador tiene reconocimiento de voz el
//   concepto cuenta SOLO leyendo la definición en voz alta (85% de las palabras captadas): no hay
//   tiempo que habilite «Entendido». La barra muestra cuánto se leyó. Sin reconocimiento de voz
//   (provisorio) sigue el tiempo de 3 a 8 s.
// v2.3 (2026-12-18): lectura en voz alta en TODO celular: sin reconocimiento de voz (Firefox,
//   Safari, navegadores de apps) o si falla, se graba la lectura (WAV 16 kHz) y la Cloud Function
//   transcribirLectura la transcribe con Gemini (window.cazaTranscribir, caza-conceptos-score.js).
//   Alcanza con el 70% de las palabras (antes 85%). El tiempo de 3 a 8 s queda solo para
//   aparatos sin micrófono.
// v2.4 (2026-12-18): sin barra de tiempo al empezar cada párrafo (distraía; el bloqueo de 4-6 s
//   sigue, sin verse). Al leer en voz alta, el 70% ya hace contar el concepto pero no interrumpe:
//   se sigue escuchando y la ventana se cierra al terminar (última palabra o 2 s de silencio).
//   Sin música al terminar la lectura. El botón de lectura late hasta que se toca y lleva la
//   indicación (sin textos aparte); «Entendido» no se muestra hasta que la lectura cuenta.
// ========================================

(function () {
  const qs = new URLSearchParams(location.search);
  const tema = qs.get("tema") || "aristoteles";

  // Verificar que existe configuración
  const CFG = window.CONCEPT_HUNT_CONFIG;
  if (!CFG || !CFG.levels || !Array.isArray(CFG.levels)) {
    console.error("CONFIG no encontrada o mal formada");
    alert("No se pudo cargar la actividad.");
    return;
  }

  console.log("🎯 Iniciando Caza de Conceptos con Firebase...");
  console.log("📊 Configuración cargada:", CFG);

  // ====== CONFIGURACIÓN DE DESTACADO GRADUAL ======
  const HIGHLIGHT_RATIOS = {
    1: 0.7,    // Párrafo 1: 70% de términos destacados
    2: 0.6,    // Párrafo 2: 60%
    3: 0.4,    // Párrafo 3: 40%
    4: 0.3,    // Párrafo 4: 30%
    default: 0.2  // Párrafos 5+: 20%
  };

  // Retardos para efectos
  const FINAL_MODAL_DELAY_MS = 1400;
  const SUMMARY_DIALOG_DELAY_MS = 1000;
  const LEVEL_COMPLETED_AUTO_CLOSE_MS = 4000;

  // Rutas de sonidos
  const SND_CORRECT = "sound/collect_points.mp3";
  const SND_WRONG = "sound/negative_beep.mp3";
  const SND_LEVEL_DONE = "sound/fin_parrafo.mp3";   
  const SND_GAME_DONE = "sound/fin_caza.mp3";
  const SND_CONCEPT_READ = "sound/celebration.mp3";

  // Referencias UI
  const paragraphEl = document.getElementById("paragraph");
  const remainingEl = document.getElementById("remaining");
  const levelLabelEl = document.getElementById("level-label");
  const streakEl = document.getElementById("streak");
  const progressFillEl = document.getElementById("progress-fill");
  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");
  const meaningSheet = document.getElementById("meaning-sheet");
  const meaningTitle = document.getElementById("meaning-title");
  const meaningBody = document.getElementById("meaning-body");
  const closeMeaning = document.getElementById("close-meaning");
  const meaningX = document.getElementById("meaning-x");
  const muteBtn = document.getElementById("mute-btn");
  const hintSlot = document.getElementById("hint-slot");
  const punteriaEl = document.getElementById("punteria");
  const multiEl = document.getElementById("multi");
  const lecturaEl = document.getElementById("lectura");
  const lecturaTextoEl = document.getElementById("lectura-texto");

  // === VARIABLES DE PROGRESO GLOBAL CON FIREBASE ===
  const TOTAL_CONCEPTS = CFG.levels.reduce((acc, lv) => acc + ((lv.concepts || []).length), 0);
  let overallFoundCount = 0;
  let globalFound = new Set();
  let gameStartTime = Date.now();
  // ===============================
  let isLastConceptReadingPending = false;
  let currentLevelForCompletion = null;
  // ===============================
  console.log(`📈 Total de conceptos en el juego: ${TOTAL_CONCEPTS}`);

  // Leer progreso existente
  // Solo se usa la lista de conceptos encontrados; el "found" que escribe el hub
  // desde Firebase está en otra escala y no sirve para contar (se recalcula abajo)
  const existingProgress = JSON.parse(sessionStorage.getItem(`tema.${hubTemaSlug()}.caza`) || '{}');
  globalFound = new Set(Array.isArray(existingProgress.foundConcepts) ? existingProgress.foundConcepts : []);


  // === FUNCIONES DE FIREBASE ===
  function hubTemaSlug() {
    const p = new URLSearchParams(location.search);
    return p.get('tema') || p.get('theme') || sessionStorage.getItem('tema.active') || 'aristoteles';
  }

  // FUNCIÓN PRINCIPAL DE GUARDADO CON FIREBASE
  async function saveConceptProgressFirebase(data) {
    const tema = hubTemaSlug();
    const key = `tema.${tema}.caza`;
    
    const total = typeof data.total === 'number' && !isNaN(data.total) ? data.total : TOTAL_CONCEPTS;
    const found = typeof data.found === 'number' && !isNaN(data.found) ? data.found : 0;
    const completed = typeof data.completed === 'boolean' ? data.completed : false;
    const foundConcepts = Array.isArray(data.foundConcepts) ? data.foundConcepts : Array.from(globalFound);

    const state = {
      total: total,
      found: found,
      completed: completed,
      foundConcepts: foundConcepts,
      timestamp: new Date().toISOString()
    };

    console.log(`💾 [CazaFirebase] Guardando progreso local para ${tema}:`, state);
    
    // Guardar en sessionStorage (compatibilidad)
    sessionStorage.setItem(key, JSON.stringify(state));

    // Guardar en Firebase si hay progreso y función disponible
    if (found > 0 && typeof window.saveCazaProgress === 'function') {
      const timeSpent = Math.round((Date.now() - gameStartTime) / 1000);
      
      try {
        const success = await window.saveCazaProgress(
          found,
          total,
          timeSpent,
          foundConcepts
        );
        
        if (success) {
          console.log(`✅ [CazaFirebase] Guardado exitoso en Firebase: ${Math.round((found/total)*100)}%`);
          
          // Forzar sincronización si está disponible
          if (window.forceSync) {
            setTimeout(() => {
              console.log('🔄 [CazaFirebase] Forzando sincronización...');
              window.forceSync();
            }, 1000);
          }
        }
        
        return success;
      } catch (error) {
        console.error('❌ [CazaFirebase] Error guardando en Firebase:', error);
        return false;
      }
    }
    
    // Emitir evento para otros sistemas
    window.dispatchEvent(new CustomEvent('caza-progress-updated', {
      detail: { data: state, tema }
    }));
    
    return true;
  }

  // (el progreso inicial se recalcula y guarda en sessionStorage después de definir normalize)

  // === DESTACADO GRADUAL INTELIGENTE ===
  function getHighlightRatio(levelIndex) {
    const levelNum = levelIndex + 1;
    return HIGHLIGHT_RATIOS[levelNum] || HIGHLIGHT_RATIOS.default;
  }

  function selectConceptsToHighlight(concepts, ratio) {
    if (!concepts || concepts.length === 0) return [];
    
    const maxHighlighted = Math.max(1, Math.floor(concepts.length * ratio));
    const actualHighlighted = Math.min(maxHighlighted, concepts.length);
    
    const conceptsWithPriority = concepts.map((concept, index) => ({
      ...concept,
      originalIndex: index,
      priority: calculateConceptPriority(concept)
    }));

    conceptsWithPriority.sort((a, b) => b.priority - a.priority);
    const selected = conceptsWithPriority.slice(0, actualHighlighted);

    console.log(`🎯 Nivel ${idx + 1}: Destacando ${actualHighlighted}/${concepts.length} conceptos (${Math.round(ratio * 100)}%)`);
    
    return selected;
  }

  function calculateConceptPriority(concept) {
    let priority = 0;
    
    priority += concept.term.length * 0.1;
    priority += (concept.meaning || '').length * 0.01;
    
    const specialWords = ['eudaimonía', 'virtud', 'justicia', 'prudencia', 'aristoteles', 'felicidad'];
    if (specialWords.some(word => concept.term.toLowerCase().includes(word.toLowerCase()))) {
      priority += 10;
    }
    
    if (concept.term.includes('-') || concept.term.includes('_')) {
      priority += 5;
    }
    
    return priority;
  }

  // === CONSTRUCCIÓN DE RESUMEN ===
  function buildSummaryData(cfg) {
    const keywords = [];
    const corollaries = [];
    cfg.levels.forEach(lv => {
      (lv.concepts || []).forEach(c => {
        if (c && c.term) {
          keywords.push({
            term: String(c.term),
            meaning: c.meaning ? String(c.meaning) : ""
          });
        }
      });
      if (Array.isArray(lv.corollary)) {
        lv.corollary.forEach(fr => { if (fr) corollaries.push(String(fr)); });
      }
    });
    return { keywords, corollaries };
  }

  // === DIÁLOGO DE RESUMEN ===
  function ensureSummaryDialog() {
    let dlg = document.getElementById('summary-dialog');
    if (dlg) return dlg;

    dlg = document.createElement('div');
    dlg.id = 'summary-dialog';
    dlg.style.cssText = `
      position: fixed; inset: 0; background: rgba(0,0,0,.45); display: none;
      align-items: center; justify-content: center; z-index: 9999;
    `;

    dlg.innerHTML = `
      <style>
        .summary-card {
          width: min(720px, 92vw); max-height: 85vh; overflow: auto;
          background-color: #111827; color: #e5e7eb; border-radius: 16px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5); padding: 24px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }
        .summary-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 16px; flex-direction: column; }
        .summary-title { margin: 0; font-size: 1.5rem; display: flex; gap: 0.75rem; align-items: center; }
        .summary-title-btn { display:flex;align-items:center;gap:12px;justify-content:space-between;width:100%; }
        .author-tag { font-size: 1.1rem; background: #a3e635; color: #111827; border: none; border-radius: 6px; padding: 4px 10px; font-weight: 600; }
        .close-btn { background: #1f2937; color: #e5e7eb; border: 1px solid gray; border-radius: 10px; padding: 8px 12px; cursor: pointer; transition: background-color 0.3s, transform 0.1s; font-size: .9rem; }
        .close-btn:hover { background-color: #374151; transform: scale(1.02); }
        .summary-body { margin-top: 14px; }
        .section-title { margin: 0.25rem 0 0.5rem 0; font-size: 1.2rem; color: #9ca3af; }
        .keyword-list, .corollary-list { font-size: 1rem; margin: 0 0 1.5rem 1.2rem; font-style: italic; font-weight: 400; line-height: 2; }
        .keyword-list strong { color: #38bdf8; }
        .divider { border: none; height: 1px; background-color: #374151; margin: 1rem 0; }
      </style>
      <div class="summary-card">
        <div class="summary-header">
         <div class="summary-title-btn">
               <span id="summary-author" class="author-tag">${CFG.author || 'Aristóteles'}</span>
               <button id="summary-close" class="close-btn">X</button>
         </div>
          <h3 class="summary-title">📚 Resumen de conceptos</h3>
        </div>
        <div class="summary-body">
          <h4 class="section-title">Palabras clave</h4>
          <ul id="summary-keywords" class="keyword-list"></ul>
          <hr class="divider">
          <h4 class="section-title">Frases claves</h4>
          <p id="summary-corollaries" class="corollary-list"></p>
        </div>
        <div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:8px;">
          <button id="summary-resumen" style="background:#1f2937;color:#e5e7eb;border:1px solid gray;border-radius:10px;padding:10px 14px;cursor:pointer;">
            Resumen para la carpeta
          </button>
          <button id="summary-back" style="background:linear-gradient(90deg,#6d28d9,#7c3aed);color:white;border:none;border-radius:10px;padding:10px 14px;cursor:pointer;">
            ← Volver al menú
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(dlg);

    dlg.querySelector('#summary-close').addEventListener('click', () => {
      dlg.style.display = 'none';
    });

    dlg.querySelector('#summary-resumen').addEventListener('click', () => {
      const temaSlug = hubTemaSlug();
      const resumen = new URL('resumen_conceptos.html', location);
      resumen.searchParams.set('tema', temaSlug);
      resumen.searchParams.set('theme', temaSlug);
      location.href = resumen.toString();
    });

    dlg.querySelector('#summary-back').addEventListener('click', () => {
      const temaSlug = hubTemaSlug();
      const hub = new URL('tema.html', location);
      hub.searchParams.set('tema', temaSlug);
      hub.searchParams.set('theme', temaSlug);
      dlg.remove();
      location.href = hub.toString();
    });

    return dlg;
  }

  function showSummaryDialog(cfg) {
    const dlg = ensureSummaryDialog();
    const { keywords, corollaries } = buildSummaryData(cfg);

    const kwEl = dlg.querySelector('#summary-keywords');
    const coEl = dlg.querySelector('#summary-corollaries');

    kwEl.innerHTML = keywords
      .map(k => `<p><strong>${escapeHtml(k.term)}:</strong> ${escapeHtml(k.meaning)}</p>`)
      .join('');

    coEl.innerHTML = corollaries
      .map(f => `<p>✔️ ${escapeHtml(f)}</p>`)
      .join('');

    // Avance real: conceptos encontrados y párrafos con conceptos pendientes
    const pctTotal = TOTAL_CONCEPTS ? Math.round((overallFoundCount / TOTAL_CONCEPTS) * 100) : 0;
    const pendientes = cfg.levels
      .map((lv, i) => (lv.concepts || []).some(c => !globalFound.has(`${i}:${normalize(c.term)}`)) ? i + 1 : null)
      .filter(Boolean);
    let progEl = dlg.querySelector('#summary-progress');
    if (!progEl) {
      progEl = document.createElement('p');
      progEl.id = 'summary-progress';
      progEl.style.cssText = 'margin:0 0 12px;padding:10px 12px;border-radius:10px;background:#1f2937;font-weight:600;';
      dlg.querySelector('.summary-body').prepend(progEl);
    }
    progEl.innerHTML = pendientes.length === 0
      ? `Encontraste los ${TOTAL_CONCEPTS} conceptos (100%). ¡Actividad completa!`
      : `Encontraste ${overallFoundCount} de ${TOTAL_CONCEPTS} conceptos (${pctTotal}%). ` +
        `Para completar la actividad, volvé a ${pendientes.length === 1 ? 'el párrafo' : 'los párrafos'} ` +
        `${pendientes.join(', ')} con el botón «Anterior».`;

    // v2.0: puntería final y medalla (solo si la caza se completó en esta visita)
    const viejo = dlg.querySelector('#caza-medalla');
    if (viejo) viejo.remove();
    const med = htmlMedalla(resultadoPartida);
    if (med) progEl.insertAdjacentHTML('afterend', med);

    dlg.style.display = 'flex';
  }

  // === ESTADO DEL JUEGO ===
  let idx = 0;
  let foundSet = new Set();
  let streak = 0;
  let muted = false;
  let levelCompletedTimer = null;

  // === EFECTOS DE SONIDO ===
  const play = (name) => {
    if (muted) return;
    try {
      const a = new Audio(name);
      a.play().catch(() => {});
    } catch {}
  };

  const normalize = (s) =>
    s.toLowerCase()
     .normalize("NFD")
     .replace(/\p{Diacritic}/gu, "")
     .replace(/\s+/g, " ")
     .trim();

  // Cuentan solo los conceptos encontrados que existen en la configuración actual
  const VALID_KEYS = new Set(
    CFG.levels.flatMap((lv, i) => (lv.concepts || []).map(c => `${i}:${normalize(c.term)}`))
  );
  globalFound = new Set([...globalFound].filter(k => VALID_KEYS.has(k)));
  overallFoundCount = globalFound.size;
  sessionStorage.setItem(`tema.${hubTemaSlug()}.caza`, JSON.stringify({
    total: TOTAL_CONCEPTS,
    found: overallFoundCount,
    completed: overallFoundCount >= TOTAL_CONCEPTS,
    foundConcepts: Array.from(globalFound),
    timestamp: new Date().toISOString()
  }));

  // === v2.0: PARTIDA (puntería, puntos) ===
  const MEDALLA_ORO = 90;          // puntería mínima para la medalla de oro
  const MIN_ACIERTOS_MEDALLA = 5;  // con menos toques no se mide la puntería
  const PUNTOS_CONCEPTO = 10;
  const PUNTOS_FRASE = 20;
  const CLAVE_PARTIDA = `filosofia.caza.partida.${hubTemaSlug()}`;
  const leerPartida = () => {
    try {
      const p = JSON.parse(localStorage.getItem(CLAVE_PARTIDA) || 'null');
      if (p && typeof p === 'object') return { aciertos: +p.aciertos || 0, errores: +p.errores || 0, puntos: +p.puntos || 0 };
    } catch {}
    return { aciertos: 0, errores: 0, puntos: 0 };
  };
  let partida = leerPartida();
  let resultadoPartida = null;   // puntería final y medalla, cuando se completa la caza en esta visita
  function guardarPartida() {
    try { localStorage.setItem(CLAVE_PARTIDA, JSON.stringify(partida)); } catch {}
  }
  const punteria = () => {
    const t = partida.aciertos + partida.errores;
    return t ? Math.round((partida.aciertos / t) * 100) : null;
  };
  const multiplicador = () => (streak >= 5 ? 3 : streak >= 3 ? 2 : 1);

  // «+20» que flota sobre el concepto acertado
  function flotar(el, texto, mult) {
    if (!el || !el.getBoundingClientRect) return;
    const r = el.getBoundingClientRect();
    const f = document.createElement('span');
    f.className = `caza-mas${mult > 1 ? ' x' + mult : ''}`;
    f.textContent = texto;
    // dentro de la pantalla: si se sale por la derecha, el celular aleja la vista (v2.1)
    const x = Math.min(Math.max(4, r.left + r.width / 2 - 14), document.documentElement.clientWidth - 48);
    f.style.left = `${x + window.scrollX}px`;
    f.style.top = `${r.top + window.scrollY - 6}px`;
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 1200);
  }

  function sumarAcierto(puntosBase, el) {
    const multAntes = multiplicador();
    streak++;
    partida.aciertos++;
    const mult = multiplicador();
    const pts = puntosBase * mult;
    partida.puntos += pts;
    guardarPartida();
    flotar(el, `+${pts}`, mult);
    if (mult > multAntes && multiEl) {
      multiEl.classList.remove('pop'); void multiEl.offsetWidth; multiEl.classList.add('pop');
    }
    return pts;
  }

  function sumarError() {
    streak = 0;
    partida.errores++;
    guardarPartida();
  }

  // === v2.0: BLOQUEO DEL PÁRRAFO (segundos de lectura o 3 errores seguidos) ===
  let bloqueado = false;
  let bloqueoTimer = null;
  let esperaAyuda = null;
  function cancelarBloqueo() {
    if (bloqueoTimer) clearTimeout(bloqueoTimer);
    bloqueoTimer = null;
    if (esperaAyuda) document.removeEventListener('caza:ayuda-cerrada', esperaAyuda);
    esperaAyuda = null;
    bloqueado = false;
    paragraphEl.classList.remove('leyendo');
    if (lecturaEl) { lecturaEl.hidden = true; lecturaEl.classList.remove('error'); }
  }
  function bloquear(ms, texto, { error = false, alTerminar = null } = {}) {
    cancelarBloqueo();
    bloqueado = true;
    paragraphEl.classList.add('leyendo');
    if (!lecturaEl) { bloqueoTimer = setTimeout(() => { cancelarBloqueo(); alTerminar && alTerminar(); }, ms); return; }
    lecturaTextoEl.textContent = texto;
    lecturaEl.classList.toggle('error', error);
    lecturaEl.hidden = false;
    // v2.4: sin barra de tiempo (distraía de la lectura); el bloqueo dura lo mismo
    bloqueoTimer = setTimeout(() => { cancelarBloqueo(); alTerminar && alTerminar(); }, ms);
  }
  // Tiempo de lectura: 4 a 6 s según la cantidad de palabras del párrafo
  const msLectura = () => {
    const palabras = (paragraphEl.textContent || '').trim().split(/\s+/).filter(Boolean).length;
    return Math.min(6000, Math.max(4000, palabras * 60));
  };
  function iniciarLectura() {
    const empezar = () => bloquear(msLectura(), 'Leé el párrafo con atención. En unos segundos podés tocar.');
    if (window.CazaAyuda && window.CazaAyuda.abierta()) {
      cancelarBloqueo();
      bloqueado = true;
      paragraphEl.classList.add('leyendo');
      esperaAyuda = () => { esperaAyuda = null; empezar(); };
      document.addEventListener('caza:ayuda-cerrada', esperaAyuda, { once: true });
    } else {
      empezar();
    }
  }
  function llamarAtencion() {
    if (!lecturaEl || lecturaEl.hidden) return;
    lecturaEl.classList.remove('llamar'); void lecturaEl.offsetWidth; lecturaEl.classList.add('llamar');
  }

  function getAdvanceThreshold(level) {
    if (typeof level.advanceAfter === 'number' && level.advanceAfter > 0) {
      return Math.min(level.advanceAfter, level.concepts.length);
    }
    return level.concepts.length;
  }

  function updateHeader(level) {
    levelLabelEl.textContent = `Párrafo ${idx + 1}/${CFG.levels.length}`;
    const total = level.concepts.length;
    const remaining = total - foundSet.size;
    remainingEl.textContent = remaining;
    streakEl.textContent = streak;
    const pct = total === 0 ? 0 : Math.round((foundSet.size / total) * 100);
    progressFillEl.style.width = `${pct}%`;
    hintSlot.textContent = level.hint ? `Pista: ${level.hint}` : "";
    actualizarDatos();
  }

  // Puntería y multiplicador de la racha en la línea de datos
  function actualizarDatos() {
    streakEl.textContent = streak;
    const p = punteria();
    if (punteriaEl) punteriaEl.textContent = p == null ? '—' : `${p}%`;
    if (multiEl) {
      const m = multiplicador();
      multiEl.hidden = m === 1;
      multiEl.textContent = `×${m}`;
    }
  }

  // === RENDERIZADO CON DESTACADO GRADUAL ===
  // Reemplaza solo FUERA de los tokens ya creados: así un concepto corto
  // ("virtudes") no se marca dentro de uno largo ya marcado ("virtudes éticas")
  const TOKEN_SPLIT = /(<strong><span class="token[^>]*>[\s\S]*?<\/span><\/strong>|<span class="token[^>]*>[\s\S]*?<\/span>)/g;
  function replaceOutsideTokens(html, re, replacer) {
    return html.split(TOKEN_SPLIT)
      .map((part, i) => (i % 2 === 1 ? part : part.replace(re, replacer)))
      .join('');
  }

  function wrapPhrases(text, highlightedConcepts, allConcepts) {
    let html = text;
    const highlightedTerms = new Set(highlightedConcepts.map(c => c.term));

    // Una sola pasada, de más largo a más corto: los términos largos se marcan
    // primero y los cortos no pueden "romperlos" (destacados u ocultos)
    [...allConcepts]
      .sort((a, b) => b.term.length - a.term.length)
      .forEach((concept) => {
        const esc = concept.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const re = new RegExp(`(^|[^a-záéíóúüñA-ZÁÉÍÓÚÜÑ\\d_])(${esc})(?=[^a-záéíóúüñA-ZÁÉÍÓÚÜÑ\\d_]|$)`, "gi");
        const key = encodeURIComponent(normalize(concept.term));

        html = replaceOutsideTokens(html, re, (match, prefix, word) =>
          highlightedTerms.has(concept.term)
            // Términos destacados (visibles)
            ? `${prefix}<strong><span class="token highlighted-concept" data-key="${key}" data-correct="1">${word}</span></strong>`
            // Términos ocultos (clickeables pero no visibles)
            : `${prefix}<span class="token hidden-concept" data-key="${key}" data-correct="1">${word}</span>`
        );
      });

    return html;
  }

  function wrapRemainingWords(container) {
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);

    textNodes.forEach((node) => {
      if (node.parentElement && node.parentElement.closest('.token')) return;

      const txt = node.nodeValue;
      if (!txt || !txt.trim()) return;

      const frag = document.createDocumentFragment();
      txt.split(/(\s+)/).forEach((chunk) => {
        if (!chunk) return; // evita tokens vacíos
        if (/\s+/.test(chunk)) {
          frag.appendChild(document.createTextNode(chunk));
        } else {
          const span = document.createElement('span');
          span.className = 'token';
          span.textContent = chunk;
          frag.appendChild(span);
        }
      });
      node.parentNode.replaceChild(frag, node);
    });
  }

  function renderLevel() {
    const level = CFG.levels[idx];
    foundSet = new Set();
    fallosSeguidos = 0;
    cancelarBloqueo();
    updateHeader(level);

    console.log(`📄 Renderizando nivel ${idx + 1}: ${level.concepts?.length || 0} conceptos`);

    const highlightRatio = getHighlightRatio(idx);
    const highlightedConcepts = selectConceptsToHighlight(level.concepts || [], highlightRatio);
    const allConcepts = level.concepts || [];

    paragraphEl.innerHTML = level.html;
    paragraphEl.innerHTML = wrapPhrases(paragraphEl.innerHTML, highlightedConcepts, allConcepts);
    wrapRemainingWords(paragraphEl);

    paragraphEl.querySelectorAll(".token").forEach((tok) => {
      tok.addEventListener("click", () => onTokenTap(tok, level));
      tok.addEventListener("touchstart", () => {}, { passive: true });
    });

    // Conceptos de este párrafo ya encontrados antes: se muestran marcados y cuentan
    paragraphEl.querySelectorAll('.token[data-correct="1"]').forEach((tok) => {
      const k = decodeURIComponent(tok.dataset.key || "").trim();
      if (globalFound.has(`${idx}:${k}`)) {
        tok.classList.add("correct");
        foundSet.add(k);
      }
    });
    updateHeader(level);

    // v2.0: unos segundos para leer antes de tocar (si quedan conceptos por encontrar)
    if (foundSet.size < (level.concepts || []).length) iniciarLectura();
    updateNavButtons(level);
    
    // Guardar progreso actualizado
    saveConceptProgressFirebase({
      total: TOTAL_CONCEPTS,
      found: overallFoundCount,
      completed: (overallFoundCount >= TOTAL_CONCEPTS),
      foundConcepts: Array.from(globalFound)
    });
  }

  // Si el celular quedó con zoom, el cartel (fijo abajo) se ve agrandado y corrido:
  // reescribir el viewport hace que el navegador vuelva a la escala 1
  function quitarZoom() {
    const vv = window.visualViewport;
    if (!vv || vv.scale <= 1.01) return;
    const meta = document.querySelector('meta[name="viewport"]');
    if (!meta) return;
    const original = meta.content;
    meta.content = 'width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no';
    setTimeout(() => { meta.content = original; }, 300);
  }

  // === DEFINICIÓN DEL CONCEPTO (v2.1 ventana al centro; v2.3 lectura en voz alta en todo celular) ===
  // El concepto cuenta recién cuando el alumno lee la definición EN VOZ ALTA (70% de las palabras):
  //  - modo 'voz': reconocimiento de voz del navegador (Chrome, Edge…), palabra por palabra;
  //  - modo 'grabar': sin reconocimiento (Firefox, Safari, navegadores de apps) se graba la lectura
  //    (WAV 16 kHz) y la Cloud Function transcribirLectura la transcribe con Gemini;
  //  - modo 'tiempo': solo si el aparato no tiene micrófono, «Entendido» se habilita a los 3-8 s.
  // Si se cierra con la X sin leer, el concepto no cuenta y hay que volver a tocarlo.
  const PUNTOS_VOZ = 10;
  const VOZ_UMBRAL = 0.70;
  const MAX_GRABACION_MS = 45000;
  const Reconocedor = window.SpeechRecognition || window.webkitSpeechRecognition;
  const ContextoAudio = window.AudioContext || window.webkitAudioContext;
  const puedeGrabar = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && ContextoAudio);
  // Solo para las pruebas automáticas (tools/pruebas): acorta los segundos de lectura
  const escalaTiempo = () => (typeof window.__cazaEscalaTiempo === 'number' ? window.__cazaEscalaTiempo : 1);
  const msDefinicion = (texto) => {
    const palabras = String(texto || '').trim().split(/\s+/).filter(Boolean).length;
    return Math.round(Math.min(8000, Math.max(3000, palabras * 200)) * escalaTiempo());
  };
  const SIGNOS = /[.,;:¡!¿?()[\]«»"'“”]/g;
  let def = null;   // { token, level, keyNorm, concept, listo, voz, intervalo, rec, modo, palabras, objetivo, hechas, grab }

  const TEXTO_BOTON = {
    voz: `Tocá y leé en voz alta (+${PUNTOS_VOZ})`,
    grabar: `Tocá y leé en voz alta (+${PUNTOS_VOZ})`
  };
  const SILENCIO_FIN_MS = 2000;   // v2.4: con la lectura ya contada, 2 s sin hablar la terminan
  function botonLlama(btn, si) { if (btn) btn.classList.toggle('llamar', si); }

  function textoEntendido(seg) {
    closeMeaning.textContent = seg > 0 ? `Entendido (${seg})` : 'Entendido';
  }
  function msjDef(t) {
    const m = document.getElementById('def-msj');
    if (m) m.textContent = t;
  }

  function showDefinicion(concept, token, level, keyNorm) {
    quitarZoom();
    const palabras = String(concept.meaning || '').split(/\s+/).filter(Boolean);
    const modo = Reconocedor ? 'voz' : (puedeGrabar() ? 'grabar' : 'tiempo');
    def = { token, level, keyNorm, concept, listo: false, voz: false, intervalo: null, rec: null, grab: null,
      modo, palabras, objetivo: palabras.map((w) => normalize(w.replace(SIGNOS, ''))), hechas: new Set() };
    token.classList.add('por-leer');
    meaningSheet.classList.remove('modo-parrafo');
    meaningSheet.classList.add('modo-def');
    meaningTitle.innerHTML = `<span class="def-etiqueta">Concepto encontrado</span><span class="def-termino">${escapeHtml(concept.term)}</span>`;
    meaningBody.innerHTML = `
      <p class="def-texto" id="def-texto">${palabras.map((w, i) => `<span class="def-pal" data-i="${i}">${escapeHtml(w)}</span>`).join(' ')}</p>
      <div class="def-barra"><div id="def-fill"></div></div>
      <p id="def-msj" class="def-msj" aria-live="polite"></p>
      <button type="button" id="def-voz" class="def-voz" hidden></button>`;
    closeMeaning.disabled = true;
    closeMeaning.style.opacity = '';
    closeMeaning.title = 'Leé la definición en voz alta para continuar';
    closeMeaning.hidden = modo !== 'tiempo';
    document.getElementById('def-voz').addEventListener('click', () => {
      if (!def) return;
      if (def.modo === 'voz') leerEnVozAlta();
      else if (def.modo === 'grabar') (def.grab ? terminarGrabacion() : empezarGrabacion());
    });
    document.body.classList.add('modal-open');
    meaningSheet.classList.add('open');
    ponerModo(modo);
  }

  // Prepara la ventana para un modo (también al pasar de 'voz' a 'grabar' si el reconocimiento falla)
  function ponerModo(modo) {
    if (!def) return;
    def.modo = modo;
    const btn = document.getElementById('def-voz');
    const fill = document.getElementById('def-fill');
    if (modo === 'tiempo') {
      btn.hidden = true;
      closeMeaning.hidden = false;
      msjDef('Este aparato no tiene micrófono: leé la definición con atención.');
      empezarTiempo();
      return;
    }
    btn.hidden = false;
    btn.disabled = false;
    btn.classList.remove('escuchando');
    botonLlama(btn, true);
    btn.textContent = TEXTO_BOTON[modo];
    fill.style.transition = 'width .3s ease';
    fill.style.width = '0%';
    closeMeaning.hidden = true;   // v2.4: la única indicación es el botón que late
    msjDef('');
  }

  function empezarTiempo() {
    const ms = msDefinicion(def.concept.meaning);
    const fill = document.getElementById('def-fill');
    fill.style.transition = 'none';
    fill.style.width = '0%';
    void fill.offsetWidth;
    fill.style.transition = `width ${ms}ms linear`;
    fill.style.width = '100%';
    const fin = Date.now() + ms;
    textoEntendido(Math.ceil(ms / 1000));
    def.intervalo = setInterval(() => {
      textoEntendido(Math.max(0, Math.ceil((fin - Date.now()) / 1000)));
      if (Date.now() >= fin) definicionLista();
    }, 150);
  }

  function definicionLista() {
    if (!def || def.listo) return;
    def.listo = true;
    clearInterval(def.intervalo);
    textoEntendido(0);
    closeMeaning.disabled = false;
    closeMeaning.hidden = false;
    closeMeaning.title = '';
    if (!def.voz && !def.rec && !def.grab) msjDef('Listo: tocá «Entendido» para seguir.');
  }

  // Marca las palabras de la definición que aparecen en lo leído; devuelve la proporción leída
  function marcarLeidas(texto) {
    if (!def) return 0;
    const { objetivo, hechas } = def;
    normalize(String(texto || '').replace(SIGNOS, '')).split(' ').forEach((h) => {
      if (!h) return;
      objetivo.forEach((o, k) => {
        if (hechas.has(k) || !o) return;
        if (o === h || (o.length > 3 && h.length > 2 && (o.includes(h) || h.includes(o)))) {
          hechas.add(k);
          meaningBody.querySelector(`.def-pal[data-i="${k}"]`)?.classList.add('leida');
        }
      });
    });
    const total = objetivo.filter(Boolean).length || 1;
    const prop = hechas.size / total;
    const fill = document.getElementById('def-fill');
    if (fill) fill.style.width = `${Math.min(100, Math.round((prop / VOZ_UMBRAL) * 100))}%`;
    return prop;
  }

  // La lectura ya cuenta (70%). v2.4: sin música. Con la grabación (ya terminó de leer) se cierra
  // enseguida; con el reconocimiento se sigue escuchando hasta que termine (ver alcanzoVoz).
  function lecturaLograda({ seguirEscuchando = false } = {}) {
    if (!def) return;
    def.voz = true;
    definicionLista();
    if (seguirEscuchando) return;
    terminarLectura();
  }

  function terminarLectura() {
    if (!def) return;
    clearTimeout(def.silencio);
    detenerVoz();
    msjDef(`¡Muy bien leído! +${PUNTOS_VOZ} puntos extra.`);
    const btn = document.getElementById('def-voz');
    if (btn) { btn.disabled = true; btn.classList.remove('escuchando'); botonLlama(btn, false); btn.textContent = 'Leída en voz alta'; }
    setTimeout(() => { if (meaningSheet.classList.contains('open')) closeMeaningModal(); }, 900);
  }

  function detenerVoz() {
    if (!def) return;
    if (def.rec) {
      const r = def.rec;
      def.rec = null;
      try { r.stop(); } catch {}
    }
    if (def.grab) cerrarGrabacion(def.grab);
    def.grab = null;
  }

  // --- Modo 'voz': reconocimiento del navegador ---
  function leerEnVozAlta() {
    if (!def || def.rec || def.voz || !Reconocedor) return;
    quitarZoom();
    const btn = document.getElementById('def-voz');
    const fallo = (motivo) => {
      detenerVoz();
      if (!def) return;
      // Sin permiso de micrófono: hay que permitirlo. Otro error (el navegador dice tener
      // reconocimiento pero no anda): se pasa a grabar la lectura.
      if (def.voz) { terminarLectura(); return; }   // ya contaba: se termina sin cambiar de modo
      if (motivo === 'not-allowed' || (motivo === 'service-not-allowed' && !puedeGrabar())) {
        msjDef('No se pudo usar el micrófono. Permitilo en el navegador y tocá el botón de nuevo.');
        if (btn) { btn.disabled = false; btn.classList.remove('escuchando'); botonLlama(btn, true); btn.textContent = TEXTO_BOTON.voz; }
      } else if (puedeGrabar()) {
        ponerModo('grabar');
      } else {
        ponerModo('tiempo');
      }
    };
    let rec;
    try { rec = new Reconocedor(); } catch { fallo('crear'); return; }
    def.rec = rec;
    rec.lang = 'es-AR';
    rec.continuous = true;
    rec.interimResults = true;
    if (btn) { btn.disabled = true; botonLlama(btn, false); btn.classList.add('escuchando'); btn.textContent = 'Te escucho: leé la definición'; }
    rec.onresult = (e) => {
      if (!def || def.rec !== rec) return;
      let prop = 0;
      for (let i = e.resultIndex; i < e.results.length; i++) prop = marcarLeidas(e.results[i][0].transcript);
      // v2.4: el 70% hace contar el concepto, pero no se corta la lectura: termina con la última
      // palabra o con 2 s de silencio
      if (prop >= VOZ_UMBRAL && !def.voz) lecturaLograda({ seguirEscuchando: true });
      if (def.voz) {
        clearTimeout(def.silencio);
        if (def.hechas.size >= def.objetivo.filter(Boolean).length) def.silencio = setTimeout(terminarLectura, 600);
        else def.silencio = setTimeout(terminarLectura, SILENCIO_FIN_MS);
      }
    };
    rec.onerror = (e) => {
      if (!def || def.rec !== rec) return;
      if (e && (e.error === 'no-speech' || e.error === 'aborted')) return;   // onend lo vuelve a arrancar
      fallo(e && e.error);
    };
    rec.onend = () => { if (def && def.rec === rec) { try { rec.start(); } catch { fallo('reinicio'); } } };
    try { rec.start(); } catch { fallo('inicio'); }
  }

  // --- Modo 'grabar': se graba la lectura y Gemini la transcribe (Cloud Function) ---
  async function empezarGrabacion() {
    if (!def || def.grab || def.voz) return;
    quitarZoom();
    const d = def;
    const btn = document.getElementById('def-voz');
    btn.disabled = true;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (e) {
      if (def !== d) return;
      if (e && (e.name === 'NotFoundError' || e.name === 'OverconstrainedError')) { ponerModo('tiempo'); return; }
      msjDef('No se pudo usar el micrófono. Permitilo en el navegador y tocá el botón de nuevo.');
      btn.disabled = false;
      return;
    }
    if (def !== d) { stream.getTracks().forEach((t) => t.stop()); return; }
    const ctx = new ContextoAudio();
    try { await ctx.resume(); } catch {}
    const fuente = ctx.createMediaStreamSource(stream);
    const proc = ctx.createScriptProcessor(4096, 1, 1);
    const g = { stream, ctx, fuente, proc, trozos: [], frecuencia: ctx.sampleRate, inicio: Date.now(), tope: null };
    proc.onaudioprocess = (ev) => { g.trozos.push(new Float32Array(ev.inputBuffer.getChannelData(0))); };
    fuente.connect(proc);
    proc.connect(ctx.destination);
    g.tope = setTimeout(() => { if (def && def.grab === g) terminarGrabacion(); }, MAX_GRABACION_MS);
    d.grab = g;
    btn.disabled = false;
    botonLlama(btn, false);
    btn.classList.add('escuchando');
    btn.textContent = 'Te escucho: tocá al terminar de leer';
    msjDef('');
  }

  function cerrarGrabacion(g) {
    clearTimeout(g.tope);
    try { g.proc.disconnect(); g.fuente.disconnect(); } catch {}
    g.stream.getTracks().forEach((t) => t.stop());
    try { g.ctx.close(); } catch {}
  }

  async function terminarGrabacion() {
    if (!def || !def.grab) return;
    const d = def;
    const g = d.grab;
    d.grab = null;
    cerrarGrabacion(g);
    const btn = document.getElementById('def-voz');
    btn.classList.remove('escuchando');
    btn.disabled = true;
    btn.textContent = 'Revisando tu lectura…';
    msjDef('');
    const reintentar = (t) => {
      if (def !== d) return;
      msjDef(t);
      btn.disabled = false;
      botonLlama(btn, true);
      btn.textContent = TEXTO_BOTON.grabar;
    };
    if (Date.now() - g.inicio < 1200) { reintentar('La grabación fue muy corta: leé toda la definición y después tocá el botón.'); return; }
    try {
      if (typeof window.cazaTranscribir !== 'function') throw new Error('sin función');
      const texto = await window.cazaTranscribir(wavBase64(g.trozos, g.frecuencia));
      if (def !== d) return;
      const prop = marcarLeidas(texto);
      if (prop >= VOZ_UMBRAL) { lecturaLograda(); return; }
      reintentar(texto
        ? `Se entendió el ${Math.round(prop * 100)}% de la definición y hace falta el ${Math.round(VOZ_UMBRAL * 100)}%. Grabá de nuevo, leyendo más claro.`
        : 'No se escuchó la lectura. Grabá de nuevo, más cerca del micrófono.');
    } catch (e) {
      const msj = e && e.code === 'functions/resource-exhausted' ? e.message
        : e && e.code === 'functions/unauthenticated' ? 'Iniciá sesión para que tu lectura cuente.'
          : 'No se pudo revisar la lectura (¿hay conexión?). Probá de nuevo.';
      reintentar(msj);
    }
  }

  // WAV mono de 16 bits a 16 kHz, en base64 (formato que Gemini acepta en todos los navegadores)
  function wavBase64(trozos, frecuencia) {
    const largo = trozos.reduce((n, t) => n + t.length, 0);
    const datos = new Float32Array(largo);
    let o = 0;
    trozos.forEach((t) => { datos.set(t, o); o += t.length; });
    const destino = 16000;
    const paso = frecuencia / destino;
    const n = Math.floor(largo / paso);
    const buf = new ArrayBuffer(44 + n * 2);
    const v = new DataView(buf);
    const txt = (p, s) => { for (let i = 0; i < s.length; i++) v.setUint8(p + i, s.charCodeAt(i)); };
    txt(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); txt(8, 'WAVE'); txt(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, destino, true); v.setUint32(28, destino * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    txt(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) {
      // promedio de las muestras que caen en este paso (evita ruido al bajar la frecuencia)
      const a = Math.floor(i * paso);
      const b = Math.min(largo, Math.max(a + 1, Math.floor((i + 1) * paso)));
      let s = 0;
      for (let k = a; k < b; k++) s += datos[k];
      const x = Math.max(-1, Math.min(1, s / (b - a)));
      v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true);
    }
    const bytes = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }

  // Al cerrar la ventana: cuenta el concepto si ya se leyó; si no, vuelve a quedar pendiente
  function resolverDefinicion() {
    if (!def) return;
    const d = def;
    clearInterval(d.intervalo);
    clearTimeout(d.silencio);
    detenerVoz();
    def = null;
    d.token.classList.remove('por-leer');
    if (d.listo || d.voz) {
      confirmarConcepto(d);
    } else {
      hintSlot.textContent = d.modo === 'tiempo'
        ? `«${d.concept.term}» no cuenta todavía: tocalo de nuevo y leé su definición.`
        : `«${d.concept.term}» no cuenta todavía: tocalo de nuevo y leé su definición en voz alta.`;
    }
  }

  function confirmarConcepto({ token, level, keyNorm, voz }) {
    if (token.classList.contains('correct')) return;
    token.classList.add('correct');
    sumarAcierto(PUNTOS_CONCEPTO + (voz ? PUNTOS_VOZ : 0), token);
    foundSet.add(keyNorm);
    updateHeader(level);
    updateNavButtons(level);
    const gkey = `${idx}:${keyNorm}`;
    if (!globalFound.has(gkey)) {
      globalFound.add(gkey);
      overallFoundCount = Math.min(overallFoundCount + 1, TOTAL_CONCEPTS);
      saveConceptProgressFirebase({
        total: TOTAL_CONCEPTS,
        found: overallFoundCount,
        completed: (overallFoundCount >= TOTAL_CONCEPTS),
        foundConcepts: Array.from(globalFound)
      });
    }
    // Último concepto del párrafo: al cerrarse la ventana sigue «Completá la frase»
    if (foundSet.size >= (level.concepts || []).length) {
      isLastConceptReadingPending = true;
      currentLevelForCompletion = level;
    }
  }

  // Muestra «Completá la frase» y después «¡Párrafo superado!» (y el resumen si es el último
  // párrafo) cuando el último concepto del párrafo ya se encontró y se leyó su definición
  function completePendingLevel() {
    if (!isLastConceptReadingPending) return;
    isLastConceptReadingPending = false;
    const level = currentLevelForCompletion || CFG.levels[idx];
    currentLevelForCompletion = null;
    const isLastLevel = idx >= (CFG.levels.length - 1);
    // v2.0: antes del cartel del párrafo, «Completá la frase»
    setTimeout(() => preguntarFrase(level, () => showLevelCompleted(level, { isLastLevel })), 500);
  }

  // === v2.0: «COMPLETÁ LA FRASE» (una oración del párrafo con un concepto tapado) ===
  const LETRA = 'a-záéíóúüñA-ZÁÉÍÓÚÜÑ\\d_';
  const regexTermino = (term) => new RegExp(
    `(^|[^${LETRA}])(${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})(?=[^${LETRA}]|$)`, 'i');
  const esNombre = (t) => /^[A-ZÁÉÍÓÚÜÑ]/.test(String(t).trim());
  const mezclar = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  // Pura (sin tocar la pantalla): también la usa la prueba tools/pruebas/ver_caza.mjs con todos los temas
  function armarFrase(level, cfg = CFG, nivel = idx) {
    const cont = document.createElement('div');
    cont.innerHTML = level.html || '';
    const bloques = [...cont.querySelectorAll('p, li')].map((e) => e.textContent);
    const textos = bloques.length ? bloques : [cont.textContent];
    const oraciones = textos
      .flatMap((t) => t.replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+/))   // oraciones completas (no se corta en «;»: quedaba sin sujeto)
      .map((o) => o.trim())
      .filter((o) => o.split(' ').length >= 6);
    const conceptos = level.concepts || [];
    const autor = normalize(cfg.author || '');
    const candidatos = [];
    oraciones.forEach((o) => conceptos.forEach((c) => {
      if (!c || !c.term || normalize(c.term) === autor) return;
      const m = regexTermino(c.term).exec(o);
      if (m) candidatos.push({ oracion: o, concepto: c, pos: m.index + m[1].length, largo: m[2].length });
    }));
    if (!candidatos.length) return null;
    // v2.1: la respuesta es un concepto, no un nombre de persona u obra (empieza con mayúscula);
    // solo si el párrafo no tiene otra cosa se usa un nombre
    const conceptuales = candidatos.filter((c) => !esNombre(c.concepto.term));
    const pool = conceptuales.length ? conceptuales : candidatos;
    const e = pool[Math.floor(Math.random() * pool.length)];
    const otros = cfg.levels.flatMap((lv, i) => (i === nivel ? [] : (lv.concepts || [])));
    const usados = new Set([normalize(e.concepto.term), autor]);
    const distractores = [];
    const sinNombres = (l) => l.filter((c) => !esNombre(c.term || ''));
    const conNombres = (l) => l.filter((c) => esNombre(c.term || ''));
    for (const c of [...mezclar(sinNombres(conceptos)), ...mezclar(sinNombres(otros)), ...mezclar(conNombres(conceptos)), ...mezclar(conNombres(otros))]) {
      const k = normalize(c.term || '');
      if (!k || usados.has(k) || regexTermino(c.term).test(e.oracion)) continue;
      usados.add(k);
      distractores.push(c.term);
      if (distractores.length === 2) break;
    }
    if (distractores.length < 2) return null;
    return {
      antes: e.oracion.slice(0, e.pos),
      despues: e.oracion.slice(e.pos + e.largo),
      respuesta: e.concepto.term,
      opciones: mezclar([e.concepto.term, ...distractores])
    };
  }

  window.cazaArmarFrase = armarFrase;
  window.cazaEsNombre = esNombre;

  function preguntarFrase(level, alTerminar) {
    const frase = armarFrase(level);
    if (!frase) { alTerminar(); return; }
    let dlg = document.getElementById('caza-frase');
    if (!dlg) {
      dlg = document.createElement('div');
      dlg.id = 'caza-frase';
      dlg.className = 'caza-dlg';
      dlg.setAttribute('role', 'dialog');
      dlg.setAttribute('aria-modal', 'true');
      dlg.setAttribute('aria-labelledby', 'caza-frase-titulo');
      document.body.appendChild(dlg);
    }
    dlg.innerHTML = `
      <div class="caza-card">
        <h2 id="caza-frase-titulo">Completá la frase</h2>
        <p class="caza-sub">Elegí el concepto que falta, con lo que leíste en el párrafo.</p>
        <p class="caza-frase">${escapeHtml(frase.antes)}<span class="caza-hueco">&nbsp;</span>${escapeHtml(frase.despues)}</p>
        <div class="caza-opciones">
          ${frase.opciones.map((o) => `<button type="button" class="caza-opc"${o === frase.respuesta ? ' data-ok="1"' : ''}>${escapeHtml(o)}</button>`).join('')}
        </div>
        <p class="caza-msj" aria-live="polite"></p>
      </div>`;
    dlg.hidden = false;
    const msj = dlg.querySelector('.caza-msj');
    const hueco = dlg.querySelector('.caza-hueco');
    let resuelta = false;
    dlg.querySelectorAll('.caza-opc').forEach((b) => b.addEventListener('click', () => {
      if (resuelta || b.disabled) return;
      if (b.dataset.ok === '1') {
        resuelta = true;
        const pts = sumarAcierto(PUNTOS_FRASE, hueco);
        b.classList.add('bien');
        hueco.textContent = frase.respuesta;
        hueco.classList.add('ok');
        msj.className = 'caza-msj bien';
        msj.textContent = `¡Bien! Leíste con atención. +${pts} puntos`;
        play(SND_CORRECT);
        actualizarDatos();
        dlg.querySelectorAll('.caza-opc').forEach((x) => { x.disabled = true; });
        setTimeout(() => { dlg.hidden = true; alTerminar(); }, 1600);
      } else {
        sumarError();
        b.classList.add('mal');
        b.disabled = true;
        msj.className = 'caza-msj mal';
        msj.textContent = 'No es ese. Pensá en lo que leíste y probá otra vez.';
        play(SND_WRONG);
        actualizarDatos();
      }
    }));
    const primera = dlg.querySelector('.caza-opc');
    if (primera) primera.focus();
  }

  // === v2.0: CIERRE DE LA PARTIDA (puntería final y medalla) ===
  const SVG_MEDALLA = (oro) => `<svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M12 2h7l-4 14h-7zM28 2h-7l4 14h7z" fill="${oro ? '#805ad5' : '#4a5568'}"/>
      <circle cx="20" cy="25" r="12" fill="${oro ? '#f6c443' : '#718096'}" stroke="${oro ? '#8a5a00' : '#2d3748'}" stroke-width="2"/>
      <path d="M20 18l2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="${oro ? '#fff3b0' : '#a0aec0'}"/>
    </svg>`;

  function cerrarPartida() {
    if (resultadoPartida || overallFoundCount < TOTAL_CONCEPTS) return resultadoPartida;
    const p = punteria();
    const medible = partida.aciertos >= MIN_ACIERTOS_MEDALLA && p != null;
    resultadoPartida = { punteria: p, puntos: partida.puntos, medible, oro: medible && p >= MEDALLA_ORO };
    if (medible && typeof window.saveCazaPunteria === 'function') {
      window.saveCazaPunteria(p).catch(() => {});
    }
    // La próxima partida (si vuelve a jugar) empieza de cero
    partida = { aciertos: 0, errores: 0, puntos: 0 };
    try { localStorage.removeItem(CLAVE_PARTIDA); } catch {}
    return resultadoPartida;
  }

  function htmlMedalla(r) {
    if (!r || !r.medible) return '';
    return r.oro
      ? `<div class="caza-medalla oro" id="caza-medalla">${SVG_MEDALLA(true)}<span>Puntería ${r.punteria}% · ${r.puntos} puntos. ¡Medalla de oro para tu vitrina del inicio!</span></div>`
      : `<div class="caza-medalla" id="caza-medalla">${SVG_MEDALLA(false)}<span>Puntería ${r.punteria}% · ${r.puntos} puntos. La medalla de oro se gana con ${MEDALLA_ORO}% o más: tocá solo cuando estés seguro.</span></div>`;
  }

  function closeMeaningModal() {
    if (levelCompletedTimer) {
      clearTimeout(levelCompletedTimer);
      levelCompletedTimer = null;
    }

    // v2.1: primero se decide si el concepto cuenta (se leyó la definición o no)
    resolverDefinicion();

    meaningSheet.classList.remove("open");

    // ➡️ REMOVER CLASE PARA DESBLOQUEAR EL FONDO
    document.body.classList.remove("modal-open");

    completePendingLevel();
  }

  // «Entendido» (o «Cerrar» en el cartel del párrafo): se habilita cuando ya se puede seguir
  closeMeaning.addEventListener("click", () => {
    if (def && !def.listo) return;
    closeMeaningModal();
  });

  // X del cartel: siempre activa; antes de tiempo, el concepto no cuenta (v2.1)
  if (meaningX) meaningX.addEventListener("click", () => closeMeaningModal());

  // "Volver al texto" (y cualquier otro cierre del cartel) quita la clase "open" sin pasar
  // por closeMeaningModal(): eso dejaba el fondo bloqueado y el párrafo sin completar
  new MutationObserver(() => {
    if (meaningSheet.classList.contains("open")) return;
    if (document.body.classList.contains("modal-open") || isLastConceptReadingPending) {
      closeMeaningModal();
    }
  }).observe(meaningSheet, { attributes: true, attributeFilter: ["class"] });

  // === LÓGICA DE ACIERTOS Y ERRORES ===
  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function showLevelCompleted(level, { isLastLevel = false } = {}) {
    if (levelCompletedTimer) {
      clearTimeout(levelCompletedTimer);
      levelCompletedTimer = null;
    }

    const corollary = Array.isArray(level.corollary) ? level.corollary : [];

    if (isLastLevel) {
      play(SND_GAME_DONE);
    } else {
      play(SND_LEVEL_DONE);
    }

    meaningSheet.classList.remove('modo-def');
    meaningSheet.classList.add('modo-parrafo');
    closeMeaning.textContent = 'Cerrar';
    closeMeaning.hidden = false;
    meaningTitle.textContent = "¡Párrafo superado!";
    const p = punteria();
    let html = `<p>Cazaste todos los conceptos clave. Podés avanzar.</p>
      <p class="caza-parcial"><strong>Puntos:</strong> ${partida.puntos} · <strong>Puntería:</strong> ${p == null ? '—' : p + '%'}</p>`;
    // v2.0: si con este párrafo se completó toda la caza, se cierra la partida (medalla)
    const todoCompleto = overallFoundCount >= TOTAL_CONCEPTS;
    if (todoCompleto) cerrarPartida();
    
    if (corollary.length > 0) {
      const list = corollary.map(fr => `<li>${escapeHtml(fr)}</li>`).join("");
      html += `
        <div class="corollary-box">
          <h4>Frases clave del texto</h4>
          <ul class="corollary-list">${list}</ul>
        </div>`;
    }

    html += `
      <div class="auto-close-indicator" id="auto-close-progress">
        <div class="auto-close-text">Se cerrará automáticamente en <span id="countdown">4</span>s</div>
        <div class="auto-close-bar">
          <div class="auto-close-fill" id="auto-close-fill"></div>
        </div>
      </div>`;

    meaningBody.innerHTML = html;
    meaningSheet.classList.add("open");

    const closeButton = document.getElementById('close-meaning');
    if (closeButton) {
      closeButton.disabled = false;
      closeButton.style.opacity = '1';
      closeButton.title = 'Cerrar modal';
    }

    updateNavButtons(level, { isLastLevel });

    startAutoCloseCountdown();

    levelCompletedTimer = setTimeout(() => {
      console.log('📄 Auto-cerrando modal de nivel completado');
      closeMeaningModal();
      levelCompletedTimer = null;
    }, LEVEL_COMPLETED_AUTO_CLOSE_MS);

    if (isLastLevel || todoCompleto) {
      setTimeout(() => {
        showSummaryDialog(CFG);
      }, SUMMARY_DIALOG_DELAY_MS);
    }
  }

  function startAutoCloseCountdown() {
    const countdownEl = document.getElementById('countdown');
    const fillEl = document.getElementById('auto-close-fill');
    
    if (!countdownEl || !fillEl) return;

    let timeLeft = 4;
    const interval = 100;
    const totalSteps = LEVEL_COMPLETED_AUTO_CLOSE_MS / interval;
    let currentStep = 0;

    const countdownInterval = setInterval(() => {
      currentStep++;
      
      const progress = (currentStep / totalSteps) * 100;
      fillEl.style.width = `${progress}%`;
      
      const newTimeLeft = Math.ceil((totalSteps - currentStep) * interval / 1000);
      if (newTimeLeft !== timeLeft) {
        timeLeft = newTimeLeft;
        countdownEl.textContent = timeLeft;
      }
      
      if (currentStep >= totalSteps) {
        clearInterval(countdownInterval);
      }
    }, interval);

    setTimeout(() => {
      clearInterval(countdownInterval);
    }, LEVEL_COMPLETED_AUTO_CLOSE_MS + 500);
  }

  // v2.1: al tocar un concepto se abre su definición; cuenta recién cuando se lee (confirmarConcepto)
  function onCorrect(token, level, keyNorm) {
    if (token.classList.contains("correct") || token.classList.contains("por-leer")) return;
    fallosSeguidos = 0;
    // Otra aparición de un concepto ya encontrado en el párrafo: se marca sin sumar de nuevo
    if (foundSet.has(keyNorm)) { token.classList.add("correct"); return; }
    const concept = level.concepts.find(c => normalize(c.term) === keyNorm);
    if (!concept) return;
    play(SND_CORRECT);
    showDefinicion(concept, token, level, keyNorm);
  }

  // v1.3 — Ayuda: cada 3 errores seguidos se ilumina un concepto oculto pendiente
  const FALLOS_PARA_AYUDA = 3;
  let fallosSeguidos = 0;
  function mostrarAyudaOculto() {
    // primero los ocultos (los resaltados ya se ven); si no queda ninguno, cualquiera pendiente
    const pendientes = [...paragraphEl.querySelectorAll('.token[data-correct="1"]:not(.correct)')]
      .filter(t => !foundSet.has(decodeURIComponent(t.dataset.key || "").trim()));
    const pendiente = pendientes.find(t => t.classList.contains("hidden-concept")) || pendientes[0];
    if (!pendiente) return;
    pendiente.classList.remove("ayuda-caza");
    void pendiente.offsetWidth;
    pendiente.classList.add("ayuda-caza");
    setTimeout(() => pendiente.classList.remove("ayuda-caza"), 3500);
    hintSlot.textContent = "Ayuda: mirá la palabra que se ilumina.";
  }

  // v2.0: cada 3 errores seguidos, el párrafo se bloquea 2 s para releer y después se ilumina la ayuda
  const MS_BLOQUEO_ERRORES = 2000;
  function onWrong(token) {
    token.classList.add("wrong", "shake");
    setTimeout(() => token.classList.remove("shake"), 250);

    play(SND_WRONG);
    sumarError();
    actualizarDatos();

    fallosSeguidos++;
    if (fallosSeguidos % FALLOS_PARA_AYUDA === 0) {
      bloquear(MS_BLOQUEO_ERRORES, 'Tocaste 3 palabras que no son conceptos. Leé de nuevo el párrafo.',
        { error: true, alTerminar: mostrarAyudaOculto });
    }
  }

  function onTokenTap(token, level) {
    if (bloqueado) { llamarAtencion(); return; }
    const isCorrect = token.dataset.correct === "1";
    if (isCorrect) {
      const keyNorm = decodeURIComponent(token.dataset.key || "").trim();
      onCorrect(token, level, keyNorm);
    } else {
      onWrong(token);
    }
  }

  // === NAVEGACIÓN ===
  prevBtn.addEventListener("click", () => {
    if (idx > 0) {
      idx--;
      renderLevel();
    }
  });

  nextBtn.addEventListener("click", () => {
    const level = CFG.levels[idx];
    const threshold = getAdvanceThreshold(level);
    if (foundSet.size < threshold) return;

    if (idx < CFG.levels.length - 1) {
      idx++;
      renderLevel();
    }
  });

  muteBtn.addEventListener("click", () => {
    muted = !muted;
    muteBtn.classList.toggle("silenciado", muted);
    const t = muted ? "Activar efectos" : "Silenciar efectos";
    muteBtn.setAttribute("aria-label", t);
    muteBtn.title = t;
  });

  function updateNavButtons(level, options = {}) {
    const { isLastLevel = false } = options;
    
    prevBtn.disabled = idx === 0;

    const threshold = getAdvanceThreshold(level);
    const completos = foundSet.size >= threshold;
    const isLast = idx >= (CFG.levels.length - 1);

    nextBtn.disabled = !completos || isLast || isLastLevel;
  }

  // === ESTILOS ADICIONALES ===
  function addEnhancedStyles() {
    if (document.getElementById('caza-firebase-styles')) return;
    
    const styles = document.createElement('style');
    styles.id = 'caza-firebase-styles';
    styles.textContent = `
      .highlighted-concept {
        background: linear-gradient(120deg, #fef3c7 0%, #fcd34d 100%);
        padding: 2px 1px; box-shadow: 0 0 0 1px #fcd34d; border-radius: 4px; transition: all 0.3s ease; cursor: pointer;
      }
      .highlighted-concept:hover {
        background: linear-gradient(120deg, #fbbf24 0%, #f59e0b 100%);
        box-shadow: 0 0 0 1px #f59e0b; transform: scale(1.05);
      }
      .hidden-concept { cursor: pointer; transition: background 0.3s ease; }
      .hidden-concept:hover { background: rgba(251, 191, 36, 0.2); border-radius: 3px; }
      .token.ayuda-caza { border-radius: 4px; animation: ayudaCaza 0.9s ease-in-out 4; }
      @keyframes ayudaCaza {
        0%, 100% { background: transparent; box-shadow: none; }
        50% { background: #e9d8fd; box-shadow: 0 0 0 3px #805ad5; }
      }
      .token.correct {
        background: linear-gradient(120deg, #dcfce7 0%, #bbf7d0 100%) !important;
        color: #166534 !important; font-weight: bold; box-shadow: 0 0 0 2px #bbf7d0;
      }
      .corollary-box {
        background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 16px 0;
      }
      .corollary-box h4 { margin: 0 0 12px 0; color: #374151; font-size: 1.1rem; }
      .corollary-list { margin: 0; padding-left: 0; list-style: none; }
      .corollary-list li { padding: 6px 0; border-bottom: 1px solid #e5e7eb; color: #4b5563; }
      .corollary-list li:last-child { border-bottom: none; }
      .auto-close-indicator {
        margin: 16px 0; padding: 12px; background: linear-gradient(135deg, #eff6ff, #dbeafe);
        border: 1px solid #93c5fd; border-radius: 8px; text-align: center;
      }
      .auto-close-text {
        font-size: 0.9rem; color: #1e40af; font-weight: 600; margin-bottom: 8px;
      }
      .auto-close-bar {
        width: 100%; height: 6px; background: #e5e7eb; border-radius: 3px; overflow: hidden;
      }
      .auto-close-fill {
        height: 100%; background: linear-gradient(90deg, #3b82f6, #1d4ed8);
        border-radius: 3px; width: 0%; transition: width 0.1s linear;
      }
      .auto-close-text span {
        display: inline-block; animation: countdownPulse 1s infinite;
        color: #dc2626; font-weight: 700;
      }
      @keyframes countdownPulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }
    `;
    document.head.appendChild(styles);
  }

  // === API PÚBLICA PARA DIAGNÓSTICO ===
  window.checkCazaFirebaseStatus = () => {
    console.log('🔍 === ESTADO FIREBASE CAZA DE CONCEPTOS ===');
    console.log(`📊 Progreso: ${overallFoundCount}/${TOTAL_CONCEPTS} (${Math.round((overallFoundCount/TOTAL_CONCEPTS)*100)}%)`);
    console.log(`🎯 Tema: ${hubTemaSlug()}`);
    console.log(`🔥 Firebase: ${typeof window.saveCazaProgress === 'function' ? '✅' : '❌'}`);
    console.log(`⏱️ Tiempo de juego: ${Math.round((Date.now() - gameStartTime) / 1000)}s`);
    console.log(`📝 Conceptos globales encontrados:`, Array.from(globalFound));
  };

  // === INICIALIZACIÓN ===
  console.log("🚀 Iniciando juego con Firebase integrado...");
  addEnhancedStyles();
  
  // Configurar tiempo de inicio global
  window.cazaStartTime = gameStartTime;
  
  // Retomar: suma lo guardado en Firebase (otro día u otro dispositivo) y abre en el
  // primer párrafo con conceptos pendientes
  async function retomarAvance() {
    let remotos = [];
    if (typeof window.loadCazaFoundConcepts === "function") {
      window.showLoadingIndicator?.(true, "Recuperando tu avance...");
      remotos = await Promise.race([
        window.loadCazaFoundConcepts().catch(() => []),
        new Promise((r) => setTimeout(() => r([]), 6000))
      ]);
      window.showLoadingIndicator?.(false);
    }
    (remotos || []).filter((k) => VALID_KEYS.has(k)).forEach((k) => globalFound.add(k));
    overallFoundCount = globalFound.size;
    const primero = CFG.levels.findIndex((lv, i) =>
      (lv.concepts || []).some((c) => !globalFound.has(`${i}:${normalize(c.term)}`)));
    idx = primero === -1 ? CFG.levels.length - 1 : primero;
    if (overallFoundCount > 0) {
      console.log(`↩️ Retomando: ${overallFoundCount}/${TOTAL_CONCEPTS} conceptos, párrafo ${idx + 1}`);
    }
    return primero === -1 && TOTAL_CONCEPTS > 0;
  }

  retomarAvance().then((todoCompleto) => {
    actualizarDatos();
    renderLevel();
    if (todoCompleto) showSummaryDialog(CFG);
  });

  console.log("✅ Caza de conceptos con Firebase inicializada");
  console.log("🛠️ Función de diagnóstico: checkCazaFirebaseStatus()");

})();