import {
  escapeSvgText,
  renderDimensionLine,
  renderHitTarget,
  renderPillLabel,
} from '../shared/svg-workshop.js';

export const GAME_ID = 'b1-k1-w1';

export const STEPS = Object.freeze([
  Object.freeze({
    id: 'houtopslag',
    label: 'Houtpakket droog op balkjes + dekzeil plaatsen',
    level: 'Niv. 2',
    norm: 'Logistiek / Kwaliteit',
  }),
  Object.freeze({
    id: 'zaagstation',
    label: 'Afkort-/zaagstation met M-klasse afzuiging inrichten',
    level: 'Niv. 2',
    norm: 'Arbo Stofklasse M',
  }),
  Object.freeze({
    id: 'randbeveiliging',
    label: 'Randbeveiliging (leuning + kantplank) bij trapgat plaatsen',
    level: 'Niv. 2',
    norm: 'Arbo Valgevaar ≥ 2,5 m',
  }),
  Object.freeze({
    id: 'bouwstroom',
    label: 'Bouwstroomkast + kabelbrug plaatsen (overleg elektricien)',
    level: 'Niv. 3',
    norm: 'NEN 3140 / Derden',
  }),
  Object.freeze({
    id: 'aanvoerpad',
    label: 'Vlucht- en aanvoerroute markeren en met derden vrijhouden',
    level: 'Niv. 3',
    norm: 'VCA / Overleg derden',
  }),
  Object.freeze({
    id: 'doorwerkzeil',
    label: 'Doorwerkzeil en werkverlichting bij open gevel aanbrengen',
    level: 'Niv. 2',
    norm: 'Arbo Doorwerken',
  }),
  Object.freeze({
    id: 'keuringstafel',
    label: '4 gereedschappen keuren aan de NEN 3140-werkbank',
    level: 'Niv. 2 & 3',
    norm: 'NEN 3140 / Arbo',
  }),
]);

export const SITE_ITEMS = Object.freeze([
  Object.freeze({
    id: 'houtopslag',
    shortLabel: 'Houtpakket op balkjes + zeil',
    targetZoneId: 'zone-droog-opslag',
    level: 'Niv. 2',
    norm: 'Logistiek / Kwaliteit',
    hint: 'Plaats het houtpakket vrij van de grond op een droge, verharde opslagplek bij de loszone.',
    successTitle: 'Houtpakket droog & vlak opgeslagen!',
    successReason:
      'Op onderlegbalkjes met een strak afdekzeil op de verharde opslagzone blijft het vurenhout recht, schoon en vrij van optrekkend vocht.',
  }),
  Object.freeze({
    id: 'zaagstation',
    shortLabel: 'Afkortzaag + M-afzuiging',
    targetZoneId: 'zone-zaagplek',
    level: 'Niv. 2',
    norm: 'Arbo Stofklasse M',
    hint: 'Richt de vaste, droge werkplek in met afkortzaag en gekoppelde M-klasse bouwstofzuiger.',
    successTitle: 'Zaagstation met M-klasse afzuiging geplaatst!',
    successReason:
      'Op de droge, vaste machineplek met M-klasse afzuiging voorkom je blootstelling aan schadelijk houtstof en werk je ergonomisch op werkhoogte.',
  }),
  Object.freeze({
    id: 'randbeveiliging',
    shortLabel: 'Leuning + kantplank',
    targetZoneId: 'zone-trapgat',
    level: 'Niv. 2',
    norm: 'Arbo Valgevaar ≥ 2,5 m',
    hint: 'Beveilig de vloersparing met valgevaar (3,1 m) met een heupleuning, knieregel en kantplank.',
    successTitle: 'Trapgat collectief beveiligd!',
    successReason:
      'Bij valgevaar vanaf 2,5 m (hier 3,1 m) is collectieve randbeveiliging met leuning, tussenregel en kantplank verplicht volgens Arbo en VCA.',
  }),
  Object.freeze({
    id: 'bouwstroom',
    shortLabel: 'Bouwstroomkast + kabelbrug',
    targetZoneId: 'zone-stroom',
    level: 'Niv. 3',
    norm: 'NEN 3140 / Derden',
    hint: 'Plaats de IP44-bouwstroomkast bij het stroompunt naast de bouwkeet en leg kabels in een kabelbrug (afstemming elektricien).',
    successTitle: 'Bouwstroomkast & kabelbrug veilig opgesteld!',
    successReason:
      'In overleg met de elektricien staat de gekeurde stroomkast droog bij het aansluitpunt en beschermt de kabelbrug tegen struikelgevaar en aanrijdschade.',
  }),
  Object.freeze({
    id: 'aanvoerpad',
    shortLabel: 'Vlucht- & aanvoerroute',
    targetZoneId: 'zone-rijpad',
    level: 'Niv. 3',
    norm: 'VCA / Overleg derden',
    hint: 'Markeer de centrale doorgang als vrije aanvoer- en vluchtroute en stem dit af met nevenaannemers.',
    successTitle: 'Vlucht- en aanvoerroute vrij & gemarkeerd!',
    successReason:
      'Een duidelijk gemarkeerde, obstakelvrije doorgang houdt nooduitgangen bereikbaar (VCA) en voorkomt logistieke opstoppingen met derden op de bouwplaats.',
  }),
  Object.freeze({
    id: 'doorwerkzeil',
    shortLabel: 'Doorwerkzeil + bouwlamp',
    targetZoneId: 'zone-buiten-nat',
    level: 'Niv. 2',
    norm: 'Arbo Doorwerken',
    hint: 'Bescherm de open buitenzone tegen regen, wind en slecht zicht met een doorwerkzeil en LED-werkverlichting.',
    successTitle: 'Open gevel afgeschermd voor veilig doorwerken!',
    successReason:
      'Met een gewapend doorwerkzeil en degelijke LED-werkverlichting voorkom je uitglijden, onderkoeling en vochtschade bij de open buitenzone.',
  }),
]);

export const SITE_ZONES = Object.freeze([
  Object.freeze({
    id: 'zone-stroom',
    expectedItemId: 'bouwstroom',
    code: '1 · Stroompunt',
    subtitle: 'Bij bouwkeet / kabels',
    doneSubtitle: 'Stroomkast + kabelbrug ✓',
    x: 40,
    y: 148,
    width: 264,
    height: 156,
  }),
  Object.freeze({
    id: 'zone-trapgat',
    expectedItemId: 'randbeveiliging',
    code: '2 · Open trapgat',
    subtitle: 'Valgevaar 3,1 m!',
    doneSubtitle: 'Leuning + kantplank ✓',
    x: 328,
    y: 148,
    width: 264,
    height: 156,
  }),
  Object.freeze({
    id: 'zone-zaagplek',
    expectedItemId: 'zaagstation',
    code: '3 · Werkvak (droog)',
    subtitle: 'Vaste machineplek',
    doneSubtitle: 'Zaag + M-afzuiging ✓',
    x: 616,
    y: 148,
    width: 264,
    height: 156,
  }),
  Object.freeze({
    id: 'zone-droog-opslag',
    expectedItemId: 'houtopslag',
    code: '4 · Verharde opslag',
    subtitle: 'Droog bij losplek',
    doneSubtitle: 'Hout op balkjes + zeil ✓',
    x: 40,
    y: 332,
    width: 264,
    height: 160,
  }),
  Object.freeze({
    id: 'zone-rijpad',
    expectedItemId: 'aanvoerpad',
    code: '5 · Centrale doorgang',
    subtitle: 'Aanvoer & vluchtweg',
    doneSubtitle: 'Route vrij + gemarkeerd ✓',
    x: 328,
    y: 332,
    width: 264,
    height: 160,
  }),
  Object.freeze({
    id: 'zone-buiten-nat',
    expectedItemId: 'doorwerkzeil',
    code: '6 · Open buitenzone',
    subtitle: 'Nat · regen & wind',
    doneSubtitle: 'Doorwerkzeil + lamp ✓',
    x: 616,
    y: 332,
    width: 264,
    height: 160,
  }),
]);

