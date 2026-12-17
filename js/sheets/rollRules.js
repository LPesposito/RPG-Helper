/**
 * Regras de rolagem declarativas, sem dependência de DOM/3D.
 * Separadas de `rollEngine.js` para que possam ser carregadas e testadas
 * direto em Node (`node scripts/test.js`).
 */
import { getSystemTemplate } from './templateLoader.js';
import { t } from '../i18n.js';

/** Resolve a regra de rolagem (`rollRule`) do sistema da ficha. */
export function resolveRollRule(sheet) {
  const tpl = getSystemTemplate(sheet.system);
  if (tpl && tpl.rollRule) return tpl.rollRule;
  return sheet.system === 'ordem' ? 'dice_pool_d20' : 'd20_plus_mod';
}

/** Rótulo mostrado no botão de rolagem — deve espelhar o que é rolado de fato. */
export function getAttributeRollHint(sheet, attr) {
  const rule = resolveRollRule(sheet);
  const val = Number(attr.value) || 0;

  if (rule === 'dice_pool_d20') {
    return val <= 0 ? t('hint.d20Lower') : t('hint.d20Higher', { n: val });
  }
  if (rule === 'd100_under') {
    return `1d100 (≤ ${val})`;
  }
  if (rule === 'dice_pool_d6') {
    // Mesmo clamp usado na rolagem, para o rótulo não prometer mais dados do que são rolados.
    const hintQty = Math.min(15, Math.max(1, val));
    return `${hintQty}d6`;
  }
  return `1d20${val >= 0 ? '+' + val : val}`;
}
