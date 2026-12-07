/**
 * B1-K1-W7: Monteert producten en onderdelen (afbouw)
 * Afbouw-Afstelbank: Draai-Kiep, Driepuntssluiting & PKVW
 *
 * Pure domain rules exported for unit testing; interactive procedural SVG stage
 * mounted via the shared MBO College Westpoort game shell.
 */

import {
  escapeSvgText,
  renderHitTarget,
  renderPillLabel,
} from '../shared/svg-workshop.js';

export const GAME_ID = 'b1-k1-w7';

export const STEPS = Object.freeze([
  Object.freeze({
    id: 'scharnieren',
    label: '3 kogellagerscharnieren & dievenklauwen monteren',
    level: 'Niv. 2',
    norm: 'PKVW / SKG',
  }),
  Object.freeze({
    id: 'driepunt',
    label: 'Driepuntssluiting met 3 haakschoten monteren',
    level: 'Niv. 3',
    norm: 'PKVW / SKG***',
  }),
  Object.freeze({
    id: 'skg_beslag',
    label: 'SKG*** kerntrekbeslag & cilinder ≤ 3 mm controleren',
    level: 'Niv. 3',
    norm: 'PKVW ≤ 3 mm',
  }),
  Object.freeze({
    id: 'tochtstrip',
    label: 'Doorlopende kierdichting & tochtprofiel aanbrengen',
    level: 'Niv. 2',
    norm: 'BBL Kierdichting',
  }),
  Object.freeze({
    id: 'afstellen_3d',
    label: '3D-scharnieren & aandrukrol afstellen (2,5–3,0 mm)',
    level: 'Niv. 3',
    norm: 'Kiernorm 2,5–3,0 mm',
  }),
  Object.freeze({
    id: 'draai_kiep_test',
    label: 'Draai- en kiepstand testen op vrije loop',
    level: 'Niv. 3',
    norm: 'Draai-Kiep',
  }),
  Object.freeze({
    id: 'vergrendel_pkvw',
    label: 'Driepuntssluiting vergrendelen & PKVW-eindkeuring',
    level: 'Niv. 2 & 3',
    norm: 'PKVW Oplevering',
  }),
]);

export const PKVW_RULES = Object.freeze({
  maxCylinderProtrusionMm: 3.0,
  gapMinMm: 2.5,
  gapMaxMm: 3.0,
  minSkgStars: 3,
  requiredHinges: 3,
  requiredHookBolts: 3,
});

export const HARDWARE_ZONES = Object.freeze([
  Object.freeze({
    id: 'scharnieren',
    stepId: 'scharnieren',
    title: 'Scharnierzijde (draaiende buitendeur)',
    norm: 'PKVW / SKG',
    hotspot: Object.freeze({ x: 102, y: 124, width: 88, height: 96 }),
    options: Object.freeze([
      Object.freeze({
        id: 'standaard_binnen',
        label: 'Standaard binnendeurscharnieren (zonder dievenklauw)',
        valid: false,
        skgStars: 0,
        hingeCount: 3,
        hasSecurityPins: false,
        feedbackTitle: 'Afgekeurd: geen dievenklauwen bij buitendeur',
        feedback:
          'Standaard binnendeurscharnieren zonder dievenklauwen en SKG-keurmerk kunnen van buitenaf worden uitgetikt. PKVW vereist 3 kogellagerscharnieren met dievenklauwen.',
      }),
      Object.freeze({
        id: 'kogellager_dievenklauw',
        label: '3 kogellagerscharnieren SKG*** + dievenklauwen',
        valid: true,
        skgStars: 3,
        hingeCount: 3,
        hasSecurityPins: true,
        feedbackTitle: 'Scharnieren SKG*** + dievenklauwen gemonteerd',
        feedback:
          'Uitstekend! De 3 kogellagerscharnieren dragen de meranti deur soepel zonder afhangen, en de dievenklauwen voorkomen uitlichten als de scharnierpen wordt verwijderd.',
      }),
      Object.freeze({
        id: 'twee_paumelles',
        label: '2 lichte paumelles (zonder kogellager)',
        valid: false,
        skgStars: 0,
        hingeCount: 2,
        hasSecurityPins: false,
        feedbackTitle: 'Afgekeurd: te weinig draagkracht (afhangen)',
        feedback:
          '2 lichte paumelles hebben te weinig draagkracht voor een zware meranti draai-kiepdeur; de deur gaat afhangen, klemmen en voldoet niet aan PKVW.',
      }),
    ]),
  }),
  Object.freeze({
    id: 'driepunt',
    stepId: 'driepunt',
    title: 'Slotzijde — Meerpuntssluiting',
    norm: 'PKVW / SKG***',
    hotspot: Object.freeze({ x: 342, y: 130, width: 88, height: 96 }),
    options: Object.freeze([
      Object.freeze({
        id: 'standaard_loopslot',
        label: 'Standaard enkelvoudig binnendeurslot (1 schoot)',
        valid: false,
        skgStars: 0,
        lockPoints: 1,
        hasHooks: false,
        feedbackTitle: 'Afgekeurd: 1 schoot biedt geen PKVW-inbraakwerendheid',
        feedback:
          'Een standaard binnendeurslot met één dagschoot is eenvoudig open te wrikken. Voor buitendeuren onder PKVW is een SKG*** driepuntssluiting met haakschoten vereist.',
      }),
      Object.freeze({
        id: 'driepunt_haakschoot',
        label: 'Driepuntssluiting SKG*** met 3 stalen haakschoten',
        valid: true,
        skgStars: 3,
        lockPoints: 3,
        hasHooks: true,
        feedbackTitle: 'Driepuntssluiting SKG*** met 3 haakschoten gemonteerd',
        feedback:
          'Top! De 3 stalen haakschoten grijpen boven, midden en onder in de sluitkommen en trekken de deur strak tegen de tochtstrip voor maximale inbraakwerendheid.',
      }),
      Object.freeze({
        id: 'oplegslot_geen_skg',
        label: 'Oplegslot zonder SKG-keurmerk',
        valid: false,
        skgStars: 0,
        lockPoints: 1,
        hasHooks: false,
        feedbackTitle: 'Afgekeurd: geen SKG-keurmerk (RC2 / PKVW)',
        feedback:
          'Een oplegslot zonder SKG-keurmerk voldoet niet aan weerstandsklasse RC2 en het Politiekeurmerk Veilig Wonen (PKVW). Monteer gecertificeerd SKG*** beslag.',
      }),
    ]),
  }),
  Object.freeze({
    id: 'skg_beslag',
    stepId: 'skg_beslag',
    title: 'Veiligheidsbeslag & Cilinderuitsteek',
    norm: 'PKVW ≤ 3 mm',
    hotspot: Object.freeze({ x: 336, y: 266, width: 88, height: 96 }),
    options: Object.freeze([
      Object.freeze({
        id: 'standaard_binnenschild',
        label: 'Standaard binnenschild (geen SKG, geen kerntrek)',
        valid: false,
        skgStars: 0,
        antiSnap: false,
        protrusionMm: 2.0,
        feedbackTitle: 'Afgekeurd: geen SKG*** kerntrekbeveiliging',
        feedback:
          'Een standaard binnenschild zonder SKG*** kerntrekbeveiliging laat de cilinder onbeschermd; inbrekers trekken de kern er binnen 30 seconden uit met een trekschroef.',
      }),
      Object.freeze({
        id: 'cilinder_6mm_uitsteek',
        label: 'SKG** beslag met te lange cilinder (6,0 mm uitsteek)',
        valid: false,
        skgStars: 2,
        antiSnap: false,
        protrusionMm: 6.0,
        feedbackTitle: 'Afgekeurd: cilinder steekt 6,0 mm uit (norm ≤ 3,0 mm)',
        feedback:
          'De europrofielcilinder steekt 6,0 mm uit het buitenschild en overschrijdt de PKVW-norm van maximaal 3,0 mm. De cilinder kan worden vastgegrepen en afgebroken!',
      }),
      Object.freeze({
        id: 'skg3_kerntrek_2mm',
        label: 'SKG*** kerntrekbeslag · cilinder 2,0 mm uitsteek',
        valid: true,
        skgStars: 3,
        antiSnap: true,
        protrusionMm: 2.0,
        feedbackTitle: 'SKG*** kerntrekbeslag & cilinder ≤ 3 mm akkoord',
        feedback:
          'Vakkundig gemonteerd: SKG*** veiligheidsbeslag met geharde kerntrekbeveiliging en een cilinderuitsteek van 2,0 mm (ruim binnen de PKVW-eis van ≤ 3,0 mm).',
      }),
    ]),
  }),
  Object.freeze({
    id: 'tochtstrip',
    stepId: 'tochtstrip',
    title: 'Kozijnsponning — Kierdichting & Tochtprofiel',
    norm: 'BBL Kierdichting',
    hotspot: Object.freeze({ x: 222, y: 90, width: 96, height: 84 }),
    options: Object.freeze([
      Object.freeze({
        id: 'standaard_borstel',
        label: 'Standaard losse tochtborstel (alleen onder)',
        valid: false,
        continuousSeal: false,
        feedbackTitle: 'Afgekeurd: alleen onderborstel geeft tocht rondom',
        feedback:
          'Alleen een losse borstel onderaan laat langs de bovendorpel en stijlen lucht en slagregen door. Voor BBL-luchtdichtheid is een doorlopend EPDM-profiel rondom nodig.',
      }),
      Object.freeze({
        id: 'epdm_rondom',
        label: 'Doorlopend EPDM-tochtprofiel rondom in sponning',
        valid: true,
        continuousSeal: true,
        feedbackTitle: 'Doorlopend EPDM-tochtprofiel aangebracht',
        feedback:
          'Netjes! Het doorlopende EPDM-kaderprofiel in de sponning sluit rondom wind-, water- en geluidsdicht aan zodra de 3D-scharnieren en aandrukrol zijn afgesteld.',
      }),
      Object.freeze({
        id: 'geen_dichting',
        label: 'Geen kierdichting (kale meranti sponning)',
        valid: false,
        continuousSeal: false,
        feedbackTitle: 'Afgekeurd: ontbrekende kierdichting',
        feedback:
          'Een kale sponning zonder tochtprofiel veroorzaakt tochtklachten, warmteverlies en klapperen van het draaiende deel bij oplevering.',
      }),
    ]),
  }),
]);

