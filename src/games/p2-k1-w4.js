import { escapeHtml } from '../shared/shell.js';
import {
  escapeSvgText,
  renderGauge,
  renderHitTarget,
  renderPillLabel,
} from '../shared/svg-workshop.js';

export const GAME_ID = 'p2-k1-w4';

export const STEPS = Object.freeze([
  Object.freeze({
    id: 'mon-baseline',
    label: 'Maandag: kritiek pad & weekplanning controleren',
    level: 'Niv. 3',
    norm: 'Kritiek Pad',
  }),
  Object.freeze({
    id: 'tue-hsb-delay',
    label: 'Dinsdag: HSB-vertraging bijsturen om kraanslot te redden',
    level: 'Niv. 3',
    norm: 'Lean Planning',
  }),
  Object.freeze({
    id: 'wed-reorder-stock',
    label: 'Woensdag: ankers onder bestelpunt tijdig bijbestellen',
    level: 'Niv. 3',
    norm: 'Bestelpunt',
  }),
  Object.freeze({
    id: 'thu-roofer-shift',
    label: 'Donderdag: dakdekker-verzoek wegen & gootklossen prioriteren',
    level: 'Niv. 3',
    norm: 'Consequenties & Kaders',
  }),
  Object.freeze({
    id: 'fri-final-check',
    label: 'Vrijdag: eindcontrole voortgang & oplevercheck (0u vertraging)',
    level: 'Niv. 3',
    norm: 'Voortgangsbewaking',
  }),
]);

export const WEEK_PLAN = Object.freeze([
  Object.freeze({
    id: 'fundering',
    dayId: 'mon',
    dayIndex: 0,
    dayCode: 'Ma',
    dayName: 'Maandag',
    title: 'Funderingsbalken stellen & controleren',
    shortLabel: 'Fundering',
    critical: true,
    floatHours: 0,
    durationHours: 8,
    track: 0,
    dependsOn: null,
  }),
  Object.freeze({
    id: 'hsb-wanden',
    dayId: 'tue',
    dayIndex: 1,
    dayCode: 'Di',
    dayName: 'Dinsdag',
    title: 'HSB-wanden stellen & verankeren',
    shortLabel: 'HSB-wanden',
    critical: true,
    floatHours: 0,
    durationHours: 8,
    track: 0,
    dependsOn: 'fundering',
  }),
  Object.freeze({
    id: 'kraandag',
    dayId: 'wed',
    dayIndex: 2,
    dayCode: 'Wo',
    dayName: 'Woensdag',
    title: 'Kraandag Dakkap hijsen (07:30)',
    shortLabel: 'Kraandag',
    critical: true,
    floatHours: 0,
    durationHours: 8,
    track: 0,
    dependsOn: 'hsb-wanden',
  }),
  Object.freeze({
    id: 'dakdicht',
    dayId: 'thu',
    dayIndex: 3,
    dayCode: 'Do',
    dayName: 'Donderdag',
    title: 'Dakdicht, gootklossen & kozijnen',
    shortLabel: 'Dakdicht',
    critical: true,
    floatHours: 0,
    durationHours: 8,
    track: 0,
    dependsOn: 'kraandag',
  }),
  Object.freeze({
    id: 'binnenwanden',
    dayId: 'fri',
    dayIndex: 4,
    dayCode: 'Vr',
    dayName: 'Vrijdag',
    title: 'Binnenwanden & weekoplevering',
    shortLabel: 'Binnenwand',
    critical: true,
    floatHours: 0,
    durationHours: 8,
    track: 0,
    dependsOn: 'dakdicht',
  }),
  Object.freeze({
    id: 'prep-plinten',
    dayId: 'prep',
    dayIndex: 1,
    dayCode: 'Di–Do',
    dayName: 'Parallel spoor',
    title: 'Voorbereiding plinten & aftimmering',
    shortLabel: 'Plinten & aftimmering (8u speling)',
    critical: false,
    floatHours: 8,
    durationHours: 8,
    track: 1,
    dependsOn: null,
  }),
]);

export const MONDAY_CHECK = Object.freeze({
  dayId: 'mon',
  stepId: 'mon-baseline',
  heading: 'Maandag · Startcheck kritiek pad',
  prompt:
    'Welke taak op het Lean-planbord heeft 0 uur speling en mag absoluut niet uitlopen zonder direct het vaste bouwkraan-slot op woensdag (07:30) in gevaar te brengen?',
  options: Object.freeze([
    Object.freeze({
      id: 'prep-plinten',
      label: 'Di–Do · Voorbereiding plinten & aftimmering (8u speling op parallel spoor)',
    }),
    Object.freeze({
      id: 'hsb-wanden',
      label: 'Di · HSB-wanden stellen & verankeren (kritiek pad, 0u speling vóór Kraandag Wo)',
    }),
    Object.freeze({
      id: 'binnenwanden',
      label: 'Vr · Binnenwanden & weekoplevering (volgt pas ná dakdicht op donderdag)',
    }),
  ]),
});

