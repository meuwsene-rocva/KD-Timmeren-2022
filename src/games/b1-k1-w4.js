import {
  escapeSvgText,
  renderDimensionLine,
  renderGauge,
  renderHitTarget,
  renderPillLabel,
} from '../shared/svg-workshop.js';

export const GAME_ID = 'b1-k1-w4';

export const STEPS = Object.freeze([
  Object.freeze({
    id: 'schoren-haaks',
    label: 'Plaats 2 schoren haaks op elkaar (90°) aan het metselprofiel',
    level: 'Niv. 2 & 3',
    norm: 'Stelmethodes',
  }),
  Object.freeze({
    id: 'lood-stellen',
    label: 'Stel metselprofiel op X- en Y-as te lood (≤ ±1,0 mm/m)',
    level: 'Niv. 2 & 3',
    norm: 'Lood ±1 mm/m',
  }),
  Object.freeze({
    id: 'schotten-gordingen',
    label: 'Plaats betonplex bekistingsschotten en vuren gordingen',
    level: 'Niv. 2 & 3',
    norm: 'Bekisting',
  }),
  Object.freeze({
    id: 'centerpennen-schoren',
    label: 'Monteer centerpennen (dichter onderaan) en druk-/trekschoren',
    level: 'Niv. 3',
    norm: 'Krachtenverdeling',
  }),
  Object.freeze({
    id: 'dekking-olie',
    label: 'Plaats 35 mm betondekking-afstandhouders en ontkistingsolie',
    level: 'Niv. 2 & 3',
    norm: 'Betondekking 35 mm',
  }),
  Object.freeze({
    id: 'betonstort-test',
    label: 'Voer hydrostatische betonstort-druktest uit (2,4 m · 57,6 kPa)',
    level: 'Niv. 3',
    norm: 'Hydrostatische druk',
  }),
  Object.freeze({
    id: 'veilig-ontkisten',
    label: 'Controleer verharding (≥ 24 uur) en ontkist zorgvuldig',
    level: 'Niv. 2 & 3',
    norm: 'Arbo / Circulair',
  }),
]);

export const PLUMB_TOLERANCE_MM_PER_M = 1.0;
export const SLIDER_MIN_MM = -6.0;
export const SLIDER_MAX_MM = 6.0;
export const SLIDER_STEP_MM = 0.5;
export const CONCRETE_UNIT_WEIGHT_KN_M3 = 24.0;
export const WALL_HEIGHT_M = 2.4;
export const MIN_COVER_MM = 35;
export const MIN_STRIP_HOURS = 24;
export const MIN_STRIP_MPA = 12.0;

export const NORM_ERRORS = Object.freeze({
  colinearBraces: Object.freeze({
    title: 'Schoren mogen NIET in één lijn (180°) staan!',
    body: 'Schoren in één lijn fixeren het metselprofiel slechts in één richting; dwars op dat vlak kan het profiel direct omvallen of scheefzakken. Plaats de 2 schoren altijd haaks op elkaar (90°).',
    norm: 'Stelmethodes',
  }),
  outOfPlumb: Object.freeze({
    title: 'Metselprofiel staat nog niet te lood!',
    body: 'De afwijking op de X- of Y-as is groter dan de norm van ±1,0 mm/m. Stel beide assen met de waterpas bij tot de luchtbel op beide libellen precies tussen de merkstrepen staat.',
    norm: 'Lood ±1 mm/m',
  }),
  noWalers: Object.freeze({
    title: 'Losse betonplex platen buigen uit onder betondruk!',
    body: 'Alleen 18 mm betonplex zonder vuren gordingen en klampen heeft onvoldoende buigstijfheid tegen nat beton (24 kN/m³). Monteer altijd bekistingsschotten én horizontale gordingen.',
    norm: 'Bekisting',
  }),
  weakBottomTies: Object.freeze({
    title: 'Fout ankerpatroon: betondruk is onderaan het hoogst!',
    body: 'Volgens p = γ·h neemt hydrostatische betondruk lineair toe met de diepte (onderaan 57,6 kPa bij 2,4 m hoogte!). Centerpennen met vleugelmoeren moeten onderaan extra dicht op elkaar staan, aangevuld met schuine druk-/trekschoren.',
    norm: 'Krachtenverdeling',
  }),
  zeroCover: Object.freeze({
    title: 'Geen wapening direct tegen de bekisting!',
    body: 'Zonder 35 mm betondekking-afstandhouders raakt het staal de buitenlucht, waardoor vocht binnendringt en wapeningscorrosie (betonrot) ontstaat (NEN-EN 1992-1-1). Gebruik ook ontkistingsolie voor schoon ontkisten.',
    norm: 'Betondekking 35 mm',
  }),
  incompletePour: Object.freeze({
    title: 'Bekisting buigt uit — stort direct gestopt!',
    body: 'Zonder volledige verankering bezwijkt de wandbekisting onder 57,6 kPa hydrostatische druk. Monteer eerst alle ontbrekende bekistingsonderdelen.',
    norm: 'Hydrostatische druk',
  }),
  earlyStrip: Object.freeze({
    title: 'Te vroeg ontkisten: beton heeft onvoldoende druksterkte!',
    body: 'Na 4 uur is de druksterkte slechts 2,1 N/mm² (minimaal 12,0 N/mm² en ≥ 24 uur vereist). Te vroeg verwijderen van schoren en kist veroorzaakt afbrokkelen, scheurvorming of instorten van de wand.',
    norm: 'Arbo / Betonverharding',
  }),
});

export function createInitialW4State() {
  return {
    bracesMode: null,
    braceErrorFlash: false,
    xMm: 3.5,
    yMm: -4.0,
    plumbLocked: false,
    hasPanels: false,
    tiePattern: null,
    hasCoverAndOil: false,
    pourLevel: 0,
    pourPassed: false,
    bulgeHazard: false,
    bulgeNonce: 0,
    cureHours: 4,
    cureMpa: 2.1,
    stripped: false,
    stripErrorFlash: false,
  };
}

export function validateBracePlacement(mode) {
  if (mode === 'perpendicular-90') {
    return {
      ok: true,
      norm: 'Stelmethodes',
      title: '2 schoren haaks op elkaar (90°) geplaatst!',
      body: 'Door de schoren in het X- en Y-vlak (90°) te plaatsen is het metselprofiel in beide richtingen stabiel en zuiver afstelbaar. Stel het profiel nu te lood met de waterpas.',
    };
  }
  return { ok: false, errorKey: 'colinearBraces', ...NORM_ERRORS.colinearBraces };
}

export function evaluatePlumbState(xMm, yMm, tolerance = PLUMB_TOLERANCE_MM_PER_M) {
  const isValidNumberInput = (val) =>
    val !== null &&
    val !== undefined &&
    typeof val !== 'boolean' &&
    typeof val !== 'object' &&
    !(typeof val === 'string' && val.trim() === '');
  const toClamped = (val) => {
    if (!isValidNumberInput(val)) return 0;
    const num = Number(val);
    if (!Number.isFinite(num)) return 0;
    return Math.max(SLIDER_MIN_MM, Math.min(SLIDER_MAX_MM, num));
  };
  const rawTol = isValidNumberInput(tolerance) ? Number(tolerance) : Number.NaN;
  const tol = Number.isFinite(rawTol) && rawTol > 0 ? rawTol : PLUMB_TOLERANCE_MM_PER_M;
  const rawX = toClamped(xMm);
  const rawY = toClamped(yMm);
  const xOk = Math.abs(rawX) <= tol;
  const yOk = Math.abs(rawY) <= tol;
  const bothOk = xOk && yOk;
  const statusOf = (v) => (Math.abs(v) <= tol ? 'ok' : Math.abs(v) <= tol * 2.5 ? 'warn' : 'err');
  const bubbleOffsetOf = (v) =>
    Number(Math.max(-38, Math.min(38, -(v / SLIDER_MAX_MM) * 38)).toFixed(2));
  return {
    xMm: Number(rawX.toFixed(2)),
    yMm: Number(rawY.toFixed(2)),
    xOk,
    yOk,
    bothOk,
    xStatus: statusOf(rawX),
    yStatus: statusOf(rawY),
    xBubbleOffsetPx: bubbleOffsetOf(rawX),
    yBubbleOffsetPx: bubbleOffsetOf(rawY),
    maxAbsMm: Number(Math.max(Math.abs(rawX), Math.abs(rawY)).toFixed(2)),
  };
}