export const CALIBRATION_CONFIG = Object.freeze({
  height: Object.freeze({
    id: 'height',
    label: 'Hoogtestelling (inbus onderzijde)',
    min: 0.0,
    max: 6.0,
    step: 0.2,
    initial: 0.4,
    target: 3.6,
    scale: 0.75,
  }),
  lateral: Object.freeze({
    id: 'lateral',
    label: 'Zijdelingse stelling (inbus 3D-scharnier)',
    min: 0.0,
    max: 6.0,
    step: 0.2,
    initial: 5.4,
    target: 2.4,
    scale: 0.75,
  }),
  compression: Object.freeze({
    id: 'compression',
    label: 'Aandrukrol (excentrische sluitnok)',
    min: 0.0,
    max: 6.0,
    step: 0.2,
    initial: 0.8,
    target: 4.0,
    scale: 0.5,
  }),
});

/* ==========================================================================
 * Pure Domain Validation Functions (Zero DOM dependency)
 * ========================================================================== */

const FP_EPS = 1e-9;

function parseFiniteNumber(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : NaN;
  if (typeof v === 'string') {
    if (v.trim() === '') return NaN;
    const n = Number(v);
    return Number.isFinite(n) ? n : NaN;
  }
  return NaN;
}

function round1(val) {
  return Math.round(Math.max(0.3, Math.min(6.0, val)) * 10) / 10;
}

function inGapNorm(mm) {
  return (
    Number.isFinite(mm) &&
    mm >= PKVW_RULES.gapMinMm - FP_EPS &&
    mm <= PKVW_RULES.gapMaxMm + FP_EPS
  );
}

function fmtNl(val) {
  return Number(val).toFixed(1).replace('.', ',');
}

export function evaluateCylinderProtrusion(protrusionMm, rawOptions) {
  const opts = rawOptions && typeof rawOptions === 'object' ? rawOptions : {};
  const val = parseFiniteNumber(protrusionMm);
  const stars = parseFiniteNumber(opts.skgStars === undefined ? 3 : opts.skgStars);
  const hasAntiSnap = opts.antiSnap === undefined ? true : Boolean(opts.antiSnap);

  if (!Number.isFinite(val) || val < 0) {
    return {
      valid: false,
      protrusionMm: val,
      maxAllowedMm: PKVW_RULES.maxCylinderProtrusionMm,
      title: 'Ongeldige cilinderuitsteek',
      feedback:
        'Meet de uitsteek van de europrofielcilinder aan de buitenzijde van het veiligheidsbeslag (PKVW vereist ≤ 3,0 mm en SKG*** kerntrekbeveiliging).',
      norm: 'PKVW ≤ 3 mm',
    };
  }

  if (val > PKVW_RULES.maxCylinderProtrusionMm + FP_EPS) {
    return {
      valid: false,
      protrusionMm: val,
      maxAllowedMm: PKVW_RULES.maxCylinderProtrusionMm,
      title: `Cilinder steekt te ver uit (${fmtNl(val)} mm > 3,0 mm)`,
      feedback: `Bij ${fmtNl(val)} mm uitsteek (norm PKVW ≤ 3,0 mm) kan een inbreker de cilinder met een tang vastgrijpen en afbreken. Kies een kortere cilinder met SKG*** kerntrekbeslag.`,
      norm: 'PKVW ≤ 3 mm',
    };
  }

  if (!Number.isFinite(stars) || stars < PKVW_RULES.minSkgStars || !hasAntiSnap) {
    return {
      valid: false,
      protrusionMm: val,
      maxAllowedMm: PKVW_RULES.maxCylinderProtrusionMm,
      title: 'SKG*** kerntrekbeveiliging ontbreekt',
      feedback:
        'Hoewel de cilinderuitsteek ≤ 3,0 mm is, ontbreekt gecertificeerd SKG*** veiligheidsbeslag met kerntrekbeveiliging tegen kerntrekken.',
      norm: 'PKVW / SKG***',
    };
  }

  return {
    valid: true,
    protrusionMm: val,
    maxAllowedMm: PKVW_RULES.maxCylinderProtrusionMm,
    title: `PKVW cilindercontrole akkoord (${fmtNl(val)} mm ≤ 3,0 mm)`,
    feedback: `Cilinderuitsteek is ${fmtNl(val)} mm (binnen PKVW ≤ 3,0 mm) en volledig beschermd door SKG*** kerntrekbeslag.`,
    norm: 'PKVW ≤ 3 mm',
  };
}

export function evaluateHardwareSelection(zoneId, optionId) {
  const zone = HARDWARE_ZONES.find((z) => z.id === zoneId) || null;
  if (!zone) {
    return {
      valid: false,
      zoneId,
      optionId,
      stepId: null,
      title: 'Onbekende montagezone',
      feedback: 'Kies een geldige montagezone op het meranti kozijn of de buitendeur.',
      norm: 'PKVW / SKG***',
    };
  }
  const opt = zone.options.find((o) => o.id === optionId) || null;
  if (!opt) {
    return {
      valid: false,
      zoneId,
      optionId,
      stepId: zone.stepId,
      title: 'Onbekend beslagonderdeel',
      feedback: 'Selecteer het juiste PKVW/SKG*** hang- en sluitwerk voor deze montagezone.',
      norm: zone.norm,
    };
  }

  if (zone.id === 'skg_beslag') {
    const cyl = evaluateCylinderProtrusion(opt.protrusionMm, {
      skgStars: opt.skgStars,
      antiSnap: opt.antiSnap,
    });
    return {
      valid: cyl.valid && opt.valid,
      zoneId: zone.id,
      optionId: opt.id,
      stepId: zone.stepId,
      title: opt.feedbackTitle || cyl.title,
      feedback: opt.feedback || cyl.feedback,
      norm: cyl.norm,
    };
  }

  return {
    valid: Boolean(opt.valid),
    zoneId: zone.id,
    optionId: opt.id,
    stepId: zone.stepId,
    title: opt.feedbackTitle,
    feedback: opt.feedback,
    norm: zone.norm,
  };
}

