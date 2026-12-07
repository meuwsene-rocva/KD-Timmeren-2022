import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as w5 from '../../src/games/b1-k1-w5.js';
import * as w6 from '../../src/games/b1-k1-w6.js';
import * as w7 from '../../src/games/b1-k1-w7.js';
import * as w8 from '../../src/games/b1-k1-w8.js';

import { calculateScore, isPassingScore } from '../../src/shared/shell.js';
import { getWorkshopDefs } from '../../src/shared/svg-workshop.js';
import { getManifestById } from '../../src/shared/manifest.js';
import { clearRegistry, getGameModule, registerGameModule } from '../../src/shared/game-registry.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');

const M3_GAMES = [
  { expectedId: 'b1-k1-w5', file: 'src/games/b1-k1-w5.js', mod: w5 },
  { expectedId: 'b1-k1-w6', file: 'src/games/b1-k1-w6.js', mod: w6 },
  { expectedId: 'b1-k1-w7', file: 'src/games/b1-k1-w7.js', mod: w7 },
  { expectedId: 'b1-k1-w8', file: 'src/games/b1-k1-w8.js', mod: w8 },
];

function createMockEngine(steps) {
  const completedSteps = new Set();
  const mistakes = [];
  const infos = [];
  let subStatus = '';

  const noopAudio = () => true;
  return {
    completedSteps,
    mistakes,
    infos,
    getSubStatus: () => subStatus,
    svgDefs: getWorkshopDefs(),
    audio: {
      playOk: noopAudio,
      playErr: noopAudio,
      playStep: noopAudio,
      playWin: noopAudio,
      playWood: noopAudio,
      playMeasure: noopAudio,
      playSaw: noopAudio,
      playLevel: noopAudio,
      unlock: noopAudio,
    },
    completeStep(stepId, title, body, normTag = '') {
      if (!steps.some((s) => s.id === stepId) || completedSteps.has(stepId)) return false;
      completedSteps.add(stepId);
      infos.push({ type: 'ok', stepId, title, body, normTag });
      return true;
    },
    recordMistake(title, body, normTag = '') {
      if (completedSteps.size >= steps.length) return false;
      mistakes.push({ title, body, normTag });
      return true;
    },
    setInfo(title, body, normTag = '') {
      infos.push({ type: 'neutral', title, body, normTag });
    },
    setSubStatus(text) {
      subStatus = String(text ?? '');
    },
    isStepDone(stepId) {
      return completedSteps.has(stepId);
    },
    isCompleted() {
      return completedSteps.size >= steps.length;
    },
    getMistakes() {
      return mistakes.length;
    },
    getProgress() {
      const total = steps.length;
      const done = completedSteps.size;
      return { done, total, percent: Math.round((done / total) * 100) };
    },
    resetMock() {
      completedSteps.clear();
      mistakes.length = 0;
      infos.length = 0;
      subStatus = '';
    },
  };
}

function createMockContainer() {
  const listeners = new Map();
  return {
    innerHTML: '',
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatch(type, eventObj) {
      const fns = listeners.get(type) || [];
      for (const fn of fns) fn(eventObj);
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
  };
}

function createFakeClickEvent(attrs) {
  const target = {
    disabled: false,
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null;
    },
    closest(selector) {
      const match = /^\[([a-z0-9-]+)\]$/i.exec(selector);
      if (match && Object.prototype.hasOwnProperty.call(attrs, match[1])) {
        return target;
      }
      return null;
    },
  };
  return { target };
}

/* ==========================================================================
 * 1. M3 Module Contracts, Lifecycle & Locked-File Isolation
 * ========================================================================== */

describe('1. M3 Module Contracts, createGame API & Locked-File Isolation (W5..W8)', () => {
  it('registers cleanly in game-registry and satisfies GAME_ID, STEPS, and scoring contracts', () => {
    clearRegistry();
    for (const { expectedId, mod } of M3_GAMES) {
      assert.equal(mod.GAME_ID, expectedId);
      assert.ok(getManifestById(expectedId), `Manifest entry missing for ${expectedId}`);
      assert.ok(Array.isArray(mod.STEPS) && mod.STEPS.length >= 6, `${expectedId} must have >= 6 steps`);

      const seenIds = new Set();
      for (const step of mod.STEPS) {
        assert.ok(typeof step.id === 'string' && step.id.length > 0);
        assert.ok(!seenIds.has(step.id), `Duplicate step id ${step.id} in ${expectedId}`);
        seenIds.add(step.id);
        assert.ok(typeof step.label === 'string' && step.label.length >= 10);
        assert.ok(typeof step.norm === 'string' && step.norm.length >= 3);
      }

      // Scoring sanity: 0 and 1 mistake both pass (>= 80%)
      assert.equal(isPassingScore(calculateScore(mod.STEPS.length, 0)), true);
      assert.equal(isPassingScore(calculateScore(mod.STEPS.length, 1)), true);

      registerGameModule(mod.GAME_ID, mod);
      assert.equal(getGameModule(expectedId), mod);
    }
    clearRegistry();
  });

  it('mounts rich procedural SVG stage with viewBox 920x540, defs, keyboard hotspots, and clean reset()', () => {
    for (const { expectedId, mod } of M3_GAMES) {
      const engine = createMockEngine(mod.STEPS);
      const game = mod.createGame(engine);
      assert.equal(typeof game.mount, 'function');
      assert.equal(typeof game.reset, 'function');
      assert.equal(typeof game.getState, 'function');

      const stage = createMockContainer();
      const controls = createMockContainer();
      game.mount(stage, controls);

      const initialSvg = stage.innerHTML;
      const initialControls = controls.innerHTML;
      const initialState = game.getState();

      assert.ok(initialSvg.includes('<svg'), `${expectedId}: missing <svg`);
      assert.ok(initialSvg.includes('viewBox="0 0 920 540"'), `${expectedId}: wrong viewBox`);
      assert.ok(initialSvg.includes('data-testid="game-svg"'), `${expectedId}: missing data-testid="game-svg"`);
      assert.ok(initialSvg.includes('<defs'), `${expectedId}: missing <defs`);
      assert.ok(initialSvg.includes('role="button"'), `${expectedId}: missing keyboard SVG hotspot`);
      assert.ok(initialSvg.includes('tabindex="0"'), `${expectedId}: missing tabindex="0"`);
      assert.ok(initialControls.length > 50, `${expectedId}: controls tray empty`);

      // Reset restores clean deterministic initial state without throwing
      engine.resetMock();
      game.reset();
      assert.deepEqual(game.getState(), initialState);
      assert.equal(stage.innerHTML, initialSvg);
      assert.equal(controls.innerHTML, initialControls);
    }
  });

  it('enforces strict locked-file isolation & zero external images / feTurbulence in raw source', () => {
    const forbiddenSubstrings = [
      'index.html',
      'back-to-hub',
      'portal-hub',
      'terug naar overzicht',
      'alle oefeningen',
      'volgende oefening',
      'kies oefening',
    ];
    for (const { file } of M3_GAMES) {
      const raw = fs.readFileSync(path.join(REPO_ROOT, file), 'utf8');
      const lower = raw.toLowerCase();
      for (const token of forbiddenSubstrings) {
        assert.equal(
          lower.includes(token),
          false,
          `${file} contains forbidden locked-isolation token "${token}"`
        );
      }
      assert.equal(/\.html\b/i.test(raw), false, `${file} must not contain any .html reference`);
      assert.equal(/<img\b/i.test(raw), false, `${file} must not contain <img>`);
      assert.equal(/<image\b/i.test(raw), false, `${file} must not contain <image>`);
      assert.equal(/feTurbulence/i.test(raw), false, `${file} must not contain feTurbulence`);
    }
  });
});