export const DEVIATIONS = Object.freeze({
  tue: Object.freeze({
    dayId: 'tue',
    stepId: 'tue-hsb-delay',
    heading: 'Dinsdag · Afwijking 1: HSB-levering W04 loopt +4 uur uit',
    prompt:
      'De vrachtwagen met HSB-element W04 liep vast in verkeer. Montage dreigt +4 uur uit te lopen waardoor het geboekte kraanslot woensdag 07:30 (€ 850 stilstandkosten) in gevaar komt. Hoe stuur je bij?',
    options: Object.freeze([
      Object.freeze({
        id: 'wait-wednesday',
        label: 'Afwachten tot woensdagochtend en de bouwkraan maar een halve dag laten wachten',
        ok: false,
        title: 'Kritiek-pad fout: € 850 kraanstilstand en ketenvertraging',
        feedback:
          'Omdat HSB-wanden op het kritieke pad (0u speling) liggen, leidt afwachten direct tot € 850 kraanstilstand en schuift de hele weekplanning (dakdicht en binnenwanden) op.',
        normTag: 'Kritiek Pad · Lean Planning',
        impact: Object.freeze({ delayDelta: 4, costDeltaEur: 850 }),
      }),
      Object.freeze({
        id: 'shift-noncritical',
        label: 'Collega verplaatsen van niet-kritieke voorbereiding (8u speling) naar HSB-montage & losvolgorde aanpassen',
        ok: true,
        title: 'Sterk bijgestuurd: speling benut en kraanslot gered (0u vertraging)',
        feedback:
          'Door tijdelijk capaciteit te verschuiven van het parallelle niet-kritieke spoor (8u speling) naar het kritieke pad en direct de overige wanden door te zetten, staat alles vóór woensdag 07:30 klaar.',
        normTag: 'Lean Planning · Kritiek Pad',
        impact: Object.freeze({ delayDelta: -4, costDeltaEur: -850 }),
      }),
      Object.freeze({
        id: 'skip-anchoring',
        label: 'Helft van de hoekankers tijdelijk weglaten om sneller klaar te zijn voor de kraan',
        ok: false,
        title: 'Onacceptabel veiligheids- en kwaliteitsrisico op draagconstructie',
        feedback:
          'Snelheid mag nooit ten koste gaan van constructieve veiligheid en BBL-voorschriften. Onvoldoende verankerde HSB-wanden kunnen bij het hijsen van de dakkap bezwijken.',
        normTag: 'Arbo / Constructieve Veiligheid',
        impact: Object.freeze({ delayDelta: 2, costDeltaEur: 1200 }),
      }),
    ]),
  }),
  wed: Object.freeze({
    dayId: 'wed',
    stepId: 'wed-reorder-stock',
    heading: 'Woensdag · Afwijking 2: Bevestigingsmateriaal onder bestelpunt (18%)',
    prompt:
      'De dakkap is veilig gehesen! Op de voorraadmeter zakt Bevestiging (dakelement-ankers & RVS-schroeven) naar 18% — onder het bestelpunt (25%) bij 1 werkdag levertijd. Morgen start Dakdicht. Wat doe je?',
    options: Object.freeze([
      Object.freeze({
        id: 'wait-until-empty',
        label: 'Pas morgenochtend bijbestellen zodra de laatste doos ankers echt leeg is',
        ok: false,
        title: 'Te laat besteld: 1 dag levertijd veroorzaakt volledige ploegstilstand',
        feedback:
          'Het bestelpunt (25%) is berekend op de levertijd van 1 werkdag. Pas bestellen als het magazijn leeg is betekent dat de ploeg donderdag stilstaat en € 650 faalkosten maakt.',
        normTag: 'Bestelpunt · Materiaalbewaking',
        impact: Object.freeze({ delayDelta: 8, costDeltaEur: 650 }),
      }),
      Object.freeze({
        id: 'use-indoor-screws',
        label: 'Gewoon verzinkte binnenschroeven uit de bus gebruiken voor het buitendak',
        ok: false,
        title: 'Kwaliteits- en constructiefout: binnenschroeven roesten en zijn ongeschikt',
        feedback:
          'Verzinkte binnenschroeven voldoen niet aan de treksterkte- en corrosie-eisen voor dakelement-ankers buiten (BBL). Dit leidt tot roestschade, afkeur en herstelkosten.',
        normTag: 'Kwaliteit / BBL · Bevestiging',
        impact: Object.freeze({ delayDelta: 4, costDeltaEur: 900 }),
      }),
      Object.freeze({
        id: 'order-now-supervisor',
        label: 'Direct vandaag materiaalbehoefte doorgeven aan uitvoerder voor levering donderdag 07:30',
        ok: true,
        title: 'Bestelpunt tijdig gesignaleerd: voorraad op tijd aangevuld (88%)',
        feedback:
          'Precies volgens KD P2-K1-W4: zodra de voorraad onder het bestelpunt (25%) zakt, meld je de exacte materiaalbehoefte tijdig bij de uitvoerder zodat donderdag zonder stagnatie doorgewerkt wordt.',
        normTag: 'Bestelpunt · KD P2-K1-W4',
        impact: Object.freeze({ delayDelta: 0, costDeltaEur: -650 }),
      }),
    ]),
  }),
  thu: Object.freeze({
    dayId: 'thu',
    stepId: 'thu-roofer-shift',
    heading: 'Donderdag · Afwijking 3: Dakdekker wil 2 uur eerder starten',
    prompt:
      'De dakdekker belt dat hij 2 uur eerder kan starten op het dak, mits de gootklossen en boeideel-aansluiting vóór 13:00 gereed zijn (nu staan eerst de kozijnen gepland). Hoe reageer je?',
    options: Object.freeze([
      Object.freeze({
        id: 'refuse-rigidly',
        label: 'Verzoek zonder overleg afwijzen omdat de maandagplanning nu eenmaal vastligt',
        ok: false,
        title: 'Gemiste Lean-kans: star vasthouden vergroot weerrisico en vertraging',
        feedback:
          'Een Lean-planning is bedoeld om slim samen te werken. Als het dak twee uur eerder waterdicht kan liggen zonder meerkosten of veiligheidsrisico, weeg je eerst de consequenties in plaats van direct te weigeren.',
        normTag: 'Lean Planning · Samenwerken',
        impact: Object.freeze({ delayDelta: 2, costDeltaEur: 300 }),
      }),
      Object.freeze({
        id: 'prioritize-eaves-within-scope',
        label: 'Consequenties checken (randbeveiliging OK, € 0 meerkosten), eerst gootklossen doen en afstemmen met ploeg & uitvoerder',
        ok: true,
        title: 'Binnen eigen kaders slim bijgestuurd: dak eerder waterdicht!',
        feedback:
          'Je toetst eerst veiligheid (randbeveiliging aanwezig) en kosten (€ 0 meerkosten), wisselt binnen eigen kaders de volgorde om (eerst gootklossen, daarna kozijnen) en informeert ploeg en uitvoerder.',
        normTag: 'Consequenties & Kaders · KD P2-K1-W4',
        impact: Object.freeze({ delayDelta: 0, costDeltaEur: 0 }),
      }),
      Object.freeze({
        id: 'approve-extra-overtime',
        label: 'Zelfstandig betaald overwerk en een extra steigerploeg toezeggen zonder uitvoerder',
        ok: false,
        title: 'Buiten eigen bevoegdheid: meerkosten en overwerk lopen via uitvoerder',
        feedback:
          'Volgens KD P2-K1-W4 stuur je alleen zelfstandig bij binnen de afgesproken kaders (tijd/budget/veiligheid). Extra uren en externe steigerkosten vereisen altijd vooraf akkoord van de uitvoerder.',
        normTag: 'Bevoegdheid & Kaders · KD P2-K1-W4',
        impact: Object.freeze({ delayDelta: 0, costDeltaEur: 750 }),
      }),
    ]),
  }),
  fri: Object.freeze({
    dayId: 'fri',
    stepId: 'fri-final-check',
    heading: 'Vrijdag · Weekafsluiting & voortgangscontrole',
    prompt:
      'Alle binnenwanden staan en de drie afwijkingen zijn zonder vertraging (0u) of faalkosten (€ 0) bijgestuurd. Hoe sluit je de voortgangsbewaking professioneel af richting volgende week?',
    options: Object.freeze([
      Object.freeze({
        id: 'skip-check-assume-done',
        label: 'Zonder rondgang aannemen dat alles af is en maandagochtend wel verder kijken',
        ok: false,
        title: 'Onvolledige voortgangsbewaking: werkelijke stand niet geverifieerd',
        feedback:
          'Voortgang bewaken betekent de werkelijke stand regelmatig vergelijken met de planning. Zonder fysieke eindcheck blijven kleine restpunten en materiaaltekorten voor maandag onopgemerkt.',
        normTag: 'Voortgangsbewaking · KD P2-K1-W4',
        impact: Object.freeze({ delayDelta: 2, costDeltaEur: 250 }),
      }),
      Object.freeze({
        id: 'hide-minor-snag',
        label: 'Een kleine openstaande deursparing verzwijgen zodat de planning op papier 100% lijkt',
        ok: false,
        title: 'Faalkosten voor opvolgende ploeg door onjuiste voortgangsmelding',
        feedback:
          'Het verzwijgen van restpunten zorgt ervoor dat de afbouwploeg maandag niet verder kan. Eerlijke, tijdige signalering voorkomt verrassingen en faalkosten in de bouwketen.',
        normTag: 'Transparant Rapporteren · Lean',
        impact: Object.freeze({ delayDelta: 4, costDeltaEur: 450 }),
      }),
      Object.freeze({
        id: 'verify-actual-vs-plan-and-handover',
        label: 'Werkelijke stand vergelijken met weekplanning (100% gereed), restpunten & materiaalbehoefte maandag overdragen aan uitvoerder',
        ok: true,
        title: 'Weekplanning 100% beheerst opgeleverd met 0u vertraging!',
        feedback:
          'Uitstekend gewerkt als Allround timmerman: je vergelijkt de werkelijke stand met de planning, legt restpunten en benodigdheden voor maandag vast en draagt alles gestructureerd over aan de uitvoerder.',
        normTag: 'Voortgangsbewaking · KD P2-K1-W4',
        impact: Object.freeze({ delayDelta: 0, costDeltaEur: 0 }),
      }),
    ]),
  }),
});

