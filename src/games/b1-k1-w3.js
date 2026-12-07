import {
  escapeSvgText,
  renderDimensionLine,
  renderGauge,
  renderHitTarget,
  renderPillLabel,
} from '../shared/svg-workshop.js';

export const GAME_ID = 'b1-k1-w3';

export const STEPS = Object.freeze([
  Object.freeze({
    id: 'tekening',
    label: 'Constructietekening bestuderen & overleg uitvoerder',
    level: 'Niv. 2 & 3',
    norm: 'KD B1-K1-W3',
  }),
  Object.freeze({
    id: 'leidingen',
    label: 'Röntgen-scan & elektra/water spannings- en drukloos maken',
    level: 'Niv. 2 & 3',
    norm: 'VCA / NEN 1010',
  }),
  Object.freeze({
    id: 'pbm',
    label: 'Verplichte PBM voor stof, splinters en gehoor aantrekken',
    level: 'Niv. 2 & 3',
    norm: 'Arbo / PBM',
  }),
  Object.freeze({
    id: 'stempelen',
    label: 'Tijdelijke ondersteuning plaatsen (slof, badding & bouwstempels)',
    level: 'Niv. 3',
    norm: 'Krachtenverdeling',
  }),
  Object.freeze({
    id: 'demonteren',
    label: 'Van boven naar beneden demonteren & asbestcheck uitvoeren',
    level: 'Niv. 2 & 3',
    norm: 'Arbo / Circulair',
  }),
  Object.freeze({
    id: 'overdracht',
    label: 'Reststabiliteit controleren & werkzone overdragen aan uitvoerder',
    level: 'Niv. 2 & 3',
    norm: 'KD B1-K1-W3',
  }),
]);

export const FLOOR_LOAD_KN = 18.4;
export const PROP_COUNT = 2;
export const REQUIRED_PPE = Object.freeze(['bril', 'masker', 'gehoor', 's3']);
export const SHORING_ORDER = Object.freeze(['slof', 'badding', 'stempels']);

const PPE_LABELS = Object.freeze({
  bril: 'Veiligheidsbril',
  masker: 'FFP3 stofmasker',
  gehoor: 'Gehoorbescherming',
  s3: 'S3 schoenen & handschoenen',
});

export const NORM_ERRORS = Object.freeze({
  wrongBearing: Object.freeze({
    title: 'Onjuiste constructie-inschatting!',
    body: 'De houten vloerbalklaag (70×195 mm) draagt haaks op deze tussenwand met 18,4 kN vloerbelasting. Slopen als niet-dragend veroorzaakt directe doorbuiging of instorting.',
    norm: 'Krachtenverdeling',
    hazardType: 'beam-sag',
  }),
  noPlan: Object.freeze({
    title: 'Eerst tekening & overleg met uitvoerder!',
    body: 'Volgens KD B1-K1-W3 bestudeer je altijd eerst de constructietekening en stem je de sloopwijze af met je direct leidinggevende voordat je een constructiedeel aanraakt.',
    norm: 'KD B1-K1-W3',
    hazardType: 'no-plan',
  }),
  utilityShock: Object.freeze({
    title: 'Leidinggevaar: 230V elektra & water onder druk!',
    body: 'In een renovatiewand zitten verborgen 230V-elektra en een waterleiding (3 bar). Zonder leidingdetectie en spannings-/drukloos afsluiten ontstaat elektrocutie- en waterschadegevaar.',
    norm: 'VCA / NEN 1010',
    hazardType: 'utility-shock',
  }),
  noPpe: Object.freeze({
    title: 'Onvoldoende PBM voor demontagewerk!',
    body: 'Bij hak-, zaag- en breekwerk in renovatie zijn veiligheidsbril, FFP3-stofmasker (kwarts-/stucstof), gehoorbescherming (>85 dB) en S3-schoenen met handschoenen verplicht.',
    norm: 'Arbo / PBM',
    hazardType: 'no-ppe',
  }),
  noShoring: Object.freeze({
    title: 'GEVAAR: Dragende wand zonder stempels geraakt!',
    body: 'De houten vloerbalklaag (18,4 kN) zakt direct door! Plaats bij een dragende wand altijd eerst drukverdelende vloerslof, onderslagbalk (badding) en uitgedraaide bouwstempels vóór demontage.',
    norm: 'Krachtenverdeling',
    hazardType: 'beam-sag',
  }),
  noSoleplate: Object.freeze({
    title: 'Geen bouwstempel zonder drukverdelende vloerslof!',
    body: 'Een stalen bouwstempel draagt 9,2 kN puntlast. Rechtstreeks op houten vloerplanken zonder drukverdelende vloerslof ponst de voetplaat direct door de vloer heen.',
    norm: 'Krachtenverdeling',
    hazardType: 'beam-sag',
  }),
  shoringOrder: Object.freeze({
    title: 'Onjuiste opbouwvolgorde van de ondersteuning!',
    body: 'Bouw de tijdelijke stempeling systematisch op: eerst de drukverdelende vloerslof op de vloer, daarna de onderslagbalk (badding) onder de balklaag en tenslotte de 2 stalen bouwstempels.',
    norm: 'Krachtenverdeling',
    hazardType: 'no-plan',
  }),
  bottomUpDemo: Object.freeze({
    title: 'Niet onderlangs wegbreken met voorhamer!',
    body: 'Demonteer altijd gecontroleerd van boven naar beneden met koevoet en reciprozaag: zo voorkom je vallend metselwerk en blijft herbruikbaar meranti-hout heel voor circulair hergebruik.',
    norm: 'Arbo / Circulair',
    hazardType: 'no-ppe',
  }),
  asbestosCut: Object.freeze({
    title: 'STOP: Asbestverdacht materiaal NOOIT bewerken!',
    body: 'Grijs vezelig plaatmateriaal in een jaren-30 woning kan asbest bevatten. Nooit zagen of breken (ook niet met FFP3!): werk direct stilleggen, ruimte verlaten en melden bij de uitvoerder (SC-530).',
    norm: 'Arbobesluit / Asbest',
    hazardType: 'asbestos-hazard',
  }),
  earlyPropRemoval: Object.freeze({
    title: 'GEVAAR: Bouwstempels te vroeg weggehaald!',
    body: 'Zonder geplaatste en opgespannen definitieve draagbalk (IPE/HEA) moeten de bouwstempels de volledige 18,4 kN vloerlast blijven opvangen tot na overdracht en balkmontage.',
    norm: 'Krachtenverdeling',
    hazardType: 'beam-sag',
  }),
});

export function createInitialW3State() {
  return {
    xrayOn: false,
    hasScanned: false,
    drawingConfirmed: false,
    utilitiesShutOff: false,
    ppeEquipped: [],
    shoringParts: [],
    dismantlePhase: 0,
    handoverDone: false,
    activeHazard: null,
    hazardNonce: 0,
  };
}

export function validatePpeSelection(equippedList) {
  const unique = new Set(
    Array.isArray(equippedList)
      ? equippedList.filter((item) => REQUIRED_PPE.includes(item))
      : [],
  );
  const missing = REQUIRED_PPE.filter((item) => !unique.has(item));
  return {
    ok: missing.length === 0,
    missing,
    equippedCount: unique.size,
    totalRequired: REQUIRED_PPE.length,
  };
}

