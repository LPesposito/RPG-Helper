/* global THREE, CANNON */
import { state, showToast, escapeHtml } from '../state.js';
import { t, getLocale } from '../i18n.js';
import { scene, camera, renderer } from './scene.js';
import { world, dicePhysicsMat } from './physics.js';
import { createFaceTexture, buildPolyhedronData, createCannonConvexShape } from './polyhedra.js';

let activeDice = [];
let settleFrames = 0;
let rollStartTime = 0;
let activeRollConfig = { mode: 'normal', modifier: 0, dieType: 'd20', customLabel: null };

let uiHooks = {
  switchMainTab: () => {},
  setDockCollapsed: () => {},
  syncDiceControlsUI: () => {}
};

export function registerRollerUIHooks(hooks) {
  uiHooks = { ...uiHooks, ...hooks };
}

function clearActiveDice() {
  activeDice.forEach(d => {
    scene.remove(d.mesh);
    world.removeBody(d.body);
    d.mesh.geometry.dispose();
    if (Array.isArray(d.mesh.material)) {
      d.mesh.material.forEach(m => {
        if (m.map) m.map.dispose();
        m.dispose();
      });
    }
  });
  activeDice = [];
}

function createSingleDie(type, colorHex, index, totalCount) {
  const radius = 0.84;
  const { geometry, faceNormals, isD4 } = buildPolyhedronData(type, radius);

  // D4/D8/D20 têm face triangular inscrita na textura: só eles precisam do
  // ajuste de fonte de createFaceTexture para não cortar rótulos de 2 dígitos.
  const triangularFace = type === 'd4' || type === 'd8' || type === 'd20';

  const materials = faceNormals.map(fn => {
    const tex = createFaceTexture(String(fn.value), colorHex, isD4, triangularFace);
    return new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.28,
      metalness: 0.14
    });
  });

  const mesh = new THREE.Mesh(geometry, materials);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);

  const shape = createCannonConvexShape(geometry);
  const body = new CANNON.Body({
    mass: 1.35,
    material: dicePhysicsMat,
    linearDamping: 0.14,
    angularDamping: 0.16
  });
  body.addShape(shape);

  const cols = Math.ceil(Math.sqrt(totalCount));
  const row = Math.floor(index / cols);
  const col = index % cols;
  const offsetX = (col - (cols - 1) / 2) * 1.65 + (Math.random() - 0.5) * 0.4;
  const offsetZ = (row - (cols - 1) / 2) * 1.45 - 2.4 + (Math.random() - 0.5) * 0.4;

  body.position.set(offsetX, 4.6 + Math.random() * 1.8, offsetZ);

  body.quaternion.setFromEuler(
    Math.random() * Math.PI * 2,
    Math.random() * Math.PI * 2,
    Math.random() * Math.PI * 2
  );

  body.velocity.set(
    (Math.random() - 0.5) * 8.5,
    -2.5 - Math.random() * 3.0,
    5.0 + Math.random() * 4.2
  );

  body.angularVelocity.set(
    (Math.random() - 0.5) * 26,
    (Math.random() - 0.5) * 26,
    (Math.random() - 0.5) * 26
  );

  world.addBody(body);

  return { type, mesh, body, faceNormals };
}

/** Lê o valor da face superior do dado (ou face inferior no D4) */
function readDieTopValue(dieObj) {
  const worldUp = new THREE.Vector3(0, 1, 0);
  const quat = dieObj.mesh.quaternion;

  if (dieObj.type === 'd4') {
    let lowestDot = Infinity;
    let bottomFaceValue = 1;
    dieObj.faceNormals.forEach(fn => {
      const worldNormal = fn.normal.clone().applyQuaternion(quat);
      const dot = worldNormal.dot(worldUp);
      if (dot < lowestDot) {
        lowestDot = dot;
        bottomFaceValue = fn.value;
      }
    });
    return bottomFaceValue;
  }

  let highestDot = -Infinity;
  let topFaceValue = 1;
  dieObj.faceNormals.forEach(fn => {
    const worldNormal = fn.normal.clone().applyQuaternion(quat);
    const dot = worldNormal.dot(worldUp);
    if (dot > highestDot) {
      highestDot = dot;
      topFaceValue = fn.value;
    }
  });
  return topFaceValue;
}

