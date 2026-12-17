import { state, showToast } from './state.js';
import { saveAppStorage, getActiveCampaign, getActiveSheet } from './storage.js';
import { resetCamera } from './dice3d/scene.js';
import { buildDiceTray } from './dice3d/tray.js';
import { triggerRoll, renderHistory } from './dice3d/roller.js';
import { createSheetFromTemplate } from './sheets/templateLoader.js';
import { renderActiveSheet } from './sheets/renderer.js';
import { renderNewSheetTemplateOptions } from './sheets/modals.js';
import { confirmAction } from './confirm.js';
import { t, getLanguage, setLanguage } from './i18n.js';

export function switchMainTab(tab) {
  state.activeTab = tab;
  const tabTableBtn = document.getElementById('nav-tab-table');
  const tabSheetsBtn = document.getElementById('nav-tab-sheets');
  const viewTable = document.getElementById('view-table');
  const viewSheets = document.getElementById('view-sheets');
  const tableTopActions = document.getElementById('table-top-actions');

  if (tab === 'table') {
    tabTableBtn.className = 'px-3.5 py-1.5 sm:px-5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all bg-amber-500 text-slate-950 shadow-md';
    tabSheetsBtn.className = 'px-3.5 py-1.5 sm:px-5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all text-slate-300 hover:text-white hover:bg-slate-800/70';
    viewTable.classList.remove('hidden');
    viewSheets.classList.add('hidden');
    tableTopActions.classList.remove('hidden');
  } else {
    tabSheetsBtn.className = 'px-3.5 py-1.5 sm:px-5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all bg-amber-500 text-slate-950 shadow-md';
    tabTableBtn.className = 'px-3.5 py-1.5 sm:px-5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all text-slate-300 hover:text-white hover:bg-slate-800/70';
    viewSheets.classList.remove('hidden');
    viewTable.classList.add('hidden');
    tableTopActions.classList.add('hidden');
    renderActiveSheet();
  }
}

export function setDockCollapsed(collapsed) {
  const dockWrapper = document.getElementById('bottom-dock-wrapper');
  const dockChevron = document.getElementById('dock-chevron');
  const dockToggleLabel = document.getElementById('dock-toggle-label');

  state.isDockCollapsed = collapsed;
  if (collapsed) {
    dockWrapper.classList.add('dock-collapsed');
    dockChevron.style.transform = 'rotate(180deg)';
    dockToggleLabel.textContent = t('dock.showControls');
  } else {
    dockWrapper.classList.remove('dock-collapsed');
    dockChevron.style.transform = 'rotate(0deg)';
    dockToggleLabel.textContent = t('dock.showTable');
  }
}

/** Re-sincroniza os rótulos dinâmicos (dock, formato da mesa, seletor) após trocar o idioma. */
export function refreshLocaleUI() {
  syncDiceControlsUI();
  setDockCollapsed(state.isDockCollapsed);
  const trayLabel = document.getElementById('tray-shape-label');
  if (trayLabel) {
    trayLabel.textContent = state.trayShape === 'octagonal' ? t('shapes.octagonal') : t('shapes.rectangular');
  }
  const langSelect = document.getElementById('select-language');
  if (langSelect) langSelect.value = getLanguage();
  const toastBox = document.getElementById('toast-box');
  const toastMsg = document.getElementById('toast-msg');
  if (toastBox && toastMsg && toastBox.classList.contains('opacity-0')) {
    toastMsg.textContent = t('toast.ready');
  }
}

export function syncDiceControlsUI() {
  document.querySelectorAll('.dice-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.die === state.dieType);
  });

  document.querySelectorAll('.mode-btn').forEach(b => {
    b.classList.remove('active-normal', 'active-adv', 'active-dis', 'text-slate-400');
    if (b.dataset.mode === state.rollMode) {
      if (state.rollMode === 'normal') b.classList.add('active-normal');
      if (state.rollMode === 'advantage') b.classList.add('active-adv');
      if (state.rollMode === 'disadvantage') b.classList.add('active-dis');
    } else {
      b.classList.add('text-slate-400');
    }
  });

  const modStr = state.modifier > 0 ? `+${state.modifier}` : (state.modifier < 0 ? `${state.modifier}` : '');
  document.getElementById('mod-display').textContent = state.modifier >= 0 ? `+${state.modifier}` : `${state.modifier}`;

  const qtyWrapper = document.getElementById('qty-wrapper');
  const qtyMinus = document.getElementById('btn-qty-minus');
  const qtyPlus = document.getElementById('btn-qty-plus');

  if (state.rollMode === 'advantage' || state.rollMode === 'disadvantage') {
    document.getElementById('qty-display').textContent = state.quantity;
    qtyWrapper.classList.add('opacity-75');
    qtyMinus.disabled = true;
    qtyPlus.disabled = true;
    const tag = state.rollMode === 'advantage' ? t('roll.advTag') : t('roll.disTag');
    document.getElementById('roll-btn-label').textContent = `${state.quantity}${state.dieType.toUpperCase()}${modStr} (${tag})`;
  } else {
    document.getElementById('qty-display').textContent = state.quantity;
    qtyWrapper.classList.remove('opacity-75');
    qtyMinus.disabled = false;
    qtyPlus.disabled = false;
    document.getElementById('roll-btn-label').textContent = `${state.quantity}${state.dieType.toUpperCase()}${modStr}`;
  }
}

