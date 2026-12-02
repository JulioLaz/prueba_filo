/* ========================================
 * 🗺️ MAPA-SYSTEM-COMPLETE.JS
 * Versión completa con árbol funcionando + juego de matching
 * v2.0 (2026-12-02): tutorial tipo juego la primera vez que se abre un mapa (cómo recorrerlo y cómo
 *   ganar el juego de pares; una sola vez por dispositivo, localStorage 'tutorialMapa.visto') y botón
 *   violeta «Cómo se juega» al lado de Expandir/Colapsar Todo para volver a verlo.
 * v2.2 (2026-12-02): el botón «Cómo se juega» carga sus estilos aunque el tutorial ya se haya visto (antes
 *   quedaba blanco y sin espacio); el tutorial menciona el 80% para aprobar y la barra de progreso compacta.
 * v2.1 (2026-12-02): un solo botón Expandir/Colapsar Todo que cambia según el estado del árbol (el de
 *   #collapseAll queda oculto) y espacio entre ese botón y «Cómo se juega».
 * ======================================== */

(function() {
    'use strict';

    console.log('🚀 Cargando sistema de mapas completo...');

    // Configuración por defecto
    const DEFAULT_CONFIG = {
        tema: 'filosofia',
        soundsPath: '../../sound/',
        redirectTo: '../../tema.html',
        gameEnabled: true,
        autoTrackProgress: true,
        debugMode: true,
        celebrationEmojis: ['🌟', '⭐', '💫', '✨', '🎯', '🚀', '🏆'],
        gameEmojis: ['🎉', '🌟', '⭐', '💫', '✨', '🎯', '🚀', '🏆'],
        sounds: {
            nodeVisit: 'collect_points.mp3',
            expand: 'show_question.mp3',
            collapse: 'timer_warning.mp3',
            correct: 'correct_answer.mp3',
            wrong: 'negative_beep.mp3',
            gameComplete: 'fin_caza.mp3'
        },
        gameData: []
    };

    class MapaSystemComplete {
        constructor() {
            this.config = { 
                ...DEFAULT_CONFIG, 
                ...(window.MapaSystemConfig || {}) 
            };
            
            this.SOUND_BASE = new URL(this.config.soundsPath, document.baseURI).href;
            
            // Estado del mapa
            this.visitedNodes = new Set();
            this.totalNodes = 0;
            this.startTime = Date.now();
            
            // Estado del juego
            this.selectedTerm = null;
            this.correctCount = 0;
            this.errorCount = 0;
            this.matchedPairs = new Set();
            this.gameInitialized = false;
            
            // Flags de control
            this.initialized = false;
            this.eventListenersAttached = false;
            
            this.debugLog(`Iniciando sistema completo para tema: ${this.config.tema}`);
            this.init();
        }

        debugLog(message, ...args) {
            if (this.config.debugMode) {
                console.log(`[MapaComplete] ${message}`, ...args);
            }
        }

        init() {
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => {
                    this.initializeSystem();
                });
            } else {
                this.initializeSystem();
            }
        }

        initializeSystem() {
            if (this.initialized) {
                this.debugLog('Sistema ya inicializado');
                return;
            }

            this.debugLog('Inicializando sistema completo...');
            
            setTimeout(() => {
                this.setupTree();
                this.setupNavigation();
                this.setupGame();
                this.loadProgress();
                this.initialized = true;
                if (this.tutorialPendiente()) this.mostrarTutorial();
                
                console.log(`✅ [MapaComplete] Sistema completo inicializado para ${this.config.tema}`);
                this.debugLog(`Nodos: ${this.totalNodes}, Juego: ${this.config.gameEnabled}, Datos: ${this.config.gameData.length}`);
            }, 100);
        }

        // === SISTEMA DE ÁRBOL (funcional) ===
        setupTree() {
            const tree = document.querySelector('.tree');
            if (!tree) {
                console.error('[MapaComplete] ❌ No se encontró árbol conceptual');
                return;
            }

            this.debugLog('Configurando árbol conceptual...');
            
            this.totalNodes = tree.querySelectorAll('.node[data-title]').length;
            this.debugLog(`Total de nodos detectados: ${this.totalNodes}`);

            this.collapseAllNodesImproved();
            this.attachTreeEventListeners(tree);
        }

        collapseAllNodesImproved() {
            const allLis = document.querySelectorAll('.tree li');
            let collapsed = 0;

            allLis.forEach(li => {
                const childUl = li.querySelector(':scope > ul');
                const toggle = li.querySelector(':scope > .node .toggle');
                
                if (childUl) {
                    li.classList.add('collapsed');
                    collapsed++;
                    
                    if (toggle) {
                        toggle.style.visibility = 'visible';
                        toggle.setAttribute('aria-expanded', 'false');
                    }
                } else {
                    if (toggle) {
                        toggle.style.visibility = 'hidden';
                    }
                }
            });

            this.debugLog(`Nodos colapsados: ${collapsed}`);
        }

        attachTreeEventListeners(tree) {
            if (this.eventListenersAttached) return;

            tree.addEventListener('click', (e) => {
                this.handleTreeClickImproved(e);
            }, { passive: false });

            this.eventListenersAttached = true;
            this.debugLog('Event listeners del árbol adjuntos');
        }

        handleTreeClickImproved(e) {
            const node = e.target.closest('.node');
            if (!node) return;

            this.markNodeAsVisited(node);
            
            const toggle = e.target.closest('.toggle');
            if (!toggle) return;

            e.preventDefault();
            e.stopPropagation();

            const parentLi = node.closest('li');
            if (!parentLi) return;

            const childUl = parentLi.querySelector(':scope > ul');
            if (!childUl) return;

            const wasCollapsed = parentLi.classList.contains('collapsed');
            parentLi.classList.toggle('collapsed');
            const isNowCollapsed = parentLi.classList.contains('collapsed');

            toggle.setAttribute('aria-expanded', !isNowCollapsed);
            this.actualizarBotonExpandir();

            if (isNowCollapsed) {
                this.playSound('collapse');
            } else {
                this.playSound('expand');
            }

            this.debugLog(`Estado: ${wasCollapsed ? 'colapsado' : 'expandido'} → ${isNowCollapsed ? 'colapsado' : 'expandido'}`);
        }

        markNodeAsVisited(node) {
            const title = node.dataset.title || node.querySelector('.title')?.textContent?.trim();
            if (!title || this.visitedNodes.has(title)) return;

            this.visitedNodes.add(title);
            node.classList.add('visited');
            
            this.playSound('nodeVisit');
            
            console.log(`✅ [MapaComplete] Nodo visitado: "${title}" (${this.visitedNodes.size}/${this.totalNodes})`);
            
            if (this.config.autoTrackProgress) {
                this.saveMapProgress();
            }

            const emoji = this.config.celebrationEmojis[Math.floor(Math.random() * this.config.celebrationEmojis.length)];
            this.showCelebrationEmoji(node, emoji);
        }

        showCelebrationEmoji(element, emoji) {
            const explosion = document.createElement('div');
            explosion.className = 'emoji-explosion';
            explosion.textContent = emoji;
            
            explosion.style.cssText = `
                position: absolute;
                left: 50%;
                top: -10px;
                transform: translateX(-50%);
                z-index: 1000;
                pointer-events: none;
                font-size: 2rem;
            `;

            if (getComputedStyle(element).position === 'static') {
                element.style.position = 'relative';
            }

            element.appendChild(explosion);
            setTimeout(() => explosion.remove(), 800);
        }

        // === SISTEMA DE GUARDADO ===
        saveMapProgress() {
            const key = `tema.${this.config.tema}.mapa`;
            
            const state = {
                nodesVisited: Array.from(this.visitedNodes),
                total: this.totalNodes,
                progress: this.visitedNodes.size / this.totalNodes,
                completed: this.visitedNodes.size >= this.totalNodes,
                timestamp: new Date().toISOString()
            };

            sessionStorage.setItem(key, JSON.stringify(state));
            this.saveToFirebaseIfAvailable(state);
            this.notifyParent(state);
        }

        saveToFirebaseIfAvailable(state) {
            const contexts = [window, window.parent, window.top];
            
            for (const ctx of contexts) {
                try {
                    if (ctx.saveMapaProgress && typeof ctx.saveMapaProgress === 'function') {
                        const timeSpent = Math.round((Date.now() - this.startTime) / 1000);
                        
                        ctx.saveMapaProgress(
                            state.nodesVisited.length,
                            state.total,
                            timeSpent
                        ).then(() => {
                            this.debugLog('✅ Guardado en Firebase exitoso');
                        }).catch(error => {
                            this.debugLog('❌ Error guardando en Firebase:', error);
                        });
                        
                        return;
                    }
                } catch (e) {
                    // Ignorar errores cross-origin
                }
            }
        }

        notifyParent(state) {
            try {
                window.parent.postMessage({ 
                    type: 'mapa-progress', 
                    data: state,
                    tema: this.config.tema 
                }, '*');

                window.dispatchEvent(new CustomEvent('mapa-progress-updated', {
                    detail: { state, tema: this.config.tema }
                }));
            } catch (error) {
                this.debugLog('Error en comunicación:', error);
            }
        }

        loadProgress() {
            if (!this.config.autoTrackProgress) return;
            
            const key = `tema.${this.config.tema}.mapa`;
            const saved = sessionStorage.getItem(key);
            if (!saved) return;

            try {
                const state = JSON.parse(saved);
                let restored = 0;

                state.nodesVisited?.forEach(title => {
                    const node = document.querySelector(`[data-title="${title}"]`);
                    if (node) {
                        this.visitedNodes.add(title);
                        node.classList.add('visited');
                        restored++;
                    }
                });

                this.debugLog(`Progreso cargado: ${restored}/${this.totalNodes} nodos`);
            } catch (e) {
                console.warn('[MapaComplete] Error cargando progreso:', e);
            }
        }

        // === NAVEGACIÓN ===
        setupNavigation() {
            const backButton = document.getElementById('backToTema');
            if (backButton) {
                backButton.addEventListener('click', () => {
                    const params = new URLSearchParams(location.search);
                    const tema = params.get('tema') || params.get('theme') || this.config.tema;
                    const temaUrl = new URL(this.config.redirectTo, location);
                    temaUrl.searchParams.set('tema', tema);
                    location.href = temaUrl.toString();
                });
            }

            // Un solo botón (v2.1): «Expandir Todo» si queda alguna rama cerrada, si no «Colapsar Todo»
            const expandButton = document.getElementById('expandAll');
            const collapseButton = document.getElementById('collapseAll');
            if (collapseButton) collapseButton.style.display = 'none';
            if (expandButton) {
                expandButton.style.display = 'inline-block';
                expandButton.addEventListener('click', () => {
                    if (this.hayRamasCerradas()) this.expandAll();
                    else this.collapseAll();
                });
                this.actualizarBotonExpandir();
            }

            // Botón «Cómo se juega» (v2.0): vuelve a mostrar el tutorial
            if (!document.getElementById('tutoMapaBtn')) {
                this.estilosTutorial();   // estilos del botón aunque el tutorial ya se haya visto
                const tutoBtn = document.createElement('button');
                tutoBtn.type = 'button';
                tutoBtn.className = 'btn tuto-mapa-btn';
                tutoBtn.id = 'tutoMapaBtn';
                tutoBtn.textContent = 'Cómo se juega';
                tutoBtn.title = 'Volver a ver cómo se completa el mapa y el juego';
                tutoBtn.addEventListener('click', () => this.mostrarTutorial());
                const ancla = expandButton || collapseButton;
                if (ancla) ancla.insertAdjacentElement('afterend', tutoBtn);
                else document.querySelector('.appbar .bar')?.appendChild(tutoBtn);
            }
        }

        // === TUTORIAL (v2.0): ventana tipo juego que explica cómo se completa la actividad ===
        tutorialPendiente() {
            try { return localStorage.getItem('tutorialMapa.visto') !== '1'; } catch { return false; }
        }

        estilosTutorial() {
            if (document.getElementById('tutoMapaCss')) return;
            const css = document.createElement('style');
            css.id = 'tutoMapaCss';
            css.textContent = `
                .tuto-mapa-btn { margin-left: 12px; background: #805ad5 !important; color: #fff !important; border-color: #805ad5 !important;
                  box-shadow: 0 0 10px rgba(128,90,213,.45); }
                .tuto-mapa-btn:hover { background: #6b46c1 !important; }
                .tuto-backdrop { position: fixed; inset: 0; z-index: 3000; display: flex; align-items: center; justify-content: center;
                  padding: 16px; background: rgba(5, 8, 20, .72); backdrop-filter: blur(3px); }
                .tuto-card { position: relative; width: min(580px, 100%); max-height: calc(100vh - 32px); overflow-y: auto; text-align: left;
                  padding: 22px 22px 18px; border-radius: 18px; color: #e6ecff; background: linear-gradient(160deg, #1a1440, #0d1430 60%, #0b1220);
                  border: 2px solid #805ad5; box-shadow: 0 0 0 1px rgba(128,90,213,.35), 0 0 28px rgba(128,90,213,.55), inset 0 0 24px rgba(107,124,255,.12);
                  animation: tutoEntra .35s cubic-bezier(.2,1.4,.4,1); font-size: 14.5px; line-height: 1.45; }
                @keyframes tutoEntra { from { transform: scale(.85) translateY(10px); opacity: 0; } to { transform: none; opacity: 1; } }
                .tuto-tag { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 800; letter-spacing: .12em;
                  color: #1a1440; background: linear-gradient(90deg, #66d2f3, #b794f4); }
                .tuto-card h2 { margin: 10px 0 4px; font-size: 21px; line-height: 1.25; color: #fff; text-shadow: 0 0 12px rgba(183,148,244,.6); }
                .tuto-sub { margin: 0 0 14px; color: #b7c8f2; }
                .tuto-fases { display: grid; gap: 10px; margin-bottom: 14px; }
                .tuto-fase { padding: 10px 12px; border-radius: 12px; background: rgba(107,124,255,.08); border: 1px solid #2a3770; }
                .tuto-fase-tit { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; font-weight: 800; color: #fff; }
                .tuto-num { flex: 0 0 30px; height: 30px; border-radius: 9px; display: flex; align-items: center; justify-content: center;
                  font-weight: 900; color: #fff; background: linear-gradient(135deg, #805ad5, #6b7cff); box-shadow: 0 0 10px rgba(128,90,213,.7); }
                .tuto-pts { margin-left: auto; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 800; color: #1a1440; background: #f6c453; }
                .tuto-fase ul { margin: 0; padding-left: 18px; color: #d7e0ff; }
                .tuto-fase li { margin: 3px 0; }
                .tuto-fase b, .tuto-meta b { color: #fff; }
                .tuto-chip { display: inline-block; padding: 1px 8px; border-radius: 8px; font-size: 12.5px; font-weight: 700; color: #1f2937; background: #fff; }
                .tuto-chip.violeta { color: #fff; background: #805ad5; }
                .tuto-meta { margin: 0 0 16px; padding: 10px 12px; border-radius: 12px; border: 1px dashed #f6c453; background: rgba(246,196,83,.08); color: #f3e6c0; }
                .tuto-jugar { display: block; width: 100%; padding: 12px; border: none; border-radius: 12px; cursor: pointer;
                  font-size: 17px; font-weight: 800; letter-spacing: .03em; color: #fff; background: #805ad5;
                  box-shadow: 0 4px 0 #5b3a9e, 0 0 18px rgba(128,90,213,.6); transition: transform .1s, box-shadow .1s; }
                .tuto-jugar:hover { background: #6b46c1; }
                .tuto-jugar:active { transform: translateY(3px); box-shadow: 0 1px 0 #5b3a9e; }
                @media (max-width: 600px) {
                  .tuto-card { padding: 18px 14px 14px; font-size: 14px; }
                  .tuto-card h2 { font-size: 18px; }
                }`;
            document.head.appendChild(css);
        }

        mostrarTutorial() {
            if (document.getElementById('tutoMapa')) return;
            this.estilosTutorial();
            const nodos = this.totalNodes || document.querySelectorAll('.tree .node[data-title]').length;
            const pares = (this.config.gameData || []).length;
            const fondo = document.createElement('div');
            fondo.id = 'tutoMapa';
            fondo.className = 'tuto-backdrop';
            fondo.innerHTML = `
                <div class="tuto-card" role="dialog" aria-modal="true" aria-labelledby="tutoMapaTitulo">
                  <span class="tuto-tag">TUTORIAL · NIVEL MAPA</span>
                  <h2 id="tutoMapaTitulo">Misión: recorré el mapa y ganá el juego de pares</h2>
                  <p class="tuto-sub">La actividad tiene dos fases. Así se juega:</p>
                  <div class="tuto-fases">
                    <div class="tuto-fase">
                      <div class="tuto-fase-tit"><span class="tuto-num">1</span>Recorré el mapa<span class="tuto-pts">30%</span></div>
                      <ul>
                        <li><b>Tocá cada cuadro</b> para leerlo: queda marcado como visitado.</li>
                        <li>La flechita <b>▶</b> abre las ramas de un cuadro. Con <span class="tuto-chip">Expandir Todo</span> se abren todas de una vez, y el mismo botón (<span class="tuto-chip">Colapsar Todo</span>) las vuelve a cerrar.</li>
                        <li>Cuando visitás los <b>${nodos} cuadros</b> del mapa, se desbloquea el juego. Tu avance se ve arriba, en la barra <b>MAPA · JUEGO</b> y la medalla.</li>
                      </ul>
                    </div>
                    <div class="tuto-fase">
                      <div class="tuto-fase-tit"><span class="tuto-num">2</span>Juego de pares<span class="tuto-pts">70%</span></div>
                      <ul>
                        <li>Leé las <b>Palabras Clave</b> y tocá <span class="tuto-chip">Jugar</span>.</li>
                        <li>Elegí un <b>término</b> y después su <b>definición</b>. Son ${pares} pares.</li>
                        <li>Para aprobar necesitás unir al menos el <b>80%</b> de los pares. Equivocarse no resta puntos.</li>
                      </ul>
                    </div>
                  </div>
                  <p class="tuto-meta"><b>Meta:</b> mapa completo y todos los pares unidos = <b>100%</b>. Se guarda tu mejor puntaje.
                    Para volver a ver esto, tocá <span class="tuto-chip violeta">Cómo se juega</span>.</p>
                  <button type="button" class="tuto-jugar" id="tutoMapaJugar">¡A jugar!</button>
                </div>`;
            const cerrar = () => {
                try { localStorage.setItem('tutorialMapa.visto', '1'); } catch {}
                document.removeEventListener('keydown', alEscape, true);
                fondo.remove();
            };
            const alEscape = (e) => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); cerrar(); } };
            document.addEventListener('keydown', alEscape, true);
            fondo.querySelector('#tutoMapaJugar').addEventListener('click', cerrar);
            document.body.appendChild(fondo);
            fondo.querySelector('#tutoMapaJugar').focus({ preventScroll: true });
        }

        // === JUEGO DE MATCHING COMPLETO ===
        setupGame() {
            if (!this.config.gameEnabled || !this.config.gameData.length) {
                this.debugLog('Juego deshabilitado o sin datos');
                return;
            }

            this.debugLog(`Configurando juego con ${this.config.gameData.length} pares`);

            const startButton = document.getElementById('startGame');
            const closeButton = document.getElementById('closeGame');
            const overlay = document.getElementById('gameOverlay');

            if (startButton) {
                startButton.addEventListener('click', () => this.initGame());
            }

            if (closeButton) {
                closeButton.addEventListener('click', () => this.closeGame());
            }

            if (overlay) {
                overlay.addEventListener('click', (e) => {
                    if (e.target === e.currentTarget) {
                        this.closeGame();
                    }
                });
            }

            this.debugLog('Botones del juego configurados');
        }

        initGame() {
            this.debugLog('Inicializando juego completo...');

            const termsGrid = document.getElementById('termsGrid');
            const definitionsGrid = document.getElementById('definitionsGrid');
            const gameOverlay = document.getElementById('gameOverlay');
            
            if (!termsGrid || !definitionsGrid || !gameOverlay) {
                console.warn('[MapaComplete] Elementos del juego no encontrados');
                return;
            }
            
            // Reset estado
            this.selectedTerm = null;
            this.correctCount = 0;
            this.errorCount = 0;
            this.matchedPairs.clear();
            
            // Shuffle datos
            const shuffledTerms = this.shuffle([...this.config.gameData]);
            const shuffledDefs = this.shuffle([...this.config.gameData]);
            
            // Render grids
            termsGrid.innerHTML = shuffledTerms.map((item, idx) => 
                `<div class="card" data-term="${item.term}" data-type="term" data-idx="${idx}">${item.term}</div>`
            ).join('');
            
            definitionsGrid.innerHTML = shuffledDefs.map((item, idx) => 
                `<div class="card" data-term="${item.term}" data-type="definition" data-idx="${idx}">${item.definition}</div>`
            ).join('');

            this.updateGameStats();
            gameOverlay.style.display = 'flex';
            
            // Event listener para cartas (remover previos)
            if (this.gameInitialized) {
                gameOverlay.removeEventListener('click', this.gameClickHandler);
            }
            
            this.gameClickHandler = (e) => this.handleCardClick(e);
            gameOverlay.addEventListener('click', this.gameClickHandler);
            this.gameInitialized = true;
            
            console.log(`🎮 [MapaComplete] Juego iniciado con ${this.config.gameData.length} pares`);
        }

        handleCardClick(e) {
            const card = e.target.closest('.card');
            if (!card || card.classList.contains('matched')) return;

            this.debugLog('Click en carta:', card.dataset.term, card.dataset.type);

            if (card.dataset.type === 'term') {
                // Seleccionar término
                document.querySelectorAll('.card[data-type="term"].selected').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                this.selectedTerm = card.dataset.term;
                this.debugLog('Término seleccionado:', this.selectedTerm);
                
            } else if (card.dataset.type === 'definition' && this.selectedTerm) {
                // Verificar definición
                if (card.dataset.term === this.selectedTerm) {
                    this.handleCorrectMatch(card);
                } else {
                    this.handleIncorrectMatch(card);
                }
                this.updateGameStats();
            }
        }

        handleCorrectMatch(card) {
            this.correctCount++;
            this.matchedPairs.add(this.selectedTerm);
            this.playSound('correct');
            
            const termCard = document.querySelector(`[data-term="${this.selectedTerm}"][data-type="term"]`);
            if (termCard) {
                termCard.classList.add('matched');
                termCard.classList.remove('selected');
            }
            card.classList.add('matched');
            
            const emoji = this.config.gameEmojis[Math.floor(Math.random() * this.config.gameEmojis.length)];
            this.showCelebrationEmoji(card, emoji);
            if (termCard) {
                this.showCelebrationEmoji(termCard, emoji);
            }
            
            this.selectedTerm = null;
            
            this.debugLog(`Respuesta correcta! Progreso: ${this.matchedPairs.size}/${this.config.gameData.length}`);
            
            if (this.matchedPairs.size === this.config.gameData.length) {
                setTimeout(() => {
                    this.playSound('gameComplete');
                    this.showGameComplete();
                }, 800);
            }
        }

        handleIncorrectMatch(card) {
            this.errorCount++;
            this.playSound('wrong');
            
            card.classList.add('wrong');
            setTimeout(() => card.classList.remove('wrong'), 300);
            
            const selectedTermCard = document.querySelector(`[data-term="${this.selectedTerm}"][data-type="term"]`);
            if (selectedTermCard) {
                selectedTermCard.classList.remove('selected');
            }
            
            this.selectedTerm = null;
            this.debugLog('Respuesta incorrecta');
        }

        updateGameStats() {
            const correctEl = document.getElementById('correctCount');
            const errorEl = document.getElementById('errorCount');
            const currentEl = document.getElementById('currentProgress');
            const totalEl = document.getElementById('totalPairs');
            const progressEl = document.getElementById('gameProgress');

            if (correctEl) correctEl.textContent = this.correctCount;
            if (errorEl) errorEl.textContent = this.errorCount;
            if (currentEl) currentEl.textContent = this.matchedPairs.size;
            if (totalEl) totalEl.textContent = this.config.gameData.length;
            
            if (progressEl) {
                const progressPercent = (this.matchedPairs.size / this.config.gameData.length) * 100;
                progressEl.style.width = progressPercent + '%';
            }
        }

        showGameComplete() {
            const celebration = document.getElementById('celebration');
            if (celebration) {
                celebration.style.display = 'block';
            }
            
            // Guardar progreso del juego
            const key = `tema.${this.config.tema}.matching`;
            const state = {
                completed: true,
                correctCount: this.correctCount,
                errorCount: this.errorCount,
                timestamp: new Date().toISOString()
            };
            sessionStorage.setItem(key, JSON.stringify(state));
            
            console.log('🏆 [MapaComplete] Juego completado:', state);
        }

        closeGame() {
            const overlay = document.getElementById('gameOverlay');
            const celebration = document.getElementById('celebration');
            
            if (overlay) overlay.style.display = 'none';
            if (celebration) celebration.style.display = 'none';
            
            this.debugLog('Juego cerrado');
        }

        // === UTILIDADES ===
        shuffle(array) {
            const arr = [...array];
            for (let i = arr.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            return arr;
        }

        async playSound(type) {
            if (!this.config.sounds[type]) return;
            
            try {
                const audio = new Audio(this.SOUND_BASE + this.config.sounds[type]);
                audio.volume = 0.3;
                await audio.play();
            } catch (err) {
                this.debugLog('Error reproduciendo sonido:', err);
            }
        }

        // === API PÚBLICA ===
        hayRamasCerradas() {
            return !!document.querySelector('.tree li.collapsed');
        }

        actualizarBotonExpandir() {
            const btn = document.getElementById('expandAll');
            if (btn) btn.textContent = this.hayRamasCerradas() ? 'Expandir Todo' : 'Colapsar Todo';
        }

        expandAll() {
            const collapsedItems = document.querySelectorAll('.tree li.collapsed');
            collapsedItems.forEach(li => {
                li.classList.remove('collapsed');
                const toggle = li.querySelector('.toggle');
                if (toggle) {
                    toggle.setAttribute('aria-expanded', 'true');
                }
            });
            this.debugLog(`Expandidos ${collapsedItems.length} nodos`);
            this.actualizarBotonExpandir();
        }

        collapseAll() {
            this.collapseAllNodesImproved();
            this.actualizarBotonExpandir();
        }

        getProgress() {
            return {
                visitedNodes: Array.from(this.visitedNodes),
                totalNodes: this.totalNodes,
                progress: this.visitedNodes.size / this.totalNodes,
                completed: this.visitedNodes.size >= this.totalNodes
            };
        }

        getGameStats() {
            return {
                correctCount: this.correctCount,
                errorCount: this.errorCount,
                matchedPairs: this.matchedPairs.size,
                totalPairs: this.config.gameData.length,
                completed: this.matchedPairs.size === this.config.gameData.length
            };
        }

        // Diagnóstico
        diagnosticar() {
            console.log('\n🔍 === DIAGNÓSTICO DEL SISTEMA COMPLETO ===');
            
            const tree = document.querySelector('.tree');
            const gameOverlay = document.getElementById('gameOverlay');
            const termsGrid = document.getElementById('termsGrid');
            
            console.log(`📊 Árbol: ${!!tree}`);
            console.log(`📊 Overlay del juego: ${!!gameOverlay}`);
            console.log(`📊 Grid de términos: ${!!termsGrid}`);
            console.log(`📊 Nodos visitados: ${this.visitedNodes.size}/${this.totalNodes}`);
            console.log(`📊 Datos del juego: ${this.config.gameData.length} pares`);
            console.log(`📊 Juego habilitado: ${this.config.gameEnabled}`);
            console.log(`📊 Sistema inicializado: ${this.initialized}`);
            console.log(`📊 Event listeners: ${this.eventListenersAttached}`);
        }
    }

    // Reemplazar sistema anterior
    window.MapaSystemComplete = MapaSystemComplete;
    
    // Auto-inicializar
    if (window.MapaSystemConfig) {
        console.log('🔄 Creando instancia completa del sistema de mapas...');
        window.mapaSystemInstance = new MapaSystemComplete();
        
        window.diagnosticarSistema = () => {
            if (window.mapaSystemInstance) {
                window.mapaSystemInstance.diagnosticar();
            }
        };
    }

    console.log('✅ Sistema de mapas completo cargado (árbol + juego)');
    console.log('🛠️ Funciones: diagnosticarSistema()');

})();