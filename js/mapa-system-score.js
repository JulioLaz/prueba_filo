// ========================================
// 🗺️ MAPA-SYSTEM-SCORE.JS v3.2
// Con protección de score máximo histórico
// v3.2 (2026-10-28): estado "completed" solo con el 100% (antes, con el juego al 80%)
// v3.3 (2026-12-02): el panel grande de progreso pasa a una barra compacta tipo juego en una línea: MAPA y JUEGO
//   con bloques (el juego con candado hasta completar el mapa) y una medalla con el % (gris, bronce 60,
//   plata 80, oro 100) y el récord.
// v3.4 (2026-12-02): sin sesión iniciada, el mapa queda tapado por el cartel «Iniciá sesión» (js/requiere-sesion.js)
// ========================================

import "/prueba_filo/js/requiere-sesion.js";

import { saveProgress } from "/prueba_filo/firebase.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

console.log('🗺️ Sistema v3.1: Protección de score máximo');

const auth = getAuth();
const db = getFirestore();

// ====================================
// CONFIGURACIÓN
// ====================================

const SCORING_CONFIG = {
  requiredMapCompletion: 1.0,
  requiredGameCompletion: 0.8,
  weights: {
    mapa: 0.30,
    juego: 0.70
  },
  states: {
    LOCKED: 'locked',
    UNLOCKED: 'unlocked',
    APPROVED: 'approved',
    EXCELLENT: 'excellent'
  }
};

let systemState = {
  initialized: false,
  startTime: Date.now(),
  map: { visited: 0, total: 0, percentage: 0, completed: false },
  game: { correct: 0, total: 0, percentage: 0, completed: false },
  overallStatus: SCORING_CONFIG.states.LOCKED,
  finalScore: 0,
  historicalMaxScore: 0, // NUEVO: Score máximo histórico de Firebase
  lastSave: null,
  milestonesReached: {
    mapComplete: false,
    game80: false,
    game100: false
  }
};

// ====================================
// FUNCIONES DE CÁLCULO
// ====================================

function calculateFinalScore() {
  const mapContribution = systemState.map.percentage * SCORING_CONFIG.weights.mapa;
  const gameContribution = systemState.game.percentage * SCORING_CONFIG.weights.juego;
  return Math.round(Math.min((mapContribution + gameContribution) * 100, 100));
}

function determineStatus() {
  const mapComplete = systemState.map.percentage >= SCORING_CONFIG.requiredMapCompletion;
  const gameComplete = systemState.game.percentage >= SCORING_CONFIG.requiredGameCompletion;
  const gamePerfect = systemState.game.percentage >= 1.0;
  
  if (mapComplete && gamePerfect) return SCORING_CONFIG.states.EXCELLENT;
  if (mapComplete && gameComplete) return SCORING_CONFIG.states.APPROVED;
  if (mapComplete) return SCORING_CONFIG.states.UNLOCKED;
  return SCORING_CONFIG.states.LOCKED;
}

function getActiveTema() {
  const sources = [
    () => new URLSearchParams(location.search).get('tema'),
    () => new URLSearchParams(location.search).get('theme'),
    () => window.MapaSystemConfig?.tema,
    () => sessionStorage.getItem('tema.active'),
    () => 'filosofia'
  ];
  
  for (const source of sources) {
    try {
      const value = source();
      if (value) return value;
    } catch (e) {}
  }
  return 'filosofia';
}

// ====================================
// CARGA DE SCORE HISTÓRICO
// ====================================

async function loadHistoricalScore() {
  const user = auth.currentUser;
  if (!user) {
    console.log('⚠️ Sin usuario - score histórico = 0');
    return 0;
  }
  
  const tema = getActiveTema();
  const progressId = `${user.uid}_${tema}_mapa`;
  
  try {
    console.log('📥 Cargando score histórico de Firebase...');
    const progressRef = doc(db, "progreso_temas", progressId);
    const progressSnap = await getDoc(progressRef);
    
    if (progressSnap.exists()) {
      const data = progressSnap.data();
      const historicalScore = data.score || 0;
      console.log(`✅ Score histórico encontrado: ${historicalScore}%`);
      return historicalScore;
    } else {
      console.log('ℹ️ No hay score histórico (primera vez)');
      return 0;
    }
  } catch (error) {
    console.error('❌ Error cargando score histórico:', error);
    return 0;
  }
}

// ====================================
// GUARDADO INTELIGENTE EN FIREBASE
// ====================================

