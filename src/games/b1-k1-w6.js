/**
 * B1-K1-W6: Plaatst prefab elementen (ruwbouw)
 * Kraan-Hijsregie & Prefab HSB-Montage
 *
 * Pure domain rules exported for unit testing; interactive procedural SVG stage
 * mounted via the shared MBO College Westpoort game shell.
 */

import {
  escapeSvgText,
  renderGauge,
  renderHitTarget,
  renderPillLabel,
  renderRolmaat,
  renderWaterpas,
} from '../shared/svg-workshop.js';

export const GAME_ID = 'b1-k1-w6';

export const STEPS = Object.freeze([
  Object.freeze({
    id: 'verify-element',
    label: 'Controleer elementcode op prefab-bok tegen montageplan (HSB-W03)',
    level: 'Niv. 2',
    norm: 'BIM / Montageplan',
  }),
  Object.freeze({
    id: 'prep-opening',
    label: 'Meet vloeraansluiting (2804 mm) en breng compriband + stelblokjes aan',
    level: 'Niv. 2',
    norm: 'Passing · Compriband',
  }),
  Object.freeze({
    id: 'clear-danger-zone',
    label: 'Haal collega uit rode gevarenzone onder last en check windlimiet (4 Bft)',
    level: 'Niv. 2 & 3',
    norm: 'VCA Hijsen · Gevarenzone',
  }),
  Object.freeze({
    id: 'crane-hoist-slew',
    label: 'Geef genormeerde hijssignalen: Hijsen → Zwenken naar stramien A-1',
    level: 'Niv. 3',
    norm: 'Genormeerde Hijssignalen',
  }),
  Object.freeze({
    id: 'crane-lower-stop',
    label: 'Geef genormeerde hijssignalen: Zakken → Stop op stelblokjes',
    level: 'Niv. 3',
    norm: 'Genormeerde Hijssignalen',
  }),
  Object.freeze({
    id: 'plumb-and-prop',
    label: 'Stel HSB-W03 te lood (±0,5°) en monteer 2 schoorstempels + vloerankers',
    level: 'Niv. 2 & 3',
    norm: 'Lood · Schoren vóór loshaken',
  }),
  Object.freeze({
    id: 'safe-unhook',
    label: 'Haak hijskettingen pas veilig los na geborgde schoring',
    level: 'Niv. 2 & 3',
    norm: 'VCA Hijsen · Borging',
  }),
  Object.freeze({
    id: 'cure-and-unprop',
    label: 'Allround-check: verwijder tijdelijke schoren pas na betonverharding & koppeling',
    level: 'Niv. 3',
    norm: 'Allround · Ontschoren',
  }),
]);

export const W6_SPECS = Object.freeze({
  targetElementCode: 'HSB-W03',
  targetStramien: 'A-1',
  elementWidthMm: 2800,
  openingWidthMm: 2804,
  minClearanceMm: 2,
  maxClearanceMm: 10,
  maxWindBft: 6,
  currentWindBft: 4,
  plumbToleranceDeg: 0.5,
  requiredProps: 2,
});

export const PREFAB_ELEMENTS = Object.freeze([
  Object.freeze({
    code: 'HSB-W03',
    stramien: 'A-1',
    widthMm: 2800,
    heightMm: 2600,
    location: 'Voorgevel stramien A-1',
    feature: 'Raamsparing links',
    buttonLabel: 'Element HSB-W03 — Voorgevel stramien A-1 (2800 mm, raamsparing)',
    caption: '2800 mm · Str. A-1',
  }),
  Object.freeze({
    code: 'HSB-W04',
    stramien: 'B-2',
    widthMm: 2400,
    heightMm: 2600,
    location: 'Zijgevel (verkeerd stramien B-2)',
    feature: 'Gesloten gevelpaneel',
    buttonLabel: 'Element HSB-W04 — Zijgevel (verkeerd stramien B-2, 2400 mm)',
    caption: '2400 mm · Zijgevel',
  }),
  Object.freeze({
    code: 'HSB-W01',
    stramien: 'A-2',
    widthMm: 3100,
    heightMm: 2600,
    location: 'Verdiepingswand stramien A-2',
    feature: 'Te breed voor A-1',
    buttonLabel: 'Element HSB-W01 — Verdiepingswand (3100 mm, past niet op A-1)',
    caption: '3100 mm · Verdieping',
  }),
]);

export const CRANE_SIGNALS = Object.freeze([
  Object.freeze({ id: 'hijsen', label: 'Hijsen', gesture: 'Wijsvinger omhoog, cirkelbeweging' }),
  Object.freeze({ id: 'zwenken', label: 'Zwenken', gesture: 'Arm horizontaal in draairichting' }),
  Object.freeze({ id: 'zakken', label: 'Zakken', gesture: 'Wijsvinger omlaag, cirkelbeweging' }),
  Object.freeze({ id: 'stop', label: 'Stop', gesture: 'Arm horizontaal, handpalm open' }),
  Object.freeze({ id: 'noodstop', label: 'Noodstop', gesture: 'Beide armen hoog en gespreid' }),
]);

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

/* ==========================================================================
 * Pure Domain Validation Functions (Zero DOM dependency)
 * ========================================================================== */

export function evaluateElementSelection(elementCode) {
  const code = typeof elementCode === 'string' ? elementCode.trim().toUpperCase() : '';
  const element = PREFAB_ELEMENTS.find((item) => item.code === code) || null;
  if (!element) {
    return {
      ok: false,
      element: null,
      title: 'Onbekende elementcode',
      message: 'Controleer de sticker op de prefab-bok en vergelijk de code exact met stramien A-1 op het montageplan.',
      norm: 'BIM / Montageplan',
    };
  }
  if (element.code === W6_SPECS.targetElementCode) {
    return {
      ok: true,
      element,
      title: 'Element HSB-W03 geverifieerd op montageplan',
      message:
        'HSB-W03 klopt exact met stramien A-1 (2800 × 2600 mm, raamsparing links). Niv. 2 plaatst onder aanwijzing; Allround Niv. 3 regisseert zelfstandig het hijsen en schoren.',
      norm: 'BIM / Montageplan',
    };
  }
  if (element.code === 'HSB-W04') {
    return {
      ok: false,
      element,
      title: 'Verkeerd prefab element: HSB-W04 (zijgevel B-2)',
      message:
        'HSB-W04 hoort op stramien B-2 (2400 mm breed, zonder raamsparing) en past niet in de voorgevel op stramien A-1. Controleer altijd de elementcode vóór het aanpikken.',
      norm: 'BIM / Montageplan',
    };
  }
  return {
    ok: false,
    element,
    title: `Verkeerd element: ${element.code} (${element.widthMm} mm)`,
    message: `${element.code} is een verdiepingswand van ${element.widthMm} mm en is 300 mm te breed voor stramien A-1 (2804 mm). Kies HSB-W03 volgens het montageplan.`,
    norm: 'BIM / Montageplan',
  };
}

export function evaluateOpeningPrep(rawOptions) {
  const opts = rawOptions && typeof rawOptions === 'object' ? rawOptions : {};
  const opening = parseFiniteNumber(
    opts.measuredOpeningMm === undefined ? W6_SPECS.openingWidthMm : opts.measuredOpeningMm
  );
  const elWidth = parseFiniteNumber(
    opts.elementWidthMm === undefined ? W6_SPECS.elementWidthMm : opts.elementWidthMm
  );
  const compribandPlaced = Boolean(opts.compribandPlaced);
  const shimsPlaced = Boolean(opts.shimsPlaced);
  const validNums = Number.isFinite(opening) && Number.isFinite(elWidth) && opening > 0 && elWidth > 0;
  const rawClearance = validNums ? opening - elWidth : NaN;
  const clearanceMm = validNums ? Number(rawClearance.toFixed(1)) : NaN;
  const fitOk =
    validNums &&
    rawClearance >= W6_SPECS.minClearanceMm - FP_EPS &&
    rawClearance <= W6_SPECS.maxClearanceMm + FP_EPS;

  const missing = [];
  if (!fitOk) missing.push('openingFit');
  if (!compribandPlaced) missing.push('compriband');
  if (!shimsPlaced) missing.push('shims');

  if (missing.length === 0) {
    return {
      ok: true,
      clearanceMm,
      fitOk: true,
      missing,
      title: `Vloeraansluiting gereed (${clearanceMm} mm stelruimte)`,
      message: `Opening (${opening} mm) geeft ${clearanceMm} mm stelruimte voor HSB-W03 (${elWidth} mm). Compriband borgt luchtdichtheid (BBL) en stelblokjes zorgen voor een vlakke oplegging.`,
      norm: 'Passing · Compriband',
    };
  }

  const reasons = [];
  if (!fitOk) {
    if (!validNums) {
      reasons.push('vloeraansluiting is niet nagemeten met de rolmaat');
    } else if (rawClearance < W6_SPECS.minClearanceMm - FP_EPS) {
      reasons.push(`stelruimte (${clearanceMm} mm) is te krap — minimaal ${W6_SPECS.minClearanceMm} mm nodig om klemmen te voorkomen`);
    } else {
      reasons.push(`stelruimte (${clearanceMm} mm) is te ruim — maximaal ${W6_SPECS.maxClearanceMm} mm voor een luchtdichte aansluiting`);
    }
  }
  if (!compribandPlaced) {
    reasons.push('compriband ontbreekt (noodzakelijk voor wind- en luchtdichtheid onder het HSB-element)');
  }
  if (!shimsPlaced) {
    reasons.push('stelblokjes ontbreken (nodig om op juiste peilhoogte en drukvast op te leggen)');
  }

  return {
    ok: false,
    clearanceMm,
    fitOk,
    missing,
    title: 'Voorbereiding op stramien A-1 onvolledig',
    message: `Rond eerst alle voorbereidingen op de betonvloer af: ${reasons.join('; ')}.`,
    norm: 'Passing · Compriband',
  };
}