/* ==========================================================================
 * 2. B1-K1-W5 — Machinale Werkplaats Pure Domain Logic & Mock Lifecycle
 * ========================================================================== */

describe('2. B1-K1-W5 — Machinale Werkplaats Pure Domain Logic', () => {
  it('validates FSC timber quality and rejects loose knot or non-FSC split timber', () => {
    const ok = w5.evaluateTimberSelection('beam-b');
    assert.equal(ok.ok, true);
    assert.equal(ok.beam.fscCertified, true);

    const knot = w5.evaluateTimberSelection('beam-a');
    assert.equal(knot.ok, false);
    assert.ok(knot.message.length >= 40);
    assert.match(knot.message, /knoest/i);

    const noFsc = w5.evaluateTimberSelection('beam-c');
    assert.equal(noFsc.ok, false);
    assert.match(noFsc.message, /FSC/i);

    assert.equal(w5.evaluateTimberSelection('unknown').ok, false);
  });

  it('calculates 3 mm kerf waste-side marking and rejects keeper-side & centerline cuts', () => {
    const waste = w5.evaluateKerfMarking('waste', 420, 3);
    assert.equal(waste.ok, true);
    assert.equal(waste.resultingLengthMm, 420);
    assert.equal(waste.deviationMm, 0);

    const center = w5.evaluateKerfMarking('center', 420, 3);
    assert.equal(center.ok, false);
    assert.equal(center.resultingLengthMm, 418.5);
    assert.equal(center.deviationMm, -1.5);

    const keeper = w5.evaluateKerfMarking('keeper', 420, 3);
    assert.equal(keeper.ok, false);
    assert.equal(keeper.resultingLengthMm, 417);
    assert.equal(keeper.deviationMm, -3);

    assert.equal(w5.evaluateKerfMarking('waste', NaN, 3).ok, false);
  });

  it('enforces parallel fence (60 ±1 mm) and blade height (+5 mm → 49 ±1 mm) exact boundaries', () => {
    assert.equal(w5.evaluateSawCalibration({ fenceMm: 59, bladeHeightMm: 48 }).ok, true);
    assert.equal(w5.evaluateSawCalibration({ fenceMm: 60, bladeHeightMm: 49 }).ok, true);
    assert.equal(w5.evaluateSawCalibration({ fenceMm: 61, bladeHeightMm: 50 }).ok, true);

    const fenceLow = w5.evaluateSawCalibration({ fenceMm: 58, bladeHeightMm: 49 });
    assert.equal(fenceLow.ok, false);
    assert.equal(fenceLow.fenceOk, false);
    assert.equal(fenceLow.bladeOk, true);

    const fenceHigh = w5.evaluateSawCalibration({ fenceMm: 62, bladeHeightMm: 49 });
    assert.equal(fenceHigh.ok, false);

    const bladeLow = w5.evaluateSawCalibration({ fenceMm: 60, bladeHeightMm: 47 });
    assert.equal(bladeLow.ok, false);
    assert.equal(bladeLow.bladeOk, false);

    const bladeHigh = w5.evaluateSawCalibration({ fenceMm: 60, bladeHeightMm: 51 });
    assert.equal(bladeHigh.ok, false);
    assert.match(bladeHigh.message, /terugslag/i);

    assert.equal(w5.evaluateSawCalibration({ fenceMm: NaN, bladeHeightMm: 49 }).ok, false);
  });

  it('enforces all 4 Arbo saw guards and <120 mm push-stick boundary (119 vs 120 mm)', () => {
    const allOk = w5.evaluateSawSafety({
      rivingKnife: true,
      guardLowered: true,
      dustExtraction: true,
      pushStick: true,
      stripWidthMm: 60,
    });
    assert.equal(allOk.ok, true);
    assert.equal(allOk.pushStickRequired, true);
    assert.deepEqual(allOk.missing, []);

    const missingPush119 = w5.evaluateSawSafety({
      rivingKnife: true,
      guardLowered: true,
      dustExtraction: true,
      pushStick: false,
      stripWidthMm: 119,
    });
    assert.equal(missingPush119.ok, false);
    assert.equal(missingPush119.pushStickRequired, true);
    assert.deepEqual(missingPush119.missing, ['pushStick']);
    assert.match(missingPush119.message, /duwhout/i);

    const okAt120WithoutPush = w5.evaluateSawSafety({
      rivingKnife: true,
      guardLowered: true,
      dustExtraction: true,
      pushStick: false,
      stripWidthMm: 120,
    });
    assert.equal(okAt120WithoutPush.ok, true);
    assert.equal(okAt120WithoutPush.pushStickRequired, false);

    const missingAll = w5.evaluateSawSafety({
      rivingKnife: false,
      guardLowered: false,
      dustExtraction: false,
      pushStick: false,
      stripWidthMm: 60,
    });
    assert.equal(missingAll.ok, false);
    assert.equal(missingAll.missing.length, 4);
  });

  it('validates 90° joint assembly and ≤ 1,0 mm fit tolerance boundaries', () => {
    assert.equal(w5.evaluateJointAssembly('half-lap-square').ok, true);
    assert.equal(w5.evaluateJointAssembly('butt-nail').ok, false);
    assert.equal(w5.evaluateJointAssembly('hammer-no-square').ok, false);

    assert.equal(w5.evaluateJointFit(0.0).ok, true);
    assert.equal(w5.evaluateJointFit(1.0).ok, true);
    assert.equal(w5.evaluateJointFit(-1.0).ok, true);
    assert.equal(w5.evaluateJointFit(1.1).ok, false);
    assert.equal(w5.evaluateJointFit(-1.1).ok, false);
    assert.equal(w5.evaluateJointFit(NaN).ok, false);
  });

  it('completes full W5 happy-path & mistake lifecycle in mock DOM', () => {
    const engine = createMockEngine(w5.STEPS);
    const game = w5.createGame(engine);
    const stage = createMockContainer();
    const controls = createMockContainer();
    game.mount(stage, controls);

    // Mistake on knot beam
    controls.dispatch('click', createFakeClickEvent({ 'data-wp-action': 'select-beam-a' }));
    assert.equal(engine.getMistakes(), 1);
    assert.ok(engine.mistakes[0].body.length >= 40);

    // Complete all 6 steps
    controls.dispatch('click', createFakeClickEvent({ 'data-wp-action': 'select-beam-b' }));
    controls.dispatch('click', createFakeClickEvent({ 'data-wp-action': 'kerf-waste' }));
    controls.dispatch('input', { target: { value: '60', getAttribute: () => 'w5-slider-fence' } });
    controls.dispatch('input', { target: { value: '49', getAttribute: () => 'w5-slider-blade' } });
    controls.dispatch('click', createFakeClickEvent({ 'data-wp-action': 'confirm-cal' }));
    for (const key of ['rivingKnife', 'guardLowered', 'dustExtraction', 'pushStick']) {
      controls.dispatch('change', { target: { checked: true, getAttribute: () => key } });
    }
    controls.dispatch('click', createFakeClickEvent({ 'data-wp-action': 'start-saw' }));
    controls.dispatch('click', createFakeClickEvent({ 'data-wp-action': 'assemble-half-lap' }));
    controls.dispatch('input', { target: { value: '0', getAttribute: () => 'w5-slider-joint-fit' } });
    controls.dispatch('click', createFakeClickEvent({ 'data-wp-action': 'verify-fit' }));

    assert.equal(engine.isCompleted(), true);
    assert.equal(engine.getProgress().done, 6);
    game.reset();
    assert.equal(game.getState().fenceMm, 84);
  });
});