async function saveToFirebaseNow(reason = '') {
  const user = auth.currentUser;
  if (!user) {
    console.warn('⚠️ No hay usuario - guardado omitido');
    return false;
  }
  
  const currentScore = systemState.finalScore;
  const historicalScore = systemState.historicalMaxScore;
  
  // PROTECCIÓN: Solo guardar si es MEJOR que el histórico
  if (currentScore <= historicalScore) {
    console.log(`\n🛡️ === GUARDADO OMITIDO ===`);
    console.log(`Score actual: ${currentScore}%`);
    console.log(`Score histórico: ${historicalScore}%`);
    console.log(`Razón: El nuevo score NO es mejor que el histórico`);
    console.log(`========================\n`);
    return false;
  }
  
  const totalTime = Math.round((Date.now() - systemState.startTime) / 1000);
  const tema = getActiveTema();
  
  // "completed" solo con el 100% (mapa y juego perfectos); antes, con el juego al
  // 80% ya quedaba "completed" y sumaba un tema completado a las estadísticas
  let status = "in_progress";
  if (systemState.overallStatus === SCORING_CONFIG.states.EXCELLENT) {
    status = "completed";
  } else if (systemState.overallStatus === SCORING_CONFIG.states.APPROVED || systemState.finalScore >= 80) {
    status = "approved";
  }
  
  try {
    console.log(`\n💾 === GUARDANDO NUEVO RÉCORD (${reason}) ===`);
    console.log(`⏰ Timestamp: ${new Date().toLocaleTimeString()}`);
    console.log(`📊 COMPARACIÓN:`);
    console.log(`   Histórico: ${historicalScore}%`);
    console.log(`   Nuevo: ${currentScore}% ⬆️ (+${currentScore - historicalScore}%)`);
    console.log(`📊 DESGLOSE:`);
    console.log(`   📖 Mapa: ${Math.round(systemState.map.percentage * 100)}% (${systemState.map.visited}/${systemState.map.total}) × 30% = ${Math.round(systemState.map.percentage * 30)}%`);
    console.log(`   🎮 Juego: ${Math.round(systemState.game.percentage * 100)}% (${systemState.game.correct}/${systemState.game.total}) × 70% = ${Math.round(systemState.game.percentage * 70)}%`);
    console.log(`   📝 Estado: ${status}`);
    console.log(`   ⏱️ Tiempo: ${totalTime}s`);
    
    await saveProgress({
      moduleId: tema,
      lessonId: 'mapa',
      status: status,
      score: currentScore,
      seconds: totalTime
    });
    
    // Actualizar el histórico local
    systemState.historicalMaxScore = currentScore;
    systemState.lastSave = new Date().toISOString();
    
    console.log(`✅ NUEVO RÉCORD GUARDADO: ${currentScore}%`);
    console.log(`===========================================\n`);
    
    // Actualizar UI para mostrar el nuevo récord
    updateHistoricalScoreDisplay();
    
    return true;
    
  } catch (error) {
    console.error('❌ ERROR GUARDANDO:', error);
    return false;
  }
}

// ====================================
// ACTUALIZACIÓN DE PROGRESO
// ====================================

function updateMapProgress(visited, total) {
  const oldPercentage = systemState.map.percentage;
  const wasCompleted = systemState.map.completed;
  
  systemState.map.visited = visited;
  systemState.map.total = total;
  systemState.map.percentage = total > 0 ? visited / total : 0;
  systemState.map.completed = systemState.map.percentage >= SCORING_CONFIG.requiredMapCompletion;
  
  console.log(`📖 Mapa: ${visited}/${total} (${Math.round(systemState.map.percentage * 100)}%)`);
  
  if (!wasCompleted && systemState.map.completed && !systemState.milestonesReached.mapComplete) {
    systemState.milestonesReached.mapComplete = true;
    console.log('🎉 MAPA 100% COMPLETADO');
    unlockGame();
    updateSystemState();
    
    saveToFirebaseNow('Mapa 100%').then(success => {
      if (success) {
        showMapCompletedCelebration();
      } else {
        // No es récord, mostrar celebración simple
        showMapCompletedCelebration();
      }
    });
  } else if (Math.abs(systemState.map.percentage - oldPercentage) > 0.01) {
    updateSystemState();
    // Intentar guardar (solo si es mejor)
    saveToFirebaseNow('Progreso mapa');
  }
}

