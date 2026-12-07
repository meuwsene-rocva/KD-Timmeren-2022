import { escapeHtml } from '../shared/shell.js';
import {
  escapeSvgText,
  renderDimensionLine,
  renderGauge,
  renderHitTarget,
  renderPillLabel,
} from '../shared/svg-workshop.js';

export const GAME_ID = 'p2-k1-w3';

export const STEPS = Object.freeze([
  Object.freeze({
    id: 'w3_keten_1',
    label: 'Stap 1: HSB-regelwerk & achterhout plaatsen (Timmerman)',
    level: 'Niv. 3',
    norm: 'Ketenintegratie',
  }),
  Object.freeze({
    id: 'w3_keten_2',
    label: 'Stap 2: Ruwbouw leidingen & inbouwdozen aanbrengen (Elektricien & Installateur)',
    level: 'Niv. 3',
    norm: 'Ketenafstemming',
  }),
  Object.freeze({
    id: 'w3_keten_3',
    label: 'Stap 3: Gezamenlijke maat- & leidingcheck vóór sluiten uitvoeren',
    level: 'Niv. 3',
    norm: 'Faalkosten voorkomen',
  }),
  Object.freeze({
    id: 'w3_keten_4',
    label: 'Stap 4: Wandisolatie & groene vochtwerende gipsplaat monteren (Timmerman)',
    level: 'Niv. 3',
    norm: 'Kwaliteit / Natte cel',
  }),
  Object.freeze({
    id: 'w3_keten_5',
    label: 'Stap 5: Tegelwerk & schilderafwerking uitvoeren (Tegelzetter / Schilder)',
    level: 'Niv. 3',
    norm: 'Opleverkwaliteit',
  }),
  Object.freeze({
    id: 'w3_meerwerk_1',
    label: 'Klantwens aanhoren, technische impact & meerwerk-kader helder uitleggen',
    level: 'Niv. 3',
    norm: 'Klantgericht & Kaders',
  }),
  Object.freeze({
    id: 'w3_meerwerk_2',
    label: 'Keten afstemmen & schriftelijke meerwerkbon via uitvoerder vastleggen',
    level: 'Niv. 3',
    norm: 'Meer-/Minderwerk',
  }),
]);

export const CHAIN_STEPS = Object.freeze([
  Object.freeze({
    id: 'hsb_achterhout',
    stepId: 'w3_keten_1',
    order: 0,
    trade: 'Timmerman',
    shortLabel: '1. HSB+Hout',
    buttonLabel: 'Timmerman: HSB-regelwerk & achterhout plaatsen',
    okTitle: 'Stap 1 gereed: draagkrachtig HSB-regelwerk & achterhout',
    okBody:
      'Met stevig vuren regelwerk en meranti achterhout op exacte montagehoogte (wastafel/kranen) kunnen elektricien en installateur straks direct maatvast en zonder herwerk aan de slag.',
    norm: 'Ketenintegratie · KD P2-K1-W3',
  }),
  Object.freeze({
    id: 'leidingen_ruwbouw',
    stepId: 'w3_keten_2',
    order: 1,
    trade: 'Elektricien & Installateur',
    shortLabel: '2. Leidingen',
    buttonLabel: 'Elektricien & Installateur: Leidingen & inbouwdozen aanbrengen',
    okTitle: 'Stap 2 gereed: leidingwerk en inbouwdozen veilig in open wand',
    okBody:
      'Nu het HSB-regelwerk en achterhout staan, brengen elektricien en installateur de PVC-leidingen, inbouwdozen, warm/koudwaterleidingen en afvoer direct op de juiste positie aan.',
    norm: 'Ketenafstemming · Derden',
  }),
  Object.freeze({
    id: 'maat_leidingcheck',
    stepId: 'w3_keten_3',
    order: 2,
    trade: 'Gezamenlijk overleg',
    shortLabel: '3. Check',
    buttonLabel: 'Alle disciplines: Gezamenlijke maat- & leidingcheck vóór sluiten',
    okTitle: 'Stap 3 gereed: gezamenlijke maat- en leidingcheck akkoord',
    okBody:
      'Samen met elektricien en installateur controleer je de 150 mm kraanhartmaat, inbouwdiepte van dozen en drukdichtheid vóórdat de wand dichtgaat. Zo voorkom je kostbaar hak- en breekwerk.',
    norm: 'Faalkosten voorkomen',
  }),
  Object.freeze({
    id: 'isolatie_groen_gips',
    stepId: 'w3_keten_4',
    order: 3,
    trade: 'Timmerman',
    shortLabel: '4. Isol+Gips',
    buttonLabel: 'Timmerman: Isolatie & groene vochtwerende gipsplaat sluiten',
    okTitle: 'Stap 4 gereed: isolatie en groene vochtwerende gipsplaat gemonteerd',
    okBody:
      'Na vrijgave van alle leidingen vul je de wand kierdicht met geluidsisolatie en sluit je de natte cel met groene, vochtwerende gipsplaten (12,5 mm) met strakke uitsparingen.',
    norm: 'Kwaliteit / Natte cel',
  }),
  Object.freeze({
    id: 'tegel_schilder',
    stepId: 'w3_keten_5',
    order: 4,
    trade: 'Tegelzetter & Schilder',
    shortLabel: '5. Tegels',
    buttonLabel: 'Tegelzetter & Schilder: Tegelwerk & schilderafwerking',
    okTitle: 'Stap 5 gereed: badkamerwand strak afgewerkt met € 0 faalkosten',
    okBody:
      'Doordat elke schakel in de bouwketen op het juiste moment is afgestemd, kunnen tegelzetter en schilder de wand in één keer strak opleveren zonder hak- en breekwerk.',
    norm: 'Opleverkwaliteit · Keten',
  }),
]);

export const CHAIN_DISPLAY_ORDER = Object.freeze([
  'isolatie_groen_gips',
  'hsb_achterhout',
  'tegel_schilder',
  'maat_leidingcheck',
  'leidingen_ruwbouw',
]);