export function evaluateCriticalPathSelection(taskId) {
  const safeTaskId = typeof taskId === 'string' ? taskId : '';
  if (safeTaskId === 'hsb-wanden') {
    return {
      ok: true,
      taskId: safeTaskId,
      title: 'Juist! HSB-wanden (Di) ligt direct op het kritieke pad vóór Kraandag',
      feedback:
        'De HSB-wanden op dinsdag hebben 0 uur speling en vormen de directe voorwaarde om woensdag om 07:30 de dakkap te hijsen. Elke uitloop op dinsdag raakt direct het kritieke pad.',
      normTag: 'Kritiek Pad · Lean Planning',
    };
  }

  if (safeTaskId === 'prep-plinten') {
    return {
      ok: false,
      taskId: safeTaskId,
      title: 'Niet-kritieke taak: voorbereiding plinten heeft 8 uur speling',
      feedback:
        'Voorbereiding van plinten en aftimmering ligt op het parallelle niet-kritieke spoor met 8 uur speling. Deze taak blokkeert het woensdag-kraanslot niet en kan zelfs dienen als flexibele buffer.',
      normTag: 'Kritiek Pad vs Speling',
    };
  }

  if (safeTaskId === 'binnenwanden') {
    return {
      ok: false,
      taskId: safeTaskId,
      title: 'Verkeerde ketenpositie: binnenwanden volgen pas ná de kraandag',
      feedback:
        'Binnenwanden op vrijdag liggen wel op het kritieke pad, maar komen pas ná woensdag (kraandag) en donderdag (dakdicht). Kijk welke voorafgaande taak direct vóór de geboekte bouwkraan ligt.',
      normTag: 'Kritiek Pad · Afhankelijkheden',
    };
  }

  return {
    ok: false,
    taskId: safeTaskId,
    title: 'Geen geldige planningstaak geselecteerd',
    feedback:
      'Kies op het Lean-planbord de voorafgaande kritieke taak (0 uur speling) die direct bepaalt of de bouwkraan op woensdagochtend kan hijsen.',
    normTag: 'Kritiek Pad · KD P2-K1-W4',
  };
}

