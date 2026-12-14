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
  const cooldown = document.getElementById("cooldown");
  const muteBtn = document.getElementById("mute-btn");
  const livesEls = Array.from(document.querySelectorAll(".life"));
  const hintSlot = document.getElementById("hint-slot");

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

  // === SISTEMA DE LECTURA MODAL ===
  let currentReadAloudModal = null;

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
      ? `🏆 Encontraste los ${TOTAL_CONCEPTS} conceptos (100%). ¡Actividad completa!`
      : `📊 Encontraste ${overallFoundCount} de ${TOTAL_CONCEPTS} conceptos (${pctTotal}%). ` +
        `Para completar la actividad, volvé a ${pendientes.length === 1 ? 'el párrafo' : 'los párrafos'} ` +
        `${pendientes.join(', ')} con el botón ◀.`;

    dlg.style.display = 'flex';
  }

  // === ESTADO DEL JUEGO ===
  let idx = 0;
  let foundSet = new Set();
  let streak = 0;
  let lives = 10;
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

  function markLives() {
    livesEls.forEach((el, i) => {
      if (i < lives) {
        el.classList.add("alive");
        el.textContent = "❤️";
      } else {
        el.classList.remove("alive");
        el.textContent = "💔";
      }
    });
  }

  function setCooldown(on) {
    cooldown.classList.toggle("on", on);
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
    hintSlot.textContent = level.hint ? `💡 Pista: ${level.hint}` : "";
    
    // Actualizar indicador de dificultad si existe
    if (window.updateDifficultyIndicator) {
      window.updateDifficultyIndicator(idx);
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
    streak = 0;
    fallosSeguidos = 0;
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

    markLives();
    setCooldown(false);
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

  // === SISTEMA DE MODAL CON LECTURA ===
  function showMeaningWithReadAloud(concept) {
    quitarZoom();
    if (!window.ReadAloudModalSystem) {
      console.error('[CazaFirebase] Sistema ReadAloudModal no encontrado');
      showMeaningFallback(concept.term, concept.meaning);
      return;
    }

    console.log('[CazaFirebase] Iniciando lectura obligatoria para:', concept.term);

    if (currentReadAloudModal) {
      currentReadAloudModal.destroy();
      currentReadAloudModal = null;
    }

    // ➡️ AÑADIR CLASE PARA BLOQUEAR EL FONDO
    document.body.classList.add("modal-open");

    meaningSheet.classList.add("open");

    currentReadAloudModal = new window.ReadAloudModalSystem(
      meaningSheet, 
      concept, 
      {
        onComplete: (completedConcept) => {
          onConceptReadingComplete(completedConcept);
        }
      }
    );
  }

  // Cartel simple (navegadores sin reconocimiento de voz): se puede cerrar siempre
  function showMeaningFallback(term, meaning) {
    meaningTitle.textContent = term;
    meaningBody.textContent = meaning;
    closeMeaning.disabled = false;
    closeMeaning.style.opacity = '1';
    closeMeaning.title = 'Cerrar';
    meaningSheet.classList.add("open");
  }

  // ★ REEMPLAZAR la función onConceptReadingComplete:
function onConceptReadingComplete(concept) {
  console.log('[CazaFirebase] Lectura completada para:', concept.term);
  play(SND_CONCEPT_READ);
  
  // ★ GUARDAR PROGRESO INMEDIATAMENTE después de leer
  saveConceptProgressFirebase({
    total: TOTAL_CONCEPTS,
    found: overallFoundCount,
    completed: (overallFoundCount >= TOTAL_CONCEPTS),
    foundConcepts: Array.from(globalFound)
  });
  
  // Al cerrarse el cartel, closeMeaningModal() completa el párrafo si era el último concepto
  setTimeout(() => {
    closeMeaningModal();
  }, isLastConceptReadingPending ? 1500 : 2000);
}

  // Muestra "¡Nivel superado!" (y el resumen si es el último párrafo) cuando el último
  // concepto del párrafo ya se encontró, se haya leído el cartel o no
  function completePendingLevel() {
    if (!isLastConceptReadingPending) return;
    isLastConceptReadingPending = false;
    const level = currentLevelForCompletion || CFG.levels[idx];
    currentLevelForCompletion = null;
    const isLastLevel = idx >= (CFG.levels.length - 1);
    setTimeout(() => showLevelCompleted(level, { isLastLevel }), 500);
  }

  function onConceptReadingComplete_01(concept) {
    console.log('[CazaFirebase] Lectura completada para:', concept.term);
    play(SND_CONCEPT_READ);
    
    setTimeout(() => {
      closeMeaningModal();
    }, 2000);
  }

  function closeMeaningModal() {
    if (levelCompletedTimer) {
      clearTimeout(levelCompletedTimer);
      levelCompletedTimer = null;
    }

    meaningSheet.classList.remove("open");

    // ➡️ REMOVER CLASE PARA DESBLOQUEAR EL FONDO
    document.body.classList.remove("modal-open");
    

    if (currentReadAloudModal) {
      currentReadAloudModal.destroy();
      currentReadAloudModal = null;
    }

    completePendingLevel();
  }

  closeMeaning.addEventListener("click", () => {
    closeMeaningModal();
  });

  // X del cartel: siempre activa, vuelve al texto sin leer
  if (meaningX) meaningX.addEventListener("click", () => closeMeaningModal());

  // «Comenzar Lectura»: quitar el zoom antes de que aparezca el aviso del micrófono
  meaningSheet.addEventListener("click", (e) => {
    if (e.target.closest("#modal-mic-button")) quitarZoom();
  }, true);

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

    meaningTitle.textContent = "¡Nivel superado!";
    let html = `<p>🎉 Cazaste todos los conceptos clave. Podés avanzar.</p>`;
    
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

    if (isLastLevel) {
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

  function onCorrect(token, level, keyNorm) {
  if (token.classList.contains("correct")) return;
  
  token.classList.add("correct");
  streak++;
  fallosSeguidos = 0;

  const concept = level.concepts.find(c => normalize(c.term) === keyNorm);
  if (concept) {
    play(SND_CORRECT);
    showMeaningWithReadAloud(concept);
  }

  foundSet.add(keyNorm);
  updateHeader(level);
  updateNavButtons(level);

  // *** INTEGRACIÓN FIREBASE ***
  const gkey = `${idx}:${keyNorm}`;
  if (!globalFound.has(gkey)) {
    globalFound.add(gkey);
    overallFoundCount = Math.min(overallFoundCount + 1, TOTAL_CONCEPTS);
    
    console.log(`✅ [CazaFirebase] Nuevo concepto encontrado! Total: ${overallFoundCount}/${TOTAL_CONCEPTS}`);
    
    saveConceptProgressFirebase({
      total: TOTAL_CONCEPTS,
      found: overallFoundCount,
      completed: (overallFoundCount >= TOTAL_CONCEPTS),
      foundConcepts: Array.from(globalFound)
    });
  }

  const total = level.concepts.length;
  
  // ★ NUEVO: Verificar si es el último concepto
  if (foundSet.size >= total) {
    console.log(`🎯 [Lectura] Último concepto encontrado. Esperando lectura...`);
    
    // Marcar que el último concepto requiere lectura
    isLastConceptReadingPending = true;
    currentLevelForCompletion = level;
    
    // ★ NO abrir automáticamente el modal. Esperar a que complete la lectura
    // El modal de lectura ya está abierto desde showMeaningWithReadAloud(concept)
    console.log(`📖 Por favor lee el último término para completar el párrafo`);
  }
}


  function onCorrect_00(token, level, keyNorm) {
    if (token.classList.contains("correct")) return;
    
    token.classList.add("correct");
    streak++;

    const concept = level.concepts.find(c => normalize(c.term) === keyNorm);
    if (concept) {
      play(SND_CORRECT);
      showMeaningWithReadAloud(concept);
    }

    foundSet.add(keyNorm);
    updateHeader(level);
    updateNavButtons(level);

    // *** AQUÍ LA INTEGRACIÓN FIREBASE PRINCIPAL ***
    const gkey = `${idx}:${keyNorm}`;
    if (!globalFound.has(gkey)) {
      globalFound.add(gkey);
      overallFoundCount = Math.min(overallFoundCount + 1, TOTAL_CONCEPTS);
      
      console.log(`✅ [CazaFirebase] Nuevo concepto encontrado! Total: ${overallFoundCount}/${TOTAL_CONCEPTS}`);
      
      // Guardar inmediatamente en Firebase
      saveConceptProgressFirebase({
        total: TOTAL_CONCEPTS,
        found: overallFoundCount,
        completed: (overallFoundCount >= TOTAL_CONCEPTS),
        foundConcepts: Array.from(globalFound)
      });
    }

    const total = level.concepts.length;
    if (foundSet.size >= total) {
      setCooldown(false);
      const isLastLevel = idx >= (CFG.levels.length - 1);
      setTimeout(() => {
        showLevelCompleted(level, { isLastLevel });
      }, FINAL_MODAL_DELAY_MS);
    }
  }

  let cooling = false;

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
    hintSlot.textContent = "💡 Ayuda: mirá la palabra que se ilumina.";
  }

  function onWrong(token) {
    if (cooling) return;
    token.classList.add("wrong", "shake");
    setTimeout(() => token.classList.remove("shake"), 250);

    play(SND_WRONG);

    fallosSeguidos++;
    if (fallosSeguidos % FALLOS_PARA_AYUDA === 0) mostrarAyudaOculto();

    streak = 0;
    lives = Math.max(0, lives - 1);
    markLives();
    if (lives === 0) {
      cooling = true;
      setCooldown(true);
      setTimeout(() => {
        setCooldown(false);
        cooling = false;
        lives = 3;
        markLives();
      }, 1500);
    }
  }

  function onTokenTap(token, level) {
    if (cooling) return;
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
    muteBtn.textContent = muted ? "🔇" : "🔊";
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
    renderLevel();
    if (todoCompleto) showSummaryDialog(CFG);
  });

  console.log("✅ Caza de conceptos con Firebase inicializada");
  console.log("🛠️ Función de diagnóstico: checkCazaFirebaseStatus()");

})();