// ========================================
// 🎯 CAZA-CONCEPTOS-SCORE.JS 
// Integración Firebase para caza de conceptos
// v1.1 (2026-11-26): loadCazaFoundConcepts() lee de Firestore los conceptos ya
//   encontrados, para que el motor retome donde el alumno dejó (en cualquier dispositivo)
// v1.2 (2026-12-18): saveCazaPunteria(pct) guarda la mejor puntería de la caza en
//   progreso_temas/{uid}_{tema}_caza.mejorPunteria (90% o más = medalla de oro
//   de puntería, solo dentro de la caza). Espera a que termine el último guardado del avance (el documento ya existe).
// v1.3 (2026-12-18): cazaTranscribir(wavBase64) llama a la Cloud Function transcribirLectura
//   (Gemini) para los navegadores sin reconocimiento de voz; devuelve el texto leído.
// ========================================

import { saveProgress, db, doc, getDoc, onAuthStateChanged } from "/prueba_filo/firebase.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

console.log('🎯 Cargando integración Firebase para caza de conceptos...');

const auth = getAuth();

// ====================================
// FUNCIÓN PRINCIPAL DE GUARDADO
// ====================================

/**
 * Guarda progreso de caza de conceptos en Firebase
 * @param {number} conceptsFound - Conceptos encontrados
 * @param {number} totalConcepts - Total de conceptos
 * @param {number} timeSpent - Tiempo gastado en segundos
 * @param {Array} foundConceptsList - Lista de conceptos encontrados (opcional)
 */
let ultimoGuardado = Promise.resolve();
window.saveCazaProgress = (...args) => {
  const p = guardarCaza(...args);
  ultimoGuardado = p.catch(() => false);
  return p;
};

async function guardarCaza(conceptsFound, totalConcepts, timeSpent = 0, foundConceptsList = []) {
  const user = auth.currentUser;
  if (!user) {
    console.warn('⚠️ [CazaScore] No hay usuario autenticado');
    return false;
  }

  const percentage = Math.round((conceptsFound / totalConcepts) * 100);
  const tema = getActiveTema();
  
  try {
    console.log(`💾 [CazaScore] Guardando: ${percentage}% (${conceptsFound}/${totalConcepts}) - Tema: ${tema}`);
    
    await saveProgress({
      moduleId: tema,
      lessonId: 'caza',
      // lessonId: 'caza_conceptos',
      status: percentage >= 100 ? "completed" : percentage >= 80 ? "approved" : "in_progress",
      score: percentage,
      seconds: timeSpent,
      metadata: {
        conceptsFound: conceptsFound,
        totalConcepts: totalConcepts,
        foundConceptsList: foundConceptsList || [],
        activity: 'caza_conceptos'
      }
    });
    
    console.log(`✅ [CazaScore] Guardado en Firebase: ${percentage}%`);
    return true;
    
  } catch (error) {
    console.error('❌ [CazaScore] Error guardando en Firebase:', error);
    return false;
  }
}

// ====================================
// PUNTERÍA (medalla de oro)
// ====================================

/**
 * Guarda la puntería final de una caza completa si supera la mejor guardada.
 * Solo agrega mejorPunteria al documento de la caza (no toca score ni bestScore).
 * @param {number} punteria - porcentaje de toques acertados (0 a 100)
 */
window.saveCazaPunteria = async (punteria) => {
  const user = auth.currentUser;
  const valor = Math.max(0, Math.min(100, Math.round(Number(punteria) || 0)));
  if (!user) return false;
  try {
    await ultimoGuardado;
    const ref = doc(db, 'progreso_temas', `${user.uid}_${getActiveTema()}_caza`);
    const snap = await getDoc(ref);
    if (!snap.exists()) return false;
    const previa = Number(snap.data()?.mejorPunteria) || 0;
    if (valor <= previa) return true;
    // setDoc por import dinámico: las pruebas con el módulo de Firebase simulado (sin setDoc) siguen cargando
    const fb = await import('/prueba_filo/firebase.js');
    if (typeof fb.setDoc !== 'function') return false;
    await fb.setDoc(ref, { uid: user.uid, mejorPunteria: valor }, { merge: true });
    console.log(`🏅 [CazaScore] Mejor puntería guardada: ${valor}%`);
    return true;
  } catch (error) {
    console.warn('⚠️ [CazaScore] No se pudo guardar la puntería:', error);
    return false;
  }
};