function updateGameProgress(correct, total) {
  const oldPercentage = systemState.game.percentage;
  
  systemState.game.correct = correct;
  systemState.game.total = total;
  systemState.game.percentage = total > 0 ? correct / total : 0;
  systemState.game.completed = systemState.game.percentage >= SCORING_CONFIG.requiredGameCompletion;
  
  console.log(`🎮 Juego: ${correct}/${total} (${Math.round(systemState.game.percentage * 100)}%)`);
  
  updateSystemState();
  
  // Celebrar al 80%
  if (systemState.game.percentage >= 0.8 && !systemState.milestonesReached.game80) {
    systemState.milestonesReached.game80 = true;
    console.log('🎯 JUEGO 80% - APROBADO');
    
    saveToFirebaseNow('Juego 80% - Aprobado').then(success => {
      showApprovedCelebration(success);
    });
  }
  
  // Celebrar al 100%
  if (systemState.game.percentage >= 1.0 && !systemState.milestonesReached.game100) {
    systemState.milestonesReached.game100 = true;
    console.log('🏆 JUEGO 100% - EXCELENTE');
    
    saveToFirebaseNow('Juego 100% - Excelente').then(success => {
      showExcellentCelebration(success);
    });
  }
  
  // Si no es milestone, intentar guardar
  if (Math.abs(systemState.game.percentage - oldPercentage) > 0.01) {
    saveToFirebaseNow('Progreso juego');
  }
}

function updateSystemState() {
  const previousScore = systemState.finalScore;
  const previousStatus = systemState.overallStatus;
  
  systemState.finalScore = calculateFinalScore();
  systemState.overallStatus = determineStatus();
  
  if (previousStatus !== systemState.overallStatus) {
    console.log(`🔄 Estado: ${previousStatus} → ${systemState.overallStatus}`);
  }
  
  if (previousScore !== systemState.finalScore) {
    console.log(`🎯 Score: ${previousScore}% → ${systemState.finalScore}%`);
  }
  
  updateProgressUI();
  saveToSession();
}

// ====================================
// CELEBRACIONES CON INDICADOR DE RÉCORD
// ====================================

function showMapCompletedCelebration() {
  const modal = document.createElement('div');
  modal.innerHTML = `
    <div style="
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
      color: white;
      padding: 40px;
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.4);
      z-index: 10001;
      text-align: center;
      max-width: 450px;
      animation: zoomBounce 0.5s ease;
    ">
      <div style="font-size: 64px; margin-bottom: 16px; animation: spin 1s ease;">🗺️</div>
      <h2 style="margin: 0 0 12px 0; font-size: 26px;">¡Mapa Completado!</h2>
      <p style="margin: 0 0 20px 0; font-size: 16px; opacity: 0.95;">
        Completaste toda la lectura del mapa conceptual
      </p>
      <div style="background: rgba(255,255,255,0.2); padding: 16px; border-radius: 8px; margin-bottom: 20px;">
        <div style="font-size: 18px; font-weight: 600;">📖 Progreso: ${Math.round(systemState.map.percentage * 100)}%</div>
        <div style="font-size: 14px; margin-top: 8px; opacity: 0.9;">✅ Juego de conceptos desbloqueado</div>
      </div>
      <button onclick="this.parentElement.parentElement.remove()" style="
        background: white;
        color: #4CAF50;
        border: none;
        padding: 12px 32px;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 700;
        font-size: 16px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      ">
        ¡Vamos al Juego!
      </button>
    </div>
    <div style="
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      z-index: 10000;
    " onclick="this.parentElement.remove()"></div>
  `;
  
  document.body.appendChild(modal);
}