export const INSPECTION_TOOLS = Object.freeze([
  Object.freeze({
    id: 'cirkelzaag',
    name: 'Handcirkelzaag 1400W',
    shortName: 'Cirkelzaag',
    stickerLabel: 'NEN 3140: 11-2023 (VERLOPEN!)',
    checkLine: 'Beschermkap werkt, maar keuringsdatum is verlopen.',
    normLine: 'NEN 3140 · Jaarlijkse keuring verplicht',
    loupeCallout: '11-2023 VERLOPEN',
    expectedVerdict: 'afkeur',
    norm: 'NEN 3140',
    passTitle: 'Handcirkelzaag terecht afgekeurd!',
    passReason:
      'Elektrisch handgereedschap met een verlopen NEN 3140-keuringssticker (11-2023) mag niet op de bouwplaats worden ingezet. Label "Buiten gebruik" en bied aan voor herkeuring.',
    failTitle: 'Onveilig: NEN 3140-keuring is verlopen!',
    failReason:
      'De keuringssticker van de handcirkelzaag staat op 11-2023 en is dus verlopen. Volgens Arbo en NEN 3140 mag ongekeurd elektrisch gereedschap nooit gebruikt worden.',
  }),
  Object.freeze({
    id: 'kabelhaspel',
    name: 'Bouw-kabelhaspel 25 m (IP44)',
    shortName: 'Kabelhaspel',
    stickerLabel: 'NEN 3140: 09-2026 (geldig)',
    checkLine: 'Buitenmantel ingescheurd, koperaders zichtbaar!',
    normLine: 'NEN 3140 / VCA · Visuele inspectie vóór gebruik',
    loupeCallout: 'MANTEL SCHADE!',
    expectedVerdict: 'afkeur',
    norm: 'NEN 3140 / VCA',
    passTitle: 'Beschadigde kabelhaspel direct buiten gebruik!',
    passReason:
      'Ondanks een geldige sticker keur je bij visuele inspectie een ingescheurde buitenmantel met zichtbare aders direct af om elektrocutie en kortsluiting op de bouwplaats te voorkomen.',
    failTitle: 'Elektrocutiegevaar: beschadigde kabelmantel!',
    failReason:
      'Een geldige NEN 3140-sticker is geen vrijbrief bij schade. Door de ingescheurde buitenmantel liggen geleiders bloot — direct afkeuren en uit het stopcontact halen.',
  }),
  Object.freeze({
    id: 'zaagtafel',
    name: 'Bouwzaagtafel 230V',
    shortName: 'Bouwzaagtafel',
    stickerLabel: 'NEN 3140: 10-2026 (geldig)',
    checkLine: 'Spouwmes achter het zaagblad ontbreekt volledig!',
    normLine: 'Arbo Machines · Spouwmes & beschermkap verplicht',
    loupeCallout: 'GEEN SPOUWMES!',
    expectedVerdict: 'afkeur',
    norm: 'Arbo / Machineveiligheid',
    passTitle: 'Bouwzaagtafel zonder spouwmes terecht afgekeurd!',
    passReason:
      'Zonder spouwmes kan het hout na de zaagsnede dichtklemmen tegen de achterzijde van het blad en met levensgevaarlijke terugslag worden weggeslingerd. Eerst spouwmes monteren.',
    failTitle: 'Terugslaggevaar: spouwmes ontbreekt!',
    failReason:
      'Zagen op een bouwzaagtafel zonder spouwmes is streng verboden volgens Arbo. Het spouwmes voorkomt klemmen van de zaagsnede en ernstige terugslag van het werkstuk.',
  }),
  Object.freeze({
    id: 'accuboormachine',
    name: '18V Accuboormachine',
    shortName: 'Accuboor 18V',
    stickerLabel: 'NEN 3140: 11-2026 (geldig)',
    checkLine: 'Behuizing, snelspanboorkop en accu 100% intact.',
    normLine: 'NEN 3140 / Arbo · Goedgekeurd & vrijgegeven',
    loupeCallout: '11-2026 · OK ✓',
    expectedVerdict: 'goedgekeurd',
    norm: 'NEN 3140',
    passTitle: '18V Accuboormachine goedgekeurd voor inzet!',
    passReason:
      'De keuringssticker is actueel (11-2026), de behuizing en snelspanboorkop zijn onbeschadigd en de accu vergrendelt veilig. Dit gereedschap is volledig inzetbaar.',
    failTitle: 'Onnodige afkeur: dit gereedschap is in orde!',
    failReason:
      'Controleer de loep nogmaals: de 18V accuboormachine heeft een geldige NEN 3140-sticker (11-2026) en geen enkel defect aan behuizing, boorkop of accu. Keur deze goed.',
  }),
]);

const ITEM_MAP = new Map(SITE_ITEMS.map((item) => [item.id, item]));
const ZONE_MAP = new Map(SITE_ZONES.map((zone) => [zone.id, zone]));
const TOOL_MAP = new Map(INSPECTION_TOOLS.map((tool) => [tool.id, tool]));

function buildWrongPlacementReason(itemId, zoneId) {
  if (zoneId === 'zone-rijpad' && itemId !== 'aanvoerpad') {
    return {
      norm: 'VCA / Vluchtroutes',
      title: 'Vlucht- en aanvoerroute geblokkeerd!',
      reason:
        'De centrale doorgang moet volgens VCA en afspraken met derden altijd volledig vrij blijven als vluchtweg en aanvoerroute. Plaats hier nooit opslag of machines.',
    };
  }
  if (zoneId === 'zone-trapgat' && itemId !== 'randbeveiliging') {
    return {
      norm: 'Arbo Valgevaar ≥ 2,5 m',
      title: 'Open trapgat eerst met randbeveiliging afzetten!',
      reason:
        'Bij het open trapgat (valdiepte 3,1 m) hoort collectieve randbeveiliging met leuning en kantplank. Andere bouwplaats-elementen heffen het valgevaar niet op.',
    };
  }
  if (zoneId === 'zone-buiten-nat' && itemId === 'houtopslag') {
    return {
      norm: 'Logistiek / Materiaalkwaliteit',
      title: 'Houtpakket niet in de natte buitenzone!',
      reason:
        'In de open, natte buitenzone zuigt vurenhout vocht op, waardoor het kromtrekt en schimmelt. Sla hout droog op onderlegbalkjes op de verharde opslagzone bij de losplek.',
    };
  }
  if (zoneId === 'zone-buiten-nat' && (itemId === 'zaagstation' || itemId === 'bouwstroom')) {
    return {
      norm: 'NEN 3140 / Arbo Elektra',
      title: 'Geen elektrische opstelling in de regen!',
      reason:
        'Regenwater en plassen in de open buitenzone geven direct elektrocutie- en kortsluitgevaar voor 230V-machines en stroomkasten. Kies een droge, aangewezen zone.',
    };
  }
  if (itemId === 'randbeveiliging' && zoneId !== 'zone-trapgat') {
    return {
      norm: 'Arbo Valgevaar ≥ 2,5 m',
      title: 'Randbeveiliging hoort rond het open trapgat!',
      reason:
        'Deze zone heeft geen vloersparing met valgevaar. Plaats de leuning en kantplank direct rond zone 2 (Open trapgat, 3,1 m diep) zodat niemand naar beneden kan vallen.',
    };
  }
  if (itemId === 'bouwstroom' && zoneId !== 'zone-stroom') {
    return {
      norm: 'NEN 3140 / Overleg elektricien',
      title: 'Bouwstroomkast bij het vaste stroompunt plaatsen!',
      reason:
        'Plaats de bouwstroomkast met kabelbrug in overleg met de elektricien bij zone 1 (naast de bouwkeet) zodat kabels kort blijven en niet los over looproutes slingeren.',
    };
  }
  if (itemId === 'zaagstation' && zoneId !== 'zone-zaagplek') {
    return {
      norm: 'Arbo Stofklasse M / Ergonomie',
      title: 'Zaagstation hoort op het droge werkvak!',
      reason:
        'Een afkortzaag met M-klasse afzuiging vereist een vlakke, droge en vaste machineplek met voldoende doorvoerlengte (zone 3), vrij van looppaden en vocht.',
    };
  }
  if (itemId === 'doorwerkzeil' && zoneId !== 'zone-buiten-nat') {
    return {
      norm: 'Arbo Doorwerken',
      title: 'Doorwerkzeil hoort bij de open buitenzone!',
      reason:
        'Het doorwerkzeil en de bouwlamp zijn bedoeld om de open, natte gevelzone (zone 6) wind- en waterdicht en goed verlicht te maken zodat veilig kan worden doorgewerkt.',
    };
  }
  if (itemId === 'aanvoerpad' && zoneId !== 'zone-rijpad') {
    return {
      norm: 'VCA / Logistiek',
      title: 'Markeer de centrale doorgang als vluchtroute!',
      reason:
        'De aanvoer- en vluchtroute loopt via de centrale doorgang (zone 5) tussen bouwpoort en werkvloer. Markeer die doorgang en stem met derden af dat deze vrij blijft.',
    };
  }
  return {
    norm: 'Arbo / VCA Werkplekinrichting',
    title: 'Onjuiste zone voor dit werkplek-element!',
    reason:
      'Kijk goed naar de functie van elke bouwplaatszone: houd stroom droog bij de keet, beveilig het trapgat, zaag op het droge werkvak, sla hout droog op en houd de doorgang vrij.',
  };
}

export function validateSitePlacement(itemId, zoneId) {
  const item = ITEM_MAP.get(itemId);
  const zone = ZONE_MAP.get(zoneId);
  if (!item || !zone) {
    return {
      valid: false,
      itemId: String(itemId ?? ''),
      zoneId: String(zoneId ?? ''),
      norm: 'Arbo / VCA',
      title: 'Onbekende selectie',
      reason:
        'Selecteer eerst een geldig bouwplaats-element en klik daarna op een van de zes aangegeven bouwplaatszones op de plattegrond.',
    };
  }
  if (zone.expectedItemId === item.id) {
    return {
      valid: true,
      itemId: item.id,
      zoneId: zone.id,
      norm: item.norm,
      title: item.successTitle,
      reason: item.successReason,
    };
  }
  const wrong = buildWrongPlacementReason(item.id, zone.id);
  return {
    valid: false,
    itemId: item.id,
    zoneId: zone.id,
    norm: wrong.norm,
    title: wrong.title,
    reason: wrong.reason,
  };
}