// ====================================
// LECTURA EN VOZ ALTA GRABADA (v1.3)
// ====================================

/**
 * Transcribe con la Cloud Function transcribirLectura (Gemini) una lectura grabada en WAV.
 * @param {string} audio - WAV en base64
 * @returns {Promise<string>} el texto que se escuchó ('' si no habló nadie)
 */
window.cazaTranscribir = async (audio) => {
  const fb = await import('/prueba_filo/firebase.js');
  const { getFunctions, httpsCallable } = await import('https://www.gstatic.com/firebasejs/10.12.5/firebase-functions.js');
  const fn = httpsCallable(getFunctions(fb.app, 'southamerica-east1'), 'transcribirLectura', { timeout: 50000 });
  const r = await fn({ audio });
  return String(r.data?.texto || '');
};

// ====================================
// RETOMAR: CONCEPTOS YA ENCONTRADOS
// ====================================

/**
 * Devuelve los conceptos ya encontrados por el alumno en este tema, guardados en
 * progreso_temas/{uid}_{tema}_caza (y el alias viejo _caza_conceptos), con el
 * formato del motor: "<índice del párrafo>:<término normalizado>".
 * Espera el login hasta 5 s; si no hay usuario o falla la lectura, devuelve [].
 */
window.loadCazaFoundConcepts = async () => {
  try {
    const user = auth.currentUser || await new Promise((resolve) => {
      const t = setTimeout(() => resolve(null), 5000);
      onAuthStateChanged(auth, (u) => { if (u) { clearTimeout(t); resolve(u); } });
    });
    if (!user) return [];
    const tema = getActiveTema();
    const lista = [];
    for (const actividad of ['caza', 'caza_conceptos']) {
      const snap = await getDoc(doc(db, 'progreso_temas', `${user.uid}_${tema}_${actividad}`));
      if (snap.exists()) {
        const d = snap.data() || {};
        lista.push(...(d.foundConcepts || []), ...(d.metadata?.foundConceptsList || []));
      }
    }
    const unicos = [...new Set(lista.filter((k) => typeof k === 'string'))];
    console.log(`📥 [CazaScore] Conceptos ya encontrados en Firebase: ${unicos.length}`);
    return unicos;
  } catch (error) {
    console.warn('⚠️ [CazaScore] No se pudo leer el avance guardado:', error);
    return [];
  }
};

// ====================================
// FUNCIONES DE UTILIDAD
// ====================================

/**
 * Obtiene el tema activo de múltiples fuentes
 */
function getActiveTema() {
  // Prioridad: URL params > SessionStorage > Default
  const sources = [
    () => new URLSearchParams(location.search).get('tema'),
    () => new URLSearchParams(location.search).get('theme'),
    () => sessionStorage.getItem('tema_actual'),
    () => sessionStorage.getItem('tema.active'),
    () => localStorage.getItem('tema_actual'),
    () => 'aristoteles' // fallback
  ];
  
  for (const source of sources) {
    try {
      const value = source();
      if (value) return value;
    } catch (e) {
      // Ignorar errores y continuar
    }
  }
  
  return 'aristoteles';
}

// ====================================
// INTEGRACIÓN CON MOTORES EXISTENTES
// ====================================

/**
 * Sobrescribir hubSaveConcept original para incluir Firebase
 */
window.hubSaveConceptWithFirebase = async (data) => {
  const tema = getActiveTema();
  const key = `tema.${tema}.caza`;
  
  // Validar datos
  const total = typeof data.total === 'number' && !isNaN(data.total) ? data.total : 0;
  const found = typeof data.found === 'number' && !isNaN(data.found) ? data.found : 0;
  const completed = typeof data.completed === 'boolean' ? data.completed : false;
  const foundConcepts = Array.isArray(data.foundConcepts) ? data.foundConcepts : [];

  const state = {
    total: total,
    found: found,
    completed: completed,
    foundConcepts: foundConcepts,
    timestamp: new Date().toISOString()
  };

  console.log(`💾 [CazaScore] Guardando progreso local para ${tema}:`, state);
  
  // Guardar en sessionStorage (compatibilidad)
  sessionStorage.setItem(key, JSON.stringify(state));

  // Guardar en Firebase
  if (found > 0) { // Solo guardar si hay progreso real
    const timeSpent = Math.round((Date.now() - (window.cazaStartTime || Date.now())) / 1000);
    
    const success = await window.saveCazaProgress(
      found,
      total,
      timeSpent,
      foundConcepts
    );
    
    if (success && window.forceSync) {
      setTimeout(() => {
        console.log('🔄 [CazaScore] Forzando sincronización...');
        window.forceSync();
      }, 1000);
    }
    
    return success;
  }
  
  return true;
};