export function evaluateDeviationDecision(dayId, optionId) {
  const safeDayId = typeof dayId === 'string' ? dayId : '';
  const safeOptionId = typeof optionId === 'string' ? optionId : '';

  if (safeDayId === 'mon') {
    const res = evaluateCriticalPathSelection(safeOptionId);
    return {
      ok: res.ok,
      dayId: 'mon',
      optionId: safeOptionId,
      title: res.title,
      feedback: res.feedback,
      normTag: res.normTag,
      impact: { delayDelta: 0, costDeltaEur: 0 },
    };
  }

  const scenario = Object.hasOwn(DEVIATIONS, safeDayId) ? DEVIATIONS[safeDayId] : null;
  if (!scenario) {
    return {
      ok: false,
      dayId: safeDayId,
      optionId: safeOptionId,
      title: 'Onbekende planningsdag',
      feedback:
        'Selecteer een geldige werkdag (maandag t/m vrijdag) op het Lean-planbord om de voortgang te beoordelen en bij te sturen.',
      normTag: 'Lean Planning · KD P2-K1-W4',
      impact: { delayDelta: 0, costDeltaEur: 0 },
    };
  }

  const chosen = scenario.options.find((opt) => opt.id === safeOptionId);
  if (!chosen) {
    return {
      ok: false,
      dayId: safeDayId,
      optionId: safeOptionId,
      title: 'Ongeldige bijsturingsoptie gekozen',
      feedback:
        'Kies een van de drie concrete bijsturingsopties onder het Lean-planbord om de afwijking binnen eigen kaders op te lossen.',
      normTag: 'Lean Planning · KD P2-K1-W4',
      impact: { delayDelta: 0, costDeltaEur: 0 },
    };
  }

  return {
    ok: chosen.ok,
    dayId: safeDayId,
    optionId: chosen.id,
    title: chosen.title,
    feedback: chosen.feedback,
    normTag: chosen.normTag,
    impact: { ...chosen.impact },
  };
}

const DAY_ORDER = Object.freeze(['mon', 'tue', 'wed', 'thu', 'fri']);

export function computeScheduleMetrics(state = {}) {
  const safeState = state && typeof state === 'object' ? state : {};
  const doneSet = new Set();
  const rawDays = safeState.completedDays;
  if (rawDays && typeof rawDays !== 'string' && typeof rawDays[Symbol.iterator] === 'function') {
    for (const d of rawDays) {
      if (typeof d === 'string' && DAY_ORDER.includes(d)) doneSet.add(d);
    }
  }

  const completedCount = doneSet.size;
  const progressPercent = Math.round((completedCount / DAY_ORDER.length) * 100);

  if (!doneSet.has('mon')) {
    return {
      activeDayIndex: 0,
      activeDayId: 'mon',
      completedCount,
      progressPercent,
      houseStage: 1,
      delayHours: 0,
      failureCostEur: 0,
      stockLevels: { woodHsb: 90, fasteners: 85, craneSlot: 100 },
      craneStatus: 'geboekt',
      activeAlertDay: null,
      onSchedule: true,
    };
  }

  if (!doneSet.has('tue')) {
    return {
      activeDayIndex: 1,
      activeDayId: 'tue',
      completedCount,
      progressPercent,
      houseStage: 2,
      delayHours: 4,
      failureCostEur: 850,
      stockLevels: { woodHsb: 62, fasteners: 72, craneSlot: 45 },
      craneStatus: 'risico',
      activeAlertDay: 'tue',
      onSchedule: false,
    };
  }

  if (!doneSet.has('wed')) {
    return {
      activeDayIndex: 2,
      activeDayId: 'wed',
      completedCount,
      progressPercent,
      houseStage: 3,
      delayHours: 0,
      failureCostEur: 650,
      stockLevels: { woodHsb: 78, fasteners: 18, craneSlot: 100 },
      craneStatus: 'gehesen',
      activeAlertDay: 'wed',
      onSchedule: false,
    };
  }

  if (!doneSet.has('thu')) {
    return {
      activeDayIndex: 3,
      activeDayId: 'thu',
      completedCount,
      progressPercent,
      houseStage: 4,
      delayHours: 0,
      failureCostEur: 0,
      stockLevels: { woodHsb: 82, fasteners: 88, craneSlot: 100 },
      craneStatus: 'gehesen',
      activeAlertDay: 'thu',
      onSchedule: true,
    };
  }

  return {
    activeDayIndex: 4,
    activeDayId: 'fri',
    completedCount,
    progressPercent,
    houseStage: 5,
    delayHours: 0,
    failureCostEur: 0,
    stockLevels: { woodHsb: 86, fasteners: 80, craneSlot: 100 },
    craneStatus: 'gehesen',
    activeAlertDay: null,
    onSchedule: true,
  };
}