export function computeDoorGaps(rawParams) {
  const opts = rawParams && typeof rawParams === 'object' ? rawParams : {};
  const h = parseFiniteNumber(
    opts.heightMm === undefined ? CALIBRATION_CONFIG.height.initial : opts.heightMm
  );
  const l = parseFiniteNumber(
    opts.lateralMm === undefined ? CALIBRATION_CONFIG.lateral.initial : opts.lateralMm
  );
  const c = parseFiniteNumber(
    opts.compressionMm === undefined ? CALIBRATION_CONFIG.compression.initial : opts.compressionMm
  );
  const validInputs = Number.isFinite(h) && Number.isFinite(l) && Number.isFinite(c);

  if (!validInputs) {
    return {
      boven: NaN,
      onder: NaN,
      slotzijde: NaN,
      scharnierzijde: NaN,
      aandruk: NaN,
      bovenOk: false,
      onderOk: false,
      slotzijdeOk: false,
      scharnierzijdeOk: false,
      heightOk: false,
      lateralOk: false,
      compressionOk: false,
      allGapsOk: false,
      allOk: false,
      sashShiftX: 0,
      sashShiftY: 0,
      sashTiltDeg: 0,
    };
  }

  const dh = (h - CALIBRATION_CONFIG.height.target) * CALIBRATION_CONFIG.height.scale;
  const dl = (l - CALIBRATION_CONFIG.lateral.target) * CALIBRATION_CONFIG.lateral.scale;
  const dc = (CALIBRATION_CONFIG.compression.target - c) * CALIBRATION_CONFIG.compression.scale;

  const rawBoven = 2.75 - dh;
  const rawOnder = 2.75 + dh;
  const rawSlot = 2.75 - dl;
  const rawScharnier = 2.75 + dl;
  const rawAandruk = 2.75 + dc;

  const bovenOk = inGapNorm(rawBoven);
  const onderOk = inGapNorm(rawOnder);
  const slotzijdeOk = inGapNorm(rawSlot);
  const scharnierzijdeOk = inGapNorm(rawScharnier);
  const heightOk = bovenOk && onderOk;
  const lateralOk = slotzijdeOk && scharnierzijdeOk;
  const compressionOk = inGapNorm(rawAandruk);
  const allGapsOk = heightOk && lateralOk;
  const allOk = allGapsOk && compressionOk;

  const boven = round1(rawBoven);
  const onder = round1(rawOnder);
  const slotzijde = round1(rawSlot);
  const scharnierzijde = round1(rawScharnier);
  const aandruk = round1(rawAandruk);

  const sashShiftX = Number((dl * 3.0).toFixed(1));
  const sashShiftY = Number((-dh * 3.0).toFixed(1));
  const sashTiltDeg = Number(((dl - dh * 0.4) * 0.45).toFixed(2));

  return {
    boven,
    onder,
    slotzijde,
    scharnierzijde,
    aandruk,
    bovenOk,
    onderOk,
    slotzijdeOk,
    scharnierzijdeOk,
    heightOk,
    lateralOk,
    compressionOk,
    allGapsOk,
    allOk,
    sashShiftX,
    sashShiftY,
    sashTiltDeg,
  };
}

export function evaluateCalibration(rawParams) {
  const opts = rawParams && typeof rawParams === 'object' ? rawParams : {};
  const gaps = computeDoorGaps(opts);
  if (gaps.allOk) {
    return {
      valid: true,
      gaps,
      title: '3D-scharnieren & aandrukrol exact in norm',
      feedback: `Alle 4 omtrekkieren (${fmtNl(gaps.boven)} / ${fmtNl(gaps.onder)} / ${fmtNl(gaps.slotzijde)} / ${fmtNl(gaps.scharnierzijde)} mm) en de aandrukrol (${fmtNl(gaps.aandruk)} mm) vallen keurig binnen de 2,5–3,0 mm afbouwnorm.`,
      norm: 'Kiernorm 2,5–3,0 mm',
    };
  }

  const bad = [];
  if (!gaps.bovenOk) bad.push(`boven (${Number.isFinite(gaps.boven) ? `${fmtNl(gaps.boven)} mm` : 'ongeldig'})`);
  if (!gaps.onderOk) bad.push(`onder (${Number.isFinite(gaps.onder) ? `${fmtNl(gaps.onder)} mm` : 'ongeldig'})`);
  if (!gaps.slotzijdeOk) bad.push(`slotzijde (${Number.isFinite(gaps.slotzijde) ? `${fmtNl(gaps.slotzijde)} mm` : 'ongeldig'})`);
  if (!gaps.scharnierzijdeOk) bad.push(`scharnierzijde (${Number.isFinite(gaps.scharnierzijde) ? `${fmtNl(gaps.scharnierzijde)} mm` : 'ongeldig'})`);
  if (!gaps.compressionOk) bad.push(`aandrukrol (${Number.isFinite(gaps.aandruk) ? `${fmtNl(gaps.aandruk)} mm` : 'ongeldig'})`);

  return {
    valid: false,
    gaps,
    title: 'Kiermaten buiten 2,5–3,0 mm norm',
    feedback: `Stel de 3D-inbusschroeven en aandrukrol bij tot alle meters groen zijn (2,5–3,0 mm). Nu buiten norm: ${bad.join(', ')}.`,
    norm: 'Kiernorm 2,5–3,0 mm',
  };
}

export function evaluateFunctionTestAction(rawState, action) {
  const st = rawState && typeof rawState === 'object' ? rawState : {};
  const cur = {
    testedDraai: Boolean(st.testedDraai),
    testedKiep: Boolean(st.testedKiep),
    locked: Boolean(st.locked),
    handleMode: st.handleMode || 'closed',
  };

  if (action === 'draai') {
    const nextState = { ...cur, testedDraai: true, handleMode: 'draai' };
    const bothDone = nextState.testedDraai && nextState.testedKiep;
    return {
      valid: true,
      mistake: false,
      completedStepId: bothDone ? 'draai_kiep_test' : null,
      nextState,
      title: bothDone
        ? 'Draai- en kiepstand volledig getest (vrije loop OK)'
        : 'Draaistand (90°) getest — vrije loop OK',
      feedback: bothDone
        ? 'Zowel de draaistand (90°) als de kiepstand (180°) openen en sluiten licht en aanloopvrij. Vergrendel nu de driepuntssluiting voor de PKVW-eindkeuring.'
        : 'De deur draait in de 90°-stand vrij over de dorpel zonder aan te lopen. Test nu ook de kiepstand (180°) voordat je vergrendelt.',
      norm: 'Draai-Kiep',
    };
  }

  if (action === 'kiep') {
    const nextState = { ...cur, testedKiep: true, handleMode: 'kiep' };
    const bothDone = nextState.testedDraai && nextState.testedKiep;
    return {
      valid: true,
      mistake: false,
      completedStepId: bothDone ? 'draai_kiep_test' : null,
      nextState,
      title: bothDone
        ? 'Draai- en kiepstand volledig getest (vrije loop OK)'
        : 'Kiepstand (180°) getest — ventilatie & schaar OK',
      feedback: bothDone
        ? 'Zowel de kiepstand (180°) als de draaistand (90°) werken soepel zonder aanlopen. Vergrendel nu de driepuntssluiting voor de PKVW-eindkeuring.'
        : 'De bovenzijde kiept soepel in de uitzetschaar zonder schuren. Test nu ook de draaistand (90°) voordat je de eindvergrendeling uitvoert.',
      norm: 'Draai-Kiep',
    };
  }

  if (action === 'vergrendel') {
    if (!cur.testedDraai || !cur.testedKiep) {
      const missing = !cur.testedDraai && !cur.testedKiep
        ? 'de draaistand (90°) en kiepstand (180°)'
        : !cur.testedDraai
          ? 'de draaistand (90°)'
          : 'de kiepstand (180°)';
      return {
        valid: false,
        mistake: true,
        completedStepId: null,
        nextState: cur,
        title: 'Test eerst draai- en kiepstand vóór eindkeuring',
        feedback: `Controleer vóór de definitieve oplevering en vergrendeling eerst ${missing} op vrije loop, zodat klemmen en foutbediening direct worden opgespoord.`,
        norm: 'Draai-Kiep Functietest',
      };
    }

    const nextState = { ...cur, locked: true, handleMode: 'locked' };
    return {
      valid: true,
      mistake: false,
      completedStepId: 'vergrendel_pkvw',
      nextState,
      title: 'Driepuntssluiting & PKVW-eindkeuring goedgekeurd',
      feedback:
        'Alle 3 stalen haakschoten sluiten soepel in de sluitkommen, de kieren zijn 2,5–3,0 mm en het SKG*** kerntrekbeslag voldoet volledig aan PKVW. Klaar voor oplevering!',
      norm: 'PKVW Oplevering',
    };
  }

  return {
    valid: false,
    mistake: true,
    completedStepId: null,
    nextState: cur,
    title: 'Onbekende functietest-actie',
    feedback: 'Test de draaistand (90°), de kiepstand (180°) en vergrendel daarna de driepuntssluiting.',
    norm: 'Draai-Kiep',
  };
}

/* ==========================================================================
 * Helpers & Procedural SVG Renderers
 * ========================================================================== */

function getCurrentPhase(engine) {
  const phase1Done = HARDWARE_ZONES.every((z) => engine.isStepDone(z.stepId));
  if (!phase1Done) return 1;
  if (!engine.isStepDone('afstellen_3d')) return 2;
  return 3;
}

