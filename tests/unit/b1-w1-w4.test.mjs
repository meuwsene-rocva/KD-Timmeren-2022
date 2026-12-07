import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { getManifestById } from '../../src/shared/manifest.js';
import {
  clearRegistry,
  getGameModule,
  registerGameModule,
} from '../../src/shared/game-registry.js';
import { calculateScore } from '../../src/shared/shell.js';
import { getWorkshopDefs } from '../../src/shared/svg-workshop.js';

import * as w1 from '../../src/games/b1-k1-w1.js';
import * as w2 from '../../src/games/b1-k1-w2.js';
import * as w3 from '../../src/games/b1-k1-w3.js';
import * as w4 from '../../src/games/b1-k1-w4.js';

const GAMES = [
  { mod: w1, id: 'b1-k1-w1', expectedSteps: 7, file: 'src/games/b1-k1-w1.js' },
  { mod: w2, id: 'b1-k1-w2', expectedSteps: 6, file: 'src/games/b1-k1-w2.js' },
  { mod: w3, id: 'b1-k1-w3', expectedSteps: 6, file: 'src/games/b1-k1-w3.js' },
  { mod: w4, id: 'b1-k1-w4', expectedSteps: 7, file: 'src/games/b1-k1-w4.js' },
];

function createMockHarness(steps) {
  const completedSteps = new Set();
  const mistakes = [];
  const infos = [];
  const subStatuses = [];
  let stageHtml = '';
  let controlsHtml = '';
  const stageListeners = {};
  const controlListeners = {};

  const mockStage = {
    get innerHTML() {
      return stageHtml;
    },
    set innerHTML(val) {
      stageHtml = String(val);
    },
    addEventListener(type, fn) {
      stageListeners[type] = fn;
    },
    querySelector: () => null,
    querySelectorAll: () => [],
  };

  const mockControls = {
    get innerHTML() {
      return controlsHtml;
    },
    set innerHTML(val) {
      controlsHtml = String(val);
    },
    addEventListener(type, fn) {
      controlListeners[type] = fn;
    },
    querySelector: () => null,
    querySelectorAll: () => [],
  };

  const audio = {
    playOk: () => true,
    playErr: () => true,
    playStep: () => true,
    playWin: () => true,
    playWood: () => true,
    playMeasure: () => true,
    playSaw: () => true,
    playLevel: () => true,
  };

  const engine = {
    completeStep(stepId, title, body, norm) {
      if (completedSteps.has(stepId)) return false;
      completedSteps.add(stepId);
      infos.push({ type: 'ok', stepId, title, body, norm });
      return true;
    },
    recordMistake(title, body, norm) {
      mistakes.push({ title, body, norm });
      return true;
    },
    setInfo(title, body, norm) {
      infos.push({ type: 'info', title, body, norm });
    },
    setSubStatus(text) {
      subStatuses.push(String(text));
    },
    audio,
    svgDefs: getWorkshopDefs(),
    isStepDone: (id) => completedSteps.has(id),
    isCompleted: () => completedSteps.size >= steps.length,
    getMistakes: () => mistakes.length,
    getProgress: () => ({
      done: completedSteps.size,
      total: steps.length,
      percent: Math.round((completedSteps.size / steps.length) * 100),
    }),
  };

  return {
    engine,
    mockStage,
    mockControls,
    completedSteps,
    mistakes,
    infos,
    subStatuses,
    getStageHtml: () => stageHtml,
    getControlsHtml: () => controlsHtml,
  };
}

