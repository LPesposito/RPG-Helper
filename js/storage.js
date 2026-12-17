import { state, STORAGE_KEY } from './state.js';
import { createSheetFromTemplate } from './sheets/templateLoader.js';
import { t } from './i18n.js';

/** Carrega campanhas e fichas salvas no navegador ou cria uma campanha inicial */
export function loadAppStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.campaigns) && parsed.campaigns.length > 0) {
        state.campaigns = parsed.campaigns;
        state.activeCampaignId = parsed.activeCampaignId || parsed.campaigns[0].id;
        state.activeSheetId = parsed.activeSheetId || parsed.campaigns[0].sheets[0]?.id || null;
        updateTopSheetBadge();
        return;
      }
    }
  } catch (e) {
    console.warn('Falha ao ler localStorage, criando dados iniciais:', e);
  }

  const defaultCampId = 'camp_default';
  const starterSheet = createSheetFromTemplate('ordem', t('defaults.starterSheetName'), defaultCampId);
  state.campaigns = [
    {
      id: defaultCampId,
      name: t('defaults.starterCampaign'),
      sheets: [starterSheet]
    }
  ];
  state.activeCampaignId = defaultCampId;
  state.activeSheetId = starterSheet.id;
  saveAppStorage();
}

/** Persiste o estado atual das campanhas e fichas no localStorage */
export function saveAppStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      campaigns: state.campaigns,
      activeCampaignId: state.activeCampaignId,
      activeSheetId: state.activeSheetId
    }));
  } catch (e) {
    console.warn('Erro ao salvar dados:', e);
  }
  updateTopSheetBadge();
}

export function getActiveCampaign() {
  return state.campaigns.find(c => c.id === state.activeCampaignId) || state.campaigns[0];
}

export function getActiveSheet() {
  const camp = getActiveCampaign();
  if (!camp) return null;
  return camp.sheets.find(s => s.id === state.activeSheetId) || camp.sheets[0] || null;
}

export function updateTopSheetBadge() {
  const sheet = getActiveSheet();
  const badge = document.getElementById('nav-sheet-badge');
  if (!badge) return;
  if (sheet) {
    badge.textContent = sheet.name;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}
