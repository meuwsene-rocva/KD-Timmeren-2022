import { escapeHtml } from '../shared/shell.js';
import {
  escapeSvgText,
  renderGauge,
  renderHitTarget,
  renderPillLabel,
} from '../shared/svg-workshop.js';

export const GAME_ID = 'p2-k1-w1';

export const STEPS = Object.freeze([
  Object.freeze({
    id: 'w1_dak',
    label: 'Dak- & stelwerk op rolsteiger (3,2 m) veilig toewijzen',
    level: 'Niv. 3',
    norm: 'Arbo Hoogte / Taakdifferentiatie',
  }),
  Object.freeze({
    id: 'w1_wand',
    label: 'Binnenwand regelwerk & gipsplaten aan passende collega toewijzen',
    level: 'Niv. 3',
    norm: 'Taakdifferentiatie',
  }),
  Object.freeze({
    id: 'w1_plinten',
    label: 'Begeleide leertaak plinten & verstekbak toewijzen aan leerling',
    level: 'Niv. 3',
    norm: 'Arbo Jeugd/Leerling',
  }),
  Object.freeze({
    id: 'w1_zaag',
    label: 'Stationaire cirkelzaag & materiaal-aanvraag uitvoerder beleggen',
    level: 'Niv. 3',
    norm: 'Arbo Machines / KD P2-K1-W1',
  }),
  Object.freeze({
    id: 'w1_regen',
    label: 'Ploeg herplannen bij onvoorziene stortbui zonder stilstand',
    level: 'Niv. 3',
    norm: 'Flexibel Organiseren / VCA',
  }),
  Object.freeze({
    id: 'w1_coach',
    label: 'Leerling Joris vaktechnisch begeleiden bij gipsplaat-kruisvoeg',
    level: 'Niv. 3',
    norm: 'Vaktechnisch Begeleiden',
  }),
]);

export const CREW_PROFILES = Object.freeze([
  Object.freeze({
    id: 'joris',
    name: 'Joris',
    shortName: 'Joris (BBL)',
    role: '1e-jaars BBL-leerling',
    level: 'Leerling',
    helmetColor: '#2563EB',
    helmetStripe: '#93C5FD',
    shirtColor: '#1D4ED8',
    skillBars: 2,
    maxTasks: 1,
    badgeText: 'Max <2,5m · Geleid',
    restrictions: Object.freeze([
      'no_unsupervised_height_over_2_5m',
      'no_unsupervised_stationary_saw',
      'needs_coaching_complex_layout',
    ]),
    capabilities: Object.freeze(['hand_tools_mitre', 'assisted_finishing']),
  }),
  Object.freeze({
    id: 'fatima',
    name: 'Fatima',
    shortName: 'Fatima (N2)',
    role: 'Timmerman niv. 2',
    level: 'Niv. 2',
    helmetColor: '#EAB308',
    helmetStripe: '#FEF08A',
    shirtColor: '#334155',
    skillBars: 4,
    maxTasks: 1,
    badgeText: 'Zelfstandig afbouw',
    restrictions: Object.freeze([
      'no_allround_site_coordination',
      'not_assigned_complex_roof_lead',
    ]),
    capabilities: Object.freeze([
      'interior_framing',
      'drywall_finishing',
      'independent_n2',
    ]),
  }),
  Object.freeze({
    id: 'jij',
    name: 'Jij',
    shortName: 'Jij (Niv. 3)',
    role: 'Allround timmerman',
    level: 'Niv. 3',
    helmetColor: '#FFFFFF',
    helmetStripe: '#ED1A3B',
    shirtColor: '#1B1918',
    skillBars: 5,
    maxTasks: 2,
    badgeText: 'Hoogte · Zaag · Regie',
    restrictions: Object.freeze([]),
    capabilities: Object.freeze([
      'height_scaffold_over_2_5m',
      'stationary_circular_saw',
      'supervisor_coordination',
      'complex_roof_framing',
      'coaching',
    ]),
  }),
]);

export const EQUIPMENT_ITEMS = Object.freeze([
  Object.freeze({
    id: 'rolsteiger_valbeveiliging',
    label: 'Rolsteiger (3,2 m) + valbeveiliging',
    safeForTasks: Object.freeze(['dak_steiger']),
    restrictedFor: Object.freeze(['joris']),
  }),
  Object.freeze({
    id: 'losse_ladder',
    label: 'Losse ladder (onveilig >2,5 m langdurig)',
    safeForTasks: Object.freeze([]),
    restrictedFor: Object.freeze(['joris', 'fatima', 'jij']),
  }),
  Object.freeze({
    id: 'accuschroef_waterpas',
    label: 'Accuschroefmachine + waterpas',
    safeForTasks: Object.freeze(['binnenwand_gips']),
    restrictedFor: Object.freeze([]),
  }),
  Object.freeze({
    id: 'verstekbak_handzaag',
    label: 'Verstekbak + kapzaag (handgereedschap)',
    safeForTasks: Object.freeze(['plinten_begeleid']),
    restrictedFor: Object.freeze([]),
  }),
  Object.freeze({
    id: 'zaagtafel_bestellijst',
    label: 'Stationaire cirkelzaag + bestelbon uitvoerder',
    safeForTasks: Object.freeze(['zaag_uitvoerder']),
    restrictedFor: Object.freeze(['joris']),
  }),
]);

export const MORNING_TASKS = Object.freeze([
  Object.freeze({
    id: 'dak_steiger',
    stepId: 'w1_dak',
    correctMemberId: 'jij',
    defaultEquipmentId: 'rolsteiger_valbeveiliging',
    color: '#ED1A3B',
    shortTitle: 'Dakwerk 3,2 m',
    equipShort: 'Rolsteiger',
    label: 'Dak- & stelwerk op rolsteiger (3,2 m hoogte)',
    assignedShort: 'Dakwerk steiger',
  }),
  Object.freeze({
    id: 'binnenwand_gips',
    stepId: 'w1_wand',
    correctMemberId: 'fatima',
    defaultEquipmentId: 'accuschroef_waterpas',
    color: '#D97706',
    shortTitle: 'Binnenwand',
    equipShort: 'Regel + gips',
    label: 'Binnenwand regelwerk & gipsplaten monteren',
    assignedShort: 'Binnenwand gips',
  }),
  Object.freeze({
    id: 'plinten_begeleid',
    stepId: 'w1_plinten',
    correctMemberId: 'joris',
    defaultEquipmentId: 'verstekbak_handzaag',
    color: '#2563EB',
    shortTitle: 'Plinten zagen',
    equipShort: 'Verstekbak',
    label: 'Plinten & architraven afzagen met verstekbak (begeleid)',
    assignedShort: 'Plinten begeleid',
  }),
  Object.freeze({
    id: 'zaag_uitvoerder',
    stepId: 'w1_zaag',
    correctMemberId: 'jij',
    defaultEquipmentId: 'zaagtafel_bestellijst',
    color: '#7C3AED',
    shortTitle: 'Zaag & bon',
    equipShort: 'Zaagtafel',
    label: 'Kozijnstijlen op stationaire cirkelzaag & materiaal-aanvraag uitvoerder',
    assignedShort: 'Zaag + aanvraag',
  }),
]);