/* ==========================================================================
 * 3. B1-K1-W6 — Kraan-Hijsregie & Prefab HSB Pure Domain Logic
 * ========================================================================== */

describe('3. B1-K1-W6 — Kraan-Hijsregie & Prefab HSB Pure Domain Logic', () => {
  it('validates element code HSB-W03 and rejects HSB-W04 / HSB-W01', () => {
    assert.equal(w6.evaluateElementSelection('HSB-W03').ok, true);
    const w04 = w6.evaluateElementSelection('HSB-W04');
    assert.equal(w04.ok, false);
    assert.match(w04.message, /B-2/);
    assert.equal(w6.evaluateElementSelection('HSB-W01').ok, false);
    assert.equal(w6.evaluateElementSelection('').ok, false);
  });

  it('enforces opening clearance [2, 10] mm, compriband, and shims boundaries', () => {
    assert.equal(
      w6.evaluateOpeningPrep({ measuredOpeningMm: 2802, compribandPlaced: true, shimsPlaced: true }).ok,
      true
    );
    assert.equal(
      w6.evaluateOpeningPrep({ measuredOpeningMm: 2810, compribandPlaced: true, shimsPlaced: true }).ok,
      true
    );
    assert.equal(
      w6.evaluateOpeningPrep({ measuredOpeningMm: 2801, compribandPlaced: true, shimsPlaced: true }).ok,
      false
    );
    assert.equal(
      w6.evaluateOpeningPrep({ measuredOpeningMm: 2811, compribandPlaced: true, shimsPlaced: true }).ok,
      false
    );
    assert.equal(
      w6.evaluateOpeningPrep({ measuredOpeningMm: 2804, compribandPlaced: false, shimsPlaced: true }).ok,
      false
    );
    assert.equal(
      w6.evaluateOpeningPrep({ measuredOpeningMm: NaN, compribandPlaced: true, shimsPlaced: true }).ok,
      false
    );
  });

  it('enforces danger zone clearing, wind <= 6 Bft limit, and strict Dutch hand-signal state machine', () => {
    assert.equal(w6.evaluateHoistReadiness({ workerClear: false, windBft: 4 }).ok, false);
    assert.equal(w6.evaluateHoistReadiness({ workerClear: true, windBft: 6 }).ok, true);
    assert.equal(w6.evaluateHoistReadiness({ workerClear: true, windBft: 7 }).ok, false);
    assert.equal(w6.evaluateHoistReadiness({ workerClear: true, windBft: NaN }).ok, false);

    // Out-of-order signals must reject without advancing phase
    const wrongOrder = w6.evaluateCraneSignal('attached', 'zwenken', { workerClear: true });
    assert.equal(wrongOrder.ok, false);
    assert.equal(wrongOrder.nextPhase, 'attached');

    const s1 = w6.evaluateCraneSignal('attached', 'hijsen', { workerClear: true });
    assert.equal(s1.ok, true);
    assert.equal(s1.nextPhase, 'lifted');
    assert.equal(s1.completedStep, null);

    const s2 = w6.evaluateCraneSignal('lifted', 'zwenken', { workerClear: true });
    assert.equal(s2.ok, true);
    assert.equal(s2.nextPhase, 'positioned');
    assert.equal(s2.completedStep, 'crane-hoist-slew');

    const s3 = w6.evaluateCraneSignal('positioned', 'zakken', { workerClear: true });
    assert.equal(s3.ok, true);
    assert.equal(s3.nextPhase, 'landed');

    const wrongStop = w6.evaluateCraneSignal('landed', 'noodstop', { workerClear: true });
    assert.equal(wrongStop.ok, false);
    assert.equal(wrongStop.nextPhase, 'landed');

    const s4 = w6.evaluateCraneSignal('landed', 'stop', { workerClear: true });
    assert.equal(s4.ok, true);
    assert.equal(s4.nextPhase, 'stopped');
    assert.equal(s4.completedStep, 'crane-lower-stop');
  });

  it('enforces plumb ±0,5°, 2 props, anchors, and blocks premature unhooking with tilts: true', () => {
    assert.equal(
      w6.evaluatePlumbAndProps({ tiltDeg: 0.5, propsCount: 2, anchorsSecured: true }).ok,
      true
    );
    assert.equal(
      w6.evaluatePlumbAndProps({ tiltDeg: -0.5, propsCount: 2, anchorsSecured: true }).ok,
      true
    );
    assert.equal(
      w6.evaluatePlumbAndProps({ tiltDeg: 0.6, propsCount: 2, anchorsSecured: true }).ok,
      false
    );
    assert.equal(
      w6.evaluatePlumbAndProps({ tiltDeg: 0, propsCount: 1, anchorsSecured: true }).ok,
      false
    );

    const premature = w6.evaluateUnhookSafety({
      plumbConfirmed: false,
      propsCount: 1,
      anchorsSecured: false,
    });
    assert.equal(premature.ok, false);
    assert.equal(premature.tilts, true);
    assert.match(premature.title, /KANTELGEVAAR/i);

    const safeUnhook = w6.evaluateUnhookSafety({
      plumbConfirmed: true,
      propsCount: 2,
      anchorsSecured: true,
    });
    assert.equal(safeUnhook.ok, true);
    assert.equal(safeUnhook.tilts, false);

    assert.equal(w6.evaluatePropRemovalRule('after-curing-and-coupling').ok, true);
    assert.equal(w6.evaluatePropRemovalRule('after-2-hours').ok, false);
    assert.equal(w6.evaluatePropRemovalRule('before-coupling').ok, false);
  });
});