describe('1. M2 Contract, Registration, Scoring & Locked Isolation (B1-K1-W1..W4)', () => {
  it('registers all 4 M2 games cleanly and matches manifest metadata', () => {
    clearRegistry();
    for (const entry of GAMES) {
      const manifestItem = getManifestById(entry.id);
      assert.ok(manifestItem, `Manifest entry must exist for ${entry.id}`);
      assert.equal(entry.mod.GAME_ID, entry.id);
      assert.equal(entry.mod.STEPS.length, entry.expectedSteps);
      assert.equal(typeof entry.mod.createGame, 'function');

      const seenIds = new Set();
      for (const step of entry.mod.STEPS) {
        assert.ok(step.id && typeof step.id === 'string');
        assert.ok(!seenIds.has(step.id), `Duplicate step id ${step.id} in ${entry.id}`);
        seenIds.add(step.id);
        assert.ok(step.label.length >= 10, `Step label too short in ${entry.id}:${step.id}`);
        assert.ok(step.norm && step.norm.length >= 3);
      }

      registerGameModule(entry.mod.GAME_ID, entry.mod);
      assert.equal(getGameModule(entry.id), entry.mod);
    }
    clearRegistry();
  });

  it('satisfies transparent scoring boundaries (1 mistake passes >= 80%, 2 mistakes fail < 80%)', () => {
    assert.equal(calculateScore(w1.STEPS.length, 0), 100);
    assert.equal(calculateScore(w1.STEPS.length, 1), 88);
    assert.equal(calculateScore(w1.STEPS.length, 2), 78);

    assert.equal(calculateScore(w2.STEPS.length, 0), 100);
    assert.equal(calculateScore(w2.STEPS.length, 1), 86);
    assert.equal(calculateScore(w2.STEPS.length, 2), 75);

    assert.equal(calculateScore(w3.STEPS.length, 0), 100);
    assert.equal(calculateScore(w3.STEPS.length, 1), 86);
    assert.equal(calculateScore(w3.STEPS.length, 2), 75);

    assert.equal(calculateScore(w4.STEPS.length, 0), 100);
    assert.equal(calculateScore(w4.STEPS.length, 1), 88);
    assert.equal(calculateScore(w4.STEPS.length, 2), 78);
  });

  it('contains zero forbidden locked-isolation strings in any M2 source file', () => {
    const forbidden = ['index.html', 'back-to-hub', 'portal-hub', '<img', '.html'];
    for (const entry of GAMES) {
      const fullPath = path.resolve(process.cwd(), entry.file);
      const src = fs.readFileSync(fullPath, 'utf8');
      for (const token of forbidden) {
        assert.equal(
          src.toLowerCase().includes(token),
          false,
          `${entry.file} must NOT contain forbidden token "${token}"`,
        );
      }
    }
  });
});

describe('2. B1-K1-W1 Pure Domain Logic (Bouwplaats-Inrichter & NEN 3140)', () => {
  it('maps all 6 site items 1-to-1 to zones with >= 80x80 hitboxes', () => {
    assert.equal(w1.SITE_ITEMS.length, 6);
    assert.equal(w1.SITE_ZONES.length, 6);
    for (const zone of w1.SITE_ZONES) {
      assert.ok(zone.width >= 80 && zone.height >= 80);
    }

    let validCount = 0;
    let invalidCount = 0;
    for (const item of w1.SITE_ITEMS) {
      for (const zone of w1.SITE_ZONES) {
        const res = w1.validateSitePlacement(item.id, zone.id);
        if (zone.expectedItemId === item.id) {
          assert.equal(res.valid, true);
          validCount += 1;
        } else {
          assert.equal(res.valid, false);
          assert.ok(res.reason.length >= 45, `Reason too short for ${item.id}->${zone.id}`);
          assert.ok(res.norm.length >= 3);
          invalidCount += 1;
        }
      }
    }
    assert.equal(validCount, 6);
    assert.equal(invalidCount, 30);
  });

  it('evaluates all 4 NEN 3140 tools and phase transitions accurately', () => {
    assert.equal(w1.INSPECTION_TOOLS.length, 4);
    assert.equal(w1.evaluateToolInspection('cirkelzaag', 'afkeur').valid, true);
    assert.equal(w1.evaluateToolInspection('cirkelzaag', 'goedgekeurd').valid, false);
    assert.equal(w1.evaluateToolInspection('kabelhaspel', 'afkeur').valid, true);
    assert.equal(w1.evaluateToolInspection('zaagtafel', 'afkeur').valid, true);
    assert.equal(w1.evaluateToolInspection('accuboormachine', 'goedgekeurd').valid, true);
    assert.equal(w1.evaluateToolInspection('accuboormachine', 'afkeur').valid, false);

    const invalidVerdict = w1.evaluateToolInspection('cirkelzaag', 'onbekend');
    assert.equal(invalidVerdict.valid, false);
    assert.ok(invalidVerdict.reason.length >= 45);

    const p1 = w1.getPhaseFromState(new Set(['houtopslag', 'zaagstation']), new Map());
    assert.equal(p1.phase, 1);
    assert.equal(p1.allPlaced, false);

    const p2 = w1.getPhaseFromState(
      new Set(w1.SITE_ITEMS.map((i) => i.id)),
      new Map([['cirkelzaag', 'afkeur']]),
    );
    assert.equal(p2.phase, 2);
    assert.equal(p2.allPlaced, true);
    assert.equal(p2.allInspected, false);
  });
});