function renderIsometricHouse(metrics) {
  const stage = metrics.houseStage;
  const isTueAlert = metrics.activeAlertDay === 'tue';
  const isWedAlert = metrics.activeAlertDay === 'wed';
  const allDone = metrics.completedCount >= 5;

  let layers =
    `<polygon points="44,218 274,174 504,218 274,234" fill="#D4BE9E" stroke="#B59B78" stroke-width="1"/>` +
    `<g class="p2w4-pallet">` +
    `<rect x="46" y="198" width="58" height="10" rx="2" fill="url(#wp-wood-vuren)" stroke="#78350F" stroke-width="1"/>` +
    `<rect x="48" y="188" width="54" height="10" rx="2" fill="url(#wp-wood-vuren)" stroke="#78350F" stroke-width="1"/>` +
    `<rect x="50" y="178" width="50" height="10" rx="2" fill="url(#wp-wood-vuren)" stroke="#78350F" stroke-width="1"/>` +
    `</g>` +
    `<polygon points="154,202 268,176 382,202 268,224" fill="url(#wp-hatch-concrete)" stroke="#475569" stroke-width="1.6"/>` +
    `<polygon points="154,202 268,224 268,232 154,210" fill="#64748B"/>` +
    `<polygon points="382,202 268,224 268,232 382,210" fill="#475569"/>` +
    `<line x1="138" y1="194" x2="138" y2="212" stroke="#EA580C" stroke-width="2.5"/>` +
    `<line x1="398" y1="194" x2="398" y2="212" stroke="#EA580C" stroke-width="2.5"/>`;

  if (stage >= 2) {
    layers +=
      `<polygon points="162,198 268,220 268,148 162,130" fill="url(#wp-wood-vuren)" stroke="#78350F" stroke-width="1.5"/>` +
      `<polygon points="268,220 374,198 374,130 268,148" fill="${isTueAlert ? '#FEF3C7' : 'url(#wp-wood-vuren)'}" stroke="${isTueAlert ? '#D97706' : '#78350F'}" stroke-width="${isTueAlert ? 2.2 : 1.5}" stroke-dasharray="${isTueAlert ? '5 3' : '0'}"/>` +
      `<polygon points="190,186 232,195 232,162 190,154" fill="#334155" opacity="0.55"/>` +
      `<polygon points="304,196 346,186 346,154 304,162" fill="${isTueAlert ? '#FDE68A' : '#334155'}" opacity="0.55"/>`;
  }

  if (stage >= 3) {
    layers +=
      `<g class="p2w4-crane">` +
      `<rect x="448" y="206" width="54" height="16" rx="3" fill="#FACC15" stroke="#854D0E" stroke-width="1.4"/>` +
      `<circle cx="460" cy="222" r="6" fill="#1B1918"/><circle cx="490" cy="222" r="6" fill="#1B1918"/>` +
      `<rect x="466" y="84" width="14" height="122" fill="url(#p2w4-crane-grad)" stroke="#854D0E" stroke-width="1.3"/>` +
      `<line x1="473" y1="84" x2="338" y2="96" stroke="#CA8A04" stroke-width="5" stroke-linecap="round"/>` +
      `<line x1="473" y1="84" x2="508" y2="92" stroke="#CA8A04" stroke-width="4" stroke-linecap="round"/>` +
      `<line x1="354" y1="95" x2="354" y2="124" stroke="#1B1918" stroke-width="1.8" stroke-dasharray="3 2"/>` +
      `<path d="M350 124 Q354 132 358 124" fill="none" stroke="#1B1918" stroke-width="2"/>` +
      `</g>` +
      `<polygon points="154,132 268,94 268,148" fill="url(#wp-wood-vuren)" stroke="#78350F" stroke-width="1.4"/>` +
      `<polygon points="382,132 268,94 268,148" fill="url(#wp-wood-vuren)" stroke="#78350F" stroke-width="1.4"/>`;
  }

  if (stage >= 4) {
    layers +=
      `<polygon points="150,134 268,90 268,150" fill="url(#p2w4-roof-slate)" stroke="#1E293B" stroke-width="1.6"/>` +
      `<polygon points="386,134 268,90 268,150" fill="#475569" stroke="#1E293B" stroke-width="1.6"/>` +
      `<line x1="150" y1="136" x2="268" y2="152" stroke="#CBD5E1" stroke-width="3.5"/>` +
      `<line x1="386" y1="136" x2="268" y2="152" stroke="#94A3B8" stroke-width="3.5"/>` +
      `<polygon points="190,186 232,195 232,162 190,154" fill="#BAE6FD" stroke="url(#wp-wood-meranti)" stroke-width="4"/>` +
      `<polygon points="304,196 346,186 346,154 304,162" fill="#BAE6FD" stroke="url(#wp-wood-meranti)" stroke-width="4"/>`;
  }

  if (stage >= 5) {
    layers +=
      `<polygon points="246,214 264,218 264,174 246,170" fill="url(#wp-wood-meranti)" stroke="#7C2D12" stroke-width="1.4"/>` +
      `<circle cx="258" cy="196" r="2" fill="#FACC15"/>` +
      `<rect x="194" y="160" width="14" height="24" fill="#BBF7D0" opacity="0.7"/>`;
  }

  let skyBadge = '';
  if (isTueAlert) {
    skyBadge = renderPillLabel({
      x: 28,
      y: 80,
      anchor: 'start',
      text: '! HSB W04 (+4u risico)',
      tone: 'warn',
      fontSize: 10.5,
      maxWidth: 190,
    });
  } else if (isWedAlert) {
    skyBadge = renderPillLabel({
      x: 28,
      y: 80,
      anchor: 'start',
      text: '! Ankers 18% (<25%)',
      tone: 'danger',
      fontSize: 10.5,
      maxWidth: 190,
    });
  } else if (allDone) {
    skyBadge = renderPillLabel({
      x: 28,
      y: 80,
      anchor: 'start',
      text: '100% · 0u vertraging ✓',
      tone: 'ok',
      fontSize: 10.5,
      maxWidth: 190,
    });
  }

  return layers + skyBadge;
}

