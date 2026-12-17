/**
 * Carregador declarativo de templates de sistemas de RPG.
 * Lê `templates/registry.json` e carrega cada arquivo JSON listado.
 */
import { t } from '../i18n.js';

let loadedTemplates = [];
let templatesById = new Map();

const THEME_STYLES = {
  purple: {
    badge: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    iconBox: 'bg-purple-900/60 border-purple-500/40 text-purple-300'
  },
  emerald: {
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    iconBox: 'bg-emerald-900/60 border-emerald-500/40 text-emerald-300'
  },
  amber: {
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    iconBox: 'bg-amber-900/60 border-amber-500/40 text-amber-300'
  },
  sky: {
    badge: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    iconBox: 'bg-sky-900/60 border-sky-500/40 text-sky-300'
  },
  rose: {
    badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    iconBox: 'bg-rose-900/60 border-rose-500/40 text-rose-300'
  }
};

export function getThemeStyle(themeName) {
  return THEME_STYLES[themeName] || THEME_STYLES.emerald;
}

export async function loadSystemTemplates() {
  try {
    const regRes = await fetch('./templates/registry.json');
    if (!regRes.ok) throw new Error('Falha ao carregar templates/registry.json');
    const registry = await regRes.json();

    const paths = Array.isArray(registry.systems) ? registry.systems : [];
    const settled = await Promise.allSettled(
      paths.map(async path => {
        const res = await fetch(path);
        if (!res.ok) throw new Error(`Falha ao carregar template: ${path}`);
        return res.json();
      })
    );

    const results = [];
    settled.forEach((item, idx) => {
      if (item.status === 'fulfilled') {
        results.push(item.value);
      } else {
        console.warn(`Template ignorado (${paths[idx]}):`, item.reason);
      }
    });

    loadedTemplates = results;
    templatesById = new Map(results.map(tpl => [tpl.id, tpl]));
  } catch (err) {
    console.warn('Erro ao carregar templates externos:', err);
  }

  return loadedTemplates;
}

export function getSystemTemplates() {
  return loadedTemplates;
}

/**
 * Resolve o template de um sistema. IDs desconhecidos/ausentes caem no
 * template genérico (`generic`), preservando o comportamento original
 * "não-ordem ⇒ Sistema Livre" em vez de cair no primeiro template da lista.
 */
export function getSystemTemplate(systemId) {
  return templatesById.get(systemId) || templatesById.get('generic') || null;
}

/**
 * Cria uma nova ficha a partir de um template JSON carregado.
 * @param {string} templateId ID do sistema (ex: 'ordem', 'generic')
 * @param {string} name Nome do personagem/agente
 * @param {string} campaignId ID da campanha vinculada
 */
export function createSheetFromTemplate(templateId, name, campaignId) {
  // Match exato: um ID desconhecido não deve herdar o `defaultSheet` do
  // template genérico — cai no fallback estruturado abaixo.
  const tpl = templatesById.get(templateId);
  if (!tpl || !tpl.defaultSheet) {
    return {
      id: 'sheet_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      campaignId,
      system: templateId || 'generic',
      name,
      subtitle: t('defaults.subtitle'),
      details: [],
      bars: [{ id: 'hp', label: t('defaults.hpLabel'), current: 20, max: 20, color: '#ef4444' }],
      attributes: [{ id: 'ATR', name: t('defaults.attrName'), value: 1 }],
      skills: [],
      powers: [],
      inventory: [],
      notes: ''
    };
  }

  const base = JSON.parse(JSON.stringify(tpl.defaultSheet));
  return {
    id: 'sheet_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    campaignId,
    system: tpl.id,
    name,
    subtitle: base.subtitle || tpl.name,
    details: base.details || [],
    bars: base.bars || [],
    attributes: base.attributes || [],
    skills: base.skills || [],
    powers: base.powers || [],
    inventory: base.inventory || [],
    notes: base.notes || ''
  };
}
