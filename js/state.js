export const STORAGE_KEY = 'rpg_helper_3d_data_v1';

/** Estado centralizado da aplicação */
export const state = {
  activeTab: 'table',          // 'table' | 'sheets'
  trayShape: 'rectangular',    // 'rectangular' | 'octagonal'
  dieType: 'd20',              // 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20' | 'd100'
  quantity: 1,
  rollMode: 'normal',          // 'normal' | 'advantage' | 'disadvantage'
  modifier: 0,
  diceColor: '#dc2626',
  isRolling: false,
  autoHideUI: true,
  isDockCollapsed: false,
  history: [],
  campaigns: [],
  activeCampaignId: null,
  activeSheetId: null,
  skillSearchQuery: ''
};

let toastTimer = null;

export function showToast(msg) {
  const box = document.getElementById('toast-box');
  const textEl = document.getElementById('toast-msg');
  if (!box || !textEl) return;
  textEl.textContent = msg;
  box.classList.remove('opacity-0');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.add('opacity-0'), 2400);
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