export const RAIN_CHOICES = Object.freeze([
  Object.freeze({
    id: 'doorwerken_dak',
    label: 'Gewoon doorwerken op het dak met een regenpak aan',
    ok: false,
    title: 'Onveilig: valgevaar en waterschade op nat dak',
    body: 'Volgens VCA en Arbo-voorschriften leidt doorwerken op een nat dak en gladde steiger tot ernstig uitglijd- en valgevaar. Bovendien raakt open constructiehout doorweekt met vervolgschade.',
    norm: 'Arbo / VCA · Weersomstandigheden',
  }),
  Object.freeze({
    id: 'ploeg_naar_huis',
    label: 'De hele ploeg direct naar huis sturen tot het droog is',
    ok: false,
    title: 'Onnodige stilstand en verlies van productieve uren',
    body: 'Als Allround timmerman organiseer je het werk zo dat de ploeg productief blijft bij onvoorziene omstandigheden. Er staat droog binnenwerk klaar dat direct kan worden opgepakt.',
    norm: 'KD P2-K1-W1 · Flexibel Organiseren',
  }),
  Object.freeze({
    id: 'joris_zaagtafel_binnen',
    label: 'Joris alleen binnen aan de cirkelzaag zetten terwijl jij wacht',
    ok: false,
    title: 'Arbo-overtreding: leerling niet onbegeleid aan zaagtafel',
    body: 'Een 1e-jaars BBL-leerling mag volgens de Arbo-regels voor jeugdige en beginnende medewerkers niet zelfstandig werken aan een stationaire cirkelzaag. Bovendien blijft buitenmateriaal onbeschermd.',
    norm: 'Arbo Jeugd/Leerling / Machines',
  }),
  Object.freeze({
    id: 'binnenwerk_en_uitvoerder',
    label: 'Buitenmateriaal afdekken, dakwerk doorschuiven naar droog binnenwerk en uitvoerder informeren',
    ok: true,
    title: 'Sterk herpland: veilig, droog en zonder stilstand',
    body: 'Je dekt eerst het buitenhout en de steiger af, schakelt de ploeg direct over op droog binnenwerk (binnenwand/afbouw) en meldt de planningswijziging tijdig bij de uitvoerder.',
    norm: 'KD P2-K1-W1 · Flexibel Herplannen',
  }),
]);

export const COACHING_CHOICES = Object.freeze([
  Object.freeze({
    id: 'zelf_overnemen',
    label: "Zeggen: 'Laat maar zitten Joris, ga jij vegen, ik doe de wand zelf wel.'",
    ok: false,
    title: 'Gemiste leerkans en demotiverend voor de leerling',
    body: 'Door het werk zonder uitleg weg te nemen demotiveer je Joris en leert hij niet hoe hij een gipsplaatwand volgens vakregels plaatst. Vaktechnisch begeleiden betekent uitleggen, voordoen en laten oefenen.',
    norm: 'KD P2-K1-W1 · Vaktechnisch Begeleiden',
  }),
  Object.freeze({
    id: 'laten_zitten',
    label: 'Laten zitten — de stukadoor smeert die kruisvoeg later wel weg.',
    ok: false,
    title: 'Kwaliteitsfout: kruisvoegen leiden tot scheurvorming',
    body: 'Vier plaatnaden die op één punt samenkomen (kruisvoeg) vormen een zwakke lijn in de wand die bijna altijd scheurt in het stuc- en schilderwerk. Dit veroorzaakt onnodige faalkosten en afkeur.',
    norm: 'Kwaliteit Afbouw / Faalkosten',
  }),
  Object.freeze({
    id: 'kortaf_opdracht',
    label: "Kortaf zeggen: 'Dit zit fout, haal alles eraf en begin opnieuw.'",
    ok: false,
    title: 'Onvoldoende begeleiding: geen uitleg over het waarom en hoe',
    body: 'Alleen vertellen dát iets fout zit zonder uit te leggen waarom een kruisvoeg scheurt en hoe je halfsteens verspringt, vergroot de kans op herhaling en verlaagt de leerbereidheid van de leerling.',
    norm: 'KD P2-K1-W1 · Constructieve Feedback',
  }),
  Object.freeze({
    id: 'voordoen_uitleggen_checken',
    label: 'Rustig uitleggen waarom kruisvoegen scheuren, halfsteens voordoen en Joris de volgende plaat laten schroeven met check',
    ok: true,
    title: 'Uitstekend gecoacht: uitleggen, voordoen, zelf doen en controleren',
    body: 'Je legt rustig uit dat halfsteens verspringen (min. 400 mm) scheurvorming voorkomt, doet de eerste plaat voor op het regelwerk en controleert samen de volgende plaat die Joris zelf monteert.',
    norm: 'KD P2-K1-W1 · Vaktechnisch Begeleiden',
  }),
]);

const ASSIGNMENT_RULES = Object.freeze({
  dak_steiger: Object.freeze({
    jij: Object.freeze({
      ok: true,
      title: 'Dak- & stelwerk veilig belegd bij Allround timmerman',
      body: 'Complex dak- en stelwerk op 3,2 m steigerhoogte vraagt om vakbekwaamheid en bevoegdheid op niveau 3. Met een gekeurde rolsteiger en valbeveiliging werkt de ploeg veilig volgens Arbo.',
      norm: 'Arbo Hoogte / Taakdifferentiatie',
    }),
    joris: Object.freeze({
      ok: false,
      title: 'Arbo-grens: 1e-jaars leerling niet zelfstandig op 3,2 m hoogte',
      body: 'Volgens Arbo-regels voor jeugdige en beginnende werknemers mag een 1e-jaars BBL-leerling niet zelfstandig werken op een rolsteiger boven 2,5 m hoogte wegens verhoogd valgevaar en gebrek aan ervaring.',
      norm: 'Arbo Jeugd/Leerling · Hoogte',
    }),
    fatima: Object.freeze({
      ok: false,
      title: 'Suboptimale taakverdeling voor complex dak- & stelwerk',
      body: 'Fatima (Timmerman niv. 2) is het sterkst inzetbaar op zelfstandig afbouw- en binnenwandwerk. Het complexe dak- en stelwerk op hoogte met ploegregie hoort bij jou als Allround timmerman niv. 3.',
      norm: 'KD P2-K1-W1 · Taakdifferentiatie',
    }),
  }),
  binnenwand_gips: Object.freeze({
    fatima: Object.freeze({
      ok: true,
      title: 'Binnenwand passend toegewezen aan Fatima (Timmerman niv. 2)',
      body: 'Fatima kan het regelwerk en de gipsplaten zelfstandig, strak en volgens tekening monteren met accuschroefmachine en waterpas. Zo houd jij ruimte voor dakwerk en ploegbegeleiding.',
      norm: 'Taakdifferentiatie · KD P2-K1-W1',
    }),
    joris: Object.freeze({
      ok: false,
      title: 'Te complex voor onbegeleide uitvoering door 1e-jaars leerling',
      body: 'Een volledige binnenwand zelfstandig uitzetten, op maat maken en afmonteren vraagt meer ervaring dan een 1e-jaars BBL-leerling heeft. Geef Joris eerst een overzichtelijke, begeleide leertaak.',
      norm: 'Arbo Jeugd/Leerling · Begeleiding',
    }),
    jij: Object.freeze({
      ok: false,
      title: 'Verkeerde werkbalans: benut de zelfstandigheid van collega niv. 2',
      body: 'Als jij als Allround timmerman het reguliere binnenwandwerk op je neemt, blijven het complexe dakwerk op 3,2 m, het stationaire zaagwerk en de afstemming met de uitvoerder liggen.',
      norm: 'KD P2-K1-W1 · Werkverdeling',
    }),
  }),
  plinten_begeleid: Object.freeze({
    joris: Object.freeze({
      ok: true,
      title: 'Veilige, leerzame praktijktaak toegewezen aan Joris',
      body: 'Plinten en architraven op verstek zagen met handgereedschap (verstekbak en kapzaag) op de begane grond is veilig en ideaal voor een 1e-jaars leerling om met vaste controlemomenten nauwkeurig te leren werken.',
      norm: 'Arbo Jeugd/Leerling · Begeleide Leertaak',
    }),
    fatima: Object.freeze({
      ok: false,
      title: 'Geen goede taakdifferentiatie: onderbenutting van Timmerman niv. 2',
      body: 'Deze veilige leertaak op de begane grond met verstekbak is juist geschikt voor 1e-jaars leerling Joris. Zet Fatima in op het zelfstandig plaatsen van het binnenwand-regelwerk en de gipsplaten.',
      norm: 'KD P2-K1-W1 · Taakdifferentiatie',
    }),
    jij: Object.freeze({
      ok: false,
      title: 'Onlogische verdeling: Allround laat leerling-leertaak liggen',
      body: 'Als Allround timmerman moet je taken verdelen naar kennis, ervaring en leerdoelen. De begeleide plintentaak met verstekbak is de ideale veilige opdracht voor 1e-jaars leerling Joris.',
      norm: 'KD P2-K1-W1 · Taakdifferentiatie',
    }),
  }),
  zaag_uitvoerder: Object.freeze({
    jij: Object.freeze({
      ok: true,
      title: 'Zaagtafel en materiaal-aanvraag correct bij Allround belegd',
      body: 'Het veilig bedienen van de stationaire cirkelzaag en het tijdig aanvragen van materialen en materieel bij de uitvoerder behoren tot de kerntaken en bevoegdheden van de Allround timmerman (niv. 3).',
      norm: 'Arbo Machines / KD P2-K1-W1',
    }),
    joris: Object.freeze({
      ok: false,
      title: 'Verboden volgens Arbo: leerling niet onbegeleid aan cirkelzaag',
      body: 'Een 1e-jaars BBL-leerling mag volgens Arbo-voorschriften niet zelfstandig werken aan een vastopgestelde cirkelzaag wegens ernstig terugslag- en zaagrisico, en regelt geen bestellingen bij de uitvoerder.',
      norm: 'Arbo Jeugd/Leerling · Machines',
    }),
    fatima: Object.freeze({
      ok: false,
      title: 'Organisatorische regie en zaagverantwoordelijkheid horen bij niv. 3',
      body: 'Volgens KD P2-K1-W1 regelt de Allround timmerman de benodigde materialen en materieel met de uitvoerder en pakt hij de kritische bewerkingen op de stationaire zaagtafel op terwijl Fatima de wand afbouwt.',
      norm: 'KD P2-K1-W1 · Middelen & Regie',
    }),
  }),
});