export function evaluateHoistReadiness(rawOptions) {
  const opts = rawOptions && typeof rawOptions === 'object' ? rawOptions : {};
  const wind = parseFiniteNumber(
    opts.windBft === undefined ? W6_SPECS.currentWindBft : opts.windBft
  );
  const limit = parseFiniteNumber(
    opts.maxWindBft === undefined ? W6_SPECS.maxWindBft : opts.maxWindBft
  );
  const windSafe =
    Number.isFinite(wind) &&
    Number.isFinite(limit) &&
    limit >= 0 &&
    wind >= 0 &&
    wind <= limit + FP_EPS;
  const workerSafe = Boolean(opts.workerClear);

  if (workerSafe && windSafe) {
    return {
      ok: true,
      workerSafe: true,
      windSafe: true,
      title: 'Hijszone vrij en windlimiet akkoord',
      message: `De rode gevarenzone onder de last is volledig vrij en de windsnelheid (${wind} Bft ≤ ${limit} Bft) is veilig voor grote prefab HSB-wanden.`,
      norm: 'VCA Hijsen · Gevarenzone',
    };
  }

  if (!workerSafe) {
    return {
      ok: false,
      workerSafe: false,
      windSafe,
      title: 'STOP: Collega staat in de rode gevarenzone!',
      message:
        'Volgens VCA mag er NOOIT iemand onder een hangende last of binnen de valzone staan. Stuur eerst je collega achter de afzetting voordat je het hijssignaal geeft.',
      norm: 'VCA Hijsen · Hangende last',
    };
  }

  return {
    ok: false,
    workerSafe: true,
    windSafe: false,
    title: 'Hijsen verboden: windlimiet overschreden',
    message: `Bij windkracht boven ${Number.isFinite(limit) ? limit : W6_SPECS.maxWindBft} Bft vangt een groot prefab HSB-paneel te veel wind (zeileffect) en wordt de last onbeheersbaar. Staak hijswerkzaamheden.`,
    norm: 'VCA Hijsen · Windlimiet',
  };
}

export function evaluateCraneSignal(currentPhase, signalId, rawOptions) {
  const opts = rawOptions && typeof rawOptions === 'object' ? rawOptions : {};
  const workerClear = opts.workerClear === undefined ? true : opts.workerClear;
  const windBft = opts.windBft === undefined ? W6_SPECS.currentWindBft : opts.windBft;
  const ready = evaluateHoistReadiness({ workerClear, windBft });
  if (!ready.ok) {
    return {
      ok: false,
      nextPhase: currentPhase,
      completedStep: null,
      title: ready.title,
      message: ready.message,
      norm: ready.norm,
    };
  }

  if (signalId === 'noodstop') {
    return {
      ok: false,
      nextPhase: currentPhase,
      completedStep: null,
      title: 'Noodstop alleen bij acuut gevaar',
      message:
        'Het signaal Noodstop (beide armen hoog gespreid) gebruik je uitsluitend bij een acute noodsituatie. Gebruik voor reguliere hijsbewegingen Hijsen, Zwenken, Zakken en Stop.',
      norm: 'Genormeerde Hijssignalen',
    };
  }

  if (currentPhase === 'attached') {
    if (signalId === 'hijsen') {
      return {
        ok: true,
        nextPhase: 'lifted',
        completedStep: null,
        title: 'Signaal Hijsen gegeven — HSB-W03 vrij van bok',
        message:
          'Goed! HSB-W03 hangt verticaal vrij boven de prefab-bok. Geef nu het genormeerde signaal Zwenken richting stramien A-1.',
        norm: 'Genormeerde Hijssignalen',
      };
    }
    return {
      ok: false,
      nextPhase: currentPhase,
      completedStep: null,
      title: 'Verkeerde volgorde: eerst verticaal Hijsen',
      message:
        'Het element staat nog op de prefab-bok. Als je nu zwenkt of zakt sleep je de wand kapot of trek je schuin aan de kraan. Geef eerst het signaal Hijsen.',
      norm: 'Genormeerde Hijssignalen',
    };
  }

  if (currentPhase === 'lifted') {
    if (signalId === 'zwenken') {
      return {
        ok: true,
        nextPhase: 'positioned',
        completedStep: 'crane-hoist-slew',
        title: 'Hijsen → Zwenken uitgevoerd',
        message:
          'Kraanmachinist zwenkt HSB-W03 gecontroleerd boven stramien A-1. Nu kun je met de genormeerde signalen Zakken en Stop exact op de stelblokjes landen.',
        norm: 'Genormeerde Hijssignalen',
      };
    }
    return {
      ok: false,
      nextPhase: currentPhase,
      completedStep: null,
      title: 'Geef nu het signaal Zwenken',
      message:
        'HSB-W03 hangt al op veilige hoogte boven de bok. Begeleid de machinist nu met het signaal Zwenken (arm horizontaal in draairichting) naar stramien A-1.',
      norm: 'Genormeerde Hijssignalen',
    };
  }

  if (currentPhase === 'positioned') {
    if (signalId === 'zakken') {
      return {
        ok: true,
        nextPhase: 'landed',
        completedStep: null,
        title: 'Signaal Zakken gegeven — HSB-W03 op stelblokjes',
        message:
          'HSB-W03 rust netjes op het compriband en de stelblokjes op stramien A-1. Geef nu het genormeerde signaal Stop zodat de kraan stilhoudt.',
        norm: 'Genormeerde Hijssignalen',
      };
    }
    return {
      ok: false,
      nextPhase: currentPhase,
      completedStep: null,
      title: 'Geef eerst het signaal Zakken',
      message:
        'De wand hangt exact boven stramien A-1. Laat de kraanmachinist het element nu rustig laten zakken met het signaal Zakken (wijsvinger omlaag, cirkelbeweging).',
      norm: 'Genormeerde Hijssignalen',
    };
  }

  if (currentPhase === 'landed') {
    if (signalId === 'stop') {
      return {
        ok: true,
        nextPhase: 'stopped',
        completedStep: 'crane-lower-stop',
        title: 'Zakken → Stop voltooid (element op positie)',
        message:
          'De kraan staat stil met lichte spanning op de hijskettingen. Stel HSB-W03 nu te lood en monteer 2 schoorstempels + vloerankers vóórdat je loshaakt!',
        norm: 'Genormeerde Hijssignalen',
      };
    }
    return {
      ok: false,
      nextPhase: currentPhase,
      completedStep: null,
      title: 'Geef nu het reguliere signaal Stop',
      message:
        'HSB-W03 staat op de stelblokjes. Geef het reguliere signaal Stop (arm horizontaal, open handpalm) zodat de kraanbeweging veilig wordt gestopt.',
      norm: 'Genormeerde Hijssignalen',
    };
  }

  return {
    ok: false,
    nextPhase: currentPhase,
    completedStep: null,
    title: 'Hijssignaal nu niet van toepassing',
    message: 'De hijsbeweging is afgerond. Ga verder met het te lood stellen, schoren en veilig loshaken.',
    norm: 'Genormeerde Hijssignalen',
  };
}

export function evaluatePlumbAndProps(rawOptions) {
  const opts = rawOptions && typeof rawOptions === 'object' ? rawOptions : {};
  const tilt = parseFiniteNumber(opts.tiltDeg);
  const props = parseFiniteNumber(opts.propsCount === undefined ? 0 : opts.propsCount);
  const tol = parseFiniteNumber(
    opts.toleranceDeg === undefined ? W6_SPECS.plumbToleranceDeg : opts.toleranceDeg
  );

  const plumbOk =
    Number.isFinite(tilt) && Number.isFinite(tol) && tol >= 0 && Math.abs(tilt) <= tol + FP_EPS;
  const propsOk = Number.isFinite(props) && props >= W6_SPECS.requiredProps;
  const anchorsOk = Boolean(opts.anchorsSecured);

  if (plumbOk && propsOk && anchorsOk) {
    return {
      ok: true,
      plumbOk: true,
      propsOk: true,
      anchorsOk: true,
      title: 'HSB-W03 te lood gesteld en volledig geschoord',
      message: `Loodstand (${tilt.toFixed(1).replace('.', ',')}° binnen ±${tol.toFixed(1).replace('.', ',')}°), ${props} schoorstempels én vloerankers zijn geborgd. De kraan mag nu veilig worden losgehaakt.`,
      norm: 'Lood · Schoren vóór loshaken',
    };
  }

  const missing = [];
  if (!plumbOk) {
    const tolLabel = Number.isFinite(tol) ? tol.toFixed(1).replace('.', ',') : '0,5';
    missing.push(
      `loodstand staat nog scheef (${Number.isFinite(tilt) ? `${tilt.toFixed(1).replace('.', ',')}°` : 'onbekend'}, norm ±${tolLabel}°)`
    );
  }
  if (!propsOk) {
    missing.push(`er moeten minimaal ${W6_SPECS.requiredProps} diagonale schoorstempels vast staan`);
  }
  if (!anchorsOk) {
    missing.push('vloerankers / hoekankers onderaan het element zijn nog niet vastgezet');
  }

  return {
    ok: false,
    plumbOk,
    propsOk,
    anchorsOk,
    title: 'Stellen & borging nog niet compleet',
    message: `Rond eerst de stabiliteit af vóór loshaken: ${missing.join('; ')}.`,
    norm: 'Lood · Schoren vóór loshaken',
  };
}

