const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const IGNORE_DIRS = new Set(['.git', '.agenfk', 'node_modules', 'dist']);

function walk(dir) {
  for (const entry of fs.readdirSync(dir)) {
    if (IGNORE_DIRS.has(entry)) continue;
    const fullPath = path.join(dir, entry);
    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath);
    } else if (fullPath.endsWith('.js')) {
      execFileSync(process.execPath, ['--check', fullPath], { stdio: 'inherit' });
    } else if (fullPath.endsWith('.json')) {
      JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    }
  }
}

walk('.');

const registry = JSON.parse(fs.readFileSync('templates/registry.json', 'utf8'));
if (!Array.isArray(registry.systems) || registry.systems.length === 0) {
  throw new Error('templates/registry.json must define at least one system.');
}

for (const sysPath of registry.systems) {
  if (!fs.existsSync(sysPath)) {
    throw new Error(`Missing template file listed in registry.json: ${sysPath}`);
  }
  const tpl = JSON.parse(fs.readFileSync(sysPath, 'utf8'));
  if (!tpl.id || !tpl.name || !tpl.defaultSheet) {
    throw new Error(`Invalid template schema in ${sysPath}: requires id, name, and defaultSheet.`);
  }
}

if (!fs.existsSync('index.html')) {
  throw new Error('Missing index.html at repository root.');
}

// --- Entrypoints: tudo que o index.html referencia localmente precisa existir ---
const html = fs.readFileSync('index.html', 'utf8');
const refPattern = /(?:src|href)\s*=\s*"([^"]+)"/g;
const htmlRefs = new Set();
let refMatch;
while ((refMatch = refPattern.exec(html)) !== null) {
  const ref = refMatch[1];
  if (/^(https?:)?\/\//.test(ref) || /^(#|data:|mailto:|tel:|javascript:)/.test(ref)) continue;
  htmlRefs.add(ref.split(/[?#]/)[0]);
}
for (const ref of htmlRefs) {
  const target = path.resolve(ref.startsWith('/') ? '.' + ref : ref);
  if (!fs.existsSync(target)) {
    throw new Error(`index.html references a missing file: ${ref}`);
  }
}

// --- Módulos: todo import/export relativo de um .js do projeto precisa resolver ---
const jsFiles = [];
(function collectJs(dir) {
  for (const entry of fs.readdirSync(dir)) {
    if (IGNORE_DIRS.has(entry)) continue;
    const fullPath = path.join(dir, entry);
    if (fs.statSync(fullPath).isDirectory()) collectJs(fullPath);
    else if (fullPath.endsWith('.js')) jsFiles.push(fullPath);
  }
})('.');

const specifierPattern = /(?:import|export)\s+(?:[^'"\n;]+?\s+from\s+)?['"]([^'"]+)['"]/g;
for (const file of jsFiles) {
  const source = fs.readFileSync(file, 'utf8');
  let specMatch;
  while ((specMatch = specifierPattern.exec(source)) !== null) {
    const spec = specMatch[1];
    if (!spec.startsWith('./') && !spec.startsWith('../')) continue;
    const resolved = path.resolve(path.dirname(file), spec);
    if (!fs.existsSync(resolved)) {
      throw new Error(`${file} imports a missing module: ${spec}`);
    }
  }
}

console.log('All JS syntax, JSON templates, and entrypoints verified!');