export function evaluateToolInspection(toolId, verdict) {
  const tool = TOOL_MAP.get(toolId);
  const normalized = String(verdict ?? '').trim().toLowerCase();
  const isKnownVerdict = normalized === 'goedgekeurd' || normalized === 'afkeur';
  if (!tool || !isKnownVerdict) {
    return {
      valid: false,
      toolId: String(toolId ?? ''),
      verdict: normalized,
      expectedVerdict: tool ? tool.expectedVerdict : '',
      norm: 'NEN 3140',
      title: 'Ongeldige keuringsinvoer',
      reason:
        'Kies een gereedschap op de keuringstafel en beoordeel het als "Goedgekeurd" of "Afkeur" op basis van de NEN 3140-sticker en visuele inspectie.',
    };
  }
  const valid = normalized === tool.expectedVerdict;
  return {
    valid,
    toolId: tool.id,
    verdict: normalized,
    expectedVerdict: tool.expectedVerdict,
    norm: tool.norm,
    title: valid ? tool.passTitle : tool.failTitle,
    reason: valid ? tool.passReason : tool.failReason,
  };
}

export function getPhaseFromState(placedIds, inspectedIds) {
  const placedCount = placedIds instanceof Set ? placedIds.size : Array.isArray(placedIds) ? placedIds.length : 0;
  const inspectedCount =
    inspectedIds instanceof Map
      ? inspectedIds.size
      : inspectedIds instanceof Set
        ? inspectedIds.size
        : Array.isArray(inspectedIds)
          ? inspectedIds.length
          : 0;
  const allPlaced = placedCount >= SITE_ITEMS.length;
  const allInspected = inspectedCount >= INSPECTION_TOOLS.length;
  return {
    phase: allPlaced ? 2 : 1,
    placedCount,
    totalItems: SITE_ITEMS.length,
    inspectedCount,
    totalTools: INSPECTION_TOOLS.length,
    allPlaced,
    allInspected,
  };
}