function getNextUnsolvedZoneId(engine) {
  for (const zone of HARDWARE_ZONES) {
    if (!engine.isStepDone(zone.stepId)) return zone.id;
  }
  return HARDWARE_ZONES[0].id;
}

function renderLocalDefs() {
  return (
    `<defs id="wp-w7-defs">` +
    `<linearGradient id="wp-w7-wall" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#F8FAFC"/>` +
    `<stop offset="100%" stop-color="#EEF2F6"/>` +
    `</linearGradient>` +
    `<linearGradient id="wp-w7-glass" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0%" stop-color="#E0F2FE"/>` +
    `<stop offset="55%" stop-color="#BAE6FD"/>` +
    `<stop offset="100%" stop-color="#7DD3FC"/>` +
    `</linearGradient>` +
    `<linearGradient id="wp-w7-oak" x1="0%" y1="0%" x2="100%" y2="0%">` +
    `<stop offset="0%" stop-color="#D6A96E"/>` +
    `<stop offset="50%" stop-color="#C89658"/>` +
    `<stop offset="100%" stop-color="#D6A96E"/>` +
    `</linearGradient>` +
    `<linearGradient id="wp-w7-chrome" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0%" stop-color="#F1F5F9"/>` +
    `<stop offset="50%" stop-color="#CBD5E1"/>` +
    `<stop offset="100%" stop-color="#64748B"/>` +
    `</linearGradient>` +
    `<linearGradient id="wp-w7-door-shadow" x1="0%" y1="0%" x2="100%" y2="0%">` +
    `<stop offset="0%" stop-color="#1B1918" stop-opacity="0.18"/>` +
    `<stop offset="100%" stop-color="#1B1918" stop-opacity="0"/>` +
    `</linearGradient>` +
    `<style>` +
    `.w7-airflow { animation: w7Air 1.4s ease-in-out infinite; }` +
    `@keyframes w7Air { 0%,100% { opacity: 0.35; } 50% { opacity: 1; } }` +
    `@media (prefers-reduced-motion: reduce) { .w7-airflow { animation: none !important; } }` +
    `</style>` +
    `</defs>`
  );
}

function renderMiniGapGauge({ x, y, width, label, valueMm, ok, exact }) {
  const ratio = Math.max(0, Math.min(1, valueMm / 6.0));
  const trackW = width - 24;
  const fillW = Math.round(trackW * ratio);
  const normLeft = 12 + Math.round((2.5 / 6.0) * trackW);
  const normW = Math.round((0.5 / 6.0) * trackW);
  const barFill = ok ? '#15803D' : valueMm < 1.5 || valueMm > 4.2 ? '#DC2626' : '#D97706';
  const statusClass = ok ? (exact ? 'is-ok is-aligned' : 'is-ok') : 'is-warn';
  const valStr = `${fmtNl(valueMm)} mm`;

  return (
    `<g class="w7-gap-gauge ${statusClass}" data-status="${ok ? 'ok' : 'warn'}" transform="translate(${x}, ${y})">` +
    `<rect x="0" y="0" width="${width}" height="54" rx="9" fill="#FFFFFF" stroke="${ok ? '#86EFAC' : '#CBD2DC'}" stroke-width="1.3"/>` +
    `<text x="12" y="19" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700">${escapeSvgText(label)}</text>` +
    `<text x="${width - 12}" y="19" text-anchor="end" fill="${ok ? '#15803D' : '#92400E'}" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800" style="font-variant-numeric: tabular-nums">${escapeSvgText(valStr)}</text>` +
    `<rect x="12" y="32" width="${trackW}" height="10" rx="5" fill="#E2E5EA"/>` +
    `<rect x="${normLeft}" y="30" width="${normW}" height="14" rx="3" fill="#DCFCE7" stroke="#15803D" stroke-width="1"/>` +
    `<rect x="12" y="32" width="${fillW}" height="10" rx="5" fill="${barFill}"/>` +
    `</g>`
  );
}