/** Dispara uma rolagem na mesa 3D */
export function triggerRoll(overrideOptions = null) {
  if (state.isRolling) return;

  if (state.activeTab !== 'table') {
    uiHooks.switchMainTab('table');
  }

  clearActiveDice();

  const dieType = overrideOptions?.dieType || state.dieType;
  const mode = overrideOptions?.mode || state.rollMode;
  const modifier = overrideOptions?.modifier !== undefined ? overrideOptions.modifier : state.modifier;
  const customLabel = overrideOptions?.customLabel || null;
  const count = (mode === 'advantage' || mode === 'disadvantage')
    ? (overrideOptions?.quantity || 2)
    : (overrideOptions?.quantity || state.quantity);

  activeRollConfig = { mode, modifier, dieType, count, customLabel };

  state.isRolling = true;
  settleFrames = 0;
  rollStartTime = performance.now();

  document.getElementById('btn-roll').disabled = true;
  document.getElementById('result-overlay').classList.add('hidden');

  if (state.autoHideUI) {
    uiHooks.setDockCollapsed(true);
  }

  for (let i = 0; i < count; i++) {
    activeDice.push(createSingleDie(dieType, state.diceColor, i, count));
  }
}

/** Interpreta fórmulas textuais (ex: "2d8+2", "1d100") vindas da ficha e rola na mesa */
export function rollFormulaOnTable(formulaStr, labelTitle = t('roll.sheetRoll')) {
  const clean = formulaStr.replace(/\s+/g, '').toLowerCase();
  const match = clean.match(/^(\d+)?d(4|6|8|10|12|20|100)([+-]\d+)?$/);

  if (!match) {
    showToast(t('roll.invalidFormula', { formula: formulaStr }));
    return;
  }

  const qty = Math.min(15, Math.max(1, parseInt(match[1] || '1', 10)));
  const dieType = 'd' + match[2];
  const mod = parseInt(match[3] || '0', 10);

  state.dieType = dieType;
  state.quantity = qty;
  state.rollMode = 'normal';
  state.modifier = mod;
  uiHooks.syncDiceControlsUI();

  triggerRoll({
    dieType,
    quantity: qty,
    mode: 'normal',
    modifier: mod,
    customLabel: `${labelTitle} (${formulaStr.toUpperCase()})`
  });
}