describe('3. B1-K1-W2 Pure Domain Logic (Uitzetraam, 3-4-5 & Bouwlaser)', () => {
  it('computes exact 3-4-5 Pythagoras diagonals and enforces <= 2 mm tolerance', () => {
    const exact = w2.calculateDiagonals(4000, 3000, 0);
    assert.equal(exact.d1, 5000);
    assert.equal(exact.d2, 5000);
    assert.equal(exact.diffExact, 0);
    assert.equal(w2.isWithinDiagonalTolerance(exact.d1, exact.d2), true);

    const initial = w2.calculateDiagonals(4000, 3000, 20);
    assert.equal(initial.d1, 5016);
    assert.equal(initial.d2, 4984);
    assert.equal(initial.diffExact, 32);
    assert.equal(w2.isWithinDiagonalTolerance(initial.d1, initial.d2), false);

    const edgePass = w2.calculateDiagonals(4000, 3000, 1);
    assert.equal(edgePass.d1, 5001);
    assert.equal(edgePass.d2, 4999);
    assert.equal(w2.isWithinDiagonalTolerance(edgePass.d1, edgePass.d2, 2), true);

    const edgeFail = w2.calculateDiagonals(4000, 3000, 2);
    assert.equal(w2.isWithinDiagonalTolerance(edgeFail.d1, edgeFail.d2, 2), false);
    assert.equal(w2.isWithinDiagonalTolerance(Number.NaN, 5000, 2), false);

    // Regression: reject null, empty/blank strings, arrays, zero, negative, undefined
    assert.equal(w2.isWithinDiagonalTolerance(null, '', 2), false);
    assert.equal(w2.isWithinDiagonalTolerance(0, 0, 2), false);
    assert.equal(w2.isWithinDiagonalTolerance([], '   ', 2), false);
    assert.equal(w2.isWithinDiagonalTolerance(undefined, 5000, 2), false);
    assert.equal(w2.isWithinDiagonalTolerance(-5000, -5000, 2), false);
    assert.equal(w2.isWithinDiagonalTolerance(5000, 5000, 2), true);
    assert.equal(w2.isWithinDiagonalTolerance(5001, 4999, 2), true);
    assert.equal(w2.isWithinDiagonalTolerance(5002, 4998, 2), false);
  });

  it('validates laser calibration, stramien/geboorten, 1000+P peil, and deviation reporting', () => {
    assert.equal(w2.evaluateLaserSelection('laser-b').valid, true);
    const badLaser = w2.evaluateLaserSelection('laser-a');
    assert.equal(badLaser.valid, false);
    assert.ok(badLaser.reason.length >= 50);

    assert.equal(w2.evaluateStramienChoice('stramien-ab', 'kerf-ab-3000').valid, true);
    assert.equal(w2.evaluateStramienChoice('stramien-ab', 'kerf-buiten-3240').valid, false);

    const geboorteRes = w2.evaluateStramienChoice('stramien-12-geboorten', 'stramien-12-geboorten-ok');
    assert.equal(geboorteRes.valid, true);
    assert.ok(geboorteRes.reason.toLowerCase().includes('geboorten'));

    // Regression: reject unknown/pathological stepId with substantive Dutch normative feedback
    for (const badStep of ['unknown-step', null, undefined, Number.NaN, '', {}]) {
      const badRes = w2.evaluateStramienChoice(badStep, 'stramien-12-geboorten-ok');
      assert.equal(badRes.valid, false);
      assert.ok(badRes.reason.length >= 45);
      assert.ok(badRes.norm.length >= 3);
    }

    const low = w2.evaluatePeilReceiver(982);
    assert.equal(low.ok, false);
    assert.equal(low.direction, 'up');
    assert.equal(low.lcdLabel, 'TE LAAG ▲');

    for (const h of [999, 1000, 1001]) {
      const ok = w2.evaluatePeilReceiver(h);
      assert.equal(ok.ok, true);
      assert.equal(ok.direction, 'level');
      assert.equal(ok.lcdLabel, 'OP PEIL ✓');
    }

    const high = w2.evaluatePeilReceiver(1010);
    assert.equal(high.ok, false);
    assert.equal(high.direction, 'down');
    assert.equal(high.lcdLabel, 'TE HOOG ▼');

    assert.equal(w2.evaluateDeviationAction('melden-leidinggevende').valid, true);
    assert.equal(w2.evaluateDeviationAction('zelf-smokkelen').valid, false);
    assert.equal(w2.evaluateDeviationAction('doorwerken-metselaar').valid, false);
  });
});