function renderZoomPanel(engine, state, phase, gaps) {
  const panelFrame =
    `<rect x="526" y="54" width="370" height="220" rx="14" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.4" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="526" y="54" width="370" height="32" rx="14" fill="#1B1918"/>` +
    `<rect x="526" y="74" width="370" height="12" fill="#1B1918"/>` +
    `<rect x="526" y="83" width="370" height="3" fill="#ED1A3B"/>`;

  if (phase === 1) {
    const zone = HARDWARE_ZONES.find((z) => z.id === state.selectedZone) || HARDWARE_ZONES[0];
    let diagram = '';
    let caption = 'Kies PKVW/SKG*** gecertificeerd beslag';

    if (zone.id === 'skg_beslag') {
      // Cross-section cutaway of anti-snap SKG*** escutcheon + euro cylinder <= 3 mm
      const mounted = engine.isStepDone('skg_beslag');
      diagram =
        `<rect x="566" y="128" width="110" height="86" rx="4" fill="url(#wp-wood-meranti)" stroke="#451A03" stroke-width="1.5"/>` +
        `<rect x="676" y="136" width="24" height="70" rx="4" fill="url(#wp-w7-chrome)" stroke="#334155" stroke-width="1.4"/>` +
        `<rect x="636" y="158" width="${mounted ? 70 : 88}" height="26" rx="3" fill="url(#wp-grad-brass)" stroke="#92400E" stroke-width="1.4"/>` +
        `<circle cx="${mounted ? 700 : 716}" cy="171" r="5" fill="#1B1918"/>` +
        `<line x1="700" y1="120" x2="700" y2="220" stroke="#15803D" stroke-width="1.3" stroke-dasharray="4 3"/>` +
        `<line x1="726" y1="120" x2="726" y2="220" stroke="#DC2626" stroke-width="1.3" stroke-dasharray="4 3"/>` +
        `<text x="542" y="114" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Doorsnede kerntrekbeslag</text>` +
        `<text x="880" y="114" text-anchor="end" fill="#15803D" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">Norm: ≤ 3,0 mm</text>` +
        `<text x="542" y="232" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">Deurblad 54 mm</text>` +
        `<text x="880" y="232" text-anchor="end" fill="${mounted ? '#15803D' : '#991B1B'}" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">${mounted ? 'Uitsteek: 2,0 mm ✓' : 'Te lange cilinder: risico!'}</text>`;
      caption = 'SKG*** kerntrekbeslag + max. 3,0 mm uitsteek';
    } else if (zone.id === 'scharnieren') {
      diagram =
        `<rect x="572" y="128" width="52" height="86" rx="3" fill="url(#wp-wood-meranti)" stroke="#451A03" stroke-width="1.4"/>` +
        `<rect x="646" y="128" width="52" height="86" rx="3" fill="url(#wp-wood-meranti)" stroke="#451A03" stroke-width="1.4"/>` +
        `<rect x="614" y="140" width="44" height="58" rx="4" fill="url(#wp-w7-chrome)" stroke="#334155" stroke-width="1.4"/>` +
        `<rect x="631" y="132" width="10" height="74" rx="4" fill="url(#wp-grad-steel-dark)"/>` +
        // Steel security pin (dievenklauw)
        `<rect x="738" y="156" width="54" height="16" rx="6" fill="url(#wp-grad-steel-dark)" stroke="#1B1918" stroke-width="1.3"/>` +
        `<circle cx="792" cy="164" r="10" fill="none" stroke="#15803D" stroke-width="2.2"/>` +
        `<text x="542" y="114" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Kogellagerscharnier</text>` +
        `<text x="880" y="114" text-anchor="end" fill="#15803D" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">Dievenklauw (PKVW)</text>` +
        `<text x="542" y="232" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">3 stuks draagkracht</text>` +
        `<text x="880" y="232" text-anchor="end" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">Voorkomt uitlichten</text>`;
      caption = '3 kogellagerscharnieren SKG*** met stalen dievenklauwen';
    } else if (zone.id === 'driepunt') {
      diagram =
        `<rect x="688" y="122" width="18" height="96" rx="2" fill="url(#wp-w7-chrome)" stroke="#334155" stroke-width="1.3"/>` +
        `<path d="M706 134 H734 Q742 134 742 142 V150 H724 V142 H706 Z" fill="#1B1918"/>` +
        `<path d="M706 164 H738 V178 H706 Z" fill="#ED1A3B"/>` +
        `<path d="M706 196 H734 Q742 196 742 204 V212 H724 V204 H706 Z" fill="#1B1918"/>` +
        `<rect x="748" y="122" width="16" height="96" rx="2" fill="#E2E5EA" stroke="#64748B" stroke-width="1.2"/>` +
        `<text x="542" y="114" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Driepuntssluiting</text>` +
        `<text x="880" y="114" text-anchor="end" fill="#15803D" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">3× Haakschoot</text>` +
        `<text x="542" y="232" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">Boven · Midden · Onder</text>` +
        `<text x="880" y="232" text-anchor="end" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">SKG*** / RC2</text>`;
      caption = '3 stalen haakschoten voor inbraakwerendheid & kieraandruk';
    } else {
      diagram =
        `<path d="M582 130 H700 V156 H630 V210 H582 Z" fill="url(#wp-wood-meranti)" stroke="#451A03" stroke-width="1.4"/>` +
        `<path d="M630 156 Q650 156 650 174 Q650 192 630 192" fill="#1B1918" stroke="#334155" stroke-width="2"/>` +
        `<rect x="650" y="158" width="90" height="52" rx="3" fill="url(#wp-wood-meranti)" stroke="#451A03" stroke-width="1.4"/>` +
        `<path d="M768 176 L746 176 M768 164 L754 170" stroke="#0284C7" stroke-width="2.2" stroke-linecap="round"/>` +
        `<text x="542" y="114" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Kozijnsponning detail</text>` +
        `<text x="880" y="114" text-anchor="end" fill="#0369A1" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">EPDM kaderprofiel</text>` +
        `<text x="542" y="232" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">Wind- &amp; slagregendicht</text>` +
        `<text x="880" y="232" text-anchor="end" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">BBL Luchtdichtheid</text>`;
      caption = 'Doorlopende EPDM-kierdichting rondom in de sponning';
    }

    return (
      panelFrame +
      `<text x="542" y="74" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">DETAIL-ZOOM · BESLAG</text>` +
      `<text x="880" y="74" text-anchor="end" fill="#FCA5A5" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">${escapeSvgText(zone.norm)}</text>` +
      diagram +
      `<text x="711" y="258" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">${escapeSvgText(caption)}</text>`
    );
  }

  if (phase === 2) {
    // 3D Hinge Allen key close-up reacting live to sliders (kept strictly within y=128..204 across 360°)
    const allenAngle = Math.round((state.heightMm + state.lateralMm) * 28);
    return (
      panelFrame +
      `<text x="542" y="74" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">3D-SCHARNIER · INBUS</text>` +
      `<text x="880" y="74" text-anchor="end" fill="#86EFAC" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Norm 2,5–3,0 mm</text>` +
      `<rect x="598" y="128" width="76" height="76" rx="8" fill="url(#wp-w7-chrome)" stroke="#334155" stroke-width="1.5"/>` +
      `<circle cx="636" cy="166" r="15" fill="#1B1918"/>` +
      `<polygon points="636,156 645,161 645,171 636,176 627,171 627,161" fill="#94A3B8"/>` +
      // Rotating Allen key (inbussleutel)
      `<g transform="rotate(${allenAngle} 636 166)">` +
      `<path d="M636 166 L636 138 L658 138" fill="none" stroke="#ED1A3B" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `</g>` +
      // Eccentric roller cam (aandrukrol)
      `<circle cx="786" cy="166" r="24" fill="url(#wp-grad-brass)" stroke="#92400E" stroke-width="1.8"/>` +
      `<circle cx="${(786 + Math.cos(state.compressionMm) * 8).toFixed(1)}" cy="${(166 + Math.sin(state.compressionMm) * 8).toFixed(1)}" r="6" fill="#1B1918"/>` +
      `<text x="542" y="114" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">3D-inbussleutel (H + Z)</text>` +
      `<text x="880" y="114" text-anchor="end" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Excentrische rol</text>` +
      `<text x="542" y="232" fill="${gaps.allGapsOk ? '#15803D' : '#92400E'}" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Omtrekkieren: ${gaps.allGapsOk ? 'In norm ✓' : 'Bijstellen'}</text>` +
      `<text x="880" y="232" text-anchor="end" fill="${gaps.compressionOk ? '#15803D' : '#92400E'}" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Aandruk: ${fmtNl(gaps.aandruk)} mm</text>` +
      `<text x="711" y="258" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Stel alle 3 assen af op 2,5–3,0 mm (groen)</text>`
    );
  }

  // Phase 3: Handle orientation & 3-point lock status schematic
  const handleRot =
    state.handleMode === 'draai'
      ? -90
      : state.handleMode === 'kiep'
        ? 180
        : 0;
  const modeLabel =
    state.handleMode === 'draai'
      ? 'Draai (90°)'
      : state.handleMode === 'kiep'
        ? 'Kiep (180°)'
        : state.locked
          ? 'Vergrendeld ✓'
          : 'Gesloten';

  return (
    panelFrame +
    `<text x="542" y="74" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">FUNCTIETEST · KRUK</text>` +
    `<text x="880" y="74" text-anchor="end" fill="${state.locked ? '#86EFAC' : '#FDE68A'}" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">${escapeSvgText(modeLabel)}</text>` +
    // Handle plate & rotating lever
    `<rect x="606" y="132" width="44" height="84" rx="10" fill="url(#wp-w7-chrome)" stroke="#334155" stroke-width="1.4"/>` +
    `<g transform="rotate(${handleRot} 628 164)">` +
    `<circle cx="628" cy="164" r="10" fill="#1B1918"/>` +
    `<rect x="623" y="164" width="10" height="44" rx="4" fill="#1B1918"/>` +
    `</g>` +
    // 3 Hook bolt indicators
    `<rect x="742" y="130" width="96" height="22" rx="6" fill="${state.locked ? '#DCFCE7' : '#F1F5F9'}" stroke="${state.locked ? '#15803D' : '#CBD2DC'}" stroke-width="1.3"/>` +
    `<rect x="742" y="162" width="96" height="22" rx="6" fill="${state.locked ? '#DCFCE7' : '#F1F5F9'}" stroke="${state.locked ? '#15803D' : '#CBD2DC'}" stroke-width="1.3"/>` +
    `<rect x="742" y="194" width="96" height="22" rx="6" fill="${state.locked ? '#DCFCE7' : '#F1F5F9'}" stroke="${state.locked ? '#15803D' : '#CBD2DC'}" stroke-width="1.3"/>` +
    `<circle cx="758" cy="141" r="5" fill="${state.locked ? '#15803D' : '#94A3B8'}"/>` +
    `<circle cx="758" cy="173" r="5" fill="${state.locked ? '#15803D' : '#94A3B8'}"/>` +
    `<circle cx="758" cy="205" r="5" fill="${state.locked ? '#15803D' : '#94A3B8'}"/>` +
    `<text x="542" y="114" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Draai-kiep krukstand</text>` +
    `<text x="880" y="114" text-anchor="end" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">3 haakschoten</text>` +
    `<text x="542" y="232" fill="${state.testedDraai ? '#15803D' : '#57534E'}" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Draai 90°: ${state.testedDraai ? 'OK ✓' : 'Nog testen'}</text>` +
    `<text x="880" y="232" text-anchor="end" fill="${state.testedKiep ? '#15803D' : '#57534E'}" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Kiep 180°: ${state.testedKiep ? 'OK ✓' : 'Nog testen'}</text>` +
    `<text x="711" y="258" text-anchor="middle" fill="${state.locked ? '#15803D' : '#1B1918'}" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">${state.locked ? 'PKVW goedgekeurd · Deur inbraakproof ✓' : 'Test draai (90°) &amp; kiep (180°), vergrendel daarna'}</text>`
  );
}

