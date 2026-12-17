import { state } from './state.js';
import { loadAppStorage } from './storage.js';
import { resetCamera, setupCameraControls } from './dice3d/scene.js';
import { buildDiceTray } from './dice3d/tray.js';
import { registerRollerUIHooks, startAnimationLoop, triggerRoll, renderHistory } from './dice3d/roller.js';
import { loadSystemTemplates } from './sheets/templateLoader.js';
import { registerRollEngineSync } from './sheets/rollEngine.js';
import { renderActiveSheet, registerRendererModalOpener } from './sheets/renderer.js';
import { openAddModuleModal, setupModuleModalEvents } from './sheets/modals.js';
import { switchMainTab, setDockCollapsed, syncDiceControlsUI, setupUIEvents, refreshLocaleUI } from './ui.js';
import { loadLanguage, applyStaticTranslations, onLanguageChange } from './i18n.js';

async function initApp() {
  // 1. Conectar dependências entre módulos sem ciclos
  registerRollerUIHooks({
    switchMainTab,
    setDockCollapsed,
    syncDiceControlsUI
  });
  registerRollEngineSync(syncDiceControlsUI);
  registerRendererModalOpener(openAddModuleModal);

  // 2. Carregar templates declarativos dos sistemas de RPG
  await loadSystemTemplates();

  // 3. Carregar campanhas/fichas do localStorage
  loadAppStorage();

  // 4. Inicializar mesa 3D e controles
  buildDiceTray(state.trayShape);
  resetCamera();
  setupCameraControls();

  // 5. Inicializar interface e modais
  loadLanguage();
  applyStaticTranslations();
  onLanguageChange(() => {
    renderActiveSheet();
    renderHistory();
    applyStaticTranslations();
    refreshLocaleUI();
  });
  setupModuleModalEvents();
  setupUIEvents();
  refreshLocaleUI();
  renderActiveSheet();

  // 6. Iniciar loop de física/renderização e rolagem inicial
  startAnimationLoop();
  triggerRoll();
}

window.addEventListener('DOMContentLoaded', initApp);