/* ==========================================================================
 * 4. B1-K1-W7 — PKVW Hardware, <= 3 mm Protrusion, 3D-Hinge Math & Function Test
 * ========================================================================== */

describe('4. B1-K1-W7 — PKVW Hardware, ≤ 3 mm Protrusion, 3D-Hinge Math & Function Test', () => {
  it('validates all 4 hardware zones and returns substantive Dutch normative feedback on every wrong choice', () => {
    for (const zone of w7.HARDWARE_ZONES) {
      let validCount = 0;
      for (const opt of zone.options) {
        const res = w7.evaluateHardwareSelection(zone.id, opt.id);
        assert.equal(res.valid, opt.valid);
        assert.ok(res.feedback.length >= 40, `Short feedback on ${zone.id}:${opt.id}`);
        if (opt.valid) validCount += 1;
      }
      assert.equal(validCount, 1, `Zone ${zone.id} must have exactly 1 valid PKVW option`);
    }
  });

  it('enforces exact ≤ 3,0 mm cylinder protrusion and SKG*** anti-snap boundaries', () => {
    assert.equal(w7.evaluateCylinderProtrusion(0.0, { skgStars: 3, antiSnap: true }).valid, true);
    assert.equal(w7.evaluateCylinderProtrusion(2.0, { skgStars: 3, antiSnap: true }).valid, true);
    assert.equal(w7.evaluateCylinderProtrusion(3.0, { skgStars: 3, antiSnap: true }).valid, true);

    const over31 = w7.evaluateCylinderProtrusion(3.1, { skgStars: 3, antiSnap: true });
    assert.equal(over31.valid, false);
    assert.match(over31.feedback, /3,0 mm|PKVW/i);

    assert.equal(w7.evaluateCylinderProtrusion(6.0, { skgStars: 3, antiSnap: true }).valid, false);
    assert.equal(w7.evaluateCylinderProtrusion(-0.5, { skgStars: 3, antiSnap: true }).valid, false);
    assert.equal(w7.evaluateCylinderProtrusion(NaN, { skgStars: 3, antiSnap: true }).valid, false);

    const noAntiSnap = w7.evaluateCylinderProtrusion(2.0, { skgStars: 3, antiSnap: false });
    assert.equal(noAntiSnap.valid, false);
    assert.match(noAntiSnap.feedback, /kerntrek|SKG/i);

    const lowStars = w7.evaluateCylinderProtrusion(2.0, { skgStars: 2, antiSnap: true });
    assert.equal(lowStars.valid, false);
  });

  it('computes 3D-hinge gaps accurately, enforces [2.5, 3.0] mm boundaries, and proves sequential convergence', () => {
    const init = w7.computeDoorGaps();
    assert.equal(init.allGapsOk, false);
    assert.equal(init.allOk, false);
    assert.ok(init.boven > 3.0 && init.onder < 2.5);
    assert.ok(init.slotzijde < 2.5 && init.scharnierzijde > 3.0);

    const target = w7.computeDoorGaps({ heightMm: 3.6, lateralMm: 2.4, compressionMm: 4.0 });
    assert.equal(target.boven, 2.8);
    assert.equal(target.onder, 2.8);
    assert.equal(target.slotzijde, 2.8);
    assert.equal(target.scharnierzijde, 2.8);
    assert.equal(target.aandruk, 2.8);
    assert.equal(target.allGapsOk, true);
    assert.equal(target.allOk, true);

    // Exact inclusive boundaries
    assert.equal(w7.computeDoorGaps({ heightMm: 3.4, lateralMm: 2.4, compressionMm: 4.0 }).heightOk, true);
    assert.equal(w7.computeDoorGaps({ heightMm: 3.8, lateralMm: 2.4, compressionMm: 4.0 }).heightOk, true);
    assert.equal(w7.computeDoorGaps({ heightMm: 3.2, lateralMm: 2.4, compressionMm: 4.0 }).heightOk, false);
    assert.equal(w7.computeDoorGaps({ heightMm: 4.0, lateralMm: 2.4, compressionMm: 4.0 }).heightOk, false);

    assert.equal(w7.computeDoorGaps({ heightMm: 3.6, lateralMm: 2.2, compressionMm: 4.0 }).lateralOk, true);
    assert.equal(w7.computeDoorGaps({ heightMm: 3.6, lateralMm: 2.6, compressionMm: 4.0 }).lateralOk, true);
    assert.equal(w7.computeDoorGaps({ heightMm: 3.6, lateralMm: 2.0, compressionMm: 4.0 }).lateralOk, false);
    assert.equal(w7.computeDoorGaps({ heightMm: 3.6, lateralMm: 2.8, compressionMm: 4.0 }).lateralOk, false);

    assert.equal(w7.computeDoorGaps({ heightMm: 3.6, lateralMm: 2.4, compressionMm: 3.6 }).compressionOk, true);
    assert.equal(w7.computeDoorGaps({ heightMm: 3.6, lateralMm: 2.4, compressionMm: 4.4 }).compressionOk, true);
    assert.equal(w7.computeDoorGaps({ heightMm: 3.6, lateralMm: 2.4, compressionMm: 4.5 }).compressionOk, true);
    assert.equal(w7.computeDoorGaps({ heightMm: 3.6, lateralMm: 2.4, compressionMm: 3.5 }).compressionOk, true);
    assert.equal(w7.computeDoorGaps({ heightMm: 3.6, lateralMm: 2.4, compressionMm: 3.4 }).compressionOk, false);
    assert.equal(w7.computeDoorGaps({ heightMm: 3.6, lateralMm: 2.4, compressionMm: 4.6 }).compressionOk, false);
    assert.equal(w7.computeDoorGaps({ heightMm: 3.6, lateralMm: 2.4, compressionMm: 4.8 }).compressionOk, false);

    // Sequential 1-axis-at-a-time calibration convergence proof (matching E2E calibrate_sliders)
    let curH = w7.CALIBRATION_CONFIG.height.initial;
    let curL = w7.CALIBRATION_CONFIG.lateral.initial;
    let curC = w7.CALIBRATION_CONFIG.compression.initial;

    const scoreGaps = (g) =>
      (g.bovenOk ? 4 : 0) +
      (g.onderOk ? 4 : 0) +
      (g.slotzijdeOk ? 4 : 0) +
      (g.scharnierzijdeOk ? 4 : 0) +
      (g.compressionOk ? 4 : 0);

    let bestH = curH;
    let bestScore = -1;
    for (let v = 0; v <= 60; v += 2) {
      const val = v / 10;
      const sc = scoreGaps(w7.computeDoorGaps({ heightMm: val, lateralMm: curL, compressionMm: curC }));
      if (sc > bestScore) {
        bestScore = sc;
        bestH = val;
      }
    }
    curH = bestH;
    assert.equal(w7.computeDoorGaps({ heightMm: curH, lateralMm: curL, compressionMm: curC }).heightOk, true);

    let bestL = curL;
    bestScore = -1;
    for (let v = 0; v <= 60; v += 2) {
      const val = v / 10;
      const sc = scoreGaps(w7.computeDoorGaps({ heightMm: curH, lateralMm: val, compressionMm: curC }));
      if (sc > bestScore) {
        bestScore = sc;
        bestL = val;
      }
    }
    curL = bestL;
    const afterL = w7.computeDoorGaps({ heightMm: curH, lateralMm: curL, compressionMm: curC });
    assert.equal(afterL.heightOk && afterL.lateralOk, true);

    let bestC = curC;
    bestScore = -1;
    for (let v = 0; v <= 60; v += 2) {
      const val = v / 10;
      const sc = scoreGaps(w7.computeDoorGaps({ heightMm: curH, lateralMm: curL, compressionMm: val }));
      if (sc > bestScore) {
        bestScore = sc;
        bestC = val;
      }
    }
    curC = bestC;
    const finalEval = w7.evaluateCalibration({ heightMm: curH, lateralMm: curL, compressionMm: curC });
    assert.equal(finalEval.valid, true);
  });

  it('validates turn/tilt function test order and blocks locking before testing both modes', () => {
    const earlyLock = w7.evaluateFunctionTestAction(
      { testedDraai: false, testedKiep: false, locked: false },
      'vergrendel'
    );
    assert.equal(earlyLock.valid, false);
    assert.equal(earlyLock.mistake, true);

    // Order A: draai -> kiep -> vergrendel
    const a1 = w7.evaluateFunctionTestAction({}, 'draai');
    assert.equal(a1.valid, true);
    assert.equal(a1.completedStepId, null);
    const a2 = w7.evaluateFunctionTestAction(a1.nextState, 'kiep');
    assert.equal(a2.valid, true);
    assert.equal(a2.completedStepId, 'draai_kiep_test');
    const a3 = w7.evaluateFunctionTestAction(a2.nextState, 'vergrendel');
    assert.equal(a3.valid, true);
    assert.equal(a3.completedStepId, 'vergrendel_pkvw');
    assert.equal(a3.nextState.locked, true);

    // Order B: kiep -> draai
    const b1 = w7.evaluateFunctionTestAction({}, 'kiep');
    const b2 = w7.evaluateFunctionTestAction(b1.nextState, 'draai');
    assert.equal(b2.completedStepId, 'draai_kiep_test');
  });
});