function renderZoneArtwork(zoneId, placed, isHazard) {
  const hazardIcon = isHazard
    ? `<g class="w1-hazard-flash">` +
      `<polygon points="132,58 152,92 112,92" fill="#ED1A3B" stroke="#FFFFFF" stroke-width="2"/>` +
      `<line x1="132" y1="69" x2="132" y2="80" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>` +
      `<circle cx="132" cy="86" r="2.2" fill="#FFFFFF"/>` +
      `</g>`
    : '';

  if (zoneId === 'zone-stroom') {
    if (!placed) {
      return (
        `<rect x="66" y="48" width="132" height="68" rx="6" fill="#E2E8F0" stroke="#64748B" stroke-width="1.4" stroke-dasharray="5 4"/>` +
        `<rect x="86" y="58" width="44" height="46" rx="4" fill="#CBD5E1" stroke="#475569" stroke-width="1.2"/>` +
        `<path d="M111 66 L101 82 H109 L105 97 L119 78 H110 Z" fill="#D97706" stroke="#78350F" stroke-width="1"/>` +
        `<path d="M138 92 Q158 72 184 94" fill="none" stroke="#475569" stroke-width="2.5" stroke-dasharray="4 3"/>` +
        `<circle cx="184" cy="94" r="4" fill="#475569"/>` +
        hazardIcon
      );
    }
    return (
      `<rect x="44" y="96" width="176" height="16" rx="4" fill="#1B1918" stroke="#FACC15" stroke-width="1.5"/>` +
      `<rect x="60" y="98" width="18" height="12" fill="#FACC15"/>` +
      `<rect x="96" y="98" width="18" height="12" fill="#FACC15"/>` +
      `<rect x="132" y="98" width="18" height="12" fill="#FACC15"/>` +
      `<rect x="168" y="98" width="18" height="12" fill="#FACC15"/>` +
      `<line x1="100" y1="42" x2="100" y2="104" stroke="#334155" stroke-width="4" stroke-linecap="round"/>` +
      `<line x1="164" y1="42" x2="164" y2="104" stroke="#334155" stroke-width="4" stroke-linecap="round"/>` +
      `<rect x="94" y="42" width="76" height="54" rx="5" fill="#FACC15" stroke="#854D0E" stroke-width="1.8" filter="url(#wp-shadow-sm)"/>` +
      `<rect x="102" y="50" width="24" height="18" rx="3" fill="#1B1918"/>` +
      `<rect x="106" y="54" width="7" height="10" rx="1" fill="#ED1A3B"/>` +
      `<rect x="115" y="54" width="7" height="10" rx="1" fill="#16A34A"/>` +
      `<circle cx="144" cy="59" r="7" fill="#DC2626" stroke="#7F1D1D" stroke-width="1.3"/>` +
      `<circle cx="158" cy="77" r="6" fill="#2563EB" stroke="#1E3A8A" stroke-width="1.3"/>` +
      `<circle cx="138" cy="77" r="6" fill="#2563EB" stroke="#1E3A8A" stroke-width="1.3"/>` +
      `<rect x="103" y="74" width="22" height="14" rx="2" fill="#16A34A" stroke="#14532D" stroke-width="1"/>` +
      `<path d="M108 81 L112 85 L120 77" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M144 96 C144 106 196 104 218 104" fill="none" stroke="#1B1918" stroke-width="3.5" stroke-linecap="round"/>`
    );
  }

  if (zoneId === 'zone-trapgat') {
    if (!placed) {
      return (
        `<rect x="44" y="42" width="176" height="76" rx="5" fill="url(#wp-hatch-hazard)" stroke="#DC2626" stroke-width="2"/>` +
        `<rect x="56" y="50" width="152" height="60" rx="3" fill="#0F172A" stroke="#334155" stroke-width="1.5"/>` +
        `<polygon points="62,56 140,56 118,104 62,104" fill="#1E293B"/>` +
        `<line x1="68" y1="66" x2="132" y2="66" stroke="#475569" stroke-width="2"/>` +
        `<line x1="68" y1="77" x2="126" y2="77" stroke="#475569" stroke-width="2"/>` +
        `<line x1="68" y1="88" x2="120" y2="88" stroke="#475569" stroke-width="2"/>` +
        `<line x1="68" y1="99" x2="114" y2="99" stroke="#475569" stroke-width="2"/>` +
        `<path d="M168 62 V96" stroke="#ED1A3B" stroke-width="2.5" marker-end="url(#wp-arrow-red-end)"/>` +
        hazardIcon
      );
    }
    return (
      `<rect x="52" y="52" width="160" height="62" rx="3" fill="#1E293B" stroke="#475569" stroke-width="1.4"/>` +
      `<line x1="64" y1="68" x2="136" y2="68" stroke="#334155" stroke-width="2"/>` +
      `<line x1="64" y1="82" x2="128" y2="82" stroke="#334155" stroke-width="2"/>` +
      `<line x1="64" y1="96" x2="120" y2="96" stroke="#334155" stroke-width="2"/>` +
      `<rect x="44" y="96" width="176" height="16" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.5"/>` +
      `<rect x="42" y="44" width="8" height="72" rx="2" fill="url(#wp-grad-steel)" stroke="#475569" stroke-width="1.2"/>` +
      `<rect x="128" y="44" width="8" height="72" rx="2" fill="url(#wp-grad-steel)" stroke="#475569" stroke-width="1.2"/>` +
      `<rect x="214" y="44" width="8" height="72" rx="2" fill="url(#wp-grad-steel)" stroke="#475569" stroke-width="1.2"/>` +
      `<rect x="44" y="48" width="176" height="9" rx="3" fill="#ED1A3B" stroke="#9F1239" stroke-width="1.2"/>` +
      `<rect x="44" y="72" width="176" height="8" rx="3" fill="#FACC15" stroke="#A16207" stroke-width="1.2"/>` +
      `<circle cx="46" cy="52" r="2.2" fill="#FFFFFF"/>` +
      `<circle cx="132" cy="52" r="2.2" fill="#FFFFFF"/>` +
      `<circle cx="218" cy="52" r="2.2" fill="#FFFFFF"/>`
    );
  }

  if (zoneId === 'zone-zaagplek') {
    if (!placed) {
      return (
        `<rect x="48" y="46" width="168" height="68" rx="6" fill="#F1F5F9" stroke="#64748B" stroke-width="1.5" stroke-dasharray="6 4"/>` +
        `<line x1="68" y1="80" x2="196" y2="80" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 3"/>` +
        `<circle cx="132" cy="80" r="18" fill="none" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 3"/>` +
        `<circle cx="132" cy="80" r="4" fill="#94A3B8"/>` +
        hazardIcon
      );
    }
    return (
      `<line x1="62" y1="86" x2="54" y2="114" stroke="#334155" stroke-width="3.5" stroke-linecap="round"/>` +
      `<line x1="146" y1="86" x2="154" y2="114" stroke="#334155" stroke-width="3.5" stroke-linecap="round"/>` +
      `<rect x="42" y="78" width="124" height="12" rx="3" fill="url(#wp-grad-steel)" stroke="#475569" stroke-width="1.3"/>` +
      `<rect x="36" y="70" width="136" height="9" rx="1.5" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.2"/>` +
      `<path d="M88 70 A18 18 0 0 1 124 70 Z" fill="#ED1A3B" stroke="#9F1239" stroke-width="1.4"/>` +
      `<circle cx="106" cy="70" r="10" fill="url(#wp-grad-steel)" stroke="#334155" stroke-width="1.2"/>` +
      `<path d="M98 52 L118 44 L126 52 L114 60 Z" fill="#1B1918" stroke="#3F3B38" stroke-width="1.2"/>` +
      `<path d="M124 58 C148 44 166 56 178 72" fill="none" stroke="#334155" stroke-width="5.5" stroke-linecap="round"/>` +
      `<path d="M124 58 C148 44 166 56 178 72" fill="none" stroke="#64748B" stroke-width="2" stroke-dasharray="3 4"/>` +
      `<rect x="174" y="64" width="46" height="44" rx="6" fill="#2563EB" stroke="#1E3A8A" stroke-width="1.5" filter="url(#wp-shadow-sm)"/>` +
      `<rect x="178" y="68" width="38" height="12" rx="3" fill="#1B1918"/>` +
      `<rect x="184" y="86" width="26" height="14" rx="3" fill="#FACC15" stroke="#854D0E" stroke-width="1"/>` +
      `<circle cx="182" cy="111" r="4.5" fill="#1B1918"/>` +
      `<circle cx="212" cy="111" r="4.5" fill="#1B1918"/>`
    );
  }

  if (zoneId === 'zone-droog-opslag') {
    if (!placed) {
      return (
        `<rect x="44" y="48" width="176" height="70" rx="6" fill="#F8FAFC" stroke="#64748B" stroke-width="1.4" stroke-dasharray="6 4"/>` +
        `<rect x="64" y="102" width="18" height="8" rx="1" fill="#CBD5E1"/>` +
        `<rect x="123" y="102" width="18" height="8" rx="1" fill="#CBD5E1"/>` +
        `<rect x="182" y="102" width="18" height="8" rx="1" fill="#CBD5E1"/>` +
        `<line x1="62" y1="68" x2="202" y2="68" stroke="#CBD5E1" stroke-width="2" stroke-dasharray="6 5"/>` +
        `<line x1="62" y1="84" x2="202" y2="84" stroke="#CBD5E1" stroke-width="2" stroke-dasharray="6 5"/>` +
        hazardIcon
      );
    }
    return (
      `<rect x="62" y="103" width="18" height="12" rx="2" fill="#78350F" stroke="#451A03" stroke-width="1.2"/>` +
      `<rect x="123" y="103" width="18" height="12" rx="2" fill="#78350F" stroke="#451A03" stroke-width="1.2"/>` +
      `<rect x="184" y="103" width="18" height="12" rx="2" fill="#78350F" stroke="#451A03" stroke-width="1.2"/>` +
      `<rect x="46" y="87" width="172" height="16" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.2"/>` +
      `<rect x="46" y="71" width="172" height="16" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.2"/>` +
      `<rect x="46" y="55" width="172" height="16" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.2"/>` +
      `<line x1="88" y1="55" x2="88" y2="103" stroke="#92400E" stroke-width="1"/>` +
      `<line x1="132" y1="55" x2="132" y2="103" stroke="#92400E" stroke-width="1"/>` +
      `<line x1="176" y1="55" x2="176" y2="103" stroke="#92400E" stroke-width="1"/>` +
      `<path d="M40 56 L54 44 H210 L224 56 L220 76 H44 Z" fill="#2563EB" opacity="0.88" stroke="#1E3A8A" stroke-width="1.6"/>` +
      `<line x1="54" y1="44" x2="210" y2="44" stroke="#93C5FD" stroke-width="2"/>` +
      `<line x1="48" y1="76" x2="44" y2="112" stroke="#1E3A8A" stroke-width="1.6" stroke-dasharray="3 2"/>` +
      `<line x1="216" y1="76" x2="220" y2="112" stroke="#1E3A8A" stroke-width="1.6" stroke-dasharray="3 2"/>`
    );
  }

  if (zoneId === 'zone-rijpad') {
    if (!placed) {
      return (
        `<rect x="46" y="48" width="172" height="70" rx="6" fill="#F1F5F9" stroke="#64748B" stroke-width="1.4" stroke-dasharray="6 4"/>` +
        `<line x1="66" y1="83" x2="198" y2="83" stroke="#94A3B8" stroke-width="2.5" stroke-dasharray="8 6"/>` +
        `<polygon points="196,76 210,83 196,90" fill="#94A3B8"/>` +
        `<polygon points="68,76 54,83 68,90" fill="#94A3B8"/>` +
        hazardIcon
      );
    }
    return (
      `<rect x="44" y="48" width="176" height="70" rx="7" fill="#DCFCE7" stroke="#15803D" stroke-width="2.2"/>` +
      `<line x1="56" y1="62" x2="208" y2="62" stroke="#16A34A" stroke-width="2" stroke-dasharray="8 5"/>` +
      `<line x1="56" y1="104" x2="208" y2="104" stroke="#16A34A" stroke-width="2" stroke-dasharray="8 5"/>` +
      `<path d="M76 83 H118 M108 74 L120 83 L108 92" fill="none" stroke="#15803D" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M144 83 H186 M176 74 L188 83 L176 92" fill="none" stroke="#15803D" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<rect x="48" y="42" width="10" height="20" rx="3" fill="#ED1A3B" stroke="#FFFFFF" stroke-width="1.2"/>` +
      `<rect x="48" y="49" width="10" height="5" fill="#FFFFFF"/>` +
      `<rect x="206" y="42" width="10" height="20" rx="3" fill="#ED1A3B" stroke="#FFFFFF" stroke-width="1.2"/>` +
      `<rect x="206" y="49" width="10" height="5" fill="#FFFFFF"/>` +
      `<rect x="48" y="102" width="10" height="20" rx="3" fill="#ED1A3B" stroke="#FFFFFF" stroke-width="1.2"/>` +
      `<rect x="48" y="109" width="10" height="5" fill="#FFFFFF"/>` +
      `<rect x="206" y="102" width="10" height="20" rx="3" fill="#ED1A3B" stroke="#FFFFFF" stroke-width="1.2"/>` +
      `<rect x="206" y="109" width="10" height="5" fill="#FFFFFF"/>`
    );
  }

  // zone-buiten-nat
  if (!placed) {
    return (
      `<ellipse cx="94" cy="98" rx="36" ry="12" fill="#93C5FD" opacity="0.52"/>` +
      `<ellipse cx="176" cy="102" rx="30" ry="10" fill="#60A5FA" opacity="0.45"/>` +
      `<line x1="72" y1="46" x2="60" y2="74" stroke="#2563EB" stroke-width="2" stroke-linecap="round"/>` +
      `<line x1="106" y1="46" x2="94" y2="74" stroke="#2563EB" stroke-width="2" stroke-linecap="round"/>` +
      `<line x1="142" y1="46" x2="130" y2="74" stroke="#2563EB" stroke-width="2" stroke-linecap="round"/>` +
      `<line x1="178" y1="46" x2="166" y2="74" stroke="#2563EB" stroke-width="2" stroke-linecap="round"/>` +
      `<line x1="208" y1="46" x2="196" y2="74" stroke="#2563EB" stroke-width="2" stroke-linecap="round"/>` +
      hazardIcon
    );
  }
  return (
    `<rect x="46" y="44" width="136" height="72" rx="4" fill="#FFFFFF" opacity="0.72" stroke="#1E40AF" stroke-width="1.8"/>` +
    `<line x1="46" y1="62" x2="182" y2="62" stroke="#93C5FD" stroke-width="1"/>` +
    `<line x1="46" y1="80" x2="182" y2="80" stroke="#93C5FD" stroke-width="1"/>` +
    `<line x1="46" y1="98" x2="182" y2="98" stroke="#93C5FD" stroke-width="1"/>` +
    `<line x1="80" y1="44" x2="80" y2="116" stroke="#93C5FD" stroke-width="1"/>` +
    `<line x1="114" y1="44" x2="114" y2="116" stroke="#93C5FD" stroke-width="1"/>` +
    `<line x1="148" y1="44" x2="148" y2="116" stroke="#93C5FD" stroke-width="1"/>` +
    `<rect x="42" y="42" width="6" height="76" rx="2" fill="url(#wp-grad-steel-dark)"/>` +
    `<rect x="180" y="42" width="6" height="76" rx="2" fill="url(#wp-grad-steel-dark)"/>` +
    `<line x1="206" y1="74" x2="194" y2="116" stroke="#1B1918" stroke-width="3" stroke-linecap="round"/>` +
    `<line x1="206" y1="74" x2="218" y2="116" stroke="#1B1918" stroke-width="3" stroke-linecap="round"/>` +
    `<line x1="206" y1="66" x2="206" y2="114" stroke="#1B1918" stroke-width="2.5"/>` +
    `<rect x="192" y="50" width="28" height="20" rx="4" fill="#FACC15" stroke="#1B1918" stroke-width="1.6"/>` +
    `<polygon points="192,52 150,42 150,78 192,68" fill="#FEF08A" opacity="0.42"/>`
  );
}