export function evaluateUnhookSafety(rawOptions) {
  const opts = rawOptions && typeof rawOptions === 'object' ? rawOptions : {};
  const props = parseFiniteNumber(opts.propsCount === undefined ? 0 : opts.propsCount);
  const safe =
    Boolean(opts.plumbConfirmed) &&
    Number.isFinite(props) &&
    props >= W6_SPECS.requiredProps &&
    Boolean(opts.anchorsSecured);

  if (safe) {
    return {
      ok: true,
      tilts: false,
      title: 'Hijskettingen veilig losgehaakt',
      message:
        'Omdat HSB-W03 te lood staat en geborgd is met 2 schoorstempels en vloerankers, kan de kraan veilig worden losgehaakt zonder kantelgevaar.',
      norm: 'VCA Hijsen · Borging',
    };
  }

  return {
    ok: false,
    tilts: true,
    title: 'KANTELGEVAAR! Nooit loshaken vóór borging',
    message:
      'Levensgevaarlijke VCA-overtreding: een losstaand prefab HSB-element kantelt direct om als je de kraanketting loshaakt vóórdat loodstand, 2 schoorstempels én vloerankers zijn geborgd!',
    norm: 'VCA Hijsen · Kantelgevaar',
  };
}

export function evaluatePropRemovalRule(choiceId) {
  if (choiceId === 'after-curing-and-coupling') {
    return {
      ok: true,
      title: 'Allround-check geslaagd: veilig ontschoren',
      message:
        'Uitstekend (Allround Niv. 3)! Tijdelijke schoorstempels mogen pas worden verwijderd nadat de beton-/ankeraansluiting voldoende is verhard én de definitieve vloer- of dakkoppeling is aangebracht.',
      norm: 'Allround · Ontschoren',
    };
  }
  if (choiceId === 'after-2-hours') {
    return {
      ok: false,
      title: 'Te vroeg ontschoren: beton is nog niet verhard',
      message:
        'Na 2 uur heeft vers beton of krimparme mortel nog lang niet de vereiste druk- en hechtsterkte. Ontschoren veroorzaakt scheefstand of instortingsgevaar.',
      norm: 'Allround · Betonverharding',
    };
  }
  if (choiceId === 'before-coupling') {
    return {
      ok: false,
      title: 'Onveilig: definitieve constructieve koppeling ontbreekt',
      message:
        'Zonder definitieve vloer- of dakplaat-koppeling heeft een prefab wand onvoldoende horizontale windstabiliteit. Laat schoren altijd staan totdat de hoofddraagconstructie gekoppeld is.',
      norm: 'Allround · Stabiliteit',
    };
  }
  return {
    ok: false,
    title: 'Onbekende keuze voor ontschoren',
    message: 'Kies het juiste moment waarop een Allround timmerman (Niv. 3) de tijdelijke schoorstempels mag verwijderen.',
    norm: 'Allround · Ontschoren',
  };
}

/* ==========================================================================
 * Helpers & Procedural SVG Renderers
 * ========================================================================== */

function getActiveStepIndex(engine) {
  for (let i = 0; i < STEPS.length; i += 1) {
    if (!engine.isStepDone(STEPS[i].id)) return i;
  }
  return STEPS.length;
}

function getPhaseNumber(stepIdx) {
  if (stepIdx <= 1) return 1;
  if (stepIdx <= 4) return 2;
  return 3;
}

function renderLocalDefs() {
  return (
    `<defs id="wp-w6-defs">` +
    `<linearGradient id="wp-w6-crane-yellow" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#FDE047"/>` +
    `<stop offset="55%" stop-color="#EAB308"/>` +
    `<stop offset="100%" stop-color="#CA8A04"/>` +
    `</linearGradient>` +
    `<linearGradient id="wp-w6-ground" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#E7E5E4"/>` +
    `<stop offset="100%" stop-color="#D6D3D1"/>` +
    `</linearGradient>` +
    `<linearGradient id="wp-w6-membrane" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0%" stop-color="#38BDF8" stop-opacity="0.28"/>` +
    `<stop offset="100%" stop-color="#0284C7" stop-opacity="0.16"/>` +
    `</linearGradient>` +
    `<pattern id="wp-w6-danger-zone" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">` +
    `<rect width="20" height="20" fill="#FEE2E2" fill-opacity="0.55"/>` +
    `<rect width="8" height="20" fill="#DC2626" fill-opacity="0.28"/>` +
    `</pattern>` +
    `<style>` +
    `.w6-danger-pulse { animation: w6Danger 1.3s ease-in-out infinite; }` +
    `@keyframes w6Danger { 0%,100% { opacity: 0.72; } 50% { opacity: 1; } }` +
    `@media (prefers-reduced-motion: reduce) { .w6-danger-pulse { animation: none !important; } }` +
    `</style>` +
    `</defs>`
  );
}

/** Zero-text inline SVG Dutch hand-signal pictograms for HTML buttons. */
function renderSignalIconSvg(signalId) {
  const torso =
    `<circle cx="22" cy="12" r="4.2" fill="#1B1918"/>` +
    `<rect x="17" y="18" width="10" height="15" rx="4" fill="#1B1918"/>` +
    `<rect x="18" y="21" width="8" height="6" rx="1.5" fill="#F97316"/>`;

  let gesture = '';
  if (signalId === 'hijsen') {
    gesture =
      `<path d="M27 20 L33 13 L33 6" fill="none" stroke="#1B1918" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M17 20 L12 28" fill="none" stroke="#1B1918" stroke-width="2.8" stroke-linecap="round"/>` +
      `<path d="M29 6 A5 5 0 1 1 38 9" fill="none" stroke="#ED1A3B" stroke-width="2.2" stroke-linecap="round"/>` +
      `<polygon points="39,11 35,8 40,6" fill="#ED1A3B"/>`;
  } else if (signalId === 'zwenken') {
    gesture =
      `<path d="M27 20 L39 20" fill="none" stroke="#1B1918" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M17 20 L12 28" fill="none" stroke="#1B1918" stroke-width="2.8" stroke-linecap="round"/>` +
      `<path d="M28 13 L39 13" fill="none" stroke="#ED1A3B" stroke-width="2.2" stroke-linecap="round"/>` +
      `<polygon points="41,13 35,9.5 35,16.5" fill="#ED1A3B"/>`;
  } else if (signalId === 'zakken') {
    gesture =
      `<path d="M27 20 L34 26 L34 34" fill="none" stroke="#1B1918" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M17 20 L12 28" fill="none" stroke="#1B1918" stroke-width="2.8" stroke-linecap="round"/>` +
      `<path d="M29 34 A5 5 0 1 0 38 31" fill="none" stroke="#ED1A3B" stroke-width="2.2" stroke-linecap="round"/>` +
      `<polygon points="34,40 30.5,35 37.5,35" fill="#ED1A3B"/>`;
  } else if (signalId === 'stop') {
    gesture =
      `<path d="M27 20 L37 20" fill="none" stroke="#1B1918" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M17 20 L12 28" fill="none" stroke="#1B1918" stroke-width="2.8" stroke-linecap="round"/>` +
      `<line x1="39" y1="12" x2="39" y2="28" stroke="#ED1A3B" stroke-width="3.2" stroke-linecap="round"/>`;
  } else {
    gesture =
      `<path d="M17 20 L7 10 M27 20 L37 10" fill="none" stroke="#1B1918" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M5 17 L9 13 M39 17 L35 13 M16 5 L22 3 L28 5" fill="none" stroke="#ED1A3B" stroke-width="2.2" stroke-linecap="round"/>`;
  }

  return (
    `<svg viewBox="0 0 44 44" width="38" height="38" aria-hidden="true" style="flex-shrink:0;">` +
    `<rect x="1" y="1" width="42" height="42" rx="8" fill="#F8FAFC" stroke="#E2E5EA" stroke-width="1.2"/>` +
    torso +
    gesture +
    `</svg>`
  );
}