// ====================================
// FUNCIONES DE DIAGNÓSTICO
// ====================================

/**
 * Función de diagnóstico para caza de conceptos
 */
window.checkCazaFirebaseIntegration = () => {
  console.log('🔍 === DIAGNÓSTICO FIREBASE CAZA DE CONCEPTOS ===');
  
  const tema = getActiveTema();
  const user = auth.currentUser;
  
  const checks = {
    'Usuario autenticado': !!user,
    'Tema activo': tema,
    'Función saveCazaProgress': typeof window.saveCazaProgress === 'function',
    'Función hubSaveConceptWithFirebase': typeof window.hubSaveConceptWithFirebase === 'function',
    'Config CONCEPT_HUNT_CONFIG': !!window.CONCEPT_HUNT_CONFIG,
    'Motor caza activo': !!(window.overallFoundCount !== undefined || window.globalFound)
  };
  
  Object.entries(checks).forEach(([key, value]) => {
    const icon = typeof value === 'boolean' ? (value ? '✅' : '❌') : '📊';
    console.log(`  ${key}: ${icon} ${value}`);
  });
  
  // Info del progreso actual
  const savedProgress = sessionStorage.getItem(`tema.${tema}.caza`);
  if (savedProgress) {
    try {
      const progress = JSON.parse(savedProgress);
      console.log(`  📊 Progreso guardado: ${progress.found || 0}/${progress.total || 0} (${Math.round(((progress.found || 0) / (progress.total || 1)) * 100)}%)`);
      console.log(`  📅 Última actualización: ${progress.timestamp || 'N/A'}`);
    } catch (e) {
      console.log(`  ⚠️ Error leyendo progreso: ${e.message}`);
    }
  } else {
    console.log(`  📊 No hay progreso guardado para tema: ${tema}`);
  }
  
  // Verificar configuración del juego
  if (window.CONCEPT_HUNT_CONFIG) {
    const totalConcepts = window.CONCEPT_HUNT_CONFIG.levels?.reduce((acc, lv) => acc + ((lv.concepts || []).length), 0) || 0;
    console.log(`  🎯 Conceptos totales configurados: ${totalConcepts}`);
  }
};

/**
 * Fuerza guardado manual del progreso
 */
window.forceCazaSave = async () => {
  console.log('🔧 [CazaScore] Forzando guardado manual...');
  
  const tema = getActiveTema();
  const savedProgress = sessionStorage.getItem(`tema.${tema}.caza`);
  
  if (!savedProgress) {
    console.log('ℹ️ [CazaScore] No hay progreso que guardar');
    return false;
  }
  
  try {
    const progress = JSON.parse(savedProgress);
    if ((progress.found || 0) === 0) {
      console.log('ℹ️ [CazaScore] No hay conceptos encontrados que guardar');
      return false;
    }
    
    const timeSpent = Math.round((Date.now() - Date.parse(progress.timestamp || new Date())) / 1000);
    
    const success = await window.saveCazaProgress(
      progress.found || 0,
      progress.total || 0,
      Math.max(timeSpent, 0),
      progress.foundConcepts || []
    );
    
    if (success && window.forceSync) {
      setTimeout(() => {
        console.log('🔄 [CazaScore] Forzando sincronización...');
        window.forceSync();
      }, 1000);
    }
    
    return success;
    
  } catch (e) {
    console.error('❌ [CazaScore] Error en guardado manual:', e);
    return false;
  }
};

// ====================================
// CONFIGURACIÓN DE EVENTOS
// ====================================

// Escuchar cambios de autenticación
auth.onAuthStateChanged((user) => {
  if (user) {
    console.log('👤 [CazaScore] Usuario autenticado:', user.email);
  } else {
    console.log('🚪 [CazaScore] Usuario desconectado');
  }
});