function renderStageSvg(engine, state) {
  const phase = getCurrentPhase(engine);
  const doneCount = engine.getProgress().done;
  const gaps = computeDoorGaps({
    heightMm: state.heightMm,
    lateralMm: state.lateralMm,
    compressionMm: state.compressionMm,
  });

  const phaseLabels = {
    1: 'Fase 1/3 · PKVW Beslag monteren',
    2: 'Fase 2/3 · 3D-Scharnieren afstellen',
    3: 'Fase 3/3 · Draai-Kiep & Vergrendeling',
  };

  // Mounted states
  const hasHinges = engine.isStepDone('scharnieren');
  const has3Pt = engine.isStepDone('driepunt');
  const hasEscutcheon = engine.isStepDone('skg_beslag');
  const hasSeal = engine.isStepDone('tochtstrip');

  // Door leaf visual transforms (Phase 2 live calibration + Phase 3 animated open/tilt)
  const leafShiftX = phase >= 2 ? gaps.sashShiftX : 0;
  const leafShiftY = phase >= 2 ? gaps.sashShiftY : 0;
  const leafTilt = phase === 2 ? gaps.sashTiltDeg : 0;

  // Phase 3 animated swing/tilt overlays
  let functionOverlay = '';
  if (phase === 3 && state.handleMode === 'draai') {
    functionOverlay =
      `<path d="M382 464 A220 68 0 0 1 150 412" fill="none" stroke="#0284C7" stroke-width="2.4" stroke-dasharray="6 4"/>` +
      `<polygon points="156,120 330,136 330,450 156,464" fill="url(#wp-wood-meranti)" fill-opacity="0.35" stroke="#0284C7" stroke-width="2"/>`;
  } else if (phase === 3 && state.handleMode === 'kiep') {
    functionOverlay =
      `<polygon points="150,120 382,120 368,144 164,144" fill="#BAE6FD" fill-opacity="0.65" stroke="#0284C7" stroke-width="1.8"/>` +
      `<line x1="168" y1="120" x2="210" y2="144" stroke="#334155" stroke-width="3"/>` +
      `<line x1="364" y1="120" x2="322" y2="144" stroke="#334155" stroke-width="3"/>` +
      `<path class="w7-airflow" d="M240 132 L256 112 M276 132 L292 112" stroke="#0284C7" stroke-width="2.4" stroke-linecap="round"/>`;
  }

  // Left Interior Elevation Backdrop + Meranti Frame & Sash (x: 24..508, y: 54..520)
  const doorElevation =
    `<rect x="24" y="54" width="484" height="466" rx="14" fill="url(#wp-w7-wall)" stroke="#CBD2DC" stroke-width="1.4" filter="url(#wp-shadow-sm)"/>` +
    // Oak floor & skirting board (plint)
    `<rect x="25" y="476" width="482" height="43" rx="0" fill="url(#wp-w7-oak)"/>` +
    `<rect x="25" y="458" width="93" height="18" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1"/>` +
    `<rect x="414" y="458" width="93" height="18" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1"/>` +
    // Outer Meranti Frame (kozijn) x: 118..414, y: 88..476
    `<rect x="118" y="88" width="296" height="388" rx="4" fill="url(#wp-wood-meranti)" stroke="#451A03" stroke-width="2" filter="url(#wp-shadow-md)"/>` +
    // Rebate recess (sponning)
    `<rect x="144" y="114" width="244" height="356" fill="#292524"/>` +
    // Continuous EPDM draught seal (tochtstrip) when mounted
    (hasSeal
      ? `<rect x="146" y="116" width="240" height="352" fill="none" stroke="#15803D" stroke-width="4" stroke-dasharray="none"/>`
      : `<rect x="146" y="116" width="240" height="352" fill="none" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="5 4"/>`) +
    // Stone/hardwood threshold (dorpel)
    `<rect x="114" y="470" width="304" height="12" rx="2" fill="#334155" stroke="#1E293B" stroke-width="1.2"/>` +
    // Movable Meranti Door Leaf (deurblad)
    `<g transform="translate(${leafShiftX}, ${leafShiftY}) rotate(${leafTilt} 150 292)">` +
    `<rect x="150" y="120" width="232" height="344" rx="2" fill="url(#wp-wood-meranti)" stroke="#451A03" stroke-width="1.8"/>` +
    // Upper HR++ insulated glass pane with diagonal reflection
    `<rect x="178" y="146" width="176" height="148" rx="3" fill="url(#wp-w7-glass)" stroke="#451A03" stroke-width="2.2"/>` +
    `<polygon points="186,154 226,154 186,214" fill="#FFFFFF" opacity="0.45"/>` +
    `<polygon points="244,154 266,154 186,268 186,246" fill="#FFFFFF" opacity="0.28"/>` +
    // Lower raised carpentry panel (borstwering)
    `<rect x="178" y="314" width="176" height="124" rx="3" fill="#7C2D12" fill-opacity="0.28" stroke="#451A03" stroke-width="1.6"/>` +
    `<rect x="188" y="324" width="156" height="104" rx="2" fill="url(#wp-wood-meranti)" stroke="#451A03" stroke-width="1.2"/>` +
    // 3 Ball-bearing hinges + security pins (left jamb x=144..156)
    [152, 286, 420]
      .map(
        (hy) =>
          `<rect x="142" y="${hy}" width="16" height="28" rx="3" fill="${hasHinges ? 'url(#wp-w7-chrome)' : '#94A3B8'}" stroke="${hasHinges ? '#15803D' : '#475569'}" stroke-width="1.4"/>` +
          (hasHinges ? `<circle cx="150" cy="${hy + 14}" r="3.2" fill="#15803D"/>` : '')
      )
      .join('') +
    // 3-Point lock hook bolts (right stile x=376..390)
    [158, 294, 422]
      .map(
        (ly) =>
          `<rect x="376" y="${ly}" width="${state.locked ? 16 : 8}" height="16" rx="2" fill="${has3Pt ? (state.locked ? '#15803D' : '#1B1918') : '#94A3B8'}" stroke="#334155" stroke-width="1.2"/>`
      )
      .join('') +
    // SKG*** anti-snap escutcheon & door handle (right side x=348..372, y=282..354)
    `<rect x="352" y="282" width="22" height="68" rx="6" fill="${hasEscutcheon ? 'url(#wp-w7-chrome)' : '#94A3B8'}" stroke="${hasEscutcheon ? '#15803D' : '#475569'}" stroke-width="1.5"/>` +
    `<circle cx="363" cy="302" r="5" fill="#1B1918"/>` +
    `<rect x="328" y="299" width="38" height="7" rx="3.5" fill="#1B1918"/>` +
    `<circle cx="363" cy="332" r="5.5" fill="${hasEscutcheon ? 'url(#wp-grad-brass)' : '#CBD5E1'}" stroke="#475569" stroke-width="1"/>` +
    `</g>` +
    functionOverlay;

  // 4 Live Edge Callouts strictly outside frame (zero overlaps!)
  const edgeCallouts =
    renderPillLabel({
      x: 266,
      y: 68,
      text: `Boven: ${fmtNl(gaps.boven)} mm`,
      tone: gaps.bovenOk ? 'ok' : phase === 1 ? 'light' : 'warn',
      fontSize: 11,
      maxWidth: 136,
    }) +
    renderPillLabel({
      x: 266,
      y: 502,
      text: `Onder: ${fmtNl(gaps.onder)} mm`,
      tone: gaps.onderOk ? 'ok' : phase === 1 ? 'light' : 'warn',
      fontSize: 11,
      maxWidth: 136,
    }) +
    renderPillLabel({
      x: 70,
      y: 294,
      text: `S: ${fmtNl(gaps.scharnierzijde)}`,
      tone: gaps.scharnierzijdeOk ? 'ok' : phase === 1 ? 'light' : 'warn',
      fontSize: 10.5,
      maxWidth: 84,
    }) +
    renderPillLabel({
      x: 462,
      y: 294,
      text: `L: ${fmtNl(gaps.slotzijde)}`,
      tone: gaps.slotzijdeOk ? 'ok' : phase === 1 ? 'light' : 'warn',
      fontSize: 10.5,
      maxWidth: 84,
    });

  // Phase 1 interactive SVG hotspots (all >= 84×84 SVG units, zero text inside)
  const phase1Hotspots =
    phase === 1
      ? HARDWARE_ZONES.map((z) => {
          const isDone = engine.isStepDone(z.stepId);
          const isActive = state.selectedZone === z.id && !isDone;
          const badgeFill = isDone ? '#15803D' : isActive ? '#ED1A3B' : '#1B1918';
          const cx = z.hotspot.x + z.hotspot.width / 2;
          const cy = z.hotspot.y + z.hotspot.height / 2;
          const marker =
            `<circle cx="${cx}" cy="${cy}" r="16" fill="${badgeFill}" stroke="#FFFFFF" stroke-width="2.4" filter="url(#wp-shadow-sm)"/>` +
            (isDone
              ? `<path d="M${cx - 6} ${cy} L${cx - 2} ${cy + 5} L${cx + 7} ${cy - 5}" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`
              : `<circle cx="${cx}" cy="${cy}" r="5" fill="#FFFFFF"/>`);

          return renderHitTarget({
            x: z.hotspot.x,
            y: z.hotspot.y,
            width: z.hotspot.width,
            height: z.hotspot.height,
            minHit: 84,
            label: `${z.title}${isDone ? ' (gemonteerd)' : ''}`,
            active: isActive,
            done: isDone,
            disabled: isDone,
            content: marker,
            dataAttrs: {
              testid: `w7-svg-zone-${z.id}`,
              'wp-zone': z.id,
            },
          });
        }).join('')
      : '';

  // Right Lower Norm Panel (x: 526..896, y: 286..520) — 4 gap gauges + Aandrukrol bar
  const aandrukExact = Math.abs(state.compressionMm - CALIBRATION_CONFIG.compression.target) < 0.05;
  const heightExact = Math.abs(state.heightMm - CALIBRATION_CONFIG.height.target) < 0.05;
  const lateralExact = Math.abs(state.lateralMm - CALIBRATION_CONFIG.lateral.target) < 0.05;
  const aandrukRatio = Math.max(0, Math.min(1, gaps.aandruk / 6.0));
  const aandrukBarW = Math.round(322 * aandrukRatio);
  const aandrukNormL = 12 + Math.round((2.5 / 6.0) * 322);
  const aandrukNormW = Math.round((0.5 / 6.0) * 322);

  const normPanel =
    `<rect x="526" y="286" width="370" height="234" rx="14" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.4" filter="url(#wp-shadow-sm)"/>` +
    `<text x="540" y="305" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">LIVE KIERMETING (4 ZIJDEN)</text>` +
    `<text x="882" y="305" text-anchor="end" fill="#15803D" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700">Norm: 2,5–3,0 mm</text>` +
    renderMiniGapGauge({
      x: 538,
      y: 322,
      width: 168,
      label: 'Boven',
      valueMm: gaps.boven,
      ok: gaps.bovenOk,
      exact: heightExact,
    }) +
    renderMiniGapGauge({
      x: 716,
      y: 322,
      width: 168,
      label: 'Onder',
      valueMm: gaps.onder,
      ok: gaps.onderOk,
      exact: heightExact,
    }) +
    renderMiniGapGauge({
      x: 538,
      y: 386,
      width: 168,
      label: 'Slotzijde',
      valueMm: gaps.slotzijde,
      ok: gaps.slotzijdeOk,
      exact: lateralExact,
    }) +
    renderMiniGapGauge({
      x: 716,
      y: 386,
      width: 168,
      label: 'Scharnier',
      valueMm: gaps.scharnierzijde,
      ok: gaps.scharnierzijdeOk,
      exact: lateralExact,
    }) +
    // Aandrukrol full-width bar (y: 450..506)
    `<g class="w7-gap-gauge ${gaps.compressionOk ? (aandrukExact ? 'is-ok is-aligned' : 'is-ok') : 'is-warn'}" data-status="${gaps.compressionOk ? 'ok' : 'warn'}" transform="translate(538, 450)">` +
    `<rect x="0" y="0" width="346" height="56" rx="9" fill="#FFFFFF" stroke="${gaps.compressionOk ? '#86EFAC' : '#CBD2DC'}" stroke-width="1.3"/>` +
    `<text x="12" y="20" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700">Aandrukrol (EPDM dichting)</text>` +
    `<text x="334" y="20" text-anchor="end" fill="${gaps.compressionOk ? '#15803D' : '#92400E'}" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800" style="font-variant-numeric: tabular-nums">${fmtNl(gaps.aandruk)} mm · ${gaps.compressionOk ? 'In norm' : 'Bijstellen'}</text>` +
    `<rect x="12" y="34" width="322" height="10" rx="5" fill="#E2E5EA"/>` +
    `<rect x="${aandrukNormL}" y="32" width="${aandrukNormW}" height="14" rx="3" fill="#DCFCE7" stroke="#15803D" stroke-width="1"/>` +
    `<rect x="12" y="34" width="${aandrukBarW}" height="10" rx="5" fill="${gaps.compressionOk ? '#15803D' : '#D97706'}"/>` +
    `</g>`;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 540" data-testid="game-svg" role="img" aria-label="Afbouw-afstelbank met draai-kiepdeur, driepuntssluiting en PKVW-beslag voor B1-K1-W7">` +
    `${engine.svgDefs}` +
    `${renderLocalDefs()}` +
    `<rect x="0" y="0" width="920" height="540" fill="#F4F5F7"/>` +
    `<rect x="0" y="0" width="920" height="540" fill="url(#wp-grid-blueprint)" opacity="0.45"/>` +
    // Top 3 non-overlapping header pills
    renderPillLabel({
      x: 142,
      y: 28,
      text: 'B1-K1-W7 · Afbouw-Afstelbank',
      tone: 'dark',
      fontSize: 12,
      maxWidth: 246,
    }) +
    renderPillLabel({
      x: 476,
      y: 28,
      text: phaseLabels[phase],
      tone: 'info',
      fontSize: 11.5,
      maxWidth: 315,
    }) +
    renderPillLabel({
      x: 800,
      y: 28,
      text: `PKVW · ${doneCount}/${STEPS.length} stappen`,
      tone: doneCount === STEPS.length ? 'ok' : 'red',
      fontSize: 11.5,
      maxWidth: 192,
    }) +
    doorElevation +
    edgeCallouts +
    phase1Hotspots +
    renderZoomPanel(engine, state, phase, gaps) +
    normPanel +
    `</svg>`
  );
}