function showApprovedCelebration(isNewRecord) {
  const recordBadge = isNewRecord ? `
    <div style="
      position: absolute;
      top: -10px;
      right: -10px;
      background: #FFD700;
      color: #333;
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 700;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      animation: pulse 1s infinite;
    ">
      🆕 NUEVO RÉCORD
    </div>
  ` : '';
  
  const modal = document.createElement('div');
  modal.innerHTML = `
    <div style="position: relative;">
      ${recordBadge}
      <div style="
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(135deg, #FF9800 0%, #F57C00 100%);
        color: white;
        padding: 40px;
        border-radius: 16px;
        box-shadow: 0 8px 32px rgba(0,0,0,0.4);
        z-index: 10001;
        text-align: center;
        max-width: 500px;
        animation: zoomBounce 0.5s ease;
      ">
        <div style="font-size: 72px; margin-bottom: 16px; animation: pulse 1s infinite;">🎯</div>
        <h2 style="margin: 0 0 12px 0; font-size: 28px;">¡Actividad Aprobada!</h2>
        <p style="margin: 0 0 20px 0; font-size: 16px;">
          ${isNewRecord ? '¡Superaste tu mejor puntaje!' : 'Alcanzaste el 80% requerido'}
        </p>
        <div style="background: rgba(255,255,255,0.2); padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <div style="font-size: 14px; margin-bottom: 8px; opacity: 0.9;">Tu calificación:</div>
          <div style="font-size: 36px; font-weight: 700; margin-bottom: 12px;">${systemState.finalScore}%</div>
          <div style="display: flex; gap: 20px; justify-content: center; font-size: 14px;">
            <div>📖 Mapa: ${Math.round(systemState.map.percentage * 100)}%</div>
            <div>🎮 Juego: ${Math.round(systemState.game.percentage * 100)}%</div>
          </div>
          ${isNewRecord ? `
            <div style="margin-top: 16px; padding: 12px; background: rgba(255,255,255,0.3); border-radius: 6px;">
              <div style="font-size: 13px; margin-bottom: 4px;">☁️ Guardando tu nueva nota...</div>
              <div style="background: rgba(255,255,255,0.5); height: 4px; border-radius: 2px; overflow: hidden;">
                <div style="background: white; height: 100%; width: 100%; animation: slideProgress 1.5s ease;"></div>
              </div>
              <div style="font-size: 13px; margin-top: 8px; font-weight: 600;">✓ Nota guardada correctamente</div>
            </div>
          ` : `
            <div style="margin-top: 16px; padding: 12px; background: rgba(255,255,255,0.2); border-radius: 6px;">
              <div style="font-size: 13px;">Tu récord anterior: ${systemState.historicalMaxScore}%</div>
              <div style="font-size: 12px; margin-top: 4px; opacity: 0.9;">Seguí jugando para superarlo</div>
            </div>
          `}
        </div>
        <p style="font-size: 14px; margin-bottom: 16px; opacity: 0.9;">
          💡 ¿Querés llegar al 100%? ¡Seguí jugando!
        </p>
        <button onclick="this.parentElement.parentElement.parentElement.remove()" style="
          background: white;
          color: #FF9800;
          border: none;
          padding: 12px 32px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 700;
          font-size: 16px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        ">
          ¡Entendido!
        </button>
      </div>
    </div>
    <div style="
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.6);
      z-index: 10000;
    " onclick="this.parentElement.remove()"></div>
  `;
  
  document.body.appendChild(modal);
}

