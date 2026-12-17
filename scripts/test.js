/**
 * Testes do RPG Helper 3D — roda em Node puro, sem dependências.
 *
 *   node scripts/test.js
 *
 * Cobre os comportamentos críticos da arquitetura declarativa:
 *  - carregamento dos templates de sistema e fallback para o template genérico;
 *  - paridade dos graus de treinamento com a documentação;
 *  - rótulo de rolagem espelhando a quantidade realmente rolada;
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
