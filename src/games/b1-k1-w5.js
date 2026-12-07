/**
 * B1-K1-W5: Bewerkt bouwmaterialen
 * Machinale Werkplaats — Afteken-, Zaagtafel- & Verbinding-Simulator
 *
 * Pure domain rules exported for unit testing; interactive procedural SVG stage
 * mounted via the shared MBO College Westpoort game shell.
 */

import {
  escapeSvgText,
  renderDimensionLine,
  renderGauge,
  renderHitTarget,
  renderPillLabel,
} from '../shared/svg-workshop.js';

export const GAME_ID = 'b1-k1-w5';

export const STEPS = Object.freeze([
  Object.freeze({
    id: 'select-timber',
    label: 'Selecteer foutvrij FSC-vuren (44×69 mm) zonder knoest in verbindingszone',
    level: 'Niv. 2',
    norm: 'FSC/PEFC · Houtkwaliteit',
  }),
  Object.freeze({
    id: 'mark-kerf',
    label: 'Teken haaks af met winkelhaak en markeer afvalzijde (X) voor 3 mm zaagsnede',
    level: 'Niv. 2',
    norm: 'Aftekenen · 3 mm kerf',
  }),
  Object.freeze({
    id: 'calibrate-saw',
    label: 'Stel parallelgeleider (60 mm) en zaagbladhoogte (+5 mm → 49 mm) in',
    level: 'Niv. 3',
    norm: 'Maattolerantie ±1 mm',
  }),
  Object.freeze({
    id: 'saw-safety-cut',
    label: 'Borg formaatzaag (spouwmes, kap, afzuiging, duwhout) en zaag strook',
    level: 'Niv. 2 & 3',
    norm: 'Arbo Machines · <120 mm duwhout',
  }),
  Object.freeze({
    id: 'assemble-joint',
    label: 'Stel 90° halfhoutverbinding haaks en onbeschadigd samen',
    level: 'Niv. 3',
    norm: 'Houtverbinding · 90°',
  }),
  Object.freeze({
    id: 'verify-fit',
    label: 'Controleer schouderpassing en kierbreedte met schuifmaat (≤ 1,0 mm)',
    level: 'Niv. 3',
    norm: 'Passing ≤ 1 mm',
  }),
]);

export const W5_SPECS = Object.freeze({
  timberWidthMm: 69,
  timberThicknessMm: 44,
  cutLengthMm: 420,
  kerfMm: 3,
  targetFenceMm: 60,
  fenceToleranceMm: 1,
  bladeOverhangMm: 5,
  targetBladeHeightMm: 49,
  bladeToleranceMm: 1,
  pushStickMaxWidthMm: 120,
  maxJointGapMm: 1.0,
});