export function evaluateTaskAssignment(taskId, memberId, equipmentId = null) {
  const safeTaskId = typeof taskId === 'string' ? taskId : '';
  const safeMemberId = typeof memberId === 'string' ? memberId : '';
  const task = MORNING_TASKS.find((item) => item.id === safeTaskId);
  const member = CREW_PROFILES.find((item) => item.id === safeMemberId);

  if (!task || !member) {
    return {
      ok: false,
      stepId: null,
      title: 'Ongeldige selectie op het planbord',
      body: 'Kies eerst een geldige dagtaak en koppel deze aan een van de drie ploegleden op het planbord volgens ervaring en Arbo-bevoegdheden.',
      norm: 'KD P2-K1-W1 · Planbord',
    };
  }

  const hasExplicitEq = equipmentId !== null && equipmentId !== undefined;
  if (hasExplicitEq && typeof equipmentId !== 'string') {
    return {
      ok: false,
      stepId: task.stepId,
      title: 'Ongeldig materieel geselecteerd',
      body: 'Selecteer het doelmatige en veilige materieel dat bij deze taak hoort zodat de ploeg zonder schade, vertraging of veiligheidsrisico kan werken.',
      norm: 'KD P2-K1-W1 · Middelen inzetten',
    };
  }

  const eqId = hasExplicitEq ? equipmentId : task.defaultEquipmentId;
  if (eqId === 'losse_ladder') {
    return {
      ok: false,
      stepId: task.stepId,
      title: 'Onveilig materieel voor werk op hoogte',
      body: 'Een losse ladder is volgens Arbo en NEN 2484 alleen toegestaan voor kortdurend licht werk, nooit als vaste werkplek voor dak- en stelwerk op 3,2 m. Kies een gekeurde rolsteiger met dubbele leuning en kantplank.',
      norm: 'Arbo Hoogte / NEN 2484',
    };
  }

  if (eqId === 'zaagtafel_bestellijst' && safeMemberId === 'joris') {
    return {
      ok: false,
      stepId: task.stepId,
      title: 'Leerling niet onbegeleid aan de zaagtafel',
      body: 'Een 1e-jaars BBL-leerling mag volgens Arbo-regels voor jeugdige en beginnende werknemers niet zelfstandig werken aan een vastopgestelde cirkelzaagmachine wegens terugslag- en zaagrisico. Laat een bevoegde vakman dit uitvoeren.',
      norm: 'Arbo Jeugd/Leerling / Machines',
    };
  }

  if (hasExplicitEq && eqId !== task.defaultEquipmentId) {
    return {
      ok: false,
      stepId: task.stepId,
      title: 'Materieel past niet bij deze werktaak',
      body: 'Selecteer het doelmatige en veilige materieel dat bij deze taak hoort zodat de ploeg zonder schade, vertraging of veiligheidsrisico kan werken.',
      norm: 'KD P2-K1-W1 · Middelen inzetten',
    };
  }

  const taskRules = Object.hasOwn(ASSIGNMENT_RULES, task.id) ? ASSIGNMENT_RULES[task.id] : null;
  const verdict = taskRules && Object.hasOwn(taskRules, member.id) ? taskRules[member.id] : null;
  if (!verdict) {
    return {
      ok: false,
      stepId: task.stepId,
      title: 'Taakverdeling niet passend',
      body: 'Beoordeel opnieuw welke collega op basis van kennis, ervaring en Arbo-bevoegdheid deze taak veilig en doelmatig kan uitvoeren.',
      norm: 'KD P2-K1-W1 · Taakdifferentiatie',
    };
  }

  return {
    ok: verdict.ok,
    stepId: task.stepId,
    title: verdict.title,
    body: verdict.body,
    norm: verdict.norm,
  };
}

export function evaluateRainReschedule(choiceId) {
  const safeChoiceId = typeof choiceId === 'string' ? choiceId : '';
  const choice = RAIN_CHOICES.find((item) => item.id === safeChoiceId);
  if (!choice) {
    return {
      ok: false,
      stepId: 'w1_regen',
      title: 'Geen geldige herplanningskeuze',
      body: 'Selecteer een duidelijke maatregel om bij stortregen zowel de veiligheid op hoogte als de voortgang van de ploeg te borgen.',
      norm: 'KD P2-K1-W1 · Herplannen',
    };
  }
  return {
    ok: choice.ok,
    stepId: 'w1_regen',
    title: choice.title,
    body: choice.body,
    norm: choice.norm,
  };
}

export function evaluateCoachingStep(choiceId) {
  const safeChoiceId = typeof choiceId === 'string' ? choiceId : '';
  const choice = COACHING_CHOICES.find((item) => item.id === safeChoiceId);
  if (!choice) {
    return {
      ok: false,
      stepId: 'w1_coach',
      title: 'Geen geldige begeleidingskeuze',
      body: 'Kies een vaktechnische coachingsaanpak waarmee je leerling Joris helpt begrijpen waarom kruisvoegen scheuren en hoe halfsteens verspringen werkt.',
      norm: 'KD P2-K1-W1 · Vaktechnisch Begeleiden',
    };
  }
  return {
    ok: choice.ok,
    stepId: 'w1_coach',
    title: choice.title,
    body: choice.body,
    norm: choice.norm,
  };
}

