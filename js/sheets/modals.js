import { showToast, escapeHtml } from '../state.js';
import { saveAppStorage } from '../storage.js';
import { renderActiveSheet } from './renderer.js';
import { getSystemTemplates, getThemeStyle } from './templateLoader.js';
import { t } from '../i18n.js';

let currentModuleContext = null;

const INVENTORY_ICONS = [
  { icon: 'fa-gun', key: 'icons.pistol' },
  { icon: 'fa-khanda', key: 'icons.swordKnife' },
  { icon: 'fa-drumstick-bite', key: 'icons.chickenLeg' },
  { icon: 'fa-kit-medical', key: 'icons.medkit' },
  { icon: 'fa-gears', key: 'icons.scrap' },
  { icon: 'fa-skull', key: 'icons.skull' },
  { icon: 'fa-cross', key: 'icons.cross' },
  { icon: 'fa-fire-flame-curved', key: 'icons.torch' },
  { icon: 'fa-lightbulb', key: 'icons.lantern' },
  { icon: 'fa-box-open', key: 'icons.backpack' },
  { icon: 'fa-shield-halved', key: 'icons.shield' },
  { icon: 'fa-book-skull', key: 'icons.grimoire' }
];

export function renderNewSheetTemplateOptions() {
  const listEl = document.getElementById('new-sheet-template-list');
  if (!listEl) return;

  const templates = getSystemTemplates();
  if (templates.length === 0) {
    listEl.innerHTML = `<p class="text-xs text-slate-400">${escapeHtml(t('modal.templatesEmpty'))}</p>`;
    return;
  }

  listEl.innerHTML = templates.map((tpl, idx) => {
    const style = getThemeStyle(tpl.theme);
    const authorText = tpl.author
      ? `<span class="text-[10px] text-slate-500 ml-1">• ${escapeHtml(t('modal.templateAuthorBy', { author: tpl.author }))}</span>`
      : '';
    return `
      <label class="cursor-pointer block">
        <input type="radio" name="sheet-template" value="${escapeHtml(tpl.id)}" ${idx === 0 ? 'checked' : ''} class="peer hidden" />
        <div class="p-3 rounded-2xl border border-slate-700 bg-slate-900/80 peer-checked:border-amber-500 peer-checked:bg-amber-500/10 transition flex items-start gap-3">
          <div class="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${style.iconBox}">
            <i class="fa-solid ${escapeHtml(tpl.icon || 'fa-scroll')}"></i>
          </div>
          <div class="min-w-0">
            <div class="text-sm font-bold text-white flex items-center flex-wrap">
              <span>${escapeHtml(tpl.name)}</span>
              ${authorText}
            </div>
            <p class="text-[11px] text-slate-400 leading-snug mt-0.5">${escapeHtml(tpl.description || '')}</p>
          </div>
        </div>
      </label>
    `;
  }).join('');
}

