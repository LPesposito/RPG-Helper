import { state } from '../state.js';
import { triggerRoll } from '../dice3d/roller.js';
import { resolveRollRule, getAttributeRollHint } from './rollRules.js';
import { t } from '../i18n.js';

// Reexporta as regras puras para que os consumidores continuem importando de cá.
export { resolveRollRule, getAttributeRollHint };

let syncControlsCallback = () => {};

export function registerRollEngineSync(fn) {
  syncControlsCallback = fn;
}

/** Executa rolagem de atributo ou perícia seguindo a regra declarada no template do sistema */
export function rollAttributeOnTable(sheet, attr, extraModifier, label) {
  const rule = resolveRollRule(sheet);
  const val = Number(attr.value) || 0;

  if (rule === 'dice_pool_d20') {
    const isZeroOrNeg = val <= 0;
    const qty = isZeroOrNeg ? 2 : Math.min(10, val);
    const mode = isZeroOrNeg ? 'disadvantage' : 'advantage';

    state.dieType = 'd20';
    state.quantity = qty;
    state.rollMode = mode;
    state.modifier = extraModifier;
    syncControlsCallback();

    triggerRoll({
      dieType: 'd20',
      quantity: qty,
      mode,
      modifier: extraModifier,
      customLabel: `${label} ${extraModifier ? (extraModifier > 0 ? '+' + extraModifier : extraModifier) : ''}`.trim()
    });
    return;
  }

  if (rule === 'd100_under') {
    state.dieType = 'd100';
    state.quantity = 1;
    state.rollMode = 'normal';
    state.modifier = 0;
    syncControlsCallback();

    const target = val + extraModifier;
    triggerRoll({
      dieType: 'd100',
      quantity: 1,
      mode: 'normal',
      modifier: 0,
      customLabel: `${label} ${t('rollEngine.target', { target })}`
    });
    return;
  }

  if (rule === 'dice_pool_d6') {
    const qty = Math.min(15, Math.max(1, val));
    state.dieType = 'd6';
    state.quantity = qty;
    state.rollMode = 'normal';
    state.modifier = extraModifier;
    syncControlsCallback();

    triggerRoll({
      dieType: 'd6',
      quantity: qty,
      mode: 'normal',
      modifier: extraModifier,
      customLabel: `${label} (${qty}d6${extraModifier ? (extraModifier > 0 ? '+' + extraModifier : extraModifier) : ''})`
    });
    return;
  }

  // Padrão: d20_plus_mod
  const totalMod = val + extraModifier;
  state.dieType = 'd20';
  state.quantity = 1;
  state.rollMode = 'normal';
  state.modifier = totalMod;
  syncControlsCallback();

  triggerRoll({
    dieType: 'd20',
    quantity: 1,
    mode: 'normal',
    modifier: totalMod,
    customLabel: `${label} (${totalMod >= 0 ? '+' + totalMod : totalMod})`
  });
}