function renderCrewAvatar(member, colX) {
  const cx = colX + 36;
  const cy = 122;
  return (
    `<g class="p2w1-avatar">` +
    `<circle cx="${cx}" cy="${cy}" r="24" fill="#F1F5F9" stroke="#CBD2DC" stroke-width="1.5"/>` +
    `<path d="M${cx - 16} ${cy + 20} C${cx - 15} ${cy + 7}, ${cx + 15} ${cy + 7}, ${cx + 16} ${cy + 20} Z" fill="${member.shirtColor}"/>` +
    `<circle cx="${cx}" cy="${cy - 2}" r="10" fill="#F6D5B8" stroke="#C89F7A" stroke-width="0.9"/>` +
    `<circle cx="${cx - 3.5}" cy="${cy - 2}" r="1.3" fill="#1B1918"/>` +
    `<circle cx="${cx + 3.5}" cy="${cy - 2}" r="1.3" fill="#1B1918"/>` +
    `<path d="M${cx - 3.5} ${cy + 3} Q${cx} ${cy + 5.8} ${cx + 3.5} ${cy + 3}" fill="none" stroke="#78350F" stroke-width="1.2" stroke-linecap="round"/>` +
    `<path d="M${cx - 12} ${cy - 7} C${cx - 11} ${cy - 19}, ${cx + 11} ${cy - 19}, ${cx + 12} ${cy - 7} Z" fill="${member.helmetColor}" stroke="#1B1918" stroke-width="1.1"/>` +
    `<rect x="${cx - 3}" y="${cy - 17}" width="6" height="9" rx="2" fill="${member.helmetStripe}"/>` +
    `<line x1="${cx - 14}" y1="${cy - 7}" x2="${cx + 14}" y2="${cy - 7}" stroke="#1B1918" stroke-width="1.6" stroke-linecap="round"/>` +
    `</g>`
  );
}