export function openAddModuleModal(type, sheet, editIndex = null) {
  currentModuleContext = { type, sheet, editIndex };
  const modal = document.getElementById('modal-add-module');
  const titleEl = document.getElementById('modal-module-title');
  const bodyEl = document.getElementById('modal-module-body');
  const confirmBtn = document.getElementById('btn-confirm-module');
  confirmBtn.textContent = editIndex !== null ? t('modal.module.save') : t('modal.module.add');

  if (type === 'bar') {
    titleEl.textContent = t('modal.bar.titleNew');
    bodyEl.innerHTML = `
      <div>
        <label class="text-xs font-semibold text-slate-300 block mb-1">${escapeHtml(t('modal.bar.nameLabel'))}</label>
        <input type="text" id="mod-bar-label" placeholder="${escapeHtml(t('modal.bar.namePlaceholder'))}" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div>
          <label class="text-xs font-semibold text-slate-300 block mb-1">${escapeHtml(t('modal.bar.maxLabel'))}</label>
          <input type="number" id="mod-bar-max" value="15" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
        </div>
        <div>
          <label class="text-xs font-semibold text-slate-300 block mb-1">${escapeHtml(t('modal.bar.colorLabel'))}</label>
          <input type="color" id="mod-bar-color" value="#10b981" class="w-full h-10 bg-slate-900 border border-slate-700 rounded-xl px-2 py-1 cursor-pointer" />
        </div>
      </div>
    `;
  } else if (type === 'attr') {
    titleEl.textContent = t('modal.attr.titleNew');
    bodyEl.innerHTML = `
      <div class="grid grid-cols-3 gap-2">
        <div>
          <label class="text-xs font-semibold text-slate-300 block mb-1">${escapeHtml(t('modal.attr.idLabel'))}</label>
          <input type="text" id="mod-attr-id" maxlength="4" placeholder="${escapeHtml(t('modal.attr.idPlaceholder'))}" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white uppercase" />
        </div>
        <div class="col-span-2">
          <label class="text-xs font-semibold text-slate-300 block mb-1">${escapeHtml(t('modal.attr.nameLabel'))}</label>
          <input type="text" id="mod-attr-name" placeholder="${escapeHtml(t('modal.attr.namePlaceholder'))}" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
        </div>
      </div>
      <div>
        <label class="text-xs font-semibold text-slate-300 block mb-1">${escapeHtml(t('modal.attr.valueLabel'))}</label>
        <input type="number" id="mod-attr-val" value="1" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
      </div>
    `;
  } else if (type === 'power') {
    titleEl.textContent = t('modal.power.titleNew');
    bodyEl.innerHTML = `
      <div>
        <label class="text-xs font-semibold text-slate-300 block mb-1">${escapeHtml(t('modal.power.nameLabel'))}</label>
        <input type="text" id="mod-pwr-name" placeholder="${escapeHtml(t('modal.power.namePlaceholder'))}" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div>
          <label class="text-xs font-semibold text-slate-300 block mb-1">${escapeHtml(t('modal.power.costLabel'))}</label>
          <input type="text" id="mod-pwr-cost" placeholder="${escapeHtml(t('modal.power.costPlaceholder'))}" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
        </div>
        <div>
          <label class="text-xs font-semibold text-slate-300 block mb-1">${escapeHtml(t('modal.power.formulaLabel'))}</label>
          <input type="text" id="mod-pwr-formula" placeholder="${escapeHtml(t('modal.power.formulaPlaceholder'))}" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
        </div>
      </div>
      <div>
        <label class="text-xs font-semibold text-slate-300 block mb-1">${escapeHtml(t('modal.power.descLabel'))}</label>
        <textarea id="mod-pwr-desc" rows="2" placeholder="${escapeHtml(t('modal.power.descPlaceholder'))}" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"></textarea>
      </div>
    `;
  } else if (type === 'skill') {
    titleEl.textContent = t('modal.skill.titleNew');
    const attrOpts = sheet.attributes.map(a => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.id)} (${escapeHtml(a.name)})</option>`).join('');
    bodyEl.innerHTML = `
      <div>
        <label class="text-xs font-semibold text-slate-300 block mb-1">${escapeHtml(t('modal.skill.nameLabel'))}</label>
        <input type="text" id="mod-sk-name" placeholder="${escapeHtml(t('modal.skill.namePlaceholder'))}" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div>
          <label class="text-xs font-semibold text-slate-300 block mb-1">${escapeHtml(t('modal.skill.attrLabel'))}</label>
          <select id="mod-sk-attr" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white">${attrOpts}</select>
        </div>
        <div>
          <label class="text-xs font-semibold text-slate-300 block mb-1">${escapeHtml(t('modal.skill.bonusLabel'))}</label>
          <input type="number" id="mod-sk-bonus" value="5" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
        </div>
      </div>
    `;
  } else if (type === 'inventory') {
    const existing = editIndex !== null ? sheet.inventory[editIndex] : null;
    titleEl.textContent = existing ? t('modal.inv.titleEdit') : t('modal.inv.titleNew');
    const selectedIcon = existing?.icon || 'fa-box-open';

    const iconPickerHtml = INVENTORY_ICONS.map(ic => `
      <label class="cursor-pointer">
        <input type="radio" name="mod-inv-icon" value="${escapeHtml(ic.icon)}" ${ic.icon === selectedIcon ? 'checked' : ''} class="peer hidden" />
        <div class="p-2 rounded-xl border border-slate-700 bg-slate-900 peer-checked:border-amber-500 peer-checked:bg-amber-500/20 peer-checked:text-amber-300 text-slate-400 flex flex-col items-center justify-center gap-1 transition" title="${escapeHtml(t(ic.key))}">
          <i class="fa-solid ${ic.icon} text-sm"></i>
          <span class="text-[9px] truncate max-w-full">${escapeHtml(t(ic.key))}</span>
        </div>
      </label>
    `).join('');

    bodyEl.innerHTML = `
      <div>
        <label class="text-xs font-semibold text-slate-300 block mb-1.5">${escapeHtml(t('modal.inv.iconLabel'))}</label>
        <div class="grid grid-cols-4 sm:grid-cols-6 gap-1.5">${iconPickerHtml}</div>
      </div>
      <div>
        <label class="text-xs font-semibold text-slate-300 block mb-1">${escapeHtml(t('modal.inv.nameLabel'))}</label>
        <input type="text" id="mod-inv-name" value="${existing ? escapeHtml(existing.name) : ''}" placeholder="${escapeHtml(t('modal.inv.namePlaceholder'))}" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
      </div>
      <div class="grid grid-cols-3 gap-2">
        <div>
          <label class="text-xs font-semibold text-slate-300 block mb-1">${escapeHtml(t('modal.inv.qtyLabel'))}</label>
          <input type="number" id="mod-inv-qty" min="1" value="${escapeHtml(existing ? existing.qty : 1)}" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
        </div>
        <div class="col-span-2">
          <label class="text-xs font-semibold text-slate-300 block mb-1">${escapeHtml(t('modal.inv.slotsLabel'))}</label>
          <input type="text" id="mod-inv-slots" value="${existing ? escapeHtml(existing.slots) : ''}" placeholder="${escapeHtml(t('modal.inv.slotsPlaceholder'))}" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
        </div>
      </div>
      <div>
        <label class="text-xs font-semibold text-slate-300 block mb-1">${escapeHtml(t('modal.inv.descLabel'))}</label>
        <textarea id="mod-inv-desc" rows="3" placeholder="${escapeHtml(t('modal.inv.descPlaceholder'))}" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white">${existing ? escapeHtml(existing.description) : ''}</textarea>
      </div>
    `;
  }

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

export function closeAddModuleModal() {
  const modal = document.getElementById('modal-add-module');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  currentModuleContext = null;
}

export function setupModuleModalEvents() {
  document.getElementById('btn-confirm-module').addEventListener('click', () => {
    if (!currentModuleContext) return;
    const { type, sheet, editIndex } = currentModuleContext;

    if (type === 'bar') {
      const label = document.getElementById('mod-bar-label').value.trim() || t('modal.defaults.barLabel');
      const max = parseInt(document.getElementById('mod-bar-max').value, 10) || 10;
      const color = document.getElementById('mod-bar-color').value || '#10b981';
      sheet.bars.push({ id: 'bar_' + Date.now(), label, current: max, max, color });
    } else if (type === 'attr') {
      const id = (document.getElementById('mod-attr-id').value.trim() || 'ATR').toUpperCase();
      const name = document.getElementById('mod-attr-name').value.trim() || id;
      const value = parseInt(document.getElementById('mod-attr-val').value, 10) || 0;
      sheet.attributes.push({ id, name, value });
    } else if (type === 'power') {
      const name = document.getElementById('mod-pwr-name').value.trim() || t('modal.defaults.powerName');
      const cost = document.getElementById('mod-pwr-cost').value.trim();
      const formula = document.getElementById('mod-pwr-formula').value.trim();
      const description = document.getElementById('mod-pwr-desc').value.trim();
      sheet.powers.push({ id: 'pwr_' + Date.now(), name, cost, formula, description });
    } else if (type === 'skill') {
      const name = document.getElementById('mod-sk-name').value.trim() || t('modal.defaults.skillName');
      const attr = document.getElementById('mod-sk-attr').value || (sheet.attributes[0]?.id || 'INT');
      const bonus = parseInt(document.getElementById('mod-sk-bonus').value, 10) || 0;
      sheet.skills.push({ name, attr, training: 0, bonus });
    } else if (type === 'inventory') {
      const icon = document.querySelector('input[name="mod-inv-icon"]:checked')?.value || 'fa-box-open';
      const name = document.getElementById('mod-inv-name').value.trim() || t('modal.defaults.invName');
      const qty = Math.max(1, parseInt(document.getElementById('mod-inv-qty').value, 10) || 1);
      const slots = document.getElementById('mod-inv-slots').value.trim();
      const description = document.getElementById('mod-inv-desc').value.trim();

      if (editIndex !== null && sheet.inventory[editIndex]) {
        sheet.inventory[editIndex] = { ...sheet.inventory[editIndex], icon, name, qty, slots, description };
      } else {
        sheet.inventory.push({ id: 'inv_' + Date.now(), icon, name, qty, slots, description });
      }
    }

    saveAppStorage();
    renderActiveSheet();
    if (type === 'inventory' && editIndex !== null) {
      const detailsEl = document.getElementById(`inv-details-${editIndex}`);
      const chevEl = document.getElementById(`inv-chevron-${editIndex}`);
      if (detailsEl) detailsEl.classList.remove('hidden');
      if (chevEl) chevEl.style.transform = 'rotate(180deg)';
    }
    closeAddModuleModal();
    showToast(editIndex !== null ? t('toast.itemUpdated') : t('toast.itemAdded'));
  });

  document.getElementById('btn-close-module-modal').addEventListener('click', closeAddModuleModal);
  document.getElementById('btn-cancel-module').addEventListener('click', closeAddModuleModal);
}
