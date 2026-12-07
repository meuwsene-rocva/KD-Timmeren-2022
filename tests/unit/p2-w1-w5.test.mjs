import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { getManifestById } from '../../src/shared/manifest.js';
import { getWorkshopDefs } from '../../src/shared/svg-workshop.js';
import { calculateScore, isPassingScore } from '../../src/shared/shell.js';

import * as w1 from '../../src/games/p2-k1-w1.js';
import * as w2 from '../../src/games/p2-k1-w2.js';
import * as w3 from '../../src/games/p2-k1-w3.js';
import * as w4 from '../../src/games/p2-k1-w4.js';
import * as w5 from '../../src/games/p2-k1-w5.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');

const P2_MODULES = [
  { id: 'p2-k1-w1', expectedSteps: 6, mod: w1 },
  { id: 'p2-k1-w2', expectedSteps: 6, mod: w2 },
  { id: 'p2-k1-w3', expectedSteps: 7, mod: w3 },
  { id: 'p2-k1-w4', expectedSteps: 5, mod: w4 },
  { id: 'p2-k1-w5', expectedSteps: 6, mod: w5 },
];

function createMockEl() {
  const listeners = new Map();
  const attrs = new Map();
  return {
    innerHTML: '',
    textContent: '',
    dataset: {},
    classList: {
      add() {},
      remove() {},
      toggle() {},
      contains() {
        return false;
      },
    },
    setAttribute(k, v) {
      attrs.set(k, String(v));
    },
    getAttribute(k) {
      return attrs.has(k) ? attrs.get(k) : null;
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
    addEventListener(type, fn) {
      listeners.set(type, fn);
    },
    removeEventListener(type) {
      listeners.delete(type);
    },
  };
}

function createMockEngine(steps, manifestItem) {
  const completedSteps = new Set();
  const mistakes = [];
  const infos = [];
  let subStatus = '';

  const noopSound = () => true;

  return {
    completedSteps,
    mistakes,
    infos,
    getSubStatus: () => subStatus,
    manifestItem,
    svgDefs: getWorkshopDefs(),
    audio: {
      playOk: noopSound,
      playErr: noopSound,
      playStep: noopSound,
      playWin: noopSound,
      playWood: noopSound,
      playMeasure: noopSound,
      playSaw: noopSound,
      playLevel: noopSound,
    },
    completeStep(stepId, title, body, normTag = '') {
      if (completedSteps.size >= steps.length) return false;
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
      return {
        done: completedSteps.size,
        total: steps.length,
        percent: Math.round((completedSteps.size / steps.length) * 100),
      };
    },
    bindHotspot(_el, _handler, _label = '') {
      return () => {};
    },
  };
}

function assertNormativeMessage(text, minLen = 40) {
  assert.equal(typeof text, 'string');
  assert.ok(
    text.trim().length >= minLen,
    `Expected normative Dutch feedback >= ${minLen} chars, got (${text.length}): "${text}"`,
  );
}

describe('1. Metadata, Manifest Alignment & createGame Contract (P2-K1-W1..W5)', () => {
  for (const entry of P2_MODULES) {
    it(`${entry.id}: aligns with manifest, exports valid STEPS, mounts SVG & resets cleanly`, () => {
      const { mod, id, expectedSteps } = entry;
      assert.equal(mod.GAME_ID, id);

      const manifest = getManifestById(id);
      assert.ok(manifest, `Manifest entry missing for ${id}`);
      assert.equal(manifest.kerntaak, 'P2-K1');
      assert.equal(manifest.level, 'Niv. 3');
      assert.equal(manifest.isExam, id === 'p2-k1-w5');

      assert.ok(Array.isArray(mod.STEPS));
      assert.equal(mod.STEPS.length, expectedSteps);
      assert.ok(mod.STEPS.length >= 5);

      const stepIds = new Set(mod.STEPS.map((s) => s.id));
      assert.equal(stepIds.size, mod.STEPS.length, 'STEPS IDs must be unique');
      for (const step of mod.STEPS) {
        assert.ok(typeof step.id === 'string' && step.id.length >= 3);
        assert.ok(typeof step.label === 'string' && step.label.length >= 10);
        assert.ok(typeof step.norm === 'string' && step.norm.length >= 3);
      }

      // Scoring threshold verification for this step count
      assert.equal(calculateScore(mod.STEPS.length, 0), 100);
      assert.equal(isPassingScore(calculateScore(mod.STEPS.length, 0)), true);
      assert.equal(isPassingScore(calculateScore(mod.STEPS.length, 1)), true);
      assert.equal(isPassingScore(calculateScore(mod.STEPS.length, 2)), false);

      // createGame / mount / getState / reset contract
      const mockEngine = createMockEngine(mod.STEPS, manifest);
      const game = mod.createGame(mockEngine);
      assert.equal(typeof game.mount, 'function');
      assert.equal(typeof game.reset, 'function');
      assert.equal(typeof game.getState, 'function');

      const stageEl = createMockEl();
      const controlsEl = createMockEl();
      game.mount(stageEl, controlsEl);

      assert.ok(stageEl.innerHTML.includes('<svg'), `${id}: missing <svg>`);
      assert.ok(stageEl.innerHTML.includes('viewBox="0 0 920 540"'), `${id}: wrong viewBox`);
      assert.ok(stageEl.innerHTML.includes('data-testid="game-svg"'), `${id}: missing data-testid="game-svg"`);
      assert.ok(stageEl.innerHTML.includes('wp-workshop-defs'), `${id}: missing shared workshop defs`);
      assert.ok(stageEl.innerHTML.includes('role="button"'), `${id}: missing keyboard role="button"`);
      assert.ok(stageEl.innerHTML.includes('tabindex="0"'), `${id}: missing tabindex="0"`);
      assert.ok(stageEl.innerHTML.includes('aria-label="'), `${id}: missing aria-label`);
      assert.ok(controlsEl.innerHTML.trim().length > 40, `${id}: empty controlsEl`);

      const initialState = game.getState();
      assert.ok(initialState && typeof initialState === 'object');

      game.reset();
      assert.deepEqual(game.getState(), initialState);
      assert.ok(stageEl.innerHTML.includes('data-testid="game-svg"'));
    });
  }
});

describe('2. Locked-File Isolation & Zero-External-Asset Guard (src/games/p2-k1-w*.js)', () => {
  for (const { id } of P2_MODULES) {
    it(`${id}.js contains zero forbidden standalone/portal/external-asset references`, () => {
      const filePath = path.resolve(REPO_ROOT, 'src/games', `${id}.js`);
      const source = fs.readFileSync(filePath, 'utf8');

      assert.equal(source.includes('index.html'), false, `${id}: must not reference index.html`);
      assert.equal(source.includes('back-to-hub'), false, `${id}: must not reference back-to-hub`);
      assert.equal(source.includes('portal-hub'), false, `${id}: must not reference portal-hub`);
      assert.equal(/\.html\b/i.test(source), false, `${id}: must not reference any .html filename`);
      assert.equal(/<img\b/i.test(source), false, `${id}: must not contain <img`);
      assert.equal(/<image\b/i.test(source), false, `${id}: must not contain <image`);
      assert.equal(/https?:\/\//i.test(source), false, `${id}: must not contain external http(s) URLs`);
      assert.equal(/\bconsole\.log\b/.test(source), false, `${id}: must not contain console.log`);
      assert.equal(/\bdebugger\b/.test(source), false, `${id}: must not contain debugger`);
    });
  }
});

describe('3. P2-K1-W1 Pure Domain Logic (Ploeg-Planbord & Coach)', () => {
  it('defines 3 crew profiles, 4 morning tasks and 5 equipment items', () => {
    assert.equal(w1.CREW_PROFILES.length, 3);
    assert.equal(w1.MORNING_TASKS.length, 4);
    assert.equal(w1.EQUIPMENT_ITEMS.length, 5);
  });

  it('validates all 4 correct morning task assignments', () => {
    const validPairs = [
      ['dak_steiger', 'jij', 'w1_dak'],
      ['binnenwand_gips', 'fatima', 'w1_wand'],
      ['plinten_begeleid', 'joris', 'w1_plinten'],
      ['zaag_uitvoerder', 'jij', 'w1_zaag'],
    ];

    for (const [taskId, memberId, expectedStepId] of validPairs) {
      const res = w1.evaluateTaskAssignment(taskId, memberId);
      assert.equal(res.ok, true);
      assert.equal(res.stepId, expectedStepId);
      assertNormativeMessage(res.body, 50);
    }
  });

  it('blocks apprentice Joris on height >2.5m, stationary saw, and unsafe equipment', () => {
    const heightReject = w1.evaluateTaskAssignment('dak_steiger', 'joris');
    assert.equal(heightReject.ok, false);
    assert.match(heightReject.body, /Arbo|2,5 m|leerling/i);
    assertNormativeMessage(heightReject.body, 60);

    const sawReject = w1.evaluateTaskAssignment('zaag_uitvoerder', 'joris');
    assert.equal(sawReject.ok, false);
    assert.match(sawReject.body, /cirkelzaag|Arbo/i);
    assertNormativeMessage(sawReject.body, 60);

    const ladderReject = w1.evaluateTaskAssignment('dak_steiger', 'jij', 'losse_ladder');
    assert.equal(ladderReject.ok, false);
    assert.match(ladderReject.norm, /NEN 2484|Arbo/i);
    assertNormativeMessage(ladderReject.body, 60);

    const jorisSawEq = w1.evaluateTaskAssignment('plinten_begeleid', 'joris', 'zaagtafel_bestellijst');
    assert.equal(jorisSawEq.ok, false);
    assertNormativeMessage(jorisSawEq.body, 60);

    const invalidPair = w1.evaluateTaskAssignment('onbekend', 'niemand');
    assert.equal(invalidPair.ok, false);
    assert.equal(invalidPair.stepId, null);
  });

  it('evaluates rainstorm rescheduling and workshop coaching with 1 unique valid answer each', () => {
    const rainResults = w1.RAIN_CHOICES.map((c) => w1.evaluateRainReschedule(c.id));
    assert.equal(rainResults.filter((r) => r.ok).length, 1);
    assert.equal(w1.evaluateRainReschedule('binnenwerk_en_uitvoerder').ok, true);
    for (const r of rainResults) {
      assertNormativeMessage(r.body, 50);
    }
    assert.equal(w1.evaluateRainReschedule('invalid').ok, false);

    const coachResults = w1.COACHING_CHOICES.map((c) => w1.evaluateCoachingStep(c.id));
    assert.equal(coachResults.filter((r) => r.ok).length, 1);
    assert.equal(w1.evaluateCoachingStep('voordoen_uitleggen_checken').ok, true);
    for (const r of coachResults) {
      assertNormativeMessage(r.body, 50);
    }
    assert.equal(w1.evaluateCoachingStep('invalid').ok, false);
  });
});

describe('4. P2-K1-W2 Pure Domain Logic (V&G- & Kwaliteits-Inspectieronde)', () => {
  it('defines 8 inspection points: 6 defects matching STEPS + 2 compliant control points', () => {
    assert.equal(w2.INSPECTION_POINTS.length, 8);
    const defects = w2.INSPECTION_POINTS.filter((p) => p.isDefect);
    const compliant = w2.INSPECTION_POINTS.filter((p) => !p.isDefect);

    assert.equal(defects.length, 6);
    assert.equal(compliant.length, 2);

    const stepIds = new Set(w2.STEPS.map((s) => s.id));
    for (const d of defects) {
      assert.ok(stepIds.has(d.stepId), `Defect ${d.id} stepId must match STEPS`);
    }
    for (const c of compliant) {
      assert.equal(c.stepId, null);
      assert.equal(c.correctActionId, 'conform');
    }
  });

  it('approves exact corrective action on all 6 defects and rejects conform/weak fixes', () => {
    for (const pt of w2.INSPECTION_POINTS.filter((p) => p.isDefect)) {
      const okRes = w2.evaluateInspectionPoint(pt.id, pt.correctActionId);
      assert.equal(okRes.ok, true);
      assert.equal(okRes.isDefect, true);
      assert.equal(okRes.stepId, pt.stepId);
      assertNormativeMessage(okRes.body, 60);

      const conformFail = w2.evaluateInspectionPoint(pt.id, 'conform');
      assert.equal(conformFail.ok, false);
      assert.equal(conformFail.isDefect, true);
      assertNormativeMessage(conformFail.body, 60);

      for (const act of pt.actions.filter((a) => a.id !== pt.correctActionId)) {
        const wrongRes = w2.evaluateInspectionPoint(pt.id, act.id);
        assert.equal(wrongRes.ok, false);
        assertNormativeMessage(wrongRes.body, 60);
      }
    }
  });

  it('confirms compliant points with no penalty and rejects false-alarm accusations as mistakes', () => {
    for (const pt of w2.INSPECTION_POINTS.filter((p) => !p.isDefect)) {
      const okRes = w2.evaluateInspectionPoint(pt.id, 'conform');
      assert.equal(okRes.ok, true);
      assert.equal(okRes.isDefect, false);
      assert.equal(okRes.isCompliantConfirm, true);
      assert.equal(okRes.stepId, null);
      assertNormativeMessage(okRes.body, 60);

      const wrongActions = pt.actions.filter((a) => a.id !== 'conform');
      assert.ok(wrongActions.length >= 2);
      for (const act of wrongActions) {
        const falseAlarm = w2.evaluateInspectionPoint(pt.id, act.id);
        assert.equal(falseAlarm.ok, false);
        assert.equal(falseAlarm.isDefect, false);
        assertNormativeMessage(falseAlarm.body, 60);
      }
    }

    assert.equal(w2.evaluateInspectionPoint('unknown', 'conform').ok, false);
  });
});

describe('5. P2-K1-W3 Pure Domain Logic (Keten-Afstemming & Meerwerk-Balans)', () => {
  it('orders 5 build chain steps and presents them in a non-trivial display permutation', () => {
    assert.equal(w3.CHAIN_STEPS.length, 5);
    assert.equal(w3.CHAIN_DISPLAY_ORDER.length, 5);

    const canonical = w3.CHAIN_STEPS.map((s) => s.id);
    assert.notDeepEqual([...w3.CHAIN_DISPLAY_ORDER], canonical);
    assert.deepEqual([...w3.CHAIN_DISPLAY_ORDER].sort(), [...canonical].sort());
  });

  it('passes sequential chain steps with €0 failure cost and penalizes out-of-order steps', () => {
    let idx = 0;
    for (const step of w3.CHAIN_STEPS) {
      const okRes = w3.evaluateChainNextStep(idx, step.id);
      assert.equal(okRes.ok, true);
      assert.equal(okRes.failureCostDelta, 0);
      assert.equal(okRes.crackOverlay, false);
      assert.equal(okRes.nextStepIndex, idx + 1);
      assertNormativeMessage(okRes.body, 60);
      idx = okRes.nextStepIndex;
    }

    // Premature drywall closure triggers €650 penalty & crack overlay
    const prematureDrywall = w3.evaluateChainNextStep(0, 'isolatie_groen_gips');
    assert.equal(prematureDrywall.ok, false);
    assert.equal(prematureDrywall.failureCostDelta, 650);
    assert.equal(prematureDrywall.crackOverlay, true);
    assertNormativeMessage(prematureDrywall.body, 60);

    // Premature rough-in triggers €450 penalty
    const prematurePipes = w3.evaluateChainNextStep(0, 'leidingen_ruwbouw');
    assert.equal(prematurePipes.ok, false);
    assert.equal(prematurePipes.failureCostDelta, 450);
    assert.equal(prematurePipes.crackOverlay, true);

    // Premature check triggers €350 penalty
    const prematureCheck = w3.evaluateChainNextStep(1, 'maat_leidingcheck');
    assert.equal(prematureCheck.ok, false);
    assert.equal(prematureCheck.failureCostDelta, 350);

    // Premature tiling triggers €550 penalty
    const prematureTile = w3.evaluateChainNextStep(2, 'tegel_schilder');
    assert.equal(prematureTile.ok, false);
    assert.equal(prematureTile.failureCostDelta, 550);

    // Already completed step returns no extra failure cost
    const repeatDone = w3.evaluateChainNextStep(2, 'hsb_achterhout');
    assert.equal(repeatDone.ok, false);
    assert.equal(repeatDone.failureCostDelta, 0);
  });

  it('evaluates Meerwerk conversation stages and clamps balance metrics to [0, 100]', () => {
    assert.equal(w3.MEERWERK_SCENARIOS.length, 2);

    let balance = { ...w3.INITIAL_BALANCE };
    for (let s = 0; s < w3.MEERWERK_SCENARIOS.length; s += 1) {
      const scenario = w3.MEERWERK_SCENARIOS[s];
      const results = scenario.options.map((opt) => w3.evaluateMeerwerkChoice(s, opt.id));
      assert.equal(results.filter((r) => r.ok).length, 1);

      for (const r of results) {
        assertNormativeMessage(r.body, 60);
        if (r.ok) {
          balance = w3.applyBalanceDeltas(balance, r.deltas);
        }
      }
    }

    assert.ok(balance.klanttevredenheid >= 95);
    assert.ok(balance.bedrijfsbelang >= 95);
    assert.ok(balance.duidelijkheid >= 95);

    const clampedHigh = w3.applyBalanceDeltas(balance, {
      klanttevredenheid: 50,
      bedrijfsbelang: 50,
      duidelijkheid: 50,
    });
    assert.deepEqual(clampedHigh, {
      klanttevredenheid: 100,
      bedrijfsbelang: 100,
      duidelijkheid: 100,
    });

    const clampedLow = w3.applyBalanceDeltas(w3.INITIAL_BALANCE, {
      klanttevredenheid: -99,
      bedrijfsbelang: -99,
      duidelijkheid: -99,
    });
    assert.deepEqual(clampedLow, {
      klanttevredenheid: 0,
      bedrijfsbelang: 0,
      duidelijkheid: 0,
    });
  });
});

describe('6. P2-K1-W4 Pure Domain Logic (Lean-Bouwplanning & Kritiek-Pad Simulator)', () => {
  it('defines 5 critical path tasks (0u float) and 1 non-critical task (8u float)', () => {
    assert.equal(w4.WEEK_PLAN.length, 6);
    const critical = w4.WEEK_PLAN.filter((t) => t.critical);
    const nonCritical = w4.WEEK_PLAN.filter((t) => !t.critical);

    assert.equal(critical.length, 5);
    assert.ok(critical.every((t) => t.floatHours === 0));
    assert.equal(nonCritical.length, 1);
    assert.equal(nonCritical[0].id, 'prep-plinten');
    assert.equal(nonCritical[0].floatHours, 8);
  });

  it('evaluates Monday critical-path selection accurately', () => {
    const ok = w4.evaluateCriticalPathSelection('hsb-wanden');
    assert.equal(ok.ok, true);
    assertNormativeMessage(ok.feedback, 50);

    for (const badId of ['prep-plinten', 'binnenwanden', '', null]) {
      const fail = w4.evaluateCriticalPathSelection(badId);
      assert.equal(fail.ok, false);
      assertNormativeMessage(fail.feedback, 50);
    }
  });

  it('evaluates all 4 deviation days (tue..fri) with 1 valid + 2 mistake options each', () => {
    const expectedWinners = {
      tue: 'shift-noncritical',
      wed: 'order-now-supervisor',
      thu: 'prioritize-eaves-within-scope',
      fri: 'verify-actual-vs-plan-and-handover',
    };

    for (const [dayId, winnerId] of Object.entries(expectedWinners)) {
      const scenario = w4.DEVIATIONS[dayId];
      assert.ok(scenario);
      assert.ok(scenario.options.length >= 3);

      const results = scenario.options.map((o) => w4.evaluateDeviationDecision(dayId, o.id));
      assert.equal(results.filter((r) => r.ok).length, 1);

      const win = w4.evaluateDeviationDecision(dayId, winnerId);
      assert.equal(win.ok, true);
      assertNormativeMessage(win.feedback, 50);

      for (const r of results) {
        assertNormativeMessage(r.feedback, 50);
        assert.ok(r.impact && typeof r.impact.delayDelta === 'number');
      }
    }

    assert.equal(w4.evaluateDeviationDecision('mon', 'hsb-wanden').ok, true);
    assert.equal(w4.evaluateDeviationDecision('sat', 'none').ok, false);
    assert.equal(w4.evaluateDeviationDecision('tue', 'nonexistent').ok, false);
  });

  it('computes deterministic schedule metrics across all 5 workdays and empty input', () => {
    const m0 = w4.computeScheduleMetrics();
    assert.equal(m0.activeDayId, 'mon');
    assert.equal(m0.houseStage, 1);
    assert.equal(m0.delayHours, 0);
    assert.equal(m0.onSchedule, true);

    const m1 = w4.computeScheduleMetrics({ completedDays: ['mon'] });
    assert.equal(m1.activeDayId, 'tue');
    assert.equal(m1.delayHours, 4);
    assert.equal(m1.failureCostEur, 850);
    assert.equal(m1.craneStatus, 'risico');
    assert.equal(m1.onSchedule, false);

    const m2 = w4.computeScheduleMetrics({ completedDays: ['mon', 'tue'] });
    assert.equal(m2.activeDayId, 'wed');
    assert.equal(m2.stockLevels.fasteners, 18);
    assert.ok(m2.stockLevels.fasteners <= 25);
    assert.equal(m2.craneStatus, 'gehesen');

    const m3 = w4.computeScheduleMetrics({ completedDays: ['mon', 'tue', 'wed'] });
    assert.equal(m3.activeDayId, 'thu');
    assert.equal(m3.stockLevels.fasteners, 88);
    assert.equal(m3.failureCostEur, 0);

    const m5 = w4.computeScheduleMetrics({ completedDays: ['mon', 'tue', 'wed', 'thu', 'fri'] });
    assert.equal(m5.completedCount, 5);
    assert.equal(m5.progressPercent, 100);
    assert.equal(m5.houseStage, 5);
    assert.equal(m5.delayHours, 0);
    assert.equal(m5.failureCostEur, 0);
    assert.equal(m5.onSchedule, true);
  });
});

describe('7. P2-K1-W5 Pure Domain Logic (Praktijkexamen: Digitaal Dagrapport & V&G)', () => {
  it('exposes all 4 clipboard source documents with consistent numbers and near-miss facts', () => {
    assert.equal(w5.SOURCE_DOCS.hours.reportedSlipTotal, 23);
    assert.equal(w5.SOURCE_DOCS.materials.gypsumBoardM2, 24);
    assert.equal(w5.SOURCE_DOCS.materials.screwBoxes, 3);
    assert.equal(
      w5.SOURCE_DOCS.materials.endMeterHours - w5.SOURCE_DOCS.materials.startMeterHours,
      6.5,
    );
    assert.equal(w5.SOURCE_DOCS.nearmiss.injury, false);
    assert.equal(w5.SOURCE_DOCS.nearmiss.damage, false);
    assert.equal(w5.SOURCE_DOCS.nearmiss.mandatoryReport, true);
  });

  it('calculates verified crew hours accurately and handles edge inputs cleanly', () => {
    const verified = w5.calculateVerifiedHours();
    assert.deepEqual(verified, {
      regularHours: 24,
      extraWorkHours: 1,
      totalHours: 25,
      memberCount: 3,
    });

    assert.deepEqual(w5.calculateVerifiedHours([]), {
      regularHours: 0,
      extraWorkHours: 0,
      totalHours: 0,
      memberCount: 0,
    });

    const sanitized = w5.calculateVerifiedHours([
      { regularHours: -5, extraWorkHours: Number.NaN },
      { regularHours: 4.5, extraWorkHours: 1.5 },
    ]);
    assert.deepEqual(sanitized, {
      regularHours: 4.5,
      extraWorkHours: 1.5,
      totalHours: 6,
      memberCount: 2,
    });
  });

  it('validates hours report (string IDs and structured objects)', () => {
    assert.equal(w5.evaluateHoursReport('opt-25-split').ok, true);
    assert.equal(
      w5.evaluateHoursReport({
        totalHours: 25,
        regularHours: 24,
        extraWorkHours: 1,
        slipErrorCorrected: true,
      }).ok,
      true,
    );

    for (const bad of ['opt-23-slip', 'opt-24-no-extra', 'opt-25-merged', 'unknown']) {
      const r = w5.evaluateHoursReport(bad);
      assert.equal(r.ok, false);
      assertNormativeMessage(r.feedback, 50);
    }

    assert.equal(w5.evaluateHoursReport({ totalHours: 23, regularHours: 23, extraWorkHours: 0 }).ok, false);
    assert.equal(w5.evaluateHoursReport({ totalHours: 25, regularHours: 25, extraWorkHours: 0 }).ok, false);
  });

  it('validates material & equipment hour-meter report (string IDs and structured objects)', () => {
    assert.equal(w5.evaluateMaterialReport('opt-exact').ok, true);
    assert.equal(
      w5.evaluateMaterialReport({
        gypsumM2: 24,
        screwBoxes: 3,
        equipmentHours: 6.5,
        boardType: 'groen',
      }).ok,
      true,
    );

    for (const bad of ['opt-wrong-hours-round', 'opt-wrong-meter-total', 'opt-wrong-material']) {
      const r = w5.evaluateMaterialReport(bad);
      assert.equal(r.ok, false);
      assertNormativeMessage(r.feedback, 50);
    }

    assert.equal(
      w5.evaluateMaterialReport({ gypsumM2: 24, screwBoxes: 3, equipmentHours: 6.0, boardType: 'groen' }).ok,
      false,
    );
    assert.equal(
      w5.evaluateMaterialReport({ gypsumM2: 24, screwBoxes: 3, equipmentHours: 148.5, boardType: 'groen' }).ok,
      false,
    );
  });

  it('enforces mandatory near-miss reporting, objective complaint logging, progress & verbal briefing', () => {
    // Near-miss
    assert.equal(w5.evaluateNearMissReport('report-nearmiss-prevent').ok, true);
    const ignoredNearMiss = w5.evaluateNearMissReport('ignore-no-injury');
    assert.equal(ignoredNearMiss.ok, false);
    assert.match(ignoredNearMiss.feedback, /bijna-ongeval/i);
    assert.match(ignoredNearMiss.feedback, /kantplank|gereedschapskoord/i);
    assertNormativeMessage(ignoredNearMiss.feedback, 60);
    assert.equal(w5.evaluateNearMissReport('verbal-only-warning').ok, false);
    assert.equal(w5.evaluateNearMissReport('classify-accident').ok, false);

    // Complaint
    assert.equal(w5.evaluateComplaintReport('log-objective-followup').ok, true);
    for (const bad of ['dismiss-normal-dust', 'blame-resident', 'promise-free-replace']) {
      const r = w5.evaluateComplaintReport(bad);
      assert.equal(r.ok, false);
      assertNormativeMessage(r.feedback, 50);
    }

    // Progress report
    assert.equal(w5.evaluateProgressReport('submit-85-complete').ok, true);
    for (const bad of ['submit-100-inflate', 'submit-without-vg', 'postpone-friday']) {
      const r = w5.evaluateProgressReport(bad);
      assert.equal(r.ok, false);
      assertNormativeMessage(r.feedback, 50);
    }

    // Verbal briefing
    assert.equal(w5.evaluateVerbalBriefing('briefing-structured-complete').ok, true);
    for (const bad of ['briefing-vague-ok', 'briefing-only-hours', 'briefing-emotional-unstructured']) {
      const r = w5.evaluateVerbalBriefing(bad);
      assert.equal(r.ok, false);
      assertNormativeMessage(r.feedback, 50);
    }
  });
});

describe('8. Iteration 2 Regression Guards (Boundary, Prototype-Key, Null-Proto & SVG Pill Collision)', () => {
  it('p2-k1-w3 suppresses idle prompt pill when step-0 crackOverlay is active', () => {
    const manifest = getManifestById('p2-k1-w3');
    const mockEngine = createMockEngine(w3.STEPS, manifest);
    const game = w3.createGame(mockEngine);
    const stageEl = createMockEl();
    const clickHandlers = new Map();
    const controlsEl = {
      ...createMockEl(),
      querySelectorAll(selector) {
        if (selector !== '[data-action="chain"]') return [];
        const matches = [...this.innerHTML.matchAll(/data-step-choice="([^"]+)"/g)];
        return matches.map((m) => {
          const choiceId = m[1];
          return {
            getAttribute(attr) {
              return attr === 'data-step-choice' ? choiceId : null;
            },
            addEventListener(type, fn) {
              if (type === 'click') clickHandlers.set(choiceId, fn);
            },
          };
        });
      },
    };

    game.mount(stageEl, controlsEl);
    assert.equal(stageEl.innerHTML.includes('Open ruwbouw: start met stap 1'), true);
    assert.equal(stageEl.innerHTML.includes('HAK- &amp; BREEKWERK!'), false);

    const triggerMistake = clickHandlers.get('isolatie_groen_gips');
    assert.equal(typeof triggerMistake, 'function');
    triggerMistake({ detail: 1 });

    assert.equal(game.getState().chainStep, 0);
    assert.equal(game.getState().crackOverlay, true);
    assert.equal(stageEl.innerHTML.includes('HAK- &amp; BREEKWERK!'), true);
    assert.equal(
      stageEl.innerHTML.includes('Open ruwbouw: start met stap 1'),
      false,
      'Idle prompt pill must not collide with HAK- & BREEKWERK! pill at step 0',
    );
  });

  it('p2-k1-w3 evaluateMeerwerkChoice rejects prototype keys, non-integer indices, and null-proto objects without throwing', () => {
    const nullProto = Object.create(null);
    const badStageInputs = [
      '__proto__',
      'constructor',
      'toString',
      'valueOf',
      'hasOwnProperty',
      'length',
      'map',
      'slice',
      '0',
      ['0'],
      -1,
      2,
      0.5,
      Number.NaN,
      null,
      undefined,
      nullProto,
    ];

    for (const badStage of badStageInputs) {
      const res = w3.evaluateMeerwerkChoice(badStage, 'luisteren_uitleggen_kader');
      assert.equal(res.ok, false, `Expected ok:false for stageIndex=${String(typeof badStage)}`);
      assertNormativeMessage(res.body, 40);
    }

    const nullProtoOpt = w3.evaluateMeerwerkChoice(0, nullProto);
    assert.equal(nullProtoOpt.ok, false);
    assertNormativeMessage(nullProtoOpt.body, 40);

    const safeBalance = w3.applyBalanceDeltas(nullProto, { klanttevredenheid: nullProto });
    assert.deepEqual(safeBalance, { klanttevredenheid: 0, bedrijfsbelang: 0, duidelijkheid: 0 });
  });

  it('p2-k1-w3 evaluateChainNextStep rejects invalid currentStepIndex and null-proto chosenStepId', () => {
    const nullProto = Object.create(null);
    for (const badIdx of [Number.NaN, null, undefined, '__proto__', 'constructor', -1, 1.5, 6, nullProto]) {
      const res = w3.evaluateChainNextStep(badIdx, 'hsb_achterhout');
      assert.equal(res.ok, false);
      assert.equal(res.failureCostDelta, 0);
      assert.equal(res.crackOverlay, false);
      assertNormativeMessage(res.body, 40);
    }

    const badStep = w3.evaluateChainNextStep(0, nullProto);
    assert.equal(badStep.ok, false);
    assertNormativeMessage(badStep.body, 40);
  });

  it('p2-k1-w5 rejects IEEE-754 boundary drift (6.49 / 6.51) and Object.create(null) across all evaluators', () => {
    const nullProto = Object.create(null);

    assert.equal(
      w5.evaluateMaterialReport({ gypsumM2: 24, screwBoxes: 3, equipmentHours: 6.49, boardType: 'groen' }).ok,
      false,
    );
    assert.equal(
      w5.evaluateMaterialReport({ gypsumM2: 24, screwBoxes: 3, equipmentHours: 6.51, boardType: 'groen' }).ok,
      false,
    );
    assert.equal(
      w5.evaluateMaterialReport({ gypsumM2: 24, screwBoxes: 3, equipmentHours: 6.5, boardType: nullProto }).ok,
      false,
    );
    assert.equal(w5.evaluateMaterialReport(nullProto).ok, false);
    assert.equal(
      w5.evaluateMaterialReport({ gypsumM2: nullProto, screwBoxes: nullProto, equipmentHours: nullProto }).ok,
      false,
    );

    assert.equal(w5.evaluateHoursReport(nullProto).ok, false);
    assert.equal(
      w5.evaluateHoursReport({ totalHours: nullProto, regularHours: nullProto, extraWorkHours: nullProto }).ok,
      false,
    );
    assert.deepEqual(
      w5.calculateVerifiedHours([{ regularHours: nullProto, extraWorkHours: nullProto }]),
      { regularHours: 0, extraWorkHours: 0, totalHours: 0, memberCount: 1 },
    );
    assert.equal(w5.evaluateNearMissReport(nullProto).ok, false);
    assert.equal(w5.evaluateComplaintReport(nullProto).ok, false);
    assert.equal(w5.evaluateProgressReport(nullProto).ok, false);
    assert.equal(w5.evaluateVerbalBriefing(nullProto).ok, false);
  });

  it('p2-k1-w4 rejects Object.create(null) & array keys and resolves first uncompleted day in computeScheduleMetrics', () => {
    const nullProto = Object.create(null);

    assert.equal(w4.evaluateCriticalPathSelection(nullProto).ok, false);
    assert.equal(w4.evaluateDeviationDecision(nullProto, 'x').ok, false);
    assert.equal(w4.evaluateDeviationDecision('tue', nullProto).ok, false);
    assert.equal(w4.evaluateDeviationDecision(['tue'], 'shift-noncritical').ok, false);
    assert.equal(w4.evaluateDeviationDecision('__proto__', 'x').ok, false);

    const outOfOrderFri = w4.computeScheduleMetrics({ completedDays: ['fri'] });
    assert.equal(outOfOrderFri.activeDayId, 'mon');
    assert.equal(outOfOrderFri.houseStage, 1);
    assert.equal(outOfOrderFri.completedCount, 1);

    const outOfOrderTue = w4.computeScheduleMetrics({ completedDays: ['tue'] });
    assert.equal(outOfOrderTue.activeDayId, 'mon');
    assert.equal(outOfOrderTue.houseStage, 1);

    const safeNullProtoState = w4.computeScheduleMetrics({ completedDays: [nullProto] });
    assert.equal(safeNullProtoState.activeDayId, 'mon');
    assert.equal(safeNullProtoState.completedCount, 0);

    // All 6 Gantt bar hotspots must meet >= 84 SVG unit hit height (>= 29.4px at 360px mobile width)
    const manifest = getManifestById('p2-k1-w4');
    const mockEngine = createMockEngine(w4.STEPS, manifest);
    const game = w4.createGame(mockEngine);
    const stageEl = createMockEl();
    const controlsEl = createMockEl();
    game.mount(stageEl, controlsEl);
    const hitRects = [...stageEl.innerHTML.matchAll(/<rect\b[^>]*class="wp-hit-box"[^>]*height="([0-9.]+)"/g)];
    assert.equal(hitRects.length, 6, 'Expected 6 Gantt bar hit targets in p2-k1-w4');
    for (const match of hitRects) {
      const h = Number(match[1]);
      assert.ok(h >= 84, `Expected p2-k1-w4 hit-box height >= 84, got ${h}`);
    }
  });

  it('p2-k1-w1 rejects explicit falsy invalid equipmentId values and null-proto inputs', () => {
    const nullProto = Object.create(null);
    for (const badEq of ['', 0, false, Number.NaN, nullProto, ['rolsteiger_valbeveiliging']]) {
      const res = w1.evaluateTaskAssignment('dak_steiger', 'jij', badEq);
      assert.equal(res.ok, false, `Expected ok:false for equipmentId=${typeof badEq}`);
      assertNormativeMessage(res.body, 40);
    }

    assert.equal(w1.evaluateTaskAssignment('dak_steiger', 'jij', null).ok, true);
    assert.equal(w1.evaluateTaskAssignment('dak_steiger', 'jij', undefined).ok, true);
    assert.equal(w1.evaluateTaskAssignment('dak_steiger', 'jij', 'rolsteiger_valbeveiliging').ok, true);
    assert.equal(w1.evaluateTaskAssignment(nullProto, 'jij').ok, false);
    assert.equal(w1.evaluateTaskAssignment('dak_steiger', nullProto).ok, false);
    assert.equal(w1.evaluateRainReschedule(nullProto).ok, false);
    assert.equal(w1.evaluateCoachingStep(nullProto).ok, false);
  });
});