function showExcellentCelebration(isNewRecord) {
  const recordBadge = isNewRecord ? `
    <div style="
      position: absolute;
      top: -15px;
      right: -15px;
      background: #FFD700;
      color: #333;
      padding: 8px 16px;
      border-radius: 25px;
      font-size: 14px;
      font-weight: 700;
      box-shadow: 0 4px 12px rgba(0,0,0,0.4);
      animation: pulse 1s infinite;
      z-index: 1;
    ">
      🆕 NUEVO RÉCORD
    </div>
  ` : '';
  
  const modal = document.createElement('div');
  modal.innerHTML = `
    <div style="position: relative;">
      ${recordBadge}
      <div style="
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 50px;
        border-radius: 20px;
        box-shadow: 0 12px 40px rgba(0,0,0,0.5);
        z-index: 10001;
        text-align: center;
        max-width: 550px;
        animation: zoomBounce 0.6s ease;
      ">
        <div style="font-size: 96px; margin-bottom: 20px; animation: rotate3d 2s ease;">🏆</div>
        <h2 style="margin: 0 0 16px 0; font-size: 32px; text-shadow: 0 2px 4px rgba(0,0,0,0.3);">
          ${isNewRecord ? '¡Nuevo Récord Personal!' : '¡Excelente Trabajo!'}
        </h2>
        <p style="margin: 0 0 24px 0; font-size: 18px;">
          ¡Completaste la actividad al 100%!
        </p>
        <div style="background: rgba(255,255,255,0.25); padding: 24px; border-radius: 12px; margin-bottom: 24px; box-shadow: inset 0 2px 4px rgba(0,0,0,0.1);">
          <div style="font-size: 16px; margin-bottom: 12px; opacity: 0.95;">Tu calificación final:</div>
          <div style="font-size: 48px; font-weight: 700; margin-bottom: 16px; text-shadow: 0 2px 8px rgba(0,0,0,0.2);">${systemState.finalScore}%</div>
          <div style="display: flex; gap: 30px; justify-content: center; font-size: 16px; margin-bottom: 20px;">
            <div>📖 Mapa: ${Math.round(systemState.map.percentage * 100)}%</div>
            <div>🎮 Juego: ${Math.round(systemState.game.percentage * 100)}%</div>
          </div>
          ${isNewRecord ? `
            <div style="margin-top: 20px; padding: 16px; background: rgba(255,255,255,0.3); border-radius: 8px;">
              <div style="font-size: 15px; margin-bottom: 6px;">☁️ Guardando tu récord...</div>
              <div style="background: rgba(255,255,255,0.5); height: 6px; border-radius: 3px; overflow: hidden; margin: 8px 0;">
                <div style="background: white; height: 100%; width: 100%; animation: slideProgress 2s ease;"></div>
              </div>
              <div style="font-size: 15px; margin-top: 10px; font-weight: 700;">✓ Récord guardado exitosamente</div>
              <div style="font-size: 13px; margin-top: 6px; opacity: 0.9;">Tu mejor nota está registrada</div>
            </div>
          ` : `
            <div style="margin-top: 20px; padding: 16px; background: rgba(255,255,255,0.2); border-radius: 8px;">
              <div style="font-size: 14px; margin-bottom: 6px;">Tu récord se mantiene:</div>
              <div style="font-size: 20px; font-weight: 700;">${systemState.historicalMaxScore}%</div>
            </div>
          `}
        </div>
        <div style="font-size: 16px; margin-bottom: 20px; padding: 12px; background: rgba(255,255,255,0.2); border-radius: 8px;">
          🌟 ¡Dominás completamente este tema!
        </div>
        <button onclick="this.parentElement.parentElement.parentElement.remove()" style="
          background: white;
          color: #667eea;
          border: none;
          padding: 14px 40px;
          border-radius: 10px;
          cursor: pointer;
          font-weight: 700;
          font-size: 18px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        ">
          ¡Genial!
        </button>
      </div>
    </div>
    <div style="
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.7);
      z-index: 10000;
    " onclick="this.parentElement.remove()"></div>
  `;
  
  document.body.appendChild(modal);
}

// ====================================
// UI
// ====================================