function renderCraneStructure(trolleyX, hookY, attached) {
  // Tower crane mast on left (x=66..106) + horizontal lattice jib (y=58..92, x=24..880)
  let mastTruss = '';
  for (let y = 110; y < 440; y += 34) {
    mastTruss += `<path d="M68 ${y} L104 ${y + 34} M104 ${y} L68 ${y + 34} M68 ${y} L104 ${y}" stroke="#854D0E" stroke-width="1.6"/>`;
  }
  let jibTruss = '';
  for (let x = 112; x < 840; x += 36) {
    jibTruss += `<path d="M${x} 66 L${x + 18} 90 L${x + 36} 66" fill="none" stroke="#854D0E" stroke-width="1.5"/>`;
  }

  const cableBottomY = hookY;
  const spreaderMarkup = attached
    ? `<rect x="${(trolleyX - 52).toFixed(1)}" y="${(cableBottomY + 14).toFixed(1)}" width="104" height="8" rx="3" fill="url(#wp-w6-crane-yellow)" stroke="#854D0E" stroke-width="1.1"/>` +
      `<line x1="${(trolleyX - 42).toFixed(1)}" y1="${(cableBottomY + 22).toFixed(1)}" x2="${(trolleyX - 54).toFixed(1)}" y2="${(cableBottomY + 46).toFixed(1)}" stroke="#1B1918" stroke-width="2.2"/>` +
      `<line x1="${(trolleyX + 42).toFixed(1)}" y1="${(cableBottomY + 22).toFixed(1)}" x2="${(trolleyX + 54).toFixed(1)}" y2="${(cableBottomY + 46).toFixed(1)}" stroke="#1B1918" stroke-width="2.2"/>`
    : '';

  return (
    `<g class="w6-crane">` +
    // Mast base ballast
    `<rect x="44" y="424" width="84" height="32" rx="4" fill="url(#wp-hatch-concrete)" stroke="#475569" stroke-width="1.4"/>` +
    // Mast vertical rails & diagonal bracing
    `<rect x="66" y="92" width="6" height="334" fill="url(#wp-w6-crane-yellow)" stroke="#854D0E" stroke-width="1"/>` +
    `<rect x="100" y="92" width="6" height="334" fill="url(#wp-w6-crane-yellow)" stroke="#854D0E" stroke-width="1"/>` +
    mastTruss +
    // Apex & stay cables
    `<polygon points="64,66 86,44 108,66" fill="url(#wp-w6-crane-yellow)" stroke="#854D0E" stroke-width="1.4"/>` +
    `<line x1="86" y1="45" x2="390" y2="66" stroke="#475569" stroke-width="1.4"/>` +
    `<line x1="86" y1="45" x2="720" y2="66" stroke="#475569" stroke-width="1.2"/>` +
    // Counterweight on left jib tail
    `<rect x="20" y="68" width="44" height="22" rx="3" fill="#475569" stroke="#1E293B" stroke-width="1.2"/>` +
    // Operator cab
    `<rect x="106" y="92" width="32" height="34" rx="4" fill="#1B1918" stroke="#475569" stroke-width="1.2"/>` +
    `<rect x="114" y="98" width="20" height="16" rx="2" fill="#BAE6FD"/>` +
    // Horizontal lattice jib
    `<rect x="64" y="64" width="800" height="5" fill="url(#wp-w6-crane-yellow)" stroke="#854D0E" stroke-width="1"/>` +
    `<rect x="64" y="88" width="800" height="5" fill="url(#wp-w6-crane-yellow)" stroke="#854D0E" stroke-width="1"/>` +
    jibTruss +
    // Rolling trolley (loopkat)
    `<rect x="${(trolleyX - 24).toFixed(1)}" y="86" width="48" height="14" rx="3" fill="#1B1918" stroke="#FACC15" stroke-width="1.2"/>` +
    `<circle cx="${(trolleyX - 14).toFixed(1)}" cy="90" r="3" fill="#FACC15"/>` +
    `<circle cx="${(trolleyX + 14).toFixed(1)}" cy="90" r="3" fill="#FACC15"/>` +
    // Twin hoist cables
    `<line x1="${(trolleyX - 5).toFixed(1)}" y1="100" x2="${(trolleyX - 5).toFixed(1)}" y2="${cableBottomY.toFixed(1)}" stroke="#334155" stroke-width="1.6"/>` +
    `<line x1="${(trolleyX + 5).toFixed(1)}" y1="100" x2="${(trolleyX + 5).toFixed(1)}" y2="${cableBottomY.toFixed(1)}" stroke="#334155" stroke-width="1.6"/>` +
    // Hook block & forged hook
    `<rect x="${(trolleyX - 10).toFixed(1)}" y="${(cableBottomY - 6).toFixed(1)}" width="20" height="14" rx="3" fill="url(#wp-w6-crane-yellow)" stroke="#1B1918" stroke-width="1.2"/>` +
    `<path d="M${trolleyX.toFixed(1)} ${(cableBottomY + 8).toFixed(1)} v6 a5 5 0 1 1 -5 5" fill="none" stroke="#1B1918" stroke-width="2.6" stroke-linecap="round"/>` +
    spreaderMarkup +
    `</g>`
  );
}

function renderHsbPanel(x, y, { code = 'HSB-W03', hasWindow = true, tiltDeg = 0, showCode = true } = {}) {
  const cx = x + 88;
  const cy = y + 144;
  return (
    `<g transform="rotate(${tiltDeg.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})">` +
    // Outer HSB frame
    `<rect x="${x}" y="${y}" width="176" height="144" rx="4" fill="url(#wp-wood-vuren)" stroke="#78350F" stroke-width="2" filter="url(#wp-shadow-md)"/>` +
    // Mineral wool insulation cavities
    `<rect x="${x + 12}" y="${y + 12}" width="36" height="120" fill="url(#wp-hatch-insulation)" stroke="#B45309" stroke-width="1"/>` +
    `<rect x="${x + 128}" y="${y + 12}" width="36" height="120" fill="url(#wp-hatch-insulation)" stroke="#B45309" stroke-width="1"/>` +
    // Middle cavity / window opening
    (hasWindow
      ? `<rect x="${x + 56}" y="${y + 42}" width="64" height="58" rx="2" fill="url(#wp-grad-sky)" stroke="#78350F" stroke-width="2.4"/>` +
        `<line x1="${x + 88}" y1="${y + 42}" x2="${x + 88}" y2="${y + 100}" stroke="#78350F" stroke-width="1.8"/>` +
        `<rect x="${x + 56}" y="${y + 100}" width="64" height="32" fill="url(#wp-hatch-insulation)" stroke="#B45309" stroke-width="1"/>`
      : `<rect x="${x + 56}" y="${y + 12}" width="64" height="120" fill="url(#wp-hatch-insulation)" stroke="#B45309" stroke-width="1"/>`) +
    // Translucent breather membrane sheen
    `<rect x="${x + 4}" y="${y + 4}" width="168" height="136" rx="2" fill="url(#wp-w6-membrane)"/>` +
    // Forged steel lifting eyes on top plate
    `<circle cx="${x + 34}" cy="${y - 4}" r="5" fill="none" stroke="#1B1918" stroke-width="2.4"/>` +
    `<circle cx="${x + 142}" cy="${y - 4}" r="5" fill="none" stroke="#1B1918" stroke-width="2.4"/>` +
    (showCode
      ? renderPillLabel({
          x: x + 88,
          y: y + 24,
          text: code,
          tone: 'dark',
          fontSize: 11.5,
          maxWidth: 110,
        })
      : '') +
    `</g>`
  );
}

function renderWorkerFigure(x, y, safe) {
  return (
    `<g class="w6-worker" transform="translate(${x}, ${y})">` +
    // Boots & legs
    `<rect x="-9" y="34" width="7" height="22" rx="3" fill="#1E293B"/>` +
    `<rect x="2" y="34" width="7" height="22" rx="3" fill="#1E293B"/>` +
    // Hi-vis orange vest torso
    `<rect x="-12" y="10" width="24" height="26" rx="5" fill="#F97316" stroke="#C2410C" stroke-width="1.2"/>` +
    `<rect x="-12" y="18" width="24" height="4" fill="#FDE047"/>` +
    `<rect x="-12" y="26" width="24" height="4" fill="#FDE047"/>` +
    // Head & yellow safety helmet
    `<circle cx="0" cy="0" r="8" fill="#FDE68A" stroke="#92400E" stroke-width="1"/>` +
    `<path d="M-10 -1 A10 9 0 0 1 10 -1 Z" fill="#FACC15" stroke="#854D0E" stroke-width="1.2"/>` +
    `<rect x="-12" y="-2" width="24" height="3" rx="1.5" fill="#EAB308"/>` +
    (safe
      ? `<circle cx="14" cy="-6" r="7" fill="#15803D"/><path d="M11 -6 L13 -4 L17 -8" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>`
      : `<circle cx="14" cy="-6" r="7" fill="#DC2626"/><path d="M14 -9 V-5 M14 -3 V-2.5" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>`) +
    `</g>`
  );
}