export const TIMBER_STOCK = Object.freeze([
  Object.freeze({
    id: 'beam-a',
    code: 'Balk A',
    dimensions: '44×69 mm',
    fscCertified: true,
    hasKnotInJoint: true,
    hasEndSplit: false,
    shortLabel: 'Balk A: Vuren 44×69 mm — FSC, met losse knoest in verbindingszone',
    subNote: 'Losse knoest op verbindingslijn',
    badge: 'FSC · Knoest!',
  }),
  Object.freeze({
    id: 'beam-b',
    code: 'Balk B',
    dimensions: '44×69 mm',
    fscCertified: true,
    hasKnotInJoint: false,
    hasEndSplit: false,
    shortLabel: 'Balk B: Vuren 44×69 mm — FSC 100%, recht draadverloop & foutvrij',
    subNote: 'Recht draad · Foutvrij hout',
    badge: 'FSC 100%',
  }),
  Object.freeze({
    id: 'beam-c',
    code: 'Balk C',
    dimensions: '44×69 mm',
    fscCertified: false,
    hasKnotInJoint: false,
    hasEndSplit: true,
    shortLabel: 'Balk C: Vuren 44×69 mm — geen FSC-keurmerk en kopscheur',
    subNote: 'Kopscheur · Geen FSC-keur',
    badge: 'Geen FSC',
  }),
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

export function evaluateTimberSelection(beamId) {
  const beam = TIMBER_STOCK.find((item) => item.id === beamId) || null;
  if (!beam) {
    return {
      ok: false,
      beam: null,
      title: 'Onbekende houtkeuze',
      message: 'Selecteer een vuren balk 44×69 mm uit het houtrek op basis van FSC/PEFC-keurmerk en houtkwaliteit.',
      norm: 'FSC/PEFC · Houtkwaliteit',
    };
  }
  if (beam.hasKnotInJoint) {
    return {
      ok: false,
      beam,
      title: 'Afgekeurd: losse knoest in verbindingszone',
      message:
        'Balk A heeft een losse knoest midden in de halfhoutverbinding. Bij het zagen kan de knoest losschieten (terugslaggevaar) en verzwakt de verbinding sterk.',
      norm: 'Arbo Machines · Houtkwaliteit',
    };
  }
  if (!beam.fscCertified || beam.hasEndSplit) {
    return {
      ok: false,
      beam,
      title: 'Afgekeurd: geen FSC/PEFC en kopscheur',
      message:
        'Balk C mist aantoonbare duurzame herkomst (FSC/PEFC) én heeft een kopscheur die tijdens het bewerken verder inscheurt. Kies gecertificeerd, gaaf hout.',
      norm: 'FSC/PEFC · Duurzaam bouwen',
    };
  }
  return {
    ok: true,
    beam,
    title: 'Balk B goedgekeurd (FSC 100%, foutvrij)',
    message:
      'Uitstekende houtselectie: recht draadverloop, geen losse knoesten in de verbindingszone en aantoonbaar FSC 100% gecertificeerd vuren 44×69 mm.',
    norm: 'FSC/PEFC · Houtkwaliteit',
  };
}

export function evaluateKerfMarking(
  choiceId,
  targetLengthMm = W5_SPECS.cutLengthMm,
  kerfMm = W5_SPECS.kerfMm
) {
  const target = parseFiniteNumber(targetLengthMm);
  const kerf = parseFiniteNumber(kerfMm);
  if (!Number.isFinite(target) || !Number.isFinite(kerf) || target <= 0 || kerf <= 0) {
    return {
      ok: false,
      resultingLengthMm: NaN,
      deviationMm: NaN,
      title: 'Ongeldige zaagmaat',
      message: 'Controleer de afkortmaat en de zaagsnedebreedte (3 mm kerf) op de werktekening.',
      norm: 'Aftekenen · 3 mm kerf',
    };
  }

  if (choiceId === 'waste') {
    return {
      ok: true,
      resultingLengthMm: target,
      deviationMm: 0,
      title: 'Afvalzijde (X) correct gemarkeerd',
      message: `Door het zaagblad (${kerf} mm kerf) langs de afvalzijde (X) te plaatsen blijft het werkstuk exact ${target} mm binnen de ±1 mm norm.`,
      norm: 'Aftekenen · 3 mm kerf',
    };
  }

  if (choiceId === 'center') {
    const dev = Number((-kerf / 2).toFixed(1));
    const res = Number((target + dev).toFixed(1));
    return {
      ok: false,
      resultingLengthMm: res,
      deviationMm: dev,
      title: `Te kort afgezaagd (${String(res).replace('.', ',')} mm)`,
      message: `Midden over de potloodlijn zagen kost een halve zaagsnede (${String(Math.abs(dev)).replace('.', ',')} mm). Het werkstuk wordt ${String(res).replace('.', ',')} mm en valt buiten de ±1 mm tolerantie.`,
      norm: 'Maattolerantie ±1 mm',
    };
  }

  if (choiceId === 'keeper') {
    const dev = Number((-kerf).toFixed(1));
    const res = Number((target + dev).toFixed(1));
    return {
      ok: false,
      resultingLengthMm: res,
      deviationMm: dev,
      title: `Zaagsnede aan werkstukzijde (${res} mm)`,
      message: `Als je aan de werkstukzijde zaagt verlies je de volle ${kerf} mm zaagsnede. Je werkstuk wordt ${res} mm (−${kerf} mm te kort) en is onbruikbaar voor de passing.`,
      norm: 'Aftekenen · 3 mm kerf',
    };
  }

  return {
    ok: false,
    resultingLengthMm: NaN,
    deviationMm: NaN,
    title: 'Onbekende aftekenkeuze',
    message: 'Markeer de afvalzijde met een duidelijke X naast de haakse potloodlijn voor een zuivere 420 mm afkortmaat.',
    norm: 'Aftekenen · 3 mm kerf',
  };
}

export function evaluateSawCalibration(rawOptions) {
  const opts = rawOptions && typeof rawOptions === 'object' ? rawOptions : {};
  const fence = parseFiniteNumber(opts.fenceMm);
  const blade = parseFiniteNumber(opts.bladeHeightMm);
  const thickness = parseFiniteNumber(
    opts.timberThicknessMm === undefined ? W5_SPECS.timberThicknessMm : opts.timberThicknessMm
  );

  if (
    !Number.isFinite(fence) ||
    !Number.isFinite(blade) ||
    !Number.isFinite(thickness) ||
    thickness <= 0
  ) {
    return {
      ok: false,
      fenceOk: false,
      bladeOk: false,
      protrusionMm: NaN,
      fenceDeviationMm: NaN,
      bladeDeviationMm: NaN,
      title: 'Ongeldige machinewaarden',
      message: 'Stel zowel de parallelgeleider (60 mm ±1 mm) als de zaagbladhoogte (+5 mm boven 44 mm hout) correct in.',
      norm: 'Maattolerantie ±1 mm',
    };
  }

  const targetBlade = thickness + W5_SPECS.bladeOverhangMm;
  const rawProtrusion = blade - thickness;
  const rawFenceDev = fence - W5_SPECS.targetFenceMm;
  const rawBladeDev = blade - targetBlade;
  const fenceOk = Math.abs(rawFenceDev) <= W5_SPECS.fenceToleranceMm + FP_EPS;
  const bladeOk = Math.abs(rawBladeDev) <= W5_SPECS.bladeToleranceMm + FP_EPS;
  const protrusionMm = Number(rawProtrusion.toFixed(1));
  const fenceDeviationMm = Number(rawFenceDev.toFixed(1));
  const bladeDeviationMm = Number(rawBladeDev.toFixed(1));

  if (fenceOk && bladeOk) {
    return {
      ok: true,
      fenceOk: true,
      bladeOk: true,
      protrusionMm,
      fenceDeviationMm,
      bladeDeviationMm,
      title: 'Zaagtafel nauwkeurig ingesteld',
      message: `Parallelgeleider op ${fence} mm (norm 60 ±1 mm) en zaagbladhoogte op ${blade} mm (+${protrusionMm} mm boven het ${thickness} mm vuren). Klaar voor de Arbo-veiligheidscheck.`,
      norm: 'Maattolerantie ±1 mm',
    };
  }

  const issues = [];
  if (!fenceOk) {
    issues.push(
      `parallelgeleider staat op ${fence} mm (doel 60 mm ±1 mm voor de strookbreedte)`
    );
  }
  if (!bladeOk) {
    if (rawProtrusion > W5_SPECS.bladeOverhangMm + W5_SPECS.bladeToleranceMm + FP_EPS) {
      issues.push(
        `zaagblad steekt +${protrusionMm} mm boven het hout uit — ernstig terugslag- en snijgevaar (stel in op +5 mm = ${targetBlade} mm)`
      );
    } else {
      issues.push(
        `zaagbladhoogte (${blade} mm) is te laag voor ${thickness} mm dik vuren — kans op verbranden of niet doorzagen (doel ${targetBlade} mm)`
      );
    }
  }

  return {
    ok: false,
    fenceOk,
    bladeOk,
    protrusionMm,
    fenceDeviationMm,
    bladeDeviationMm,
    title: 'Machine-afstelling buiten norm',
    message: `Controleer de formaatzaag vóór het zagen: ${issues.join(' en ')}.`,
    norm: !bladeOk ? 'Arbo Machines · Zaagblad +5 mm' : 'Maattolerantie ±1 mm',
  };
}

export function evaluateSawSafety(rawOptions) {
  const opts = rawOptions && typeof rawOptions === 'object' ? rawOptions : {};
  const rivingKnife = Boolean(opts.rivingKnife);
  const guardLowered = Boolean(opts.guardLowered);
  const dustExtraction = Boolean(opts.dustExtraction);
  const pushStick = Boolean(opts.pushStick);
  const width = parseFiniteNumber(
    opts.stripWidthMm === undefined ? W5_SPECS.targetFenceMm : opts.stripWidthMm
  );

  if (!Number.isFinite(width) || width <= 0) {
    return {
      ok: false,
      pushStickRequired: true,
      missing: ['stripWidth'],
      title: 'Ongeldige strookbreedte',
      message: 'Controleer de ingestelde strookbreedte (mm) op de parallelgeleider vóór het zagen.',
      norm: 'Arbo Machines · <120 mm duwhout',
    };
  }

  const pushStickRequired = width < W5_SPECS.pushStickMaxWidthMm;

  const missing = [];
  if (!rivingKnife) missing.push('rivingKnife');
  if (!guardLowered) missing.push('guardLowered');
  if (!dustExtraction) missing.push('dustExtraction');
  if (pushStickRequired && !pushStick) missing.push('pushStick');

  if (missing.length === 0) {
    return {
      ok: true,
      pushStickRequired,
      missing,
      title: 'Veilige zaagsnede uitgevoerd',
      message:
        'Alle Arbo-beveiligingen staan goed: spouwmes (3–8 mm), beschermkap omlaag, stofafzuiging actief en duwhout bij strookbreedte < 120 mm. Zuivere 60 mm strook gezaagd!',
      norm: 'Arbo Machines · <120 mm duwhout',
    };
  }

  const labelMap = {
    rivingKnife: 'spouwmes (voorkomt klemmen en levensgevaarlijke terugslag)',
    guardLowered: 'beschermkap (schermt het draaiende zaagblad af)',
    dustExtraction: 'stofafzuiging (voorkomt inademing schadelijk houtstof)',
    pushStick: `duwhout (verplicht bij strookbreedte ${width} mm < 120 mm om vingers buiten het blad te houden)`,
  };

  return {
    ok: false,
    pushStickRequired,
    missing,
    title: 'Zagen geblokkeerd: Arbo-beveiliging ontbreekt',
    message: `Start nooit de formaatzaag zonder volledige beveiliging. Ontbrekend: ${missing.map((k) => labelMap[k]).join('; ')}.`,
    norm: 'Arbo Machines · Terugslagpreventie',
  };
}

export function evaluateJointAssembly(methodId) {
  if (methodId === 'half-lap-square') {
    return {
      ok: true,
      title: '90° halfhoutverbinding haaks samengesteld',
      message:
        'Stijl A en Regel B schuiven spanningsvrij in de uitsparing, zijn gecontroleerd op 90° met de winkelhaak en geklemd met een lijmklem zonder houtbeschadiging.',
      norm: 'Houtverbinding · 90°',
    };
  }
  if (methodId === 'butt-nail') {
    return {
      ok: false,
      title: 'Verkeerde verbindingsmethode: kops spijkeren',
      message:
        'Stomp kops spijkeren geeft nauwelijks uittreksterkte of vormvastheid en voldoet niet aan de werktekening voor een halfhoutverbinding.',
      norm: 'Houtverbinding · Constructief',
    };
  }
  if (methodId === 'hammer-no-square') {
    return {
      ok: false,
      title: 'Beschadiging door stalen hamer zonder haakscheck',
      message:
        'Met een stalen hamer sla je houtvezels stuk (indrukking) en zonder winkelhaakcontrole raakt de hoek uit het lood. Gebruik een rubber/houten hamer of klem en controleer 90°.',
      norm: 'Houtverbinding · Vakmanschap',
    };
  }
  return {
    ok: false,
    title: 'Onbekende montagemethode',
    message: 'Kies een schadevrije montagemethode met haakse 90°-controle voor de halfhoutverbinding.',
    norm: 'Houtverbinding · 90°',
  };
}

export function evaluateJointFit(offsetMm, maxGapMm = W5_SPECS.maxJointGapMm) {
  const raw = parseFiniteNumber(offsetMm);
  const limit = parseFiniteNumber(maxGapMm);
  if (!Number.isFinite(raw) || !Number.isFinite(limit) || limit < 0) {
    return {
      ok: false,
      gapMm: NaN,
      maxGapMm: limit,
      title: 'Ongeldige kiermeting',
      message: 'Meet de schouderpassing met de schuifmaat en stel bij tot de kier ≤ 1,0 mm bedraagt.',
      norm: 'Passing ≤ 1 mm',
    };
  }
  const ok = Math.abs(raw) <= limit + FP_EPS;
  const gapMm = Number(Math.abs(raw).toFixed(1));
  const gapStr = gapMm.toFixed(1).replace('.', ',');
  const limitStr = limit.toFixed(1).replace('.', ',');

  if (ok) {
    return {
      ok: true,
      gapMm,
      maxGapMm: limit,
      title: `Eindpassing goedgekeurd (${gapStr} mm ≤ ${limitStr} mm)`,
      message: `De 90° halfhoutverbinding sluit strak aan met ${gapStr} mm schouderkier (binnen de ≤ ${limitStr} mm Allround-norm). Optimale lijmnaad en maatvast werkstuk!`,
      norm: 'Passing ≤ 1 mm',
    };
  }
  return {
    ok: false,
    gapMm,
    maxGapMm: limit,
    title: `Schouderkier te groot (${gapStr} mm > ${limitStr} mm)`,
    message: `Een kier van ${gapStr} mm overschrijdt de maximale maattolerantie van ${limitStr} mm. Een te wijde naad verzwakt de lijmverbinding — stel de schouderpassing strakker af.`,
    norm: 'Passing ≤ 1 mm',
  };
}

/* ==========================================================================
 * Helpers & Procedural SVG Renderers
 * ========================================================================== */

function formatNl(num, decimals = 1) {
  return Number(num).toFixed(decimals).replace('.', ',');
}

function getActiveStepIndex(engine) {
  for (let i = 0; i < STEPS.length; i += 1) {
    if (!engine.isStepDone(STEPS[i].id)) return i;
  }
  return STEPS.length;
}

function getPhaseNumber(stepIdx) {
  if (stepIdx <= 1) return 1;
  if (stepIdx <= 3) return 2;
  return 3;
}

function renderLocalDefs() {
  return (
    `<defs id="wp-w5-defs">` +
    `<radialGradient id="wp-w5-blade-grad" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0%" stop-color="#F8FAFC"/>` +
    `<stop offset="68%" stop-color="#CBD5E1"/>` +
    `<stop offset="92%" stop-color="#94A3B8"/>` +
    `<stop offset="100%" stop-color="#475569"/>` +
    `</radialGradient>` +
    `<linearGradient id="wp-w5-guard-glass" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#BAE6FD" stop-opacity="0.72"/>` +
    `<stop offset="100%" stop-color="#38BDF8" stop-opacity="0.32"/>` +
    `</linearGradient>` +
    `<linearGradient id="wp-w5-bench-shadow" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#F8FAFC"/>` +
    `<stop offset="100%" stop-color="#E2E8F0"/>` +
    `</linearGradient>` +
    `<style>` +
    `.w5-spin { transform-origin: 276px 322px; animation: w5Spin 0.45s linear infinite; }` +
    `.w5-flow { animation: w5Pulse 1.1s ease-in-out infinite; }` +
    `@keyframes w5Spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }` +
    `@keyframes w5Pulse { 0%,100% { opacity: 0.45; } 50% { opacity: 1; } }` +
    `@media (prefers-reduced-motion: reduce) { .w5-spin, .w5-flow { animation: none !important; } }` +
    `</style>` +
    `</defs>`
  );
}

function renderSawBladePath(cx, cy, outerR, innerR, teeth = 24) {
  let d = '';
  for (let i = 0; i < teeth; i += 1) {
    const a1 = (Math.PI * 2 * i) / teeth;
    const a2 = a1 + (Math.PI * 2) / (teeth * 2.6);
    const a3 = a1 + (Math.PI * 2) / (teeth * 1.45);
    const x1 = cx + Math.cos(a1) * innerR;
    const y1 = cy + Math.sin(a1) * innerR;
    const x2 = cx + Math.cos(a2) * outerR;
    const y2 = cy + Math.sin(a2) * outerR;
    const x3 = cx + Math.cos(a3) * (innerR + 2);
    const y3 = cy + Math.sin(a3) * (innerR + 2);
    d += `${i === 0 ? 'M' : 'L'}${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} L${x3.toFixed(1)} ${y3.toFixed(1)} `;
  }
  return `${d}Z`;
}

function renderPhase1Scene(state, stepIdx) {
  const isStep1 = stepIdx === 0;
  const blueprintCard =
    `<g class="w5-blueprint">` +
    `<rect x="28" y="66" width="268" height="210" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.4" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="28" y="66" width="268" height="36" rx="12" fill="#1B1918"/>` +
    `<rect x="28" y="90" width="268" height="12" fill="#1B1918"/>` +
    `<rect x="28" y="99" width="268" height="3" fill="#ED1A3B"/>` +
    `<text x="44" y="88" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">WERKTEKENING · B1-K1-W5</text>` +
    `<text x="44" y="124" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="700">Hout: Vuren 44×69 mm (FSC)</text>` +
    `<text x="44" y="156" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="600">Afkortmaat: 420 mm (±1 mm)</text>` +
    `<text x="44" y="188" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="600">Strookbreedte: 60 mm (&lt;120)</text>` +
    `<text x="44" y="220" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="600">Zaagsnede (kerf): 3 mm</text>` +
    `<text x="44" y="252" fill="#1E40AF" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700">Geen knoest in verbinding</text>` +
    `</g>`;

  // Carpentry workbench base with front steel vise & leg frame
  const benchGraphic =
    `<g class="w5-bench">` +
    `<rect x="28" y="388" width="268" height="72" rx="10" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.2"/>` +
    `<rect x="44" y="400" width="236" height="16" rx="4" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1"/>` +
    `<rect x="54" y="416" width="16" height="36" rx="2" fill="url(#wp-wood-vuren-v)" stroke="#92400E" stroke-width="1"/>` +
    `<rect x="250" y="416" width="16" height="36" rx="2" fill="url(#wp-wood-vuren-v)" stroke="#92400E" stroke-width="1"/>` +
    `<rect x="70" y="434" width="180" height="8" fill="#B45309" opacity="0.65"/>` +
    `<rect x="86" y="408" width="54" height="14" rx="3" fill="url(#wp-grad-steel-dark)"/>` +
    `<circle cx="113" cy="415" r="4" fill="url(#wp-grad-brass)"/>` +
    `<line x1="94" y1="415" x2="132" y2="415" stroke="#F8FAFC" stroke-width="1.6"/>` +
    `<path d="M170 400 L226 400 L226 410 L182 410 L182 436 L170 436 Z" fill="url(#wp-grad-brass)" stroke="#92400E" stroke-width="0.9"/>` +
    `<path d="M182 403 L224 403 L224 408 L182 408 Z" fill="url(#wp-grad-steel)"/>` +
    `<polygon points="240,404 268,404 274,407 268,410 240,410" fill="#ED1A3B" stroke="#991B1B" stroke-width="0.8"/>` +
    `<polygon points="268,404 274,407 268,410" fill="#FDE68A"/>` +
    `</g>`;

  if (isStep1) {
    const beamRows = [
      { beam: TIMBER_STOCK[0], y: 102, tone: 'warn', testid: 'w5-svg-beam-a' },
      { beam: TIMBER_STOCK[1], y: 192, tone: 'ok', testid: 'w5-svg-beam-b' },
      { beam: TIMBER_STOCK[2], y: 282, tone: 'danger', testid: 'w5-svg-beam-c' },
    ];

    const rackBody =
      `<rect x="320" y="66" width="572" height="394" rx="14" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.4" filter="url(#wp-shadow-sm)"/>` +
      `<rect x="328" y="94" width="10" height="354" rx="3" fill="url(#wp-grad-steel-dark)"/>` +
      `<rect x="874" y="94" width="10" height="354" rx="3" fill="url(#wp-grad-steel-dark)"/>` +
      `<circle cx="333" cy="112" r="2.5" fill="#94A3B8"/><circle cx="333" cy="202" r="2.5" fill="#94A3B8"/><circle cx="333" cy="292" r="2.5" fill="#94A3B8"/>` +
      `<circle cx="879" cy="112" r="2.5" fill="#94A3B8"/><circle cx="879" cy="202" r="2.5" fill="#94A3B8"/><circle cx="879" cy="292" r="2.5" fill="#94A3B8"/>` +
      renderPillLabel({
        x: 606,
        y: 82,
        text: 'HOUTREK · KIES 44×69 MM BALK',
        tone: 'dark',
        fontSize: 11.5,
        maxWidth: 280,
      });

    const beamTargets = beamRows
      .map(({ beam, y, tone, testid }) => {
        const isFaultFlash = state.lastWrongId === beam.id;
        let defectArt = '';
        if (beam.hasKnotInJoint) {
          defectArt =
            `<rect x="610" y="${y + 12}" width="92" height="58" rx="4" fill="none" stroke="#ED1A3B" stroke-width="1.4" stroke-dasharray="4 3"/>` +
            `<ellipse cx="656" cy="${y + 42}" rx="20" ry="13" fill="#451A03" stroke="#1C1917" stroke-width="1.6"/>` +
            `<ellipse cx="656" cy="${y + 42}" rx="12" ry="7" fill="#78350F"/>` +
            `<path d="M638 ${y + 38} L628 ${y + 34} M674 ${y + 45} L686 ${y + 49} M654 ${y + 29} L658 ${y + 20}" stroke="#451A03" stroke-width="1.2"/>`;
        } else if (beam.hasEndSplit) {
          defectArt =
            `<path d="M872 ${y + 30} L836 ${y + 40} L816 ${y + 35} L784 ${y + 46}" fill="none" stroke="#451A03" stroke-width="2.2" stroke-linecap="round"/>` +
            `<path d="M872 ${y + 52} L844 ${y + 46} L820 ${y + 55}" fill="none" stroke="#78350F" stroke-width="1.5" stroke-linecap="round"/>`;
        } else {
          defectArt =
            `<path d="M598 ${y + 30} Q656 ${y + 26} 718 ${y + 30} M598 ${y + 50} Q656 ${y + 54} 718 ${y + 50}" fill="none" stroke="#92400E" stroke-width="1.1" opacity="0.5"/>` +
            `<circle cx="656" cy="${y + 42}" r="14" fill="#DCFCE7" stroke="#15803D" stroke-width="1.6"/>` +
            `<path d="M649 ${y + 42} L654 ${y + 47} L664 ${y + 36}" fill="none" stroke="#15803D" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
        }

        const content =
          `<rect x="336" y="${y}" width="540" height="82" rx="10" fill="url(#wp-wood-vuren)" stroke="${isFaultFlash ? '#DC2626' : '#92400E'}" stroke-width="${isFaultFlash ? 2.6 : 1.6}" filter="url(#wp-shadow-sm)"/>` +
          `<rect x="336" y="${y + 68}" width="540" height="14" rx="4" fill="#78350F" opacity="0.18"/>` +
          `<rect x="344" y="${y + 8}" width="234" height="64" rx="7" fill="#FFFFFF" fill-opacity="0.90" stroke="#E2E5EA" stroke-width="1"/>` +
          defectArt +
          `<text x="356" y="${y + 30}" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">${escapeSvgText(`${beam.code} · Vuren ${beam.dimensions}`)}</text>` +
          `<text x="356" y="${y + 58}" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">${escapeSvgText(beam.subNote)}</text>` +
          renderPillLabel({
            x: 862,
            y: y + 41,
            text: beam.badge,
            tone,
            anchor: 'end',
            fontSize: 11,
            maxWidth: 136,
          });

        return renderHitTarget({
          x: 336,
          y,
          width: 540,
          height: 82,
          minHit: 84,
          label: beam.shortLabel,
          active: false,
          content,
          dataAttrs: {
            testid,
            'wp-action': `select-${beam.id}`,
          },
        });
      })
      .join('');

    const bottomDim = renderDimensionLine({
      x1: 48,
      y1: 492,
      x2: 872,
      y2: 492,
      label: 'Aftekenbank · Kies eerst de foutvrije FSC-balk',
      tone: 'light',
      maxWidth: 360,
    });

    return blueprintCard + benchGraphic + rackBody + beamTargets + bottomDim;
  }

  // Step 2: Marking bench with try-square, pencil, 420 mm dimension & 3 clickable kerf zones
  const kerfCards = [
    {
      id: 'keeper',
      x: 336,
      title: 'Werkstukzijde',
      sub: '417 mm (−3 mm)',
      aria: 'Zaagsnede op werkstukzijde plaatsen (blijft 417 mm)',
      testid: 'w5-svg-kerf-keeper',
    },
    {
      id: 'center',
      x: 526,
      title: 'Op potloodlijn',
      sub: '418,5 mm (−1,5)',
      aria: 'Zaag midden over potloodlijn plaatsen (blijft 418,5 mm)',
      testid: 'w5-svg-kerf-center',
    },
    {
      id: 'waste',
      x: 716,
      title: 'Afvalzijde (X)',
      sub: 'Exact 420 mm',
      aria: 'Afvalzijde (X) rechts van lijn markeren voor exact 420 mm',
      testid: 'w5-svg-kerf-waste',
    },
  ];

  const markingBench =
    `<rect x="320" y="66" width="572" height="446" rx="14" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.4" filter="url(#wp-shadow-sm)"/>` +
    renderPillLabel({
      x: 606,
      y: 84,
      text: 'BALK B GEKOZEN · TEKEN 420 MM AF',
      tone: 'ok',
      fontSize: 11.5,
      maxWidth: 300,
    }) +
    renderDimensionLine({
      x1: 356,
      y1: 146,
      x2: 636,
      y2: 146,
      label: '420 mm zuiver',
      tone: 'light',
      maxWidth: 150,
    }) +
    renderPillLabel({
      x: 780,
      y: 146,
      text: 'Kerf = 3 mm',
      tone: 'red',
      fontSize: 11,
      maxWidth: 136,
    }) +
    // Clamped timber beam
    `<rect x="356" y="198" width="496" height="84" rx="6" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.8" filter="url(#wp-shadow-sm)"/>` +
    // Brass & steel bench clamps
    `<rect x="344" y="216" width="14" height="48" rx="3" fill="url(#wp-grad-steel-dark)"/>` +
    `<rect x="850" y="216" width="14" height="48" rx="3" fill="url(#wp-grad-steel-dark)"/>` +
    // Try-square seated flush on top edge of beam at x=636
    `<rect x="576" y="182" width="70" height="18" rx="3" fill="url(#wp-grad-brass)" stroke="#92400E" stroke-width="1.1"/>` +
    `<rect x="626" y="182" width="10" height="120" rx="1.5" fill="url(#wp-grad-steel)" stroke="#475569" stroke-width="1.1"/>` +
    // Pencil line at x=636
    `<line x1="636" y1="196" x2="636" y2="286" stroke="#1B1918" stroke-width="2.2"/>` +
    // 3 mm kerf highlight band on waste side
    `<rect x="637" y="198" width="14" height="84" fill="#ED1A3B" fill-opacity="0.22" stroke="#ED1A3B" stroke-width="1.2" stroke-dasharray="4 3"/>` +
    // Bold vector X on waste side (no overlapping text)
    `<path d="M686 222 L722 258 M722 222 L686 258" stroke="#ED1A3B" stroke-width="5" stroke-linecap="round"/>` +
    // Carpenter's red pencil angled beside line
    `<polygon points="642,272 674,254 680,264 648,282" fill="#ED1A3B" stroke="#991B1B" stroke-width="1"/>` +
    `<polygon points="636,280 642,272 648,282" fill="#FDE68A"/>` +
    `<circle cx="636" cy="280" r="2" fill="#1B1918"/>` +
    kerfCards
      .map((card) => {
        const wrong = state.lastWrongId === card.id;
        const cardMarkup =
          `<rect x="${card.x}" y="336" width="172" height="88" rx="10" fill="${wrong ? '#FEE2E2' : '#F8FAFC'}" stroke="${wrong ? '#DC2626' : '#CBD2DC'}" stroke-width="${wrong ? 2.2 : 1.4}" filter="url(#wp-shadow-sm)"/>` +
          `<text x="${card.x + 86}" y="366" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">${escapeSvgText(card.title)}</text>` +
          `<text x="${card.x + 86}" y="398" text-anchor="middle" fill="${wrong ? '#991B1B' : '#57534E'}" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700">${escapeSvgText(card.sub)}</text>`;
        return renderHitTarget({
          x: card.x,
          y: 336,
          width: 172,
          height: 88,
          minHit: 84,
          label: card.aria,
          active: false,
          content: cardMarkup,
          dataAttrs: {
            testid: card.testid,
            'wp-action': `kerf-${card.id}`,
          },
        });
      })
      .join('') +
    renderPillLabel({
      x: 606,
      y: 478,
      text: 'Zaag langs de afvalzijde (X) zodat 420 mm zuiver blijft',
      tone: 'dark',
      fontSize: 11.5,
      maxWidth: 480,
    });

  return blueprintCard + benchGraphic + markingBench;
}

function renderPhase2Scene(state, stepIdx) {
  const cal = evaluateSawCalibration({
    fenceMm: state.fenceMm,
    bladeHeightMm: state.bladeHeightMm,
  });
  const isStep4 = stepIdx === 3;
  const safeCount =
    (state.rivingKnife ? 1 : 0) +
    (state.guardLowered ? 1 : 0) +
    (state.dustExtraction ? 1 : 0) +
    (state.pushStick ? 1 : 0);

  // Blade geometry: table surface at y=300; workpiece 44 mm = 56px tall (y=244..300)
  // Blade height 34..64 mm maps top of blade from y=257 (low) up to y=214 (high)
  const bladePxPerMm = 56 / 44;
  const bladeTopY = 300 - state.bladeHeightMm * bladePxPerMm;
  const bladeCy = bladeTopY + 72;
  const bladePath = renderSawBladePath(276, bladeCy, 72, 62, 24);

  // Fence position: 30..90 mm maps to x=336..546
  const fenceX = 336 + ((state.fenceMm - 30) / 60) * 210;
  const diffSign = cal.protrusionMm >= 0 ? '+' : '';
  const fenceExact = state.fenceMm === W5_SPECS.targetFenceMm;
  const bladeExact = state.bladeHeightMm === W5_SPECS.targetBladeHeightMm;

  const missingSet = new Set(state.missingFlash || []);

  // Main machine housing & cross-section stage (left x:28..618)
  const machineFrame =
    `<rect x="28" y="66" width="590" height="446" rx="14" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.4" filter="url(#wp-shadow-sm)"/>` +
    renderPillLabel({
      x: 322,
      y: 84,
      text: 'Formaatzaag · Balk 44×69 mm',
      tone: 'dark',
      fontSize: 11.5,
      maxWidth: 320,
    }) +
    // Clip area for saw blade emerging from table slot
    `<clipPath id="w5-blade-clip"><rect x="190" y="130" width="174" height="170"/></clipPath>` +
    `<g clip-path="url(#w5-blade-clip)">` +
    `<g class="${state.sawAnimated ? 'w5-spin' : ''}">` +
    `<path d="${bladePath}" fill="url(#wp-w5-blade-grad)" stroke="#334155" stroke-width="1.2"/>` +
    `<circle cx="276" cy="${bladeCy.toFixed(1)}" r="22" fill="url(#wp-grad-steel-dark)" stroke="#94A3B8" stroke-width="1.5"/>` +
    `<circle cx="276" cy="${bladeCy.toFixed(1)}" r="8" fill="#F8FAFC"/>` +
    `</g>` +
    `</g>` +
    // Timber cross-section (44 mm tall = y=244..300) resting against parallel fence
    `<rect x="284" y="244" width="${Math.max(48, fenceX - 284).toFixed(1)}" height="56" rx="3" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.6"/>` +
    `<rect x="220" y="244" width="52" height="56" rx="3" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.4" opacity="0.72"/>` +
    // Saw kerf slot
    `<rect x="273" y="244" width="6" height="56" fill="#1B1918" opacity="0.55"/>` +
    // Overhang guide dashed line at top of timber (y=244)
    `<line x1="212" y1="244" x2="342" y2="244" stroke="#ED1A3B" stroke-width="1.2" stroke-dasharray="4 3"/>` +
    // Cast iron saw table top (y=300..324)
    `<rect x="44" y="300" width="558" height="24" rx="4" fill="url(#wp-grad-steel)" stroke="#475569" stroke-width="1.4"/>` +
    `<rect x="266" y="300" width="20" height="8" fill="#ED1A3B"/>` +
    // Anodized front ruler rail (y=324..338)
    `<rect x="44" y="324" width="558" height="14" rx="2" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1"/>` +
    Array.from({ length: 15 }, (_, idx) => {
      const tx = 276 + idx * 19.3;
      const major = idx % 3 === 0;
      return `<line x1="${tx.toFixed(1)}" y1="324" x2="${tx.toFixed(1)}" y2="${major ? 336 : 331}" stroke="#1B1918" stroke-width="${major ? 1.3 : 0.9}"/>`;
    }).join('') +
    // Sliding aluminum parallel fence at fenceX
    `<g class="w5-fence">` +
    `<rect x="${fenceX.toFixed(1)}" y="218" width="18" height="82" rx="3" fill="url(#wp-grad-steel-dark)" stroke="#1B1918" stroke-width="1.3"/>` +
    `<rect x="${(fenceX + 18).toFixed(1)}" y="274" width="28" height="26" rx="4" fill="#334155" stroke="#1B1918" stroke-width="1.2"/>` +
    `<rect x="${(fenceX + 24).toFixed(1)}" y="256" width="14" height="18" rx="3" fill="#ED1A3B"/>` +
    `<circle cx="${(fenceX + 31).toFixed(1)}" cy="262" r="4" fill="#FFFFFF"/>` +
    `</g>` +
    // Machine cabinet body below table
    `<rect x="190" y="338" width="264" height="164" rx="10" fill="#1B1918" stroke="#3F3B38" stroke-width="1.5"/>` +
    `<rect x="190" y="346" width="264" height="5" fill="#ED1A3B"/>` +
    `<rect x="206" y="420" width="232" height="68" rx="8" fill="#292524" stroke="#44403C" stroke-width="1"/>` +
    `<circle cx="242" cy="454" r="14" fill="#FACC15" stroke="#CA8A04" stroke-width="1.4"/>` +
    `<circle cx="242" cy="454" r="9" fill="#ED1A3B"/>`;

  // Riving knife visual (curved steel fin behind blade)
  const rivingKnifeArt = state.rivingKnife
    ? `<path d="M226 298 Q210 250 236 218 L245 224 Q224 252 238 298 Z" fill="url(#wp-grad-steel)" stroke="#15803D" stroke-width="1.8"/>`
    : `<path d="M226 298 Q210 250 236 218 L245 224 Q224 252 238 298 Z" fill="none" stroke="${missingSet.has('rivingKnife') ? '#DC2626' : '#94A3B8'}" stroke-width="1.8" stroke-dasharray="4 3"/>`;

  // Overhead polycarbonate guard hood
  const guardY = state.guardLowered ? 204 : 136;
  const guardArt =
    `<line x1="238" y1="150" x2="322" y2="${guardY}" stroke="#475569" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M242 ${guardY + 26} Q246 ${guardY} 276 ${guardY} L344 ${guardY} Q364 ${guardY} 364 ${guardY + 26} Z" fill="url(#wp-w5-guard-glass)" stroke="${state.guardLowered ? '#15803D' : missingSet.has('guardLowered') ? '#DC2626' : '#0284C7'}" stroke-width="2"/>`;

  // Corrugated dust hose (left bottom)
  const dustArt =
    `<path d="M190 456 C140 456 122 436 122 396 C122 362 96 352 68 352" fill="none" stroke="${state.dustExtraction ? '#15803D' : missingSet.has('dustExtraction') ? '#DC2626' : '#64748B'}" stroke-width="16" stroke-linecap="round"/>` +
    `<path d="M190 456 C140 456 122 436 122 396 C122 362 96 352 68 352" fill="none" stroke="#FFFFFF" stroke-width="12" stroke-dasharray="4 6" opacity="0.28"/>` +
    (state.dustExtraction
      ? `<path class="w5-flow" d="M160 456 L146 450 M160 456 L146 462 M122 406 L116 392 M122 406 L128 392" stroke="#86EFAC" stroke-width="2.4" stroke-linecap="round"/>`
      : '');

  // Ergonomic yellow/red wooden push-stick (right bottom)
  const pushStickArt =
    `<path d="M484 446 L562 426 L574 436 L516 452 L516 462 L480 462 Z" fill="${state.pushStick ? '#FACC15' : '#E2E8F0'}" stroke="${state.pushStick ? '#15803D' : missingSet.has('pushStick') ? '#DC2626' : '#64748B'}" stroke-width="1.8"/>` +
    `<rect x="540" y="424" width="22" height="10" rx="3" fill="${state.pushStick ? '#ED1A3B' : '#94A3B8'}" transform="rotate(-14 551 429)"/>`;

  // Interactive SVG hotspots (active during Step 4 safety stage; clickable info/toggle)
  const guardHotspot = renderHitTarget({
    x: 236,
    y: 108,
    width: 172,
    height: 84,
    minHit: 84,
    label: `Beschermkap ${state.guardLowered ? 'omlaag (aan)' : 'omhoog (uit)'}`,
    active: false,
    done: state.guardLowered,
    disabled: !isStep4,
    showRing: isStep4,
    content: renderPillLabel({
      x: 322,
      y: 124,
      text: state.guardLowered ? 'Beschermkap: AAN' : 'Beschermkap: UIT',
      tone: state.guardLowered ? 'ok' : missingSet.has('guardLowered') ? 'danger' : 'warn',
      fontSize: 11,
      maxWidth: 164,
    }),
    dataAttrs: {
      testid: 'w5-svg-guard',
      'wp-action': 'toggle-guard',
    },
  });

  const knifeHotspot = renderHitTarget({
    x: 42,
    y: 168,
    width: 164,
    height: 84,
    minHit: 84,
    label: `Spouwmes ${state.rivingKnife ? 'gemonteerd' : 'ontbreekt'}`,
    active: false,
    done: state.rivingKnife,
    disabled: !isStep4,
    showRing: isStep4,
    content: renderPillLabel({
      x: 124,
      y: 194,
      text: state.rivingKnife ? 'Spouwmes: OK' : 'Spouwmes: UIT',
      tone: state.rivingKnife ? 'ok' : missingSet.has('rivingKnife') ? 'danger' : 'warn',
      fontSize: 11,
      maxWidth: 152,
    }),
    dataAttrs: {
      testid: 'w5-svg-riving-knife',
      'wp-action': 'toggle-riving-knife',
    },
  });

  const dustHotspot = renderHitTarget({
    x: 36,
    y: 416,
    width: 168,
    height: 86,
    minHit: 84,
    label: `Stofafzuiging ${state.dustExtraction ? 'aan' : 'uit'}`,
    active: false,
    done: state.dustExtraction,
    disabled: !isStep4,
    showRing: isStep4,
    content: renderPillLabel({
      x: 120,
      y: 484,
      text: state.dustExtraction ? 'Afzuiging: AAN' : 'Afzuiging: UIT',
      tone: state.dustExtraction ? 'ok' : missingSet.has('dustExtraction') ? 'danger' : 'warn',
      fontSize: 11,
      maxWidth: 158,
    }),
    dataAttrs: {
      testid: 'w5-svg-dust',
      'wp-action': 'toggle-dust',
    },
  });

  const pushHotspot = renderHitTarget({
    x: 448,
    y: 416,
    width: 164,
    height: 86,
    minHit: 84,
    label: `Duwhout ${state.pushStick ? 'gereed' : 'pakken'}`,
    active: false,
    done: state.pushStick,
    disabled: !isStep4,
    showRing: isStep4,
    content: renderPillLabel({
      x: 530,
      y: 484,
      text: state.pushStick ? 'Duwhout: GEREED' : 'Duwhout: UIT',
      tone: state.pushStick ? 'ok' : missingSet.has('pushStick') ? 'danger' : 'warn',
      fontSize: 11,
      maxWidth: 158,
    }),
    dataAttrs: {
      testid: 'w5-svg-push-stick',
      'wp-action': 'toggle-push-stick',
    },
  });

  // Left blade height pill (y=276, 82 units below spouwmes pill y=194!)
  const bladePill = renderPillLabel({
    x: 40,
    y: 276,
    text: `Blad: ${state.bladeHeightMm} mm (${diffSign}${cal.protrusionMm})`,
    tone: cal.bladeOk ? 'ok' : 'warn',
    anchor: 'start',
    fontSize: 11,
    maxWidth: 170,
  });

  // Live parallel fence dimension line (y=360) + ruler endpoints below (y=396, Δy=36!)
  const fenceDim =
    renderDimensionLine({
      x1: 276,
      y1: 360,
      x2: fenceX,
      y2: 360,
      label: `${state.fenceMm} mm`,
      tone: cal.fenceOk ? 'ok' : 'warn',
      maxWidth: 92,
    }) +
    `<text x="276" y="396" text-anchor="middle" fill="#E2E8F0" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700" style="font-variant-numeric: tabular-nums">30 mm</text>` +
    `<text x="546" y="396" text-anchor="middle" fill="#475569" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700" style="font-variant-numeric: tabular-nums">90 mm</text>` +
    renderPillLabel({
      x: 344,
      y: 454,
      text: 'NOODSTOP · 400V',
      tone: 'dark',
      fontSize: 10.5,
      maxWidth: 146,
    });

  // Right Telemetry Card (x: 640..892, y: 66..512)
  const fenceStatusClass = cal.fenceOk ? (fenceExact ? 'is-ok is-aligned' : 'is-ok') : 'is-warn';
  const bladeStatusClass = cal.bladeOk ? (bladeExact ? 'is-ok is-aligned' : 'is-ok') : 'is-warn';
  const fenceStatusText = cal.fenceOk ? `${state.fenceMm} mm · In norm` : 'Stel in op 60 mm';
  const bladeStatusText = cal.bladeOk
    ? `${state.bladeHeightMm} mm (+${cal.protrusionMm} mm) · Veilig`
    : 'Stel in op +5 mm (49 mm)';

  const telemetryCard =
    `<g class="w5-telemetry">` +
    `<rect x="640" y="66" width="252" height="446" rx="14" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.4" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="640" y="66" width="252" height="36" rx="14" fill="#1B1918"/>` +
    `<rect x="640" y="90" width="252" height="12" fill="#1B1918"/>` +
    `<rect x="640" y="99" width="252" height="3" fill="#ED1A3B"/>` +
    `<text x="656" y="88" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">MACHINE-CONTROLE</text>` +
    // Fence telemetry block
    `<text x="656" y="132" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="700">Parallelgeleider</text>` +
    `<text x="876" y="132" text-anchor="end" fill="${cal.fenceOk ? '#15803D' : '#92400E'}" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800" style="font-variant-numeric: tabular-nums">${state.fenceMm} mm</text>` +
    `<text x="656" y="160" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">Doel: 60 mm (±1 mm)</text>` +
    `<g class="${fenceStatusClass}" data-status="${cal.fenceOk ? 'ok' : 'warn'}">` +
    renderPillLabel({
      x: 766,
      y: 192,
      text: fenceStatusText,
      tone: cal.fenceOk ? 'ok' : 'warn',
      fontSize: 11,
      maxWidth: 224,
    }) +
    `</g>` +
    `<line x1="656" y1="216" x2="876" y2="216" stroke="#E2E5EA" stroke-width="1"/>` +
    // Blade telemetry block
    `<text x="656" y="242" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="700">Zaagbladhoogte</text>` +
    `<text x="876" y="242" text-anchor="end" fill="${cal.bladeOk ? '#15803D' : '#92400E'}" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800" style="font-variant-numeric: tabular-nums">${state.bladeHeightMm} mm</text>` +
    `<text x="656" y="270" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">44 mm + 5 mm = 49 mm</text>` +
    `<g class="${bladeStatusClass}" data-status="${cal.bladeOk ? 'ok' : 'warn'}">` +
    renderPillLabel({
      x: 766,
      y: 302,
      text: bladeStatusText,
      tone: cal.bladeOk ? 'ok' : 'warn',
      fontSize: 11,
      maxWidth: 224,
    }) +
    `</g>` +
    `<line x1="656" y1="328" x2="876" y2="328" stroke="#E2E5EA" stroke-width="1"/>` +
    // Arbo safety list
    `<text x="656" y="354" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">Arbo-veiligheid (${safeCount}/4)</text>` +
    `<text x="656" y="386" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600">Spouwmes (3–8 mm)</text>` +
    `<text x="876" y="386" text-anchor="end" fill="${state.rivingKnife ? '#15803D' : '#DC2626'}" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">${state.rivingKnife ? 'OK' : 'UIT'}</text>` +
    `<text x="656" y="416" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600">Beschermkap</text>` +
    `<text x="876" y="416" text-anchor="end" fill="${state.guardLowered ? '#15803D' : '#DC2626'}" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">${state.guardLowered ? 'OK' : 'UIT'}</text>` +
    `<text x="656" y="446" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600">Stofafzuiging</text>` +
    `<text x="876" y="446" text-anchor="end" fill="${state.dustExtraction ? '#15803D' : '#DC2626'}" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">${state.dustExtraction ? 'OK' : 'UIT'}</text>` +
    `<text x="656" y="476" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600">Duwhout (&lt;120 mm)</text>` +
    `<text x="876" y="476" text-anchor="end" fill="${state.pushStick ? '#15803D' : '#DC2626'}" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">${state.pushStick ? 'OK' : 'UIT'}</text>` +
    `</g>`;

  return (
    machineFrame +
    rivingKnifeArt +
    guardArt +
    dustArt +
    pushStickArt +
    bladePill +
    fenceDim +
    guardHotspot +
    knifeHotspot +
    dustHotspot +
    pushHotspot +
    telemetryCard
  );
}

function renderPhase3Scene(state, stepIdx) {
  const assembled = stepIdx >= 5;
  const fitEval = evaluateJointFit(state.jointOffsetMm);
  const gapMm = Number.isFinite(fitEval.gapMm) ? fitEval.gapMm : 2.0;
  const gapStr = formatNl(gapMm, 1);
  const exactFit = gapMm === 0;
  // Visual shift of horizontal Regel B relative to Stijl A shoulder
  const regelShiftX = assembled ? Math.round(state.jointOffsetMm * 14) : 72;
  const jawGapPx = Math.round(gapMm * 24);

  const leftStage =
    `<rect x="28" y="66" width="552" height="446" rx="14" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.4" filter="url(#wp-shadow-sm)"/>` +
    renderPillLabel({
      x: 304,
      y: 84,
      text: '90° Halfhoutverbinding · Zoom',
      tone: 'dark',
      fontSize: 12,
      maxWidth: 340,
    }) +
    // Vertical Stijl A
    `<rect x="142" y="132" width="96" height="314" rx="4" fill="url(#wp-wood-vuren-v)" stroke="#92400E" stroke-width="1.8" filter="url(#wp-shadow-sm)"/>` +
    // Routed half-lap pocket on Stijl A
    `<rect x="142" y="132" width="96" height="84" fill="#D97706" fill-opacity="0.28" stroke="#92400E" stroke-width="1.4" stroke-dasharray="4 3"/>` +
    // Horizontal Regel B (slides into pocket once assembled)
    `<g transform="translate(${regelShiftX}, 0)">` +
    `<rect x="142" y="132" width="356" height="84" rx="4" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.8" filter="url(#wp-shadow-sm)"/>` +
    `<line x1="238" y1="132" x2="238" y2="216" stroke="#78350F" stroke-width="1.4" stroke-dasharray="3 3"/>` +
    `</g>` +
    // Visible shoulder gap highlight when assembled & gap > 0
    (assembled && gapMm > 0
      ? `<rect x="${regelShiftX > 0 ? 142 : 238 + regelShiftX}" y="132" width="${Math.abs(regelShiftX)}" height="84" fill="${fitEval.ok ? '#15803D' : '#DC2626'}" fill-opacity="0.34"/>`
      : '') +
    // Brass 90° Try-Square seated in inner corner (x=238, y=216)
    `<path d="M238 216 L362 216 L362 232 L254 232 L254 342 L238 342 Z" fill="url(#wp-grad-steel)" stroke="#475569" stroke-width="1.3" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="238" y="216" width="20" height="126" rx="2" fill="url(#wp-grad-brass)" stroke="#92400E" stroke-width="1.1"/>` +
    `<circle cx="248" cy="236" r="3" fill="#78350F"/><circle cx="248" cy="278" r="3" fill="#78350F"/><circle cx="248" cy="320" r="3" fill="#78350F"/>` +
    // F-clamp when assembled
    (assembled
      ? `<g class="w5-clamp">` +
        `<rect x="112" y="114" width="14" height="126" rx="3" fill="url(#wp-grad-steel-dark)"/>` +
        `<rect x="112" y="114" width="56" height="16" rx="3" fill="#ED1A3B" stroke="#991B1B" stroke-width="1"/>` +
        `<rect x="112" y="220" width="56" height="16" rx="3" fill="#ED1A3B" stroke="#991B1B" stroke-width="1"/>` +
        `<rect x="150" y="236" width="10" height="32" rx="4" fill="#1B1918"/>` +
        `</g>`
      : renderHitTarget({
          x: 152,
          y: 132,
          width: 240,
          height: 88,
          minHit: 84,
          label: 'Halfhoutverbinding haaks (90°) in elkaar schuiven en klemmen',
          active: false,
          content: `<rect x="152" y="132" width="240" height="88" rx="6" fill="transparent"/>`,
          dataAttrs: {
            testid: 'w5-svg-joint-assemble',
            'wp-action': 'assemble-half-lap',
          },
        })) +
    // Non-overlapping pills inside left stage
    renderPillLabel({
      x: 190,
      y: 406,
      text: 'Stijl A',
      tone: 'wood',
      fontSize: 11,
      maxWidth: 92,
    }) +
    renderPillLabel({
      x: 422,
      y: 174,
      text: 'Regel B',
      tone: 'wood',
      fontSize: 11,
      maxWidth: 100,
    }) +
    renderPillLabel({
      x: 378,
      y: 316,
      text: assembled ? '90,0° Haaks ✓' : 'Nog samenstellen',
      tone: assembled ? 'ok' : 'warn',
      fontSize: 11.5,
      maxWidth: 156,
    }) +
    renderPillLabel({
      x: 304,
      y: 478,
      text: assembled
        ? `Schouderkier: ${gapStr} mm (norm ≤ 1,0 mm)`
        : 'Kies de juiste haakse 90° verbindingsmethode',
      tone: assembled ? (fitEval.ok ? 'ok' : 'warn') : 'dark',
      fontSize: 11.5,
      maxWidth: 380,
    });

  // Right Caliper & Quality Panel (x: 604..892, y: 66..512)
  const fitClass = fitEval.ok ? (exactFit ? 'is-ok is-aligned' : 'is-ok') : 'is-warn';
  const fitPillText = exactFit
    ? '0,0 mm · Passend (≤ 1 mm)'
    : fitEval.ok
      ? `${gapStr} mm · In norm (Passend)`
      : `${gapStr} mm · Kier > 1,0 mm`;

  const rightPanel =
    `<g class="w5-caliper-panel">` +
    `<rect x="604" y="66" width="288" height="446" rx="14" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.4" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="604" y="66" width="288" height="36" rx="14" fill="#1B1918"/>` +
    `<rect x="604" y="90" width="288" height="12" fill="#1B1918"/>` +
    `<rect x="604" y="99" width="288" height="3" fill="#ED1A3B"/>` +
    `<text x="620" y="88" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">PASSING &amp; SCHUIFMAAT</text>` +
    // Vernier caliper illustration (y: 124..226)
    `<rect x="624" y="142" width="248" height="16" rx="3" fill="url(#wp-grad-steel)" stroke="#475569" stroke-width="1.1"/>` +
    // Fixed jaw
    `<path d="M636 142 L636 218 L652 204 L652 142 Z" fill="url(#wp-grad-steel-dark)"/>` +
    // Movable jaw shifting live with gapMm
    `<path d="M${654 + jawGapPx} 142 L${654 + jawGapPx} 218 L${670 + jawGapPx} 204 L${670 + jawGapPx} 142 Z" fill="url(#wp-grad-steel-dark)"/>` +
    // Digital LCD module on caliper
    `<rect x="704" y="156" width="128" height="38" rx="6" fill="#1B1918" stroke="#475569" stroke-width="1.4"/>` +
    `<rect x="712" y="162" width="112" height="26" rx="4" fill="#0F172A"/>` +
    `<text x="768" y="180" text-anchor="middle" fill="${fitEval.ok ? '#4ADE80' : '#FBBF24'}" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="800" style="font-variant-numeric: tabular-nums">${gapStr} mm</text>` +
    // Live gap gauge
    `<g class="${fitClass}" data-status="${fitEval.ok ? 'ok' : 'warn'}">` +
    renderGauge({
      x: 620,
      y: 244,
      width: 256,
      value: gapMm,
      max: 3.0,
      unit: 'mm',
      label: 'Kierbreedte',
      warnThreshold: 1.05,
      dangerThreshold: 1.5,
    }) +
    renderPillLabel({
      x: 748,
      y: 336,
      text: fitPillText,
      tone: fitEval.ok ? 'ok' : 'warn',
      fontSize: 11.5,
      maxWidth: 250,
    }) +
    `</g>` +
    `<line x1="620" y1="366" x2="876" y2="366" stroke="#E2E5EA" stroke-width="1"/>` +
    `<text x="620" y="396" fill="#15803D" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700">✓ Hout: FSC Vuren 44×69 mm</text>` +
    `<text x="620" y="426" fill="#15803D" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700">✓ Aftekenen: 3 mm afvalzijde (X)</text>` +
    `<text x="620" y="456" fill="#15803D" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700">✓ Zaagtafel: 60 mm / 49 mm</text>` +
    `<text x="620" y="486" fill="${stepIdx >= 6 ? '#15803D' : '#57534E'}" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700">${stepIdx >= 6 ? '✓' : '○'} Eindpassing: 90° · ≤ 1,0 mm</text>` +
    `</g>`;

  return leftStage + rightPanel;
}

function renderStageSvg(engine, state) {
  const stepIdx = getActiveStepIndex(engine);
  const phase = getPhaseNumber(stepIdx);
  const doneCount = engine.getProgress().done;
  const phaseTitles = {
    1: 'Fase 1/3 · Houtselectie & Aftekenbank',
    2: 'Fase 2/3 · Formaatzaag & Arbo-borging',
    3: 'Fase 3/3 · 90° Halfhoutverbinding & Passing',
  };

  let bodyMarkup = '';
  if (phase === 1) {
    bodyMarkup = renderPhase1Scene(state, stepIdx);
  } else if (phase === 2) {
    bodyMarkup = renderPhase2Scene(state, stepIdx);
  } else {
    bodyMarkup = renderPhase3Scene(state, stepIdx);
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 540" data-testid="game-svg" role="img" aria-label="Machinale werkplaats simulator voor B1-K1-W5">` +
    `${engine.svgDefs}` +
    `${renderLocalDefs()}` +
    `<rect x="0" y="0" width="920" height="540" fill="url(#wp-w5-bench-shadow)"/>` +
    `<rect x="0" y="0" width="920" height="540" fill="url(#wp-grid-blueprint)" opacity="0.55"/>` +
    // Top Header Pills
    renderPillLabel({
      x: 28,
      y: 32,
      text: phaseTitles[phase],
      tone: 'dark',
      anchor: 'start',
      fontSize: 12,
      maxWidth: 420,
    }) +
    renderPillLabel({
      x: 892,
      y: 32,
      text: `B1-K1-W5 · ${doneCount}/${STEPS.length} stappen`,
      tone: doneCount === STEPS.length ? 'ok' : 'red',
      anchor: 'end',
      fontSize: 12,
      maxWidth: 250,
    }) +
    bodyMarkup +
    `</svg>`
  );
}

/* ==========================================================================
 * Game Factory (Shell Contract)
 * ========================================================================== */

function createInitialState() {
  return {
    selectedBeamId: null,
    kerfMarked: false,
    fenceMm: 84,
    bladeHeightMm: 62,
    rivingKnife: false,
    guardLowered: false,
    dustExtraction: false,
    pushStick: false,
    sawAnimated: false,
    jointOffsetMm: 2.0,
    lastWrongId: null,
    missingFlash: [],
  };
}

export function createGame(engine) {
  let state = createInitialState();
  let stageEl = null;
  let controlsEl = null;
  let lastRenderedStepIdx = -1;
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
      1: 'Fase 1: Aftekenbank',
      2: 'Fase 2: Formaatzaag',
      3: 'Fase 3: Verbinding & Schuifmaat',
    };
    engine.setSubStatus(engine.isCompleted() ? 'Werkstuk gereed ✓' : subLabels[phase]);
  }

  function syncCalibrationReadoutsInPlace() {
    if (!controlsEl) return;
    const cal = evaluateSawCalibration({
      fenceMm: state.fenceMm,
      bladeHeightMm: state.bladeHeightMm,
    });
    const fenceExact = state.fenceMm === W5_SPECS.targetFenceMm;
    const bladeExact = state.bladeHeightMm === W5_SPECS.targetBladeHeightMm;

    const fenceReadout = controlsEl.querySelector('[data-w5-readout="fence"]');
    if (fenceReadout) {
      fenceReadout.textContent = cal.fenceOk
        ? `${state.fenceMm} mm · In norm`
        : `${state.fenceMm} mm (doel 60 ±1 mm)`;
      fenceReadout.className = `wp-norm-tag ${cal.fenceOk ? (fenceExact ? 'is-ok is-aligned' : 'is-ok') : ''}`;
      fenceReadout.setAttribute('data-status', cal.fenceOk ? 'ok' : 'warn');
      fenceReadout.style.color = cal.fenceOk ? '#15803D' : '#92400E';
    }

    const bladeReadout = controlsEl.querySelector('[data-w5-readout="blade"]');
    if (bladeReadout) {
      const sign = cal.protrusionMm >= 0 ? '+' : '';
      bladeReadout.textContent = cal.bladeOk
        ? `${state.bladeHeightMm} mm (${sign}${cal.protrusionMm} mm) · Veilig & in norm`
        : `${state.bladeHeightMm} mm (${sign}${cal.protrusionMm} mm · doel +5 mm)`;
      bladeReadout.className = `wp-norm-tag ${cal.bladeOk ? (bladeExact ? 'is-ok is-aligned' : 'is-ok') : ''}`;
      bladeReadout.setAttribute('data-status', cal.bladeOk ? 'ok' : 'warn');
      bladeReadout.style.color = cal.bladeOk ? '#15803D' : '#92400E';
    }
  }

  function syncFitReadoutInPlace() {
    if (!controlsEl) return;
    const fitEval = evaluateJointFit(state.jointOffsetMm);
    const gapStr = formatNl(fitEval.gapMm, 1);
    const exact = fitEval.gapMm === 0;
    const fitReadout = controlsEl.querySelector('[data-w5-readout="fit"]');
    if (fitReadout) {
      fitReadout.textContent = exact
        ? '0,0 mm · Passend (≤ 1 mm)'
        : fitEval.ok
          ? `${gapStr} mm · In norm (Passend)`
          : `${gapStr} mm (norm ≤ 1,0 mm)`;
      fitReadout.className = `wp-norm-tag ${fitEval.ok ? (exact ? 'is-ok is-aligned' : 'is-ok') : ''}`;
      fitReadout.setAttribute('data-status', fitEval.ok ? 'ok' : 'warn');
      fitReadout.style.color = fitEval.ok ? '#15803D' : '#92400E';
    }
  }

  function syncSafetyCheckboxesInPlace() {
    if (!controlsEl) return;
    const pairs = [
      ['w5-chk-riving-knife', state.rivingKnife],
      ['w5-chk-guard', state.guardLowered],
      ['w5-chk-dust', state.dustExtraction],
      ['w5-chk-push-stick', state.pushStick],
    ];
    for (const [testid, checked] of pairs) {
      const inp = controlsEl.querySelector(`[data-testid="${testid}"]`);
      if (inp) {
        inp.checked = Boolean(checked);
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

    if (stepIdx === 0) {
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;">` +
        `<p style="margin:0;font-size:13px;font-weight:700;color:#1B1918;">Stap 1 — Kies foutvrij FSC-vuren (44×69 mm) uit het houtrek:</p>` +
        `<div class="wp-tool-grid">` +
        TIMBER_STOCK.map(
          (beam) =>
            `<button type="button" class="wp-tool-btn" data-testid="w5-btn-${beam.id}" data-wp-action="select-${beam.id}">` +
            `<span><strong>${escapeSvgText(beam.code)}</strong> — ${escapeSvgText(beam.shortLabel.replace(/^Balk [A-C]:\s*/, ''))}</span>` +
            `</button>`
        ).join('') +
        `</div></div>`;
      return;
    }

    if (stepIdx === 1) {
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;">` +
        `<p style="margin:0;font-size:13px;font-weight:700;color:#1B1918;">Stap 2 — Waar plaats je de 3 mm zaagsnede bij de afkortlijn van 420 mm?</p>` +
        `<div class="wp-tool-grid">` +
        `<button type="button" class="wp-tool-btn" data-testid="w5-btn-kerf-keeper" data-wp-action="kerf-keeper">Zaagsnede op werkstukzijde (blijft 417 mm)</button>` +
        `<button type="button" class="wp-tool-btn" data-testid="w5-btn-kerf-center" data-wp-action="kerf-center">Zaag midden over potloodlijn (blijft 418,5 mm)</button>` +
        `<button type="button" class="wp-tool-btn" data-testid="w5-btn-kerf-waste" data-wp-action="kerf-waste">Afvalzijde (X) rechts van lijn — werkstuk exact 420 mm</button>` +
        `</div></div>`;
      return;
    }

    if (stepIdx === 2) {
      const cal = evaluateSawCalibration({
        fenceMm: state.fenceMm,
        bladeHeightMm: state.bladeHeightMm,
      });
      const sign = cal.protrusionMm >= 0 ? '+' : '';
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:12px;">` +
        `<p style="margin:0;font-size:13px;font-weight:700;color:#1B1918;">Stap 3 — Stel de formaatzaag nauwkeurig in op tekeningmaat (60 mm strook, +5 mm zaagblad):</p>` +
        `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:10px;">` +
        `<label style="display:flex;flex-direction:column;gap:6px;min-height:48px;padding:10px 12px;border:1.5px solid #CBD2DC;border-radius:10px;background:#FFFFFF;">` +
        `<span style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">` +
        `<strong class="wp-label">Parallelgeleider (doel 60 ±1 mm)</strong>` +
        `<span class="wp-norm-tag ${cal.fenceOk ? 'is-ok' : ''}" data-w5-readout="fence" data-status="${cal.fenceOk ? 'ok' : 'warn'}" style="color:${cal.fenceOk ? '#15803D' : '#92400E'}">${state.fenceMm} mm</span>` +
        `</span>` +
        `<input type="range" class="wp-range" data-testid="w5-slider-fence" min="30" max="90" step="1" value="${state.fenceMm}" aria-label="Parallelgeleider in millimeters"/>` +
        `</label>` +
        `<label style="display:flex;flex-direction:column;gap:6px;min-height:48px;padding:10px 12px;border:1.5px solid #CBD2DC;border-radius:10px;background:#FFFFFF;">` +
        `<span style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">` +
        `<strong class="wp-label">Zaagbladhoogte (+5 mm → 49 mm)</strong>` +
        `<span class="wp-norm-tag ${cal.bladeOk ? 'is-ok' : ''}" data-w5-readout="blade" data-status="${cal.bladeOk ? 'ok' : 'warn'}" style="color:${cal.bladeOk ? '#15803D' : '#92400E'}">${state.bladeHeightMm} mm (${sign}${cal.protrusionMm} mm)</span>` +
        `</span>` +
        `<input type="range" class="wp-range" data-testid="w5-slider-blade" min="34" max="64" step="1" value="${state.bladeHeightMm}" aria-label="Zaagbladhoogte in millimeters"/>` +
        `</label>` +
        `</div>` +
        `<button type="button" class="wp-btn wp-btn-primary" data-testid="w5-btn-confirm-cal" data-wp-action="confirm-cal">Bevestig machine-afstelling</button>` +
        `</div>`;
      syncCalibrationReadoutsInPlace();
      return;
    }

    if (stepIdx === 3) {
      const checks = [
        {
          testid: 'w5-chk-riving-knife',
          key: 'rivingKnife',
          label: 'Spouwmes gemonteerd (3–8 mm achter blad)',
          checked: state.rivingKnife,
        },
        {
          testid: 'w5-chk-guard',
          key: 'guardLowered',
          label: 'Beschermkap omlaag over het zaagblad',
          checked: state.guardLowered,
        },
        {
          testid: 'w5-chk-dust',
          key: 'dustExtraction',
          label: 'Stofafzuiging ingeschakeld (Arbo houtstof)',
          checked: state.dustExtraction,
        },
        {
          testid: 'w5-chk-push-stick',
          key: 'pushStick',
          label: 'Duwhout klaarleggen (verplicht bij 60 mm < 120 mm)',
          checked: state.pushStick,
        },
      ];
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;">` +
        `<p style="margin:0;font-size:13px;font-weight:700;color:#1B1918;">Stap 4 — Activeer alle 4 Arbo-beveiligingen (via onderstaande schakelaars of klik op de zaag) vóór je start met zagen:</p>` +
        `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:8px;">` +
        checks
          .map(
            (c) =>
              `<label style="display:flex;align-items:center;gap:10px;min-height:48px;padding:8px 12px;border:1.5px solid ${c.checked ? '#15803D' : '#CBD2DC'};border-radius:10px;background:${c.checked ? '#DCFCE7' : '#FFFFFF'};cursor:pointer;touch-action:manipulation;font-size:13px;font-weight:700;color:#1B1918;">` +
              `<input type="checkbox" data-testid="${c.testid}" data-w5-safety="${c.key}" ${c.checked ? 'checked' : ''} style="width:20px;height:20px;accent-color:#ED1A3B;flex-shrink:0;"/>` +
              `<span>${escapeSvgText(c.label)}</span>` +
              `</label>`
          )
          .join('') +
        `</div>` +
        `<button type="button" class="wp-btn wp-btn-primary" data-testid="w5-btn-start-saw" data-wp-action="start-saw">Start zaagsnede (zagen)</button>` +
        `</div>`;
      return;
    }

    if (stepIdx === 4) {
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;">` +
        `<p style="margin:0;font-size:13px;font-weight:700;color:#1B1918;">Stap 5 — Hoe stel je de 90° halfhoutverbinding (Stijl A + Regel B) vakkundig samen?</p>` +
        `<div class="wp-tool-grid">` +
        `<button type="button" class="wp-tool-btn" data-testid="w5-btn-joint-butt" data-wp-action="assemble-butt">Stomp kops spijkeren zonder halfhoutpassing</button>` +
        `<button type="button" class="wp-tool-btn" data-testid="w5-btn-joint-hammer" data-wp-action="assemble-hammer">Met stalen hamer strak slaan zonder haakscheck</button>` +
        `<button type="button" class="wp-tool-btn" data-testid="w5-btn-joint-halflap" data-wp-action="assemble-half-lap">Halfhoutverbinding haaks (90°) in elkaar schuiven en klemmen</button>` +
        `</div></div>`;
      return;
    }

    if (stepIdx === 5) {
      const fitEval = evaluateJointFit(state.jointOffsetMm);
      const gapStr = formatNl(fitEval.gapMm, 1);
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:12px;">` +
        `<p style="margin:0;font-size:13px;font-weight:700;color:#1B1918;">Stap 6 — Stel de schouderpassing met de schuifmaat af op kierbreedte ≤ 1,0 mm:</p>` +
        `<label style="display:flex;flex-direction:column;gap:6px;min-height:48px;padding:10px 12px;border:1.5px solid #CBD2DC;border-radius:10px;background:#FFFFFF;">` +
        `<span style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">` +
        `<strong class="wp-label">Schouderpassing fijnafstelling (norm ≤ 1,0 mm)</strong>` +
        `<span class="wp-norm-tag ${fitEval.ok ? 'is-ok' : ''}" data-w5-readout="fit" data-status="${fitEval.ok ? 'ok' : 'warn'}" style="color:${fitEval.ok ? '#15803D' : '#92400E'}">${gapStr} mm</span>` +
        `</span>` +
        `<input type="range" class="wp-range" data-testid="w5-slider-joint-fit" min="-2.0" max="2.0" step="0.2" value="${state.jointOffsetMm}" aria-label="Schouderpassing fijnafstelling in millimeters"/>` +
        `</label>` +
        `<button type="button" class="wp-btn wp-btn-primary" data-testid="w5-btn-verify-fit" data-wp-action="verify-fit">Controleer eindpassing (≤ 1 mm)</button>` +
        `</div>`;
      syncFitReadoutInPlace();
      return;
    }

    controlsEl.innerHTML =
      `<div style="padding:10px 12px;border-radius:10px;background:#DCFCE7;border:1.5px solid #86EFAC;color:#166534;font-size:13px;font-weight:700;">` +
      `Alle 6 werkstappen van B1-K1-W5 zijn afgerond — bekijk je resultaat hieronder.` +
      `</div>`;
  }

  function renderAll() {
    updateStageOnly();
    const stepIdx = getActiveStepIndex(engine);
    if (stepIdx !== lastRenderedStepIdx) {
      renderControls();
    }
  }

  function handleAction(action) {
    if (!action || engine.isCompleted()) return;

    if (action.startsWith('select-')) {
      const beamId = action.slice('select-'.length);
      const res = evaluateTimberSelection(beamId);
      if (res.ok) {
        state.selectedBeamId = beamId;
        state.lastWrongId = null;
        engine.audio.playWood();
        engine.completeStep('select-timber', res.title, res.message, res.norm);
      } else {
        state.lastWrongId = beamId;
        engine.recordMistake(res.title, res.message, res.norm);
      }
      renderAll();
      return;
    }

    if (action.startsWith('kerf-')) {
      const choiceId = action.slice('kerf-'.length);
      const res = evaluateKerfMarking(choiceId);
      if (res.ok) {
        state.kerfMarked = true;
        state.lastWrongId = null;
        engine.audio.playMeasure();
        engine.completeStep('mark-kerf', res.title, res.message, res.norm);
      } else {
        state.lastWrongId = choiceId;
        engine.recordMistake(res.title, res.message, res.norm);
      }
      renderAll();
      return;
    }

    if (action === 'confirm-cal') {
      const res = evaluateSawCalibration({
        fenceMm: state.fenceMm,
        bladeHeightMm: state.bladeHeightMm,
      });
      if (res.ok) {
        engine.audio.playLevel();
        engine.completeStep('calibrate-saw', res.title, res.message, res.norm);
      } else {
        engine.recordMistake(res.title, res.message, res.norm);
      }
      renderAll();
      return;
    }

    if (action.startsWith('toggle-')) {
      const map = {
        'toggle-riving-knife': 'rivingKnife',
        'toggle-guard': 'guardLowered',
        'toggle-dust': 'dustExtraction',
        'toggle-push-stick': 'pushStick',
      };
      const key = map[action];
      if (key && getActiveStepIndex(engine) === 3) {
        state[key] = !state[key];
        state.missingFlash = state.missingFlash.filter((k) => k !== key);
        engine.audio.playStep();
        syncSafetyCheckboxesInPlace();
        updateStageOnly();
      }
      return;
    }

    if (action === 'start-saw') {
      const res = evaluateSawSafety({
        rivingKnife: state.rivingKnife,
        guardLowered: state.guardLowered,
        dustExtraction: state.dustExtraction,
        pushStick: state.pushStick,
        stripWidthMm: state.fenceMm,
      });
      if (res.ok) {
        state.missingFlash = [];
        state.sawAnimated = true;
        engine.audio.playSaw();
        engine.completeStep('saw-safety-cut', res.title, res.message, res.norm);
        scheduleTimer(() => {
          state.sawAnimated = false;
        }, 650);
      } else {
        state.missingFlash = res.missing;
        engine.recordMistake(res.title, res.message, res.norm);
      }
      renderAll();
      return;
    }

    if (action.startsWith('assemble-')) {
      const methodMap = {
        'assemble-butt': 'butt-nail',
        'assemble-hammer': 'hammer-no-square',
        'assemble-half-lap': 'half-lap-square',
      };
      const res = evaluateJointAssembly(methodMap[action]);
      if (res.ok) {
        engine.audio.playWood();
        engine.completeStep('assemble-joint', res.title, res.message, res.norm);
      } else {
        engine.recordMistake(res.title, res.message, res.norm);
      }
      renderAll();
      return;
    }

    if (action === 'verify-fit') {
      const res = evaluateJointFit(state.jointOffsetMm);
      if (res.ok) {
        engine.audio.playLevel();
        engine.completeStep('verify-fit', res.title, res.message, res.norm);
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
    const testid = el.getAttribute('data-testid');
    if (testid === 'w5-slider-fence') {
      state.fenceMm = Number(el.value);
      syncCalibrationReadoutsInPlace();
      updateStageOnly();
    } else if (testid === 'w5-slider-blade') {
      state.bladeHeightMm = Number(el.value);
      syncCalibrationReadoutsInPlace();
      updateStageOnly();
    } else if (testid === 'w5-slider-joint-fit') {
      state.jointOffsetMm = Number(el.value);
      syncFitReadoutInPlace();
      updateStageOnly();
    }
  }

  function onControlsChange(ev) {
    const el = ev.target;
    if (!el || !el.getAttribute) return;
    const safetyKey = el.getAttribute('data-w5-safety');
    if (safetyKey && Object.prototype.hasOwnProperty.call(state, safetyKey)) {
      state[safetyKey] = Boolean(el.checked);
      state.missingFlash = state.missingFlash.filter((k) => k !== safetyKey);
      engine.audio.playStep();
      syncSafetyCheckboxesInPlace();
      updateStageOnly();
    }
  }

  return {
    mount(stageContainer, controlsContainer) {
      stageEl = stageContainer;
      controlsEl = controlsContainer;
      lastRenderedStepIdx = -1;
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
      renderAll();
    },

    getState() {
      return {
        ...state,
        missingFlash: [...state.missingFlash],
        activeStepIndex: getActiveStepIndex(engine),
      };
    },
  };
}
