import { state, showToast, escapeHtml } from '../state.js';
import { saveAppStorage, getActiveCampaign, getActiveSheet, updateTopSheetBadge } from '../storage.js';
import { rollFormulaOnTable } from '../dice3d/roller.js';
import { getSystemTemplate, getThemeStyle } from './templateLoader.js';
import { getAttributeRollHint, rollAttributeOnTable } from './rollEngine.js';
import { confirmAction } from '../confirm.js';
import { t } from '../i18n.js';

let openModalCallback = () => {};

export function registerRendererModalOpener(fn) {
  openModalCallback = fn;
}

const DEFAULT_TRAINING_OPTIONS = [
  { key: 'training.destreinado', value: 0 },
  { key: 'training.treinado', value: 5 },
  { key: 'training.veterano', value: 10 },
  { key: 'training.expert', value: 15 }
];

function sanitizeColor(color) {
  return /^#[0-9a-fA-F]{3,8}$/.test(String(color || '').trim()) ? String(color).trim() : '#ef4444';
}

export function renderCampaignAndCharacterSelectors() {
  const campSelect = document.getElementById('select-campaign');
  const charSelect = document.getElementById('select-character');

  campSelect.innerHTML = state.campaigns.map(c =>
    `<option value="${escapeHtml(c.id)}" ${c.id === state.activeCampaignId ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
  ).join('');

  const activeCamp = getActiveCampaign();
  if (!activeCamp || activeCamp.sheets.length === 0) {
    charSelect.innerHTML = `<option value="">${escapeHtml(t('sheets.noSheetsOption'))}</option>`;
  } else {
    charSelect.innerHTML = activeCamp.sheets.map(s => {
      const tpl = getSystemTemplate(s.system);
      const shortName = tpl?.shortName || (s.system === 'ordem' ? 'Ordem' : t('sheets.systemFree'));
      return `<option value="${escapeHtml(s.id)}" ${s.id === state.activeSheetId ? 'selected' : ''}>${escapeHtml(s.name)} (${escapeHtml(shortName)})</option>`;
    }).join('');
  }
  updateTopSheetBadge();
}

export function renderActiveSheet() {
  renderCampaignAndCharacterSelectors();
  const containerEl = document.getElementById('active-sheet-container');
  const sheet = getActiveSheet();

  if (!sheet) {
    containerEl.innerHTML = `
      <div class="glass-panel rounded-3xl p-8 text-center space-y-3">
        <i class="fa-solid fa-scroll text-4xl text-slate-600"></i>
        <h3 class="font-rpg text-lg font-bold text-slate-200">${escapeHtml(t('sheets.emptyTitle'))}</h3>
        <p class="text-xs text-slate-400">${escapeHtml(t('sheets.emptyHintBefore'))} <strong>+ ${escapeHtml(t('sheets.tab'))}</strong> ${escapeHtml(t('sheets.emptyHintAfter'))}</p>
      </div>
    `;
    return;
  }

  const tpl = getSystemTemplate(sheet.system);
  const themeStyle = getThemeStyle(tpl?.theme || (sheet.system === 'ordem' ? 'purple' : 'emerald'));
  const badgeIcon = tpl?.icon || (sheet.system === 'ordem' ? 'fa-eye' : 'fa-cubes');
  const badgeName = tpl?.name || (sheet.system === 'ordem' ? t('sheet.systemOrdem') : t('sheets.systemFree'));
  const systemBadge = `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${themeStyle.badge}"><i class="fa-solid ${escapeHtml(badgeIcon)} mr-1"></i>${escapeHtml(badgeName)}</span>`;

  const trainingOptions = Array.isArray(tpl?.trainingOptions) && tpl.trainingOptions.length > 0
    ? tpl.trainingOptions
    : DEFAULT_TRAINING_OPTIONS.map(opt => ({ label: t(opt.key), value: opt.value }));

  if (!Array.isArray(sheet.inventory)) sheet.inventory = [];

  const detailsHtml = sheet.details.map((det, idx) => `
    <div class="bg-slate-900/75 border border-slate-800 rounded-xl px-3 py-2 flex flex-col">
      <span class="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">${escapeHtml(det.label)}</span>
      <input type="text" data-detail-idx="${idx}" value="${escapeHtml(det.value)}" class="sheet-detail-input bg-transparent text-xs sm:text-sm font-bold text-white focus:outline-none focus:text-amber-300 mt-0.5" />
    </div>
  `).join('');

  const barsHtml = sheet.bars.map((bar, idx) => {
    const pct = bar.max > 0 ? Math.max(0, Math.min(100, (bar.current / bar.max) * 100)) : 0;
    const safeColor = sanitizeColor(bar.color);
    return `
      <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-3 space-y-2">
        <div class="flex items-start justify-between gap-2">
          <div class="flex items-start gap-2 min-w-0 flex-1">
            <span class="w-2.5 h-2.5 rounded-full shrink-0 mt-1" style="background-color: ${safeColor}"></span>
            <span class="text-xs font-bold text-slate-200 break-words leading-snug" title="${escapeHtml(bar.label)}">${escapeHtml(bar.label)}</span>
          </div>
          <button data-remove-bar="${idx}" title="${escapeHtml(t('sheet.removeBarTitle'))}" class="text-slate-600 hover:text-rose-400 p-0.5 shrink-0">
            <i class="fa-solid fa-xmark text-[11px]"></i>
          </button>
        </div>

        <div class="flex items-center justify-end gap-1 text-xs font-extrabold">
          <input type="number" data-bar-idx="${idx}" data-bar-field="current" value="${escapeHtml(bar.current)}" class="sheet-bar-input w-12 text-right bg-slate-800/90 border border-slate-700 rounded-lg px-1.5 py-0.5 text-white focus:outline-none focus:border-amber-500" />
          <span class="text-slate-500">/</span>
          <input type="number" data-bar-idx="${idx}" data-bar-field="max" value="${escapeHtml(bar.max)}" class="sheet-bar-input w-12 text-left bg-slate-800/90 border border-slate-700 rounded-lg px-1.5 py-0.5 text-slate-300 focus:outline-none focus:border-amber-500" />
        </div>

        <div class="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
          <div class="h-full transition-all duration-300 rounded-full" style="width: ${pct}%; background-color: ${safeColor}"></div>
        </div>

        <div class="flex items-center justify-between gap-1 pt-0.5">
          <div class="flex items-center gap-1">
            <button data-bar-delta="-5" data-bar-idx="${idx}" class="btn-bar-delta px-2 py-1 rounded-lg bg-slate-800 hover:bg-rose-950/80 text-rose-300 text-[11px] font-bold border border-slate-700/70">-5</button>
            <button data-bar-delta="-1" data-bar-idx="${idx}" class="btn-bar-delta px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-rose-950/80 text-rose-300 text-[11px] font-bold border border-slate-700/70">-1</button>
          </div>
          <div class="flex items-center gap-1">
            <button data-bar-delta="1" data-bar-idx="${idx}" class="btn-bar-delta px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-emerald-950/80 text-emerald-300 text-[11px] font-bold border border-slate-700/70">+1</button>
            <button data-bar-delta="5" data-bar-idx="${idx}" class="btn-bar-delta px-2 py-1 rounded-lg bg-slate-800 hover:bg-emerald-950/80 text-emerald-300 text-[11px] font-bold border border-slate-700/70">+5</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  const attrsHtml = sheet.attributes.map((attr, idx) => {
    const rollHint = getAttributeRollHint(sheet, attr);
    return `
      <div class="bg-slate-900/85 border border-slate-800 hover:border-amber-500/40 rounded-2xl p-3 flex flex-col items-center justify-between text-center transition relative group">
        <button data-remove-attr="${idx}" title="${escapeHtml(t('sheet.removeAttrTitle'))}" class="absolute top-1.5 right-2 text-slate-600 hover:text-rose-400 opacity-60 group-hover:opacity-100">
          <i class="fa-solid fa-xmark text-[10px]"></i>
        </button>
        <span class="text-[11px] font-extrabold tracking-widest text-amber-400 uppercase">${escapeHtml(attr.id)}</span>
        <span class="text-[10px] text-slate-400 truncate max-w-full">${escapeHtml(attr.name)}</span>

        <input type="number" data-attr-idx="${idx}" value="${escapeHtml(attr.value)}" class="sheet-attr-input w-14 text-center text-2xl font-black text-white bg-slate-800/80 border border-slate-700 rounded-xl my-2 py-1 focus:outline-none focus:border-amber-500" />

        <button data-roll-attr="${idx}" class="btn-roll-attr w-full py-1.5 px-2 rounded-xl bg-amber-500/15 hover:bg-amber-500 hover:text-slate-950 text-amber-300 border border-amber-500/35 text-[11px] font-bold flex items-center justify-center gap-1 transition">
          <i class="fa-solid fa-dice-d20"></i>
          <span>${rollHint}</span>
        </button>
      </div>
    `;
  }).join('');

  const filteredSkills = sheet.skills
    .map((sk, originalIdx) => ({ ...sk, originalIdx }))
    .filter(sk => sk.name.toLowerCase().includes(state.skillSearchQuery.toLowerCase()));

  const skillsHtml = filteredSkills.length > 0 ? filteredSkills.map(sk => {
    const totalBonus = (Number(sk.training) || 0) + (Number(sk.bonus) || 0);
    const attrOptions = sheet.attributes.map(a =>
      `<option value="${escapeHtml(a.id)}" ${sk.attr === a.id ? 'selected' : ''}>${escapeHtml(a.id)}</option>`
    ).join('');

    const trainingOptsHtml = trainingOptions.map(opt =>
      `<option value="${opt.value}" ${Number(sk.training) === Number(opt.value) ? 'selected' : ''}>${escapeHtml(opt.label)}</option>`
    ).join('');

    return `
      <div class="bg-slate-900/75 border border-slate-800/90 rounded-xl p-2 sm:px-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-[135px] flex-1">
          <button data-roll-skill="${sk.originalIdx}" class="btn-roll-skill px-2.5 py-1.5 rounded-lg bg-purple-600/25 hover:bg-purple-500 text-purple-200 hover:text-white border border-purple-500/40 text-xs font-bold flex items-center gap-1.5 transition shrink-0">
            <i class="fa-solid fa-dice-d20"></i>
            <span>${totalBonus >= 0 ? '+' + totalBonus : totalBonus}</span>
          </button>
          <span class="text-xs sm:text-sm font-semibold text-slate-100 truncate">${escapeHtml(sk.name)}</span>
        </div>

        <div class="flex items-center gap-1.5 w-full sm:w-auto justify-end">
          <select data-skill-idx="${sk.originalIdx}" data-skill-field="attr" class="sheet-skill-select bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-[11px] font-bold text-amber-300 focus:outline-none">
            ${attrOptions}
          </select>

          <select data-skill-idx="${sk.originalIdx}" data-skill-field="training" class="sheet-skill-select bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-200 focus:outline-none">
            ${trainingOptsHtml}
          </select>

          <div class="flex items-center bg-slate-800 border border-slate-700 rounded-lg px-1.5 py-0.5" title="${escapeHtml(t('sheet.otherBonusTitle'))}">
            <span class="text-[10px] text-slate-400 mr-0.5">+</span>
            <input type="number" data-skill-idx="${sk.originalIdx}" value="${escapeHtml(sk.bonus)}" class="sheet-skill-bonus w-8 bg-transparent text-center text-[11px] font-bold text-white focus:outline-none" />
          </div>
        </div>
      </div>
    `;
  }).join('') : `<p class="text-xs text-slate-500 text-center py-4">${escapeHtml(t('sheet.skillsEmpty'))}</p>`;

  const powersHtml = sheet.powers.length > 0 ? sheet.powers.map((pwr, idx) => `
    <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-3 flex flex-col justify-between gap-2">
      <div class="flex items-start justify-between gap-2">
        <div>
          <div class="flex items-center flex-wrap gap-1.5">
            <h4 class="text-xs sm:text-sm font-bold text-white">${escapeHtml(pwr.name)}</h4>
            ${pwr.cost ? `<span class="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold">${escapeHtml(pwr.cost)}</span>` : ''}
          </div>
          <p class="text-[11px] text-slate-400 mt-1 leading-relaxed">${escapeHtml(pwr.description)}</p>
        </div>
        <button data-remove-power="${idx}" title="${escapeHtml(t('sheet.removePowerTitle'))}" class="text-slate-600 hover:text-rose-400 p-1">
          <i class="fa-solid fa-trash-can text-xs"></i>
        </button>
      </div>
      ${pwr.formula ? `
        <div class="pt-1.5 border-t border-slate-800/80 flex justify-end">
          <button data-roll-power="${idx}" class="btn-roll-power px-3 py-1.5 rounded-xl bg-red-600/25 hover:bg-red-600 text-red-200 hover:text-white border border-red-500/40 text-xs font-bold flex items-center gap-1.5 transition">
            <i class="fa-solid fa-dice"></i>
            <span>${escapeHtml(t('sheet.powerRoll', { formula: pwr.formula.toUpperCase() }))}</span>
          </button>
        </div>
      ` : ''}
    </div>
  `).join('') : `<p class="text-xs text-slate-500 text-center py-4">${escapeHtml(t('sheet.powersEmpty'))}</p>`;

  const inventoryHtml = sheet.inventory.length > 0 ? sheet.inventory.map((item, idx) => {
    const iconClass = item.icon || 'fa-box-open';
    return `
      <div class="bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-2xl overflow-hidden transition">
        <div data-toggle-inv="${idx}" class="inv-row-header p-2.5 sm:px-3.5 flex items-center justify-between gap-2.5 cursor-pointer select-none hover:bg-slate-800/40 transition">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-300 shrink-0">
              <i class="fa-solid ${escapeHtml(iconClass)} text-xs sm:text-sm"></i>
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="text-xs sm:text-sm font-bold text-slate-100 truncate">${escapeHtml(item.name)}</span>
                ${item.qty > 1 ? `<span class="text-[10px] font-extrabold px-1.5 py-0.2 rounded bg-slate-800 text-amber-300 border border-slate-700 shrink-0">x${escapeHtml(item.qty)}</span>` : ''}
              </div>
              ${item.slots ? `<div class="text-[10px] text-slate-400 truncate">${escapeHtml(item.slots)}</div>` : ''}
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0 text-slate-400">
            <i id="inv-chevron-${idx}" class="fa-solid fa-chevron-down text-[11px] transition-transform duration-200"></i>
          </div>
        </div>

        <div id="inv-details-${idx}" class="hidden px-3.5 pb-3 pt-2 border-t border-slate-800/80 bg-slate-950/40 space-y-2.5">
          <p class="text-xs text-slate-300 leading-relaxed whitespace-pre-line">${item.description ? escapeHtml(item.description) : `<span class="italic text-slate-500">${escapeHtml(t('sheet.invNoDesc'))}</span>`}</p>
          <div class="flex items-center justify-between gap-2 pt-1">
            <div class="flex items-center gap-1">
              <button data-inv-qty="-1" data-inv-idx="${idx}" class="btn-inv-qty px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold border border-slate-700">${escapeHtml(t('sheet.invQtyMinus'))}</button>
              <button data-inv-qty="1" data-inv-idx="${idx}" class="btn-inv-qty px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold border border-slate-700">${escapeHtml(t('sheet.invQtyPlus'))}</button>
            </div>
            <div class="flex items-center gap-1.5">
              <button data-edit-inv="${idx}" class="btn-edit-inv px-3 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/40 text-xs font-bold flex items-center gap-1 transition">
                <i class="fa-solid fa-pen text-[10px]"></i>
                <span>${escapeHtml(t('common.edit'))}</span>
              </button>
              <button data-remove-inv="${idx}" class="btn-remove-inv px-2.5 py-1 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-800/50 text-xs font-bold transition" title="${escapeHtml(t('sheet.removeInvTitle'))}">
                <i class="fa-solid fa-trash-can text-[10px]"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('') : `<p class="text-xs text-slate-500 text-center py-4">${escapeHtml(t('sheet.invEmptyBefore'))} <strong>+ ${escapeHtml(t('sheet.addInv'))}</strong> ${escapeHtml(t('sheet.invEmptyAfter'))}</p>`;

  containerEl.innerHTML = `
    <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
        <div class="flex-1 space-y-1">
          <div class="flex items-center gap-2">${systemBadge}</div>
          <input type="text" id="sheet-name-input" value="${escapeHtml(sheet.name)}" class="w-full bg-transparent font-rpg text-xl sm:text-2xl font-extrabold text-white focus:outline-none focus:text-amber-300" />
          <input type="text" id="sheet-subtitle-input" value="${escapeHtml(sheet.subtitle)}" class="w-full bg-transparent text-xs sm:text-sm text-slate-400 focus:outline-none focus:text-slate-200" />
        </div>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">${detailsHtml}</div>
    </div>

    <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-3">
      <div class="flex items-center justify-between">
        <h3 class="font-rpg text-sm sm:text-base font-bold text-amber-200 flex items-center gap-2">
          <i class="fa-solid fa-heart-pulse text-rose-500"></i> ${escapeHtml(t('sheet.barsTitle'))}
        </h3>
        <button id="btn-add-bar" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold border border-slate-700 flex items-center gap-1">
          <i class="fa-solid fa-plus"></i> ${escapeHtml(t('sheet.addBar'))}
        </button>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">${barsHtml}</div>
    </div>

    <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-3">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="font-rpg text-sm sm:text-base font-bold text-amber-200 flex items-center gap-2">
            <i class="fa-solid fa-dna text-amber-400"></i> ${escapeHtml(t('sheet.attrsTitle'))}
          </h3>
          <p class="text-[11px] text-slate-400">${escapeHtml(t('sheet.attrsHint'))}</p>
        </div>
        <button id="btn-add-attr" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold border border-slate-700 flex items-center gap-1">
          <i class="fa-solid fa-plus"></i> ${escapeHtml(t('sheet.addAttr'))}
        </button>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">${attrsHtml}</div>
    </div>

    <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-3">
      <div class="flex items-center justify-between">
        <h3 class="font-rpg text-sm sm:text-base font-bold text-amber-200 flex items-center gap-2">
          <i class="fa-solid fa-wand-sparkles text-purple-400"></i> ${escapeHtml(t('sheet.powersTitle'))}
        </h3>
        <button id="btn-add-power" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold border border-slate-700 flex items-center gap-1">
          <i class="fa-solid fa-plus"></i> ${escapeHtml(t('common.add'))}
        </button>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">${powersHtml}</div>
    </div>

    <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-3">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h3 class="font-rpg text-sm sm:text-base font-bold text-amber-200 flex items-center gap-2">
          <i class="fa-solid fa-list-check text-sky-400"></i> ${escapeHtml(t('sheet.skillsTitle'))}
        </h3>
        <div class="flex items-center gap-2">
          <input type="text" id="input-skill-search" value="${escapeHtml(state.skillSearchQuery)}" placeholder="${escapeHtml(t('sheet.skillSearchPlaceholder'))}" class="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500 w-full sm:w-48" />
          <button id="btn-add-skill" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold border border-slate-700 flex items-center gap-1 shrink-0">
            <i class="fa-solid fa-plus"></i> ${escapeHtml(t('sheet.addSkill'))}
          </button>
        </div>
      </div>
      <div class="space-y-1.5 max-h-[420px] overflow-y-auto pr-1">${skillsHtml}</div>
    </div>

    <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-3">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="font-rpg text-sm sm:text-base font-bold text-amber-200 flex items-center gap-2">
            <i class="fa-solid fa-suitcase text-amber-400"></i> ${escapeHtml(t('sheet.invTitle'))}
          </h3>
          <p class="text-[11px] text-slate-400">${escapeHtml(t('sheet.invHint'))}</p>
        </div>
        <button id="btn-add-inv" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold border border-slate-700 flex items-center gap-1 shrink-0">
          <i class="fa-solid fa-plus"></i> ${escapeHtml(t('sheet.addInv'))}
        </button>
      </div>
      <div class="space-y-2">${inventoryHtml}</div>
    </div>

    <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-2">
      <h3 class="font-rpg text-sm sm:text-base font-bold text-amber-200 flex items-center gap-2">
        <i class="fa-solid fa-book-open text-emerald-400"></i> ${escapeHtml(t('sheet.notesTitle'))}
      </h3>
      <textarea id="sheet-notes-input" rows="4" placeholder="${escapeHtml(t('sheet.notesPlaceholder'))}" class="w-full bg-slate-900/80 border border-slate-800 rounded-2xl p-3 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-amber-500">${escapeHtml(sheet.notes)}</textarea>
    </div>
  `;

  bindActiveSheetEvents(sheet);
}

function bindActiveSheetEvents(sheet) {
  document.getElementById('sheet-name-input').addEventListener('input', e => {
    sheet.name = e.target.value;
    saveAppStorage();
    renderCampaignAndCharacterSelectors();
  });

  document.getElementById('sheet-subtitle-input').addEventListener('input', e => {
    sheet.subtitle = e.target.value;
    saveAppStorage();
  });

  document.querySelectorAll('.sheet-detail-input').forEach(inp => {
    inp.addEventListener('input', e => {
      const idx = Number(e.target.dataset.detailIdx);
      sheet.details[idx].value = e.target.value;
      saveAppStorage();
    });
  });

  document.querySelectorAll('.sheet-bar-input').forEach(inp => {
    inp.addEventListener('change', e => {
      const idx = Number(e.target.dataset.barIdx);
      const field = e.target.dataset.barField;
      sheet.bars[idx][field] = parseInt(e.target.value, 10) || 0;
      saveAppStorage();
      renderActiveSheet();
    });
  });

  document.querySelectorAll('.btn-bar-delta').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.barIdx);
      const delta = Number(btn.dataset.barDelta);
      sheet.bars[idx].current = Math.max(0, sheet.bars[idx].current + delta);
      saveAppStorage();
      renderActiveSheet();
    });
  });

  document.querySelectorAll('[data-remove-bar]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.removeBar);
      const bar = sheet.bars[idx];
      if (!bar) return;
      confirmAction({
        title: t('sheet.removeBarTitle'),
        message: t('confirm.removeBarMessage', { label: bar.label }),
        confirmLabel: t('common.remove'),
        onConfirm: () => {
          const i = sheet.bars.indexOf(bar);
          if (i === -1) return;
          sheet.bars.splice(i, 1);
          saveAppStorage();
          renderActiveSheet();
        }
      });
    });
  });

  document.querySelectorAll('.sheet-attr-input').forEach(inp => {
    inp.addEventListener('change', e => {
      const idx = Number(e.target.dataset.attrIdx);
      sheet.attributes[idx].value = parseInt(e.target.value, 10) || 0;
      saveAppStorage();
      renderActiveSheet();
    });
  });

  document.querySelectorAll('.btn-roll-attr').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.rollAttr);
      const attr = sheet.attributes[idx];
      rollAttributeOnTable(sheet, attr, 0, t('roll.attrTest', { name: attr.name, id: attr.id }));
    });
  });

  document.querySelectorAll('[data-remove-attr]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.removeAttr);
      const attr = sheet.attributes[idx];
      if (!attr) return;
      confirmAction({
        title: t('sheet.removeAttrTitle'),
        message: t('confirm.removeAttrMessage', { name: attr.name, id: attr.id }),
        confirmLabel: t('common.remove'),
        onConfirm: () => {
          const i = sheet.attributes.indexOf(attr);
          if (i === -1) return;
          sheet.attributes.splice(i, 1);
          saveAppStorage();
          renderActiveSheet();
        }
      });
    });
  });

  const searchInp = document.getElementById('input-skill-search');
  if (searchInp) {
    searchInp.addEventListener('input', e => {
      state.skillSearchQuery = e.target.value;
      renderActiveSheet();
      const newInp = document.getElementById('input-skill-search');
      newInp.focus();
      newInp.setSelectionRange(newInp.value.length, newInp.value.length);
    });
  }

  document.querySelectorAll('.sheet-skill-select').forEach(sel => {
    sel.addEventListener('change', e => {
      const idx = Number(e.target.dataset.skillIdx);
      const field = e.target.dataset.skillField;
      sheet.skills[idx][field] = field === 'training' ? Number(e.target.value) : e.target.value;
      saveAppStorage();
      renderActiveSheet();
    });
  });

  document.querySelectorAll('.sheet-skill-bonus').forEach(inp => {
    inp.addEventListener('change', e => {
      const idx = Number(e.target.dataset.skillIdx);
      sheet.skills[idx].bonus = parseInt(e.target.value, 10) || 0;
      saveAppStorage();
      renderActiveSheet();
    });
  });

  document.querySelectorAll('.btn-roll-skill').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.rollSkill);
      const sk = sheet.skills[idx];
      const attr = sheet.attributes.find(a => a.id === sk.attr) || { id: sk.attr, name: sk.attr, value: 1 };
      const totalBonus = (Number(sk.training) || 0) + (Number(sk.bonus) || 0);
      rollAttributeOnTable(sheet, attr, totalBonus, `${sk.name} (${attr.id})`);
    });
  });

  document.querySelectorAll('.btn-roll-power').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.rollPower);
      const pwr = sheet.powers[idx];
      rollFormulaOnTable(pwr.formula, pwr.name);
    });
  });

  document.querySelectorAll('[data-remove-power]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.removePower);
      const pwr = sheet.powers[idx];
      if (!pwr) return;
      confirmAction({
        title: t('sheet.removePowerTitle'),
        message: t('confirm.removePowerMessage', { name: pwr.name }),
        confirmLabel: t('common.remove'),
        onConfirm: () => {
          const i = sheet.powers.indexOf(pwr);
          if (i === -1) return;
          sheet.powers.splice(i, 1);
          saveAppStorage();
          renderActiveSheet();
        }
      });
    });
  });

  document.getElementById('sheet-notes-input').addEventListener('input', e => {
    sheet.notes = e.target.value;
    saveAppStorage();
  });

  document.querySelectorAll('.inv-row-header').forEach(header => {
    header.addEventListener('click', () => {
      const idx = header.dataset.toggleInv;
      const detailsEl = document.getElementById(`inv-details-${idx}`);
      const chevEl = document.getElementById(`inv-chevron-${idx}`);
      const isHidden = detailsEl.classList.contains('hidden');
      detailsEl.classList.toggle('hidden');
      chevEl.style.transform = isHidden ? 'rotate(180deg)' : 'rotate(0deg)';
    });
  });

  document.querySelectorAll('.btn-inv-qty').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const idx = Number(btn.dataset.invIdx);
      const delta = Number(btn.dataset.invQty);
      sheet.inventory[idx].qty = Math.max(1, (Number(sheet.inventory[idx].qty) || 1) + delta);
      saveAppStorage();
      renderActiveSheet();
      const detailsEl = document.getElementById(`inv-details-${idx}`);
      const chevEl = document.getElementById(`inv-chevron-${idx}`);
      if (detailsEl) detailsEl.classList.remove('hidden');
      if (chevEl) chevEl.style.transform = 'rotate(180deg)';
    });
  });

  document.querySelectorAll('.btn-edit-inv').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const idx = Number(btn.dataset.editInv);
      openModalCallback('inventory', sheet, idx);
    });
  });

  document.querySelectorAll('.btn-remove-inv').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const idx = Number(btn.dataset.removeInv);
      const item = sheet.inventory[idx];
      if (!item) return;
      confirmAction({
        title: t('sheet.removeInvTitle'),
        message: t('confirm.removeInvMessage', { name: item.name }),
        confirmLabel: t('common.delete'),
        onConfirm: () => {
          const i = sheet.inventory.indexOf(item);
          if (i === -1) return;
          sheet.inventory.splice(i, 1);
          saveAppStorage();
          renderActiveSheet();
          showToast(t('toast.invRemoved'));
        }
      });
    });
  });

  document.getElementById('btn-add-bar').addEventListener('click', () => openModalCallback('bar', sheet));
  document.getElementById('btn-add-attr').addEventListener('click', () => openModalCallback('attr', sheet));
  document.getElementById('btn-add-power').addEventListener('click', () => openModalCallback('power', sheet));
  document.getElementById('btn-add-skill').addEventListener('click', () => openModalCallback('skill', sheet));
  document.getElementById('btn-add-inv').addEventListener('click', () => openModalCallback('inventory', sheet, null));
}