/* ==========================================================================
 * 5. B1-K1-W8 — Circulaire Afvalstraat (10 Items / 8 Streams) & Gereedschapszorg
 * ========================================================================== */

describe('5. B1-K1-W8 — Circulaire Afvalstraat (10 Items / 8 Streams) & Gereedschapszorg', () => {
  it('maps all 10 items onto exact 8 streams with zero orphans and full stream coverage', () => {
    const expectedStreams = [
      'a_hout',
      'b_hout',
      'c_hout',
      'gips',
      'metaal',
      'folie',
      'kca',
      'hergebruik',
    ];
    assert.deepEqual(
      w8.WASTE_STREAMS.map((s) => s.id),
      expectedStreams
    );
    assert.equal(w8.WASTE_ITEMS.length, 10);

    const streamCounts = new Map(expectedStreams.map((id) => [id, 0]));
    for (const item of w8.WASTE_ITEMS) {
      assert.ok(streamCounts.has(item.correctStream), `Orphan stream on ${item.id}`);
      streamCounts.set(item.correctStream, streamCounts.get(item.correctStream) + 1);

      const ok = w8.classifyWasteItem(item.id, item.correctStream);
      assert.equal(ok.valid, true);
      assert.equal(ok.penaltyEur, 0);
    }

    for (const [streamId, count] of streamCounts.entries()) {
      assert.ok(count >= 1, `Stream ${streamId} has no items mapped`);
    }
  });

  it('triggers authentic milieu penalties and Dutch normative feedback on contamination traps', () => {
    const cInA = w8.classifyWasteItem('schuttingplank_groen', 'a_hout');
    assert.equal(cInA.valid, false);
    assert.ok(cInA.penaltyEur >= 300);
    assert.match(cInA.feedback, /C-hout|geïmpregneerd|vervuiling/i);

    const purInFolie = w8.classifyWasteItem('pur_spuitbus', 'folie');
    assert.equal(purInFolie.valid, false);
    assert.ok(purInFolie.penaltyEur >= 300);
    assert.match(purInFolie.feedback, /KCA|chemisch/i);

    const kitInA = w8.classifyWasteItem('kitkoker', 'a_hout');
    assert.equal(kitInA.valid, false);
    assert.ok(kitInA.penaltyEur >= 300);

    const bInA = w8.classifyWasteItem('kozijnstijl_geschilderd', 'a_hout');
    assert.equal(bInA.valid, false);
    assert.match(bInA.feedback, /verf|B-hout/i);

    const reuseInA = w8.classifyWasteItem('multiplexplaat_heel', 'a_hout');
    assert.equal(reuseInA.valid, false);
    assert.match(reuseInA.feedback, /circulair|hergebruik/i);

    const gipsInA = w8.classifyWasteItem('gipsplaatresten', 'a_hout');
    assert.equal(gipsInA.valid, false);
    assert.match(gipsInA.feedback, /gips/i);
  });

  it('tracks sorting progress cleanly (empty, partial, duplicate-safe, and complete)', () => {
    const empty = w8.getSortingProgress([]);
    assert.equal(empty.done, 0);
    assert.equal(empty.total, 10);
    assert.equal(empty.nextItemId, 'schuttingplank_groen');
    assert.equal(empty.phaseComplete, false);

    const dup = w8.getSortingProgress(['schuttingplank_groen', 'schuttingplank_groen', 'invalid_id']);
    assert.equal(dup.done, 1);

    const allIds = w8.WASTE_ITEMS.map((i) => i.id);
    const full = w8.getSortingProgress(new Set(allIds));
    assert.equal(full.done, 10);
    assert.equal(full.phaseComplete, true);
    assert.equal(full.nextItemId, null);
    assert.equal(full.circularSavedCount, 2);
  });

  it('validates all 4 daily maintenance tasks (stofklasse M, NEN 3140, transportgereed, accu)', () => {
    const vacOk = w8.evaluateMaintenanceAction('maint_stofzuiger', 'maint-stofzuiger-m');
    assert.equal(vacOk.valid, true);
    const broomErr = w8.evaluateMaintenanceAction('maint_stofzuiger', 'maint-bezem-droog');
    assert.equal(broomErr.valid, false);
    assert.match(broomErr.feedback, /stofklasse M|kwarts|hout/i);

    const tagOk = w8.evaluateMaintenanceAction('maint_decoupeerzaag', 'maint-label-defect');
    assert.equal(tagOk.valid, true);
    const tapeErr = w8.evaluateMaintenanceAction('maint_decoupeerzaag', 'maint-negeren-tape');
    assert.equal(tapeErr.valid, false);
    assert.match(tapeErr.feedback, /NEN 3140/i);

    assert.equal(
      w8.evaluateMaintenanceAction('maint_transportgereed', 'maint-opgelat-spanband').valid,
      true
    );
    assert.equal(
      w8.evaluateMaintenanceAction('maint_transportgereed', 'maint-los-vloer').valid,
      false
    );

    assert.equal(
      w8.evaluateMaintenanceAction('maint_accu_gereedschap', 'maint-accu-laden').valid,
      true
    );
    assert.equal(
      w8.evaluateMaintenanceAction('maint_accu_gereedschap', 'maint-onverzorgd').valid,
      false
    );
  });
});