function renderStep1Scene(state) {
  const planCard =
    `<g class="w6-plan-card">` +
    `<rect x="28" y="112" width="268" height="232" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.4" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="28" y="112" width="268" height="34" rx="12" fill="#1B1918"/>` +
    `<rect x="28" y="134" width="268" height="12" fill="#1B1918"/>` +
    `<rect x="28" y="143" width="268" height="3" fill="#ED1A3B"/>` +
    `<text x="44" y="133" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">MONTAGEPLAN · B1-K1-W6</text>` +
    `<text x="44" y="168" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="700">Stramien: A-1 (Voorgevel)</text>` +
    `<text x="44" y="200" fill="#C81430" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">Elementcode: HSB-W03</text>` +
    `<text x="44" y="232" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="600">Maat: 2800 × 2600 mm</text>` +
    `<text x="44" y="264" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="600">Kenmerk: Raamsparing links</text>` +
    `<text x="44" y="296" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">Niv. 2: stellen onder aanwijzing</text>` +
    `<text x="44" y="324" fill="#991B1B" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Niv. 3: zelfstandig + schoren</text>` +
    `</g>`;

  const windGauge = renderGauge({
    x: 688,
    y: 112,
    width: 204,
    value: W6_SPECS.currentWindBft,
    max: 8,
    unit: 'Bft',
    label: 'Wind (max 6)',
    warnThreshold: 5.5,
    dangerThreshold: 6,
  });

  const positions = [326, 518, 710];
  const elementCards = PREFAB_ELEMENTS.map((el, idx) => {
    const x = positions[idx];
    const wrong = state.lastWrongCode === el.code;
    const panelArt =
      `<rect x="${x}" y="204" width="176" height="196" rx="10" fill="#FFFFFF" stroke="${wrong ? '#DC2626' : '#CBD2DC'}" stroke-width="${wrong ? 2.4 : 1.4}" filter="url(#wp-shadow-sm)"/>` +
      `<g transform="translate(${x + 8}, 212) scale(0.909, 1)">` +
      renderHsbPanel(0, 0, {
        code: el.code,
        hasWindow: el.code === 'HSB-W03',
        showCode: false,
      }) +
      `</g>` +
      renderPillLabel({
        x: x + 88,
        y: 230,
        text: el.code,
        tone: wrong ? 'danger' : 'dark',
        fontSize: 11.5,
        maxWidth: 112,
      }) +
      `<text x="${x + 88}" y="382" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700">${escapeSvgText(el.caption)}</text>`;

    return renderHitTarget({
      x,
      y: 204,
      width: 176,
      height: 196,
      minHit: 84,
      label: el.buttonLabel,
      active: false,
      content: panelArt,
      dataAttrs: {
        testid: `w6-svg-${el.code.toLowerCase()}`,
        'wp-action': `pick-${el.code}`,
      },
    });
  }).join('');

  // Steel transport A-frame bok bar under all 3 panels
  const rackBase =
    `<rect x="314" y="402" width="584" height="14" rx="4" fill="url(#wp-grad-steel-dark)"/>` +
    `<rect x="348" y="416" width="16" height="36" fill="#475569"/>` +
    `<rect x="848" y="416" width="16" height="36" fill="#475569"/>` +
    renderPillLabel({
      x: 460,
      y: 502,
      text: 'Controleer de elementcode op de prefab-bok tegen het montageplan',
      tone: 'dark',
      fontSize: 11.5,
      maxWidth: 580,
    });

  return planCard + windGauge + elementCards + rackBase;
}

