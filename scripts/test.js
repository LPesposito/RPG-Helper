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