function renderPhase1Svg(state, svgDefs) {
  const placedCount = state.placedItems.size;
  const zonesMarkup = SITE_ZONES.map((zone) => {
    const isPlaced = state.placedItems.has(zone.expectedItemId);
    const isSelected = state.selectedZoneId === zone.id;
    const isHazard = state.hazardZoneId === zone.id;
    const bgFill =
      zone.id === 'zone-buiten-nat' && !isPlaced
        ? 'url(#wp-grad-concrete-wet)'
        : isPlaced
          ? '#F0FDF4'
          : isHazard
            ? '#FEF2F2'
            : '#FFFFFF';
    const borderStroke = isHazard
      ? '#ED1A3B'
      : isPlaced
        ? '#16A34A'
        : isSelected
          ? '#ED1A3B'
          : '#94A3B8';
    const headerTone = isPlaced ? 'ok' : isSelected ? 'red' : 'dark';
    const footerText = isHazard ? '! Onveilig — zie norm' : isPlaced ? zone.doneSubtitle : zone.subtitle;
    const footerTone = isHazard ? 'danger' : isPlaced ? 'ok' : zone.id === 'zone-trapgat' ? 'danger' : 'light';
    const headerY = zone.y + 20;
    const footerY = zone.y + zone.height - 18;
    const cx = zone.x + zone.width / 2;

    const innerContent =
      `<rect x="${zone.x}" y="${zone.y}" width="${zone.width}" height="${zone.height}" rx="10" fill="${bgFill}" stroke="${borderStroke}" stroke-width="${isSelected || isHazard ? 2.6 : 1.6}" filter="url(#wp-shadow-sm)"/>` +
      `<g transform="translate(${zone.x}, ${zone.y})">${renderZoneArtwork(zone.id, isPlaced, isHazard)}</g>` +
      renderPillLabel({
        x: cx,
        y: headerY,
        text: zone.code,
        tone: headerTone,
        fontSize: 11.5,
        maxWidth: 224,
      }) +
      renderPillLabel({
        x: cx,
        y: footerY,
        text: footerText,
        tone: footerTone,
        fontSize: 10.5,
        maxWidth: 234,
      });

    return renderHitTarget({
      id: `w1-hs-${zone.id}`,
      x: zone.x,
      y: zone.y,
      width: zone.width,
      height: zone.height,
      label: isPlaced
        ? `${zone.code}: ${zone.doneSubtitle}`
        : `${zone.code} (${zone.subtitle}) — plaats geselecteerd bouwplaats-element`,
      active: isSelected || (Boolean(state.selectedItemId) && !isPlaced),
      done: isPlaced,
      disabled: isPlaced,
      minHit: 80,
      content: innerContent,
      dataAttrs: { 'w1-zone': zone.id },
    });
  }).join('');

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 540" data-testid="game-svg" role="img" aria-label="Isometrische bouwplaats-inrichter voor B1-K1-W1">` +
    `${svgDefs}` +
    `<style>` +
    `.w1-hazard-flash{animation:w1-blink .55s ease-in-out 3}@keyframes w1-blink{0%,100%{opacity:1}50%{opacity:.35}}` +
    `@media (prefers-reduced-motion:reduce){.w1-hazard-flash{animation:none}}` +
    `</style>` +
    // Layer 0: Sky & Horizon
    `<rect x="0" y="0" width="920" height="134" fill="url(#wp-grad-sky)"/>` +
    // Distant tower crane silhouette
    `<g stroke="#94A3B8" stroke-width="1.6" fill="none" opacity="0.72">` +
    `<line x1="652" y1="126" x2="652" y2="54"/>` +
    `<line x1="664" y1="126" x2="664" y2="54"/>` +
    `<path d="M652 118 L664 106 L652 94 L664 82 L652 70 L664 58"/>` +
    `<line x1="600" y1="58" x2="826" y2="58" stroke-width="2.2"/>` +
    `<line x1="658" y1="48" x2="826" y2="58"/>` +
    `<line x1="658" y1="48" x2="600" y2="58"/>` +
    `<rect x="598" y="58" width="16" height="8" fill="#94A3B8"/>` +
    `<line x1="776" y1="58" x2="776" y2="86"/>` +
    `</g>` +
    // Bouwkeet
    `<rect x="46" y="64" width="184" height="68" rx="4" fill="#334155" stroke="#1B1918" stroke-width="1.6" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="44" y="62" width="188" height="12" rx="2" fill="#1B1918"/>` +
    `<rect x="46" y="72" width="184" height="4" fill="#ED1A3B"/>` +
    `<rect x="60" y="88" width="38" height="24" rx="2" fill="#DBEAFE" stroke="#1E293B" stroke-width="1.4"/>` +
    `<line x1="79" y1="88" x2="79" y2="112" stroke="#1E293B" stroke-width="1"/>` +
    `<rect x="110" y="88" width="38" height="24" rx="2" fill="#DBEAFE" stroke="#1E293B" stroke-width="1.4"/>` +
    `<line x1="129" y1="88" x2="129" y2="112" stroke="#1E293B" stroke-width="1"/>` +
    `<rect x="172" y="86" width="34" height="46" rx="2" fill="#64748B" stroke="#1B1918" stroke-width="1.4"/>` +
    `<circle cx="198" cy="109" r="2.2" fill="#FACC15"/>` +
    `<rect x="166" y="128" width="46" height="6" rx="1" fill="#94A3B8"/>` +
    `<text x="138" y="81" text-anchor="middle" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="9.5" font-weight="800" letter-spacing="0.06em">BOUWKEET · WESTPOORT</text>` +
    // Miniature workbench preview next to bouwkeet
    `<rect x="240" y="98" width="50" height="8" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.2"/>` +
    `<line x1="246" y1="106" x2="246" y2="132" stroke="#78350F" stroke-width="3"/>` +
    `<line x1="284" y1="106" x2="284" y2="132" stroke="#78350F" stroke-width="3"/>` +
    `<rect x="252" y="91" width="16" height="7" rx="1.5" fill="#ED1A3B"/>` +
    // Perimeter bouwhek
    `<g stroke="#64748B" stroke-width="1.4" fill="none">` +
    `<rect x="304" y="88" width="584" height="40" rx="2" fill="#F8FAFC" fill-opacity="0.35"/>` +
    `<line x1="304" y1="102" x2="888" y2="102" stroke-width="0.9"/>` +
    `<line x1="304" y1="116" x2="888" y2="116" stroke-width="0.9"/>` +
    `<line x1="376" y1="88" x2="376" y2="128"/>` +
    `<line x1="448" y1="88" x2="448" y2="128"/>` +
    `<line x1="520" y1="88" x2="520" y2="128"/>` +
    `<line x1="592" y1="88" x2="592" y2="128"/>` +
    `<line x1="664" y1="88" x2="664" y2="128"/>` +
    `<line x1="736" y1="88" x2="736" y2="128"/>` +
    `<line x1="808" y1="88" x2="808" y2="128"/>` +
    `</g>` +
    `<polygon points="340,88 352,88 346,98" fill="#ED1A3B"/>` +
    `<polygon points="412,88 424,88 418,98" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="0.8"/>` +
    `<polygon points="484,88 496,88 490,98" fill="#ED1A3B"/>` +
    `<polygon points="556,88 568,88 562,98" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="0.8"/>` +
    `<polygon points="628,88 640,88 634,98" fill="#ED1A3B"/>` +
    `<polygon points="700,88 712,88 706,98" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="0.8"/>` +
    `<polygon points="772,88 784,88 778,98" fill="#ED1A3B"/>` +
    `<polygon points="844,88 856,88 850,98" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="0.8"/>` +
    // Layer 1: Concrete slab base
    `<rect x="0" y="134" width="920" height="406" fill="#E2E8F0"/>` +
    `<rect x="24" y="134" width="872" height="374" rx="10" fill="url(#wp-hatch-concrete)" stroke="#475569" stroke-width="1.6"/>` +
    `<rect x="24" y="134" width="872" height="374" rx="10" fill="#FFFFFF" opacity="0.58"/>` +
    `<line x1="316" y1="142" x2="316" y2="500" stroke="#CBD5E1" stroke-width="1.4" stroke-dasharray="6 4"/>` +
    `<line x1="604" y1="142" x2="604" y2="500" stroke="#CBD5E1" stroke-width="1.4" stroke-dasharray="6 4"/>` +
    `<line x1="34" y1="318" x2="886" y2="318" stroke="#CBD5E1" stroke-width="1.4" stroke-dasharray="6 4"/>` +
    `<rect x="24" y="502" width="872" height="14" rx="4" fill="#64748B"/>` +
    // Top HUD pills
    renderPillLabel({
      x: 24,
      y: 28,
      text: 'Fase 1 · Bouwplaats-Inrichter',
      tone: 'dark',
      anchor: 'start',
      fontSize: 12,
      maxWidth: 290,
    }) +
    renderPillLabel({
      x: 896,
      y: 28,
      text: `Geplaatst: ${placedCount} / ${SITE_ITEMS.length} · Daarna NEN 3140`,
      tone: placedCount === SITE_ITEMS.length ? 'ok' : 'red',
      anchor: 'end',
      fontSize: 11.5,
      maxWidth: 280,
    }) +
    // Layer 2: 6 interactive zones
    zonesMarkup +
    `</svg>`
  );
}