/* ==========================================================================
 * 6. Regression Suite — Null Safety, Coercion Rejection & Unrounded Tolerances
 * ========================================================================== */

describe('6. Pure-Domain Hardening — Null Guards, Coercion Rejection & Unrounded Boundaries', () => {
  it('handles null and non-object inputs safely without throwing across all 11 pure-domain functions', () => {
    assert.equal(w5.evaluateSawCalibration(null).ok, false);
    assert.equal(w5.evaluateSawSafety(null).ok, false);

    assert.equal(w6.evaluateOpeningPrep(null).ok, false);
    assert.equal(w6.evaluateHoistReadiness(null).ok, false);
    assert.equal(w6.evaluateCraneSignal(null, null, null).ok, false);
    assert.equal(w6.evaluatePlumbAndProps(null).ok, false);
    assert.equal(w6.evaluateUnhookSafety(null).ok, false);

    assert.equal(w7.evaluateCylinderProtrusion(null, null).valid, false);
    assert.equal(w7.computeDoorGaps(null).allOk, false);
    assert.equal(w7.evaluateCalibration(null).valid, false);
    assert.equal(w7.evaluateFunctionTestAction(null, 'vergrendel').valid, false);
    assert.equal(w7.evaluateFunctionTestAction(null, 'draai').valid, true);
  });

  it('rejects null, empty/whitespace string, and boolean numeric coercions plus non-positive dimensions', () => {
    for (const bad of [null, '', '   ', false, true]) {
      assert.equal(w5.evaluateJointFit(bad).ok, false, `w5.evaluateJointFit(${String(bad)})`);
      assert.equal(
        w5.evaluateKerfMarking('waste', bad, 3).ok,
        false,
        `w5.evaluateKerfMarking target=${String(bad)}`
      );
      assert.equal(
        w5.evaluateSawCalibration({ fenceMm: bad, bladeHeightMm: 49 }).ok,
        false,
        `w5.evaluateSawCalibration fence=${String(bad)}`
      );
      assert.equal(
        w5.evaluateSawSafety({
          rivingKnife: true,
          guardLowered: true,
          dustExtraction: true,
          pushStick: true,
          stripWidthMm: bad,
        }).ok,
        false,
        `w5.evaluateSawSafety width=${String(bad)}`
      );
      assert.equal(
        w6.evaluateOpeningPrep({
          measuredOpeningMm: bad,
          compribandPlaced: true,
          shimsPlaced: true,
        }).ok,
        false,
        `w6.evaluateOpeningPrep opening=${String(bad)}`
      );
      assert.equal(
        w6.evaluateHoistReadiness({ workerClear: true, windBft: bad }).ok,
        false,
        `w6.evaluateHoistReadiness wind=${String(bad)}`
      );
      assert.equal(
        w6.evaluatePlumbAndProps({ tiltDeg: bad, propsCount: 2, anchorsSecured: true }).ok,
        false,
        `w6.evaluatePlumbAndProps tilt=${String(bad)}`
      );
      assert.equal(
        w7.evaluateCylinderProtrusion(bad, { skgStars: 3, antiSnap: true }).valid,
        false,
        `w7.evaluateCylinderProtrusion(${String(bad)})`
      );
      assert.equal(
        w7.computeDoorGaps({ heightMm: bad, lateralMm: 2.4, compressionMm: 4.0 }).allOk,
        false,
        `w7.computeDoorGaps height=${String(bad)}`
      );
    }

    // Reject non-positive timberThicknessMm and elementWidthMm
    assert.equal(
      w5.evaluateSawCalibration({ fenceMm: 60, bladeHeightMm: 0, timberThicknessMm: -5 }).ok,
      false
    );
    assert.equal(
      w5.evaluateSawCalibration({ fenceMm: 60, bladeHeightMm: 5, timberThicknessMm: 0 }).ok,
      false
    );
    assert.equal(
      w6.evaluateOpeningPrep({
        measuredOpeningMm: 4,
        elementWidthMm: 0,
        compribandPlaced: true,
        shimsPlaced: true,
      }).ok,
      false
    );
    assert.equal(
      w6.evaluateOpeningPrep({
        measuredOpeningMm: -2,
        elementWidthMm: -6,
        compribandPlaced: true,
        shimsPlaced: true,
      }).ok,
      false
    );
  });

  it('compares unrounded raw values against tolerance norms (rejecting 1.01, 58.99, 2801.99, c=4.52, etc.)', () => {
    // W5 Joint fit: norm <= 1.0 mm
    assert.equal(w5.evaluateJointFit(1.01).ok, false);
    assert.equal(w5.evaluateJointFit(-1.01).ok, false);

    // W5 Saw calibration: fence 60 ±1 mm, blade 49 ±1 mm
    assert.equal(w5.evaluateSawCalibration({ fenceMm: 58.99, bladeHeightMm: 49 }).ok, false);
    assert.equal(w5.evaluateSawCalibration({ fenceMm: 61.01, bladeHeightMm: 49 }).ok, false);
    assert.equal(w5.evaluateSawCalibration({ fenceMm: 60, bladeHeightMm: 47.99 }).ok, false);
    assert.equal(w5.evaluateSawCalibration({ fenceMm: 60, bladeHeightMm: 50.01 }).ok, false);

    // W6 Opening prep: clearance [2, 10] mm
    assert.equal(
      w6.evaluateOpeningPrep({ measuredOpeningMm: 2801.99, compribandPlaced: true, shimsPlaced: true }).ok,
      false
    );
    assert.equal(
      w6.evaluateOpeningPrep({ measuredOpeningMm: 2810.01, compribandPlaced: true, shimsPlaced: true }).ok,
      false
    );

    // W7 3D-hinge gaps: raw [2.5, 3.0] mm before 1-decimal rounding
    assert.equal(
      w7.computeDoorGaps({ heightMm: 3.6, lateralMm: 2.4, compressionMm: 4.52 }).compressionOk,
      false
    );
    assert.equal(
      w7.computeDoorGaps({ heightMm: 3.6, lateralMm: 2.4, compressionMm: 3.48 }).compressionOk,
      false
    );
    assert.equal(
      w7.computeDoorGaps({ heightMm: 3.6 + 0.26 / 0.75, lateralMm: 2.4, compressionMm: 4.0 }).heightOk,
      false
    );
    assert.equal(
      w7.computeDoorGaps({ heightMm: 3.6 - 0.26 / 0.75, lateralMm: 2.4, compressionMm: 4.0 }).heightOk,
      false
    );

    // All valid discrete slider steps within norm must still pass
    for (const h of [3.4, 3.6, 3.8]) {
      for (const l of [2.2, 2.4, 2.6]) {
        for (const c of [3.6, 3.8, 4.0, 4.2, 4.4]) {
          assert.equal(
            w7.computeDoorGaps({ heightMm: h, lateralMm: l, compressionMm: c }).allOk,
            true,
            `Expected valid slider combo h=${h}, l=${l}, c=${c} to pass`
          );
        }
      }
    }

    // W5 custom timberThicknessMm interpolation consistency in success message
    const customThicknessOk = w5.evaluateSawCalibration({
      fenceMm: 60,
      bladeHeightMm: 43,
      timberThicknessMm: 38,
    });
    assert.equal(customThicknessOk.ok, true);
    assert.match(customThicknessOk.message, /38 mm vuren/);
  });

  it('rejects non-primitive/array/Date/object/Symbol fuzz inputs without throwing across all W5..W8 pure-domain functions', () => {
    const sym = Symbol('fuzz');
    const nullProto = Object.create(null);
    const fuzzValues = [
      { label: '[]', val: [] },
      { label: '[0]', val: [0] },
      { label: '[60]', val: [60] },
      { label: '[49]', val: [49] },
      { label: '[3]', val: [3] },
      { label: '[3.6]', val: [3.6] },
      { label: 'new Date(0)', val: new Date(0) },
      { label: '{}', val: {} },
      { label: 'Object.create(null)', val: nullProto },
      { label: "Symbol('fuzz')", val: sym },
    ];

    for (const { label, val } of fuzzValues) {
      // W5 pure-domain functions
      assert.equal(w5.evaluateTimberSelection(val).ok, false, `w5.evaluateTimberSelection(${label})`);
      assert.equal(w5.evaluateKerfMarking('waste', val, 3).ok, false, `w5.evaluateKerfMarking target=${label}`);
      assert.equal(w5.evaluateKerfMarking('waste', 420, val).ok, false, `w5.evaluateKerfMarking kerf=${label}`);
      assert.equal(w5.evaluateKerfMarking(val, val, val).ok, false, `w5.evaluateKerfMarking all=${label}`);
      assert.equal(
        w5.evaluateSawCalibration({ fenceMm: val, bladeHeightMm: 49 }).ok,
        false,
        `w5.evaluateSawCalibration fence=${label}`
      );
      assert.equal(
        w5.evaluateSawCalibration({ fenceMm: 60, bladeHeightMm: val }).ok,
        false,
        `w5.evaluateSawCalibration blade=${label}`
      );
      assert.equal(
        w5.evaluateSawCalibration({ fenceMm: 60, bladeHeightMm: 49, timberThicknessMm: val }).ok,
        false,
        `w5.evaluateSawCalibration thickness=${label}`
      );
      assert.equal(w5.evaluateSawCalibration(val).ok, false, `w5.evaluateSawCalibration(${label})`);
      assert.equal(
        w5.evaluateSawSafety({
          rivingKnife: true,
          guardLowered: true,
          dustExtraction: true,
          pushStick: true,
          stripWidthMm: val,
        }).ok,
        false,
        `w5.evaluateSawSafety stripWidthMm=${label}`
      );
      assert.equal(w5.evaluateSawSafety(val).ok, false, `w5.evaluateSawSafety(${label})`);
      assert.equal(w5.evaluateJointAssembly(val).ok, false, `w5.evaluateJointAssembly(${label})`);
      assert.equal(w5.evaluateJointFit(val).ok, false, `w5.evaluateJointFit(${label})`);
      assert.equal(w5.evaluateJointFit(0, val).ok, false, `w5.evaluateJointFit maxGap=${label}`);

      // W6 pure-domain functions
      assert.equal(w6.evaluateElementSelection(val).ok, false, `w6.evaluateElementSelection(${label})`);
      assert.equal(
        w6.evaluateOpeningPrep({
          measuredOpeningMm: val,
          compribandPlaced: true,
          shimsPlaced: true,
        }).ok,
        false,
        `w6.evaluateOpeningPrep opening=${label}`
      );
      assert.equal(
        w6.evaluateOpeningPrep({
          measuredOpeningMm: 2804,
          elementWidthMm: val,
          compribandPlaced: true,
          shimsPlaced: true,
        }).ok,
        false,
        `w6.evaluateOpeningPrep elementWidth=${label}`
      );
      assert.equal(w6.evaluateOpeningPrep(val).ok, false, `w6.evaluateOpeningPrep(${label})`);
      assert.equal(
        w6.evaluateHoistReadiness({ workerClear: true, windBft: val }).ok,
        false,
        `w6.evaluateHoistReadiness wind=${label}`
      );
      assert.equal(
        w6.evaluateHoistReadiness({ workerClear: true, windBft: 4, maxWindBft: val }).ok,
        false,
        `w6.evaluateHoistReadiness maxWind=${label}`
      );
      assert.equal(w6.evaluateHoistReadiness(val).ok, false, `w6.evaluateHoistReadiness(${label})`);
      assert.equal(
        w6.evaluateCraneSignal('attached', 'hijsen', { workerClear: true, windBft: val }).ok,
        false,
        `w6.evaluateCraneSignal wind=${label}`
      );
      assert.equal(w6.evaluateCraneSignal(val, val, val).ok, false, `w6.evaluateCraneSignal(${label})`);
      assert.equal(
        w6.evaluatePlumbAndProps({ tiltDeg: val, propsCount: 2, anchorsSecured: true }).ok,
        false,
        `w6.evaluatePlumbAndProps tilt=${label}`
      );
      assert.equal(
        w6.evaluatePlumbAndProps({ tiltDeg: 0, propsCount: val, anchorsSecured: true }).ok,
        false,
        `w6.evaluatePlumbAndProps props=${label}`
      );
      assert.equal(
        w6.evaluatePlumbAndProps({ tiltDeg: 0, propsCount: 2, anchorsSecured: true, toleranceDeg: val }).ok,
        false,
        `w6.evaluatePlumbAndProps tol=${label}`
      );
      assert.equal(w6.evaluatePlumbAndProps(val).ok, false, `w6.evaluatePlumbAndProps(${label})`);
      assert.equal(
        w6.evaluateUnhookSafety({ plumbConfirmed: true, propsCount: val, anchorsSecured: true }).ok,
        false,
        `w6.evaluateUnhookSafety props=${label}`
      );
      assert.equal(w6.evaluateUnhookSafety(val).ok, false, `w6.evaluateUnhookSafety(${label})`);
      assert.equal(w6.evaluatePropRemovalRule(val).ok, false, `w6.evaluatePropRemovalRule(${label})`);

      // W7 pure-domain functions
      assert.equal(
        w7.evaluateCylinderProtrusion(val, { skgStars: 3, antiSnap: true }).valid,
        false,
        `w7.evaluateCylinderProtrusion(${label})`
      );
      assert.equal(
        w7.evaluateCylinderProtrusion(2.0, { skgStars: val, antiSnap: true }).valid,
        false,
        `w7.evaluateCylinderProtrusion skgStars=${label}`
      );
      assert.equal(
        w7.evaluateCylinderProtrusion(val, val).valid,
        false,
        `w7.evaluateCylinderProtrusion(${label}, ${label})`
      );
      assert.equal(
        w7.evaluateHardwareSelection(val, val).valid,
        false,
        `w7.evaluateHardwareSelection(${label})`
      );
      assert.equal(
        w7.computeDoorGaps({ heightMm: val, lateralMm: 2.4, compressionMm: 4.0 }).allOk,
        false,
        `w7.computeDoorGaps height=${label}`
      );
      assert.equal(
        w7.computeDoorGaps({ heightMm: 3.6, lateralMm: val, compressionMm: 4.0 }).allOk,
        false,
        `w7.computeDoorGaps lateral=${label}`
      );
      assert.equal(
        w7.computeDoorGaps({ heightMm: 3.6, lateralMm: 2.4, compressionMm: val }).allOk,
        false,
        `w7.computeDoorGaps compression=${label}`
      );
      assert.equal(w7.computeDoorGaps(val).allOk, false, `w7.computeDoorGaps(${label})`);
      assert.equal(
        w7.evaluateCalibration({ heightMm: val, lateralMm: 2.4, compressionMm: 4.0 }).valid,
        false,
        `w7.evaluateCalibration height=${label}`
      );
      assert.equal(w7.evaluateCalibration(val).valid, false, `w7.evaluateCalibration(${label})`);
      assert.equal(
        w7.evaluateFunctionTestAction(val, val).valid,
        false,
        `w7.evaluateFunctionTestAction(${label})`
      );

      // W8 pure-domain functions
      assert.equal(w8.classifyWasteItem(val, val).valid, false, `w8.classifyWasteItem(${label})`);
      const prog = w8.getSortingProgress(val);
      assert.equal(prog.done, 0, `w8.getSortingProgress(${label}).done`);
      assert.equal(prog.phaseComplete, false, `w8.getSortingProgress(${label}).phaseComplete`);
      assert.equal(
        w8.evaluateMaintenanceAction(val, val).valid,
        false,
        `w8.evaluateMaintenanceAction(${label})`
      );
    }

    // Specific array-wrapped target-value coercion regressions
    assert.equal(w5.evaluateSawCalibration({ fenceMm: [60], bladeHeightMm: [49] }).ok, false);
    assert.equal(w6.evaluateElementSelection(['HSB-W03']).ok, false);
    assert.equal(
      w6.evaluateOpeningPrep({ measuredOpeningMm: [2804], compribandPlaced: true, shimsPlaced: true }).ok,
      false
    );
    assert.equal(w7.evaluateCylinderProtrusion(2.0, { skgStars: [3], antiSnap: true }).valid, false);
    assert.equal(
      w7.computeDoorGaps({ heightMm: [3.6], lateralMm: [2.4], compressionMm: [4.0] }).allOk,
      false
    );
  });
});