function renderPhase12BoardSvg(state, engine) {
  const isStorm = state.phase === 2;
  const assignedCount = Object.keys(state.assignedTasks).length;
  const safetyPct = Math.max(40, 100 - state.mistakesCount * 15);
  const planPct = Math.round(((assignedCount + (state.rainResolved ? 1 : 0)) / 5) * 100);

  const colPositions = [28, 244, 460];

  const crewColumnsMarkup = CREW_PROFILES.map((member, idx) => {
    const colX = colPositions[idx];
    const memberTasks = MORNING_TASKS.filter((t) => state.assignedTasks[t.id] === member.id);
    const isFull = memberTasks.length >= member.maxTasks;
    const isSelected = state.selectedMemberId === member.id;
    const isDisabled = state.phase !== 1 || isFull;

    let skillSegments = '';
    for (let s = 0; s < 5; s += 1) {
      const fill = s < member.skillBars ? '#ED1A3B' : '#E2E5EA';
      skillSegments += `<rect x="${colX + 70 + s * 25}" y="136" width="21" height="8" rx="3" fill="${fill}"/>`;
    }

    let slotMarkup = '';
    if (memberTasks.length === 0) {
      slotMarkup =
        `<rect x="${colX + 16}" y="206" width="172" height="114" rx="8" fill="#F8FAFC" stroke="#CBD2DC" stroke-width="1.2" stroke-dasharray="5 4"/>` +
        `<text x="${colX + 102}" y="264" text-anchor="middle" fill="#64748B" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600">Klik taak + collega</text>`;
    } else {
      slotMarkup = memberTasks
        .map((task, slotIdx) => {
          const sy = 188 + slotIdx * 80;
          const statusLabel = isStorm && task.id === 'dak_steiger' ? 'Stortbui: herplannen!' : `${task.equipShort} ✓`;
          const statusFill = isStorm && task.id === 'dak_steiger' ? '#991B1B' : '#166534';
          const bgFill = isStorm && task.id === 'dak_steiger' ? '#FEE2E2' : '#F0FDF4';
          const borderCol = isStorm && task.id === 'dak_steiger' ? '#DC2626' : '#16A34A';
          return (
            `<g class="p2w1-assigned-magnet">` +
            `<rect x="${colX + 12}" y="${sy}" width="180" height="70" rx="8" fill="${bgFill}" stroke="${borderCol}" stroke-width="1.5" filter="url(#wp-shadow-sm)"/>` +
            `<rect x="${colX + 12}" y="${sy}" width="7" height="70" rx="3" fill="${task.color}"/>` +
            `<circle cx="${colX + 180}" cy="${sy + 14}" r="4.5" fill="${task.color}"/>` +
            `<text x="${colX + 28}" y="${sy + 28}" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">${escapeSvgText(task.assignedShort)}</text>` +
            `<text x="${colX + 28}" y="${sy + 50}" fill="${statusFill}" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">${escapeSvgText(statusLabel)}</text>` +
            `</g>`
          );
        })
        .join('');
    }

    const colContent =
      `<rect x="${colX}" y="78" width="204" height="278" rx="10" fill="#FFFFFF" stroke="${isSelected ? '#ED1A3B' : isFull ? '#16A34A' : '#CBD2DC'}" stroke-width="${isSelected ? 2.4 : 1.4}" filter="url(#wp-shadow-sm)"/>` +
      `<rect x="${colX}" y="78" width="204" height="8" rx="4" fill="${member.helmetColor === '#FFFFFF' ? '#1B1918' : member.helmetColor}"/>` +
      renderCrewAvatar(member, colX) +
      `<text x="${colX + 70}" y="102" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="800">${escapeSvgText(member.shortName)}</text>` +
      `<text x="${colX + 70}" y="122" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">${escapeSvgText(member.role)}</text>` +
      skillSegments +
      `<rect x="${colX + 10}" y="150" width="184" height="22" rx="6" fill="#F1F5F9"/>` +
      `<text x="${colX + 102}" y="164" text-anchor="middle" fill="#334155" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">${escapeSvgText(member.badgeText)}</text>` +
      `<rect x="${colX + 8}" y="182" width="188" height="164" rx="8" fill="#F8FAFC" stroke="#E2E5EA" stroke-width="1"/>` +
      slotMarkup;

    return renderHitTarget({
      id: `p2w1-crew-${member.id}`,
      x: colX,
      y: 78,
      width: 204,
      height: 278,
      minHit: 84,
      active: isSelected,
      done: isFull && state.phase === 1,
      disabled: isDisabled,
      label: `${member.shortName} — ${member.role} (${memberTasks.length} van ${member.maxTasks} taken)`,
      dataAttrs: { 'hotspot-id': `crew-${member.id}`, 'member-id': member.id },
      content: colContent,
    });
  }).join('');

  let bottomTrayMarkup = '';
  if (!isStorm) {
    const taskXs = [28, 190, 352, 514];
    const magnetsMarkup = MORNING_TASKS.map((task, idx) => {
      const tx = taskXs[idx];
      const isDone = Boolean(state.assignedTasks[task.id]);
      const isSelected = state.selectedTaskId === task.id;
      const statusText = isDone ? 'Ingepland ✓' : isSelected ? 'Geselecteerd' : 'Kies collega';
      const statusColor = isDone ? '#166534' : isSelected ? '#ED1A3B' : '#57534E';
      const fillBg = isDone ? '#F0FDF4' : isSelected ? '#FDECEE' : '#FFFFFF';
      const strokeCol = isDone ? '#16A34A' : isSelected ? '#ED1A3B' : '#CBD2DC';

      const cardContent =
        `<rect x="${tx}" y="392" width="152" height="114" rx="10" fill="${fillBg}" stroke="${strokeCol}" stroke-width="${isSelected ? 2.4 : 1.4}" filter="url(#wp-shadow-sm)"/>` +
        `<rect x="${tx}" y="392" width="152" height="12" rx="6" fill="${task.color}"/>` +
        `<circle cx="${tx + 76}" cy="410" r="6" fill="${task.color}" stroke="#FFFFFF" stroke-width="1.5"/>` +
        `<text x="${tx + 76}" y="434" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">${escapeSvgText(task.shortTitle)}</text>` +
        `<text x="${tx + 76}" y="458" text-anchor="middle" fill="#475569" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">${escapeSvgText(task.equipShort)}</text>` +
        `<text x="${tx + 76}" y="486" text-anchor="middle" fill="${statusColor}" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">${escapeSvgText(statusText)}</text>`;

      return renderHitTarget({
        id: `p2w1-task-${task.id}`,
        x: tx,
        y: 392,
        width: 152,
        height: 114,
        minHit: 84,
        active: isSelected,
        done: isDone,
        disabled: isDone,
        label: `Taakmagneet: ${task.label}`,
        dataAttrs: { 'hotspot-id': `task-${task.id}`, 'task-id': task.id },
        content: cardContent,
      });
    }).join('');

    bottomTrayMarkup =
      `<text x="28" y="378" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">DAGTAKEN-MAGNETEN (klik taak en klik daarna op de juiste collega)</text>` +
      magnetsMarkup;
  } else {
    bottomTrayMarkup =
      `<text x="28" y="378" fill="#991B1B" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">WEERALARM 11:00 — ONVERWACHTE STORTBUI OP DE BOUWPLAATS</text>` +
      `<rect x="28" y="392" width="638" height="114" rx="10" fill="#FEF2F2" stroke="#FCA5A5" stroke-width="1.5"/>` +
      `<rect x="42" y="400" width="138" height="76" rx="8" fill="url(#p2w1-sky-storm)" stroke="#475569" stroke-width="1.2"/>` +
      `<polygon points="56,464 111,422 166,464" fill="#991B1B" stroke="#7F1D1D" stroke-width="1.2"/>` +
      `<line x1="68" y1="408" x2="62" y2="424" stroke="#93C5FD" stroke-width="1.8" class="p2w1-rain"/>` +
      `<line x1="94" y1="406" x2="88" y2="422" stroke="#93C5FD" stroke-width="1.8" class="p2w1-rain"/>` +
      `<line x1="126" y1="408" x2="120" y2="424" stroke="#93C5FD" stroke-width="1.8" class="p2w1-rain"/>` +
      `<line x1="152" y1="406" x2="146" y2="422" stroke="#93C5FD" stroke-width="1.8" class="p2w1-rain"/>` +
      `<text x="111" y="494" text-anchor="middle" fill="#991B1B" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">DAK NAT &amp; GLAD</text>` +
      `<line x1="196" y1="444" x2="244" y2="444" stroke="#ED1A3B" stroke-width="3" marker-end="url(#wp-arrow-red-end)"/>` +
      `<rect x="258" y="400" width="138" height="76" rx="8" fill="#ECFDF5" stroke="#16A34A" stroke-width="1.4"/>` +
      `<polygon points="274,432 327,406 380,432" fill="#334155"/>` +
      `<rect x="282" y="432" width="90" height="38" fill="#FFFFFF" stroke="#16A34A" stroke-width="1.3"/>` +
      `<rect x="296" y="440" width="24" height="24" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1"/>` +
      `<rect x="334" y="440" width="24" height="30" fill="url(#p2w1-gips)" stroke="#64748B" stroke-width="1"/>` +
      `<text x="327" y="494" text-anchor="middle" fill="#166534" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">BINNENWERK DROOG</text>` +
      `<rect x="416" y="404" width="238" height="96" rx="8" fill="#FFFFFF" stroke="#F87171" stroke-width="1.3"/>` +
      `<text x="535" y="434" text-anchor="middle" fill="#991B1B" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">Code Geel: Stortbui</text>` +
      `<text x="535" y="462" text-anchor="middle" fill="#475569" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">Voorkom valgevaar &amp; stilstand</text>`;
  }

  const windowSkyFill = isStorm ? 'url(#p2w1-sky-storm)' : 'url(#p2w1-sky-clear)';
  const weatherDecor = isStorm
    ? `<ellipse cx="754" cy="112" rx="34" ry="15" fill="#475569"/>` +
      `<ellipse cx="798" cy="108" rx="38" ry="17" fill="#334155"/>` +
      `<ellipse cx="842" cy="115" rx="28" ry="13" fill="#475569"/>` +
      `<polygon points="798,120 788,142 800,142 791,164 812,136 800,136" fill="#FACC15"/>` +
      `<line x1="726" y1="130" x2="718" y2="152" stroke="#93C5FD" stroke-width="2" class="p2w1-rain"/>` +
      `<line x1="752" y1="134" x2="744" y2="156" stroke="#93C5FD" stroke-width="2" class="p2w1-rain"/>` +
      `<line x1="776" y1="132" x2="768" y2="154" stroke="#93C5FD" stroke-width="2" class="p2w1-rain"/>` +
      `<line x1="824" y1="134" x2="816" y2="156" stroke="#93C5FD" stroke-width="2" class="p2w1-rain"/>` +
      `<line x1="854" y1="132" x2="846" y2="154" stroke="#93C5FD" stroke-width="2" class="p2w1-rain"/>` +
      `<line x1="738" y1="162" x2="730" y2="184" stroke="#93C5FD" stroke-width="2" class="p2w1-rain"/>` +
      `<line x1="836" y1="164" x2="828" y2="186" stroke="#93C5FD" stroke-width="2" class="p2w1-rain"/>`
    : `<circle cx="852" cy="106" r="18" fill="#FDE047" stroke="#F59E0B" stroke-width="1.5"/>` +
      `<ellipse cx="748" cy="108" rx="26" ry="11" fill="#FFFFFF" opacity="0.9"/>` +
      `<ellipse cx="770" cy="104" rx="20" ry="10" fill="#FFFFFF" opacity="0.9"/>`;

  const weatherPillText = isStorm ? '11:00 · Stortbui · Geel' : '07:30 · Droog weer (16°C)';
  const weatherPillTone = isStorm ? 'danger' : 'ok';

  return (
    `<svg viewBox="0 0 920 540" data-testid="game-svg" role="img" aria-label="Ploeg-Planbord in de bouwkeet voor taakverdeling en herplanning bij regen">` +
    `${engine.svgDefs}` +
    `<defs id="wp-p2w1-defs">` +
    `<linearGradient id="p2w1-cabin-wall" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#ECEFF3"/><stop offset="100%" stop-color="#DCE2EA"/>` +
    `</linearGradient>` +
    `<linearGradient id="p2w1-board-bg" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#F8FAFC"/>` +
    `</linearGradient>` +
    `<linearGradient id="p2w1-sky-clear" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#93C5FD"/><stop offset="100%" stop-color="#E0F2FE"/>` +
    `</linearGradient>` +
    `<linearGradient id="p2w1-sky-storm" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#1E293B"/><stop offset="100%" stop-color="#475569"/>` +
    `</linearGradient>` +
    `<linearGradient id="p2w1-gips" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0%" stop-color="#E2E8F0"/><stop offset="100%" stop-color="#CBD5E1"/>` +
    `</linearGradient>` +
    `<style>.p2w1-rain{stroke-linecap:round;opacity:.85}@media(prefers-reduced-motion:reduce){.p2w1-rain{animation:none!important}}</style>` +
    `</defs>` +
    `<rect x="0" y="0" width="920" height="540" fill="url(#p2w1-cabin-wall)"/>` +
    `<rect x="0" y="0" width="920" height="540" fill="url(#wp-grid-blueprint)" opacity="0.4"/>` +
    `<rect x="16" y="12" width="888" height="44" rx="10" fill="#1B1918" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="16" y="12" width="8" height="44" rx="4" fill="#ED1A3B"/>` +
    `<text x="34" y="39" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="800">BOUWKEET · PLOEG-PLANBORD (P2-K1-W1)</text>` +
    renderPillLabel({
      x: 892,
      y: 34,
      anchor: 'end',
      text: isStorm ? 'Fase 2/3 · Herplannen' : `Fase 1/3 · Planbord (${assignedCount}/4)`,
      tone: isStorm ? 'warn' : 'red',
      maxWidth: 210,
      fontSize: 11.5,
    }) +
    `<rect x="16" y="68" width="664" height="456" rx="12" fill="url(#p2w1-board-bg)" stroke="#94A3B8" stroke-width="2" filter="url(#wp-shadow-md)"/>` +
    `<rect x="20" y="72" width="656" height="448" rx="10" fill="none" stroke="#E2E5EA" stroke-width="1"/>` +
    crewColumnsMarkup +
    `<line x1="28" y1="364" x2="666" y2="364" stroke="#CBD2DC" stroke-width="1.2"/>` +
    bottomTrayMarkup +
    `<rect x="694" y="68" width="210" height="176" rx="10" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="2" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="706" y="80" width="186" height="132" rx="4" fill="${windowSkyFill}" stroke="#78350F" stroke-width="1.5"/>` +
    `<polygon points="712,212 712,172 758,142 804,172 804,212" fill="#B45309" opacity="0.72"/>` +
    `<rect x="814" y="156" width="66" height="56" fill="none" stroke="#334155" stroke-width="2"/>` +
    `<line x1="814" y1="176" x2="880" y2="176" stroke="#334155" stroke-width="2"/>` +
    `<line x1="814" y1="196" x2="880" y2="196" stroke="#334155" stroke-width="2"/>` +
    weatherDecor +
    `<line x1="799" y1="80" x2="799" y2="212" stroke="#78350F" stroke-width="3"/>` +
    `<line x1="706" y1="146" x2="892" y2="146" stroke="#78350F" stroke-width="3"/>` +
    renderPillLabel({
      x: 799,
      y: 228,
      text: weatherPillText,
      tone: weatherPillTone,
      fontSize: 10.5,
      maxWidth: 192,
    }) +
    `<rect x="694" y="258" width="210" height="266" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.5" filter="url(#wp-shadow-sm)"/>` +
    `<text x="799" y="278" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">PLOEG-OVERZICHT</text>` +
    renderGauge({
      x: 704,
      y: 294,
      width: 190,
      value: safetyPct,
      max: 100,
      unit: '%',
      label: 'Veiligheid',
      warnThreshold: 70,
      dangerThreshold: 50,
      invertDanger: true,
    }) +
    renderGauge({
      x: 704,
      y: 360,
      width: 190,
      value: planPct,
      max: 100,
      unit: '%',
      label: 'Planbord',
    }) +
    `<rect x="704" y="426" width="190" height="88" rx="8" fill="#F8FAFC" stroke="#CBD2DC" stroke-width="1.2"/>` +
    `<text x="716" y="446" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">ARBO-REGELS PLOEG:</text>` +
    `<text x="716" y="468" fill="#475569" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="600">• Leerling: max &lt;2,5m</text>` +
    `<text x="716" y="490" fill="#475569" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="600">• Geen losse zaagtafel</text>` +
    `</svg>`
  );
}