export function calculateHydrostaticPressureKpa(
  depthMeters,
  unitWeightKnM3 = CONCRETE_UNIT_WEIGHT_KN_M3,
) {
  const rawD = Number(depthMeters);
  const d = Number.isFinite(rawD) && rawD > 0 ? rawD : 0;
  const rawGamma = Number(unitWeightKnM3);
  const gamma = Number.isFinite(rawGamma) && rawGamma > 0 ? rawGamma : 0;
  const product = d * gamma;
  return Number.isFinite(product) ? Number(product.toFixed(1)) : 0;
}

export function buildPressureProfile(wallHeightM = WALL_HEIGHT_M, samples = 5) {
  const isValidNumberInput = (val) =>
    val !== null &&
    val !== undefined &&
    typeof val !== 'boolean' &&
    typeof val !== 'object' &&
    !(typeof val === 'string' && val.trim() === '');
  const rawH = isValidNumberInput(wallHeightM) ? Number(wallHeightM) : Number.NaN;
  const h = Number.isFinite(rawH) && rawH > 0 ? Math.max(0.5, Math.min(100, rawH)) : WALL_HEIGHT_M;
  const rawS = isValidNumberInput(samples) ? Number(samples) : Number.NaN;
  const count = Number.isFinite(rawS) ? Math.max(2, Math.min(50, Math.round(rawS))) : 5;
  const maxPressure = calculateHydrostaticPressureKpa(h);
  const depths =
    count === 5 && Math.abs(h - 2.4) < 0.001
      ? [0.4, 0.9, 1.4, 1.9, 2.4]
      : Array.from({ length: count }, (_, idx) => Number(((h * (idx + 1)) / count).toFixed(2)));
  return depths.map((depthM) => {
    const pressureKpa = calculateHydrostaticPressureKpa(depthM);
    const ratio = maxPressure > 0 ? Number((pressureKpa / maxPressure).toFixed(3)) : 0;
    return { depthM, pressureKpa, ratio };
  });
}

export function validateTiePattern(pattern) {
  if (pattern === 'dense-bottom-with-struts') {
    return {
      ok: true,
      norm: 'Krachtenverdeling',
      title: 'Centerpennen (dichter onderaan) & schoren gemonteerd!',
      body: 'Omdat de hydrostatische druk onderaan het hoogst is (57,6 kPa), zijn de centerpennen en vleugelmoeren onderaan extra dicht geplaatst en verankerd met druk-/trekschoren.',
    };
  }
  return { ok: false, errorKey: 'weakBottomTies', ...NORM_ERRORS.weakBottomTies };
}

export function validateFormworkForPour(state) {
  const s = state || createInitialW4State();
  const basePressureKpa = calculateHydrostaticPressureKpa(WALL_HEIGHT_M);
  const missing = [];
  if (!s.hasPanels) missing.push('betonplex schotten + vuren gordingen');
  if (s.tiePattern !== 'dense-bottom-with-struts') {
    missing.push('centerpennen onderaan extra dicht + schuine schoren');
  }
  if (!s.hasCoverAndOil) missing.push('35 mm betondekking-afstandhouders + ontkistingsolie');

  if (missing.length === 0) {
    return {
      ok: true,
      missing: [],
      maxDeflectionMm: 0.2,
      basePressureKpa,
      norm: 'Hydrostatische druk',
      title: 'Betonstort-druktest geslaagd (57,6 kPa · uitbuiging 0,2 mm)!',
      body: 'De wandbekisting vangt de volledige hydrostatische druk van 57,6 kPa bij 2,4 m storthoogte moeiteloos op dankzij gordingen, dichte centerpennen onderaan en druk-/trekschoren.',
    };
  }
  return {
    ok: false,
    missing,
    maxDeflectionMm: 14.5,
    basePressureKpa,
    errorKey: 'incompletePour',
    title: NORM_ERRORS.incompletePour.title,
    body: `Ontbrekend: ${missing.join(', ')}. Zonder volledige verankering bezwijkt de bekisting onder ${basePressureKpa.toFixed(1).replace('.', ',')} kPa hydrostatische druk (uitbuiging 14,5 mm!).`,
    norm: NORM_ERRORS.incompletePour.norm,
  };
}

export function validateStrippingReadiness(cureHours, cureMpa) {
  const isValidNumberInput = (val) =>
    val !== null &&
    val !== undefined &&
    typeof val !== 'boolean' &&
    typeof val !== 'object' &&
    !(typeof val === 'string' && val.trim() === '');
  const hrs = isValidNumberInput(cureHours) ? Number(cureHours) : Number.NaN;
  const mpa = isValidNumberInput(cureMpa) ? Number(cureMpa) : Number.NaN;
  if (Number.isFinite(hrs) && Number.isFinite(mpa) && hrs >= MIN_STRIP_HOURS && mpa >= MIN_STRIP_MPA) {
    return {
      ok: true,
      norm: 'Arbo / Circulair',
      title: 'Bekisting veilig ontkist & betonplex gereinigd voor hergebruik!',
      body: `Na ${hrs} uur uitharding (${mpa.toFixed(1).replace('.', ',')} N/mm² ≥ 12,0 N/mm²) is de betonwand vormvast. Dankzij de ontkistingsolie komen de betonplex schotten gaaf los voor circulair hergebruik.`,
    };
  }
  return { ok: false, errorKey: 'earlyStrip', ...NORM_ERRORS.earlyStrip };
}

function getActiveStepIndex(engine) {
  for (let i = 0; i < STEPS.length; i += 1) {
    if (!engine.isStepDone(STEPS[i].id)) return i;
  }
  return STEPS.length;
}

function formatSignedMm(val) {
  const num = Number(val) || 0;
  const sign = num > 0 ? '+' : '';
  return `${sign}${num.toFixed(1).replace('.', ',')} mm/m`;
}

function ensureW4Styles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById('wp-style-b1-k1-w4')) return;
  const styleEl = document.createElement('style');
  styleEl.id = 'wp-style-b1-k1-w4';
  styleEl.textContent =
    `.w4-slider-row{display:flex;flex-direction:column;gap:6px;padding:10px 12px;background:#FFFFFF;border:1px solid #CBD2DC;border-radius:10px;min-width:0}` +
    `.w4-slider-head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}` +
    `.w4-slider-controls{display:flex;align-items:center;gap:8px;min-width:0}` +
    `.w4-slider-controls input.wp-range{flex:1 1 120px;min-width:120px;height:44px}` +
    `.w4-axis-badge,.w4-overall-status{display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;font-size:0.82rem;font-weight:800;font-variant-numeric:tabular-nums;border:1px solid #CBD2DC;background:#F8F9FB;color:#1B1918}` +
    `.w4-overall-status{white-space:normal;max-width:100%;height:auto;line-height:1.35;border-radius:16px}` +
    `.w4-axis-badge.is-ok,.w4-overall-status.is-ok{background:#DCFCE7;color:#166534;border-color:#86EFAC}` +
    `.w4-axis-badge.is-warn{background:#FEF3C7;color:#92400E;border-color:#FCD34D}` +
    `.w4-axis-badge.is-err{background:#FEE2E2;color:#991B1B;border-color:#FCA5A5}`;
  document.head.appendChild(styleEl);
}