function renderLoupeDetail(toolId) {
  if (toolId === 'cirkelzaag') {
    return (
      `<rect x="86" y="96" width="136" height="92" rx="10" fill="#334155"/>` +
      `<rect x="98" y="106" width="112" height="72" rx="8" fill="#1E293B" stroke="#64748B" stroke-width="1.5"/>` +
      `<circle cx="154" cy="142" r="32" fill="#FEE2E2" stroke="#DC2626" stroke-width="3.5"/>` +
      `<circle cx="154" cy="142" r="24" fill="none" stroke="#DC2626" stroke-width="1.4" stroke-dasharray="3 2"/>` +
      `<path d="M138 128 L170 156 M170 128 L138 156" stroke="#DC2626" stroke-width="3.5" stroke-linecap="round"/>`
    );
  }
  if (toolId === 'kabelhaspel') {
    return (
      `<rect x="82" y="96" width="144" height="92" fill="#F1F5F9"/>` +
      `<path d="M84 146 H134" stroke="#1B1918" stroke-width="18" stroke-linecap="round"/>` +
      `<path d="M174 146 H224" stroke="#1B1918" stroke-width="18" stroke-linecap="round"/>` +
      `<path d="M128 139 Q154 128 180 139" fill="none" stroke="#2563EB" stroke-width="4.5"/>` +
      `<path d="M128 148 Q154 156 180 148" fill="none" stroke="#92400E" stroke-width="4.5"/>` +
      `<path d="M132 154 Q154 166 176 154" fill="none" stroke="#D97706" stroke-width="3" stroke-dasharray="4 3"/>` +
      `<polygon points="154,104 144,126 154,126 148,142 166,120 156,120" fill="#FACC15" stroke="#DC2626" stroke-width="1.4"/>`
    );
  }
  if (toolId === 'zaagtafel') {
    return (
      `<rect x="82" y="156" width="144" height="28" fill="url(#wp-grad-steel)" stroke="#475569" stroke-width="1.5"/>` +
      `<circle cx="136" cy="156" r="36" fill="url(#wp-grad-steel)" stroke="#334155" stroke-width="2"/>` +
      `<circle cx="136" cy="156" r="9" fill="#475569"/>` +
      `<path d="M178 156 Q188 122 174 106 L186 106 Q200 124 190 156 Z" fill="#FEE2E2" stroke="#DC2626" stroke-width="2.4" stroke-dasharray="4 3"/>` +
      `<path d="M168 122 L198 138" stroke="#DC2626" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="M198 122 L168 138" stroke="#DC2626" stroke-width="2.6" stroke-linecap="round"/>`
    );
  }
  // accuboormachine
  return (
    `<rect x="86" y="96" width="136" height="92" rx="10" fill="#1E293B"/>` +
    `<circle cx="154" cy="142" r="32" fill="#DCFCE7" stroke="#16A34A" stroke-width="3.5"/>` +
    `<path d="M138 143 L149 154 L172 130" fill="none" stroke="#15803D" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`
  );
}

function renderWorkbenchToolArtwork(toolId) {
  if (toolId === 'cirkelzaag') {
    return (
      `<rect x="34" y="114" width="132" height="10" rx="2" fill="url(#wp-grad-steel)" stroke="#475569" stroke-width="1.4"/>` +
      `<circle cx="100" cy="108" r="30" fill="url(#wp-grad-steel)" stroke="#334155" stroke-width="1.6"/>` +
      `<path d="M68 106 A32 32 0 0 1 132 106 Z" fill="#1E293B" stroke="#0F172A" stroke-width="1.5"/>` +
      `<rect x="94" y="64" width="52" height="26" rx="6" fill="#ED1A3B" stroke="#9F1239" stroke-width="1.5"/>` +
      `<path d="M52 84 C52 66 78 60 94 70 L90 82 C78 76 66 80 64 90 Z" fill="#1B1918"/>` +
      `<circle cx="126" cy="77" r="7" fill="#FEE2E2" stroke="#DC2626" stroke-width="2"/>`
    );
  }
  if (toolId === 'kabelhaspel') {
    return (
      `<path d="M62 124 L76 102 H124 L138 124" fill="none" stroke="#1B1918" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="100" cy="88" r="32" fill="#ED1A3B" stroke="#9F1239" stroke-width="1.8"/>` +
      `<circle cx="100" cy="88" r="21" fill="#1B1918" stroke="#FACC15" stroke-width="1.8"/>` +
      `<circle cx="92" cy="82" r="4.5" fill="#2563EB"/>` +
      `<circle cx="108" cy="82" r="4.5" fill="#2563EB"/>` +
      `<circle cx="92" cy="96" r="4.5" fill="#2563EB"/>` +
      `<circle cx="108" cy="96" r="4.5" fill="#2563EB"/>` +
      `<path d="M126 106 C144 106 146 122 168 118" fill="none" stroke="#1B1918" stroke-width="5" stroke-linecap="round"/>` +
      `<circle cx="152" cy="116" r="7" fill="#FEF3C7" stroke="#DC2626" stroke-width="2"/>`
    );
  }
  if (toolId === 'zaagtafel') {
    return (
      `<line x1="56" y1="98" x2="48" y2="128" stroke="#334155" stroke-width="4" stroke-linecap="round"/>` +
      `<line x1="144" y1="98" x2="152" y2="128" stroke="#334155" stroke-width="4" stroke-linecap="round"/>` +
      `<rect x="40" y="88" width="120" height="14" rx="2" fill="url(#wp-grad-steel)" stroke="#475569" stroke-width="1.5"/>` +
      `<rect x="66" y="102" width="68" height="18" rx="3" fill="#2563EB" stroke="#1E3A8A" stroke-width="1.4"/>` +
      `<path d="M84 88 A18 18 0 0 1 118 88 Z" fill="url(#wp-grad-steel-dark)" stroke="#1B1918" stroke-width="1.5"/>` +
      `<path d="M122 88 Q128 66 120 56" fill="none" stroke="#DC2626" stroke-width="2.6" stroke-dasharray="4 3"/>` +
      `<rect x="44" y="80" width="24" height="8" rx="1.5" fill="#ED1A3B"/>`
    );
  }
  // accuboormachine
  return (
    `<rect x="56" y="64" width="66" height="24" rx="6" fill="#0F766E" stroke="#115E59" stroke-width="1.6"/>` +
    `<rect x="122" y="69" width="22" height="14" rx="2" fill="#1B1918"/>` +
    `<polygon points="144,73 162,76 144,79" fill="url(#wp-grad-steel)"/>` +
    `<path d="M78 88 L88 118 H104 L96 88 Z" fill="#1B1918"/>` +
    `<rect x="76" y="116" width="40" height="14" rx="3" fill="#ED1A3B" stroke="#9F1239" stroke-width="1.4"/>` +
    `<circle cx="76" cy="76" r="7" fill="#DCFCE7" stroke="#16A34A" stroke-width="2"/>`
  );
}