/* ==========================================================================
 * Game Factory (Shell Contract)
 * ========================================================================== */

function createInitialState() {
  return {
    selectedZone: HARDWARE_ZONES[0].id,
    heightMm: CALIBRATION_CONFIG.height.initial,
    lateralMm: CALIBRATION_CONFIG.lateral.initial,
    compressionMm: CALIBRATION_CONFIG.compression.initial,
    testedDraai: false,
    testedKiep: false,
    locked: false,
    handleMode: 'closed',
  };
}

export function createGame(engine) {
  let state = createInitialState();
  let stageEl = null;
  let controlsEl = null;
  let lastRenderKey = '';

  function updateStageOnly() {
    if (!stageEl) return;
    stageEl.innerHTML = renderStageSvg(engine, state);
    const phase = getCurrentPhase(engine);
    const labels = {
      1: 'Fase 1: PKVW Hang- & Sluitwerk',
      2: 'Fase 2: 3D-Scharnieren (2,5–3,0 mm)',
      3: 'Fase 3: Draai-Kiep & Vergrendeling',
    };
    engine.setSubStatus(engine.isCompleted() ? 'PKVW goedgekeurd ✓' : labels[phase]);
  }

  function syncCalibrationReadoutsInPlace() {
    if (!controlsEl) return;
    const gaps = computeDoorGaps({
      heightMm: state.heightMm,
      lateralMm: state.lateralMm,
      compressionMm: state.compressionMm,
    });

    const items = [
      {
        key: 'height',
        ok: gaps.heightOk,
        exact: Math.abs(state.heightMm - CALIBRATION_CONFIG.height.target) < 0.05,
        text: gaps.heightOk
          ? `In norm · ${fmtNl(gaps.boven)} / ${fmtNl(gaps.onder)} mm`
          : `Buiten norm · ${fmtNl(gaps.boven)} / ${fmtNl(gaps.onder)} mm`,
      },
      {
        key: 'lateral',
        ok: gaps.lateralOk,
        exact: Math.abs(state.lateralMm - CALIBRATION_CONFIG.lateral.target) < 0.05,
        text: gaps.lateralOk
          ? `In norm · ${fmtNl(gaps.slotzijde)} / ${fmtNl(gaps.scharnierzijde)} mm`
          : `Buiten norm · ${fmtNl(gaps.slotzijde)} / ${fmtNl(gaps.scharnierzijde)} mm`,
      },
      {
        key: 'compression',
        ok: gaps.compressionOk,
        exact: Math.abs(state.compressionMm - CALIBRATION_CONFIG.compression.target) < 0.05,
        text: gaps.compressionOk
          ? `In norm · ${fmtNl(gaps.aandruk)} mm`
          : `Buiten norm · ${fmtNl(gaps.aandruk)} mm`,
      },
    ];

    for (const item of items) {
      const span = controlsEl.querySelector(`[data-w7-readout="${item.key}"]`);
      if (span) {
        span.textContent = item.text;
        span.className = `wp-norm-tag ${item.ok ? (item.exact ? 'is-ok is-aligned' : 'is-ok') : ''}`;
        span.setAttribute('data-status', item.ok ? 'ok' : 'err');
        span.style.color = item.ok ? '#15803D' : '#991B1B';
      }
    }
  }

  function buildRenderKey() {
    const phase = getCurrentPhase(engine);
    return `${phase}|${state.selectedZone}|${engine.getProgress().done}|${state.testedDraai}|${state.testedKiep}|${state.locked}`;
  }

  function renderControls() {
    if (!controlsEl) return;
    lastRenderKey = buildRenderKey();
    const phase = getCurrentPhase(engine);

    if (engine.isCompleted()) {
      controlsEl.innerHTML =
        `<div style="padding:10px 12px;border-radius:10px;background:#DCFCE7;border:1.5px solid #86EFAC;color:#166534;font-size:13px;font-weight:700;">` +
        `Alle 7 stappen van B1-K1-W7 (PKVW, 3D-afstelling en draai-kiep) zijn voltooid — bekijk je resultaat hieronder.` +
        `</div>`;
      return;
    }

    if (phase === 1) {
      const zone = HARDWARE_ZONES.find((z) => z.id === state.selectedZone) || HARDWARE_ZONES[0];
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;">` +
        `<p style="margin:0;font-size:13px;font-weight:700;color:#1B1918;">Fase 1 — ${escapeSvgText(zone.title)} (${escapeSvgText(zone.norm)}):</p>` +
        `<div class="wp-tool-grid">` +
        zone.options
          .map(
            (opt) =>
              `<button type="button" class="wp-tool-btn" data-testid="w7-opt-${opt.id}" data-wp-action="mount-${zone.id}:${opt.id}">` +
              `<span>${escapeSvgText(opt.label)}</span>` +
              `</button>`
          )
          .join('') +
        `</div></div>`;
      return;
    }

    if (phase === 2) {
      const sliders = [
        { cfg: CALIBRATION_CONFIG.height, val: state.heightMm, testid: 'w7-slider-height' },
        { cfg: CALIBRATION_CONFIG.lateral, val: state.lateralMm, testid: 'w7-slider-lateral' },
        { cfg: CALIBRATION_CONFIG.compression, val: state.compressionMm, testid: 'w7-slider-compression' },
      ];
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;">` +
        `<p style="margin:0;font-size:13px;font-weight:700;color:#1B1918;">Fase 2 — Stel de 3D-scharnieren en aandrukrol met de inbussleutel af op 2,5–3,0 mm:</p>` +
        `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:8px;">` +
        sliders
          .map(
            ({ cfg, val, testid }) =>
              `<label style="display:flex;flex-direction:column;gap:6px;min-height:48px;padding:10px 12px;border:1.5px solid #CBD2DC;border-radius:10px;background:#FFFFFF;">` +
              `<span style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">` +
              `<strong class="wp-label">${escapeSvgText(cfg.label)}</strong>` +
              `<span class="wp-norm-tag" data-w7-readout="${cfg.id}" data-status="err">Buiten norm</span>` +
              `</span>` +
              `<input type="range" class="wp-range" data-testid="${testid}" data-w7-axis="${cfg.id}" min="${cfg.min}" max="${cfg.max}" step="${cfg.step}" value="${val}" aria-label="${escapeSvgText(cfg.label)}"/>` +
              `</label>`
          )
          .join('') +
        `</div>` +
        `<button type="button" class="wp-btn wp-btn-primary" data-testid="w7-btn-check-alignment" data-wp-action="w7-check-alignment">Afstelling controleren (2,5–3,0 mm)</button>` +
        `</div>`;
      syncCalibrationReadoutsInPlace();
      return;
    }

    // Phase 3: Function test & 3-point lock
    controlsEl.innerHTML =
      `<div style="display:flex;flex-direction:column;gap:10px;">` +
      `<p style="margin:0;font-size:13px;font-weight:700;color:#1B1918;">Fase 3 — Voer de draai- en kiepfunctietest uit en vergrendel daarna de driepuntssluiting:</p>` +
      `<div class="wp-tool-grid">` +
      `<button type="button" class="wp-tool-btn${state.testedDraai ? ' is-done' : ''}" data-testid="w7-btn-draai" data-wp-action="w7-handle-draai" ${state.testedDraai ? 'disabled' : ''}>Draaistand testen (90°)${state.testedDraai ? ' ✓' : ''}</button>` +
      `<button type="button" class="wp-tool-btn${state.testedKiep ? ' is-done' : ''}" data-testid="w7-btn-kiep" data-wp-action="w7-handle-kiep" ${state.testedKiep ? 'disabled' : ''}>Kiepstand testen (180°)${state.testedKiep ? ' ✓' : ''}</button>` +
      `<button type="button" class="wp-btn wp-btn-primary" data-testid="w7-btn-vergrendel" data-wp-action="w7-handle-vergrendel" ${state.locked ? 'disabled' : ''}>Driepuntssluiting vergrendelen &amp; PKVW goedkeuren</button>` +
      `</div></div>`;
  }

  function renderAll() {
    updateStageOnly();
    const key = buildRenderKey();
    if (key !== lastRenderKey) {
      renderControls();
    }
  }

  function handleZoneSelect(zoneId) {
    if (getCurrentPhase(engine) !== 1 || engine.isCompleted()) return;
    const zone = HARDWARE_ZONES.find((z) => z.id === zoneId);
    if (!zone || engine.isStepDone(zone.stepId)) return;
    // Idempotent: clicking an already-selected hotspot keeps it selected
    if (state.selectedZone !== zoneId) {
      state.selectedZone = zoneId;
      engine.audio.playStep();
      engine.setInfo(zone.title, `Kies het juiste PKVW/SKG*** onderdeel voor: ${zone.title}.`, zone.norm);
      renderAll();
    } else {
      engine.setInfo(zone.title, `Zone geselecteerd: kies hieronder het juiste PKVW-onderdeel.`, zone.norm);
    }
  }

  function handleAction(action) {
    if (!action || engine.isCompleted()) return;

    if (action.startsWith('mount-')) {
      const rest = action.slice('mount-'.length);
      const [zoneId, optionId] = rest.split(':');
      const res = evaluateHardwareSelection(zoneId, optionId);
      if (res.valid) {
        engine.audio.playWood();
        engine.completeStep(res.stepId, res.title, res.feedback, res.norm);
        if (getCurrentPhase(engine) === 1) {
          state.selectedZone = getNextUnsolvedZoneId(engine);
        }
      } else {
        engine.recordMistake(res.title, res.feedback, res.norm);
      }
      renderAll();
      return;
    }

    if (action === 'w7-check-alignment') {
      const res = evaluateCalibration({
        heightMm: state.heightMm,
        lateralMm: state.lateralMm,
        compressionMm: state.compressionMm,
      });
      if (res.valid) {
        engine.audio.playLevel();
        engine.completeStep('afstellen_3d', res.title, res.feedback, res.norm);
      } else {
        engine.recordMistake(res.title, res.feedback, res.norm);
      }
      renderAll();
      return;
    }

    if (action.startsWith('w7-handle-')) {
      const fnAction = action.slice('w7-handle-'.length);
      const res = evaluateFunctionTestAction(state, fnAction);
      if (res.valid) {
        state.testedDraai = res.nextState.testedDraai;
        state.testedKiep = res.nextState.testedKiep;
        state.locked = res.nextState.locked;
        state.handleMode = res.nextState.handleMode;
        if (res.completedStepId) {
          engine.audio.playOk();
          engine.completeStep(res.completedStepId, res.title, res.feedback, res.norm);
        } else {
          engine.audio.playStep();
          engine.setInfo(res.title, res.feedback, res.norm);
        }
      } else {
        engine.recordMistake(res.title, res.feedback, res.norm);
      }
      renderAll();
    }
  }

  function onStageClick(ev) {
    const zoneTarget = ev.target && ev.target.closest ? ev.target.closest('[data-wp-zone]') : null;
    if (!zoneTarget || zoneTarget.getAttribute('aria-disabled') === 'true') return;
    handleZoneSelect(zoneTarget.getAttribute('data-wp-zone'));
  }

  function onControlsClick(ev) {
    const btn = ev.target && ev.target.closest ? ev.target.closest('[data-wp-action]') : null;
    if (!btn || btn.disabled) return;
    handleAction(btn.getAttribute('data-wp-action'));
  }

  function onControlsInput(ev) {
    const el = ev.target;
    if (!el || !el.getAttribute) return;
    const axis = el.getAttribute('data-w7-axis');
    if (axis === 'height') {
      state.heightMm = Number(el.value);
    } else if (axis === 'lateral') {
      state.lateralMm = Number(el.value);
    } else if (axis === 'compression') {
      state.compressionMm = Number(el.value);
    } else {
      return;
    }
    syncCalibrationReadoutsInPlace();
    updateStageOnly();
  }

  return {
    mount(stageContainer, controlsContainer) {
      stageEl = stageContainer;
      controlsEl = controlsContainer;
      lastRenderKey = '';
      if (stageEl && typeof stageEl.addEventListener === 'function') {
        stageEl.addEventListener('click', onStageClick);
      }
      if (controlsEl && typeof controlsEl.addEventListener === 'function') {
        controlsEl.addEventListener('click', onControlsClick);
        controlsEl.addEventListener('input', onControlsInput);
      }
      renderAll();
    },

    reset() {
      state = createInitialState();
      lastRenderKey = '';
      renderAll();
    },

    getState() {
      return {
        ...state,
        phase: getCurrentPhase(engine),
      };
    },
  };
}