export function computeStructuralLoads(state) {
  const s = state || createInitialW3State();
  if (s.activeHazard === 'beam-sag') {
    return {
      wallLoadKn: 24.0,
      propLoadKn: 0.0,
      perPropKn: 0.0,
      status: 'danger',
      sagging: true,
    };
  }
  const hasFullShoring =
    Array.isArray(s.shoringParts) && SHORING_ORDER.every((part) => s.shoringParts.includes(part));
  if (hasFullShoring) {
    return {
      wallLoadKn: 0.0,
      propLoadKn: FLOOR_LOAD_KN,
      perPropKn: Number((FLOOR_LOAD_KN / PROP_COUNT).toFixed(1)),
      status: 'safe',
      sagging: false,
    };
  }
  return {
    wallLoadKn: FLOOR_LOAD_KN,
    propLoadKn: 0.0,
    perPropKn: 0.0,
    status: 'warn',
    sagging: false,
  };
}

export function validateDemolitionPrerequisites(state) {
  const s = state || createInitialW3State();
  if (!s.drawingConfirmed) {
    return { ok: false, missingStep: 'tekening', errorKey: 'noPlan', ...NORM_ERRORS.noPlan };
  }
  if (!s.utilitiesShutOff) {
    return { ok: false, missingStep: 'leidingen', errorKey: 'utilityShock', ...NORM_ERRORS.utilityShock };
  }
  if (!validatePpeSelection(s.ppeEquipped).ok) {
    return { ok: false, missingStep: 'pbm', errorKey: 'noPpe', ...NORM_ERRORS.noPpe };
  }
  const hasFullShoring =
    Array.isArray(s.shoringParts) && SHORING_ORDER.every((part) => s.shoringParts.includes(part));
  if (!hasFullShoring) {
    if (Array.isArray(s.shoringParts) && s.shoringParts.includes('stempels') && !s.shoringParts.includes('slof')) {
      return { ok: false, missingStep: 'stempelen', errorKey: 'noSoleplate', ...NORM_ERRORS.noSoleplate };
    }
    return { ok: false, missingStep: 'stempelen', errorKey: 'noShoring', ...NORM_ERRORS.noShoring };
  }
  return { ok: true };
}

export function validateShoringStep(currentParts, nextPart) {
  const parts = Array.isArray(currentParts) ? currentParts.slice() : [];
  if (nextPart === 'direct-op-vloer') {
    return { ok: false, errorKey: 'noSoleplate', ...NORM_ERRORS.noSoleplate };
  }
  const prefixValid =
    parts.length <= SHORING_ORDER.length && parts.every((p, idx) => p === SHORING_ORDER[idx]);
  if (!prefixValid) {
    return { ok: false, errorKey: 'shoringOrder', ...NORM_ERRORS.shoringOrder };
  }
  const expected = SHORING_ORDER[parts.length];
  if (!expected || nextPart !== expected) {
    return { ok: false, errorKey: 'shoringOrder', ...NORM_ERRORS.shoringOrder };
  }
  const nextParts = [...parts, nextPart];
  return {
    ok: true,
    nextParts,
    complete: nextParts.length === SHORING_ORDER.length,
  };
}

export function evaluateDismantleChoice(dismantlePhase, choiceId) {
  if (dismantlePhase === 0) {
    if (choiceId === 'top-down') {
      return {
        ok: true,
        nextPhase: 1,
        stepComplete: false,
        norm: 'Arbo / Circulair',
        title: 'Bovenzijde veilig gedemonteerd — LET OP onderaan!',
        body: 'Het meranti kozijn is heel uitgenomen voor hergebruik. Achter het onderste stucwerk komt een grijs vezelig plaatje tevoorschijn dat sterk op asbest lijkt. Wat doe je nu?',
      };
    }
    return { ok: false, errorKey: 'bottomUpDemo', ...NORM_ERRORS.bottomUpDemo };
  }
  if (dismantlePhase === 1) {
    if (choiceId === 'stop-report-asbestos') {
      return {
        ok: true,
        nextPhase: 2,
        stepComplete: true,
        norm: 'Arbobesluit / Asbest',
        title: 'Werk direct stilgelegd & asbestverdachte plaat gemeld!',
        body: 'Uitstekend gehandeld volgens Arbobesluit en SC-530! Na gecertificeerde vrijgave is de doorbraak veilig afgerond en het meranti-kozijn apart gezet voor circulair hergebruik.',
      };
    }
    return { ok: false, errorKey: 'asbestosCut', ...NORM_ERRORS.asbestosCut };
  }
  if (dismantlePhase === 2) {
    return { ok: true, nextPhase: 2, stepComplete: true };
  }
  return { ok: false, errorKey: 'bottomUpDemo', ...NORM_ERRORS.bottomUpDemo };
}

export function evaluateHandoverChoice(choiceId) {
  if (choiceId === 'inspect-handover') {
    return {
      ok: true,
      norm: 'KD B1-K1-W3',
      title: 'Werkzone gecontroleerd en veilig overgedragen!',
      body: 'De 2 bouwstempels blijven op spanning staan (18,4 kN), het herbruikbare meranti-hout is gespaard en de uitvoerder heeft de werkzone vrijgegeven voor plaatsing van de stalen draagbalk.',
    };
  }
  return { ok: false, errorKey: 'earlyPropRemoval', ...NORM_ERRORS.earlyPropRemoval };
}

function getActiveStepIndex(engine) {
  for (let i = 0; i < STEPS.length; i += 1) {
    if (!engine.isStepDone(STEPS[i].id)) return i;
  }
  return STEPS.length;
}