function renderPhase2Svg(state, svgDefs) {
  const activeTool = TOOL_MAP.get(state.activeToolId) || INSPECTION_TOOLS[0];
  const inspectedCount = state.inspectedTools.size;
  const activeVerdict = state.inspectedTools.get(activeTool.id);
  const loupeStroke = state.loupeAlert
    ? '#ED1A3B'
    : activeVerdict
      ? '#16A34A'
      : activeTool.expectedVerdict === 'afkeur'
        ? '#D97706'
        : '#16A34A';

  const cardPositions = [30, 248, 466, 684];
  const toolCards = INSPECTION_TOOLS.map((tool, index) => {
    const x = cardPositions[index];
    const y = 292;
    const w = 200;
    const h = 196;
    const cx = x + w / 2;
    const isSelected = tool.id === activeTool.id;
    const verdict = state.inspectedTools.get(tool.id);
    const draft = state.draftVerdicts ? state.draftVerdicts.get(tool.id) : '';
    const isDone = Boolean(verdict);
    const pillText = isDone
      ? verdict === 'goedgekeurd'
        ? 'GOEDGEKEURD ✓'
        : 'AFGEKEURD · UIT ✓'
      : draft === 'goedgekeurd'
        ? 'Gekozen: Goedgekeurd'
        : draft === 'afkeur'
          ? 'Gekozen: Afkeur'
          : isSelected
            ? 'Onder de loep'
            : 'Klik voor 3× loep';
    const pillTone = isDone
      ? verdict === 'goedgekeurd'
        ? 'ok'
        : 'warn'
      : draft === 'goedgekeurd'
        ? 'info'
        : draft === 'afkeur'
          ? 'warn'
          : isSelected
            ? 'red'
            : 'light';

    const content =
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${isDone ? '#F0FDF4' : '#FFFFFF'}" stroke="${isSelected ? '#ED1A3B' : isDone ? '#16A34A' : '#CBD2DC'}" stroke-width="${isSelected ? 2.6 : 1.6}" filter="url(#wp-shadow-sm)"/>` +
      `<text x="${cx}" y="${y + 22}" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">${escapeSvgText(tool.shortName)}</text>` +
      `<g transform="translate(${x}, ${y})">${renderWorkbenchToolArtwork(tool.id)}</g>` +
      renderPillLabel({
        x: cx,
        y: y + h - 20,
        text: pillText,
        tone: pillTone,
        fontSize: 10.5,
        maxWidth: 182,
      });

    return renderHitTarget({
      id: `w1-hs-tool-${tool.id}`,
      x,
      y,
      width: w,
      height: h,
      label: isDone
        ? `${tool.name} gekeurd (${pillText})`
        : `${tool.name} bekijken onder de NEN 3140-inspectieloep`,
      active: isSelected && !isDone,
      done: isDone,
      disabled: isDone,
      minHit: 80,
      content,
      dataAttrs: { 'w1-tool': tool.id },
    });
  }).join('');

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 540" data-testid="game-svg" role="img" aria-label="NEN 3140 keuringstafel met inspectieloep voor B1-K1-W1">` +
    `${svgDefs}` +
    `<defs>` +
    `<clipPath id="w1-loupe-clip"><circle cx="154" cy="158" r="70"/></clipPath>` +
    `</defs>` +
    `<style>` +
    `.w1-loupe-alert{animation:w1-pulse-ring .5s ease-in-out 3}@keyframes w1-pulse-ring{0%,100%{stroke-width:6}50%{stroke-width:10}}` +
    `@media (prefers-reduced-motion:reduce){.w1-loupe-alert{animation:none}}` +
    `</style>` +
    // Backdrop wall & pegboard
    `<rect x="0" y="0" width="920" height="278" fill="url(#wp-grid-blueprint)"/>` +
    `<rect x="24" y="54" width="872" height="214" rx="12" fill="#FFFFFF" opacity="0.65" stroke="#CBD5E1" stroke-width="1.2"/>` +
    // Wooden workbench top
    `<rect x="0" y="278" width="920" height="262" fill="#E2E8F0"/>` +
    `<rect x="24" y="278" width="872" height="232" rx="10" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.8" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="24" y="502" width="872" height="16" rx="4" fill="#B37E3C" stroke="#78350F" stroke-width="1.2"/>` +
    // Top HUD pills
    renderPillLabel({
      x: 24,
      y: 28,
      text: 'Fase 2 · NEN 3140 Keuringstafel',
      tone: 'dark',
      anchor: 'start',
      fontSize: 12,
      maxWidth: 300,
    }) +
    renderPillLabel({
      x: 896,
      y: 28,
      text: `Gekeurd: ${inspectedCount} / ${INSPECTION_TOOLS.length} gereedschappen`,
      tone: inspectedCount === INSPECTION_TOOLS.length ? 'ok' : 'red',
      anchor: 'end',
      fontSize: 11.5,
      maxWidth: 280,
    }) +
    // Magnifying Loupe
    `<line x1="204" y1="208" x2="252" y2="252" stroke="#1B1918" stroke-width="16" stroke-linecap="round"/>` +
    `<line x1="204" y1="208" x2="252" y2="252" stroke="#ED1A3B" stroke-width="6" stroke-linecap="round"/>` +
    `<circle cx="154" cy="158" r="78" fill="#1B1918" filter="url(#wp-shadow-md)"/>` +
    `<circle cx="154" cy="158" r="72" fill="#FFFFFF" stroke="${loupeStroke}" stroke-width="6" class="${state.loupeAlert ? 'w1-loupe-alert' : ''}"/>` +
    `<g clip-path="url(#w1-loupe-clip)">${renderLoupeDetail(activeTool.id)}</g>` +
    `<text x="154" y="198" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">${escapeSvgText(activeTool.loupeCallout)}</text>` +
    renderPillLabel({
      x: 154,
      y: 254,
      text: `3× Loep · ${activeTool.shortName}`,
      tone: 'dark',
      fontSize: 10.5,
      maxWidth: 210,
    }) +
    // Dossier blueprint card
    `<rect x="292" y="66" width="592" height="186" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.5" filter="url(#wp-shadow-sm)"/>` +
    `<path d="M292 78 Q292 66 304 66 H872 Q884 66 884 78 V100 H292 Z" fill="#1B1918"/>` +
    `<text x="310" y="87" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">${escapeSvgText(`Inspectierapport: ${activeTool.name}`)}</text>` +
    `<text x="310" y="124" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="700">${escapeSvgText(activeTool.stickerLabel)}</text>` +
    `<text x="310" y="156" fill="#334155" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="600">${escapeSvgText(`Controle: ${activeTool.checkLine}`)}</text>` +
    `<text x="310" y="188" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="600">${escapeSvgText(activeTool.normLine)}</text>` +
    renderPillLabel({
      x: 588,
      y: 226,
      text: activeVerdict
        ? `Beoordeeld: ${activeVerdict === 'goedgekeurd' ? 'Goedgekeurd ✓' : 'Afgekeurd · Buiten gebruik ✓'}`
        : 'Kies onder de tekening: Goedgekeurd of Afkeur',
      tone: activeVerdict ? 'ok' : 'info',
      fontSize: 11,
      maxWidth: 530,
    }) +
    // 4 Workbench tool cards
    toolCards +
    // Subtle bench dimension
    renderDimensionLine({
      x1: 30,
      y1: 526,
      x2: 884,
      y2: 526,
      label: 'NEN 3140 Keuringstafel · 4 gereedschappen',
      tone: 'dark',
      maxWidth: 320,
    }) +
    `</svg>`
  );
}