function createProgressUI() {
  if (document.getElementById('scoring-panel')) return;

  // v3.3: barra compacta tipo juego (HUD) en una sola línea, en lugar del panel grande
  if (!document.getElementById('hud-css')) {
    const css = document.createElement('style');
    css.id = 'hud-css';
    css.textContent = `
      #scoring-panel.hud { display: flex; align-items: center; gap: 12px; width: 100%; max-width: 900px; margin: 8px auto 6px;
        padding: 6px 8px 6px 12px; box-sizing: border-box; border-radius: 12px; color: #e6ecff;
        background: linear-gradient(135deg, #1a1440, #0d1430); border: 1px solid #805ad5;
        box-shadow: 0 0 12px rgba(128,90,213,.35); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
      .hud-item { flex: 1 1 0; min-width: 0; display: flex; align-items: center; gap: 8px; cursor: help; }
      .hud-lbl { flex: 0 0 auto; font-size: 11px; font-weight: 800; letter-spacing: .1em; color: #b7c8f2; }
      .hud-seg { flex: 1 1 auto; min-width: 0; display: flex; gap: 2px; height: 12px; }
      .hud-seg i { flex: 1 1 0; min-width: 2px; border-radius: 2px; background: #2a3358; transition: background .3s, box-shadow .3s; }
      #hud-map-seg i.on { background: #22c55e; box-shadow: 0 0 6px rgba(34,197,94,.8); }
      #hud-game-seg i.on { background: #f59e0b; box-shadow: 0 0 6px rgba(245,158,11,.8); }
      .hud-num { flex: 0 0 auto; font-size: 12px; font-weight: 800; font-variant-numeric: tabular-nums; color: #fff; }
      .hud-lock { flex: 1 1 auto; font-size: 12px; font-weight: 700; color: #8b95b8; white-space: nowrap; }
      .hud-medal { flex: 0 0 auto; display: flex; align-items: center; gap: 6px; cursor: help; }
      .hud-medal-disco { width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
        font-size: 13px; font-weight: 900; color: #1a1440; background: #9aa3bd; border: 3px solid rgba(255,255,255,.35);
        box-shadow: 0 0 10px rgba(154,163,189,.5); transition: background .4s, box-shadow .4s; }
      .hud-medal-disco.bronce { background: #cd7f32; box-shadow: 0 0 12px rgba(205,127,50,.7); }
      .hud-medal-disco.plata { background: #d7dce6; box-shadow: 0 0 12px rgba(215,220,230,.8); }
      .hud-medal-disco.oro { background: #f6c453; box-shadow: 0 0 16px rgba(246,196,83,.95); }
      .hud-record { display: none; font-size: 11px; font-weight: 700; line-height: 1.15; color: #f6c453; text-align: center; }
      @media (max-width: 600px) {
        #scoring-panel.hud { gap: 8px; padding: 5px 6px 5px 8px; }
        .hud-item { gap: 5px; }
        .hud-lbl { font-size: 9.5px; letter-spacing: .05em; }
        .hud-num, .hud-lock { font-size: 11px; }
        .hud-seg { height: 10px; gap: 1px; }
        .hud-medal-disco { width: 38px; height: 38px; font-size: 11.5px; }
        .hud-seg i { min-width: 1px; }
        .hud-record { display: none !important; }   /* en el celular el récord queda en el globito de la medalla */
      }`;
    document.head.appendChild(css);
  }

  const panel = document.createElement('div');
  panel.id = 'scoring-panel';
  panel.className = 'hud';
  panel.innerHTML = `
    <div class="hud-item" id="hud-map" title="Tocá cada cuadro del mapa. Completá el 100% para desbloquear el juego.">
      <span class="hud-lbl">MAPA</span>
      <div class="hud-seg" id="hud-map-seg"></div>
      <span class="hud-num" id="map-count">0/0</span>
    </div>
    <div class="hud-item" id="hud-game" title="Se desbloquea con el mapa completo. Mínimo 80% de los pares para aprobar.">
      <span class="hud-lbl">JUEGO</span>
      <span class="hud-lock" id="hud-game-lock">🔒 Bloqueado</span>
      <div class="hud-seg" id="hud-game-seg" style="display:none"></div>
      <span class="hud-num" id="game-count" style="display:none">0/0</span>
    </div>
    <div class="hud-medal" id="hud-medal" title="Puntaje de la actividad">
      <div class="hud-medal-disco" id="final-score">0%</div>
      <div class="hud-record" id="historical-score-display">Récord<br><span id="historical-score-value">0%</span></div>
    </div>
  `;

  const subtitle = document.querySelector('.sub');
  if (subtitle) {
    subtitle.insertAdjacentElement('afterend', panel);
  } else {
    document.body.appendChild(panel); // fallback
  }
}

// Dibuja n bloques y enciende los primeros "llenos" (si hay más de 30, agrupa para que entren)
function pintarSegmentos(cont, llenos, total) {
  if (!cont) return;
  const n = Math.max(1, Math.min(total || 1, 30));
  if (cont.children.length !== n) cont.innerHTML = '<i></i>'.repeat(n);
  const on = total > 0 ? Math.round((llenos / total) * n) : 0;
  [...cont.children].forEach((seg, i) => seg.classList.toggle('on', i < on));
}

function updateProgressUI() {
  const finalScore = document.getElementById('final-score');
  if (!finalScore) return;

  const mapTotal = systemState.map.total || document.querySelectorAll('.tree .node[data-title]').length;
  const mapVis = systemState.map.visited || Math.round(systemState.map.percentage * mapTotal);
  pintarSegmentos(document.getElementById('hud-map-seg'), mapVis, mapTotal);
  document.getElementById('map-count').textContent = `${mapVis}/${mapTotal}`;

  const pares = systemState.game.total || (window.MapaSystemConfig?.gameData || []).length;
  const aciertos = systemState.game.correct || Math.round(systemState.game.percentage * pares);
  const desbloqueado = isGameUnlocked() || systemState.game.percentage > 0;
  document.getElementById('hud-game-lock').style.display = desbloqueado ? 'none' : '';
  document.getElementById('hud-game-seg').style.display = desbloqueado ? '' : 'none';
  document.getElementById('game-count').style.display = desbloqueado ? '' : 'none';
  pintarSegmentos(document.getElementById('hud-game-seg'), aciertos, pares);
  document.getElementById('game-count').textContent = `${aciertos}/${pares}`;

  const pct = systemState.finalScore;
  finalScore.textContent = `${pct}%`;
  finalScore.classList.toggle('bronce', pct >= 60 && pct < 80);
  finalScore.classList.toggle('plata', pct >= 80 && pct < 100);
  finalScore.classList.toggle('oro', pct >= 100);

  let estado = '';
  switch (systemState.overallStatus) {
    case SCORING_CONFIG.states.LOCKED: estado = 'Completá el mapa'; break;
    case SCORING_CONFIG.states.UNLOCKED: estado = 'Jugá para aprobar'; break;
    case SCORING_CONFIG.states.APPROVED: estado = 'Aprobado'; break;
    case SCORING_CONFIG.states.EXCELLENT: estado = 'Excelente'; break;
  }
  const medal = document.getElementById('hud-medal');
  if (medal) medal.title = `Puntaje: ${pct}% · ${estado}` + (systemState.historicalMaxScore > 0 ? ` · Récord: ${systemState.historicalMaxScore}%` : '');

  updateGameButtonState();
}