function renderPlanningSvg(state, engine) {
  const metrics = computeScheduleMetrics(state);
  const doneSet = new Set(state.completedDays);
  const activeDay = WEEK_PLAN[metrics.activeDayIndex] || WEEK_PLAN[0];

  const colW = 176;
  const colStartX = 22;
  const activeColX = colStartX + metrics.activeDayIndex * colW;
  const activeColCx = activeColX + colW / 2;

  const dayColumnsMarkup = WEEK_PLAN.filter((t) => t.track === 0)
    .map((task, i) => {
      const colX = colStartX + i * colW;
      const barX = colX + 12;
      const barW = 152;
      const isDone = doneSet.has(task.dayId);
      const isActive = metrics.activeDayIndex === i && metrics.completedCount < 5;
      const isAlert = metrics.activeAlertDay === task.dayId;
      const isInspected = state.inspectedTaskId === task.id;

      const barFill = isDone
        ? '#DCFCE7'
        : isAlert
          ? '#FEE2E2'
          : isActive
            ? '#FDECEE'
            : '#FFFFFF';
      const barStroke = isDone
        ? '#16A34A'
        : isAlert
          ? '#DC2626'
          : isActive
            ? '#ED1A3B'
            : '#94A3B8';
      const statusText = isDone
        ? 'Gereed ✓'
        : isAlert
          ? 'Afwijking!'
          : isActive
            ? 'Vandaag (0u)'
            : 'Kritiek (0u)';
      const statusColor = isDone ? '#166534' : isAlert ? '#991B1B' : isActive ? '#B41028' : '#475569';

      const arrow =
        i < 4
          ? `<line x1="${barX + barW}" y1="378" x2="${barX + barW + 22}" y2="378" stroke="#ED1A3B" stroke-width="2.2" marker-end="url(#wp-arrow-red-end)"/>`
          : '';

      const barContent =
        `<rect x="${barX}" y="352" width="${barW}" height="52" rx="8" fill="${barFill}" stroke="${barStroke}" stroke-width="${isInspected || isActive ? 2.2 : 1.4}" filter="url(#wp-shadow-sm)"/>` +
        `<rect x="${barX}" y="352" width="6" height="52" rx="3" fill="${isDone ? '#16A34A' : '#ED1A3B'}"/>` +
        `<text x="${barX + 16}" y="371" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">${escapeSvgText(task.shortLabel)}</text>` +
        `<text x="${barX + 16}" y="392" fill="${statusColor}" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">${escapeSvgText(statusText)}</text>`;

      return (
        `<text x="${colX + colW / 2}" y="330" text-anchor="middle" fill="${isActive ? '#ED1A3B' : '#334155'}" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">${escapeSvgText(`${task.dayCode} · ${task.dayName}`)}</text>` +
        arrow +
        renderHitTarget({
          id: `p2w4-bar-${task.id}`,
          x: barX,
          y: 352,
          width: barW,
          height: 52,
          minHit: 84,
          active: isInspected,
          done: isDone,
          label: `${task.dayName}: ${task.title} (kritiek pad, 0 uur speling) inspecteren`,
          dataAttrs: { 'hotspot-id': task.id, 'task-id': task.id },
          content: barContent,
        })
      );
    })
    .join('');

  const nonCritical = WEEK_PLAN.find((t) => t.track === 1);
  const nonCritInspected = state.inspectedTaskId === nonCritical.id;
  const nonCritBar = renderHitTarget({
    id: `p2w4-bar-${nonCritical.id}`,
    x: 210,
    y: 442,
    width: 440,
    height: 34,
    minHit: 84,
    active: nonCritInspected,
    label: `${nonCritical.title} — niet-kritiek spoor met 8 uur speling inspecteren`,
    dataAttrs: { 'hotspot-id': nonCritical.id, 'task-id': nonCritical.id },
    content:
      `<rect x="210" y="442" width="440" height="34" rx="8" fill="#F1F5F9" stroke="${nonCritInspected ? '#2563EB' : '#64748B'}" stroke-width="${nonCritInspected ? 2.2 : 1.4}" stroke-dasharray="6 4"/>` +
      `<text x="430" y="463" text-anchor="middle" fill="#334155" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700">Niet-kritiek: Plinten &amp; aftimmering (8u speling)</text>`,
  });

  const stageCaptions = [
    'Bouwfase 1/5 · Fundering & uitzetten',
    'Bouwfase 2/5 · HSB-wanden (W04 vertraagd)',
    'Bouwfase 3/5 · Kraandag & dakkap gehesen',
    'Bouwfase 4/5 · Dakdicht, gootklossen & kozijnen',
    'Bouwfase 5/5 · Binnenwanden & weekoplevering',
  ];
  const captionText = stageCaptions[Math.min(metrics.houseStage - 1, 4)];

  return (
    `<svg viewBox="0 0 920 540" data-testid="game-svg" role="img" aria-label="Lean-bouwplanning voor 5 werkdagen met isometrische woning in aanbouw, voorraadmeters en kritiek pad">` +
    `${engine.svgDefs}` +
    `<defs id="wp-p2w4-defs">` +
    `<linearGradient id="p2w4-crane-grad" x1="0%" y1="0%" x2="100%" y2="0%">` +
    `<stop offset="0%" stop-color="#FACC15"/><stop offset="100%" stop-color="#CA8A04"/>` +
    `</linearGradient>` +
    `<linearGradient id="p2w4-roof-slate" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#1E293B"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<rect x="0" y="0" width="920" height="540" fill="url(#wp-grid-blueprint)"/>` +
    `<rect x="12" y="8" width="896" height="36" rx="10" fill="#1B1918" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="12" y="8" width="8" height="36" rx="4" fill="#ED1A3B"/>` +
    `<text x="32" y="30" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="800">LEAN-BOUWPLANNING &amp; KRITIEK PAD (P2-K1-W4)</text>` +
    renderPillLabel({
      x: 610,
      y: 26,
      text: `Vertraging: ${metrics.delayHours}u`,
      tone: metrics.delayHours > 0 ? 'warn' : 'ok',
      fontSize: 11,
      maxWidth: 165,
    }) +
    renderPillLabel({
      x: 896,
      y: 26,
      anchor: 'end',
      text: `Faalkosten: € ${metrics.failureCostEur}`,
      tone: metrics.failureCostEur > 0 ? 'danger' : 'ok',
      fontSize: 11,
      maxWidth: 180,
    }) +
    `<rect x="12" y="52" width="530" height="220" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.5" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="20" y="60" width="514" height="174" rx="8" fill="url(#wp-grad-sky)" stroke="#BFDBFE" stroke-width="1"/>` +
    renderIsometricHouse(metrics) +
    `<text x="26" y="258" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">${escapeSvgText(captionText)}</text>` +
    renderPillLabel({
      x: 530,
      y: 254,
      anchor: 'end',
      text: `Kraan: ${metrics.craneStatus}`,
      tone: metrics.craneStatus === 'risico' ? 'danger' : 'ok',
      fontSize: 10.5,
      maxWidth: 145,
    }) +
    `<rect x="554" y="52" width="354" height="220" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.5" filter="url(#wp-shadow-sm)"/>` +
    `<text x="570" y="74" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">MATERIAAL &amp; KRAANMETERS</text>` +
    `<text x="892" y="74" text-anchor="end" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">| = Bestelpunt</text>` +
    renderGauge({
      x: 568,
      y: 84,
      width: 326,
      value: metrics.stockLevels.woodHsb,
      max: 100,
      unit: '%',
      label: 'Hout / HSB',
      warnThreshold: 65,
      dangerThreshold: 30,
      invertDanger: true,
    }) +
    renderGauge({
      x: 568,
      y: 144,
      width: 326,
      value: metrics.stockLevels.fasteners,
      max: 100,
      unit: '%',
      label: 'Bevestiging',
      warnThreshold: 40,
      dangerThreshold: 25,
      invertDanger: true,
    }) +
    renderGauge({
      x: 568,
      y: 204,
      width: 326,
      value: metrics.stockLevels.craneSlot,
      max: 100,
      unit: '%',
      label: 'Kraanslot Wo',
      warnThreshold: 70,
      dangerThreshold: 40,
      invertDanger: true,
    }) +
    `<rect x="12" y="280" width="896" height="252" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.6" filter="url(#wp-shadow-md)"/>` +
    `<text x="28" y="301" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">WEEKPLANNING MA–VR (KLIK BALK VOOR DETAILS)</text>` +
    `<circle cx="430" cy="297" r="5" fill="#ED1A3B"/>` +
    `<text x="442" y="301" fill="#334155" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Kritiek pad (0u)</text>` +
    `<circle cx="590" cy="297" r="5" fill="#64748B"/>` +
    `<text x="602" y="301" fill="#334155" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Speling (8u)</text>` +
    `<circle cx="724" cy="297" r="5" fill="#16A34A"/>` +
    `<text x="736" y="301" fill="#334155" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Afgerond ✓</text>` +
    `<line x1="12" y1="312" x2="908" y2="312" stroke="#E2E5EA" stroke-width="1.2"/>` +
    `<rect x="${activeColX}" y="314" width="${colW}" height="186" fill="#FDECEE" opacity="0.42"/>` +
    `<line x1="${activeColX + 2}" y1="336" x2="${activeColX + 2}" y2="498" stroke="#ED1A3B" stroke-width="2" stroke-dasharray="4 3"/>` +
    dayColumnsMarkup +
    nonCritBar +
    `<rect x="${Math.max(24, Math.min(776, activeColCx - 66))}" y="502" width="132" height="22" rx="11" fill="#1B1918"/>` +
    `<text x="${Math.max(90, Math.min(842, activeColCx))}" y="517" text-anchor="middle" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">${metrics.completedCount >= 5 ? 'WEEK AFGEROND ✓' : `▲ VANDAAG (${escapeSvgText(activeDay.dayCode)})`}</text>` +
    `</svg>`
  );
}