function renderW3Svg(state, engine) {
  const stepIndex = getActiveStepIndex(engine);
  const loads = computeStructuralLoads(state);
  const ppe = validatePpeSelection(state.ppeEquipped);
  const hasSlof = state.shoringParts.includes('slof');
  const hasBadding = state.shoringParts.includes('badding');
  const hasProps = state.shoringParts.includes('stempels');
  const hasFullShoring = SHORING_ORDER.every((p) => state.shoringParts.includes(p));
  const wallGone = state.dismantlePhase >= 2;
  const wallHalf = state.dismantlePhase === 1;

  // Joist beam visuals
  const joistEnds = [46, 130, 214, 298, 382, 466, 550, 616];
  const joistsMarkup = joistEnds
    .map(
      (jx) =>
        `<rect x="${jx}" y="94" width="24" height="54" rx="2" fill="url(#wp-wood-vuren-v)" stroke="#78350F" stroke-width="1.3"/>` +
        `<line x1="${jx + 4}" y1="98" x2="${jx + 20}" y2="144" stroke="#92400E" stroke-width="0.9" opacity="0.6"/>` +
        `<line x1="${jx + 20}" y1="98" x2="${jx + 4}" y2="144" stroke="#92400E" stroke-width="0.9" opacity="0.6"/>`,
    )
    .join('');

  // Wall + Meranti door frame artwork inside opening (x=248..428, y=164..424)
  let centerWallMarkup = '';
  if (!wallGone) {
    if (!wallHalf) {
      centerWallMarkup =
        `<rect x="248" y="164" width="180" height="260" fill="url(#wp-hatch-masonry)" stroke="#64748B" stroke-width="1.4"/>` +
        `<rect x="248" y="164" width="180" height="260" fill="url(#w3-grad-plaster)" opacity="${state.xrayOn ? '0.32' : '0.88'}"/>` +
        // Meranti doorway
        `<rect x="284" y="220" width="108" height="204" fill="url(#wp-wood-meranti)" stroke="#5C2D14" stroke-width="1.8"/>` +
        `<rect x="296" y="232" width="84" height="192" fill="#F8FAFC" stroke="#78350F" stroke-width="1.4"/>` +
        `<rect x="306" y="246" width="64" height="72" rx="2" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1"/>` +
        `<rect x="306" y="330" width="64" height="78" rx="2" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1"/>` +
        `<circle cx="368" cy="322" r="4" fill="url(#wp-grad-brass)" stroke="#78350F" stroke-width="1"/>`;
    } else {
      // Phase 5b: top dismantled, lower masonry + gray fibrous asbestos-suspect board exposed
      centerWallMarkup =
        `<rect x="248" y="164" width="180" height="170" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="5 4"/>` +
        `<rect x="248" y="334" width="180" height="90" fill="url(#wp-hatch-masonry)" stroke="#64748B" stroke-width="1.5"/>` +
        `<rect x="276" y="348" width="124" height="58" rx="3" fill="url(#w3-pattern-asbestos)" stroke="#DC2626" stroke-width="2.4"/>` +
        `<polygon points="338,354 352,374 324,374" fill="#FACC15" stroke="#1B1918" stroke-width="1.3"/>` +
        `<line x1="338" y1="360" x2="338" y2="367" stroke="#1B1918" stroke-width="2"/>` +
        `<circle cx="338" cy="371" r="1.3" fill="#1B1918"/>` +
        renderPillLabel({
          x: 338,
          y: 388,
          text: 'Asbestverdacht!',
          tone: 'danger',
          fontSize: 10.5,
          maxWidth: 140,
        });
    }
  } else {
    // Fully dismantled opening + stacked circular meranti frame
    centerWallMarkup =
      `<rect x="248" y="164" width="180" height="260" fill="#ECFDF5" opacity="0.55" stroke="#16A34A" stroke-width="1.8" stroke-dasharray="6 4"/>` +
      renderPillLabel({
        x: 338,
        y: 330,
        text: 'Doorbraak vrij ✓',
        tone: 'ok',
        fontSize: 11,
        maxWidth: 152,
      }) +
      // Circular saved meranti stack on floor
      `<rect x="276" y="400" width="124" height="11" rx="2" fill="url(#wp-wood-meranti)" stroke="#5C2D14" stroke-width="1.2"/>` +
      `<rect x="282" y="412" width="112" height="11" rx="2" fill="url(#wp-wood-meranti)" stroke="#5C2D14" stroke-width="1.2"/>`;
  }

  // X-ray overlay: hidden 230V electric conduit + 3 bar water pipe + load arrows
  const xrayOverlay = state.xrayOn
    ? `<g class="w3-xray-sweep">` +
      `<rect x="24" y="76" width="628" height="390" fill="url(#w3-grad-xray-bg)" opacity="0.24"/>` +
      `<rect x="24" y="76" width="628" height="390" fill="url(#w3-pattern-xray-scan)"/>` +
      // Load arrows on joists
      `<line x1="210" y1="138" x2="210" y2="162" stroke="#38BDF8" stroke-width="2.5" marker-end="url(#wp-arrow-red-end)"/>` +
      `<line x1="338" y1="138" x2="338" y2="162" stroke="#38BDF8" stroke-width="2.5" marker-end="url(#wp-arrow-red-end)"/>` +
      `<line x1="466" y1="138" x2="466" y2="162" stroke="#38BDF8" stroke-width="2.5" marker-end="url(#wp-arrow-red-end)"/>` +
      renderPillLabel({
        x: 338,
        y: 114,
        text: 'Balklaag ↓ 18,4 kN',
        tone: loads.sagging ? 'danger' : hasFullShoring ? 'ok' : 'info',
        fontSize: 11,
        maxWidth: 204,
      }) +
      (!wallGone
        ? // 230V Electric conduit (left side of wall)
          `<path d="M580 218 H266 V282 H234 V416" fill="none" stroke="${state.utilitiesShutOff ? '#64748B' : '#FACC15'}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${state.utilitiesShutOff ? '6 4' : 'none'}"/>` +
          // 3 bar Copper water pipe (right side of wall)
          `<path d="M580 238 H416 V416" fill="none" stroke="${state.utilitiesShutOff ? '#64748B' : '#38BDF8'}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${state.utilitiesShutOff ? '6 4' : 'none'}"/>` +
          renderPillLabel({
            x: 184,
            y: 213,
            text: state.utilitiesShutOff ? '0V UIT ✓' : '230V AAN',
            tone: state.utilitiesShutOff ? 'ok' : 'danger',
            fontSize: 10.5,
            maxWidth: 104,
          }) +
          renderPillLabel({
            x: 472,
            y: 213,
            text: state.utilitiesShutOff ? '0 bar UIT ✓' : 'Water 3 bar',
            tone: state.utilitiesShutOff ? 'ok' : 'info',
            fontSize: 10.5,
            maxWidth: 104,
          })
        : '') +
      `</g>`
    : '';

  // Hazard effects (sparks / beam sag cracks)
  const hazardEffect =
    state.activeHazard === 'utility-shock'
      ? `<g class="w3-spark-active">` +
        `<polygon points="274,230 260,256 274,256 266,282 292,248 278,248" fill="#FACC15" stroke="#DC2626" stroke-width="1.6"/>` +
        `<circle cx="416" cy="264" r="14" fill="#38BDF8" opacity="0.55"/>` +
        `<circle cx="430" cy="282" r="8" fill="#60A5FA" opacity="0.7"/>` +
        `</g>`
      : state.activeHazard === 'beam-sag'
        ? `<g class="w3-spark-active">` +
          `<path d="M296 154 L314 176 L304 196 M372 154 L356 178 L368 198" fill="none" stroke="#ED1A3B" stroke-width="3" stroke-linecap="round"/>` +
          `</g>`
        : '';

  // Shoring elements (slof, badding, 2x red acro-props)
  const slofMarkup = hasSlof
    ? `<rect x="136" y="408" width="404" height="16" rx="2" fill="url(#wp-wood-vuren)" stroke="#78350F" stroke-width="1.6" filter="url(#wp-shadow-sm)"/>`
    : '';
  const baddingMarkup = hasBadding
    ? `<rect x="136" y="164" width="404" height="22" rx="2" fill="url(#wp-wood-vuren)" stroke="#78350F" stroke-width="1.6" filter="url(#wp-shadow-sm)"/>`
    : '';
  const propsMarkup = hasProps
    ? `<g class="w3-prop-rise">` +
      // Left steel acro-prop (x=182)
      `<rect x="166" y="186" width="32" height="7" rx="1.5" fill="url(#wp-grad-steel-dark)"/>` +
      `<rect x="176" y="193" width="12" height="106" fill="url(#wp-grad-steel)" stroke="#334155" stroke-width="1.2"/>` +
      `<rect x="172" y="294" width="20" height="108" rx="2" fill="url(#w3-grad-prop-red)" stroke="#7F1D1D" stroke-width="1.3"/>` +
      `<rect x="166" y="286" width="32" height="10" rx="2" fill="url(#wp-grad-brass)" stroke="#78350F" stroke-width="1"/>` +
      `<rect x="166" y="401" width="32" height="7" rx="1.5" fill="url(#wp-grad-steel-dark)"/>` +
      // Right steel acro-prop (x=494)
      `<rect x="478" y="186" width="32" height="7" rx="1.5" fill="url(#wp-grad-steel-dark)"/>` +
      `<rect x="488" y="193" width="12" height="106" fill="url(#wp-grad-steel)" stroke="#334155" stroke-width="1.2"/>` +
      `<rect x="484" y="294" width="20" height="108" rx="2" fill="url(#w3-grad-prop-red)" stroke="#7F1D1D" stroke-width="1.3"/>` +
      `<rect x="478" y="286" width="32" height="10" rx="2" fill="url(#wp-grad-brass)" stroke="#78350F" stroke-width="1"/>` +
      `<rect x="478" y="401" width="32" height="7" rx="1.5" fill="url(#wp-grad-steel-dark)"/>` +
      (hasFullShoring
        ? renderPillLabel({
            x: 182,
            y: 298,
            text: '9,2 kN ✓',
            tone: 'ok',
            fontSize: 10.5,
            maxWidth: 94,
          }) +
          renderPillLabel({
            x: 494,
            y: 298,
            text: '9,2 kN ✓',
            tone: 'ok',
            fontSize: 10.5,
            maxWidth: 94,
          })
        : '') +
      `</g>`
    : '';

  // 4 Interactive SVG Hotspots (all >= 80x78)
  const hsXray = renderHitTarget({
    id: 'w3-hs-xray',
    x: 28,
    y: 82,
    width: 108,
    height: 80,
    label: state.xrayOn ? 'Röntgen-scan uitschakelen' : 'Röntgen-scan inschakelen om balklaag en leidingen te zien',
    active: state.xrayOn,
    minHit: 80,
    content:
      `<rect x="36" y="88" width="92" height="68" rx="9" fill="${state.xrayOn ? '#0F172A' : '#FFFFFF'}" stroke="${state.xrayOn ? '#38BDF8' : '#1B1918'}" stroke-width="2" filter="url(#wp-shadow-sm)"/>` +
      `<circle cx="82" cy="114" r="14" fill="none" stroke="${state.xrayOn ? '#38BDF8' : '#ED1A3B'}" stroke-width="2.4"/>` +
      `<line x1="72" y1="114" x2="92" y2="114" stroke="${state.xrayOn ? '#38BDF8' : '#ED1A3B'}" stroke-width="2"/>` +
      `<line x1="82" y1="104" x2="82" y2="124" stroke="${state.xrayOn ? '#38BDF8' : '#ED1A3B'}" stroke-width="2"/>` +
      `<text x="82" y="145" text-anchor="middle" fill="${state.xrayOn ? '#FFFFFF' : '#1B1918'}" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">Röntgen</text>`,
    dataAttrs: { 'w3-action': 'toggle-xray' },
  });

  const hsUtilities = renderHitTarget({
    id: 'w3-hs-utilities',
    x: 538,
    y: 182,
    width: 108,
    height: 84,
    label: state.utilitiesShutOff
      ? 'Meterkast: elektra 0V en water 0 bar afgesloten'
      : 'Meterkast: elektra (230V) en waterleiding spannings- en drukloos afsluiten',
    active: stepIndex === 1 && !state.utilitiesShutOff,
    done: state.utilitiesShutOff,
    disabled: state.utilitiesShutOff,
    minHit: 80,
    content:
      `<rect x="546" y="188" width="92" height="72" rx="8" fill="${state.utilitiesShutOff ? '#F0FDF4' : '#FFFFFF'}" stroke="${state.utilitiesShutOff ? '#16A34A' : '#475569'}" stroke-width="1.8" filter="url(#wp-shadow-sm)"/>` +
      `<rect x="562" y="198" width="24" height="28" rx="3" fill="#1B1918"/>` +
      `<rect x="568" y="${state.utilitiesShutOff ? '214' : '204'}" width="12" height="8" rx="1.5" fill="${state.utilitiesShutOff ? '#16A34A' : '#ED1A3B'}"/>` +
      `<circle cx="614" cy="212" r="12" fill="none" stroke="${state.utilitiesShutOff ? '#16A34A' : '#2563EB'}" stroke-width="3"/>` +
      `<line x1="606" y1="212" x2="622" y2="212" stroke="${state.utilitiesShutOff ? '#16A34A' : '#2563EB'}" stroke-width="2.5"/>` +
      `<text x="592" y="250" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">Meterkast</text>`,
    dataAttrs: { 'w3-action': 'shutoff-utilities' },
  });

  const hsShoring = renderHitTarget({
    id: 'w3-hs-shoring',
    x: 134,
    y: 282,
    width: 98,
    height: 124,
    label: hasFullShoring
      ? 'Bouwstempels op spanning (18,4 kN)'
      : 'Tijdelijke ondersteuning plaatsen (slof, badding en bouwstempels)',
    active: stepIndex === 3 && !hasFullShoring,
    done: hasFullShoring,
    disabled: hasFullShoring,
    minHit: 80,
    content: hasProps
      ? ''
      : `<rect x="142" y="294" width="82" height="100" rx="8" fill="#FFFFFF" fill-opacity="0.72" stroke="${stepIndex === 3 ? '#ED1A3B' : '#94A3B8'}" stroke-width="1.6" stroke-dasharray="5 4"/>` +
        `<line x1="183" y1="306" x2="183" y2="334" stroke="#64748B" stroke-width="4" stroke-linecap="round"/>` +
        `<text x="183" y="356" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">Stempelen</text>`,
    dataAttrs: { 'w3-action': 'shoring-hotspot' },
  });

  const hsWall = renderHitTarget({
    id: 'w3-hs-wall',
    x: 266,
    y: 236,
    width: 144,
    height: 180,
    label: wallGone
      ? 'Dragende wand veilig gedemonteerd'
      : 'Dragende tussenwand gecontroleerd demonteren',
    active: stepIndex === 4 && !wallGone,
    done: wallGone,
    disabled: wallGone,
    minHit: 80,
    content: '',
    dataAttrs: { 'w3-action': 'attempt-demolish' },
  });

  // Right Telemetry Card (x=676..900, y=74..468)
  const ppeChipColor = (key) => (state.ppeEquipped.includes(key) ? '#16A34A' : '#CBD5E1');
  const cardStatusText =
    stepIndex >= STEPS.length
      ? 'Overdracht akkoord ✓'
      : loads.sagging
        ? 'GEVAAR · Doorbuiging!'
        : hasFullShoring
          ? 'Stempels dragen 18,4 kN'
          : 'Wand draagt 18,4 kN';
  const cardStatusTone =
    stepIndex >= STEPS.length ? 'ok' : loads.sagging ? 'danger' : hasFullShoring ? 'ok' : 'warn';

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 540" data-testid="game-svg" role="img" aria-label="Renovatie-Röntgen en gecontroleerde demontage voor B1-K1-W3">` +
    `${engine.svgDefs}` +
    `<defs>` +
    `<linearGradient id="w3-grad-plaster" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#F4F1EA"/><stop offset="100%" stop-color="#E6E0D4"/></linearGradient>` +
    `<linearGradient id="w3-grad-xray-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0F172A"/><stop offset="100%" stop-color="#1E293B"/></linearGradient>` +
    `<linearGradient id="w3-grad-prop-red" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#B91C1C"/><stop offset="50%" stop-color="#EF4444"/><stop offset="100%" stop-color="#991B1B"/></linearGradient>` +
    `<pattern id="w3-pattern-xray-scan" width="8" height="8" patternUnits="userSpaceOnUse"><line x1="0" y1="4" x2="8" y2="4" stroke="#38BDF8" stroke-width="0.9" opacity="0.18"/></pattern>` +
    `<pattern id="w3-pattern-asbestos" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#9CA3AF"/><path d="M0 10 L10 0 M-2 2 L2 -2 M8 12 L12 8" stroke="#4B5563" stroke-width="1.2"/></pattern>` +
    `</defs>` +
    `<style>` +
    `.w3-sag-active{animation:w3-sag .55s ease-in-out 2}@keyframes w3-sag{0%,100%{transform:translateY(0)}40%{transform:translateY(9px)}70%{transform:translateY(4px)}}` +
    `.w3-spark-active{animation:w3-spark .4s ease-in-out 3}@keyframes w3-spark{0%,100%{opacity:1}50%{opacity:.25}}` +
    `.w3-prop-rise{transform-box:fill-box;transform-origin:center bottom;animation:w3-prop-up .32s ease-out}@keyframes w3-prop-up{from{transform:scaleY(.88)}to{transform:scaleY(1)}}` +
    `.w3-xray-sweep{animation:w3-fade .22s ease-out}@keyframes w3-fade{from{opacity:.2}to{opacity:1}}` +
    `@media (prefers-reduced-motion:reduce){.w3-sag-active,.w3-spark-active,.w3-prop-rise,.w3-xray-sweep{animation:none}}` +
    `</style>` +
    `<rect x="0" y="0" width="920" height="540" fill="url(#wp-grid-blueprint)"/>` +
    // Top HUD
    renderPillLabel({
      x: 20,
      y: 30,
      text: 'B1-K1-W3 · Renovatie-Röntgen',
      tone: 'dark',
      anchor: 'start',
      fontSize: 12,
      maxWidth: 256,
    }) +
    renderPillLabel({
      x: 304,
      y: 30,
      text: state.xrayOn ? 'Röntgen: AAN' : 'Röntgen: UIT',
      tone: state.xrayOn ? 'info' : 'light',
      anchor: 'start',
      fontSize: 11.5,
      maxWidth: 156,
    }) +
    renderGauge({
      x: 676,
      y: 10,
      width: 224,
      value: loads.wallLoadKn,
      max: 25,
      unit: 'kN',
      label: 'Wandlast',
      warnThreshold: 12,
      dangerThreshold: 20,
    }) +
    // Cross-section Room Frame (x=20..656, y=74..468)
    `<rect x="20" y="74" width="636" height="394" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.6" filter="url(#wp-shadow-sm)"/>` +
    // Interior room walls background
    `<rect x="24" y="164" width="628" height="260" fill="#F8FAFC"/>` +
    `<rect x="24" y="164" width="224" height="260" fill="url(#w3-grad-plaster)" stroke="#CBD5E1" stroke-width="1"/>` +
    `<rect x="428" y="164" width="224" height="260" fill="url(#w3-grad-plaster)" stroke="#CBD5E1" stroke-width="1"/>` +
    // Wooden subfloor & concrete foundation
    `<rect x="24" y="424" width="628" height="16" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.2"/>` +
    `<rect x="24" y="440" width="628" height="24" fill="url(#wp-hatch-concrete)" stroke="#64748B" stroke-width="1.2"/>` +
    // Upper Floor Joist Layer (animates sag on structural hazard!)
    `<g class="${loads.sagging ? 'w3-sag-active' : ''}" data-hazard-nonce="${state.hazardNonce}">` +
    `<rect x="24" y="76" width="628" height="18" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.2"/>` +
    `<rect x="24" y="94" width="628" height="54" fill="#FEF3C7" opacity="0.45"/>` +
    joistsMarkup +
    `<rect x="24" y="148" width="628" height="16" fill="#E2E8F0" stroke="#64748B" stroke-width="1.2"/>` +
    `</g>` +
    // Center wall / doorway / asbestos / open passage
    centerWallMarkup +
    // Shoring layer
    slofMarkup +
    baddingMarkup +
    propsMarkup +
    // X-ray overlay & hazard flashes
    xrayOverlay +
    hazardEffect +
    // 4 interactive SVG hotspots
    hsXray +
    hsUtilities +
    hsShoring +
    hsWall +
    // Right Telemetry Card (x=676..900, y=74..468)
    `<rect x="676" y="74" width="224" height="394" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.5" filter="url(#wp-shadow-sm)"/>` +
    `<path d="M676 86 Q676 74 688 74 H888 Q900 74 900 86 V106 H676 Z" fill="#1B1918"/>` +
    `<text x="788" y="94" text-anchor="middle" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800" letter-spacing="0.04em">STATUS &amp; VEILIGHEID</text>` +
    // Row 1: Constructie
    `<text x="692" y="130" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">1. CONSTRUCTIE</text>` +
    `<text x="692" y="150" fill="${state.drawingConfirmed ? '#15803D' : '#1B1918'}" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">${state.drawingConfirmed ? 'Dragend 18,4 kN ✓' : 'Nog niet gecontroleerd'}</text>` +
    `<line x1="690" y1="166" x2="886" y2="166" stroke="#E2E5EA" stroke-width="1"/>` +
    // Row 2: Leidingen
    `<text x="692" y="188" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">2. LEIDINGEN</text>` +
    `<text x="692" y="208" fill="${state.utilitiesShutOff ? '#15803D' : '#DC2626'}" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">${state.utilitiesShutOff ? '0V &amp; 0 bar veilig ✓' : '230V &amp; 3 bar ACTIEF!'}</text>` +
    `<line x1="690" y1="224" x2="886" y2="224" stroke="#E2E5EA" stroke-width="1"/>` +
    // Row 3: PBM (vector status blocks, zero colliding sub-labels)
    `<text x="692" y="246" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">${escapeSvgText(`3. PBM (${ppe.equippedCount}/4)`)}</text>` +
    `<rect x="692" y="256" width="40" height="22" rx="5" fill="${ppeChipColor('bril')}"/>` +
    `<rect x="740" y="256" width="40" height="22" rx="5" fill="${ppeChipColor('masker')}"/>` +
    `<rect x="788" y="256" width="40" height="22" rx="5" fill="${ppeChipColor('gehoor')}"/>` +
    `<rect x="836" y="256" width="40" height="22" rx="5" fill="${ppeChipColor('s3')}"/>` +
    `<circle cx="705" cy="267" r="4" fill="#FFFFFF"/><circle cx="719" cy="267" r="4" fill="#FFFFFF"/>` +
    `<polygon points="760,261 770,272 750,272" fill="#FFFFFF"/>` +
    `<path d="M801 271 A7 7 0 0 1 815 271" fill="none" stroke="#FFFFFF" stroke-width="2.4"/>` +
    `<path d="M848 272 H864 V266 H854 V261 H848 Z" fill="#FFFFFF"/>` +
    `<line x1="690" y1="288" x2="886" y2="288" stroke="#E2E5EA" stroke-width="1"/>` +
    // Row 4: Stempeling
    `<text x="692" y="308" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">4. STEMPELING (NIV. 3)</text>` +
    `<text x="692" y="328" fill="${hasFullShoring ? '#15803D' : '#92400E'}" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">${hasFullShoring ? 'Slof+badding+2×9,2 kN ✓' : `${state.shoringParts.length}/3 onderdelen geplaatst`}</text>` +
    `<line x1="690" y1="344" x2="886" y2="344" stroke="#E2E5EA" stroke-width="1"/>` +
    // Row 5: Demontage
    `<text x="692" y="366" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">5. DEMONTAGE</text>` +
    `<text x="692" y="386" fill="${wallGone ? '#15803D' : '#1B1918'}" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">${wallGone ? 'Circulair &amp; asbest-safe ✓' : wallHalf ? 'Asbeststop vereist!' : 'Nog niet gestart'}</text>` +
    renderPillLabel({
      x: 788,
      y: 436,
      text: cardStatusText,
      tone: cardStatusTone,
      fontSize: 11,
      maxWidth: 198,
    }) +
    // Bottom Dimension Line
    renderDimensionLine({
      x1: 248,
      y1: 506,
      x2: 428,
      y2: 506,
      label: 'Doorbraak 1800 mm',
      tone: 'dark',
      maxWidth: 196,
    }) +
    `</svg>`
  );
}

