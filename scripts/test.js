/**
 * Testes do RPG Helper 3D — roda em Node puro, sem dependências.
 *
 *   node scripts/test.js
 *
 * Cobre os comportamentos críticos da arquitetura declarativa:
 *  - carregamento dos templates de sistema e fallback para o template genérico;
 *  - paridade dos graus de treinamento com a documentação;
 *  - rótulo de rolagem espelhando a quantidade realmente rolada;
 *  - fonte dos rótulos das faces do D20 cabendo no triângulo inscrito;
 *  - modal de confirmação antes de apagar ficha, remover campo ou item;
 *  - barra de status com o nome acima dos números (sem truncate);
 *  - i18n: paridade pt-BR/en/es, interpolação, persistência e idiomas inválidos;
 *  - README voltado ao usuário (sem tutoriais de deploy, com uso/salvamento local);
 *  - auditoria dos critérios: salvamento local, responsividade e idiomas;
 *  - `scripts/verify.js` detectando regressões reais (e não passando em vazio).
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..');

let passed = 0;
let failed = 0;
const failures = [];

function assert(name, condition, detail) {
  if (condition) {
    passed += 1;
    console.log(`  ok   ${name}`);
  } else {
    failed += 1;
    failures.push(name);
    console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

function assertEqual(name, actual, expected) {
  assert(name, actual === expected, `expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}

/** Substitui o `fetch` global por um leitor de arquivos locais (templates são servidos via HTTP no app). */
function stubFetch(files) {
  globalThis.fetch = async (target) => {
    const rel = String(target).replace(/^\.\//, '');
    const content = files[rel];
    if (content === undefined) {
      return { ok: false, status: 404, json: async () => { throw new Error(`not found: ${rel}`); } };
    }
    return {
      ok: true,
      status: 200,
      json: async () => (typeof content === 'string' ? JSON.parse(content) : content)
    };
  };
}

function readLocalTemplates() {
  const files = {};
  const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'templates/registry.json'), 'utf8'));
  files['templates/registry.json'] = registry;
  for (const sysPath of registry.systems) {
    files[sysPath.replace(/^\.\//, '')] = fs.readFileSync(path.join(ROOT, sysPath), 'utf8');
  }
  return files;
}

async function main() {
  const templateLoader = await import(pathToFileURL(path.join(ROOT, 'js/sheets/templateLoader.js')).href);
  const rollRules = await import(pathToFileURL(path.join(ROOT, 'js/sheets/rollRules.js')).href);
  const {
    loadSystemTemplates,
    getSystemTemplates,
    getSystemTemplate,
    createSheetFromTemplate
  } = templateLoader;
  const { resolveRollRule, getAttributeRollHint } = rollRules;

  // ---------------------------------------------------------------- templates
  console.log('templates declarativos');
  stubFetch(readLocalTemplates());
  const loaded = await loadSystemTemplates();

  assertEqual('carrega os 2 sistemas do registry', loaded.length, 2);
  assert('getSystemTemplate("ordem") devolve o template de Ordem',
    getSystemTemplate('ordem')?.id === 'ordem', `got ${getSystemTemplate('ordem')?.id}`);
  assert('id de sistema desconhecido cai no template genérico (e não no primeiro da lista)',
    getSystemTemplate('sistema-inexistente')?.id === 'generic',
    `got ${getSystemTemplate('sistema-inexistente')?.id}`);
  assert('id de sistema ausente cai no template genérico',
    getSystemTemplate(undefined)?.id === 'generic', `got ${getSystemTemplate(undefined)?.id}`);
  assert('createSheetFromTemplate mantém o id exato de sistemas desconhecidos',
    createSheetFromTemplate('sistema-inexistente', 'Teste', 'camp1').system === 'sistema-inexistente');

  const generic = JSON.parse(fs.readFileSync(path.join(ROOT, 'templates/systems/sistema-livre.json'), 'utf8'));
  const ordem = JSON.parse(fs.readFileSync(path.join(ROOT, 'templates/systems/ordem-paranormal.json'), 'utf8'));
  assertEqual('sistema-livre mantém os graus documentados (+0/+5/+10/+15)',
    generic.trainingOptions.map(o => o.value).join(','), '0,5,10,15');
  assertEqual('ordem mantém os graus documentados (+0/+5/+10/+15)',
    ordem.trainingOptions.map(o => o.value).join(','), '0,5,10,15');

  // ---------------------------------------------------------------- regras
  console.log('regras de rolagem');
  assertEqual('sistema desconhecido usa d20_plus_mod (semântica original "não-ordem")',
    resolveRollRule({ system: 'sistema-inexistente' }), 'd20_plus_mod');
  assertEqual('ordem usa dice_pool_d20',
    resolveRollRule({ system: 'ordem' }), 'dice_pool_d20');
  assertEqual('hint de d20_plus_mod reflete o modificador',
    getAttributeRollHint({ system: 'generic' }, { value: -2 }), '1d20-2');

  // Servir apenas um sistema sintético com pool de d6, para testar o clamp.
  stubFetch({
    'templates/registry.json': { systems: ['./templates/systems/_test-d6.json'] },
    'templates/systems/_test-d6.json': {
      id: 'test-d6',
      name: 'Teste d6',
      rollRule: 'dice_pool_d6',
      trainingOptions: [{ label: '+0', shortLabel: '+0', value: 0 }],
      defaultSheet: { bars: [], attributes: [], skills: [], powers: [], inventory: [] }
    }
  });
  await loadSystemTemplates();

  assertEqual('hint de dice_pool_d6 aplica o mesmo clamp da rolagem (20 -> 15d6)',
    getAttributeRollHint({ system: 'test-d6' }, { value: 20 }), '15d6');
  assertEqual('hint de dice_pool_d6 nunca promete menos de 1d6',
    getAttributeRollHint({ system: 'test-d6' }, { value: 0 }), '1d6');
  assertEqual('hint de dice_pool_d6 mantém a quantidade quando dentro do limite',
    getAttributeRollHint({ system: 'test-d6' }, { value: 7 }), '7d6');

  // ------------------------------------------------- texturas das faces (D20)
  console.log('texturas das faces (D20 encolhe rótulos de 2 dígitos)');
  const polyhedra = await import(pathToFileURL(path.join(ROOT, 'js/dice3d/polyhedra.js')).href);
  const TEXTURE_SIZE = 256;
  const D20_MAX_TEXT_WIDTH = TEXTURE_SIZE * 0.34;
  // Métricas aproximadas da Inter 900 (dígitos proporcionais: '1' é mais estreito).
  const DIGIT_WIDTH = { '0': 0.62, '1': 0.5, '2': 0.6, '3': 0.6, '4': 0.64, '5': 0.6, '6': 0.62, '7': 0.56, '8': 0.62, '9': 0.62 };
  const measureLabel = (text, fontSize) => [...text].reduce((sum, ch) => sum + (DIGIT_WIDTH[ch] ?? 0.6) * fontSize, 0);

  const makeFakeCtx = () => {
    const ctx = {
      font: '',
      fillTextCalls: [],
      createRadialGradient: () => ({ addColorStop() {} }),
      fillRect() {},
      strokeRect() {},
      save() {},
      restore() {},
      translate() {},
      beginPath() {},
      moveTo() {},
      lineTo() {},
      closePath() {},
      fill() {},
      measureText(text) {
        const px = Number(/(\d+(?:\.\d+)?)px/.exec(ctx.font)?.[1] || 10);
        return { width: measureLabel(text, px) };
      },
      fillText(text) {
        const px = Number(/(\d+(?:\.\d+)?)px/.exec(ctx.font)?.[1] || NaN);
        ctx.fillTextCalls.push({ text, fontSize: px });
      }
    };
    return ctx;
  };

  const renderFaceLabel = (label, triangularFace) => {
    const ctx = makeFakeCtx();
    globalThis.document = {
      createElement: () => ({ width: 0, height: 0, getContext: () => ctx })
    };
    globalThis.THREE = {
      CanvasTexture: class { constructor(canvas) { this.canvas = canvas; } }
    };
    polyhedra.createFaceTexture(label, '#e11d48', false, triangularFace);
    const call = ctx.fillTextCalls[0];
    return { ...call, width: measureLabel(call.text, call.fontSize) };
  };

  const d20_20 = renderFaceLabel('20', true);
  assert('D20: rótulo de 2 dígitos encolhe para caber na face triangular (<= 34% da textura)',
    d20_20.fontSize < 102 && d20_20.width <= D20_MAX_TEXT_WIDTH,
    `fontSize ${d20_20.fontSize}, width ${d20_20.width.toFixed(1)} (max ${D20_MAX_TEXT_WIDTH.toFixed(2)})`);
  const d20_7 = renderFaceLabel('7', true);
  assert('D20: rótulo de 1 dígito permanece em 102px',
    d20_7.fontSize === 102 && d20_7.width <= D20_MAX_TEXT_WIDTH,
    `fontSize ${d20_7.fontSize}`);
  const d20_100 = renderFaceLabel('100', true);
  assert('face triangular: rótulo de 3 dígitos também encolhe e cabe',
    d20_100.fontSize < 78 && d20_100.width <= D20_MAX_TEXT_WIDTH,
    `fontSize ${d20_100.fontSize}, width ${d20_100.width.toFixed(1)}`);
  const wide_20 = renderFaceLabel('20', false);
  assert('face larga (D10/D12/D100): rótulo de 2 dígitos mantém os 102px originais',
    wide_20.fontSize === 102,
    `fontSize ${wide_20.fontSize}`);
  const wide_100 = renderFaceLabel('100', false);
  assert('face larga (D100): rótulo de 3 dígitos mantém os 78px originais',
    wide_100.fontSize === 78,
    `fontSize ${wide_100.fontSize}`);

  const rollerSrc = fs.readFileSync(path.join(ROOT, 'js/dice3d/roller.js'), 'utf8');
  assert('createSingleDie marca apenas d4/d8/d20 como face triangular',
    /const triangularFace = type === 'd4' \|\| type === 'd8' \|\| type === 'd20'/.test(rollerSrc) &&
    /createFaceTexture\(String\(fn\.value\), colorHex, isD4, triangularFace\)/.test(rollerSrc));

  // ---------------------------------------------- confirmação destrutiva
  console.log('confirmação de ações destrutivas');
  const makeConfirmTestDom = (omitId = null) => {
    const elements = {};
    const makeEl = () => {
      const listeners = {};
      const classes = new Set(['hidden']);
      return {
        textContent: '',
        focused: false,
        classList: {
          add: (...names) => names.forEach(n => classes.add(n)),
          remove: (...names) => names.forEach(n => classes.delete(n)),
          contains: name => classes.has(name)
        },
        focus() { this.focused = true; },
        addEventListener(type, fn) { (listeners[type] || (listeners[type] = [])).push(fn); },
        fire(type, event = {}) { (listeners[type] || []).forEach(fn => fn({ target: null, ...event })); }
      };
    };
    const ids = ['modal-confirm', 'modal-confirm-title', 'modal-confirm-message', 'modal-confirm-ok', 'modal-confirm-cancel', 'modal-confirm-close'];
    for (const id of ids) if (id !== omitId) elements[id] = makeEl();
    const docListeners = {};
    globalThis.document = {
      activeElement: null,
      title: '',
      documentElement: { lang: '' },
      querySelectorAll: () => [],
      getElementById: id => elements[id] || null,
      addEventListener(type, fn) { (docListeners[type] || (docListeners[type] = [])).push(fn); }
    };
    return {
      el: id => elements[id],
      pressKey(key) { (docListeners.keydown || []).forEach(fn => fn({ key })); }
    };
  };
  let confirmCase = 0;
  const freshConfirm = () => import(pathToFileURL(path.join(ROOT, 'js/confirm.js')).href + `?case=${++confirmCase}`);
  const warnings = [];
  const originalWarn = console.warn;
  console.warn = (...args) => warnings.push(args.join(' '));
  try {
    {
      const dom = makeConfirmTestDom();
      const { confirmAction } = await freshConfirm();
      let confirmed = 0;
      confirmAction({ title: 'Excluir Ficha', message: 'Tem certeza?', confirmLabel: 'Excluir', onConfirm: () => { confirmed += 1; } });
      const modal = dom.el('modal-confirm');
      assert('confirmAction abre o modal com título, mensagem, rótulo e foco em Cancelar',
        !modal.classList.contains('hidden') && modal.classList.contains('flex') &&
        dom.el('modal-confirm-title').textContent === 'Excluir Ficha' &&
        dom.el('modal-confirm-message').textContent === 'Tem certeza?' &&
        dom.el('modal-confirm-ok').textContent === 'Excluir' &&
        dom.el('modal-confirm-cancel').focused === true);
      dom.el('modal-confirm-cancel').fire('click');
      assert('Cancelar fecha o modal sem executar a ação destrutiva',
        modal.classList.contains('hidden') && confirmed === 0);
    }
    {
      const dom = makeConfirmTestDom();
      const { confirmAction } = await freshConfirm();
      let confirmed = 0;
      confirmAction({ title: 'Excluir', message: 'msg', onConfirm: () => { confirmed += 1; } });
      dom.el('modal-confirm-ok').fire('click');
      dom.el('modal-confirm-ok').fire('click');
      assert('OK fecha o modal e executa a ação exatamente uma vez',
        dom.el('modal-confirm').classList.contains('hidden') && confirmed === 1);
    }
    {
      const dom = makeConfirmTestDom();
      const { confirmAction } = await freshConfirm();
      let confirmed = 0;
      confirmAction({ title: 'Excluir', message: 'msg', onConfirm: () => { confirmed += 1; } });
      dom.pressKey('Escape');
      assert('Escape fecha o modal sem executar a ação',
        dom.el('modal-confirm').classList.contains('hidden') && confirmed === 0);
    }
    {
      const dom = makeConfirmTestDom();
      const { confirmAction } = await freshConfirm();
      let confirmed = 0;
      confirmAction({ title: 'Excluir', message: 'msg', onConfirm: () => { confirmed += 1; } });
      dom.el('modal-confirm').fire('click', { target: dom.el('modal-confirm-title') });
      const stayedOpen = !dom.el('modal-confirm').classList.contains('hidden');
      dom.el('modal-confirm').fire('click', { target: dom.el('modal-confirm') });
      assert('clique no conteúdo não fecha; clique no backdrop fecha sem executar',
        stayedOpen && dom.el('modal-confirm').classList.contains('hidden') && confirmed === 0);
    }
    {
      makeConfirmTestDom('modal-confirm');
      const { confirmAction } = await freshConfirm();
      let confirmed = 0;
      warnings.length = 0;
      confirmAction({ title: 'Excluir', message: 'msg', onConfirm: () => { confirmed += 1; } });
      assert('sem #modal-confirm no DOM a ação destrutiva é cancelada (fail-safe)',
        confirmed === 0 && warnings.some(w => /ausente/.test(w)));
    }
    {
      const dom = makeConfirmTestDom('modal-confirm-ok');
      const { confirmAction } = await freshConfirm();
      let confirmed = 0;
      warnings.length = 0;
      confirmAction({ title: 'Excluir', message: 'msg', onConfirm: () => { confirmed += 1; } });
      confirmAction({ title: 'Excluir', message: 'msg', onConfirm: () => { confirmed += 1; } });
      assert('markup parcial do modal cancela a ação sem travar o modal',
        confirmed === 0 && dom.el('modal-confirm').classList.contains('hidden') &&
        warnings.filter(w => /incompleto/.test(w)).length === 2);
    }
    {
      const dom = makeConfirmTestDom();
      const { confirmAction } = await freshConfirm();
      confirmAction({ title: 'Excluir', message: 'msg', confirmLabel: '', onConfirm: () => {} });
      assert('confirmLabel vazio usa o rótulo padrão Remover',
        dom.el('modal-confirm-ok').textContent === 'Remover');
    }
    {
      const dom = makeConfirmTestDom();
      const i18nShared = await import(pathToFileURL(path.join(ROOT, 'js/i18n.js')).href);
      i18nShared.setLanguage('en');
      const { confirmAction } = await freshConfirm();
      confirmAction({ message: 'msg', onConfirm: () => {} });
      assert('confirmAction sem título/confirmLabel usa os rótulos traduzidos do idioma ativo',
        dom.el('modal-confirm-title').textContent === 'Confirm' &&
        dom.el('modal-confirm-ok').textContent === 'Remove');
      i18nShared.setLanguage('pt-BR');
    }

    const htmlSrc = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const confirmStart = htmlSrc.indexOf('id="modal-confirm"');
    const confirmEnd = htmlSrc.indexOf('MODAL: ADICIONAR');
    const confirmMarkup = confirmStart !== -1 && confirmEnd > confirmStart ? htmlSrc.slice(confirmStart, confirmEnd) : '';
    assert('index.html tem o modal de confirmação com role=dialog, ARIA e todos os ids',
      /id="modal-confirm"[^>]*role="dialog"/.test(confirmMarkup) &&
      confirmMarkup.includes('aria-modal="true"') &&
      confirmMarkup.includes('aria-labelledby="modal-confirm-title"') &&
      confirmMarkup.includes('aria-describedby="modal-confirm-message"') &&
      ['modal-confirm-title', 'modal-confirm-message', 'modal-confirm-ok', 'modal-confirm-cancel', 'modal-confirm-close']
        .every(id => confirmMarkup.includes(`id="${id}"`)));
    assert('botões do modal de confirmação têm type=button',
      (confirmMarkup.match(/type="button" id="modal-confirm-(ok|cancel|close)"/g) || []).length === 3);

    const uiSrc = fs.readFileSync(path.join(ROOT, 'js/ui.js'), 'utf8');
    const rendererSrc = fs.readFileSync(path.join(ROOT, 'js/sheets/renderer.js'), 'utf8');
    assert('ui.js e renderer.js passam as 5 ações destrutivas por confirmAction',
      /btn-delete-sheet[\s\S]*?confirmAction\(\{[\s\S]*?title: t\('confirm\.deleteSheetTitle'\)/.test(uiSrc) &&
      (rendererSrc.match(/confirmAction\(\{/g) || []).length === 4 &&
      /title: t\('sheet\.removeBarTitle'\)/.test(rendererSrc) && /title: t\('sheet\.removeAttrTitle'\)/.test(rendererSrc) &&
      /title: t\('sheet\.removePowerTitle'\)/.test(rendererSrc) && /title: t\('sheet\.removeInvTitle'\)/.test(rendererSrc));
    assert('remoções usam identidade (indexOf) em vez do índice capturado',
      ['sheet.bars.indexOf(bar)', 'sheet.attributes.indexOf(attr)', 'sheet.powers.indexOf(pwr)', 'sheet.inventory.indexOf(item)']
        .every(snippet => rendererSrc.includes(snippet)));
  } finally {
    console.warn = originalWarn;
  }

  // --------------------------------------------- barras de status (layout)
  console.log('barras de status (layout empilhado)');
  const rendererLayoutSrc = fs.readFileSync(path.join(ROOT, 'js/sheets/renderer.js'), 'utf8');
  const barsBlock = rendererLayoutSrc.slice(
    rendererLayoutSrc.indexOf('const barsHtml'),
    rendererLayoutSrc.indexOf('const attrsHtml')
  );
  assert('barra de status mostra o nome completo acima dos números (sem truncate)',
    barsBlock.length > 0 &&
    /<span[^>]*class="[^"]*break-words[^"]*"[^>]*>\$\{escapeHtml\(bar\.label\)\}/.test(barsBlock) &&
    !/class="[^"]*truncate[^"]*"[^>]*>\$\{escapeHtml\(bar\.label\)\}/.test(barsBlock) &&
    barsBlock.indexOf('escapeHtml(bar.label)') < barsBlock.indexOf('data-bar-field="current"') &&
    barsBlock.includes('data-bar-field="max"') &&
    barsBlock.includes('data-remove-bar="${idx}"') &&
    barsBlock.includes('data-bar-delta="-5"') && barsBlock.includes('data-bar-delta="5"'));

  // ------------------------------------------------------------------ i18n
  console.log('i18n (pt-BR / en / es)');
  const originalLocalStorage = globalThis.localStorage;
  const originalDocument = globalThis.document;
  const makeFakeStorage = (initial = {}) => {
    const store = { ...initial };
    return {
      store,
      getItem: k => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); }
    };
  };
  const makeFakeDoc = () => ({
    documentElement: { lang: '' },
    title: '',
    querySelectorAll: () => []
  });
  let i18nModuleCase = 0;
  const freshI18n = () => import(pathToFileURL(path.join(ROOT, 'js/i18n.js')).href + `?i18n=${++i18nModuleCase}`);
  try {
    globalThis.localStorage = makeFakeStorage();
    globalThis.document = makeFakeDoc();
    const i18n = await freshI18n();
    const ptKeyCount = Object.keys(i18n.getDictionary('pt-BR')).length;
    const enKeyCount = Object.keys(i18n.getDictionary('en')).length;
    const esKeyCount = Object.keys(i18n.getDictionary('es')).length;
    assert('i18n: os 3 idiomas têm o mesmo conjunto de chaves (paridade)',
      ptKeyCount > 0 && ptKeyCount === enKeyCount && ptKeyCount === esKeyCount &&
      i18n.getMissingKeys('pt-BR').length === 0 &&
      i18n.getMissingKeys('en').length === 0 &&
      i18n.getMissingKeys('es').length === 0,
      `pt=${ptKeyCount} en=${enKeyCount} es=${esKeyCount}`);
    assert('i18n: t() interpola variáveis e devolve a chave crua quando não existe',
      i18n.t('toast.campaignCreated', { name: 'Mesa 1' }) === 'Campanha "Mesa 1" criada!' &&
      i18n.t('chave.inexistente') === 'chave.inexistente');
    assert('i18n: idioma padrão é pt-BR sem preferência salva', i18n.getLanguage() === 'pt-BR');
    i18n.setLanguage('en');
    assert('i18n: setLanguage persiste no localStorage, atualiza <html lang> e traduz',
      globalThis.localStorage.getItem('rpg_helper_3d_lang') === 'en' &&
      globalThis.document.documentElement.lang === 'en' &&
      i18n.t('nav.sheets') === 'Sheets' &&
      globalThis.document.title === i18n.t('app.title'));
    i18n.setLanguage('es');
    assert('i18n: troca para espanhol em runtime',
      i18n.t('sheets.campaign') === 'Campaña' &&
      i18n.t('toast.keepOneSheet') === 'Mantén al menos 1 ficha en la campaña.');
    i18n.setLanguage('fr');
    assert('i18n: idioma inválido é ignorado e não sobrescreve a preferência salva',
      i18n.getLanguage() === 'es' && globalThis.localStorage.getItem('rpg_helper_3d_lang') === 'es');
    assert('i18n: nomes do protótipo não vazam como chaves',
      i18n.t('constructor') === 'constructor' && i18n.getDictionary('toString') === null);
    let languageCalls = 0;
    const unsubscribe = i18n.onLanguageChange(() => { languageCalls += 1; });
    i18n.setLanguage('pt-BR');
    unsubscribe();
    i18n.setLanguage('en');
    assert('i18n: onLanguageChange avisa assinantes e pode ser cancelado',
      languageCalls === 1 && i18n.getLanguage() === 'en');

    globalThis.localStorage = makeFakeStorage({ rpg_helper_3d_lang: 'es' });
    globalThis.document = makeFakeDoc();
    const i18nStored = await freshI18n();
    assert('i18n: loadLanguage lê o idioma salvo e aplica em <html lang>',
      i18nStored.getLanguage() === 'es' && globalThis.document.documentElement.lang === 'es');
    globalThis.localStorage = makeFakeStorage({ rpg_helper_3d_lang: 'xx' });
    const i18nFallback = await freshI18n();
    assert('i18n: loadLanguage cai para pt-BR quando o valor salvo é inválido',
      i18nFallback.getLanguage() === 'pt-BR');

    const makeFakeEl = (dataset) => ({
      dataset,
      textContent: '',
      attrs: {},
      setAttribute(k, v) { this.attrs[k] = v; }
    });
    const elsBySelector = {
      '[data-i18n]': [makeFakeEl({ i18n: 'nav.table' })],
      '[data-i18n-placeholder]': [makeFakeEl({ i18nPlaceholder: 'sheet.skillsEmpty' })],
      '[data-i18n-title]': [makeFakeEl({ i18nTitle: 'top.cameraTitle' })],
      '[data-i18n-aria-label]': [makeFakeEl({ i18nAriaLabel: 'lang.label' })]
    };
    const fakeRoot = { querySelectorAll: sel => elsBySelector[sel] || [] };
    i18nFallback.setLanguage('en');
    i18nFallback.applyStaticTranslations(fakeRoot);
    assert('i18n: applyStaticTranslations traduz texto, placeholder, title e aria-label',
      elsBySelector['[data-i18n]'][0].textContent === '3D Table' &&
      elsBySelector['[data-i18n-placeholder]'][0].attrs.placeholder === 'No skills found.' &&
      elsBySelector['[data-i18n-title]'][0].attrs.title === 'Center Camera' &&
      elsBySelector['[data-i18n-aria-label]'][0].attrs['aria-label'] === 'Language');

    const htmlSrcI18n = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const htmlKeys = [...new Set(
      [...htmlSrcI18n.matchAll(/data-i18n(?:-placeholder|-title|-aria-label)?="([^"]+)"/g)].map(m => m[1])
    )];
    const ptDict = i18n.getDictionary('pt-BR');
    const missingHtmlKeys = htmlKeys.filter(k => !Object.prototype.hasOwnProperty.call(ptDict, k));
    assert('index.html: todas as chaves data-i18n* existem no dicionário pt-BR',
      htmlKeys.length >= 50 && missingHtmlKeys.length === 0,
      `keys=${htmlKeys.length} missing=${missingHtmlKeys.join(', ')}`);
    const htmlIds = [...htmlSrcI18n.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
    const dupHtmlIds = htmlIds.filter((id, i) => htmlIds.indexOf(id) !== i);
    assert('index.html: ids únicos e seletor de idioma no header com opções pt-BR/en/es',
      dupHtmlIds.length === 0 &&
      htmlSrcI18n.indexOf('id="select-language"') > htmlSrcI18n.indexOf('<header') &&
      htmlSrcI18n.indexOf('id="select-language"') < htmlSrcI18n.indexOf('<div id="table-top-actions"') &&
      ['value="pt-BR"', 'value="en"', 'value="es"'].every(v => htmlSrcI18n.includes(v)),
      `dups=${dupHtmlIds.join(', ')}`);
    const uiSrcI18n = fs.readFileSync(path.join(ROOT, 'js/ui.js'), 'utf8');
    const mainSrcI18n = fs.readFileSync(path.join(ROOT, 'js/main.js'), 'utf8');
    assert('ui.js: seletor chama setLanguage e refreshLocaleUI re-sincroniza os rótulos dinâmicos',
      /getElementById\('select-language'\)/.test(uiSrcI18n) &&
      /addEventListener\('change'[\s\S]*?setLanguage\(e\.target\.value\)/.test(uiSrcI18n) &&
      /export function refreshLocaleUI\(\)[\s\S]*?syncDiceControlsUI\(\)[\s\S]*?setDockCollapsed\(state\.isDockCollapsed\)[\s\S]*?getElementById\('tray-shape-label'\)/.test(uiSrcI18n));
    assert('main.js: troca de idioma re-renderiza a ficha, aplica estáticos e refreshLocaleUI',
      /onLanguageChange\([\s\S]*?renderActiveSheet\(\);[\s\S]*?applyStaticTranslations\(\);[\s\S]*?refreshLocaleUI\(\);/.test(mainSrcI18n));
    assert('main.js: troca de idioma também re-renderiza o histórico de rolagens',
      /onLanguageChange\([\s\S]*?renderActiveSheet\(\);[\s\S]*?renderHistory\(\);/.test(mainSrcI18n));

    const sharedI18n = await import(pathToFileURL(path.join(ROOT, 'js/i18n.js')).href);
    sharedI18n.setLanguage('en');
    assert('i18n: hints de rolagem dice_pool_d20 traduzem conforme o idioma',
      getAttributeRollHint({ system: 'ordem' }, { value: 0 }) === '2d20 (Lowest)' &&
      getAttributeRollHint({ system: 'ordem' }, { value: 3 }) === '3d20 (Highest)');
    const fallbackEn = createSheetFromTemplate('sistema-inexistente', 'X', 'c1');
    assert('i18n: createSheetFromTemplate usa padrões traduzidos no fallback',
      fallbackEn.subtitle === 'Character' &&
      fallbackEn.bars[0].label === 'Health' &&
      fallbackEn.attributes[0].name === 'Attribute');
    sharedI18n.setLanguage('pt-BR');
    assert('i18n: hints de rolagem dice_pool_d20 em pt-BR mantêm o texto original',
      getAttributeRollHint({ system: 'ordem' }, { value: 0 }) === '2d20 (Menor)' &&
      getAttributeRollHint({ system: 'ordem' }, { value: 3 }) === '3d20 (Maior)');

    const uiSources = ['js/sheets/renderer.js', 'js/ui.js', 'js/sheets/modals.js', 'js/dice3d/roller.js',
      'js/confirm.js', 'js/storage.js', 'js/sheets/rollEngine.js', 'js/sheets/rollRules.js']
      .map(rel => fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    const leftoverLiterals = [
      'Barras de Status', 'Remover Barra', 'Item removido do inventário.', 'Nenhum template carregado.',
      'Novo Agente', 'Vantagem (Maior)', 'Rolagem da Ficha', '-1 Qtd', 'Outros bônus',
      'Câmera centralizada', 'Mantenha pelo menos 1 ficha', 'Excluir Ficha', 'Recurso'
    ];
    const stillHardcoded = leftoverLiterals.filter(lit => uiSources.some(src => src.includes(lit)));
    assert('i18n: strings de UI hardcoded foram removidas dos módulos JS',
      stillHardcoded.length === 0, `ainda hardcoded: ${stillHardcoded.join(' | ')}`);
    const ptValues = Object.values(i18n.getDictionary('pt-BR'));
    assert('i18n: dicionário pt-BR contém os textos que antes estavam fixos no código',
      ['Barras de Status', 'Remover Barra', 'Item removido do inventário.', 'Rolagem da Ficha', '-1 Qtd']
        .every(text => ptValues.includes(text)));
    assert('i18n: títulos das 5 confirmações resolvem para o texto esperado em pt-BR',
      sharedI18n.t('confirm.deleteSheetTitle') === 'Excluir Ficha' &&
      sharedI18n.t('sheet.removeBarTitle') === 'Remover Barra' &&
      sharedI18n.t('sheet.removeAttrTitle') === 'Remover Atributo' &&
      sharedI18n.t('sheet.removePowerTitle') === 'Remover Poder' &&
      sharedI18n.t('sheet.removeInvTitle') === 'Excluir Item');

    const placeholderSet = str => [...String(str).matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',');
    const allDicts = ['pt-BR', 'en', 'es'].map(lang => i18n.getDictionary(lang));
    const placeholderMismatch = Object.keys(allDicts[0]).filter(key => {
      const base = placeholderSet(allDicts[0][key]);
      return allDicts.slice(1).some(dict => placeholderSet(dict[key]) !== base);
    });
    assert('i18n: placeholders {vars} são idênticos nos 3 idiomas',
      placeholderMismatch.length === 0,
      `mismatch: ${placeholderMismatch.join(', ')}`);

    const htmlKeyGaps = htmlKeys.filter(key => ['pt-BR', 'en', 'es'].some(lang => {
      const value = i18n.getDictionary(lang)[key];
      return typeof value !== 'string' || value.trim() === '';
    }));
    assert('i18n: chaves data-i18n* do index.html existem e não estão vazias nos 3 idiomas',
      htmlKeys.length >= 50 && htmlKeyGaps.length === 0,
      `gaps: ${htmlKeyGaps.join(', ')}`);

    const jsFilesI18n = [];
    const walkJsI18n = dir => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walkJsI18n(full);
        else if (entry.name.endsWith('.js')) jsFilesI18n.push(full);
      }
    };
    walkJsI18n(path.join(ROOT, 'js'));
    const usedKeys = new Set();
    for (const file of jsFilesI18n) {
      if (path.basename(file) === 'i18n.js') continue;
      const src = fs.readFileSync(file, 'utf8');
      for (const m of src.matchAll(/\bt\('([^']+)'/g)) usedKeys.add(m[1]);
    }
    const missingUsedKeys = [...usedKeys].filter(key => !Object.prototype.hasOwnProperty.call(ptDict, key));
    assert('i18n: todas as chaves t() usadas no código existem no dicionário pt-BR',
      usedKeys.size >= 100 && missingUsedKeys.length === 0,
      `used=${usedKeys.size} missing=${missingUsedKeys.join(', ')}`);

    const coveredLabels = [
      ['brand.subtitle', 'Mesa 3D & Fichas'],
      ['history.title', 'Histórico da Mesa'],
      ['sheets.newCampaignTitle', 'Nova Campanha'],
      ['mode.advantage', 'Vantagem'],
      ['modal.newSheet.nameLabel', 'Nome do Personagem / Criatura'],
      ['sheets.export', 'Exportar'],
      ['sheets.import', 'Importar'],
      ['common.cancel', 'Cancelar'],
      ['roll.roll', 'Rolar']
    ];
    const uncovered = coveredLabels.filter(([key, literal]) => {
      const escaped = literal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return !new RegExp(`data-i18n="${key.replace(/\./g, '\\.')}"[^>]*>\\s*${escaped}`).test(htmlSrcI18n);
    });
    assert('index.html: textos estáticos conhecidos estão cobertos por data-i18n',
      uncovered.length === 0 &&
      htmlSrcI18n.includes('title="Criar Nova Ficha" data-i18n-title="sheets.newSheetTitle"'),
      `uncovered: ${uncovered.map(([k]) => k).join(', ')}`);

    sharedI18n.setLanguage('es');
    assert('i18n: espanhol traduz hints de rolagem e padrões de fallback',
      getAttributeRollHint({ system: 'ordem' }, { value: 3 }) === '3d20 (Mayor)' &&
      createSheetFromTemplate('sistema-inexistente', 'X', 'c2').subtitle === 'Personaje' &&
      createSheetFromTemplate('sistema-inexistente', 'X', 'c2').bars[0].label === 'Vida');
    sharedI18n.setLanguage('pt-BR');
  } finally {
    globalThis.localStorage = originalLocalStorage;
    globalThis.document = originalDocument;
  }

  // ------------------------------------------------------------- docs: README
  console.log('documentação (README voltado ao usuário)');
  const readmeSrc = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  assert('README: sem tutorial de publicação (fork/Pages) nem servidor local',
    !/Publicar grátis|Deploy from a branch|Settings\s*(→|->)\s*Pages|Faça fork|python -m http\.server|npx serve/i.test(readmeSrc));
  assert('README: cobre uso online, salvamento local, backup JSON, mobile/PC, idiomas e roadmap PC',
    /github\.io\/RPG-Helper/i.test(readmeSrc) &&
    /localStorage/.test(readmeSrc) &&
    /Exportar/.test(readmeSrc) && /Importar/.test(readmeSrc) &&
    /celular/i.test(readmeSrc) && /computador/i.test(readmeSrc) &&
    /Português/.test(readmeSrc) && /English/.test(readmeSrc) && /Español/.test(readmeSrc) &&
    /baixável para PC/i.test(readmeSrc) && /CONTRIBUTING\.md/.test(readmeSrc) &&
    /pinça/i.test(readmeSrc));
  assert('README: sem seção de estrutura interna nem contagem de testes desatualizada',
    !/Estrutura do Projeto/.test(readmeSrc) && !/18 testes/.test(readmeSrc) && !/scripts\/test\.js/.test(readmeSrc));

  const readmeEn = fs.readFileSync(path.join(ROOT, 'README.en.md'), 'utf8');
  const readmeEs = fs.readFileSync(path.join(ROOT, 'README.es.md'), 'utf8');
  const switcherLinks = ['./README.md', './README.en.md', './README.es.md'];
  assert('README: existe em PT, EN e ES com seletor de idioma para os 3 arquivos',
    [readmeSrc, readmeEn, readmeEs].every(src => switcherLinks.every(link => src.includes(link))));
  assert('README EN/ES: cobrem uso online, salvamento local, roadmap PC e contribuição',
    /github\.io\/RPG-Helper/.test(readmeEn) && /localStorage/.test(readmeEn) &&
    /Downloadable PC/i.test(readmeEn) && /CONTRIBUTING\.md/.test(readmeEn) &&
    /github\.io\/RPG-Helper/.test(readmeEs) && /localStorage/.test(readmeEs) &&
    /descargable para PC/i.test(readmeEs) && /CONTRIBUTING\.md/.test(readmeEs) &&
    /pinch/i.test(readmeEn) && /pinza/i.test(readmeEs) &&
    !/Publicar grátis|Deploy from a branch|Settings\s*(→|->)\s*Pages|Faça fork|python -m http\.server/i.test(readmeEn + readmeEs));
  const contributingSrc = fs.readFileSync(path.join(ROOT, 'CONTRIBUTING.md'), 'utf8');
  assert('CONTRIBUTING: tem guias em português, inglês e espanhol',
    /Como adicionar um novo sistema/.test(contributingSrc) &&
    /English Guide/i.test(contributingSrc) &&
    /Guía en Español/i.test(contributingSrc));

  // ------------------------------------------------- auditoria dos critérios
  console.log('auditoria dos critérios do sistema');
  const sceneSrc = fs.readFileSync(path.join(ROOT, 'js/dice3d/scene.js'), 'utf8');
  const storageSrcAudit = fs.readFileSync(path.join(ROOT, 'js/storage.js'), 'utf8');
  const indexSrcAudit = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const allJsFiles = [];
  const collectJsFiles = dir => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) collectJsFiles(full);
      else if (entry.name.endsWith('.js')) allJsFiles.push(full);
    }
  };
  collectJsFiles(path.join(ROOT, 'js'));
  const fetchFiles = allJsFiles
    .filter(file => /\bfetch\s*\(/.test(fs.readFileSync(file, 'utf8')))
    .map(file => path.relative(ROOT, file).replace(/\\/g, '/'));
  assert('critério 1: salvamento é somente local (localStorage, sem backend)',
    storageSrcAudit.includes('localStorage.setItem(STORAGE_KEY') &&
    storageSrcAudit.includes('localStorage.getItem(STORAGE_KEY') &&
    fetchFiles.length === 1 && fetchFiles[0] === 'js/sheets/templateLoader.js' &&
    !allJsFiles.some(file => /XMLHttpRequest|WebSocket|navigator\.sendBeacon|indexedDB/.test(fs.readFileSync(file, 'utf8'))),
    `fetch em: ${fetchFiles.join(', ')}`);
  assert('critério 2: UI responsiva cobre mobile e PC (breakpoints, viewport, ponteiro, roda, teclado e pinça)',
    /<meta name="viewport"/.test(indexSrcAudit) &&
    /\b(sm|md|lg):/.test(indexSrcAudit) &&
    /pointerdown/.test(sceneSrc) && /wheel/.test(sceneSrc) &&
    /activePointers/.test(sceneSrc) && /pointercancel/.test(sceneSrc) && /pointerDistance/.test(sceneSrc) &&
    /updateCameraFraming/.test(sceneSrc) &&
    /e\.code === 'Space'/.test(fs.readFileSync(path.join(ROOT, 'js/ui.js'), 'utf8')) &&
    /touch-action:\s*none/.test(fs.readFileSync(path.join(ROOT, 'css/styles.css'), 'utf8')));
  assert('critério 4: app e documentação cobrem PT, EN e ES',
    /LANGUAGES = \[/.test(fs.readFileSync(path.join(ROOT, 'js/i18n.js'), 'utf8')) &&
    [readmeSrc, readmeEn, readmeEs].every(src => src.includes('./README.md') && src.includes('./README.en.md') && src.includes('./README.es.md')) &&
    /English Guide/i.test(contributingSrc) && /Guía en Español/i.test(contributingSrc));

  // ------------------------------------------------------------ verify.js
  console.log('scripts/verify.js (cópia isolada da árvore)');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rpg-helper-verify-'));
  try {
    const copyTree = () => {
      fs.rmSync(tmp, { recursive: true, force: true });
      fs.mkdirSync(tmp, { recursive: true });
      fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(tmp, 'index.html'));
      for (const dir of ['css', 'js', 'templates', 'scripts']) {
        fs.cpSync(path.join(ROOT, dir), path.join(tmp, dir), { recursive: true });
      }
    };
    const runVerify = () => {
      try {
        const out = execFileSync(process.execPath, ['scripts/verify.js'], {
          cwd: tmp, encoding: 'utf8', stdio: 'pipe'
        });
        return { status: 0, out };
      } catch (err) {
        return { status: typeof err.status === 'number' ? err.status : -1, out: `${err.stdout || ''}${err.stderr || ''}` };
      }
    };

    copyTree();
    let result = runVerify();
    assert('verify.js passa em uma cópia íntegra (exit 0)',
      result.status === 0, `status ${result.status}: ${result.out.trim()}`);

    fs.rmSync(path.join(tmp, 'js'), { recursive: true, force: true });
    result = runVerify();
    assert('verify.js falha quando o index.html aponta para um arquivo inexistente',
      result.status !== 0 && /references a missing file/.test(result.out),
      `status ${result.status}: ${result.out.trim()}`);

    copyTree();
    const mainPath = path.join(tmp, 'js/main.js');
    fs.writeFileSync(mainPath, fs.readFileSync(mainPath, 'utf8').replace('./state.js', './does-not-exist.js'));
    result = runVerify();
    assert('verify.js falha quando há um import relativo quebrado',
      result.status !== 0 && /imports a missing module/.test(result.out),
      `status ${result.status}: ${result.out.trim()}`);

    copyTree();
    const statePath = path.join(tmp, 'js/state.js');
    fs.appendFileSync(statePath, '\nfunction broken( {\n');
    result = runVerify();
    assert('verify.js falha quando há erro de sintaxe em um .js',
      result.status !== 0, `status ${result.status}: ${result.out.trim()}`);

    copyTree();
    const registryPath = path.join(tmp, 'templates/registry.json');
    fs.writeFileSync(registryPath, JSON.stringify({ systems: ['./templates/systems/nao-existe.json'] }));
    result = runVerify();
    assert('verify.js falha quando o registry aponta para um template inexistente',
      result.status !== 0,
      `status ${result.status}: ${result.out.trim()}`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  // -------------------------------------------------------------- resumo
  console.log(`\n${passed} passed, ${failed} failed, ${passed + failed} total`);
  if (failed > 0) {
    console.log(`Failing: ${failures.join(' | ')}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