// Escuchar eventos de progreso desde los motores
window.addEventListener('caza-progress-updated', (event) => {
  const { data, tema: eventTema } = event.detail || {};
  
  if (data && data.found && data.total) {
    setTimeout(() => {
      window.hubSaveConceptWithFirebase(data);
    }, 500);
  }
});

// ====================================
// AUTO-INICIALIZACIÓN
// ====================================

// Esperar a que el DOM esté listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeCazaScore);
} else {
  initializeCazaScore();
}

function initializeCazaScore() {
  // Marcar tiempo de inicio para cálculos de tiempo
  if (!window.cazaStartTime) {
    window.cazaStartTime = Date.now();
  }
  
  console.log('🚀 [CazaScore] Sistema de puntuación Firebase inicializado');
  console.log('🎯 [CazaScore] Tema detectado:', getActiveTema());
  console.log('🛠️ [CazaScore] Funciones disponibles:');
  console.log('   - checkCazaFirebaseIntegration()');
  console.log('   - forceCazaSave()');
  console.log('   - saveCazaProgress(found, total, timeSpent, concepts)');
  
  // Verificar si hay motores cargados
  setTimeout(() => {
    if (window.CONCEPT_HUNT_CONFIG) {
      console.log('✅ [CazaScore] Configuración de caza detectada');
      
      const totalConcepts = window.CONCEPT_HUNT_CONFIG.levels?.reduce((acc, lv) => acc + ((lv.concepts || []).length), 0) || 0;
      console.log(`📊 [CazaScore] Total de conceptos: ${totalConcepts}`);
    } else {
      console.warn('⚠️ [CazaScore] No se detectó configuración de caza de conceptos');
    }
  }, 2000);
}

// ====================================
// MANEJO DE ERRORES
// ====================================

window.addEventListener('unhandledrejection', (event) => {
  if (event.reason && event.reason.message && event.reason.message.includes('Firebase')) {
    console.warn('⚠️ [CazaScore] Error Firebase interceptado:', event.reason);
    event.preventDefault(); // Evitar que rompa el juego
  }
});

// ====================================
// EXPORTACIÓN DE FUNCIONES PARA DEBUG
// ====================================

// Función para diagnosticar problemas de integración
window.debugCazaIntegration = () => {
  console.log('\n🔧 === DIAGNÓSTICO COMPLETO CAZA DE CONCEPTOS ===\n');
  
  // 1. Verificar Firebase
  console.log('1️⃣ VERIFICANDO FIREBASE:');
  window.checkCazaFirebaseIntegration();
  
  // 2. Verificar motores
  console.log('\n2️⃣ VERIFICANDO MOTORES:');
  const hasOriginalEngine = typeof window.hubSaveConcept === 'function';
  const hasEnhancedEngine = document.querySelector('#caza_conceptos_engine_enhanced');
  const hasConfig = !!window.CONCEPT_HUNT_CONFIG;
  
  console.log(`  Motor original: ${hasOriginalEngine ? '✅' : '❌'}`);
  console.log(`  Motor mejorado: ${hasEnhancedEngine ? '✅' : '❌'}`);
  console.log(`  Configuración: ${hasConfig ? '✅' : '❌'}`);
  
  // 3. Verificar progreso actual
  console.log('\n3️⃣ VERIFICANDO PROGRESO:');
  const tema = getActiveTema();
  const savedProgress = sessionStorage.getItem(`tema.${tema}.caza`);
  
  if (savedProgress) {
    try {
      const progress = JSON.parse(savedProgress);
      console.log(`  ✅ Progreso encontrado: ${JSON.stringify(progress, null, 2)}`);
    } catch (e) {
      console.log(`  ❌ Error parseando progreso: ${e.message}`);
    }
  } else {
    console.log(`  ℹ️ No hay progreso guardado`);
  }
  
  // 4. Test de guardado
  console.log('\n4️⃣ TEST DE GUARDADO:');
  console.log('  Ejecuta: forceCazaSave() para probar guardado manual');
  
  console.log('\n✅ Diagnóstico completo');
};

console.log('🎮 [CazaScore] Módulo de integración Firebase cargado');
console.log('🔧 [CazaScore] Ejecuta debugCazaIntegration() para diagnóstico completo');