export function createGame(engine) {
  let stageEl = null;
  let controlsEl = null;

  const createInitialState = () => ({
    completedDays: [],
    inspectedTaskId: null,
  });

  let state = createInitialState();

  function inspectTask(taskId) {
    const task = WEEK_PLAN.find((t) => t.id === taskId);
    if (!task) return;
    state.inspectedTaskId = task.id;
    engine.audio.playMeasure();
    const done = state.completedDays.includes(task.dayId);
    engine.setInfo(
      `${task.dayName}: ${task.title}`,
      `${task.critical ? 'Kritiek pad (0 uur speling — directe impact op einddatum)' : 'Niet-kritiek parallel spoor (8 uur speling — inzetbaar als flexibele buffer)'}. Duur: ${task.durationHours} uur. Status: ${done ? 'Gereed ✓' : 'Gepland'}.`,
      task.critical ? 'Kritiek Pad' : 'Niet-kritiek spoor',
    );
    render();
  }

  function handleDecision(dayId, optionId) {
    if (engine.isCompleted()) return;
    if (state.completedDays.includes(dayId)) return;

    const result = evaluateDeviationDecision(dayId, optionId);
    if (!result.ok) {
      engine.recordMistake(result.title, result.feedback, result.normTag);
      render();
      return;
    }

    state.completedDays.push(dayId);
    const stepObj = STEPS.find((s) => s.id.startsWith(dayId));
    const metrics = computeScheduleMetrics(state);
    engine.setSubStatus(
      metrics.completedCount >= 5
        ? 'Weekplanning 100% · 0u vertraging ✓'
        : `Dag ${metrics.activeDayIndex + 1}/5 · ${WEEK_PLAN[metrics.activeDayIndex].dayName}`,
    );
    engine.audio.playWood();
    if (stepObj) {
      engine.completeStep(stepObj.id, result.title, result.feedback, result.normTag);
    }
    render();
  }

  function renderControls() {
    if (!controlsEl) return;

    const metrics = computeScheduleMetrics(state);
    const allDone = state.completedDays.length >= 5 || engine.isCompleted();

    if (allDone) {
      controlsEl.innerHTML =
        `<div class="wp-card" style="padding:12px;">` +
        `<div class="wp-card-title" style="color:var(--wp-ok-fg);">Weekplanning Ma–Vr volledig beheerst opgeleverd ✓</div>` +
        `<p style="margin:6px 0 0;font-size:13.5px;color:var(--wp-ink-muted);">Alle afwijkingen en het bestelpunt zijn tijdig binnen eigen kaders bijgestuurd met 0 uur vertraging en € 0 faalkosten.</p>` +
        `</div>`;
      return;
    }

    const activeDayId = metrics.activeDayId;
    const scenario = activeDayId === 'mon' ? MONDAY_CHECK : DEVIATIONS[activeDayId];

    const optionBtns = scenario.options
      .map(
        (opt, idx) =>
          `<button type="button" class="wp-tool-btn" data-action="decide" data-day-id="${escapeHtml(activeDayId)}" data-option-id="${escapeHtml(opt.id)}" style="min-height:52px;">` +
          `<span><strong>Optie ${String.fromCharCode(65 + idx)}:</strong> ${escapeHtml(opt.label)}</span>` +
          `</button>`,
      )
      .join('');

    controlsEl.innerHTML =
      `<div class="wp-card" style="padding:12px;">` +
      `<div class="wp-card-title" style="margin-bottom:6px;">${escapeHtml(scenario.heading)}</div>` +
      `<p style="margin:0 0 10px;font-size:13.5px;color:var(--wp-ink-muted);">${escapeHtml(scenario.prompt)}</p>` +
      `<div class="wp-tool-grid" style="grid-template-columns:1fr;">${optionBtns}</div>` +
      `</div>`;

    controlsEl.querySelectorAll('[data-action="decide"]').forEach((btn) => {
      btn.addEventListener('click', () =>
        handleDecision(
          btn.getAttribute('data-day-id'),
          btn.getAttribute('data-option-id'),
        ),
      );
    });
  }

  function render() {
    if (!stageEl || !controlsEl) return;

    const activeHotspotAttr =
      typeof document !== 'undefined' && document.activeElement && document.activeElement.closest
        ? document.activeElement.closest('[data-hotspot-id]')?.getAttribute('data-hotspot-id')
        : null;

    stageEl.innerHTML = renderPlanningSvg(state, engine);

    stageEl.querySelectorAll('.wp-hit-target').forEach((el) => {
      if (el.getAttribute('aria-disabled') === 'true') return;
      const taskId = el.getAttribute('data-task-id');
      if (taskId) {
        engine.bindHotspot(el, () => inspectTask(taskId));
      }
    });

    if (activeHotspotAttr) {
      const restored = stageEl.querySelector(`[data-hotspot-id="${activeHotspotAttr}"]`);
      if (restored && restored.getAttribute('aria-disabled') !== 'true' && typeof restored.focus === 'function') {
        restored.focus();
      }
    }

    renderControls();
  }

  return {
    mount(nextStageEl, nextControlsEl) {
      stageEl = nextStageEl;
      controlsEl = nextControlsEl;
      state = createInitialState();
      engine.setSubStatus('Dag 1/5 · Maandag');
      render();
    },
    reset() {
      state = createInitialState();
      engine.setSubStatus('Dag 1/5 · Maandag');
      render();
    },
    getState() {
      return {
        completedDays: [...state.completedDays],
        inspectedTaskId: state.inspectedTaskId,
      };
    },
  };
}