describe('4. B1-K1-W3 Pure Domain Logic (Renovatie-Röntgen & Demontage)', () => {
  it('enforces strict prerequisite sequence before demolition', () => {
    const s = w3.createInitialW3State();
    let res = w3.validateDemolitionPrerequisites(s);
    assert.equal(res.ok, false);
    assert.equal(res.missingStep, 'tekening');
    assert.equal(res.hazardType, 'no-plan');
    assert.ok(res.body.length >= 45);

    s.drawingConfirmed = true;
    res = w3.validateDemolitionPrerequisites(s);
    assert.equal(res.ok, false);
    assert.equal(res.missingStep, 'leidingen');
    assert.equal(res.hazardType, 'utility-shock');

    s.utilitiesShutOff = true;
    res = w3.validateDemolitionPrerequisites(s);
    assert.equal(res.ok, false);
    assert.equal(res.missingStep, 'pbm');
    assert.equal(res.hazardType, 'no-ppe');

    s.ppeEquipped = ['bril', 'masker', 'gehoor', 's3'];
    res = w3.validateDemolitionPrerequisites(s);
    assert.equal(res.ok, false);
    assert.equal(res.missingStep, 'stempelen');
    assert.equal(res.hazardType, 'beam-sag');

    // Regression: reject partial shoring in both prerequisites and load transfer
    for (const partial of [['stempels'], ['slof', 'stempels'], ['badding', 'stempels']]) {
      const partialState = { ...s, shoringParts: partial };
      const preCheck = w3.validateDemolitionPrerequisites(partialState);
      assert.equal(preCheck.ok, false);
      assert.equal(preCheck.missingStep, 'stempelen');
      assert.equal(preCheck.errorKey, partial.includes('slof') ? 'noShoring' : 'noSoleplate');
      const partialLoads = w3.computeStructuralLoads(partialState);
      assert.equal(partialLoads.wallLoadKn, 18.4);
      assert.equal(partialLoads.propLoadKn, 0);
      assert.equal(partialLoads.status, 'warn');
    }

    s.shoringParts = ['slof', 'badding', 'stempels'];
    res = w3.validateDemolitionPrerequisites(s);
    assert.equal(res.ok, true);
  });

  it('validates PPE, shoring order, load transfer, asbestos stop, and handover', () => {
    const ppePartial = w3.validatePpeSelection(['bril', 's3']);
    assert.equal(ppePartial.ok, false);
    assert.deepEqual(ppePartial.missing, ['masker', 'gehoor']);

    const directFloor = w3.validateShoringStep([], 'direct-op-vloer');
    assert.equal(directFloor.ok, false);
    assert.equal(directFloor.errorKey, 'noSoleplate');

    const wrongOrder = w3.validateShoringStep([], 'stempels');
    assert.equal(wrongOrder.ok, false);
    assert.equal(wrongOrder.errorKey, 'shoringOrder');

    // Regression: reject corrupted prefix in validateShoringStep
    const badPrefix = w3.validateShoringStep(['bogus'], 'badding');
    assert.equal(badPrefix.ok, false);
    assert.equal(badPrefix.errorKey, 'shoringOrder');

    const s1 = w3.validateShoringStep([], 'slof');
    assert.equal(s1.ok, true);
    const s2 = w3.validateShoringStep(s1.nextParts, 'badding');
    assert.equal(s2.ok, true);
    const s3 = w3.validateShoringStep(s2.nextParts, 'stempels');
    assert.equal(s3.ok, true);
    assert.equal(s3.complete, true);

    const unpropped = w3.computeStructuralLoads(w3.createInitialW3State());
    assert.equal(unpropped.wallLoadKn, 18.4);
    assert.equal(unpropped.propLoadKn, 0);

    const propped = w3.computeStructuralLoads({ ...w3.createInitialW3State(), shoringParts: s3.nextParts });
    assert.equal(propped.wallLoadKn, 0);
    assert.equal(propped.propLoadKn, 18.4);
    assert.equal(propped.perPropKn, 9.2);

    const sag = w3.computeStructuralLoads({ ...w3.createInitialW3State(), activeHazard: 'beam-sag' });
    assert.equal(sag.wallLoadKn, 24.0);
    assert.equal(sag.sagging, true);

    assert.equal(w3.evaluateDismantleChoice(0, 'bottom-up').ok, false);
    assert.equal(w3.evaluateDismantleChoice(0, 'top-down').nextPhase, 1);
    assert.equal(w3.evaluateDismantleChoice(1, 'cut-with-mask').ok, false);
    assert.equal(w3.evaluateDismantleChoice(1, 'stop-report-asbestos').stepComplete, true);
    assert.equal(w3.evaluateDismantleChoice(2, 'top-down').ok, true);

    // Regression: reject invalid/pathological dismantlePhase values
    for (const badPhase of [Number.NaN, null, undefined, -1, Number.POSITIVE_INFINITY, '', {}]) {
      const badChoice = w3.evaluateDismantleChoice(badPhase, 'cut-with-mask');
      assert.equal(badChoice.ok, false);
      assert.equal(badChoice.errorKey, 'bottomUpDemo');
      assert.ok(badChoice.body.length >= 45);
    }

    assert.equal(w3.evaluateHandoverChoice('remove-props-early').ok, false);
    assert.equal(w3.evaluateHandoverChoice('inspect-handover').ok, true);
  });
});