export function createGame(engine) {
  let stageEl = null;
  let controlsEl = null;
  let hazardTimer = null;

  const state = {
    phase: 1,
    placedItems: new Set(),
    selectedItemId: null,
    selectedZoneId: null,
    hazardZoneId: null,
    activeToolId: INSPECTION_TOOLS[0].id,
    inspectedTools: new Map(),
    draftVerdicts: new Map(),
    loupeAlert: false,
  };

  function clearHazardTimer() {
    if (hazardTimer !== null) {
      clearTimeout(hazardTimer);
      hazardTimer = null;
    }
  }

  function renderStage() {
    if (!stageEl) return;
    stageEl.innerHTML =
      state.phase === 1
        ? renderPhase1Svg(state, engine.svgDefs)
        : renderPhase2Svg(state, engine.svgDefs);
  }

  function renderControls() {
    if (!controlsEl) return;
    if (state.phase === 1) {
      const buttons = SITE_ITEMS.map((item) => {
        const done = state.placedItems.has(item.id);
        const selected = !done && state.selectedItemId === item.id;
        return (
          `<button type="button" class="wp-tool-btn${selected ? ' is-selected' : ''}${done ? ' is-done' : ''}" ` +
          `data-w1-action="select-item" data-item-id="${escapeSvgText(item.id)}" ` +
          `aria-pressed="${selected ? 'true' : 'false'}" ` +
          `${done ? 'disabled aria-disabled="true" style="cursor:default"' : ''}>` +
          `<span>${escapeSvgText(done ? `✓ ${item.shortLabel}` : item.shortLabel)}</span>` +
          `</button>`
        );
      }).join('');

      const helperMsg = state.selectedZoneId
        ? `Zone gekozen (${ZONE_MAP.get(state.selectedZoneId)?.code ?? ''}) — kies nu het bijbehorende bouwplaats-element:`
        : state.selectedItemId
          ? `Geselecteerd: ${ITEM_MAP.get(state.selectedItemId)?.shortLabel ?? ''} — klik nu op de juiste zone in de bouwplaats:`
          : 'Stap 1: Kies een bouwplaats-element hieronder (of klik eerst op een zone op de bouwplaats):';

      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;min-width:0;">` +
        `<div style="font-size:0.88rem;font-weight:700;color:var(--wp-ink);">${escapeSvgText(helperMsg)}</div>` +
        `<div class="wp-tool-grid">${buttons}</div>` +
        `</div>`;
      return;
    }

    const allDone = engine.isCompleted();
    const selectRows = INSPECTION_TOOLS.map((tool) => {
      const curVal = state.inspectedTools.get(tool.id) || state.draftVerdicts.get(tool.id) || '';
      return (
        `<div style="display:flex;flex-direction:column;gap:4px;min-width:0;padding:8px 10px;background:var(--wp-surface);border:1px solid var(--wp-border);border-radius:10px;">` +
        `<label for="wp-w1-sel-${escapeSvgText(tool.id)}" class="wp-label" style="margin:0;font-size:0.82rem;">${escapeSvgText(tool.name)}</label>` +
        `<select id="wp-w1-sel-${escapeSvgText(tool.id)}" name="verdict-${escapeSvgText(tool.id)}" class="wp-input" ` +
        `data-w1-tool-select="${escapeSvgText(tool.id)}" ${allDone ? 'disabled aria-disabled="true"' : ''} ` +
        `style="min-height:44px;padding:8px 10px;font-size:0.9rem;">` +
        `<option value=""${curVal === '' ? ' selected' : ''}>— Kies oordeel —</option>` +
        `<option value="afkeur"${curVal === 'afkeur' ? ' selected' : ''}>Afkeur / Buiten gebruik</option>` +
        `<option value="goedgekeurd"${curVal === 'goedgekeurd' ? ' selected' : ''}>Goedgekeurd (inzetbaar)</option>` +
        `</select>` +
        `</div>`
      );
    }).join('');

    controlsEl.innerHTML =
      `<div style="display:flex;flex-direction:column;gap:10px;min-width:0;">` +
      `<div style="font-size:0.88rem;font-weight:700;color:var(--wp-ink);">Klik op een gereedschap op de werkbank voor de 3× loep en vul voor alle 4 het NEN 3140-oordeel in:</div>` +
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;min-width:0;">${selectRows}</div>` +
      `<button type="button" class="wp-btn wp-btn-primary" data-w1-action="submit-inspection" ${allDone ? 'disabled aria-disabled="true"' : ''}>` +
      `NEN 3140-keuring bevestigen</button>` +
      `</div>`;
  }

  function renderAll() {
    renderStage();
    renderControls();
  }

  function attemptPlacement(itemId, zoneId, initiatedBy) {
    if (engine.isCompleted() || state.phase !== 1) return;
    const zone = ZONE_MAP.get(zoneId);
    if (!zone || state.placedItems.has(zone.expectedItemId) || state.placedItems.has(itemId)) {
      return;
    }

    clearHazardTimer();
    const res = validateSitePlacement(itemId, zoneId);
    if (res.valid) {
      state.placedItems.add(itemId);
      state.selectedItemId = null;
      state.selectedZoneId = null;
      state.hazardZoneId = null;

      if (itemId === 'houtopslag' || itemId === 'randbeveiliging' || itemId === 'doorwerkzeil') {
        engine.audio.playWood();
      } else {
        engine.audio.playStep();
      }

      if (state.placedItems.size === SITE_ITEMS.length) {
        state.phase = 2;
        state.activeToolId = INSPECTION_TOOLS[0].id;
        engine.setSubStatus('Fase 2: NEN 3140 Keuring (0/4)');
      } else {
        engine.setSubStatus(`Fase 1: Bouwplaats (${state.placedItems.size}/${SITE_ITEMS.length})`);
      }

      engine.completeStep(itemId, res.title, res.reason, res.norm);
      renderAll();
      return;
    }

    state.hazardZoneId = zoneId;
    if (initiatedBy === 'item') {
      state.selectedItemId = itemId;
      state.selectedZoneId = null;
    } else {
      state.selectedZoneId = zoneId;
      state.selectedItemId = null;
    }
    engine.recordMistake(res.title, res.reason, res.norm);
    renderAll();

    hazardTimer = setTimeout(() => {
      hazardTimer = null;
      if (state.hazardZoneId === zoneId) {
        state.hazardZoneId = null;
        renderStage();
      }
    }, 2600);
  }

  function handleSelectItem(itemId) {
    if (engine.isCompleted() || state.phase !== 1 || state.placedItems.has(itemId)) return;
    if (state.selectedZoneId) {
      attemptPlacement(itemId, state.selectedZoneId, 'zone');
      return;
    }
    state.selectedItemId = itemId;
    state.hazardZoneId = null;
    clearHazardTimer();
    const item = ITEM_MAP.get(itemId);
    engine.audio.playStep();
    if (item) {
      engine.setInfo(`Geselecteerd: ${item.shortLabel}`, item.hint, item.norm);
    }
    renderAll();
  }

  function handleSelectZone(zoneId) {
    if (engine.isCompleted() || state.phase !== 1) return;
    const zone = ZONE_MAP.get(zoneId);
    if (!zone || state.placedItems.has(zone.expectedItemId)) return;

    if (state.selectedItemId) {
      attemptPlacement(state.selectedItemId, zoneId, 'item');
      return;
    }
    state.selectedZoneId = zoneId;
    state.hazardZoneId = null;
    clearHazardTimer();
    engine.audio.playStep();
    engine.setInfo(
      `Zone geselecteerd: ${zone.code}`,
      'Kies nu in de knoppenbalk onder de tekening welk bouwplaats-element op deze zone hoort.',
      'B1-K1-W1 · Werkplekinrichting',
    );
    renderAll();
  }

  function handleSelectTool(toolId) {
    if (engine.isCompleted() || state.phase !== 2) return;
    const tool = TOOL_MAP.get(toolId);
    if (!tool) return;
    state.activeToolId = tool.id;
    state.loupeAlert = false;
    engine.audio.playMeasure();
    engine.setInfo(`Loep gericht op: ${tool.name}`, `${tool.stickerLabel} — ${tool.checkLine}`, tool.norm);
    renderStage();
  }

  function handleSubmitInspection() {
    if (engine.isCompleted() || state.phase !== 2) return;
    for (const tool of INSPECTION_TOOLS) {
      const verdict = state.draftVerdicts.get(tool.id) || '';
      const res = evaluateToolInspection(tool.id, verdict);
      if (!res.valid) {
        state.activeToolId = tool.id;
        state.loupeAlert = true;
        engine.recordMistake(res.title, res.reason, res.norm);
        renderStage();
        return;
      }
    }

    state.loupeAlert = false;
    for (const tool of INSPECTION_TOOLS) {
      state.inspectedTools.set(tool.id, state.draftVerdicts.get(tool.id));
    }
    engine.setSubStatus('Fase 2: NEN 3140 Keuring (4/4 ✓)');
    engine.completeStep(
      'keuringstafel',
      'Alle 4 gereedschappen vakkundig gekeurd!',
      'Je hebt verlopen NEN 3140-keuring, mantelbeschadiging en ontbrekend spouwmes direct afgekeurd en alleen de goedgekeurde 18V accuboormachine vrijgegeven.',
      'NEN 3140 / Arbo',
    );
    renderAll();
  }

  function onStageClick(event) {
    if (event.detail >= 2) return;
    const target = event.target && typeof event.target.closest === 'function'
      ? event.target.closest('.wp-hit-target')
      : null;
    if (!target || target.getAttribute('aria-disabled') === 'true') return;
    const zoneId = target.getAttribute('data-w1-zone');
    if (zoneId) {
      handleSelectZone(zoneId);
      return;
    }
    const toolId = target.getAttribute('data-w1-tool');
    if (toolId) {
      handleSelectTool(toolId);
    }
  }

  function onControlsClick(event) {
    if (event.detail >= 2) return;
    const btn = event.target && typeof event.target.closest === 'function'
      ? event.target.closest('button[data-w1-action]')
      : null;
    if (!btn || btn.disabled || btn.getAttribute('aria-disabled') === 'true') return;
    const action = btn.getAttribute('data-w1-action');
    if (action === 'select-item') {
      handleSelectItem(btn.getAttribute('data-item-id'));
    } else if (action === 'submit-inspection') {
      handleSubmitInspection();
    }
  }

  function onControlsChange(event) {
    const target = event.target;
    if (!target || typeof target.getAttribute !== 'function') return;
    const toolId = target.getAttribute('data-w1-tool-select');
    if (!toolId || state.phase !== 2 || engine.isCompleted()) return;
    const val = String(target.value || '');
    if (val) {
      state.draftVerdicts.set(toolId, val);
    } else {
      state.draftVerdicts.delete(toolId);
    }
    state.activeToolId = toolId;
    state.loupeAlert = false;
    const tool = TOOL_MAP.get(toolId);
    engine.audio.playMeasure();
    if (tool) {
      engine.setInfo(`Loep gericht op: ${tool.name}`, `${tool.stickerLabel} — ${tool.checkLine}`, tool.norm);
    }
    engine.setSubStatus(`Fase 2: NEN 3140 Keuring (${state.draftVerdicts.size}/${INSPECTION_TOOLS.length} ingevuld)`);
    renderStage();
  }

  function resetState() {
    clearHazardTimer();
    state.phase = 1;
    state.placedItems.clear();
    state.selectedItemId = null;
    state.selectedZoneId = null;
    state.hazardZoneId = null;
    state.activeToolId = INSPECTION_TOOLS[0].id;
    state.inspectedTools.clear();
    state.draftVerdicts.clear();
    state.loupeAlert = false;
  }

  return {
    mount(nextStageEl, nextControlsEl) {
      stageEl = nextStageEl;
      controlsEl = nextControlsEl;
      resetState();
      if (stageEl && typeof stageEl.addEventListener === 'function') {
        stageEl.addEventListener('click', onStageClick);
      }
      if (controlsEl && typeof controlsEl.addEventListener === 'function') {
        controlsEl.addEventListener('click', onControlsClick);
        controlsEl.addEventListener('change', onControlsChange);
      }
      engine.setSubStatus(`Fase 1: Bouwplaats (0/${SITE_ITEMS.length})`);
      renderAll();
    },
    reset() {
      resetState();
      engine.setSubStatus(`Fase 1: Bouwplaats (0/${SITE_ITEMS.length})`);
      renderAll();
    },
    getState() {
      return {
        phase: state.phase,
        placedItems: [...state.placedItems],
        selectedItemId: state.selectedItemId,
        selectedZoneId: state.selectedZoneId,
        activeToolId: state.activeToolId,
        inspectedTools: Object.fromEntries(state.inspectedTools.entries()),
        draftVerdicts: Object.fromEntries(state.draftVerdicts.entries()),
      };
    },
  };
}
