import { showToast, escapeHtml } from '../state.js';
import { saveAppStorage } from '../storage.js';
import { renderActiveSheet } from './renderer.js';
import { getSystemTemplates, getThemeStyle } from './templateLoader.js';

let currentModuleContext = null;

const INVENTORY_ICONS = [
  { icon: 'fa-gun', label: 'Pistola' },
  { icon: 'fa-khanda', label: 'Espada / Faca' },
  { icon: 'fa-drumstick-bite', label: 'Coxa de Frango' },
  { icon: 'fa-kit-medical', label: 'Kit Médico' },
  { icon: 'fa-gears', label: 'Sucata / Engren.' },
  { icon: 'fa-skull', label: 'Caveira' },
  { icon: 'fa-cross', label: 'Cruz' },
  { icon: 'fa-fire-flame-curved', label: 'Tocha' },
  { icon: 'fa-lightbulb', label: 'Lanterna' },
  { icon: 'fa-box-open', label: 'Mochila / Caixa' },
  { icon: 'fa-shield-halved', label: 'Escudo / Colete' },
  { icon: 'fa-book-skull', label: 'Grimório' }
];

export function renderNewSheetTemplateOptions() {
  const listEl = document.getElementById('new-sheet-template-list');
  if (!listEl) return;

  const templates = getSystemTemplates();
  if (templates.length === 0) {
    listEl.innerHTML = `<p class="text-xs text-slate-400">Nenhum template carregado.</p>`;
    return;
  }

  listEl.innerHTML = templates.map((tpl, idx) => {
    const style = getThemeStyle(tpl.theme);
    const authorText = tpl.author ? `<span class="text-[10px] text-slate-500 ml-1">• por ${escapeHtml(tpl.author)}</span>` : '';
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
  confirmBtn.textContent = editIndex !== null ? 'Salvar Alterações' : 'Adicionar';

  if (type === 'bar') {
    titleEl.textContent = 'Nova Barra de Status';
    bodyEl.innerHTML = `
      <div>
        <label class="text-xs font-semibold text-slate-300 block mb-1">Nome da Barra</label>
        <input type="text" id="mod-bar-label" placeholder="Ex: Mana, Fôlego, Munição..." class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div>
          <label class="text-xs font-semibold text-slate-300 block mb-1">Valor Máximo</label>
          <input type="number" id="mod-bar-max" value="15" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
        </div>
        <div>
          <label class="text-xs font-semibold text-slate-300 block mb-1">Cor da Barra</label>
          <input type="color" id="mod-bar-color" value="#10b981" class="w-full h-10 bg-slate-900 border border-slate-700 rounded-xl px-2 py-1 cursor-pointer" />
        </div>
      </div>
    `;
  } else if (type === 'attr') {
    titleEl.textContent = 'Novo Atributo';
    bodyEl.innerHTML = `
      <div class="grid grid-cols-3 gap-2">
        <div>
          <label class="text-xs font-semibold text-slate-300 block mb-1">Sigla</label>
          <input type="text" id="mod-attr-id" maxlength="4" placeholder="Ex: SOR" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white uppercase" />
        </div>
        <div class="col-span-2">
          <label class="text-xs font-semibold text-slate-300 block mb-1">Nome Completo</label>
          <input type="text" id="mod-attr-name" placeholder="Ex: Sorte" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
        </div>
      </div>
      <div>
        <label class="text-xs font-semibold text-slate-300 block mb-1">Valor Inicial</label>
        <input type="number" id="mod-attr-val" value="1" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
      </div>
    `;
  } else if (type === 'power') {
    titleEl.textContent = 'Novo Poder, Ritual ou Ataque';
    bodyEl.innerHTML = `
      <div>
        <label class="text-xs font-semibold text-slate-300 block mb-1">Nome</label>
        <input type="text" id="mod-pwr-name" placeholder="Ex: Eletrocussão, Revólver..." class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div>
          <label class="text-xs font-semibold text-slate-300 block mb-1">Custo / Tipo</label>
          <input type="text" id="mod-pwr-cost" placeholder="Ex: 2 PE, Ação Padrão" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
        </div>
        <div>
          <label class="text-xs font-semibold text-slate-300 block mb-1">Fórmula de Dado (Opcional)</label>
          <input type="text" id="mod-pwr-formula" placeholder="Ex: 3d6+2" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
        </div>
      </div>
      <div>
        <label class="text-xs font-semibold text-slate-300 block mb-1">Descrição / Efeito</label>
        <textarea id="mod-pwr-desc" rows="2" placeholder="Descreva os efeitos..." class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"></textarea>
      </div>
    `;
  } else if (type === 'skill') {
    titleEl.textContent = 'Nova Perícia';
    const attrOpts = sheet.attributes.map(a => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.id)} (${escapeHtml(a.name)})</option>`).join('');
    bodyEl.innerHTML = `
      <div>
        <label class="text-xs font-semibold text-slate-300 block mb-1">Nome da Perícia</label>
        <input type="text" id="mod-sk-name" placeholder="Ex: Arcanismo, Condução..." class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div>
          <label class="text-xs font-semibold text-slate-300 block mb-1">Atributo Base</label>
          <select id="mod-sk-attr" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white">${attrOpts}</select>
        </div>
        <div>
          <label class="text-xs font-semibold text-slate-300 block mb-1">Bônus Inicial</label>
          <input type="number" id="mod-sk-bonus" value="5" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
        </div>
      </div>
    `;
  } else if (type === 'inventory') {
    const existing = editIndex !== null ? sheet.inventory[editIndex] : null;
    titleEl.textContent = existing ? 'Editar Item do Inventário' : 'Novo Item no Inventário';
    const selectedIcon = existing?.icon || 'fa-box-open';

    const iconPickerHtml = INVENTORY_ICONS.map(ic => `
      <label class="cursor-pointer">
        <input type="radio" name="mod-inv-icon" value="${escapeHtml(ic.icon)}" ${ic.icon === selectedIcon ? 'checked' : ''} class="peer hidden" />
        <div class="p-2 rounded-xl border border-slate-700 bg-slate-900 peer-checked:border-amber-500 peer-checked:bg-amber-500/20 peer-checked:text-amber-300 text-slate-400 flex flex-col items-center justify-center gap-1 transition" title="${ic.label}">
          <i class="fa-solid ${ic.icon} text-sm"></i>
          <span class="text-[9px] truncate max-w-full">${ic.label}</span>
        </div>
      </label>
    `).join('');

    bodyEl.innerHTML = `
      <div>
        <label class="text-xs font-semibold text-slate-300 block mb-1.5">Ícone do Item</label>
        <div class="grid grid-cols-4 sm:grid-cols-6 gap-1.5">${iconPickerHtml}</div>
      </div>
      <div>
        <label class="text-xs font-semibold text-slate-300 block mb-1">Nome do Item</label>
        <input type="text" id="mod-inv-name" value="${existing ? escapeHtml(existing.name) : ''}" placeholder="Ex: Pistola 9mm, Pé de Cabra, Amuleto..." class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
      </div>
      <div class="grid grid-cols-3 gap-2">
        <div>
          <label class="text-xs font-semibold text-slate-300 block mb-1">Quantidade</label>
          <input type="number" id="mod-inv-qty" min="1" value="${escapeHtml(existing ? existing.qty : 1)}" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
        </div>
        <div class="col-span-2">
          <label class="text-xs font-semibold text-slate-300 block mb-1">Espaço / Categoria / Peso</label>
          <input type="text" id="mod-inv-slots" value="${existing ? escapeHtml(existing.slots) : ''}" placeholder="Ex: 1 Espaço • Cat. I" class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" />
        </div>
      </div>
      <div>
        <label class="text-xs font-semibold text-slate-300 block mb-1">Detalhes / Descrição</label>
        <textarea id="mod-inv-desc" rows="3" placeholder="Efeitos, munição, regras ou aparência..." class="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white">${existing ? escapeHtml(existing.description) : ''}</textarea>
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
      const label = document.getElementById('mod-bar-label').value.trim() || 'Recurso';
      const max = parseInt(document.getElementById('mod-bar-max').value, 10) || 10;
      const color = document.getElementById('mod-bar-color').value || '#10b981';
      sheet.bars.push({ id: 'bar_' + Date.now(), label, current: max, max, color });
    } else if (type === 'attr') {
      const id = (document.getElementById('mod-attr-id').value.trim() || 'ATR').toUpperCase();
      const name = document.getElementById('mod-attr-name').value.trim() || id;
      const value = parseInt(document.getElementById('mod-attr-val').value, 10) || 0;
      sheet.attributes.push({ id, name, value });
    } else if (type === 'power') {
      const name = document.getElementById('mod-pwr-name').value.trim() || 'Habilidade';
      const cost = document.getElementById('mod-pwr-cost').value.trim();
      const formula = document.getElementById('mod-pwr-formula').value.trim();
      const description = document.getElementById('mod-pwr-desc').value.trim();
      sheet.powers.push({ id: 'pwr_' + Date.now(), name, cost, formula, description });
    } else if (type === 'skill') {
      const name = document.getElementById('mod-sk-name').value.trim() || 'Perícia';
      const attr = document.getElementById('mod-sk-attr').value || (sheet.attributes[0]?.id || 'INT');
      const bonus = parseInt(document.getElementById('mod-sk-bonus').value, 10) || 0;
      sheet.skills.push({ name, attr, training: 0, bonus });
    } else if (type === 'inventory') {
      const icon = document.querySelector('input[name="mod-inv-icon"]:checked')?.value || 'fa-box-open';
      const name = document.getElementById('mod-inv-name').value.trim() || 'Item sem nome';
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
    showToast(editIndex !== null ? 'Item atualizado!' : 'Adicionado à ficha!');
  });

  document.getElementById('btn-close-module-modal').addEventListener('click', closeAddModuleModal);
  document.getElementById('btn-cancel-module').addEventListener('click', closeAddModuleModal);
}