describe('5. B1-K1-W4 Pure Domain Logic (Profiel-Stelbank & Betonbekisting)', () => {
  it('validates 90° bracing and ±1.0 mm/m dual-axis plumb boundaries', () => {
    assert.equal(w4.validateBracePlacement('perpendicular-90').ok, true);
    const badBrace = w4.validateBracePlacement('colinear-180');
    assert.equal(badBrace.ok, false);
    assert.ok(badBrace.body.length >= 45);

    const okBoundary = w4.evaluatePlumbState(1.0, -1.0);
    assert.equal(okBoundary.bothOk, true);
    assert.equal(okBoundary.xStatus, 'ok');
    assert.equal(okBoundary.yStatus, 'ok');

    const failBoundary = w4.evaluatePlumbState(1.5, 0.0);
    assert.equal(failBoundary.bothOk, false);
    assert.equal(failBoundary.xOk, false);
    assert.equal(failBoundary.yOk, true);

    // Regression: no tolerance rounding bypass at ±1.01 mm/m
    for (const [xVal, yVal] of [
      [1.01, 0],
      [-1.01, 0],
      [0, 1.01],
      [0, -1.01],
    ]) {
      const edge = w4.evaluatePlumbState(xVal, yVal);
      assert.equal(edge.bothOk, false);
      if (xVal !== 0) assert.equal(edge.xOk, false);
      if (yVal !== 0) assert.equal(edge.yOk, false);
    }

    const clamped = w4.evaluatePlumbState(15, -15);
    assert.equal(clamped.xMm, 6.0);
    assert.equal(clamped.yMm, -6.0);
    assert.ok(clamped.xBubbleOffsetPx >= -38 && clamped.xBubbleOffsetPx <= 38);
    assert.ok(clamped.yBubbleOffsetPx >= -38 && clamped.yBubbleOffsetPx <= 38);
  });

  it('computes hydrostatic concrete pressure, pour readiness, and curing strip limits', () => {
    assert.equal(w4.calculateHydrostaticPressureKpa(0), 0);
    assert.equal(w4.calculateHydrostaticPressureKpa(1.0), 24.0);
    assert.equal(w4.calculateHydrostaticPressureKpa(2.4), 57.6);

    // Regression: non-finite hydrostatic pressure inputs return finite 0
    assert.equal(w4.calculateHydrostaticPressureKpa(Number.POSITIVE_INFINITY, 0), 0);
    assert.equal(w4.calculateHydrostaticPressureKpa(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY), 0);
    assert.equal(Number.isFinite(w4.calculateHydrostaticPressureKpa(Number.POSITIVE_INFINITY)), true);

    const profile = w4.buildPressureProfile(2.4, 5);
    assert.equal(profile.length, 5);
    for (let i = 1; i < profile.length; i += 1) {
      assert.ok(profile[i].pressureKpa > profile[i - 1].pressureKpa);
    }
    assert.equal(profile[4].pressureKpa, 57.6);

    // Regression: non-finite / unbounded pressure profile samples never throw or return Infinity/NaN
    for (const [h, s] of [
      [2.4, Number.POSITIVE_INFINITY],
      [Number.POSITIVE_INFINITY, 5],
      [2.4, 999999],
    ]) {
      const safeProfile = w4.buildPressureProfile(h, s);
      assert.ok(safeProfile.length >= 2 && safeProfile.length <= 50);
      for (const pt of safeProfile) {
        assert.equal(Number.isFinite(pt.depthM), true);
        assert.equal(Number.isFinite(pt.pressureKpa), true);
        assert.equal(Number.isFinite(pt.ratio), true);
      }
    }

    assert.equal(w4.validateTiePattern('dense-bottom-with-struts').ok, true);
    assert.equal(w4.validateTiePattern('top-only-sparse-bottom').ok, false);

    const incomplete = w4.validateFormworkForPour(w4.createInitialW4State());
    assert.equal(incomplete.ok, false);
    assert.equal(incomplete.missing.length, 3);
    assert.ok(incomplete.maxDeflectionMm > 10);

    const ready = w4.validateFormworkForPour({
      ...w4.createInitialW4State(),
      hasPanels: true,
      tiePattern: 'dense-bottom-with-struts',
      hasCoverAndOil: true,
    });
    assert.equal(ready.ok, true);
    assert.ok(ready.maxDeflectionMm <= 0.5);

    assert.equal(w4.validateStrippingReadiness(4, 2.1).ok, false);
    assert.equal(w4.validateStrippingReadiness(23, 11.9).ok, false);
    assert.equal(w4.validateStrippingReadiness(24, 12.0).ok, true);
    assert.equal(w4.validateStrippingReadiness(24, 14.8).ok, true);

    // Regression: non-finite or object curing inputs rejected
    assert.equal(w4.validateStrippingReadiness(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY).ok, false);
    assert.equal(w4.validateStrippingReadiness(Number.NaN, 14.8).ok, false);
    assert.equal(w4.validateStrippingReadiness(null, 14.8).ok, false);
    assert.equal(w4.validateStrippingReadiness('', 14.8).ok, false);
    assert.equal(w4.validateStrippingReadiness([24], [14.8]).ok, false);
  });
});