function renderSceneASvg(state, engine, stepIndex) {
  const plumb = evaluatePlumbState(state.xMm, state.yMm);
  const bracesPlaced = state.bracesMode === 'perpendicular-90';
  const tiltDeg = Number((plumb.xMm * 1.15).toFixed(2));

  // Lagenmaat tick lines on vertical wooden masonry profile
  const lagenTicks = [];
  for (let i = 0; i < 14; i += 1) {
    const ty = 136 + i * 19;
    lagenTicks.push(
      `<line x1="246" y1="${ty}" x2="${i % 2 === 0 ? 274 : 264}" y2="${ty}" stroke="#78350F" stroke-width="${i % 2 === 0 ? 1.5 : 1}"/>`,
    );
  }

  const braceHotspots =
    stepIndex === 0
      ? renderHitTarget({
          id: 'w4-hs-brace-90',
          x: 54,
          y: 294,
          width: 144,
          height: 96,
          label: '2 schoren haaks op elkaar (90 graden) plaatsen',
          active: true,
          minHit: 80,
          content:
            `<rect x="62" y="302" width="128" height="80" rx="8" fill="#ECFDF5" stroke="#16A34A" stroke-width="2" stroke-dasharray="5 3"/>` +
            `<line x1="88" y1="352" x2="126" y2="314" stroke="#15803D" stroke-width="4" stroke-linecap="round"/>` +
            `<line x1="164" y1="352" x2="126" y2="314" stroke="#15803D" stroke-width="4" stroke-linecap="round"/>` +
            `<path d="M116 324 L126 334 L136 324" fill="none" stroke="#15803D" stroke-width="2"/>` +
            `<text x="126" y="372" text-anchor="middle" fill="#14532D" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">90° Haaks</text>`,
          dataAttrs: { 'w4-action': 'brace', 'w4-mode': 'perpendicular-90' },
        }) +
        renderHitTarget({
          id: 'w4-hs-brace-180',
          x: 338,
          y: 294,
          width: 144,
          height: 96,
          label: '2 schoren in 1 lijn (180 graden) plaatsen',
          minHit: 80,
          content:
            `<rect x="346" y="302" width="128" height="80" rx="8" fill="#FEF2F2" stroke="#DC2626" stroke-width="1.8" stroke-dasharray="5 3"/>` +
            `<line x1="364" y1="334" x2="456" y2="334" stroke="#DC2626" stroke-width="4" stroke-linecap="round"/>` +
            `<circle cx="410" cy="334" r="5" fill="#DC2626"/>` +
            `<text x="410" y="372" text-anchor="middle" fill="#991B1B" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">180° In 1 lijn</text>`,
          dataAttrs: { 'w4-action': 'brace', 'w4-mode': 'colinear-180' },
        })
      : '';

  const installedBraces = bracesPlaced
    ? // Left diagonal brace (X-plane) + forward/right 90° diagonal brace (Y-plane)
      `<polygon points="104,412 246,196 254,202 118,412" fill="url(#wp-wood-vuren)" stroke="#78350F" stroke-width="1.4"/>` +
      `<polygon points="416,412 274,218 266,224 402,412" fill="url(#wp-wood-meranti)" stroke="#5C2D14" stroke-width="1.4"/>` +
      `<rect x="92" y="406" width="32" height="10" rx="2" fill="#475569"/>` +
      `<rect x="396" y="406" width="32" height="10" rx="2" fill="#475569"/>` +
      `<circle cx="249" cy="200" r="4" fill="url(#wp-grad-steel-dark)"/>` +
      `<circle cx="271" cy="222" r="4" fill="url(#wp-grad-steel-dark)"/>` +
      renderPillLabel({
        x: 260,
        y: 456,
        text: 'Schoren 90° geplaatst ✓',
        tone: 'ok',
        fontSize: 11,
        maxWidth: 210,
      })
    : '';

  const xColor = plumb.xOk ? '#16A34A' : plumb.xStatus === 'warn' ? '#D97706' : '#DC2626';
  const yColor = plumb.yOk ? '#16A34A' : plumb.yStatus === 'warn' ? '#D97706' : '#DC2626';
  const verdictBg = plumb.bothOk ? '#DCFCE7' : '#FEF3C7';
  const verdictStroke = plumb.bothOk ? '#16A34A' : '#D97706';
  const verdictFg = plumb.bothOk ? '#14532D' : '#92400E';
  const verdictText = !bracesPlaced
    ? 'Plaats eerst 2 schoren op 90°'
    : plumb.bothOk
      ? 'X & Y te lood (≤ ±1,0 mm/m) ✓'
      : 'Stel X- en Y-bel tussen de strepen';

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 540" data-testid="game-svg" role="img" aria-label="Profiel-stelbank met live 2-assige timmermans-waterpas voor B1-K1-W4">` +
    `${engine.svgDefs}` +
    `<style>` +
    `.w4-wobble{transform-box:fill-box;transform-origin:center bottom;animation:w4-wobble .45s ease-in-out 2}@keyframes w4-wobble{0%,100%{transform:rotate(0deg)}30%{transform:rotate(7deg)}70%{transform:rotate(-7deg)}}` +
    `@media (prefers-reduced-motion:reduce){.w4-wobble{animation:none}}` +
    `</style>` +
    `<rect x="0" y="0" width="920" height="540" fill="url(#wp-grid-blueprint)"/>` +
    // Top HUD
    renderPillLabel({
      x: 20,
      y: 28,
      text: 'B1-K1-W4 · Deel A: Stelprofiel',
      tone: 'dark',
      anchor: 'start',
      fontSize: 12,
      maxWidth: 276,
    }) +
    renderPillLabel({
      x: 528,
      y: 28,
      text: 'Stap 1–2 · Schoren & Lood',
      tone: 'info',
      anchor: 'middle',
      fontSize: 11.5,
      maxWidth: 204,
    }) +
    renderPillLabel({
      x: 900,
      y: 28,
      text: 'Norm: ±1,0 mm/m',
      tone: plumb.bothOk ? 'ok' : 'red',
      anchor: 'end',
      fontSize: 11.5,
      maxWidth: 186,
    }) +
    // Left 3D Profile Stage (x=20..500, y=66..482)
    `<rect x="20" y="66" width="480" height="416" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.6" filter="url(#wp-shadow-sm)"/>` +
    // Concrete floor & isometric ground lines
    `<polygon points="36,412 484,412 464,442 56,442" fill="url(#wp-hatch-concrete)" stroke="#64748B" stroke-width="1.4"/>` +
    `<line x1="260" y1="112" x2="260" y2="412" stroke="#94A3B8" stroke-width="1.4" stroke-dasharray="6 4"/>` +
    // Rotating masonry profile
    `<g id="w4-profile-group" transform="rotate(${tiltDeg}, 260, 412)" class="${state.braceErrorFlash ? 'w4-wobble' : ''}">` +
    `<rect x="246" y="122" width="28" height="290" rx="2" fill="url(#wp-wood-vuren-v)" stroke="#92400E" stroke-width="1.8" filter="url(#wp-shadow-sm)"/>` +
    lagenTicks.join('') +
    `<rect x="240" y="404" width="40" height="10" rx="2" fill="#1B1918"/>` +
    `</g>` +
    installedBraces +
    braceHotspots +
    renderPillLabel({
      x: 260,
      y: 92,
      text: 'Metselprofiel (lagenmaat)',
      tone: 'wood',
      fontSize: 11,
      maxWidth: 224,
    }) +
    // Right Waterpas Console (x=520..900, y=66..482)
    `<rect x="520" y="66" width="380" height="416" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.6" filter="url(#wp-shadow-sm)"/>` +
    `<path d="M520 78 Q520 66 532 66 H888 Q900 66 900 78 V100 H520 Z" fill="#1B1918"/>` +
    `<text x="710" y="87" text-anchor="middle" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800" letter-spacing="0.04em">TIMMERMANS-WATERPAS · LIVE</text>` +
    // Spirit Level X
    `<text x="542" y="132" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">X-AS (ZIJWAARTS)</text>` +
    `<text id="w4-readout-x" x="878" y="132" text-anchor="end" fill="${xColor}" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800" style="font-variant-numeric:tabular-nums">${escapeSvgText(formatSignedMm(plumb.xMm))}</text>` +
    `<rect x="542" y="150" width="336" height="58" rx="8" fill="#FACC15" stroke="#CA8A04" stroke-width="1.6" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="542" y="150" width="20" height="58" rx="6" fill="#1B1918"/>` +
    `<rect x="858" y="150" width="20" height="58" rx="6" fill="#1B1918"/>` +
    `<rect x="562" y="200" width="296" height="4" fill="#ED1A3B"/>` +
    `<rect id="w4-vial-x" x="626" y="162" width="168" height="32" rx="16" fill="url(#wp-grad-vial)" stroke="${xColor}" stroke-width="2"${plumb.xOk ? ' filter="url(#wp-glow-ok)"' : ''}/>` +
    `<g id="w4-bubble-x" transform="translate(${plumb.xBubbleOffsetPx}, 0)">` +
    `<ellipse cx="710" cy="178" rx="15" ry="10" fill="#F7FEE7" stroke="#3F6212" stroke-width="1.3"/>` +
    `<path d="M702 173 Q710 169 718 173" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>` +
    `</g>` +
    `<line x1="691" y1="162" x2="691" y2="194" stroke="#1B1918" stroke-width="2"/>` +
    `<line x1="729" y1="162" x2="729" y2="194" stroke="#1B1918" stroke-width="2"/>` +
    `<text x="560" y="226" text-anchor="middle" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">-6</text>` +
    `<text x="662" y="226" text-anchor="middle" fill="#166534" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">-1</text>` +
    `<text x="710" y="226" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">0</text>` +
    `<text x="758" y="226" text-anchor="middle" fill="#166534" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">+1</text>` +
    `<text x="858" y="226" text-anchor="middle" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">+6</text>` +
    // Spirit Level Y
    `<text x="542" y="274" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">Y-AS (VOOR / ACHTER)</text>` +
    `<text id="w4-readout-y" x="878" y="274" text-anchor="end" fill="${yColor}" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800" style="font-variant-numeric:tabular-nums">${escapeSvgText(formatSignedMm(plumb.yMm))}</text>` +
    `<rect x="542" y="292" width="336" height="58" rx="8" fill="#FACC15" stroke="#CA8A04" stroke-width="1.6" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="542" y="292" width="20" height="58" rx="6" fill="#1B1918"/>` +
    `<rect x="858" y="292" width="20" height="58" rx="6" fill="#1B1918"/>` +
    `<rect x="562" y="342" width="296" height="4" fill="#ED1A3B"/>` +
    `<rect id="w4-vial-y" x="626" y="304" width="168" height="32" rx="16" fill="url(#wp-grad-vial)" stroke="${yColor}" stroke-width="2"${plumb.yOk ? ' filter="url(#wp-glow-ok)"' : ''}/>` +
    `<g id="w4-bubble-y" transform="translate(${plumb.yBubbleOffsetPx}, 0)">` +
    `<ellipse cx="710" cy="320" rx="15" ry="10" fill="#F7FEE7" stroke="#3F6212" stroke-width="1.3"/>` +
    `<path d="M702 315 Q710 311 718 315" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>` +
    `</g>` +
    `<line x1="691" y1="304" x2="691" y2="336" stroke="#1B1918" stroke-width="2"/>` +
    `<line x1="729" y1="304" x2="729" y2="336" stroke="#1B1918" stroke-width="2"/>` +
    `<text x="560" y="368" text-anchor="middle" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">-6</text>` +
    `<text x="662" y="368" text-anchor="middle" fill="#166534" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">-1</text>` +
    `<text x="710" y="368" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">0</text>` +
    `<text x="758" y="368" text-anchor="middle" fill="#166534" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">+1</text>` +
    `<text x="858" y="368" text-anchor="middle" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">+6</text>` +
    // Verdict Card
    `<rect id="w4-verdict-rect" x="542" y="406" width="336" height="56" rx="10" fill="${verdictBg}" stroke="${verdictStroke}" stroke-width="1.8"/>` +
    `<text id="w4-verdict-text" x="710" y="434" text-anchor="middle" dominant-baseline="central" fill="${verdictFg}" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">${escapeSvgText(verdictText)}</text>` +
    // Bottom dimension line
    renderDimensionLine({
      x1: 96,
      y1: 506,
      x2: 368,
      y2: 506,
      label: 'Haakse schoring 90°',
      tone: 'dark',
      maxWidth: 196,
    }) +
    `</svg>`
  );
}