function updateHistoricalScoreDisplay() {
  const historicalDisplay = document.getElementById('historical-score-display');
  const historicalValue = document.getElementById('historical-score-value');
  
  if (historicalDisplay && systemState.historicalMaxScore > 0) {
    historicalDisplay.style.display = 'block';
    historicalValue.textContent = `${systemState.historicalMaxScore}%`;
  }
}

function updateGameButtonState() {
  const startButton = document.getElementById('startGame');
  if (!startButton) return;
  
  if (isGameUnlocked()) {
    startButton.disabled = false;
    startButton.textContent = '🎮 Jugar';
    startButton.style.background = '#4CAF50';
    startButton.style.cursor = 'pointer';
    startButton.style.opacity = '1';
  } else {
    startButton.disabled = true;
    startButton.textContent = `🔒 ${Math.round(systemState.map.percentage * 100)}%`;
    startButton.style.background = '#ccc';
    startButton.style.cursor = 'not-allowed';
    startButton.style.opacity = '0.6';
  }
}

// ====================================
// GESTIÓN DEL JUEGO
// ====================================

function unlockGame() {
  systemState.overallStatus = SCORING_CONFIG.states.UNLOCKED;
  
  const startButton = document.getElementById('startGame');
  if (startButton) {
    startButton.disabled = false;
    startButton.textContent = '🎮 Jugar Ahora';
    startButton.style.background = '#4CAF50';
    startButton.style.cursor = 'pointer';
  }
  
  console.log('🔓 Juego desbloqueado');
}

function isGameUnlocked() {
  return systemState.map.completed;
}

function showGameLockedMessage() {
  const notification = document.createElement('div');
  notification.innerHTML = `
    <div style="
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: white;
      color: #333;
      padding: 30px;
      border-radius: 12px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.2);
      border-left: 5px solid #ff6b6b;
      z-index: 10001;
      text-align: center;
      max-width: 400px;
    ">
      <div style="font-size: 48px; margin-bottom: 16px;">🔒</div>
      <h3 style="margin: 0 0 12px 0; color: #ff6b6b;">Juego Bloqueado</h3>
      <p style="margin: 0 0 16px 0; color: #666;">
        Debes completar <strong>todo el mapa conceptual</strong> antes de jugar.
      </p>
      <div style="padding: 12px; background: #f5f5f5; border-radius: 6px; margin-bottom: 16px;">
        <div style="font-size: 14px; color: #666; margin-bottom: 6px;">Tu progreso actual:</div>
        <div style="font-size: 24px; font-weight: 700; color: #ff6b6b;">
          ${Math.round(systemState.map.percentage * 100)}%
        </div>
      </div>
      <button onclick="this.parentElement.parentElement.remove()" style="
        background: #ff6b6b;
        color: white;
        border: none;
        padding: 10px 24px;
        border-radius: 6px;
        cursor: pointer;
        font-weight: 600;
      ">
        Entendido
      </button>
    </div>
    <div style="
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      z-index: 10000;
    " onclick="this.parentElement.remove()"></div>
  `;
  
  document.body.appendChild(notification);
}

// ====================================
// FUNCIONES PÚBLICAS
// ====================================

window.saveMapaProgress = async (nodesVisited, totalNodes, timeSpent = 0) => {
  console.log(`📞 saveMapaProgress: ${nodesVisited}/${totalNodes}`);
  updateMapProgress(nodesVisited, totalNodes);
  return true;
};

window.saveGameProgress = async (correct, total) => {
  console.log(`📞 saveGameProgress: ${correct}/${total}`);
  updateGameProgress(correct, total);
  return true;
};