describe('6. Render & Reset Smoke Tests (SVG Craft Thresholds & Zero Leaks)', () => {
  it('mounts, renders studio-grade SVG without NaN/undefined, and resets cleanly for all 4 M2 games', () => {
    const primRegex = /<(rect|circle|ellipse|line|polyline|polygon|path)\b/g;

    for (const entry of GAMES) {
      const h = createMockHarness(entry.mod.STEPS);
      const instance = entry.mod.createGame(h.engine);
      instance.mount(h.mockStage, h.mockControls);

      const svg = h.getStageHtml();
      assert.ok(svg.includes('viewBox="0 0 920 540"'), `${entry.id} missing 920x540 viewBox`);
      assert.ok(svg.includes('data-testid="game-svg"'), `${entry.id} missing data-testid="game-svg"`);
      assert.ok(svg.includes('id="wp-workshop-defs"'), `${entry.id} missing engine.svgDefs`);
      assert.equal(svg.includes('NaN'), false, `${entry.id} SVG contains NaN`);
      assert.equal(svg.includes('undefined'), false, `${entry.id} SVG contains undefined`);

      const matches = [...svg.matchAll(primRegex)];
      const types = new Set(matches.map((m) => m[1]));
      assert.ok(matches.length >= 25, `${entry.id} has only ${matches.length} primitives (need >= 25)`);
      assert.ok(types.size >= 3, `${entry.id} has only ${types.size} primitive types (need >= 3)`);

      assert.ok(h.getControlsHtml().length > 40, `${entry.id} controlsEl should render controls`);

      const initialState = instance.getState();
      instance.reset();
      const resetState = instance.getState();
      assert.deepEqual(resetState, initialState, `${entry.id} reset() should restore initial state`);
    }
  });
});