function renderPhase3CoachingSvg(state, engine) {
  const isCoached = state.coached;

  const studsMarkup = [48, 152, 256, 360, 464, 540]
    .map(
      (sx) =>
        `<rect x="${sx}" y="132" width="18" height="332" fill="url(#wp-wood-vuren-v)" stroke="#92400E" stroke-width="1"/>`,
    )
    .join('');

  let drywallMarkup = '';
  if (!isCoached) {
    drywallMarkup =
      `<rect x="66" y="148" width="192" height="140" fill="url(#p2w1-gips)" stroke="#64748B" stroke-width="1.6"/>` +
      `<rect x="262" y="148" width="192" height="140" fill="url(#p2w1-gips)" stroke="#64748B" stroke-width="1.6"/>` +
      `<rect x="66" y="292" width="192" height="156" fill="url(#p2w1-gips)" stroke="#64748B" stroke-width="1.6"/>` +
      `<rect x="262" y="292" width="192" height="156" fill="url(#p2w1-gips)" stroke="#64748B" stroke-width="1.6"/>` +
      `<line x1="260" y1="148" x2="260" y2="448" stroke="#DC2626" stroke-width="3" stroke-dasharray="6 4"/>` +
      `<line x1="66" y1="290" x2="454" y2="290" stroke="#DC2626" stroke-width="3" stroke-dasharray="6 4"/>` +
      `<circle cx="260" cy="290" r="24" fill="#FEE2E2" fill-opacity="0.7" stroke="#DC2626" stroke-width="2.5"/>` +
      `<path d="M236 274 L256 286 L248 302 L266 296 L284 310" fill="none" stroke="#991B1B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M276 266 L262 288 L272 304" fill="none" stroke="#991B1B" stroke-width="2" stroke-linecap="round"/>`;
  } else {
    drywallMarkup =
      `<rect x="66" y="148" width="214" height="140" fill="url(#p2w1-gips)" stroke="#16A34A" stroke-width="1.6"/>` +
      `<rect x="284" y="148" width="170" height="140" fill="url(#p2w1-gips)" stroke="#16A34A" stroke-width="1.6"/>` +
      `<rect x="66" y="292" width="112" height="156" fill="url(#p2w1-gips)" stroke="#16A34A" stroke-width="1.6"/>` +
      `<rect x="182" y="292" width="272" height="156" fill="url(#p2w1-gips)" stroke="#16A34A" stroke-width="1.6"/>` +
      `<circle cx="282" cy="290" r="14" fill="#DCFCE7" stroke="#16A34A" stroke-width="2"/>` +
      `<path d="M276 290 L280 294 L289 285" fill="none" stroke="#166534" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="180" cy="290" r="14" fill="#DCFCE7" stroke="#16A34A" stroke-width="2"/>` +
      `<path d="M174 290 L178 294 L187 285" fill="none" stroke="#166534" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="90" cy="176" r="2.6" fill="#475569"/><circle cx="90" cy="240" r="2.6" fill="#475569"/>` +
      `<circle cx="256" cy="176" r="2.6" fill="#475569"/><circle cx="256" cy="240" r="2.6" fill="#475569"/>` +
      `<circle cx="364" cy="176" r="2.6" fill="#475569"/><circle cx="364" cy="240" r="2.6" fill="#475569"/>` +
      `<circle cx="90" cy="332" r="2.6" fill="#475569"/><circle cx="90" cy="408" r="2.6" fill="#475569"/>` +
      `<circle cx="256" cy="332" r="2.6" fill="#475569"/><circle cx="256" cy="408" r="2.6" fill="#475569"/>` +
      `<circle cx="364" cy="332" r="2.6" fill="#475569"/><circle cx="364" cy="408" r="2.6" fill="#475569"/>`;
  }

  return (
    `<svg viewBox="0 0 920 540" data-testid="game-svg" role="img" aria-label="Vaktechnische coaching van leerling Joris bij het monteren van gipsplaten zonder kruisvoeg">` +
    `${engine.svgDefs}` +
    `<defs id="wp-p2w1-defs">` +
    `<linearGradient id="p2w1-cabin-wall" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#ECEFF3"/><stop offset="100%" stop-color="#DCE2EA"/>` +
    `</linearGradient>` +
    `<linearGradient id="p2w1-gips" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0%" stop-color="#F1F5F9"/><stop offset="100%" stop-color="#CBD5E1"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<rect x="0" y="0" width="920" height="540" fill="url(#p2w1-cabin-wall)"/>` +
    `<rect x="0" y="0" width="920" height="540" fill="url(#wp-grid-blueprint)" opacity="0.45"/>` +
    `<rect x="16" y="12" width="888" height="44" rx="10" fill="#1B1918" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="16" y="12" width="8" height="44" rx="4" fill="#ED1A3B"/>` +
    `<text x="34" y="39" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="14" font-weight="800">WERKPLEK · VAKTECHNISCHE COACHING (P2-K1-W1)</text>` +
    renderPillLabel({
      x: 892,
      y: 34,
      anchor: 'end',
      text: isCoached ? 'Fase 3/3 · Afgerond ✓' : 'Fase 3/3 · Coaching',
      tone: isCoached ? 'ok' : 'red',
      maxWidth: 210,
      fontSize: 11.5,
    }) +
    `<rect x="20" y="72" width="560" height="448" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.8" filter="url(#wp-shadow-md)"/>` +
    renderHitTarget({
      id: 'p2w1-drywall-inspect',
      x: 44,
      y: 128,
      width: 512,
      height: 340,
      minHit: 84,
      showRing: false,
      label: isCoached
        ? 'Gipsplaatwand inspecteren: halfsteens verspringend (conform)'
        : 'Gipsplaatwand inspecteren: foutieve kruisvoeg van leerling Joris',
      dataAttrs: { 'hotspot-id': 'drywall-inspect' },
      content:
        `<rect x="44" y="128" width="512" height="340" rx="6" fill="url(#wp-hatch-insulation)" stroke="#64748B" stroke-width="1.4"/>` +
        `<rect x="44" y="128" width="512" height="16" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1"/>` +
        `<rect x="44" y="452" width="512" height="16" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1"/>` +
        studsMarkup +
        drywallMarkup,
    }) +
    renderPillLabel({
      x: 300,
      y: 102,
      text: isCoached ? 'GOED: Halfsteens verspringend ✓' : 'FOUT: Kruisvoeg = scheurgevaar',
      tone: isCoached ? 'ok' : 'danger',
      fontSize: 11.5,
      maxWidth: 280,
    }) +
    renderPillLabel({
      x: 300,
      y: 494,
      text: isCoached
        ? 'Naden verspringen >400 mm · sterke wand'
        : '4 naden op 1 punt · zwakke lijn in stucwerk',
      tone: isCoached ? 'ok' : 'warn',
      fontSize: 11,
      maxWidth: 340,
    }) +
    `<rect x="598" y="72" width="306" height="248" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.5" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="612" y="84" width="278" height="58" rx="10" fill="#F8FAFC" stroke="#CBD2DC" stroke-width="1.2"/>` +
    `<text x="751" y="106" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700">${isCoached ? 'Joris: "Helder! Ik laat elke rij' : 'Joris: "Ik dacht dat rechte rijen'}</text>` +
    `<text x="751" y="128" text-anchor="middle" fill="#475569" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600">${isCoached ? 'netjes halfsteens verspringen!"' : 'sneller en netter zouden zijn..."'}</text>` +
    `<g transform="translate(650, 168)">` +
    `<circle cx="38" cy="40" r="24" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.6"/>` +
    `<path d="M18 94 C20 68, 56 68, 58 94 Z" fill="#1D4ED8"/>` +
    `<circle cx="38" cy="40" r="11" fill="#F6D5B8"/>` +
    `<path d="M24 34 C25 20, 51 20, 52 34 Z" fill="#2563EB" stroke="#1B1918" stroke-width="1"/>` +
    `<text x="38" y="118" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">Joris (BBL)</text>` +
    `</g>` +
    `<g transform="translate(776, 168)">` +
    `<circle cx="38" cy="40" r="24" fill="#FEF2F2" stroke="#ED1A3B" stroke-width="1.6"/>` +
    `<path d="M18 94 C20 68, 56 68, 58 94 Z" fill="#1B1918"/>` +
    `<circle cx="38" cy="40" r="11" fill="#F6D5B8"/>` +
    `<path d="M24 34 C25 20, 51 20, 52 34 Z" fill="#FFFFFF" stroke="#1B1918" stroke-width="1.1"/>` +
    `<rect x="35" y="23" width="6" height="9" rx="2" fill="#ED1A3B"/>` +
    `<text x="38" y="118" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">Jij (Coach)</text>` +
    `</g>` +
    `<rect x="598" y="334" width="306" height="186" rx="12" fill="#1B1918" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="598" y="334" width="306" height="6" rx="3" fill="#ED1A3B"/>` +
    `<text x="616" y="362" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">4-STAPPEN VAKCOACHING (P2-K1-W1)</text>` +
    `<text x="616" y="394" fill="#F4F5F7" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600">1. Rustig stilzetten zonder afkraken</text>` +
    `<text x="616" y="422" fill="#F4F5F7" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600">2. Uitleggen: waarom kruisvoeg scheurt</text>` +
    `<text x="616" y="450" fill="#F4F5F7" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600">3. Voordoen: halfsteens verspringen</text>` +
    `<text x="616" y="478" fill="#86EFAC" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700">4. Zelf laten monteren &amp; controleren</text>` +
    `</svg>`
  );
}