function renderSceneBCSvg(state, engine, stepIndex) {
  const isPartC = stepIndex >= 6;
  const profile = buildPressureProfile(WALL_HEIGHT_M, 5);
  const tiesOk = state.tiePattern === 'dense-bottom-with-struts';
  const poured = state.pourPassed;
  const stripped = state.stripped;
  const stripShift = stripped ? 44 : 0;

  // Hydrostatic concrete inside cavity (x=282..414, y=154..416)
  const concreteFill = poured
    ? `<rect x="282" y="156" width="132" height="260" fill="${state.cureHours >= MIN_STRIP_HOURS ? 'url(#wp-hatch-concrete)' : 'url(#wp-grad-concrete-wet)'}" stroke="#475569" stroke-width="1.4" class="${state.cureHours < MIN_STRIP_HOURS ? 'w4-concrete-rise' : ''}"/>` +
      (state.stripErrorFlash
        ? `<path d="M294 340 L314 368 L304 398 M392 332 L374 362 L386 392" fill="none" stroke="#ED1A3B" stroke-width="3" stroke-linecap="round"/>`
        : '')
    : state.bulgeHazard
      ? `<path d="M282 288 Q266 352 282 416 H414 Q430 352 414 288 Z" fill="url(#wp-grad-concrete-wet)" stroke="#DC2626" stroke-width="2" class="w4-bulge-anim"/>`
      : '';

  // Steel rebar cage inside wall cavity
  const rebarX1 = state.hasCoverAndOil ? 304 : 288;
  const rebarX2 = state.hasCoverAndOil ? 392 : 408;
  const rebarMarkup =
    `<g stroke="#475569" stroke-width="2.4" opacity="${poured && !stripped ? '0.45' : '0.9'}">` +
    `<line x1="${rebarX1}" y1="152" x2="${rebarX1}" y2="416"/>` +
    `<line x1="${rebarX2}" y1="152" x2="${rebarX2}" y2="416"/>` +
    `<line x1="${rebarX1}" y1="186" x2="${rebarX2}" y2="186" stroke-width="1.6"/>` +
    `<line x1="${rebarX1}" y1="242" x2="${rebarX2}" y2="242" stroke-width="1.6"/>` +
    `<line x1="${rebarX1}" y1="298" x2="${rebarX2}" y2="298" stroke-width="1.6"/>` +
    `<line x1="${rebarX1}" y1="354" x2="${rebarX2}" y2="354" stroke-width="1.6"/>` +
    `<line x1="${rebarX1}" y1="398" x2="${rebarX2}" y2="398" stroke-width="1.6"/>` +
    `</g>`;

  // 35 mm Cover spacers + oil sheen
  const coverMarkup = state.hasCoverAndOil
    ? `<g>` +
      `<circle cx="293" cy="212" r="5" fill="#2563EB" stroke="#1E3A8A" stroke-width="1.2"/>` +
      `<circle cx="293" cy="324" r="5" fill="#2563EB" stroke="#1E3A8A" stroke-width="1.2"/>` +
      `<circle cx="403" cy="212" r="5" fill="#2563EB" stroke="#1E3A8A" stroke-width="1.2"/>` +
      `<circle cx="403" cy="324" r="5" fill="#2563EB" stroke="#1E3A8A" stroke-width="1.2"/>` +
      (!stripped
        ? `<line x1="281" y1="152" x2="281" y2="416" stroke="#FACC15" stroke-width="2.2" opacity="0.8"/>` +
          `<line x1="415" y1="152" x2="415" y2="416" stroke="#FACC15" stroke-width="2.2" opacity="0.8"/>`
        : '') +
      `</g>`
    : '';

  // Betonplex panels + vuren walers (slide outward on safe stripping!)
  const panelsMarkup = state.hasPanels
    ? `<g class="${state.bulgeHazard ? 'w4-bulge-anim' : ''}">` +
      // Left betonplex panel + walers
      `<g transform="translate(${-stripShift}, 0)">` +
      `<rect x="262" y="146" width="20" height="270" rx="2" fill="url(#wp-wood-betonplex)" stroke="#3B1D14" stroke-width="1.6"/>` +
      `<rect x="242" y="176" width="20" height="24" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.3"/>` +
      `<rect x="242" y="254" width="20" height="24" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.3"/>` +
      `<rect x="242" y="324" width="20" height="24" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.3"/>` +
      `<rect x="242" y="376" width="20" height="24" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.3"/>` +
      `</g>` +
      // Right betonplex panel + walers
      `<g transform="translate(${stripShift}, 0)">` +
      `<rect x="414" y="146" width="20" height="270" rx="2" fill="url(#wp-wood-betonplex)" stroke="#3B1D14" stroke-width="1.6"/>` +
      `<rect x="434" y="176" width="20" height="24" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.3"/>` +
      `<rect x="434" y="254" width="20" height="24" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.3"/>` +
      `<rect x="434" y="324" width="20" height="24" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.3"/>` +
      `<rect x="434" y="376" width="20" height="24" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.3"/>` +
      `</g>` +
      `</g>`
    : '';

  // Dense-bottom tie-rods with wingnuts + diagonal push/pull struts (removed when stripped)
  const tieYs = [188, 266, 336, 388];
  const tiesMarkup =
    tiesOk && !stripped
      ? `<g>` +
        tieYs
          .map(
            (ty) =>
              `<line x1="226" y1="${ty}" x2="470" y2="${ty}" stroke="#1E293B" stroke-width="3.2"/>` +
              `<polygon points="222,${ty - 9} 234,${ty} 222,${ty + 9}" fill="url(#wp-grad-brass)" stroke="#78350F" stroke-width="1"/>` +
              `<polygon points="474,${ty - 9} 462,${ty} 474,${ty + 9}" fill="url(#wp-grad-brass)" stroke="#78350F" stroke-width="1"/>`,
          )
          .join('') +
        // Diagonal push-pull steel struts (right prop stops at x=496, 18px clear of pressure diagram at x=514!)
        `<line x1="242" y1="210" x2="180" y2="416" stroke="#ED1A3B" stroke-width="5.5" stroke-linecap="round"/>` +
        `<line x1="454" y1="210" x2="496" y2="416" stroke="#ED1A3B" stroke-width="5.5" stroke-linecap="round"/>` +
        `<rect x="166" y="410" width="28" height="8" rx="2" fill="#1B1918"/>` +
        `<rect x="482" y="410" width="24" height="8" rx="2" fill="#1B1918"/>` +
        `</g>`
      : '';

  // Hydrostatic pressure triangle & 5 depth rows (x=514..640)
  const pressureYs = [170, 224, 278, 332, 386];
  const pressureRows = profile
    .map((pt, idx) => {
      const py = pressureYs[idx];
      const arrowLen = Math.round(14 + pt.ratio * 46);
      const ax2 = 516 + arrowLen;
      return (
        `<line x1="516" y1="${py}" x2="${ax2}" y2="${py}" stroke="${idx >= 3 ? '#DC2626' : '#2563EB'}" stroke-width="${idx >= 3 ? 2.6 : 1.8}" marker-end="${idx >= 3 ? 'url(#wp-arrow-red-end)' : 'url(#wp-arrow-end)'}"/>` +
        `<text x="638" y="${py}" text-anchor="end" dominant-baseline="central" fill="${idx >= 3 ? '#991B1B' : '#1E3A8A'}" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800" style="font-variant-numeric:tabular-nums">${escapeSvgText(`${pt.pressureKpa.toFixed(1).replace('.', ',')} kPa`)}</text>`
      );
    })
    .join('');

  // Interactive SVG Hotspots (all >= 84x78)
  const hsPour = renderHitTarget({
    id: 'w4-hs-pour',
    x: 296,
    y: 72,
    width: 116,
    height: 78,
    label: poured ? 'Betonstort-druktest geslaagd' : 'Start hydrostatische betonstort-druktest',
    active: stepIndex === 5 && !poured,
    done: poured,
    disabled: poured,
    minHit: 80,
    content:
      `<polygon points="310,114 398,114 374,146 334,146" fill="url(#wp-grad-steel)" stroke="#334155" stroke-width="1.6"/>` +
      `<text x="354" y="96" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">Storttrechter</text>`,
    dataAttrs: { 'w4-action': 'start-pour' },
  });

  const hsPanels =
    stepIndex === 2
      ? renderHitTarget({
          id: 'w4-hs-panels',
          x: 208,
          y: 132,
          width: 84,
          height: 130,
          label: 'Betonplex schotten en vuren gordingen plaatsen',
          active: true,
          minHit: 80,
          content:
            `<rect x="234" y="148" width="46" height="106" rx="4" fill="#FEF3C7" fill-opacity="0.55" stroke="#D97706" stroke-width="1.8" stroke-dasharray="5 3"/>` +
            renderPillLabel({
              x: 118,
              y: 156,
              text: 'Schotten',
              tone: 'warn',
              fontSize: 10.5,
              maxWidth: 104,
            }),
          dataAttrs: { 'w4-action': 'panels-ok' },
        })
      : '';

  const hsTies =
    stepIndex === 3
      ? renderHitTarget({
          id: 'w4-hs-ties',
          x: 96,
          y: 286,
          width: 106,
          height: 120,
          label: 'Centerpennen (extra dicht onderaan) en druk-/trekschoren monteren',
          active: true,
          minHit: 80,
          content:
            `<rect x="104" y="294" width="90" height="72" rx="6" fill="#FEF3C7" fill-opacity="0.55" stroke="#D97706" stroke-width="1.8" stroke-dasharray="5 3"/>` +
            renderPillLabel({
              x: 148,
              y: 390,
              text: 'Centerpennen',
              tone: 'warn',
              fontSize: 10.5,
              maxWidth: 116,
            }),
          dataAttrs: { 'w4-action': 'ties-ok' },
        })
      : '';

  const hsCover =
    stepIndex === 4
      ? renderHitTarget({
          id: 'w4-hs-cover',
          x: 306,
          y: 200,
          width: 84,
          height: 130,
          label: '35 mm betondekking-afstandhouders en ontkistingsolie aanbrengen',
          active: true,
          minHit: 80,
          content: renderPillLabel({
            x: 348,
            y: 265,
            text: '35 mm',
            tone: 'info',
            fontSize: 10.5,
            maxWidth: 72,
          }),
          dataAttrs: { 'w4-action': 'cover-ok' },
        })
      : '';

  // Top-right Gauge: Pressure in Part B, Curing Strength in Part C
  const topGauge = isPartC
    ? renderGauge({
        x: 670,
        y: 8,
        width: 230,
        value: state.cureMpa,
        max: 20,
        unit: 'N/mm²',
        label: 'Druksterkte',
        dangerThreshold: 8,
        warnThreshold: 11.9,
        invertDanger: true,
      })
    : renderGauge({
        x: 670,
        y: 8,
        width: 230,
        value: poured ? 57.6 : 0,
        max: 65,
        unit: 'kPa',
        label: 'Druk onder',
        warnThreshold: 40,
        dangerThreshold: state.bulgeHazard ? 20 : 62,
      });

  const checklistBottomText = stripped
    ? 'Ontkist & circulair ✓'
    : isPartC
      ? state.cureHours >= MIN_STRIP_HOURS
        ? '24 uur · Veilig ontkisten ✓'
        : '4 uur · Nog te jong!'
      : poured
        ? 'Druktest 57,6 kPa OK ✓'
        : 'Stortvoorbereiding actief';
  const checklistBottomTone = stripped || (isPartC && state.cureHours >= MIN_STRIP_HOURS)
    ? 'ok'
    : isPartC
      ? 'danger'
      : poured
        ? 'ok'
        : 'info';

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 540" data-testid="game-svg" role="img" aria-label="Wandbekisting, hydrostatische druktest en veilig ontkisten voor B1-K1-W4">` +
    `${engine.svgDefs}` +
    `<style>` +
    `.w4-concrete-rise{transform-box:fill-box;transform-origin:center bottom;animation:w4-rise .6s ease-out}@keyframes w4-rise{from{transform:scaleY(.08)}to{transform:scaleY(1)}}` +
    `.w4-bulge-anim{animation:w4-bulge .45s ease-in-out 2}@keyframes w4-bulge{0%,100%{transform:scaleX(1)}50%{transform:scaleX(1.06)}}` +
    `@media (prefers-reduced-motion:reduce){.w4-concrete-rise,.w4-bulge-anim{animation:none}}` +
    `</style>` +
    `<rect x="0" y="0" width="920" height="540" fill="url(#wp-grid-blueprint)"/>` +
    // Top HUD
    renderPillLabel({
      x: 20,
      y: 28,
      text: isPartC ? 'B1-K1-W4 · Deel C: Veilig Ontkisten' : 'B1-K1-W4 · Deel B: Wandbekisting',
      tone: 'dark',
      anchor: 'start',
      fontSize: 12,
      maxWidth: 310,
    }) +
    topGauge +
    // Main Formwork Cutaway Frame (x=20..650, y=68..478)
    `<rect x="20" y="68" width="630" height="410" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.6" filter="url(#wp-shadow-sm)"/>` +
    // Concrete footing base
    `<rect x="40" y="416" width="590" height="42" rx="4" fill="url(#wp-hatch-concrete)" stroke="#64748B" stroke-width="1.4"/>` +
    // Wall cavity & concrete fill
    `<rect x="282" y="152" width="132" height="264" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.2" stroke-dasharray="4 3"/>` +
    concreteFill +
    rebarMarkup +
    coverMarkup +
    panelsMarkup +
    tiesMarkup +
    // Hydrostatic diagram (x=514..640)
    `<line x1="514" y1="152" x2="514" y2="416" stroke="#1B1918" stroke-width="1.6"/>` +
    `<polygon points="514,152 578,416 514,416" fill="#DBEAFE" opacity="0.45"/>` +
    renderPillLabel({
      x: 566,
      y: 98,
      text: 'p = γ·h (24 kN/m³)',
      tone: 'info',
      fontSize: 10.5,
      maxWidth: 156,
    }) +
    pressureRows +
    // Hotspots
    hsPour +
    hsPanels +
    hsTies +
    hsCover +
    // Right Checklist Card (x=670..900, y=68..478)
    `<rect x="670" y="68" width="230" height="410" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.5" filter="url(#wp-shadow-sm)"/>` +
    `<path d="M670 80 Q670 68 682 68 H888 Q900 68 900 80 V100 H670 Z" fill="#1B1918"/>` +
    `<text x="785" y="88" text-anchor="middle" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800" letter-spacing="0.04em">BEKISTING-CHECKLIST</text>` +
    // 5 Rows (60px inter-row pitch)
    `<text x="686" y="120" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">1. SCHOTTEN &amp; GORDING</text>` +
    `<text x="686" y="140" fill="${state.hasPanels ? '#15803D' : '#1B1918'}" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">${state.hasPanels ? '18 mm betonplex + gording ✓' : 'Nog niet gemonteerd'}</text>` +
    `<line x1="684" y1="158" x2="886" y2="158" stroke="#E2E5EA" stroke-width="1"/>` +
    `<text x="686" y="180" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">2. CENTERPENNEN</text>` +
    `<text x="686" y="200" fill="${tiesOk ? '#15803D' : '#1B1918'}" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">${tiesOk ? 'Dicht onderaan + schoren ✓' : 'Nog niet verankerd'}</text>` +
    `<line x1="684" y1="218" x2="886" y2="218" stroke="#E2E5EA" stroke-width="1"/>` +
    `<text x="686" y="240" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">3. DEKKING &amp; OLIE</text>` +
    `<text x="686" y="260" fill="${state.hasCoverAndOil ? '#15803D' : '#1B1918'}" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">${state.hasCoverAndOil ? '35 mm + ontkistingsolie ✓' : 'Nog aan te brengen'}</text>` +
    `<line x1="684" y1="278" x2="886" y2="278" stroke="#E2E5EA" stroke-width="1"/>` +
    `<text x="686" y="300" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">4. HYDROSTATISCHE TEST</text>` +
    `<text x="686" y="320" fill="${poured ? '#15803D' : '#92400E'}" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">${poured ? '57,6 kPa · 0,2 mm OK ✓' : 'Wacht op storttest'}</text>` +
    `<line x1="684" y1="338" x2="886" y2="338" stroke="#E2E5EA" stroke-width="1"/>` +
    `<text x="686" y="360" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">5. VERHARDING / ONTKISTEN</text>` +
    `<text x="686" y="380" fill="${stripped ? '#15803D' : state.cureHours >= MIN_STRIP_HOURS ? '#15803D' : '#DC2626'}" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">${stripped ? 'Veilig ontkist ✓' : `${state.cureHours} uur · ${state.cureMpa.toFixed(1).replace('.', ',')} N/mm²`}</text>` +
    renderPillLabel({
      x: 785,
      y: 442,
      text: checklistBottomText,
      tone: checklistBottomTone,
      fontSize: 10.5,
      maxWidth: 212,
    }) +
    // Bottom Dimension Line
    renderDimensionLine({
      x1: 196,
      y1: 506,
      x2: 464,
      y2: 506,
      label: 'Wand 200 mm · Dekking 35 mm',
      tone: 'dark',
      maxWidth: 260,
    }) +
    `</svg>`
  );
}