export function setupUIEvents() {
  // Navegação principal
  document.getElementById('nav-tab-table').addEventListener('click', () => switchMainTab('table'));
  document.getElementById('nav-tab-sheets').addEventListener('click', () => switchMainTab('sheets'));

  // Seletor de idioma
  const langSelect = document.getElementById('select-language');
  if (langSelect) {
    langSelect.value = getLanguage();
    langSelect.addEventListener('change', e => {
      setLanguage(e.target.value);
      e.target.value = getLanguage();
    });
  }

  // Seletores de campanha e ficha
  document.getElementById('select-campaign').addEventListener('change', e => {
    state.activeCampaignId = e.target.value;
    const camp = getActiveCampaign();
    state.activeSheetId = camp?.sheets[0]?.id || null;
    saveAppStorage();
    renderActiveSheet();
  });

  document.getElementById('select-character').addEventListener('change', e => {
    state.activeSheetId = e.target.value;
    saveAppStorage();
    renderActiveSheet();
  });

  // Modal: Nova Campanha
  document.getElementById('btn-new-campaign').addEventListener('click', () => {
    const m = document.getElementById('modal-new-campaign');
    document.getElementById('new-campaign-name').value = '';
    m.classList.remove('hidden');
    m.classList.add('flex');
  });

  document.getElementById('btn-cancel-campaign').addEventListener('click', () => {
    document.getElementById('modal-new-campaign').classList.add('hidden');
  });

  document.getElementById('btn-confirm-campaign').addEventListener('click', () => {
    const name = document.getElementById('new-campaign-name').value.trim() || t('defaults.campaignName');
    const newCampId = 'camp_' + Date.now();
    const firstSheet = createSheetFromTemplate('ordem', t('defaults.rookieAgent'), newCampId);
    state.campaigns.push({ id: newCampId, name, sheets: [firstSheet] });
    state.activeCampaignId = newCampId;
    state.activeSheetId = firstSheet.id;
    saveAppStorage();
    renderActiveSheet();
    document.getElementById('modal-new-campaign').classList.add('hidden');
    showToast(t('toast.campaignCreated', { name }));
  });

  // Modal: Nova Ficha
  document.getElementById('btn-open-new-sheet-modal').addEventListener('click', () => {
    renderNewSheetTemplateOptions();
    const m = document.getElementById('modal-new-sheet');
    document.getElementById('new-sheet-name').value = '';
    m.classList.remove('hidden');
    m.classList.add('flex');
  });

  const closeNewSheetModal = () => document.getElementById('modal-new-sheet').classList.add('hidden');
  document.getElementById('btn-close-new-sheet-modal').addEventListener('click', closeNewSheetModal);
  document.getElementById('btn-cancel-new-sheet').addEventListener('click', closeNewSheetModal);

  document.getElementById('btn-confirm-new-sheet').addEventListener('click', () => {
    const camp = getActiveCampaign();
    if (!camp) return;
    const name = document.getElementById('new-sheet-name').value.trim() || t('defaults.newSheetName');
    const tplId = document.querySelector('input[name="sheet-template"]:checked')?.value || 'ordem';
    const sheet = createSheetFromTemplate(tplId, name, camp.id);

    camp.sheets.push(sheet);
    state.activeSheetId = sheet.id;
    saveAppStorage();
    renderActiveSheet();
    closeNewSheetModal();
    showToast(t('toast.sheetCreated', { name }));
  });

  // Excluir, exportar e importar ficha
  document.getElementById('btn-delete-sheet').addEventListener('click', () => {
    const camp = getActiveCampaign();
    const sheet = getActiveSheet();
    if (!camp || !sheet) return;
    if (camp.sheets.length <= 1) {
      showToast(t('toast.keepOneSheet'));
      return;
    }
    confirmAction({
      title: t('confirm.deleteSheetTitle'),
      message: t('confirm.deleteSheetMessage', { name: sheet.name }),
      confirmLabel: t('common.delete'),
      onConfirm: () => {
        camp.sheets = camp.sheets.filter(s => s.id !== sheet.id);
        state.activeSheetId = camp.sheets[0].id;
        saveAppStorage();
        renderActiveSheet();
        showToast(t('toast.sheetDeleted'));
      }
    });
  });

  document.getElementById('btn-export-sheet').addEventListener('click', () => {
    const sheet = getActiveSheet();
    if (!sheet) return;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(sheet, null, 2));
    const a = document.createElement('a');
    a.setAttribute('href', dataStr);
    a.setAttribute('download', `${sheet.name.replace(/\s+/g, '_').toLowerCase()}_${t('defaults.exportFileSuffix')}.json`);
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast(t('toast.sheetExported'));
  });

  document.getElementById('input-import-sheet').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const imported = JSON.parse(ev.target.result);
        if (!imported.name || !Array.isArray(imported.bars) || !Array.isArray(imported.attributes)) {
          throw new Error('Formato inválido');
        }
        const camp = getActiveCampaign();
        imported.id = 'sheet_' + Date.now();
        imported.campaignId = camp.id;
        camp.sheets.push(imported);
        state.activeSheetId = imported.id;
        saveAppStorage();
        renderActiveSheet();
        showToast(t('toast.sheetImported', { name: imported.name }));
      } catch (err) {
        showToast(t('toast.invalidSheetJson'));
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  // Painel inferior (recolher / auto-ocultar)
  document.getElementById('btn-toggle-dock').addEventListener('click', () => {
    setDockCollapsed(!state.isDockCollapsed);
  });

  const autoHideBtn = document.getElementById('btn-auto-hide-toggle');
  const autoHideIcon = document.getElementById('auto-hide-icon');
  autoHideBtn.addEventListener('click', () => {
    state.autoHideUI = !state.autoHideUI;
    if (state.autoHideUI) {
      autoHideBtn.classList.add('border-amber-500/40', 'text-amber-300');
      autoHideBtn.classList.remove('border-slate-700', 'text-slate-400');
      autoHideIcon.className = 'fa-solid fa-eye-slash text-[10px]';
      showToast(t('toast.autoHideOn'));
    } else {
      autoHideBtn.classList.remove('border-amber-500/40', 'text-amber-300');
      autoHideBtn.classList.add('border-slate-700', 'text-slate-400');
      autoHideIcon.className = 'fa-solid fa-eye text-[10px]';
      showToast(t('toast.autoHideOff'));
    }
  });

  // Controles de dados
  document.querySelectorAll('.dice-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.dieType = btn.dataset.die;
      syncDiceControlsUI();
    });
  });

  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.rollMode = btn.dataset.mode;
      if (state.rollMode !== 'normal' && state.quantity < 2) {
        state.quantity = 2;
      }
      syncDiceControlsUI();
    });
  });

  document.getElementById('btn-mod-minus').addEventListener('click', () => {
    if (state.modifier > -30) {
      state.modifier--;
      syncDiceControlsUI();
    }
  });

  document.getElementById('btn-mod-plus').addEventListener('click', () => {
    if (state.modifier < 50) {
      state.modifier++;
      syncDiceControlsUI();
    }
  });

  document.getElementById('btn-qty-minus').addEventListener('click', () => {
    if (state.quantity > 1) {
      state.quantity--;
      syncDiceControlsUI();
    }
  });

  document.getElementById('btn-qty-plus').addEventListener('click', () => {
    if (state.quantity < 15) {
      state.quantity++;
      syncDiceControlsUI();
    }
  });

  const customColorInput = document.getElementById('custom-color-input');
  document.querySelectorAll('.swatch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.swatch-btn').forEach(b => b.classList.remove('active'));
      customColorInput.classList.remove('ring-2', 'ring-white');
      btn.classList.add('active');
      state.diceColor = btn.dataset.color;
      showToast(t('toast.diceColorUpdated'));
    });
  });

  customColorInput.addEventListener('input', e => {
    document.querySelectorAll('.swatch-btn').forEach(b => b.classList.remove('active'));
    customColorInput.classList.add('ring-2', 'ring-white');
    state.diceColor = e.target.value;
  });

  customColorInput.addEventListener('change', () => {
    showToast(t('toast.customColorApplied'));
  });

  document.getElementById('btn-roll').addEventListener('click', () => triggerRoll());

  window.addEventListener('keydown', e => {
    if (state.activeTab === 'table' && e.code === 'Space' && document.activeElement.tagName !== 'BUTTON' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
      e.preventDefault();
      triggerRoll();
    }
  });

  document.getElementById('btn-reset-cam').addEventListener('click', () => {
    resetCamera();
    showToast(t('toast.cameraCentered'));
  });

  document.getElementById('btn-toggle-tray-shape').addEventListener('click', () => {
    state.trayShape = state.trayShape === 'rectangular' ? 'octagonal' : 'rectangular';
    buildDiceTray(state.trayShape);
    const isOct = state.trayShape === 'octagonal';
    const shapeName = isOct ? t('shapes.octagonal') : t('shapes.rectangular');
    document.getElementById('tray-shape-label').textContent = shapeName;
    showToast(t('toast.trayShapeChanged', { shape: shapeName }));
  });

  const historyDrawer = document.getElementById('history-drawer');
  document.getElementById('btn-toggle-history').addEventListener('click', () => {
    const isHidden = historyDrawer.classList.contains('hidden');
    historyDrawer.classList.toggle('hidden', !isHidden);
    historyDrawer.classList.toggle('flex', isHidden);
  });
  document.getElementById('btn-close-history').addEventListener('click', () => {
    historyDrawer.classList.add('hidden');
    historyDrawer.classList.remove('flex');
  });
  document.getElementById('btn-clear-history').addEventListener('click', () => {
    state.history = [];
    renderHistory();
  });
}