// ====================================
// PERSISTENCIA
// ====================================

function saveToSession() {
  const tema = getActiveTema();
  try {
    sessionStorage.setItem(`tema.${tema}.scoring`, JSON.stringify(systemState));
  } catch (e) {}
}

function loadFromSession() {
  const tema = getActiveTema();
  try {
    const saved = sessionStorage.getItem(`tema.${tema}.scoring`);
    if (saved) {
      const data = JSON.parse(saved);
      // No restaurar progreso de mapa/juego, solo el histórico
      systemState.historicalMaxScore = data.historicalMaxScore || systemState.historicalMaxScore;
      console.log('📂 Histórico cargado de sesión');
      updateProgressUI();
      updateHistoricalScoreDisplay();
    }
  } catch (e) {}
}

// ====================================
// INTEGRACIÓN
// ====================================

function integrateWithMapSystem() {
  const checkSystem = () => {
    if (window.mapaSystemInstance) {
      console.log('🔗 Conectando...');
      
      const sys = window.mapaSystemInstance;
      
      const origMark = sys.markNodeAsVisited.bind(sys);
      sys.markNodeAsVisited = (node) => {
        origMark(node);
        const prog = sys.getProgress();
        updateMapProgress(prog.visitedNodes.length, prog.totalNodes);
      };
      
      const origCorrect = sys.handleCorrectMatch.bind(sys);
      sys.handleCorrectMatch = (card) => {
        origCorrect(card);
        const stats = sys.getGameStats();
        updateGameProgress(stats.correctCount, stats.totalPairs);
      };
      
      const origInit = sys.initGame.bind(sys);
      sys.initGame = () => {
        if (isGameUnlocked()) {
          origInit();
        } else {
          showGameLockedMessage();
        }
      };
      
      console.log('✅ Integrado');
    } else {
      setTimeout(checkSystem, 100);
    }
  };
  checkSystem();
}

// ====================================
// DEBUG
// ====================================

window.checkMapaFirebaseIntegration = () => {
  console.log('\n🔍 DIAGNÓSTICO');
  console.log('Estado actual:', systemState);
  console.log(`Score histórico: ${systemState.historicalMaxScore}%`);
  console.log('Usuario:', auth.currentUser?.email);
};

window.forceMapaSave = async () => {
  console.log('🔧 Guardado forzado...');
  return await saveToFirebaseNow('Guardado manual forzado');
};

window.resetScoringSystem = () => {
  systemState = {
    initialized: false,
    startTime: Date.now(),
    map: { visited: 0, total: 0, percentage: 0, completed: false },
    game: { correct: 0, total: 0, percentage: 0, completed: false },
    overallStatus: SCORING_CONFIG.states.LOCKED,
    finalScore: 0,
    historicalMaxScore: 0,
    lastSave: null,
    milestonesReached: { mapComplete: false, game80: false, game100: false }
  };
  sessionStorage.removeItem(`tema.${getActiveTema()}.scoring`);
  updateProgressUI();
};

// ====================================
// INIT
// ====================================

async function initializeScoringSystem() {
  if (systemState.initialized) return;
  
  console.log('\n🚀 Sistema v3.1: Protección de récord');
  console.log(`Tema: ${getActiveTema()}`);
  
  // Cargar score histórico de Firebase
  systemState.historicalMaxScore = await loadHistoricalScore();
  
  createProgressUI();
  loadFromSession();
  integrateWithMapSystem();
  updateProgressUI();            // la barra arranca con los cuadros reales (0/28), no 0/0
  setTimeout(updateProgressUI, 600);
  
  // Mostrar récord si existe
  updateHistoricalScoreDisplay();
  
  auth.onAuthStateChanged((user) => {
    if (user) console.log(`👤 Usuario: ${user.email}`);
  });
  
  systemState.initialized = true;
  console.log('✅ Listo\n');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeScoringSystem);
} else {
  setTimeout(initializeScoringSystem, 500);
}

// Estilos
const style = document.createElement('style');
style.textContent = `
  @keyframes zoomBounce {
    0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0; }
    50% { transform: translate(-50%, -50%) scale(1.05); }
    100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
  }
  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.1); }
  }
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  @keyframes rotate3d {
    0% { transform: rotateY(0deg); }
    100% { transform: rotateY(360deg); }
  }
  @keyframes slideProgress {
    from { width: 0%; }
    to { width: 100%; }
  }
`;
document.head.appendChild(style);

console.log('✅ Sistema v3.1 cargado');