export function createGame(engine) {
  let stageEl = null;
  let controlsEl = null;
  let state = createInitialW3State();

  function updateSubStatus() {
    const idx = getActiveStepIndex(engine);
    if (idx >= STEPS.length) {
      engine.setSubStatus('Demontage & overdracht voltooid ✓');
      return;
    }
    engine.setSubStatus(`Stap ${idx + 1}/${STEPS.length}: ${STEPS[idx].norm}`);
  }

  function renderStage() {
    if (!stageEl) return;
    stageEl.innerHTML = renderW3Svg(state, engine);
  }

  function renderControls() {
    if (!controlsEl) return;
    const stepIndex = getActiveStepIndex(engine);
    const demoDone = engine.isStepDone('demonteren') || engine.isCompleted();

    const utilityBar =
      `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">` +
      `<button type="button" class="wp-btn wp-btn-sm ${state.xrayOn ? 'wp-btn-dark' : 'wp-btn-ghost'}" data-w3-action="toggle-xray" aria-pressed="${state.xrayOn ? 'true' : 'false'}">` +
      `${state.xrayOn ? 'Röntgen-scan: AAN' : 'Röntgen-scan inschakelen'}</button>` +
      `<button type="button" class="wp-btn wp-btn-sm wp-btn-dark" data-w3-action="attempt-demolish" ${demoDone ? 'disabled aria-disabled="true"' : ''}>` +
      `Wand demonteren</button>` +
      `</div>`;

    let stepContent = '';
    if (stepIndex >= STEPS.length) {
      stepContent =
        `<span class="wp-stat-pill is-complete is-ok" data-status="ok" style="background:var(--wp-ok-bg);color:var(--wp-ok-fg);border-color:var(--wp-ok-border);white-space:normal;max-width:100%;height:auto;line-height:1.35;border-radius:16px;">` +
        `✓ Alle 6 renovatie- en demontagestappen veilig voltooid</span>`;
    } else if (stepIndex === 0) {
      stepContent =
        `<div style="font-size:0.88rem;font-weight:700;color:var(--wp-ink);">Stap 1: Bestudeer de constructietekening &amp; stem af met de uitvoerder (tip: zet Röntgen aan):</div>` +
        `<div class="wp-tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr));">` +
        `<button type="button" class="wp-tool-btn" data-w3-action="plan-bearing" style="min-width:0;"><span style="min-width:0;overflow-wrap:anywhere;">Bevestig: Dragende wand (balklaag 18,4 kN) + plan akkoord uitvoerder</span></button>` +
        `<button type="button" class="wp-tool-btn" data-w3-action="plan-nonbearing" style="min-width:0;"><span style="min-width:0;overflow-wrap:anywhere;">Niet-dragende scheidingswand — direct slopen zonder plan</span></button>` +
        `</div>`;
    } else if (stepIndex === 1) {
      stepContent =
        `<div style="font-size:0.88rem;font-weight:700;color:var(--wp-ink);">Stap 2: Voer leidingdetectie uit (Röntgen) en maak leidingen spannings- en drukloos:</div>` +
        `<div class="wp-tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr));">` +
        `<button type="button" class="wp-tool-btn" data-w3-action="shutoff-utilities" style="min-width:0;"><span style="min-width:0;overflow-wrap:anywhere;">${state.hasScanned ? 'Elektra (230V) & waterleiding (3 bar) nu veilig afsluiten' : 'Scan met Röntgen & sluit elektra (230V) + water af'}</span></button>` +
        `<button type="button" class="wp-tool-btn" data-w3-action="leave-utilities-on" style="min-width:0;"><span style="min-width:0;overflow-wrap:anywhere;">Leidingen aan laten tijdens het voorbereiden</span></button>` +
        `</div>`;
    } else if (stepIndex === 2) {
      const ppeChecks = REQUIRED_PPE.map((key) => {
        const equipped = state.ppeEquipped.includes(key);
        return (
          `<label for="wp-w3-ppe-${key}" class="wp-tool-btn${equipped ? ' is-done' : ''}" style="cursor:pointer;justify-content:flex-start;gap:10px;min-width:0;">` +
          `<input id="wp-w3-ppe-${key}" type="checkbox" data-w3-check="ppe" data-ppe="${key}" ${equipped ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--wp-red);flex-shrink:0;"/>` +
          `<span style="min-width:0;overflow-wrap:anywhere;">${escapeSvgText(PPE_LABELS[key])}</span>` +
          `</label>`
        );
      }).join('');
      stepContent =
        `<div style="font-size:0.88rem;font-weight:700;color:var(--wp-ink);">Stap 3: Vink alle 4 verplichte PBM aan voor renovatie- en sloopwerk (<span data-w3-count="ppe">${state.ppeEquipped.length}</span>/4) en bevestig:</div>` +
        `<div class="wp-tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr));">${ppeChecks}</div>` +
        `<div style="display:flex;flex-wrap:wrap;gap:8px;">` +
        `<button type="button" class="wp-btn wp-btn-primary" data-w3-action="confirm-ppe" style="flex:1 1 220px;">PBM controleren &amp; aantrekken</button>` +
        `<button type="button" class="wp-btn wp-btn-ghost" data-w3-action="ppe-shortcut" style="flex:1 1 220px;">Alleen werkhandschoenen (kort klusje)</button>` +
        `</div>`;
    } else if (stepIndex === 3) {
      const shoringItems = [
        { key: 'slof', label: '1. Drukverdelende vloerslof op vloer' },
        { key: 'badding', label: '2. Onderslagbalk (badding) onder balklaag' },
        { key: 'stempels', label: '3. 2× Stalen bouwstempels uitdraaien (18,4 kN)' },
      ];
      const shoringChecks = shoringItems
        .map((item) => {
          const checked = state.shoringParts.includes(item.key);
          return (
            `<label for="wp-w3-shor-${item.key}" class="wp-tool-btn${checked ? ' is-done' : ''}" style="cursor:pointer;justify-content:flex-start;gap:10px;min-width:0;">` +
            `<input id="wp-w3-shor-${item.key}" type="checkbox" data-w3-check="shoring" data-part="${item.key}" ${checked ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--wp-red);flex-shrink:0;"/>` +
            `<span style="min-width:0;overflow-wrap:anywhere;">${escapeSvgText(item.label)}</span>` +
            `</label>`
          );
        })
        .join('');
      stepContent =
        `<div style="font-size:0.88rem;font-weight:700;color:var(--wp-ink);">Stap 4 (Allround): Bouw de tijdelijke ondersteuning volledig op (<span data-w3-count="shoring">${state.shoringParts.length}</span>/3) en zet op spanning:</div>` +
        `<div class="wp-tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr));">${shoringChecks}</div>` +
        `<div style="display:flex;flex-wrap:wrap;gap:8px;">` +
        `<button type="button" class="wp-btn wp-btn-primary" data-w3-action="confirm-shoring" style="flex:1 1 220px;">Stempeling op spanning vastzetten (18,4 kN)</button>` +
        `<button type="button" class="wp-btn wp-btn-ghost" data-w3-action="shoring" data-part="direct-op-vloer" style="flex:1 1 220px;">Stempel direct op vloerplanken (zonder slof)</button>` +
        `</div>`;
    } else if (stepIndex === 4) {
      if (state.dismantlePhase === 0) {
        stepContent =
          `<div style="font-size:0.88rem;font-weight:700;color:var(--wp-ink);">Stap 5a: Alle voorwaarden zijn op orde. Hoe demonteer je het kozijn en de wand?</div>` +
          `<div class="wp-tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr));">` +
          `<button type="button" class="wp-tool-btn" data-w3-action="dismantle" data-choice="top-down" style="min-width:0;"><span style="min-width:0;overflow-wrap:anywhere;">Van boven naar beneden demonteren (koevoet / reciprozaag, hout sparen)</span></button>` +
          `<button type="button" class="wp-tool-btn" data-w3-action="dismantle" data-choice="bottom-up" style="min-width:0;"><span style="min-width:0;overflow-wrap:anywhere;">Onderlangs wegbreken met voorhamer</span></button>` +
          `</div>`;
      } else {
        stepContent =
          `<div style="font-size:0.88rem;font-weight:700;color:var(--wp-err-fg);">Stap 5b · STOP-MOMENT: Achter het stucwerk zit een grijs vezelig plaatje (asbestverdacht). Wat doe je?</div>` +
          `<div class="wp-tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr));">` +
          `<button type="button" class="wp-tool-btn" data-w3-action="dismantle" data-choice="stop-report-asbestos" style="min-width:0;"><span style="min-width:0;overflow-wrap:anywhere;">Werk stilleggen, ruimte verlaten &amp; direct melden bij uitvoerder</span></button>` +
          `<button type="button" class="wp-tool-btn" data-w3-action="dismantle" data-choice="cut-with-mask" style="min-width:0;"><span style="min-width:0;overflow-wrap:anywhere;">Plaat gewoon doorzagen met FFP3-masker op</span></button>` +
          `</div>`;
      }
    } else {
      stepContent =
        `<div style="font-size:0.88rem;font-weight:700;color:var(--wp-ink);">Stap 6: De doorbraak is vrij en het hout is gespaard. Hoe rond je de overdracht af?</div>` +
        `<div class="wp-tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr));">` +
        `<button type="button" class="wp-tool-btn" data-w3-action="handover" data-choice="inspect-handover" style="min-width:0;"><span style="min-width:0;overflow-wrap:anywhere;">Reststabiliteit (18,4 kN op stempels) controleren &amp; overdragen aan uitvoerder</span></button>` +
        `<button type="button" class="wp-tool-btn" data-w3-action="handover" data-choice="remove-props-early" style="min-width:0;"><span style="min-width:0;overflow-wrap:anywhere;">Bouwstempels alvast verwijderen voor extra werkruimte</span></button>` +
        `</div>`;
    }

    controlsEl.innerHTML =
      `<div style="display:flex;flex-direction:column;gap:10px;min-width:0;">` +
      utilityBar +
      stepContent +
      `</div>`;
  }

  function renderAll() {
    updateSubStatus();
    renderStage();
    renderControls();
  }

  function triggerHazard(hazardType, title, body, norm) {
    state.activeHazard = hazardType;
    state.hazardNonce += 1;
    engine.recordMistake(title, body, norm);
    renderAll();
  }

  function handleAction(action, param) {
    if (engine.isCompleted()) return;
    const stepIndex = getActiveStepIndex(engine);

    if (action === 'toggle-xray') {
      state.xrayOn = !state.xrayOn;
      if (state.xrayOn) state.hasScanned = true;
      state.activeHazard = null;
      engine.audio.playMeasure();
      engine.setInfo(
        state.xrayOn ? 'Röntgen-scan ingeschakeld' : 'Röntgen-scan uitgeschakeld',
        state.xrayOn
          ? 'Je ziet nu de dragende vloerbalklaag (18,4 kN) en de verborgen 230V-elektra en 3 bar waterleiding in de wand.'
          : 'Normale aanzichtweergave hersteld. Je kunt de Röntgen-scan op elk moment kosteloos opnieuw inschakelen.',
        'Inspectie / Röntgen',
      );
      renderAll();
      return;
    }

    if (action === 'plan-bearing' && stepIndex === 0) {
      state.drawingConfirmed = true;
      state.xrayOn = true;
      state.hasScanned = true;
      state.activeHazard = null;
      engine.audio.playMeasure();
      engine.completeStep(
        'tekening',
        'Constructietekening bevestigd: dragende wand (18,4 kN)!',
        'Samen met de uitvoerder is vastgesteld dat de balklaag (70×195 mm) haaks op deze wand rust. Voer nu de leidingcontrole uit voordat er gestempeld of gedemonteerd wordt.',
        'KD B1-K1-W3',
      );
      renderAll();
      return;
    }

    if (action === 'plan-nonbearing' && stepIndex === 0) {
      triggerHazard(
        NORM_ERRORS.wrongBearing.hazardType,
        NORM_ERRORS.wrongBearing.title,
        NORM_ERRORS.wrongBearing.body,
        NORM_ERRORS.wrongBearing.norm,
      );
      return;
    }

    if (action === 'shutoff-utilities') {
      if (stepIndex === 0) {
        engine.setInfo(
          'Eerst constructietekening controleren',
          'Bestudeer eerst de constructietekening met de uitvoerder (Stap 1) voordat je de installaties in de meterkast afsluit.',
          'KD B1-K1-W3',
        );
        return;
      }
      if (stepIndex === 1 && !state.utilitiesShutOff) {
        if (!state.hasScanned) {
          state.xrayOn = true;
          state.hasScanned = true;
          engine.audio.playMeasure();
          engine.setInfo(
            'Leidingen gedetecteerd met Röntgen!',
            'De scan toont een 230V-elektraleiding en een 3 bar waterleiding in de wand. Klik nu nogmaals op afsluiten (of de meterkast) om beide veilig spannings- en drukloos te maken.',
            'VCA / NEN 1010',
          );
          renderAll();
          return;
        }
        state.utilitiesShutOff = true;
        state.activeHazard = null;
        engine.completeStep(
          'leidingen',
          'Elektra (0V) & waterleiding (0 bar) veilig afgesloten!',
          'Beide verborgen leidingen zijn gedetecteerd, spannings- en drukloos gemaakt en gemarkeerd bij de meterkast volgens VCA en NEN 1010.',
          'VCA / NEN 1010',
        );
        renderAll();
      }
      return;
    }

    if (action === 'leave-utilities-on' && stepIndex === 1) {
      triggerHazard(
        NORM_ERRORS.utilityShock.hazardType,
        NORM_ERRORS.utilityShock.title,
        NORM_ERRORS.utilityShock.body,
        NORM_ERRORS.utilityShock.norm,
      );
      return;
    }

    if (action === 'confirm-ppe' && stepIndex === 2) {
      const ppeCheck = validatePpeSelection(state.ppeEquipped);
      if (ppeCheck.ok) {
        state.activeHazard = null;
        engine.completeStep(
          'pbm',
          'Alle 4 verplichte PBM volledig aangetrokken!',
          'Met veiligheidsbril, FFP3-stofmasker, gehoorbescherming en S3-schoenen met werkhandschoenen ben je beschermd tegen kwartsstof, rondvliegende splinters en lawaai.',
          'Arbo / PBM',
        );
        renderAll();
      } else {
        triggerHazard(
          NORM_ERRORS.noPpe.hazardType,
          NORM_ERRORS.noPpe.title,
          `Ontbrekende PBM: ${ppeCheck.missing.map((m) => PPE_LABELS[m]).join(', ')}. ${NORM_ERRORS.noPpe.body}`,
          NORM_ERRORS.noPpe.norm,
        );
      }
      return;
    }

    if (action === 'ppe-shortcut' && stepIndex === 2) {
      triggerHazard(
        NORM_ERRORS.noPpe.hazardType,
        NORM_ERRORS.noPpe.title,
        NORM_ERRORS.noPpe.body,
        NORM_ERRORS.noPpe.norm,
      );
      return;
    }

    if (action === 'shoring-hotspot') {
      if (stepIndex < 3) {
        engine.setInfo(
          'Volg eerst de voorbereidende stappen',
          'Rond eerst constructietekening, leidingen afsluiten en PBM af voordat je de tijdelijke stempeling opbouwt.',
          'KD B1-K1-W3',
        );
        return;
      }
      if (stepIndex === 3) {
        const nextPart = SHORING_ORDER.find((p) => !state.shoringParts.includes(p));
        if (nextPart) {
          state.shoringParts = [...state.shoringParts, nextPart];
          engine.audio.playWood();
          if (state.shoringParts.length === SHORING_ORDER.length) {
            handleAction('confirm-shoring', null);
          } else {
            renderAll();
          }
        } else {
          handleAction('confirm-shoring', null);
        }
      }
      return;
    }

    if (action === 'confirm-shoring' && stepIndex === 3) {
      const hasAll = SHORING_ORDER.every((part) => state.shoringParts.includes(part));
      if (hasAll) {
        state.shoringParts = [...SHORING_ORDER];
        state.activeHazard = null;
        engine.audio.playWood();
        engine.completeStep(
          'stempelen',
          'Tijdelijke ondersteuning op spanning (2 × 9,2 kN = 18,4 kN)!',
          'Vloerslof, onderslagbalk (badding) en 2 stalen bouwstempels vangen nu de volledige vloerlast (18,4 kN) veilig op. De dragende wand is nu ontlast.',
          'Krachtenverdeling',
        );
        renderAll();
      } else if (state.shoringParts.includes('stempels') && !state.shoringParts.includes('slof')) {
        triggerHazard(
          NORM_ERRORS.noSoleplate.hazardType,
          NORM_ERRORS.noSoleplate.title,
          NORM_ERRORS.noSoleplate.body,
          NORM_ERRORS.noSoleplate.norm,
        );
      } else {
        triggerHazard(
          NORM_ERRORS.shoringOrder.hazardType,
          NORM_ERRORS.shoringOrder.title,
          NORM_ERRORS.shoringOrder.body,
          NORM_ERRORS.shoringOrder.norm,
        );
      }
      return;
    }

    if (action === 'shoring' && stepIndex === 3) {
      const res = validateShoringStep(state.shoringParts, param);
      if (!res.ok) {
        triggerHazard(res.hazardType, res.title, res.body, res.norm);
      }
      return;
    }

    if (action === 'attempt-demolish') {
      const check = validateDemolitionPrerequisites(state);
      if (!check.ok) {
        triggerHazard(check.hazardType, check.title, check.body, check.norm);
        return;
      }
      if (!engine.isStepDone('stempelen')) {
        const err =
          state.shoringParts.includes('stempels') && !state.shoringParts.includes('slof')
            ? NORM_ERRORS.noSoleplate
            : NORM_ERRORS.noShoring;
        triggerHazard(err.hazardType, err.title, err.body, err.norm);
        return;
      }
      if (stepIndex === 4) {
        if (state.dismantlePhase === 0) {
          handleAction('dismantle', 'top-down');
        } else {
          engine.setInfo(
            'Asbestverdacht materiaal blootgelegd!',
            'Kies onder de tekening hoe je volgens Arbobesluit / SC-530 handelt bij asbestverdacht plaatmateriaal.',
            'Arbobesluit / Asbest',
          );
        }
      }
      return;
    }

    if (action === 'dismantle' && stepIndex === 4) {
      const res = evaluateDismantleChoice(state.dismantlePhase, param);
      if (!res.ok) {
        triggerHazard(res.hazardType, res.title, res.body, res.norm);
        return;
      }
      state.dismantlePhase = res.nextPhase;
      state.activeHazard = null;
      if (res.stepComplete) {
        engine.completeStep('demonteren', res.title, res.body, res.norm);
      } else {
        engine.audio.playSaw();
        engine.setInfo(res.title, res.body, res.norm);
      }
      renderAll();
      return;
    }

    if (action === 'handover' && stepIndex === 5) {
      const res = evaluateHandoverChoice(param);
      if (!res.ok) {
        triggerHazard(res.hazardType, res.title, res.body, res.norm);
        return;
      }
      state.handoverDone = true;
      state.activeHazard = null;
      engine.completeStep('overdracht', res.title, res.body, res.norm);
      renderAll();
    }
  }

  function onStageClick(event) {
    if (event.detail >= 2) return;
    const target = event.target && typeof event.target.closest === 'function'
      ? event.target.closest('.wp-hit-target')
      : null;
    if (!target || target.getAttribute('aria-disabled') === 'true') return;
    handleAction(target.getAttribute('data-w3-action'), null);
  }

  function onControlsClick(event) {
    if (event.detail >= 2) return;
    const btn = event.target && typeof event.target.closest === 'function'
      ? event.target.closest('button[data-w3-action]')
      : null;
    if (!btn || btn.disabled || btn.getAttribute('aria-disabled') === 'true') return;
    const action = btn.getAttribute('data-w3-action');
    const param =
      btn.getAttribute('data-ppe') ||
      btn.getAttribute('data-part') ||
      btn.getAttribute('data-choice') ||
      null;
    handleAction(action, param);
  }

  function onControlsChange(event) {
    const input = event.target;
    if (!input || typeof input.getAttribute !== 'function') return;
    const checkType = input.getAttribute('data-w3-check');
    if (!checkType || engine.isCompleted()) return;
    const stepIndex = getActiveStepIndex(engine);

    if (checkType === 'ppe' && stepIndex === 2) {
      const key = input.getAttribute('data-ppe');
      if (!REQUIRED_PPE.includes(key)) return;
      if (input.checked) {
        if (!state.ppeEquipped.includes(key)) {
          state.ppeEquipped = [...state.ppeEquipped, key];
        }
      } else {
        state.ppeEquipped = state.ppeEquipped.filter((item) => item !== key);
      }
      state.activeHazard = null;
      engine.audio.playStep();
      const lbl = input.closest('label');
      if (lbl) lbl.classList.toggle('is-done', Boolean(input.checked));
      const countEl = controlsEl && typeof controlsEl.querySelector === 'function'
        ? controlsEl.querySelector('[data-w3-count="ppe"]')
        : null;
      if (countEl) countEl.textContent = String(state.ppeEquipped.length);
      renderStage();
      return;
    }

    if (checkType === 'shoring' && stepIndex === 3) {
      const part = input.getAttribute('data-part');
      if (!SHORING_ORDER.includes(part)) return;
      if (input.checked) {
        if (!state.shoringParts.includes(part)) {
          state.shoringParts = [...state.shoringParts, part];
        }
      } else {
        state.shoringParts = state.shoringParts.filter((item) => item !== part);
      }
      state.activeHazard = null;
      engine.audio.playWood();
      const lbl = input.closest('label');
      if (lbl) lbl.classList.toggle('is-done', Boolean(input.checked));
      const countEl = controlsEl && typeof controlsEl.querySelector === 'function'
        ? controlsEl.querySelector('[data-w3-count="shoring"]')
        : null;
      if (countEl) countEl.textContent = String(state.shoringParts.length);
      renderStage();
    }
  }

  return {
    mount(nextStageEl, nextControlsEl) {
      stageEl = nextStageEl;
      controlsEl = nextControlsEl;
      state = createInitialW3State();
      if (stageEl && typeof stageEl.addEventListener === 'function') {
        stageEl.addEventListener('click', onStageClick);
      }
      if (controlsEl && typeof controlsEl.addEventListener === 'function') {
        controlsEl.addEventListener('click', onControlsClick);
        controlsEl.addEventListener('change', onControlsChange);
      }
      renderAll();
    },
    reset() {
      state = createInitialW3State();
      renderAll();
    },
    getState() {
      return {
        ...state,
        ppeEquipped: [...state.ppeEquipped],
        shoringParts: [...state.shoringParts],
        loads: computeStructuralLoads(state),
      };
    },
  };
}