/** Calcula soma, destaca maior/menor e exibe o resultado na tela */
function finalizeRollResults() {
  state.isRolling = false;
  document.getElementById('btn-roll').disabled = false;

  if (state.autoHideUI && state.isDockCollapsed) {
    uiHooks.setDockCollapsed(false);
  }

  const values = activeDice.map(readDieTopValue);
  const { mode, modifier, dieType, customLabel } = activeRollConfig;

  let chosenIndex = -1;
  let baseSum = 0;

  if (mode === 'advantage') {
    const maxVal = Math.max(...values);
    chosenIndex = values.indexOf(maxVal);
    baseSum = maxVal;
  } else if (mode === 'disadvantage') {
    const minVal = Math.min(...values);
    chosenIndex = values.indexOf(minVal);
    baseSum = minVal;
  } else {
    baseSum = values.reduce((acc, v) => acc + v, 0);
  }

  const finalTotal = baseSum + modifier;
  const modStr = modifier > 0 ? `+${modifier}` : (modifier < 0 ? `${modifier}` : '');
  const defaultFormula = `${values.length}${dieType.toUpperCase()}${modStr}`;
  const displayFormula = customLabel ? customLabel : defaultFormula;

  const overlay = document.getElementById('result-overlay');
  const formulaEl = document.getElementById('result-formula');
  const modeTagEl = document.getElementById('result-mode-tag');
  const totalEl = document.getElementById('result-total');
  const breakdownEl = document.getElementById('result-breakdown');

  formulaEl.textContent = displayFormula;

  if (mode === 'advantage') {
    modeTagEl.textContent = t('roll.advFull');
    modeTagEl.className = 'text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40';
    modeTagEl.classList.remove('hidden');
  } else if (mode === 'disadvantage') {
    modeTagEl.textContent = t('roll.disFull');
    modeTagEl.className = 'text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40';
    modeTagEl.classList.remove('hidden');
  } else {
    modeTagEl.classList.add('hidden');
  }

  totalEl.textContent = finalTotal;

  const maxFaces = parseInt(dieType.replace('d', ''), 10);
  let badgesHtml = values.map((v, idx) => {
    const isKept = (mode === 'normal') || (idx === chosenIndex);
    let badgeStyle = 'bg-slate-800 text-slate-200 border-slate-600';

    if (!isKept) {
      badgeStyle = 'bg-slate-900/60 text-slate-500 border-slate-800 line-through opacity-60';
    } else if (v === maxFaces) {
      badgeStyle = 'bg-emerald-500/25 text-emerald-300 border-emerald-500/60 font-bold';
    } else if (v === 1) {
      badgeStyle = 'bg-red-500/25 text-red-300 border-red-500/60 font-bold';
    } else if (mode !== 'normal') {
      badgeStyle = 'bg-amber-500/25 text-amber-200 border-amber-500/60 font-bold';
    }

    return `<span class="px-2 py-0.5 rounded-md border text-xs ${badgeStyle}">${v}</span>`;
  }).join('');

  if (modifier !== 0) {
    const modColor = modifier > 0 ? 'text-amber-300 border-amber-500/40 bg-amber-500/10' : 'text-rose-300 border-rose-500/40 bg-rose-500/10';
    badgesHtml += `<span class="px-2 py-0.5 rounded-md border text-xs font-bold ${modColor}">${modStr}</span>`;
  }

  breakdownEl.innerHTML = badgesHtml;

  overlay.classList.remove('hidden');
  const card = overlay.firstElementChild;
  card.classList.remove('pop-in');
  void card.offsetWidth;
  card.classList.add('pop-in');

  state.history.unshift({
    formula: displayFormula,
    mode,
    values,
    chosenIndex,
    modifier,
    total: finalTotal,
    time: new Date().toLocaleTimeString(getLocale(), { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  });
  if (state.history.length > 35) state.history.pop();
  renderHistory();
}

export function renderHistory() {
  const list = document.getElementById('history-list');
  const badge = document.getElementById('history-badge');

  if (state.history.length === 0) {
    badge.classList.add('hidden');
    list.innerHTML = `<p class="text-slate-500 text-center py-6">${escapeHtml(t('history.empty'))}</p>`;
    return;
  }

  badge.textContent = state.history.length;
  badge.classList.remove('hidden');

  list.innerHTML = state.history.map(item => {
    const modeBadge = item.mode === 'advantage'
      ? `<span class="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-semibold ml-1">${escapeHtml(t('roll.advTag'))}</span>`
      : item.mode === 'disadvantage'
        ? `<span class="text-[9px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 font-semibold ml-1">${escapeHtml(t('roll.disTag'))}</span>`
        : '';

    const rollsText = item.values.map((v, idx) => {
      if (item.mode !== 'normal' && idx !== item.chosenIndex) {
        return `<span class="line-through text-slate-600">${v}</span>`;
      }
      return `<span class="text-slate-300 font-semibold">${v}</span>`;
    }).join(', ');

    const modText = item.modifier !== 0 ? ` <span class="text-amber-400">(${item.modifier > 0 ? '+' : ''}${item.modifier})</span>` : '';

    return `
      <div class="bg-slate-900/75 border border-slate-800 rounded-xl p-2.5 flex items-center justify-between gap-2">
        <div class="min-w-0">
          <div class="flex items-center flex-wrap gap-1">
            <span class="font-bold text-amber-400 text-xs truncate">${escapeHtml(item.formula)}</span>
            ${modeBadge}
            <span class="text-[10px] text-slate-500">• ${item.time}</span>
          </div>
          <div class="text-[11px] text-slate-400 mt-0.5 truncate">[${rollsText}]${modText}</div>
        </div>
        <div class="text-lg font-extrabold text-white bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700 shrink-0">
          ${item.total}
        </div>
      </div>
    `;
  }).join('');
}

const fixedTimeStep = 1 / 60;
let lastTime = performance.now();

export function startAnimationLoop() {
  lastTime = performance.now();

  function animate(now) {
    requestAnimationFrame(animate);

    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    world.step(fixedTimeStep, dt, 4);

    let allSettled = true;
    for (let i = 0; i < activeDice.length; i++) {
      const d = activeDice[i];
      d.mesh.position.copy(d.body.position);
      d.mesh.quaternion.copy(d.body.quaternion);

      const linSpeed = d.body.velocity.length();
      const angSpeed = d.body.angularVelocity.length();
      if (linSpeed > 0.08 || angSpeed > 0.08) {
        allSettled = false;
      }
    }

    if (state.isRolling && activeDice.length > 0) {
      const elapsed = (now - rollStartTime) / 1000;
      if (allSettled && elapsed > 0.65) {
        settleFrames++;
        if (settleFrames >= 12) {
          finalizeRollResults();
        }
      } else if (elapsed > 6.5) {
        finalizeRollResults();
      } else {
        settleFrames = 0;
      }
    }

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
}