function renderActiveSiteScene(engine, state, stepIdx) {
  // Determine crane trolley, hook & panel positions from cranePhase
  let panelX = 160;
  let panelY = 264;
  let trolleyX = 248;
  let hookY = 218;
  const attached = state.cranePhase !== 'unhooked';

  if (state.cranePhase === 'lifted') {
    panelX = 160;
    panelY = 196;
    trolleyX = 248;
    hookY = 150;
  } else if (state.cranePhase === 'positioned') {
    panelX = 560;
    panelY = 196;
    trolleyX = 648;
    hookY = 150;
  } else if (state.cranePhase === 'landed' || state.cranePhase === 'stopped') {
    panelX = 560;
    panelY = 264;
    trolleyX = 648;
    hookY = 218;
  } else if (state.cranePhase === 'unhooked') {
    panelX = 560;
    panelY = 264;
    trolleyX = 460;
    hookY = 132;
  }

  const visualTilt = state.tiltAlert
    ? 9.0
    : stepIdx >= 5
      ? state.plumbTiltDeg
      : 0;

  // Site backdrop: prefab-bok on left, concrete floor slab stramien A-1 on right
  const siteBase =
    // Prefab A-frame bok (left)
    `<polygon points="150,418 248,376 346,418" fill="none" stroke="#475569" stroke-width="5"/>` +
    `<rect x="148" y="408" width="200" height="12" rx="3" fill="url(#wp-grad-steel-dark)"/>` +
    // Concrete floor slab on stramien A-1 (right)
    `<rect x="498" y="408" width="300" height="46" rx="4" fill="url(#wp-hatch-concrete)" stroke="#475569" stroke-width="1.6"/>` +
    `<line x1="648" y1="398" x2="648" y2="458" stroke="#ED1A3B" stroke-width="1.4" stroke-dasharray="6 3"/>` +
    // Compriband & hardwood stelblokjes on slab
    (state.compribandPlaced
      ? `<rect x="556" y="402" width="184" height="6" rx="2" fill="#334155"/>`
      : '') +
    (state.shimsPlaced
      ? `<rect x="572" y="400" width="22" height="8" rx="1.5" fill="#92400E" stroke="#451A03" stroke-width="1"/>` +
        `<rect x="702" y="400" width="22" height="8" rx="1.5" fill="#92400E" stroke="#451A03" stroke-width="1"/>`
      : '') +
    // Persistent lower labels (y=444)
    renderPillLabel({
      x: 248,
      y: 444,
      text: 'PREFAB-BOK',
      tone: 'dark',
      fontSize: 11,
      maxWidth: 150,
    }) +
    renderPillLabel({
      x: 648,
      y: 444,
      text: 'Stramien A-1 · Betonvloer',
      tone: 'dark',
      fontSize: 11.5,
      maxWidth: 224,
    }) +
    // Crane mast badge (left, y=172)
    renderPillLabel({
      x: 86,
      y: 172,
      text: 'KRAAN',
      tone: 'warn',
      fontSize: 10,
      maxWidth: 76,
    }) +
    // Persistent Wind Gauge (top-right)
    renderGauge({
      x: 688,
      y: 112,
      width: 204,
      value: W6_SPECS.currentWindBft,
      max: 8,
      unit: 'Bft',
      label: 'Wind (max 6)',
      warnThreshold: 5.5,
      dangerThreshold: 6,
    });

  // Temporary diagonal telescopic steel schoorstempels & floor hoekankers (Steps 6..7; removed cleanly in Step 8 when completed)
  const showProps = state.propsPlaced && !engine.isStepDone('cure-and-unprop');
  const propsMarkup = showProps
    ? `<g class="w6-props">` +
      `<line x1="560" y1="306" x2="508" y2="408" stroke="#ED1A3B" stroke-width="5.5" stroke-linecap="round"/>` +
      `<line x1="560" y1="306" x2="508" y2="408" stroke="#FFFFFF" stroke-width="1.4" stroke-dasharray="6 8"/>` +
      `<rect x="498" y="402" width="20" height="6" rx="1" fill="#1B1918"/>` +
      `<line x1="736" y1="306" x2="788" y2="408" stroke="#ED1A3B" stroke-width="5.5" stroke-linecap="round"/>` +
      `<line x1="736" y1="306" x2="788" y2="408" stroke="#FFFFFF" stroke-width="1.4" stroke-dasharray="6 8"/>` +
      `<rect x="778" y="402" width="20" height="6" rx="1" fill="#1B1918"/>` +
      `</g>`
    : '';

  const anchorsMarkup = state.anchorsSecured
    ? `<g class="w6-anchors">` +
      `<path d="M558 394 V408 H574" fill="none" stroke="#15803D" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M738 394 V408 H722" fill="none" stroke="#15803D" stroke-width="4" stroke-linecap="round"/>` +
      `</g>`
    : '';

  let stepOverlay = '';
  let bottomStatusText = '';

  if (stepIdx === 1) {
    // Step 2: Opening prep on right concrete slab
    stepOverlay =
      renderPillLabel({
        x: 648,
        y: 248,
        text: 'Compriband & Stelblokjes',
        tone: state.compribandPlaced && state.shimsPlaced ? 'ok' : 'info',
        fontSize: 11.5,
        maxWidth: 260,
      }) +
      renderRolmaat({
        x: 472,
        y: 332,
        lengthPx: state.openingMeasured ? 260 : 120,
        readingMm: state.openingMeasured ? W6_SPECS.openingWidthMm : 1200,
        maxPx: 280,
        showBadge: true,
      });
    bottomStatusText = 'Meet stramien A-1 (2804 mm) en breng compriband + stelblokjes aan';
  } else if (stepIdx === 2) {
    // Step 3: Clear danger zone
    const workerX = state.workerClear ? 832 : 648;
    stepOverlay =
      `<rect x="520" y="274" width="256" height="134" rx="8" fill="${state.workerClear ? '#DCFCE7' : 'url(#wp-w6-danger-zone)'}" fill-opacity="0.72" stroke="${state.workerClear ? '#15803D' : '#DC2626'}" stroke-width="2" stroke-dasharray="6 4" class="${state.workerClear ? '' : 'w6-danger-pulse'}"/>` +
      // Hazard barrier fence at x=790
      `<rect x="786" y="366" width="8" height="44" fill="#1B1918"/>` +
      `<rect x="780" y="370" width="20" height="8" rx="2" fill="url(#wp-hatch-hazard)"/>` +
      renderPillLabel({
        x: 648,
        y: 248,
        text: state.workerClear ? 'Gevarenzone vrij ✓' : 'Rode gevarenzone · Vrijmaken',
        tone: state.workerClear ? 'ok' : 'danger',
        fontSize: 11.5,
        maxWidth: 310,
      }) +
      renderHitTarget({
        x: workerX - 44,
        y: 320,
        width: 88,
        height: 88,
        minHit: 84,
        label: state.workerClear
          ? 'Collega staat veilig achter de afzetting'
          : 'Collega achter afzetting plaatsen',
        active: false,
        done: state.workerClear,
        disabled: state.workerClear,
        content:
          renderWorkerFigure(workerX, 348, state.workerClear) +
          renderPillLabel({
            x: workerX,
            y: 314,
            text: 'Collega',
            tone: state.workerClear ? 'ok' : 'danger',
            fontSize: 10.5,
            maxWidth: 96,
          }),
        dataAttrs: {
          testid: 'w6-svg-worker',
          'wp-action': 'clear-worker',
        },
      });
    bottomStatusText = 'Klik op de collega of gebruik de knop om de gevarenzone vrij te maken';
  } else if (stepIdx === 3 || stepIdx === 4) {
    // Steps 4 & 5: Crane signal regie
    const phaseMsg =
      state.cranePhase === 'attached'
        ? 'Signaal 1: Geef HIJSEN'
        : state.cranePhase === 'lifted'
          ? 'Signaal 2: Geef ZWENKEN naar A-1'
          : state.cranePhase === 'positioned'
            ? 'Signaal 3: Geef ZAKKEN op A-1'
            : 'Signaal 4: Geef STOP op stelblokjes';
    stepOverlay =
      renderWorkerFigure(832, 348, true) +
      renderPillLabel({
        x: 448,
        y: 138,
        text: phaseMsg,
        tone: 'red',
        fontSize: 11.5,
        maxWidth: 300,
      });
    bottomStatusText =
      stepIdx === 3
        ? 'Allround Niv. 3: Gebruik de genormeerde signalen Hijsen → Zwenken'
        : 'Allround Niv. 3: Laat HSB-W03 zakken met Zakken → Stop';
  } else if (stepIdx === 5) {
    // Step 6: Plumb & Prop on left open sky slot
    const plumbOk = Math.abs(state.plumbTiltDeg) <= W6_SPECS.plumbToleranceDeg;
    const exactPlumb = state.plumbTiltDeg === 0;
    const propsCount = state.propsPlaced ? 2 : 0;
    stepOverlay =
      (state.tiltAlert
        ? renderPillLabel({
            x: 448,
            y: 138,
            text: 'KANTELGEVAAR! Eerst schoren!',
            tone: 'danger',
            fontSize: 12,
            maxWidth: 300,
          })
        : '') +
      `<g class="${plumbOk ? (exactPlumb ? 'is-ok is-aligned' : 'is-ok') : 'is-warn'}" data-status="${plumbOk ? 'ok' : 'warn'}">` +
      renderWaterpas({
        x: 148,
        y: 196,
        width: 240,
        tiltDeg: state.plumbTiltDeg,
        toleranceDeg: W6_SPECS.plumbToleranceDeg,
        label: 'Loodstand',
      }) +
      `</g>` +
      renderPillLabel({
        x: 268,
        y: 300,
        text: `Schoren: ${propsCount}/2 · Ankers: ${state.anchorsSecured ? 'OK' : 'NEE'}`,
        tone: state.propsPlaced && state.anchorsSecured ? 'ok' : 'warn',
        fontSize: 11,
        maxWidth: 230,
      });
    bottomStatusText = 'Stel HSB-W03 te lood (±0,5°), schoor + veranker vóór loshaken';
  } else if (stepIdx === 6) {
    // Step 7: Safe unhook — status pill outside hit target so hook click center lands on hook (648, 220)
    stepOverlay =
      renderPillLabel({
        x: 448,
        y: 138,
        text: 'Schoren geborgd · Haak nu veilig los',
        tone: 'ok',
        fontSize: 11.5,
        maxWidth: 320,
      }) +
      renderHitTarget({
        x: 604,
        y: 176,
        width: 88,
        height: 88,
        minHit: 84,
        label: 'Hijsketting veilig loshaken',
        active: true,
        content:
          `<circle cx="648" cy="220" r="24" fill="#DCFCE7" fill-opacity="0.38" stroke="#15803D" stroke-width="2.6" stroke-dasharray="5 3"/>` +
          `<circle cx="648" cy="220" r="9" fill="#15803D" stroke="#FFFFFF" stroke-width="2"/>` +
          `<path d="M644 220 L647 223 L653 217" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
        dataAttrs: {
          testid: 'w6-svg-crane-hook',
          'wp-action': 'unhook-safe',
        },
      });
    bottomStatusText = 'HSB-W03 is geborgd met 2 schoren en vloerankers — haak veilig los';
  } else {
    // Step 8 or Completed: Concrete curing & Allround unpropping
    const doneAll = engine.isCompleted();
    stepOverlay =
      renderGauge({
        x: 148,
        y: 196,
        width: 240,
        value: doneAll ? 100 : 35,
        max: 100,
        unit: '%',
        label: 'Betonsterkte',
        warnThreshold: 60,
        dangerThreshold: 40,
        invertDanger: true,
      }) +
      renderPillLabel({
        x: 268,
        y: 296,
        text: doneAll ? 'HSB-W03 VRIJGEGEVEN ✓' : 'Allround Niv. 3 · Ontschoren',
        tone: doneAll ? 'ok' : 'info',
        fontSize: 11,
        maxWidth: 236,
      });
    bottomStatusText = doneAll
      ? 'HSB-W03 vakkundig geplaatst, geschoord, losgehaakt en vrijgegeven ✓'
      : 'Allround-check: wanneer mogen de tijdelijke schoorstempels weg?';
  }

  return (
    renderCraneStructure(trolleyX, hookY, attached) +
    siteBase +
    propsMarkup +
    renderHsbPanel(panelX, panelY, {
      code: 'HSB-W03',
      hasWindow: true,
      tiltDeg: visualTilt,
      showCode: true,
    }) +
    anchorsMarkup +
    stepOverlay +
    renderPillLabel({
      x: 460,
      y: 502,
      text: bottomStatusText,
      tone: engine.isCompleted() ? 'ok' : 'dark',
      fontSize: 11.5,
      maxWidth: 740,
    })
  );
}

function renderStageSvg(engine, state) {
  const stepIdx = getActiveStepIndex(engine);
  const phase = getPhaseNumber(stepIdx);
  const doneCount = engine.getProgress().done;
  const phaseTitles = {
    1: 'Fase 1/3 · Elementcontrole & Voorbereiding',
    2: 'Fase 2/3 · Kraan-Hijsregie & Signalen',
    3: 'Fase 3/3 · Stellen, Schoren & Loshaken',
  };

  // Distant Dutch construction site gables & sky background
  const siteBackdrop =
    `<rect x="0" y="0" width="920" height="420" fill="url(#wp-grad-sky)"/>` +
    `<path d="M0 420 L0 364 L54 334 L108 364 L108 380 L166 350 L224 380 L224 420 Z" fill="#CBD5E1" opacity="0.55"/>` +
    `<path d="M740 420 L740 356 L802 326 L864 356 L920 338 L920 420 Z" fill="#CBD5E1" opacity="0.45"/>` +
    `<rect x="0" y="420" width="920" height="120" fill="url(#wp-w6-ground)"/>` +
    `<line x1="0" y1="420" x2="920" y2="420" stroke="#A8A29E" stroke-width="1.5"/>`;

  const body = stepIdx === 0 ? renderStep1Scene(state) : renderActiveSiteScene(engine, state, stepIdx);

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 540" data-testid="game-svg" role="img" aria-label="Kraan-hijsregie en prefab HSB-montage voor B1-K1-W6">` +
    `${engine.svgDefs}` +
    `${renderLocalDefs()}` +
    siteBackdrop +
    renderPillLabel({
      x: 28,
      y: 28,
      text: phaseTitles[phase],
      tone: 'dark',
      anchor: 'start',
      fontSize: 12,
      maxWidth: 400,
    }) +
    renderPillLabel({
      x: 892,
      y: 28,
      text: `B1-K1-W6 · ${doneCount}/${STEPS.length} stappen`,
      tone: doneCount === STEPS.length ? 'ok' : 'red',
      anchor: 'end',
      fontSize: 12,
      maxWidth: 260,
    }) +
    body +
    `</svg>`
  );
}

/* ==========================================================================
 * Game Factory (Shell Contract)
 * ========================================================================== */

function createInitialState() {
  return {
    selectedElement: null,
    openingMeasured: false,
    compribandPlaced: false,
    shimsPlaced: false,
    workerClear: false,
    cranePhase: 'attached', // attached -> lifted -> positioned -> landed -> stopped -> unhooked
    plumbTiltDeg: 2.5,
    propsPlaced: false,
    anchorsSecured: false,
    plumbConfirmed: false,
    tiltAlert: false,
    lastWrongCode: null,
  };
}

export function createGame(engine) {
  let state = createInitialState();
  let stageEl = null;
  let controlsEl = null;
  let lastRenderedStepIdx = -1;
  let lastRenderedCranePhase = '';
  const activeTimers = new Set();

  function scheduleTimer(fn, ms) {
    const id = setTimeout(() => {
      activeTimers.delete(id);
      fn();
    }, ms);
    activeTimers.add(id);
    return id;
  }

  function clearAllTimers() {
    for (const id of activeTimers) {
      clearTimeout(id);
    }
    activeTimers.clear();
  }

  function updateStageOnly() {
    if (!stageEl) return;
    stageEl.innerHTML = renderStageSvg(engine, state);
    const stepIdx = getActiveStepIndex(engine);
    const phase = getPhaseNumber(stepIdx);
    const subLabels = {
      1: 'Fase 1: Element & Voorbereiding',
      2: 'Fase 2: Kraan-Hijsregie',
      3: 'Fase 3: Stellen, Schoren & Loshaken',
    };
    engine.setSubStatus(engine.isCompleted() ? 'HSB-W03 geplaatst ✓' : subLabels[phase]);
  }

  function syncPlumbReadoutInPlace() {
    if (!controlsEl) return;
    const plumbOk = Math.abs(state.plumbTiltDeg) <= W6_SPECS.plumbToleranceDeg;
    const exact = state.plumbTiltDeg === 0;
    const readout = controlsEl.querySelector('[data-w6-readout="plumb"]');
    if (readout) {
      const valStr = `${state.plumbTiltDeg > 0 ? '+' : ''}${state.plumbTiltDeg.toFixed(1).replace('.', ',')}°`;
      readout.textContent = plumbOk ? `${valStr} · Waterpas (in norm)` : `${valStr} (norm ±0,5°)`;
      readout.className = `wp-norm-tag ${plumbOk ? (exact ? 'is-ok is-aligned' : 'is-ok') : ''}`;
      readout.setAttribute('data-status', plumbOk ? 'ok' : 'warn');
      readout.style.color = plumbOk ? '#15803D' : '#92400E';
    }
  }

  function syncCheckboxesInPlace() {
    if (!controlsEl) return;
    const allChecks = controlsEl.querySelectorAll('input[type="checkbox"][data-w6-flag]');
    for (const inp of allChecks) {
      const flag = inp.getAttribute('data-w6-flag');
      if (flag && Object.prototype.hasOwnProperty.call(state, flag)) {
        const checked = Boolean(state[flag]);
        inp.checked = checked;
        const label = inp.closest('label');
        if (label) {
          label.style.borderColor = checked ? '#15803D' : '#CBD2DC';
          label.style.background = checked ? '#DCFCE7' : '#FFFFFF';
        }
      }
    }
  }

  function renderControls() {
    if (!controlsEl) return;
    const stepIdx = getActiveStepIndex(engine);
    lastRenderedStepIdx = stepIdx;
    lastRenderedCranePhase = state.cranePhase;

    if (stepIdx === 0) {
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;">` +
        `<p style="margin:0;font-size:13px;font-weight:700;color:#1B1918;">Stap 1 — Kies het juiste prefab HSB-element voor stramien A-1 (klik op de bok of hieronder):</p>` +
        `<div class="wp-tool-grid">` +
        PREFAB_ELEMENTS.map(
          (el) =>
            `<button type="button" class="wp-tool-btn" data-testid="w6-btn-${el.code.toLowerCase()}" data-wp-action="pick-${el.code}">` +
            `<span>${escapeSvgText(el.buttonLabel)}</span>` +
            `</button>`
        ).join('') +
        `</div></div>`;
      return;
    }

    if (stepIdx === 1) {
      const items = [
        {
          testid: 'w6-chk-measure',
          flag: 'openingMeasured',
          label: 'Vloeraansluiting nameten met rolmaat (2804 mm → 4 mm stelruimte)',
          checked: state.openingMeasured,
        },
        {
          testid: 'w6-chk-compriband',
          flag: 'compribandPlaced',
          label: 'Compriband langs vloerrand aanbrengen (luchtdichtheid BBL)',
          checked: state.compribandPlaced,
        },
        {
          testid: 'w6-chk-shims',
          flag: 'shimsPlaced',
          label: 'Hardhouten stelblokjes op peil neerleggen',
          checked: state.shimsPlaced,
        },
      ];
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;">` +
        `<p style="margin:0;font-size:13px;font-weight:700;color:#1B1918;">Stap 2 — Bereid de vloeraansluiting op stramien A-1 volledig voor:</p>` +
        `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:8px;">` +
        items
          .map(
            (c) =>
              `<label style="display:flex;align-items:center;gap:10px;min-height:48px;padding:8px 12px;border:1.5px solid ${c.checked ? '#15803D' : '#CBD2DC'};border-radius:10px;background:${c.checked ? '#DCFCE7' : '#FFFFFF'};cursor:pointer;touch-action:manipulation;font-size:13px;font-weight:700;color:#1B1918;">` +
              `<input type="checkbox" data-testid="${c.testid}" data-w6-flag="${c.flag}" ${c.checked ? 'checked' : ''} style="width:20px;height:20px;accent-color:#ED1A3B;flex-shrink:0;"/>` +
              `<span>${escapeSvgText(c.label)}</span>` +
              `</label>`
          )
          .join('') +
        `</div>` +
        `<button type="button" class="wp-btn wp-btn-primary" data-testid="w6-btn-confirm-prep" data-wp-action="confirm-prep">Controleer voorbereiding &amp; passing</button>` +
        `</div>`;
      return;
    }

    if (stepIdx === 2) {
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;">` +
        `<p style="margin:0;font-size:13px;font-weight:700;color:#1B1918;">Stap 3 — Veiligheidscheck vóór het hijsen (Wind: 4 Bft ≤ 6 Bft):</p>` +
        `<div class="wp-tool-grid">` +
        `<button type="button" class="wp-btn wp-btn-primary" data-testid="w6-btn-move-worker" data-wp-action="clear-worker">Collega achter afzetting plaatsen (gevarenzone vrij)</button>` +
        `<button type="button" class="wp-tool-btn" data-testid="w6-btn-premature-hoist" data-wp-action="premature-hoist">Direct hijsen starten (collega staat nog onder last)</button>` +
        `</div></div>`;
      return;
    }

    if (stepIdx === 3 || stepIdx === 4) {
      const isStep4 = stepIdx === 3;
      const doneFirst = isStep4 ? state.cranePhase === 'lifted' : state.cranePhase === 'landed';
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;">` +
        `<p style="margin:0;font-size:13px;font-weight:700;color:#1B1918;">` +
        `${isStep4 ? 'Stap 4 — Geef de genormeerde Nederlandse hijssignalen in volgorde: eerst Hijsen, daarna Zwenken:' : 'Stap 5 — Land HSB-W03 gecontroleerd op stramien A-1: eerst Zakken, daarna Stop:'}` +
        `</p>` +
        `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));gap:8px;">` +
        CRANE_SIGNALS.map((sig) => {
          const isDisabled =
            (isStep4 && sig.id === 'hijsen' && doneFirst) ||
            (!isStep4 && sig.id === 'zakken' && doneFirst);
          return (
            `<button type="button" class="wp-tool-btn${isDisabled ? ' is-done' : ''}" data-testid="w6-btn-sig-${sig.id}" data-wp-action="signal-${sig.id}" ${isDisabled ? 'disabled' : ''} style="display:flex;align-items:center;gap:8px;justify-content:flex-start;text-align:left;">` +
            `${renderSignalIconSvg(sig.id)}` +
            `<span style="display:flex;flex-direction:column;gap:2px;min-width:0;">` +
            `<strong style="font-size:13px;">${escapeSvgText(sig.label)}${isDisabled ? ' ✓' : ''}</strong>` +
            `<span style="font-size:11px;color:#57534E;font-weight:500;">${escapeSvgText(sig.gesture)}</span>` +
            `</span>` +
            `</button>`
          );
        }).join('') +
        `</div></div>`;
      return;
    }

    if (stepIdx === 5) {
      const plumbOk = Math.abs(state.plumbTiltDeg) <= W6_SPECS.plumbToleranceDeg;
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;">` +
        `<p style="margin:0;font-size:13px;font-weight:700;color:#1B1918;">Stap 6 — Stel HSB-W03 te lood en borg met schoorstempels &amp; vloerankers vóórdat je loshaakt:</p>` +
        `<label style="display:flex;flex-direction:column;gap:6px;min-height:48px;padding:10px 12px;border:1.5px solid #CBD2DC;border-radius:10px;background:#FFFFFF;">` +
        `<span style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">` +
        `<strong class="wp-label">Loodstand afstellen met waterpas (norm ±0,5°)</strong>` +
        `<span class="wp-norm-tag ${plumbOk ? 'is-ok' : ''}" data-w6-readout="plumb" data-status="${plumbOk ? 'ok' : 'warn'}" style="color:${plumbOk ? '#15803D' : '#92400E'}">${state.plumbTiltDeg.toFixed(1).replace('.', ',')}°</span>` +
        `</span>` +
        `<input type="range" class="wp-range" data-testid="w6-slider-plumb" min="-3" max="3" step="0.5" value="${state.plumbTiltDeg}" aria-label="Loodstand in graden"/>` +
        `</label>` +
        `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:8px;">` +
        `<label style="display:flex;align-items:center;gap:10px;min-height:48px;padding:8px 12px;border:1.5px solid ${state.propsPlaced ? '#15803D' : '#CBD2DC'};border-radius:10px;background:${state.propsPlaced ? '#DCFCE7' : '#FFFFFF'};cursor:pointer;touch-action:manipulation;font-size:13px;font-weight:700;color:#1B1918;">` +
        `<input type="checkbox" data-testid="w6-chk-props" data-w6-flag="propsPlaced" ${state.propsPlaced ? 'checked' : ''} style="width:20px;height:20px;accent-color:#ED1A3B;flex-shrink:0;"/>` +
        `<span>2 tijdelijke schoorstempels schuin verankeren</span>` +
        `</label>` +
        `<label style="display:flex;align-items:center;gap:10px;min-height:48px;padding:8px 12px;border:1.5px solid ${state.anchorsSecured ? '#15803D' : '#CBD2DC'};border-radius:10px;background:${state.anchorsSecured ? '#DCFCE7' : '#FFFFFF'};cursor:pointer;touch-action:manipulation;font-size:13px;font-weight:700;color:#1B1918;">` +
        `<input type="checkbox" data-testid="w6-chk-anchors" data-w6-flag="anchorsSecured" ${state.anchorsSecured ? 'checked' : ''} style="width:20px;height:20px;accent-color:#ED1A3B;flex-shrink:0;"/>` +
        `<span>Vloerankers / hoekankers onderaan vastzetten</span>` +
        `</label>` +
        `</div>` +
        `<div style="display:flex;flex-wrap:wrap;gap:8px;">` +
        `<button type="button" class="wp-btn wp-btn-primary" data-testid="w6-btn-confirm-plumb" data-wp-action="confirm-plumb" style="flex:1 1 220px;">Controleer lood &amp; schoring bevestigen</button>` +
        `<button type="button" class="wp-btn wp-btn-ghost" data-testid="w6-btn-unhook-early" data-wp-action="unhook-early" style="flex:1 1 180px;">Ketting loshaken vóór schoring</button>` +
        `</div></div>`;
      syncPlumbReadoutInPlace();
      return;
    }

    if (stepIdx === 6) {
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;">` +
        `<p style="margin:0;font-size:13px;font-weight:700;color:#1B1918;">Stap 7 — HSB-W03 staat te lood en is geschoord. Kies de juiste vervolghandeling:</p>` +
        `<div class="wp-tool-grid">` +
        `<button type="button" class="wp-btn wp-btn-primary" data-testid="w6-btn-unhook-safe" data-wp-action="unhook-safe">Hijsketting veilig loshaken</button>` +
        `<button type="button" class="wp-tool-btn" data-testid="w6-btn-remove-props-early" data-wp-action="remove-props-early">Schoren eerst weghalen vóór loshaken</button>` +
        `</div></div>`;
      return;
    }

    if (stepIdx === 7) {
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;">` +
        `<p style="margin:0;font-size:13px;font-weight:700;color:#1B1918;">Stap 8 (Allround Niv. 3) — Wanneer mogen de tijdelijke schoorstempels worden verwijderd?</p>` +
        `<div class="wp-tool-grid">` +
        `<button type="button" class="wp-tool-btn" data-testid="w6-btn-cure-2h" data-wp-action="cure-after-2-hours">Direct ontschoren na 2 uur (beton nog vers)</button>` +
        `<button type="button" class="wp-tool-btn" data-testid="w6-btn-cure-nocouple" data-wp-action="cure-before-coupling">Ontschoren vóór definitieve vloer-/dakkoppeling</button>` +
        `<button type="button" class="wp-tool-btn" data-testid="w6-btn-cure-ok" data-wp-action="cure-after-curing-and-coupling">Pas ontschoren na voldoende betonverharding én definitieve koppeling</button>` +
        `</div></div>`;
      return;
    }

    controlsEl.innerHTML =
      `<div style="padding:10px 12px;border-radius:10px;background:#DCFCE7;border:1.5px solid #86EFAC;color:#166534;font-size:13px;font-weight:700;">` +
      `Alle 8 stappen van B1-K1-W6 zijn afgerond — bekijk je resultaat hieronder.` +
      `</div>`;
  }

  function renderAll() {
    updateStageOnly();
    const stepIdx = getActiveStepIndex(engine);
    if (stepIdx !== lastRenderedStepIdx || state.cranePhase !== lastRenderedCranePhase) {
      renderControls();
    }
  }

  function handleAction(action) {
    if (!action || engine.isCompleted()) return;

    if (action.startsWith('pick-')) {
      const code = action.slice('pick-'.length);
      const res = evaluateElementSelection(code);
      if (res.ok) {
        state.selectedElement = code;
        state.lastWrongCode = null;
        engine.audio.playOk();
        engine.completeStep('verify-element', res.title, res.message, res.norm);
      } else {
        state.lastWrongCode = code;
        engine.recordMistake(res.title, res.message, res.norm);
      }
      renderAll();
      return;
    }

    if (action === 'confirm-prep') {
      const res = evaluateOpeningPrep({
        measuredOpeningMm: state.openingMeasured ? W6_SPECS.openingWidthMm : NaN,
        elementWidthMm: W6_SPECS.elementWidthMm,
        compribandPlaced: state.compribandPlaced,
        shimsPlaced: state.shimsPlaced,
      });
      if (res.ok) {
        engine.audio.playMeasure();
        engine.completeStep('prep-opening', res.title, res.message, res.norm);
      } else {
        engine.recordMistake(res.title, res.message, res.norm);
      }
      renderAll();
      return;
    }

    if (action === 'clear-worker') {
      state.workerClear = true;
      const res = evaluateHoistReadiness({
        workerClear: true,
        windBft: W6_SPECS.currentWindBft,
      });
      engine.audio.playOk();
      engine.completeStep('clear-danger-zone', res.title, res.message, res.norm);
      renderAll();
      return;
    }

    if (action === 'premature-hoist') {
      const res = evaluateHoistReadiness({
        workerClear: false,
        windBft: W6_SPECS.currentWindBft,
      });
      engine.recordMistake(res.title, res.message, res.norm);
      renderAll();
      return;
    }

    if (action.startsWith('signal-')) {
      const sigId = action.slice('signal-'.length);
      const res = evaluateCraneSignal(state.cranePhase, sigId, {
        workerClear: state.workerClear,
        windBft: W6_SPECS.currentWindBft,
      });
      if (res.ok) {
        state.cranePhase = res.nextPhase;
        if (res.completedStep) {
          engine.audio.playWood();
          engine.completeStep(res.completedStep, res.title, res.message, res.norm);
        } else {
          engine.audio.playStep();
          engine.setInfo(res.title, res.message, res.norm);
        }
      } else {
        engine.recordMistake(res.title, res.message, res.norm);
      }
      renderAll();
      return;
    }

    if (action === 'confirm-plumb') {
      state.tiltAlert = false;
      const res = evaluatePlumbAndProps({
        tiltDeg: state.plumbTiltDeg,
        propsCount: state.propsPlaced ? 2 : 0,
        anchorsSecured: state.anchorsSecured,
      });
      if (res.ok) {
        state.plumbConfirmed = true;
        engine.audio.playLevel();
        engine.completeStep('plumb-and-prop', res.title, res.message, res.norm);
      } else {
        engine.recordMistake(res.title, res.message, res.norm);
      }
      renderAll();
      return;
    }

    if (action === 'unhook-early' || action === 'remove-props-early') {
      const res = evaluateUnhookSafety({
        plumbConfirmed: false,
        propsCount: action === 'remove-props-early' ? 0 : state.propsPlaced ? 2 : 0,
        anchorsSecured: false,
      });
      state.tiltAlert = true;
      engine.recordMistake(res.title, res.message, res.norm);
      updateStageOnly();
      scheduleTimer(() => {
        state.tiltAlert = false;
        updateStageOnly();
      }, 900);
      return;
    }

    if (action === 'unhook-safe') {
      const res = evaluateUnhookSafety({
        plumbConfirmed: state.plumbConfirmed,
        propsCount: state.propsPlaced ? 2 : 0,
        anchorsSecured: state.anchorsSecured,
      });
      if (res.ok) {
        state.cranePhase = 'unhooked';
        state.tiltAlert = false;
        engine.audio.playOk();
        engine.completeStep('safe-unhook', res.title, res.message, res.norm);
      } else {
        state.tiltAlert = true;
        engine.recordMistake(res.title, res.message, res.norm);
      }
      renderAll();
      return;
    }

    if (action.startsWith('cure-')) {
      const choiceId = action.slice('cure-'.length);
      const res = evaluatePropRemovalRule(choiceId);
      if (res.ok) {
        engine.audio.playOk();
        engine.completeStep('cure-and-unprop', res.title, res.message, res.norm);
      } else {
        engine.recordMistake(res.title, res.message, res.norm);
      }
      renderAll();
    }
  }

  function onStageClick(ev) {
    const target = ev.target && ev.target.closest ? ev.target.closest('[data-wp-action]') : null;
    if (!target || target.getAttribute('aria-disabled') === 'true') return;
    handleAction(target.getAttribute('data-wp-action'));
  }

  function onControlsClick(ev) {
    const btn = ev.target && ev.target.closest ? ev.target.closest('[data-wp-action]') : null;
    if (!btn || btn.disabled) return;
    handleAction(btn.getAttribute('data-wp-action'));
  }

  function onControlsInput(ev) {
    const el = ev.target;
    if (!el || !el.getAttribute) return;
    if (el.getAttribute('data-testid') === 'w6-slider-plumb') {
      state.plumbTiltDeg = Number(el.value);
      state.tiltAlert = false;
      syncPlumbReadoutInPlace();
      updateStageOnly();
    }
  }

  function onControlsChange(ev) {
    const el = ev.target;
    if (!el || !el.getAttribute) return;
    const flag = el.getAttribute('data-w6-flag');
    if (flag && Object.prototype.hasOwnProperty.call(state, flag)) {
      state[flag] = Boolean(el.checked);
      state.tiltAlert = false;
      engine.audio.playStep();
      syncCheckboxesInPlace();
      updateStageOnly();
    }
  }

  return {
    mount(stageContainer, controlsContainer) {
      stageEl = stageContainer;
      controlsEl = controlsContainer;
      lastRenderedStepIdx = -1;
      lastRenderedCranePhase = '';
      if (stageEl && typeof stageEl.addEventListener === 'function') {
        stageEl.addEventListener('click', onStageClick);
      }
      if (controlsEl && typeof controlsEl.addEventListener === 'function') {
        controlsEl.addEventListener('click', onControlsClick);
        controlsEl.addEventListener('input', onControlsInput);
        controlsEl.addEventListener('change', onControlsChange);
      }
      renderAll();
    },

    reset() {
      clearAllTimers();
      state = createInitialState();
      lastRenderedStepIdx = -1;
      lastRenderedCranePhase = '';
      renderAll();
    },

    getState() {
      return {
        ...state,
        activeStepIndex: getActiveStepIndex(engine),
      };
    },
  };
}