export function createGame(engine) {
  let stageEl = null;
  let controlsEl = null;

  const createInitialState = () => ({
    phase: 1,
    selectedTaskId: null,
    selectedMemberId: null,
    assignedTasks: {},
    rainResolved: false,
    coached: false,
    mistakesCount: 0,
  });

  let state = createInitialState();

  function getAssignedCountForMember(memberId) {
    return Object.values(state.assignedTasks).filter((id) => id === memberId).length;
  }

  function attemptAssignment(taskId, memberId) {
    if (engine.isCompleted() || state.phase !== 1) return;
    if (state.assignedTasks[taskId]) return;

    const result = evaluateTaskAssignment(taskId, memberId);
    state.selectedTaskId = null;
    state.selectedMemberId = null;

    if (!result.ok) {
      state.mistakesCount += 1;
      engine.recordMistake(result.title, result.body, result.norm);
      render();
      return;
    }

    state.assignedTasks[taskId] = memberId;
    const allMorningDone = MORNING_TASKS.every((t) => Boolean(state.assignedTasks[t.id]));
    if (allMorningDone) {
      state.phase = 2;
      engine.setSubStatus('Fase 2/3 · Weeralarm 11:00');
    } else {
      engine.setSubStatus(`Fase 1/3 · ${Object.keys(state.assignedTasks).length}/4 taken ingepland`);
    }
    engine.audio.playWood();
    engine.completeStep(result.stepId, result.title, result.body, result.norm);
    render();
  }

  function handleSelectTask(taskId) {
    if (engine.isCompleted() || state.phase !== 1) return;
    if (state.assignedTasks[taskId]) return;

    if (state.selectedMemberId) {
      attemptAssignment(taskId, state.selectedMemberId);
      return;
    }

    state.selectedTaskId = state.selectedTaskId === taskId ? null : taskId;
    const task = MORNING_TASKS.find((t) => t.id === taskId);
    engine.audio.playStep();
    if (state.selectedTaskId && task) {
      engine.setInfo(
        `Taak geselecteerd: ${task.shortTitle}`,
        `Kies nu op het planbord of in het paneel aan welke collega je "${task.label}" toewijst.`,
        'Taakdifferentiatie',
      );
    } else {
      engine.setInfo(
        'Selectie opgeheven',
        'Kies eerst een werktaak en daarna de passende collega op het planbord (of andersom).',
        'Taakdifferentiatie',
      );
    }
    render();
  }

  function handleSelectMember(memberId) {
    if (engine.isCompleted() || state.phase !== 1) return;
    const member = CREW_PROFILES.find((m) => m.id === memberId);
    if (!member || getAssignedCountForMember(memberId) >= member.maxTasks) return;

    if (state.selectedTaskId) {
      attemptAssignment(state.selectedTaskId, memberId);
      return;
    }

    state.selectedMemberId = state.selectedMemberId === memberId ? null : memberId;
    engine.audio.playStep();
    if (state.selectedMemberId) {
      engine.setInfo(
        `Collega geselecteerd: ${member.shortName}`,
        `${member.role} (${member.badgeText}). Kies nu een taakmagneet om aan ${member.name} toe te wijzen.`,
        'KD P2-K1-W1',
      );
    } else {
      engine.setInfo(
        'Selectie opgeheven',
        'Kies eerst een werktaak en daarna de passende collega op het planbord (of andersom).',
        'Taakdifferentiatie',
      );
    }
    render();
  }

  function handleRainChoice(choiceId) {
    if (engine.isCompleted() || state.phase !== 2) return;
    const result = evaluateRainReschedule(choiceId);
    if (!result.ok) {
      state.mistakesCount += 1;
      engine.recordMistake(result.title, result.body, result.norm);
      render();
      return;
    }
    state.rainResolved = true;
    state.phase = 3;
    engine.setSubStatus('Fase 3/3 · Vaktechnische Coaching');
    engine.completeStep(result.stepId, result.title, result.body, result.norm);
    render();
  }

  function handleCoachingChoice(choiceId) {
    if (engine.isCompleted() || state.phase !== 3) return;
    const result = evaluateCoachingStep(choiceId);
    if (!result.ok) {
      state.mistakesCount += 1;
      engine.recordMistake(result.title, result.body, result.norm);
      render();
      return;
    }
    state.coached = true;
    engine.setSubStatus('Ploeg-Planbord & Coaching afgerond ✓');
    engine.completeStep(result.stepId, result.title, result.body, result.norm);
    render();
  }

  function renderControls() {
    if (!controlsEl) return;

    if (state.phase === 1) {
      const taskBtns = MORNING_TASKS.map((task) => {
        const done = Boolean(state.assignedTasks[task.id]);
        const selected = state.selectedTaskId === task.id;
        const classes = ['wp-tool-btn', selected ? 'is-selected' : '', done ? 'is-done' : '']
          .filter(Boolean)
          .join(' ');
        const assignedMember = done
          ? CREW_PROFILES.find((m) => m.id === state.assignedTasks[task.id])
          : null;
        return (
          `<button type="button" class="${classes}" data-action="task" data-task-id="${escapeHtml(task.id)}" aria-pressed="${selected ? 'true' : 'false'}"${done ? ' disabled' : ''}>` +
          `<span><strong>${escapeHtml(task.shortTitle)}</strong><br><small style="color:var(--wp-ink-muted)">${escapeHtml(done && assignedMember ? `✓ ${assignedMember.shortName} · ${task.equipShort}` : task.label)}</small></span>` +
          `</button>`
        );
      }).join('');

      const crewBtns = CREW_PROFILES.map((member) => {
        const count = getAssignedCountForMember(member.id);
        const full = count >= member.maxTasks;
        const selected = state.selectedMemberId === member.id;
        const classes = ['wp-tool-btn', selected ? 'is-selected' : '', full ? 'is-done' : '']
          .filter(Boolean)
          .join(' ');
        return (
          `<button type="button" class="${classes}" data-action="member" data-member-id="${escapeHtml(member.id)}" aria-pressed="${selected ? 'true' : 'false'}"${full ? ' disabled' : ''}>` +
          `<span><strong>${escapeHtml(member.shortName)}</strong> (${count}/${member.maxTasks})<br><small style="color:var(--wp-ink-muted)">${escapeHtml(member.badgeText)}</small></span>` +
          `</button>`
        );
      }).join('');

      controlsEl.innerHTML =
        `<div class="wp-card" style="padding:12px;">` +
        `<div class="wp-card-title" style="margin-bottom:8px;">Stap 1 · Kies een dagtaak (4 taken)</div>` +
        `<div class="wp-tool-grid" data-group="tasks">${taskBtns}</div>` +
        `</div>` +
        `<div class="wp-card" style="padding:12px;">` +
        `<div class="wp-card-title" style="margin-bottom:8px;">Stap 2 · Wijs toe aan de juiste collega</div>` +
        `<div class="wp-tool-grid" data-group="crew">${crewBtns}</div>` +
        `</div>`;

      controlsEl.querySelectorAll('[data-action="task"]').forEach((btn) => {
        btn.addEventListener('click', () => handleSelectTask(btn.getAttribute('data-task-id')));
      });
      controlsEl.querySelectorAll('[data-action="member"]').forEach((btn) => {
        btn.addEventListener('click', () => handleSelectMember(btn.getAttribute('data-member-id')));
      });
      return;
    }

    if (state.phase === 2) {
      const choiceBtns = RAIN_CHOICES.map(
        (choice, idx) =>
          `<button type="button" class="wp-tool-btn" data-action="rain" data-choice-id="${escapeHtml(choice.id)}" style="min-height:52px;">` +
          `<span><strong>Optie ${String.fromCharCode(65 + idx)}:</strong> ${escapeHtml(choice.label)}</span>` +
          `</button>`,
      ).join('');

      controlsEl.innerHTML =
        `<div class="wp-card" style="padding:12px;">` +
        `<div class="wp-card-title" style="margin-bottom:6px;color:var(--wp-err-fg);">Fase 2/3 · Onverwachte stortbui (11:00)</div>` +
        `<p style="margin:0 0 10px;font-size:13.5px;color:var(--wp-ink-muted);">Het dak en de rolsteiger worden spekglad door een zware regenbui. Hoe herplan je de ploeg veilig en zonder stilstand?</p>` +
        `<div class="wp-tool-grid" style="grid-template-columns:1fr;">${choiceBtns}</div>` +
        `</div>`;

      controlsEl.querySelectorAll('[data-action="rain"]').forEach((btn) => {
        btn.addEventListener('click', () => handleRainChoice(btn.getAttribute('data-choice-id')));
      });
      return;
    }

    const done = state.coached || engine.isCompleted();
    const coachBtns = COACHING_CHOICES.map((choice, idx) => {
      const isWinner = done && choice.ok;
      return (
        `<button type="button" class="wp-tool-btn${isWinner ? ' is-done' : ''}" data-action="coach" data-choice-id="${escapeHtml(choice.id)}" style="min-height:52px;"${done ? ' disabled' : ''}>` +
        `<span><strong>Aanpak ${String.fromCharCode(65 + idx)}:</strong> ${escapeHtml(choice.label)}</span>` +
        `</button>`
      );
    }).join('');

    controlsEl.innerHTML =
      `<div class="wp-card" style="padding:12px;">` +
      `<div class="wp-card-title" style="margin-bottom:6px;">Fase 3/3 · Vaktechnische begeleiding van Joris</div>` +
      `<p style="margin:0 0 10px;font-size:13.5px;color:var(--wp-ink-muted);">Binnen zie je dat 1e-jaars leerling Joris de gipsplaten met een doorlopende kruisvoeg monteert. Hoe begeleid je hem als Allround timmerman?</p>` +
      `<div class="wp-tool-grid" style="grid-template-columns:1fr;">${coachBtns}</div>` +
      `</div>`;

    controlsEl.querySelectorAll('[data-action="coach"]').forEach((btn) => {
      btn.addEventListener('click', () => handleCoachingChoice(btn.getAttribute('data-choice-id')));
    });
  }

  function render() {
    if (!stageEl || !controlsEl) return;

    const activeHotspotAttr =
      typeof document !== 'undefined' && document.activeElement && document.activeElement.closest
        ? document.activeElement.closest('[data-hotspot-id]')?.getAttribute('data-hotspot-id')
        : null;

    stageEl.innerHTML =
      state.phase === 3
        ? renderPhase3CoachingSvg(state, engine)
        : renderPhase12BoardSvg(state, engine);

    stageEl.querySelectorAll('.wp-hit-target').forEach((el) => {
      if (el.getAttribute('aria-disabled') === 'true') return;
      const taskId = el.getAttribute('data-task-id');
      const memberId = el.getAttribute('data-member-id');
      const hotspotId = el.getAttribute('data-hotspot-id');
      if (taskId) {
        engine.bindHotspot(el, () => handleSelectTask(taskId));
      } else if (memberId) {
        engine.bindHotspot(el, () => handleSelectMember(memberId));
      } else if (hotspotId === 'drywall-inspect') {
        engine.bindHotspot(el, () => {
          engine.audio.playMeasure();
          engine.setInfo(
            state.coached
              ? 'Gipsplaatwand conform: halfsteens verspringend ✓'
              : 'Inspectie wand Joris: doorlopende kruisvoeg geconstateerd',
            state.coached
              ? 'De platen verspringen nu minimaal 400 mm halfsteens over de vuren stijlen met verspringende schroeven — strak en scheurvrij stucwerk gegarandeerd.'
              : 'Vier gipsplaatnaden komen op één punt samen (kruisvoeg). Kies hieronder hoe je leerling Joris rustig en vaktechnisch begeleidt.',
            'Vaktechnisch Begeleiden',
          );
        });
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
      engine.setSubStatus('Fase 1/3 · Planbord (0/4)');
      render();
    },
    reset() {
      state = createInitialState();
      engine.setSubStatus('Fase 1/3 · Planbord (0/4)');
      render();
    },
    getState() {
      return {
        phase: state.phase,
        selectedTaskId: state.selectedTaskId,
        selectedMemberId: state.selectedMemberId,
        assignedTasks: { ...state.assignedTasks },
        rainResolved: state.rainResolved,
        coached: state.coached,
        mistakesCount: state.mistakesCount,
      };
    },
  };
}