export function createGame(engine) {
  let stageEl = null;
  let controlsEl = null;
  let state = createInitialW4State();
  let renderedControlsStep = -1;

  function updateSubStatus() {
    const idx = getActiveStepIndex(engine);
    if (idx >= STEPS.length) {
      engine.setSubStatus('Profiel, bekisting & ontkisten voltooid ✓');
      return;
    }
    const part = idx < 2 ? 'Deel A' : idx < 6 ? 'Deel B' : 'Deel C';
    engine.setSubStatus(`${part} · Stap ${idx + 1}/${STEPS.length}: ${STEPS[idx].norm}`);
  }

  function renderStage() {
    if (!stageEl) return;
    const stepIndex = getActiveStepIndex(engine);
    stageEl.innerHTML =
      stepIndex < 2
        ? renderSceneASvg(state, engine, stepIndex)
        : renderSceneBCSvg(state, engine, stepIndex);
  }

  function updatePlumbVisualsInPlace() {
    const plumb = evaluatePlumbState(state.xMm, state.yMm);
    const xColor = plumb.xOk ? '#16A34A' : plumb.xStatus === 'warn' ? '#D97706' : '#DC2626';
    const yColor = plumb.yOk ? '#16A34A' : plumb.yStatus === 'warn' ? '#D97706' : '#DC2626';

    if (stageEl && typeof stageEl.querySelector === 'function') {
      const bubbleX = stageEl.querySelector('#w4-bubble-x');
      if (bubbleX) bubbleX.setAttribute('transform', `translate(${plumb.xBubbleOffsetPx}, 0)`);
      const bubbleY = stageEl.querySelector('#w4-bubble-y');
      if (bubbleY) bubbleY.setAttribute('transform', `translate(${plumb.yBubbleOffsetPx}, 0)`);
      const vialX = stageEl.querySelector('#w4-vial-x');
      if (vialX) {
        vialX.setAttribute('stroke', xColor);
        if (plumb.xOk) vialX.setAttribute('filter', 'url(#wp-glow-ok)');
        else vialX.removeAttribute('filter');
      }
      const vialY = stageEl.querySelector('#w4-vial-y');
      if (vialY) {
        vialY.setAttribute('stroke', yColor);
        if (plumb.yOk) vialY.setAttribute('filter', 'url(#wp-glow-ok)');
        else vialY.removeAttribute('filter');
      }
      const rX = stageEl.querySelector('#w4-readout-x');
      if (rX) {
        rX.textContent = formatSignedMm(plumb.xMm);
        rX.setAttribute('fill', xColor);
      }
      const rY = stageEl.querySelector('#w4-readout-y');
      if (rY) {
        rY.textContent = formatSignedMm(plumb.yMm);
        rY.setAttribute('fill', yColor);
      }
      const profileG = stageEl.querySelector('#w4-profile-group');
      if (profileG) {
        profileG.setAttribute('transform', `rotate(${(plumb.xMm * 1.15).toFixed(2)}, 260, 412)`);
      }
      const vRect = stageEl.querySelector('#w4-verdict-rect');
      const vText = stageEl.querySelector('#w4-verdict-text');
      if (vRect && vText) {
        vRect.setAttribute('fill', plumb.bothOk ? '#DCFCE7' : '#FEF3C7');
        vRect.setAttribute('stroke', plumb.bothOk ? '#16A34A' : '#D97706');
        vText.setAttribute('fill', plumb.bothOk ? '#14532D' : '#92400E');
        vText.textContent = plumb.bothOk
          ? 'X & Y te lood (≤ ±1,0 mm/m) ✓'
          : 'Stel X- en Y-bel tussen de strepen';
      }
    }

    if (controlsEl && typeof controlsEl.querySelector === 'function') {
      const badgeX = controlsEl.querySelector('[data-wp-axis="x"]');
      if (badgeX) {
        badgeX.textContent = `${formatSignedMm(plumb.xMm)}${plumb.xOk ? ' ✓' : ''}`;
        badgeX.setAttribute('data-status', plumb.xStatus);
        badgeX.className = `w4-axis-badge is-${plumb.xStatus}`;
      }
      const badgeY = controlsEl.querySelector('[data-wp-axis="y"]');
      if (badgeY) {
        badgeY.textContent = `${formatSignedMm(plumb.yMm)}${plumb.yOk ? ' ✓' : ''}`;
        badgeY.setAttribute('data-status', plumb.yStatus);
        badgeY.className = `w4-axis-badge is-${plumb.yStatus}`;
      }
      const overall = controlsEl.querySelector('[data-wp-role="plumb-status"]');
      if (overall) {
        overall.textContent = plumb.bothOk
          ? 'Beide assen binnen ±1,0 mm/m — klaar om vast te zetten ✓'
          : `Nog af te stellen (norm: ≤ ±1,0 mm/m op X en Y)`;
        overall.setAttribute('data-status', plumb.bothOk ? 'ok' : 'pending');
        overall.className = `w4-overall-status ${plumb.bothOk ? 'is-ok' : 'is-pending'}`;
      }
      const sX = controlsEl.querySelector('#w4-slider-x');
      if (sX && Number(sX.value) !== plumb.xMm) sX.value = String(plumb.xMm);
      const sY = controlsEl.querySelector('#w4-slider-y');
      if (sY && Number(sY.value) !== plumb.yMm) sY.value = String(plumb.yMm);
    }
  }

  function renderControls(force = false) {
    if (!controlsEl) return;
    const stepIndex = getActiveStepIndex(engine);
    if (!force && stepIndex === renderedControlsStep && stepIndex === 1) {
      updatePlumbVisualsInPlace();
      return;
    }
    renderedControlsStep = stepIndex;

    if (stepIndex >= STEPS.length) {
      controlsEl.innerHTML =
        `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">` +
        `<span class="w4-overall-status is-ok" data-status="ok">✓ Alle 7 stappen (stelprofiel, bekisting, storttest &amp; ontkisten) geslaagd</span>` +
        `</div>`;
      return;
    }

    if (stepIndex === 0) {
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;min-width:0;">` +
        `<div style="font-size:0.88rem;font-weight:700;color:var(--wp-ink);">Deel A · Stap 1: Hoe plaats je de 2 schoren aan het metselprofiel?</div>` +
        `<div class="wp-tool-grid">` +
        `<button type="button" class="wp-tool-btn" data-w4-action="brace" data-w4-mode="perpendicular-90"><span>2 schoren haaks op elkaar (90° — X- en Y-vlak)</span></button>` +
        `<button type="button" class="wp-tool-btn" data-w4-action="brace" data-w4-mode="colinear-180"><span>2 schoren in één lijn (180°)</span></button>` +
        `</div>` +
        `</div>`;
      return;
    }

    if (stepIndex === 1) {
      const plumb = evaluatePlumbState(state.xMm, state.yMm);
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;min-width:0;">` +
        `<div class="w4-slider-row">` +
        `<div class="w4-slider-head">` +
        `<label for="w4-slider-x" class="wp-label" style="margin:0;">X-as (zijwaarts lood stellen)</label>` +
        `<span class="w4-axis-badge is-${plumb.xStatus}" data-wp-axis="x" data-status="${plumb.xStatus}">${escapeSvgText(`${formatSignedMm(plumb.xMm)}${plumb.xOk ? ' ✓' : ''}`)}</span>` +
        `</div>` +
        `<div class="w4-slider-controls">` +
        `<button type="button" class="wp-btn wp-btn-ghost wp-btn-sm" data-w4-action="nudge" data-axis="x" data-delta="-0.5" aria-label="X-as 0,5 mm/m naar links">−0,5</button>` +
        `<input id="w4-slider-x" type="range" class="wp-range" min="${SLIDER_MIN_MM}" max="${SLIDER_MAX_MM}" step="${SLIDER_STEP_MM}" value="${plumb.xMm}" aria-label="X-as afwijking in millimeter per meter"/>` +
        `<button type="button" class="wp-btn wp-btn-ghost wp-btn-sm" data-w4-action="nudge" data-axis="x" data-delta="0.5" aria-label="X-as 0,5 mm/m naar rechts">+0,5</button>` +
        `</div>` +
        `</div>` +
        `<div class="w4-slider-row">` +
        `<div class="w4-slider-head">` +
        `<label for="w4-slider-y" class="wp-label" style="margin:0;">Y-as (voor/achter lood stellen)</label>` +
        `<span class="w4-axis-badge is-${plumb.yStatus}" data-wp-axis="y" data-status="${plumb.yStatus}">${escapeSvgText(`${formatSignedMm(plumb.yMm)}${plumb.yOk ? ' ✓' : ''}`)}</span>` +
        `</div>` +
        `<div class="w4-slider-controls">` +
        `<button type="button" class="wp-btn wp-btn-ghost wp-btn-sm" data-w4-action="nudge" data-axis="y" data-delta="-0.5" aria-label="Y-as 0,5 mm/m naar voren">−0,5</button>` +
        `<input id="w4-slider-y" type="range" class="wp-range" min="${SLIDER_MIN_MM}" max="${SLIDER_MAX_MM}" step="${SLIDER_STEP_MM}" value="${plumb.yMm}" aria-label="Y-as afwijking in millimeter per meter"/>` +
        `<button type="button" class="wp-btn wp-btn-ghost wp-btn-sm" data-w4-action="nudge" data-axis="y" data-delta="0.5" aria-label="Y-as 0,5 mm/m naar achteren">+0,5</button>` +
        `</div>` +
        `</div>` +
        `<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">` +
        `<span class="w4-overall-status ${plumb.bothOk ? 'is-ok' : 'is-pending'}" data-wp-role="plumb-status" data-status="${plumb.bothOk ? 'ok' : 'pending'}">${escapeSvgText(plumb.bothOk ? 'Beide assen binnen ±1,0 mm/m — klaar om vast te zetten ✓' : 'Nog af te stellen (norm: ≤ ±1,0 mm/m op X en Y)')}</span>` +
        `<button type="button" class="wp-btn wp-btn-primary" data-w4-action="confirm-plumb">Loodstand vastzetten</button>` +
        `</div>` +
        `</div>`;
      return;
    }

    if (stepIndex >= 2 && stepIndex <= 5) {
      let stepControls = '';
      if (stepIndex === 2) {
        stepControls =
          `<div style="font-size:0.88rem;font-weight:700;color:var(--wp-ink);">Deel B · Stap 3: Monteer de bekistingswanden met voldoende buigstijfheid:</div>` +
          `<div class="wp-tool-grid">` +
          `<button type="button" class="wp-tool-btn" data-w4-action="panels-ok"><span>Betonplex schotten (18 mm) + vuren gordingen plaatsen</span></button>` +
          `<button type="button" class="wp-tool-btn" data-w4-action="panels-no-walers"><span>Alleen losse betonplex platen (zonder gordingen)</span></button>` +
          `</div>`;
      } else if (stepIndex === 3) {
        stepControls =
          `<div style="font-size:0.88rem;font-weight:700;color:var(--wp-ink);">Deel B · Stap 4 (Allround): Hoe veranker je de bekisting tegen hydrostatische betondruk (57,6 kPa onderaan)?</div>` +
          `<div class="wp-tool-grid">` +
          `<button type="button" class="wp-tool-btn" data-w4-action="ties-ok"><span>Centerpennen extra dicht onderaan + schuine druk-/trekschoren</span></button>` +
          `<button type="button" class="wp-tool-btn" data-w4-action="ties-weak"><span>Centerpennen alleen bovenin / wijd uit elkaar onderaan</span></button>` +
          `</div>`;
      } else if (stepIndex === 4) {
        stepControls =
          `<div style="font-size:0.88rem;font-weight:700;color:var(--wp-ink);">Deel B · Stap 5: Borg de betondekking op de wapening en behandel het betonplex:</div>` +
          `<div class="wp-tool-grid">` +
          `<button type="button" class="wp-tool-btn" data-w4-action="cover-ok"><span>35 mm betondekking-afstandhouders + ontkistingsolie aanbrengen</span></button>` +
          `<button type="button" class="wp-tool-btn" data-w4-action="cover-zero"><span>Wapening direct tegen betonplex plaatsen (0 mm dekking)</span></button>` +
          `</div>`;
      } else {
        stepControls =
          `<div style="font-size:0.88rem;font-weight:700;color:var(--wp-ink);">Deel B · Stap 6: Alle bekistingsonderdelen zijn gemonteerd. Voer nu de hydrostatische betonstort-druktest uit!</div>`;
      }

      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;min-width:0;">` +
        stepControls +
        `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">` +
        `<button type="button" class="wp-btn wp-btn-primary" data-w4-action="start-pour" ${state.pourPassed ? 'disabled aria-disabled="true"' : ''}>` +
        `Start Betonstort (Druktest 57,6 kPa)</button>` +
        `</div>` +
        `</div>`;
      return;
    }

    // Step 7: Deel C — Veilig ontkisten
    const cured = state.cureHours >= MIN_STRIP_HOURS;
    controlsEl.innerHTML =
      `<div style="display:flex;flex-direction:column;gap:10px;min-width:0;">` +
      `<div style="font-size:0.88rem;font-weight:700;color:var(--wp-ink);">Deel C · Stap 7: Huidige verharding: ${state.cureHours} uur (${state.cureMpa.toFixed(1).replace('.', ',')} N/mm² · norm ≥ 24 uur &amp; ≥ 12,0 N/mm²).</div>` +
      `<div class="wp-tool-grid">` +
      `<button type="button" class="wp-tool-btn${cured ? ' is-done' : ''}" data-w4-action="advance-cure" ${cured ? 'disabled aria-disabled="true" style="cursor:default"' : ''}>` +
      `<span>${cured ? '✓ Verharding gecontroleerd: 24 uur (14,8 N/mm²)' : 'Uitharding controleren: wacht tot 24 uur (14,8 N/mm²)'}</span></button>` +
      `<button type="button" class="wp-btn wp-btn-primary" data-w4-action="strip-formwork" ${state.stripped ? 'disabled aria-disabled="true"' : ''}>` +
      `Bekisting ontkisten &amp; betonplex schoonmaken</button>` +
      `</div>` +
      `</div>`;
  }

  function renderAll(forceControls = false) {
    updateSubStatus();
    renderStage();
    renderControls(forceControls);
  }

  function handleAction(action, param1, param2) {
    if (engine.isCompleted()) return;
    const stepIndex = getActiveStepIndex(engine);

    if (action === 'brace' && stepIndex === 0) {
      const res = validateBracePlacement(param1);
      if (res.ok) {
        state.bracesMode = 'perpendicular-90';
        state.braceErrorFlash = false;
        engine.audio.playWood();
        engine.completeStep('schoren-haaks', res.title, res.body, res.norm);
        renderAll(true);
      } else {
        state.braceErrorFlash = true;
        engine.recordMistake(res.title, res.body, res.norm);
        renderStage();
      }
      return;
    }

    if (action === 'nudge' && stepIndex === 1) {
      const delta = Number(param2) || 0;
      if (param1 === 'x') {
        state.xMm = Number(
          Math.max(SLIDER_MIN_MM, Math.min(SLIDER_MAX_MM, state.xMm + delta)).toFixed(1),
        );
      } else if (param1 === 'y') {
        state.yMm = Number(
          Math.max(SLIDER_MIN_MM, Math.min(SLIDER_MAX_MM, state.yMm + delta)).toFixed(1),
        );
      }
      engine.audio.playStep();
      updatePlumbVisualsInPlace();
      return;
    }

    if (action === 'confirm-plumb' && stepIndex === 1) {
      const plumb = evaluatePlumbState(state.xMm, state.yMm);
      if (plumb.bothOk) {
        state.plumbLocked = true;
        engine.audio.playLevel();
        engine.completeStep(
          'lood-stellen',
          `Metselprofiel exact te lood gesteld (X: ${formatSignedMm(plumb.xMm)}, Y: ${formatSignedMm(plumb.yMm)})!`,
          'Beide assen liggen binnen de norm van ±1,0 mm/m. De metselaar kan nu op dit strakke stelprofiel lagenmaat uitzetten. Door naar Deel B: Wandbekisting.',
          'Lood ±1 mm/m',
        );
        renderAll(true);
      } else {
        engine.recordMistake(
          NORM_ERRORS.outOfPlumb.title,
          `Huidige afwijking: X = ${formatSignedMm(plumb.xMm)}, Y = ${formatSignedMm(plumb.yMm)}. ${NORM_ERRORS.outOfPlumb.body}`,
          NORM_ERRORS.outOfPlumb.norm,
        );
      }
      return;
    }

    if (action === 'panels-ok' && stepIndex === 2) {
      state.hasPanels = true;
      state.bulgeHazard = false;
      engine.audio.playWood();
      engine.completeStep(
        'schotten-gordingen',
        '18 mm betonplex schotten & vuren gordingen gemonteerd!',
        'De horizontale vuren gordingen verdelen de betondruk over de schotten zodat het 18 mm betonplex stijf en vlak blijft tijdens het storten.',
        'Bekisting',
      );
      renderAll(true);
      return;
    }

    if (action === 'panels-no-walers' && stepIndex === 2) {
      state.bulgeHazard = true;
      state.bulgeNonce += 1;
      engine.recordMistake(NORM_ERRORS.noWalers.title, NORM_ERRORS.noWalers.body, NORM_ERRORS.noWalers.norm);
      renderStage();
      return;
    }

    if (action === 'ties-ok' && stepIndex === 3) {
      const res = validateTiePattern('dense-bottom-with-struts');
      state.tiePattern = 'dense-bottom-with-struts';
      state.bulgeHazard = false;
      engine.audio.playWood();
      engine.completeStep('centerpennen-schoren', res.title, res.body, res.norm);
      renderAll(true);
      return;
    }

    if (action === 'ties-weak' && stepIndex === 3) {
      const res = validateTiePattern('top-only-sparse-bottom');
      state.bulgeHazard = true;
      state.bulgeNonce += 1;
      engine.recordMistake(res.title, res.body, res.norm);
      renderStage();
      return;
    }

    if (action === 'cover-ok' && stepIndex === 4) {
      state.hasCoverAndOil = true;
      state.bulgeHazard = false;
      engine.audio.playMeasure();
      engine.completeStep(
        'dekking-olie',
        '35 mm betondekking-afstandhouders & ontkistingsolie aangebracht!',
        'De wapening is duurzaam beschermd tegen corrosie (35 mm dekking volgens NEN-EN 1992-1-1) en de ontkistingsolie zorgt voor een glad betonoppervlak en herbruikbare schotten.',
        'Betondekking 35 mm',
      );
      renderAll(true);
      return;
    }

    if (action === 'cover-zero' && stepIndex === 4) {
      engine.recordMistake(NORM_ERRORS.zeroCover.title, NORM_ERRORS.zeroCover.body, NORM_ERRORS.zeroCover.norm);
      return;
    }

    if (action === 'start-pour' && stepIndex >= 2 && stepIndex <= 5) {
      const check = validateFormworkForPour(state);
      if (check.ok) {
        state.pourLevel = 1;
        state.pourPassed = true;
        state.bulgeHazard = false;
        engine.completeStep('betonstort-test', check.title, check.body, check.norm);
        renderAll(true);
      } else {
        state.bulgeHazard = true;
        state.bulgeNonce += 1;
        engine.recordMistake(check.title, check.body, check.norm);
        renderStage();
      }
      return;
    }

    if (action === 'advance-cure' && stepIndex === 6) {
      state.cureHours = 24;
      state.cureMpa = 14.8;
      state.stripErrorFlash = false;
      engine.audio.playMeasure();
      engine.setInfo(
        'Verharding gecontroleerd: 24 uur · 14,8 N/mm²!',
        'De druksterkte voldoet ruim aan de ondergrens van 12,0 N/mm² (≥ 24 uur). Je kunt nu veilig ontkisten en het betonplex schoonmaken voor hergebruik.',
        'Arbo / Betonverharding',
      );
      renderAll(true);
      return;
    }

    if (action === 'strip-formwork' && stepIndex === 6) {
      const check = validateStrippingReadiness(state.cureHours, state.cureMpa);
      if (check.ok) {
        state.stripped = true;
        state.stripErrorFlash = false;
        engine.completeStep('veilig-ontkisten', check.title, check.body, check.norm);
        renderAll(true);
      } else {
        state.stripErrorFlash = true;
        engine.recordMistake(check.title, check.body, check.norm);
        renderStage();
      }
    }
  }

  function onStageClick(event) {
    if (event.detail >= 2) return;
    const target = event.target && typeof event.target.closest === 'function'
      ? event.target.closest('.wp-hit-target')
      : null;
    if (!target || target.getAttribute('aria-disabled') === 'true') return;
    handleAction(target.getAttribute('data-w4-action'), target.getAttribute('data-w4-mode'), null);
  }

  function onControlsClick(event) {
    const btn = event.target && typeof event.target.closest === 'function'
      ? event.target.closest('button[data-w4-action]')
      : null;
    if (!btn || btn.disabled || btn.getAttribute('aria-disabled') === 'true') return;
    const action = btn.getAttribute('data-w4-action');
    if (event.detail >= 2 && action !== 'nudge') return;
    handleAction(
      action,
      btn.getAttribute('data-w4-mode') || btn.getAttribute('data-axis'),
      btn.getAttribute('data-delta'),
    );
  }

  function onControlsInput(event) {
    const target = event.target;
    if (!target || !target.id) return;
    if (getActiveStepIndex(engine) !== 1) return;
    if (target.id === 'w4-slider-x') {
      state.xMm = Number(Number(target.value).toFixed(1));
      updatePlumbVisualsInPlace();
    } else if (target.id === 'w4-slider-y') {
      state.yMm = Number(Number(target.value).toFixed(1));
      updatePlumbVisualsInPlace();
    }
  }

  return {
    mount(nextStageEl, nextControlsEl) {
      ensureW4Styles();
      stageEl = nextStageEl;
      controlsEl = nextControlsEl;
      state = createInitialW4State();
      renderedControlsStep = -1;
      if (stageEl && typeof stageEl.addEventListener === 'function') {
        stageEl.addEventListener('click', onStageClick);
      }
      if (controlsEl && typeof controlsEl.addEventListener === 'function') {
        controlsEl.addEventListener('click', onControlsClick);
        controlsEl.addEventListener('input', onControlsInput);
        controlsEl.addEventListener('change', onControlsInput);
      }
      renderAll(true);
    },
    reset() {
      state = createInitialW4State();
      renderedControlsStep = -1;
      renderAll(true);
    },
    getState() {
      return {
        ...state,
        plumb: evaluatePlumbState(state.xMm, state.yMm),
        formworkCheck: validateFormworkForPour(state),
      };
    },
  };
}