export function evaluateChainNextStep(currentStepIndex, chosenStepId) {
  if (
    !Number.isInteger(currentStepIndex) ||
    currentStepIndex < 0 ||
    currentStepIndex > CHAIN_STEPS.length
  ) {
    return {
      ok: false,
      stepId: null,
      nextStepIndex: 0,
      failureCostDelta: 0,
      crackOverlay: false,
      title: 'Ongeldige ketenpositie',
      body: 'De gevraagde positie in de ketenvolgorde is ongeldig. Doorloop de 5 ketenstappen in de juiste volgorde vanaf stap 1.',
      norm: 'Ketenintegratie',
    };
  }

  const safeIndex = currentStepIndex;
  const safeChosenId = typeof chosenStepId === 'string' ? chosenStepId : '';
  const chosen = CHAIN_STEPS.find((s) => s.id === safeChosenId);

  if (!chosen) {
    return {
      ok: false,
      stepId: null,
      nextStepIndex: safeIndex,
      failureCostDelta: 0,
      crackOverlay: false,
      title: 'Onbekende ketenstap gekozen',
      body: 'Kies een geldige discipline-stap uit de bouwketen om de badkamerwand zonder faalkosten op te bouwen.',
      norm: 'Ketenintegratie',
    };
  }

  if (chosen.order < safeIndex) {
    return {
      ok: false,
      stepId: chosen.stepId,
      nextStepIndex: safeIndex,
      failureCostDelta: 0,
      crackOverlay: false,
      title: 'Deze bouwlaag is al afgerond',
      body: 'Deze ketenstap is al uitgevoerd in de wandopbouw. Kies de eerstvolgende logische discipline in de bouwketen.',
      norm: 'Ketenintegratie',
    };
  }

  if (chosen.order === safeIndex) {
    return {
      ok: true,
      stepId: chosen.stepId,
      nextStepIndex: safeIndex + 1,
      failureCostDelta: 0,
      crackOverlay: false,
      title: chosen.okTitle,
      body: chosen.okBody,
      norm: chosen.norm,
    };
  }

  switch (chosen.id) {
    case 'isolatie_groen_gips':
      return {
        ok: false,
        stepId: chosen.stepId,
        nextStepIndex: safeIndex,
        failureCostDelta: 650,
        crackOverlay: true,
        title: 'Faalkosten (+€ 650): wand te vroeg gesloten met gipsplaat!',
        body: 'Wand te vroeg gesloten! Zonder leidingen en gezamenlijke maatcheck moet de groene gipsplaat weer worden opengebroken — hak- en breekwerk plus herstel kost direct € 650 aan faalkosten.',
        norm: 'Faalkosten · Ketenintegratie',
      };
    case 'leidingen_ruwbouw':
      return {
        ok: false,
        stepId: chosen.stepId,
        nextStepIndex: safeIndex,
        failureCostDelta: 450,
        crackOverlay: true,
        title: 'Faalkosten (+€ 450): installateurs kunnen niet bevestigen zonder HSB!',
        body: 'Elektricien en installateur kunnen geen inbouwdozen en muurplaten vastzetten zonder HSB-regelwerk en achterhout — dubbel aanrijden en herwerk kost € 450 aan onnodige faalkosten.',
        norm: 'Ketenafstemming · Derden',
      };
    case 'maat_leidingcheck':
      return {
        ok: false,
        stepId: chosen.stepId,
        nextStepIndex: safeIndex,
        failureCostDelta: 350,
        crackOverlay: true,
        title: 'Faalkosten (+€ 350): te vroeg voor de gezamenlijke maatcheck!',
        body: 'Een gezamenlijke maat- en leidingcheck kan pas zodra zowel het HSB-regelwerk met achterhout én alle ruwbouwleidingen gemonteerd zijn (€ 350 faalkosten door vergeefse afstemming).',
        norm: 'Ketenafstemming · Controle',
      };
    case 'tegel_schilder':
      return {
        ok: false,
        stepId: chosen.stepId,
        nextStepIndex: safeIndex,
        failureCostDelta: 550,
        crackOverlay: true,
        title: 'Faalkosten (+€ 550): afbouw te vroeg opgeroepen!',
        body: 'Tegelzetter en schilder kunnen pas starten op een gesloten, gecontroleerde en vochtwerende gipsplaat — te vroeg oproepen leidt tot stilstand en voorrijkosten (€ 550 faalkosten).',
        norm: 'Ketenintegratie · Planning',
      };
    default:
      return {
        ok: false,
        stepId: chosen.stepId,
        nextStepIndex: safeIndex,
        failureCostDelta: 300,
        crackOverlay: true,
        title: 'Verkeerde ketenvolgorde veroorzaakt faalkosten',
        body: 'Stem eerst de voorgaande discipline in de bouwketen af voordat je deze vervolgstap laat uitvoeren.',
        norm: 'Ketenintegratie',
      };
  }
}

export const INITIAL_BALANCE = Object.freeze({
  klanttevredenheid: 50,
  bedrijfsbelang: 50,
  duidelijkheid: 50,
});

export function applyBalanceDeltas(currentBalance, deltas) {
  const base = currentBalance && typeof currentBalance === 'object' ? currentBalance : INITIAL_BALANCE;
  const diff = deltas && typeof deltas === 'object' ? deltas : {};
  const toNum = (val) => {
    if (typeof val === 'number' && Number.isFinite(val)) return val;
    if (typeof val === 'string' && val.trim() !== '') {
      const parsed = Number(val);
      return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
  };
  const clamp = (val) => Math.max(0, Math.min(100, Math.round(val)));
  return {
    klanttevredenheid: clamp(toNum(base.klanttevredenheid) + toNum(diff.klanttevredenheid)),
    bedrijfsbelang: clamp(toNum(base.bedrijfsbelang) + toNum(diff.bedrijfsbelang)),
    duidelijkheid: clamp(toNum(base.duidelijkheid) + toNum(diff.duidelijkheid)),
  };
}

export const MEERWERK_SCENARIOS = Object.freeze([
  Object.freeze({
    stageIndex: 0,
    stepId: 'w3_meerwerk_1',
    speaker: 'Bewoonster mw. De Vries',
    quote:
      '"Zeg timmerman, nu de wand toch open ligt: kunt u meteen een verlichte inbouw-nis in de badkamerwand maken én de binnendeur 25 cm opschuiven?"',
    options: Object.freeze([
      Object.freeze({
        id: 'direct_toezeggen',
        label: '"Geen probleem mevrouw, ik maak die nis en schuif de deur vandaag gratis even op!"',
        ok: false,
        deltas: Object.freeze({ klanttevredenheid: 10, bedrijfsbelang: -30, duidelijkheid: -20 }),
        title: 'Buiten eigen kaders: ongedekte meerkosten en ketenverstoring',
        body: 'Gratis toezeggen schaadt het bedrijfsbelang en verstoort het werk van elektricien, stukadoor en kozijnleverancier. Volgens KD P2-K1-W3 werk je klantgericht maar altijd binnen afgesproken bedrijfskaders.',
        norm: 'KD P2-K1-W3 · Bedrijfsbelang',
      }),
      Object.freeze({
        id: 'bot_weigeren',
        label: '"Nee, dat staat niet op tekening. U had dat vorig jaar maar moeten bedenken."',
        ok: false,
        deltas: Object.freeze({ klanttevredenheid: -30, bedrijfsbelang: 5, duidelijkheid: -10 }),
        title: 'Niet klantgericht: onprofessionele houding richting bewoner',
        body: 'Bot afwijzen beschadigt de klantrelatie en het imago van het bouwbedrijf. Een Allround timmerman luistert vriendelijk, legt technisch uit wat erbij komt kijken en wijst op de officiële meerwerkroute.',
        norm: 'KD P2-K1-W3 · Klantgerichtheid',
      }),
      Object.freeze({
        id: 'vage_belofte',
        label: '"Ik kijk eind van de middag wel even of ik nog wat tijd over heb, dan zien we wel."',
        ok: false,
        deltas: Object.freeze({ klanttevredenheid: -10, bedrijfsbelang: -15, duidelijkheid: -25 }),
        title: 'Onheldere verwachtingen leiden tot conflicten en faalkosten',
        body: 'Vage beloften scheppen valse verwachtingen bij de bewoner en geven nul duidelijkheid over elektra-aanpassing, kosten, levertijd en ketenplanning.',
        norm: 'KD P2-K1-W3 · Duidelijke Afspraken',
      }),
      Object.freeze({
        id: 'luisteren_uitleggen_kader',
        label: 'Wens vriendelijk noteren, impact op elektra/regelwerk uitleggen en melden dat dit officieel meerwerk via de uitvoerder is',
        ok: true,
        deltas: Object.freeze({ klanttevredenheid: 25, bedrijfsbelang: 20, duidelijkheid: 25 }),
        title: 'Professionele klantreactie: respectvol, technisch helder en binnen kader',
        body: 'Je luistert klantgericht naar mw. De Vries, legt uit dat de verlichte nis en deurverplaatsing impact hebben op HSB-stijlen en elektricien, en licht helder toe dat de uitvoerder eerst prijs en planning op een meerwerkbon zet.',
        norm: 'KD P2-K1-W3 · Klantgericht & Kaders',
      }),
    ]),
  }),
  Object.freeze({
    stageIndex: 1,
    stepId: 'w3_meerwerk_2',
    speaker: 'Bewoonster mw. De Vries',
    quote:
      '"Een meerwerkbon klinkt heel redelijk! Kunt u de nis en deursparing alvast uitzagen terwijl de uitvoerder de bon opstelt? Ik teken straks wel."',
    options: Object.freeze([
      Object.freeze({
        id: 'mondeling_starten',
        label: 'Alvast beginnen met zagen op basis van het mondelinge akkoord van de bewoner',
        ok: false,
        deltas: Object.freeze({ klanttevredenheid: 5, bedrijfsbelang: -30, duidelijkheid: -25 }),
        title: 'Groot financieel risico: nooit meerwerk uitvoeren zonder getekende bon',
        body: 'Bij mondelinge afspraken ontstaan vaak discussies zodra de uiteindelijke prijs bekend is. Zonder schriftelijk akkoord via de uitvoerder en afstemming met de elektricien draait het bedrijf op voor herstelkosten.',
        norm: 'Meer-/Minderwerk · Risicobeheersing',
      }),
      Object.freeze({
        id: 'alleen_uitvoerder_mailen',
        label: 'Zonder de elektricien of tegelzetter te informeren alleen een kort appje naar de uitvoerder sturen',
        ok: false,
        deltas: Object.freeze({ klanttevredenheid: -15, bedrijfsbelang: -10, duidelijkheid: -20 }),
        title: 'Onvolledige ketenafstemming met betrokken derden',
        body: 'Een verlichte nis en verplaatste deur raken direct de elektricien (12V/230V-aansluiting) en de tegelzetter (hoekprofielen en tegelindeling). Zonder ketenafstemming klopt de meerwerkbon technisch niet.',
        norm: 'Ketenintegratie · Derden',
      }),
      Object.freeze({
        id: 'zelf_prijs_afspreken',
        label: 'Zelf contant € 250 afspreken met de bewoner zodat het snel geregeld is',
        ok: false,
        deltas: Object.freeze({ klanttevredenheid: -10, bedrijfsbelang: -40, duidelijkheid: -30 }),
        title: 'Zwaar buiten bevoegdheid: nooit zelf prijzen of onderhandse deals maken',
        body: 'Prijsvorming, calculatie en contractueel meerwerk lopen altijd via de uitvoerder of projectleiding. Onderhands afspreken schendt de bedrijfskaders, verzekering en garantievoorwaarden.',
        norm: 'KD P2-K1-W3 · Bedrijfskaders',
      }),
      Object.freeze({
        id: 'meerwerkbon_keten_akkoord',
        label: 'Eerst wens afstemmen met uitvoerder, elektricien & tegelzetter, schriftelijke meerwerkbon laten ondertekenen en dán pas uitvoeren',
        ok: true,
        deltas: Object.freeze({ klanttevredenheid: 25, bedrijfsbelang: 25, duidelijkheid: 25 }),
        title: 'Schoolvoorbeeld ketenafstemming & meerwerkbeheersing!',
        body: 'Je stemt de technische aanpassing direct af met uitvoerder, elektricien en tegelzetter, laat de schriftelijke meerwerkbon (prijs + planning) tekenen door mw. De Vries en start pas ná akkoord met de uitvoering.',
        norm: 'Meer-/Minderwerk · KD P2-K1-W3',
      }),
    ]),
  }),
]);

export function evaluateMeerwerkChoice(stageIndex, optionId) {
  const scenario =
    Number.isInteger(stageIndex) && stageIndex >= 0 && stageIndex < MEERWERK_SCENARIOS.length
      ? MEERWERK_SCENARIOS[stageIndex]
      : null;
  if (!scenario) {
    return {
      ok: false,
      stepId: null,
      deltas: { klanttevredenheid: 0, bedrijfsbelang: 0, duidelijkheid: 0 },
      title: 'Ongeldige gespreksfase',
      body: 'Selecteer een geldig antwoord in het klantgesprek met bewoonster mw. De Vries.',
      norm: 'KD P2-K1-W3',
    };
  }

  const safeOptionId = typeof optionId === 'string' ? optionId : '';
  const chosen = scenario.options.find((opt) => opt.id === safeOptionId);
  if (!chosen) {
    return {
      ok: false,
      stepId: scenario.stepId,
      deltas: { klanttevredenheid: 0, bedrijfsbelang: 0, duidelijkheid: 0 },
      title: 'Geen geldige gesprekskeuze',
      body: 'Kies een van de vier reacties om klantgerichtheid, bedrijfsbelang en ketenduidelijkheid in balans te houden.',
      norm: 'KD P2-K1-W3',
    };
  }

  return {
    ok: chosen.ok,
    stepId: scenario.stepId,
    deltas: { ...chosen.deltas },
    title: chosen.title,
    body: chosen.body,
    norm: chosen.norm,
  };
}

function renderWallCutawaySvg(state, engine) {
  const step = state.chainStep;
  const isPhase2 = state.phase === 2;
  const bonApproved = state.meerwerkStage >= 2;
  const bonDrafted = state.meerwerkStage >= 1;

  const studXs = [74, 166, 258, 350, 442, 534];
  let layerMarkup = '';

  if (step >= 1) {
    const studs = studXs
      .map(
        (sx) =>
          `<rect x="${sx}" y="130" width="22" height="302" fill="url(#wp-wood-vuren-v)" stroke="#92400E" stroke-width="1"/>`,
      )
      .join('');
    layerMarkup +=
      `<rect x="64" y="116" width="514" height="16" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1"/>` +
      `<rect x="64" y="430" width="514" height="16" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1"/>` +
      studs +
      `<rect x="96" y="212" width="162" height="32" fill="url(#wp-wood-meranti)" stroke="#7C2D12" stroke-width="1.2"/>` +
      `<rect x="280" y="212" width="162" height="32" fill="url(#wp-wood-meranti)" stroke="#7C2D12" stroke-width="1.2"/>`;
  } else {
    layerMarkup +=
      `<polygon points="62,118 92,138 92,426 62,446" fill="#CBD5E1" opacity="0.55"/>` +
      `<polygon points="582,118 552,138 552,426 582,446" fill="#CBD5E1" opacity="0.45"/>` +
      `<rect x="64" y="118" width="514" height="326" fill="none" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="6 5"/>` +
      `<line x1="92" y1="138" x2="552" y2="138" stroke="#CBD5E1" stroke-width="1.2"/>` +
      `<line x1="92" y1="426" x2="552" y2="426" stroke="#CBD5E1" stroke-width="1.2"/>` +
      `<path d="M120 444 V408 Q120 398 130 398 H154" fill="none" stroke="#2563EB" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M148 444 V414 Q148 406 156 406 H176" fill="none" stroke="#DC2626" stroke-width="4" stroke-linecap="round"/>` +
      `<circle cx="154" cy="398" r="5" fill="#2563EB" stroke="#1E3A8A" stroke-width="1.2"/>` +
      `<circle cx="176" cy="406" r="5" fill="#DC2626" stroke="#991B1B" stroke-width="1.2"/>` +
      `<path d="M354 446 V416" fill="none" stroke="#64748B" stroke-width="12" stroke-linecap="round"/>` +
      `<ellipse cx="354" cy="414" rx="9" ry="4" fill="#334155" stroke="#94A3B8" stroke-width="1.2"/>` +
      `<g class="p2w3-laser-tripod">` +
      `<line x1="486" y1="366" x2="462" y2="444" stroke="#334155" stroke-width="3" stroke-linecap="round"/>` +
      `<line x1="486" y1="366" x2="486" y2="444" stroke="#334155" stroke-width="3" stroke-linecap="round"/>` +
      `<line x1="486" y1="366" x2="510" y2="444" stroke="#334155" stroke-width="3" stroke-linecap="round"/>` +
      `<rect x="472" y="340" width="28" height="28" rx="4" fill="#1B1918" stroke="#ED1A3B" stroke-width="1.6"/>` +
      `<circle cx="486" cy="354" r="5" fill="#ED1A3B"/>` +
      `<line x1="472" y1="354" x2="96" y2="354" stroke="#ED1A3B" stroke-width="1.2" stroke-dasharray="6 4" opacity="0.55"/>` +
      `</g>` +
      `<g class="p2w3-timber-stack">` +
      `<rect x="196" y="422" width="112" height="10" rx="2" fill="url(#wp-wood-vuren)" stroke="#78350F" stroke-width="1"/>` +
      `<rect x="200" y="432" width="112" height="10" rx="2" fill="url(#wp-wood-meranti)" stroke="#7C2D12" stroke-width="1"/>` +
      `<circle cx="206" cy="427" r="2.2" fill="#92400E"/>` +
      `<circle cx="210" cy="437" r="2.2" fill="#7C2D12"/>` +
      `</g>` +
      (state.crackOverlay
        ? ''
        : renderPillLabel({
            x: 320,
            y: 266,
            text: 'Open ruwbouw: start met stap 1',
            tone: 'light',
            fontSize: 11.5,
            maxWidth: 250,
          }));
  }

  if (step >= 2) {
    layerMarkup +=
      `<path d="M138 118 V292 H224" fill="none" stroke="#EAB308" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M224 118 V292" fill="none" stroke="#EAB308" stroke-width="5" stroke-linecap="round"/>` +
      `<rect x="126" y="276" width="24" height="28" rx="4" fill="#2563EB" stroke="#1E3A8A" stroke-width="1.5"/>` +
      `<circle cx="138" cy="290" r="5" fill="#DBEAFE"/>` +
      `<rect x="212" y="276" width="24" height="28" rx="4" fill="#2563EB" stroke="#1E3A8A" stroke-width="1.5"/>` +
      `<circle cx="224" cy="290" r="5" fill="#DBEAFE"/>` +
      `<path d="M312 444 V230 H334" fill="none" stroke="#2563EB" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M394 444 V230 H372" fill="none" stroke="#DC2626" stroke-width="5" stroke-linecap="round"/>` +
      `<circle cx="334" cy="230" r="6" fill="url(#wp-grad-brass)" stroke="#854D0E" stroke-width="1.2"/>` +
      `<circle cx="372" cy="230" r="6" fill="url(#wp-grad-brass)" stroke="#854D0E" stroke-width="1.2"/>` +
      `<path d="M354 444 V358" fill="none" stroke="#64748B" stroke-width="11" stroke-linecap="round"/>` +
      `<circle cx="354" cy="358" r="7" fill="#334155" stroke="#94A3B8" stroke-width="1.5"/>`;
  }

  if (step >= 3) {
    layerMarkup +=
      `<line x1="64" y1="316" x2="578" y2="316" stroke="#ED1A3B" stroke-width="1.6" stroke-dasharray="7 4"/>` +
      `<circle cx="138" cy="252" r="11" fill="#DCFCE7" stroke="#16A34A" stroke-width="2"/>` +
      `<path d="M133 252 L137 256 L144 248" fill="none" stroke="#166534" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="224" cy="252" r="11" fill="#DCFCE7" stroke="#16A34A" stroke-width="2"/>` +
      `<path d="M219 252 L223 256 L230 248" fill="none" stroke="#166534" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="353" cy="204" r="11" fill="#DCFCE7" stroke="#16A34A" stroke-width="2"/>` +
      `<path d="M348 204 L352 208 L359 200" fill="none" stroke="#166534" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  if (step >= 4) {
    layerMarkup +=
      `<rect x="190" y="132" width="160" height="298" fill="url(#wp-hatch-insulation)" stroke="#CA8A04" stroke-width="1.2" opacity="0.92"/>` +
      `<rect x="282" y="132" width="286" height="298" fill="url(#p2w3-green-gips)" stroke="#15803D" stroke-width="1.8"/>` +
      `<line x1="398" y1="132" x2="398" y2="430" stroke="#DCFCE7" stroke-width="5" opacity="0.8"/>` +
      `<circle cx="300" cy="164" r="2.5" fill="#166534"/><circle cx="300" cy="240" r="2.5" fill="#166534"/><circle cx="300" cy="316" r="2.5" fill="#166534"/><circle cx="300" cy="392" r="2.5" fill="#166534"/>` +
      `<circle cx="384" cy="164" r="2.5" fill="#166534"/><circle cx="384" cy="240" r="2.5" fill="#166534"/><circle cx="384" cy="316" r="2.5" fill="#166534"/><circle cx="384" cy="392" r="2.5" fill="#166534"/>`;
  }

  if (step >= 5) {
    layerMarkup +=
      `<rect x="408" y="132" width="160" height="298" fill="url(#p2w3-tiles)" stroke="#0F766E" stroke-width="1.5"/>` +
      `<rect x="408" y="132" width="160" height="36" fill="#F8FAFC" stroke="#CBD2DC" stroke-width="1"/>` +
      `<rect x="405" y="132" width="6" height="298" fill="url(#wp-grad-steel)" stroke="#64748B" stroke-width="0.8"/>`;
  }

  let crackMarkup = '';
  if (state.crackOverlay && !isPhase2) {
    crackMarkup =
      `<path d="M168 184 L224 236 L202 276 L266 320 L248 378" fill="none" stroke="#DC2626" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M412 198 L368 248 L394 294 L334 342" fill="none" stroke="#DC2626" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
      renderPillLabel({
        x: 313,
        y: 280,
        text: `HAK- & BREEKWERK! +€ ${state.lastPenalty}`,
        tone: 'danger',
        fontSize: 12,
        maxWidth: 260,
      });
  }

  let blueprintOverlay = '';
  if (isPhase2) {
    blueprintOverlay =
      `<rect x="212" y="184" width="114" height="96" rx="6" fill="#EFF6FF" fill-opacity="0.72" stroke="#2563EB" stroke-width="2.4" stroke-dasharray="6 4"/>` +
      `<line x1="224" y1="196" x2="314" y2="196" stroke="#FACC15" stroke-width="4" stroke-linecap="round"/>` +
      renderPillLabel({
        x: 269,
        y: 162,
        text: 'Wens: Inbouw-nis',
        tone: 'info',
        fontSize: 11,
        maxWidth: 165,
      }) +
      renderDimensionLine({
        x1: 424,
        y1: 286,
        x2: 536,
        y2: 286,
        label: '+250 mm',
        tone: 'info',
        maxWidth: 110,
      });
  }

  const stepChips = CHAIN_STEPS.map((cs, idx) => {
    const cx = 30 + idx * 116;
    const isDone = step > idx;
    const isCurrent = !isPhase2 && step === idx;
    const fill = isDone ? '#DCFCE7' : isCurrent ? '#FDECEE' : '#F1F5F9';
    const stroke = isDone ? '#16A34A' : isCurrent ? '#ED1A3B' : '#CBD2DC';
    const fg = isDone ? '#166534' : isCurrent ? '#B41028' : '#475569';
    return (
      `<rect x="${cx}" y="488" width="108" height="26" rx="13" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>` +
      `<text x="${cx + 54}" y="505" text-anchor="middle" fill="${fg}" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">${escapeSvgText(cs.shortLabel)}</text>`
    );
  }).join('');

  const wallHitTarget = !isPhase2
    ? renderHitTarget({
        id: 'p2w3-wall-inspect',
        x: 60,
        y: 116,
        width: 520,
        height: 330,
        minHit: 84,
        showRing: false,
        label: `Badkamerwand ketenopbouw inspecteren (stap ${step} van 5 gereed)`,
        dataAttrs: { 'hotspot-id': 'wall-inspect' },
        content: layerMarkup + crackMarkup,
      })
    : layerMarkup + blueprintOverlay;

  let rightBottomCard = '';
  if (!isPhase2) {
    const trades = [
      { label: 'Timmerman', active: step >= 1, x: 640, y: 406 },
      { label: 'Elektricien', active: step >= 2, x: 770, y: 406 },
      { label: 'Installateur', active: step >= 2, x: 640, y: 460 },
      { label: 'Tegelzetter', active: step >= 5, x: 770, y: 460 },
    ];
    const tradeChips = trades
      .map(
        (tr) =>
          `<rect x="${tr.x}" y="${tr.y}" width="120" height="44" rx="8" fill="${tr.active ? '#DCFCE7' : '#F8FAFC'}" stroke="${tr.active ? '#16A34A' : '#CBD2DC'}" stroke-width="1.3"/>` +
          `<circle cx="${tr.x + 14}" cy="${tr.y + 22}" r="4.5" fill="${tr.active ? '#16A34A' : '#94A3B8'}"/>` +
          `<text x="${tr.x + 66}" y="${tr.y + 26}" text-anchor="middle" fill="${tr.active ? '#166534' : '#475569'}" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">${escapeSvgText(tr.label)}</text>`,
      )
      .join('');

    rightBottomCard =
      `<rect x="626" y="304" width="278" height="220" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.5" filter="url(#wp-shadow-sm)"/>` +
      `<text x="765" y="324" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">FAALKOSTEN &amp; KETEN</text>` +
      renderGauge({
        x: 640,
        y: 338,
        width: 250,
        value: state.failureCost,
        max: 1500,
        unit: '€',
        label: 'Faalkosten',
        warnThreshold: 300,
        dangerThreshold: 600,
      }) +
      tradeChips;
  } else {
    const bonContent =
      `<rect x="626" y="304" width="278" height="220" rx="12" fill="url(#p2w3-bon-paper)" stroke="${bonApproved ? '#16A34A' : '#CBD2DC'}" stroke-width="1.8" filter="url(#wp-shadow-sm)"/>` +
      `<rect x="626" y="304" width="278" height="34" rx="10" fill="#1B1918"/>` +
      `<text x="765" y="325" text-anchor="middle" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">MEERWERKBON #MW-2026-04</text>` +
      `<text x="642" y="358" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Klant: Mw. De Vries (Nr. 14)</text>` +
      `<text x="642" y="382" fill="#334155" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">Wens: Verlichte nis + deur +25cm</text>` +
      `<text x="642" y="406" fill="#334155" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">Keten: ${bonApproved ? 'Elektra &amp; Tegels akkoord ✓' : 'Nog af te stemmen'}</text>` +
      `<text x="642" y="430" fill="#334155" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">Uitvoerder: ${bonDrafted ? 'Offerte opgesteld ✓' : 'In aanvraag'}</text>` +
      `<text x="642" y="454" fill="#334155" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">Handtekening: ${bonApproved ? 'Getekend ✓' : 'Wacht op akkoord'}</text>` +
      renderPillLabel({
        x: 765,
        y: 494,
        text: bonApproved ? 'GOEDGEKEURD · UITVOEREN' : 'NIET STARTEN ZONDER BON',
        tone: bonApproved ? 'ok' : 'warn',
        fontSize: 10.5,
        maxWidth: 248,
      });

    rightBottomCard = renderHitTarget({
      id: 'p2w3-meerwerkbon',
      x: 626,
      y: 304,
      width: 278,
      height: 220,
      minHit: 84,
      showRing: false,
      label: 'Meerwerkbon #MW-2026-04 status en voorwaarden bekijken',
      dataAttrs: { 'hotspot-id': 'meerwerkbon' },
      content: bonContent,
    });
  }

  return (
    `<svg viewBox="0 0 920 540" data-testid="game-svg" role="img" aria-label="Opengewerkte badkamerwand voor ketenafstemming tussen bouwdisciplines en meerwerk-balans">` +
    `${engine.svgDefs}` +
    `<defs id="wp-p2w3-defs">` +
    `<linearGradient id="p2w3-green-gips" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0%" stop-color="#BBF7D0"/><stop offset="100%" stop-color="#86EFAC"/>` +
    `</linearGradient>` +
    `<pattern id="p2w3-tiles" width="32" height="24" patternUnits="userSpaceOnUse">` +
    `<rect width="32" height="24" fill="#F8FAFC"/>` +
    `<rect x="1" y="1" width="30" height="22" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1"/>` +
    `</pattern>` +
    `<linearGradient id="p2w3-room-bg" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#F8FAFC"/><stop offset="100%" stop-color="#E2E8F0"/>` +
    `</linearGradient>` +
    `<linearGradient id="p2w3-bon-paper" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#FFFDF5"/><stop offset="100%" stop-color="#FEF9C3"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<rect x="0" y="0" width="920" height="540" fill="url(#wp-grid-blueprint)"/>` +
    `<rect x="14" y="10" width="892" height="42" rx="10" fill="#1B1918" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="14" y="10" width="8" height="42" rx="4" fill="#ED1A3B"/>` +
    `<text x="32" y="36" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="13.5" font-weight="800">${isPhase2 ? 'FASE 2/2 · KLANTGESPREK &amp; MEERWERKBON' : 'FASE 1/2 · KETEN-AFSTEMMING BADKAMERWAND'}</text>` +
    renderPillLabel({
      x: 896,
      y: 31,
      anchor: 'end',
      text: `Faalkosten: € ${state.failureCost}`,
      tone: state.failureCost > 0 ? 'danger' : 'ok',
      fontSize: 11.5,
      maxWidth: 180,
    }) +
    `<rect x="16" y="64" width="594" height="460" rx="12" fill="url(#p2w3-room-bg)" stroke="#CBD2DC" stroke-width="1.6" filter="url(#wp-shadow-md)"/>` +
    `<text x="313" y="82" text-anchor="middle" fill="#334155" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">DOORSNEDE BADKAMERWAND — OPBOUW IN 5 KETENSTAPPEN</text>` +
    `<rect x="34" y="94" width="558" height="22" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1"/>` +
    `<rect x="34" y="116" width="26" height="330" fill="url(#wp-hatch-masonry)" stroke="#64748B" stroke-width="1"/>` +
    `<rect x="34" y="446" width="558" height="32" fill="url(#wp-hatch-concrete)" stroke="#64748B" stroke-width="1"/>` +
    wallHitTarget +
    stepChips +
    `<rect x="626" y="64" width="278" height="228" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.5" filter="url(#wp-shadow-sm)"/>` +
    `<text x="765" y="84" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">MEERWERK-BALANS</text>` +
    renderGauge({
      x: 640,
      y: 98,
      width: 250,
      value: state.balance.klanttevredenheid,
      max: 100,
      unit: '%',
      label: 'Klanttevredenheid',
      warnThreshold: 45,
      dangerThreshold: 30,
      invertDanger: true,
    }) +
    renderGauge({
      x: 640,
      y: 160,
      width: 250,
      value: state.balance.bedrijfsbelang,
      max: 100,
      unit: '%',
      label: 'Bedrijfsbelang',
      warnThreshold: 45,
      dangerThreshold: 30,
      invertDanger: true,
    }) +
    renderGauge({
      x: 640,
      y: 222,
      width: 250,
      value: state.balance.duidelijkheid,
      max: 100,
      unit: '%',
      label: 'Duidelijkheid',
      warnThreshold: 45,
      dangerThreshold: 30,
      invertDanger: true,
    }) +
    rightBottomCard +
    `</svg>`
  );
}

export function createGame(engine) {
  let stageEl = null;
  let controlsEl = null;

  const createInitialState = () => ({
    phase: 1,
    chainStep: 0,
    failureCost: 0,
    lastPenalty: 0,
    crackOverlay: false,
    meerwerkStage: 0,
    phase2EnteredAt: 0,
    phase2ClickX: -1,
    phase2ClickY: -1,
    balance: { ...INITIAL_BALANCE },
  });

  let state = createInitialState();

  function handleChainStepClick(chosenId, clickEvent = null) {
    if (engine.isCompleted() || state.phase !== 1) return;
    const res = evaluateChainNextStep(state.chainStep, chosenId);

    if (!res.ok) {
      state.failureCost += res.failureCostDelta;
      state.lastPenalty = res.failureCostDelta;
      state.crackOverlay = res.crackOverlay;
      state.balance = applyBalanceDeltas(state.balance, {
        bedrijfsbelang: -5,
        duidelijkheid: -5,
      });
      engine.recordMistake(res.title, res.body, res.norm);
      render();
      return;
    }

    state.crackOverlay = false;
    state.lastPenalty = 0;
    state.chainStep = res.nextStepIndex;
    if (state.chainStep >= CHAIN_STEPS.length) {
      state.phase = 2;
      state.phase2EnteredAt = typeof performance !== 'undefined' ? performance.now() : 0;
      state.phase2ClickX =
        clickEvent && typeof clickEvent.clientX === 'number' ? clickEvent.clientX : -1;
      state.phase2ClickY =
        clickEvent && typeof clickEvent.clientY === 'number' ? clickEvent.clientY : -1;
      engine.setSubStatus('Fase 2/2 · Klantgesprek & Meerwerkbon');
    } else {
      engine.setSubStatus(`Fase 1/2 · Ketenstap ${state.chainStep}/5 gereed`);
    }
    engine.audio.playWood();
    engine.completeStep(res.stepId, res.title, res.body, res.norm);
    render();
  }

  function handleMeerwerkClick(optionId) {
    if (engine.isCompleted() || state.phase !== 2) return;
    const res = evaluateMeerwerkChoice(state.meerwerkStage, optionId);
    state.balance = applyBalanceDeltas(state.balance, res.deltas);

    if (!res.ok) {
      engine.recordMistake(res.title, res.body, res.norm);
      render();
      return;
    }

    state.meerwerkStage += 1;
    if (state.meerwerkStage >= MEERWERK_SCENARIOS.length) {
      engine.setSubStatus('Keten & Meerwerk volledig afgestemd ✓');
    } else {
      engine.setSubStatus('Fase 2/2 · Meerwerkbon vastleggen');
    }
    engine.completeStep(res.stepId, res.title, res.body, res.norm);
    render();
  }

  function renderControls() {
    if (!controlsEl) return;

    if (state.phase === 1) {
      const buttons = CHAIN_DISPLAY_ORDER.map((stepId) => {
        const item = CHAIN_STEPS.find((s) => s.id === stepId);
        const done = state.chainStep > item.order;
        return (
          `<button type="button" class="wp-tool-btn${done ? ' is-done' : ''}" data-action="chain" data-step-choice="${escapeHtml(item.id)}" style="min-height:50px;"${done ? ' disabled' : ''}>` +
          `<span>${done ? `<strong>✓ Stap ${item.order + 1} · </strong>` : ''}${escapeHtml(item.buttonLabel)}</span>` +
          `</button>`
        );
      }).join('');

      controlsEl.innerHTML =
        `<div class="wp-card" style="padding:12px;">` +
        `<div class="wp-card-title" style="margin-bottom:6px;">Fase 1/2 · Bouw de badkamerwand op in de juiste ketenvolgorde (${state.chainStep}/5)</div>` +
        `<p style="margin:0 0 10px;font-size:13.5px;color:var(--wp-ink-muted);">Kies telkens de eerstvolgende juiste discipline om faalkosten en hak- en breekwerk te voorkomen.</p>` +
        `<div class="wp-tool-grid" style="grid-template-columns:1fr;">${buttons}</div>` +
        `</div>`;

      controlsEl.querySelectorAll('[data-action="chain"]').forEach((btn) => {
        btn.addEventListener('click', (ev) =>
          handleChainStepClick(btn.getAttribute('data-step-choice'), ev),
        );
      });
      return;
    }

    const doneAll = state.meerwerkStage >= MEERWERK_SCENARIOS.length || engine.isCompleted();
    const scenario =
      MEERWERK_SCENARIOS[Math.min(state.meerwerkStage, MEERWERK_SCENARIOS.length - 1)];

    const optionBtns = scenario.options
      .map((opt, idx) => {
        const isWinner = doneAll && opt.ok;
        return (
          `<button type="button" class="wp-tool-btn${isWinner ? ' is-done' : ''}" data-action="meerwerk" data-option-id="${escapeHtml(opt.id)}" style="min-height:52px;"${doneAll ? ' disabled' : ''}>` +
          `<span><strong>Reactie ${String.fromCharCode(65 + idx)}:</strong> ${escapeHtml(opt.label)}</span>` +
          `</button>`
        );
      })
      .join('');

    controlsEl.innerHTML =
      `<div class="wp-card" style="padding:12px;">` +
      `<div class="wp-card-title" style="margin-bottom:6px;">Fase 2/2 · ${escapeHtml(scenario.speaker)} (Gesprek ${Math.min(state.meerwerkStage + 1, 2)}/2)</div>` +
      `<p style="margin:0 0 10px;padding:10px 12px;border-radius:8px;background:var(--wp-info-bg);color:var(--wp-info-fg);font-size:13.5px;font-weight:600;">${escapeHtml(scenario.quote)}</p>` +
      `<div class="wp-tool-grid" style="grid-template-columns:1fr;">${optionBtns}</div>` +
      `</div>`;

    controlsEl.querySelectorAll('[data-action="meerwerk"]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        const elapsed =
          typeof performance !== 'undefined' ? performance.now() - state.phase2EnteredAt : 9999;
        const isSamePointer =
          state.phase2ClickX >= 0 &&
          (ev.clientX !== 0 || ev.clientY !== 0) &&
          Math.abs(ev.clientX - state.phase2ClickX) <= 6 &&
          Math.abs(ev.clientY - state.phase2ClickY) <= 6;
        if (elapsed < 350 && (ev.detail > 1 || isSamePointer)) {
          return;
        }
        handleMeerwerkClick(btn.getAttribute('data-option-id'));
      });
    });
  }

  function render() {
    if (!stageEl || !controlsEl) return;

    stageEl.innerHTML = renderWallCutawaySvg(state, engine);

    stageEl.querySelectorAll('.wp-hit-target').forEach((el) => {
      if (el.getAttribute('aria-disabled') === 'true') return;
      const hotspotId = el.getAttribute('data-hotspot-id');
      if (hotspotId === 'wall-inspect') {
        engine.bindHotspot(el, () => {
          engine.audio.playMeasure();
          engine.setInfo(
            `Badkamerwand ketenstatus (${state.chainStep}/5 gereed)`,
            state.chainStep === 0
              ? 'De wand is nog open. Begin met het plaatsen van het HSB-regelwerk en achterhout voordat elektricien en installateur komen.'
              : `Huidige afgeronde laag: ${CHAIN_STEPS[state.chainStep - 1].buttonLabel}. Kies hieronder de volgende logische schakel in de keten.`,
            'Ketenintegratie',
          );
        });
      } else if (hotspotId === 'meerwerkbon') {
        engine.bindHotspot(el, () => {
          engine.audio.playStep();
          engine.setInfo(
            'Meerwerkbon #MW-2026-04 · Contractuele spelregel',
            'Voer klantwensen buiten de aanneemsom pas uit nadat prijs, planning en ketenafstemming (elektra & tegelwerk) via de uitvoerder schriftelijk zijn ondertekend.',
            'Meer-/Minderwerk',
          );
        });
      }
    });

    renderControls();
  }

  return {
    mount(nextStageEl, nextControlsEl) {
      stageEl = nextStageEl;
      controlsEl = nextControlsEl;
      state = createInitialState();
      engine.setSubStatus('Fase 1/2 · Ketenstap 0/5 gereed');
      render();
    },
    reset() {
      state = createInitialState();
      engine.setSubStatus('Fase 1/2 · Ketenstap 0/5 gereed');
      render();
    },
    getState() {
      return {
        phase: state.phase,
        chainStep: state.chainStep,
        failureCost: state.failureCost,
        crackOverlay: state.crackOverlay,
        meerwerkStage: state.meerwerkStage,
        balance: { ...state.balance },
      };
    },
  };
}
