/**
 * B1-K1-W8: Ruimt werkplek op
 * Circulaire Bouwplaats-Afvalstraat & Gereedschapszorg
 *
 * Pure domain rules exported for unit testing; interactive procedural SVG stage
 * mounted via the shared MBO College Westpoort game shell.
 */

import {
  escapeSvgText,
  renderHitTarget,
  renderPillLabel,
} from '../shared/svg-workshop.js';

export const GAME_ID = 'b1-k1-w8';

export const WASTE_STREAMS = Object.freeze([
  Object.freeze({
    id: 'a_hout',
    label: 'A-hout (schoon onbehandeld)',
    shortLabel: 'A-hout',
    subLabel: 'Schoon',
    fill: '#D97706',
    stroke: '#92400E',
    fg: '#FFFFFF',
  }),
  Object.freeze({
    id: 'b_hout',
    label: 'B-hout (geverfd / plaat)',
    shortLabel: 'B-hout',
    subLabel: 'Geverfd',
    fill: '#78350F',
    stroke: '#451A03',
    fg: '#FFFFFF',
  }),
  Object.freeze({
    id: 'c_hout',
    label: 'C-hout (geïmpregneerd)',
    shortLabel: 'C-hout',
    subLabel: 'Geïmpr.',
    fill: '#166534',
    stroke: '#14532D',
    fg: '#FFFFFF',
    hazardBand: true,
  }),
  Object.freeze({
    id: 'gips',
    label: 'Gips (gipsplaatresten)',
    shortLabel: 'Gips',
    subLabel: 'Plaat',
    fill: '#475569',
    stroke: '#1E293B',
    fg: '#FFFFFF',
  }),
  Object.freeze({
    id: 'metaal',
    label: 'Metaal (oud ijzer / staal)',
    shortLabel: 'Metaal',
    subLabel: 'Schroot',
    fill: '#1D4ED8',
    stroke: '#1E3A8A',
    fg: '#FFFFFF',
  }),
  Object.freeze({
    id: 'folie',
    label: 'Folie (schone krimpfolie)',
    shortLabel: 'Folie',
    subLabel: 'LDPE',
    fill: '#0369A1',
    stroke: '#0C4A6E',
    fg: '#FFFFFF',
  }),
  Object.freeze({
    id: 'kca',
    label: 'KCA (klein chemisch afval)',
    shortLabel: 'KCA',
    subLabel: 'Chemisch',
    fill: '#B91C1C',
    stroke: '#7F1D1D',
    fg: '#FFFFFF',
    hazardBand: true,
  }),
  Object.freeze({
    id: 'hergebruik',
    label: 'Circulair Hergebruik-pallet',
    shortLabel: 'Hergebruik',
    subLabel: 'Pallet',
    fill: '#15803D',
    stroke: '#14532D',
    fg: '#FFFFFF',
  }),
]);

export const WASTE_ITEMS = Object.freeze([
  Object.freeze({
    id: 'schuttingplank_groen',
    name: 'Groen geïmpregneerde schuttingplank',
    correctStream: 'c_hout',
    norm: 'A/B/C-hout · C-hout',
    pos: Object.freeze({ x: 86, y: 248, w: 120, h: 72 }),
    successBody:
      'Correct! Gewolmaniseerd/geïmpregneerd hout bevat verduurzamingsmiddelen en hoort strikt apart in de C-houtcontainer om vervuiling van schoon hout te voorkomen.',
  }),
  Object.freeze({
    id: 'vuren_klosjes',
    name: 'Schone onbehandelde vuren klosjes',
    correctStream: 'a_hout',
    norm: 'A/B/C-hout · A-hout',
    pos: Object.freeze({ x: 244, y: 274, w: 104, h: 68 }),
    successBody:
      'Goed gesorteerd! Ongeschilderd, onbehandeld vurenhout zonder verf of lijm is hoogwaardig A-hout en wordt 100% gerecycled tot spaanplaat of biogrondstof.',
  }),
  Object.freeze({
    id: 'kozijnstijl_geschilderd',
    name: 'Geschilderde oude kozijnstijl',
    correctStream: 'b_hout',
    norm: 'A/B/C-hout · B-hout',
    pos: Object.freeze({ x: 386, y: 230, w: 124, h: 74 }),
    successBody:
      'Netjes! Geschilderd of gelijmd hout valt onder B-hout. Gescheiden inzameling voorkomt dat een schone A-houtvracht op de milieustraat wordt afgekeurd.',
  }),
  Object.freeze({
    id: 'gipsplaatresten',
    name: 'Afgezaagde gipsplaatresten',
    correctStream: 'gips',
    norm: 'VGM / Milieu · Gips',
    pos: Object.freeze({ x: 544, y: 266, w: 112, h: 72 }),
    successBody:
      'Uitstekend! Droge gipsresten gaan apart in de gipscontainer voor circulaire recycling tot nieuwe gipsplaten (en mogen nooit bij hout of puin vanwege zwavelvorming).',
  }),
  Object.freeze({
    id: 'stalen_scharnieren',
    name: 'Oude stalen scharnieren & schroeven',
    correctStream: 'metaal',
    norm: 'Circulair · Metaal',
    pos: Object.freeze({ x: 690, y: 280, w: 102, h: 68 }),
    successBody:
      'Correct! Staal en ijzer leveren schrootwaarde op en zijn eindeloos recyclebaar zonder kwaliteitsverlies in de metaalcontainer.',
  }),
  Object.freeze({
    id: 'krimpfolie',
    name: 'Schone transparante verpakkingsfolie',
    correctStream: 'folie',
    norm: 'VGM / Milieu · LDPE Folie',
    pos: Object.freeze({ x: 162, y: 176, w: 106, h: 68 }),
    successBody:
      'Goed gedaan! Schone LDPE-krimpfolie apart inzamelen voorkomt zwerfafval op de bouwplaats en maakt directe kunststofrecycling mogelijk.',
  }),
  Object.freeze({
    id: 'pur_spuitbus',
    name: 'Lege PUR-schuim spuitbus',
    correctStream: 'kca',
    norm: 'VGM / Milieu · KCA',
    pos: Object.freeze({ x: 316, y: 172, w: 96, h: 72 }),
    successBody:
      'Veilig gehandeld! PUR-spuitbussen bevatten isocyanaten en drijfgas onder druk en horen altijd in de afsluitbare KCA-box (Klein Chemisch Afval).',
  }),
  Object.freeze({
    id: 'multiplexplaat_heel',
    name: 'Hele onbeschadigde multiplexplaat (18 mm)',
    correctStream: 'hergebruik',
    norm: 'Circulair Hergebruik',
    pos: Object.freeze({ x: 472, y: 174, w: 122, h: 74 }),
    successBody:
      'Top circulair vakmanschap! Een hele, droge multiplexplaat is geen afval maar waardevol bouwmateriaal voor direct hergebruik op de hergebruik-pallet.',
  }),
  Object.freeze({
    id: 'kitkoker',
    name: 'Halfvolle kitkoker (chemische resten)',
    correctStream: 'kca',
    norm: 'VGM / Milieu · KCA',
    pos: Object.freeze({ x: 642, y: 176, w: 96, h: 70 }),
    successBody:
      'Correct! Aangebroken kitkokers met chemische kitresten horen in de KCA-box en mogen nooit bij bouw- en sloopafval of folie terechtkomen.',
  }),
  Object.freeze({
    id: 'vuren_daklatten_bundel',
    name: 'Onbeschadigde bundel vuren daklatten',
    correctStream: 'hergebruik',
    norm: 'Circulair Hergebruik',
    pos: Object.freeze({ x: 758, y: 204, w: 112, h: 74 }),
    successBody:
      'Uitstekend! Onbeschadigde vuren daklatten leg je direct op de circulaire hergebruik-pallet zodat ze op de volgende klus opnieuw worden verwerkt.',
  }),
]);

export const MAINTENANCE_TASKS = Object.freeze([
  Object.freeze({
    id: 'maint_stofzuiger',
    title: 'Stofafzuiging werkbank',
    shortTitle: 'Werkbank stofvrij',
    norm: 'Arbo Stofklasse M',
    options: Object.freeze([
      Object.freeze({
        id: 'maint-bezem-droog',
        label: 'Droge bezem gebruiken om zaag- en kwartsstof weg te vegen',
        valid: false,
        title: 'Gezondheidsrisico: droog vegen met bezem verboden',
        feedback:
          'Droog vegen met een bezem wervelt schadelijk fijn hout- en kwartsstof op (kankerverwekkend). Gebruik op de bouw altijd een bouwstofzuiger met stofklasse M!',
      }),
      Object.freeze({
        id: 'maint-stofzuiger-m',
        label: 'Bouwstofzuiger (stofklasse M) gebruiken',
        valid: true,
        title: 'Werkbank stofvrij met stofklasse M-zuiger',
        feedback:
          'Uitstekend! Met een bouwstofzuiger in stofklasse M vang je fijn hout- en kwartsstof veilig af volgens de Arbo-richtlijn zonder stofwolken in te ademen.',
      }),
    ]),
  }),
  Object.freeze({
    id: 'maint_decoupeerzaag',
    title: 'Kabelbreuk decoupeerzaag',
    shortTitle: 'Defect gereedschap',
    norm: 'NEN 3140',
    options: Object.freeze([
      Object.freeze({
        id: 'maint-negeren-tape',
        label: 'Kabelbreuk negeren of afplakken met isolatietape',
        valid: false,
        title: 'Elektrocutiegevaar: beschadigd snoer mag niet in gebruik',
        feedback:
          'Een beschadigd snoer negeren of provisorisch aftapen is een zware NEN 3140-overtreding (kortsluiting en elektrocutiegevaar). Stel de machine direct buiten gebruik!',
      }),
      Object.freeze({
        id: 'maint-label-defect',
        label: 'Rood defect-label bevestigen & buiten gebruik stellen',
        valid: true,
        title: 'Decoupeerzaag gelabeld en uit roulatie (NEN 3140)',
        feedback:
          'Professioneel! Door direct een rood defect-label aan de stekker te hangen en de decoupeerzaag apart te melden, voorkom je dat een collega onder stroom komt te staan.',
      }),
    ]),
  }),
  Object.freeze({
    id: 'maint_transportgereed',
    title: 'Herbruikbare platen stapelen',
    shortTitle: 'Transportgereed',
    norm: 'Circulair / Logistiek',
    options: Object.freeze([
      Object.freeze({
        id: 'maint-los-vloer',
        label: 'Platen los op vochtige vloer laten liggen zonder spanband',
        valid: false,
        title: 'Schade & valgevaar: los op natte vloer',
        feedback:
          'Multiplex en vuren latten trekken krom door optrekkend vocht op een kale vloer en kunnen verschuiven tijdens transport. Stapel altijd opgelat, afgedekt en gezekerd.',
      }),
      Object.freeze({
        id: 'maint-opgelat-spanband',
        label: 'Opgelat op balkjes, afdekzeil & spanband aanbrengen',
        valid: true,
        title: 'Herbruikbaar materiaal droog & transportgereed',
        feedback:
          'Netjes afgewerkt! Opgelat op balkjes, beschermd tegen regen met een afdekzeil en gezekerd met een spanband blijft het circulaire materiaal 100% inzetbaar.',
      }),
    ]),
  }),
  Object.freeze({
    id: 'maint_accu_gereedschap',
    title: 'Gereedschap & accu’s verzorgen',
    shortTitle: 'Accu & kist zorg',
    norm: 'Dagelijks onderhoud',
    options: Object.freeze([
      Object.freeze({
        id: 'maint-onverzorgd',
        label: 'Stoffig gereedschap met lege accu los op werkbank laten',
        valid: false,
        title: 'Onverzorgde werkplek: slijtage en diefstalrisico',
        feedback:
          'Stof in ventilatiesleuven verkort de levensduur van machines, lege accu’s vertragen de volgende werkdag en los gereedschap verhoogt het diefstal- en struikelrisico.',
      }),
      Object.freeze({
        id: 'maint-accu-laden',
        label: 'Reinigen, inspecteren, accu laden & kist afsluiten',
        valid: true,
        title: 'Gereedschap gereinigd, opgeladen & veilig opgeborgen',
        feedback:
          'Vakwerk! Alle machines zijn schoongeblazen/geveegd, geïnspecteerd, accu’s staan veilig op de lader en de gereedschapskist is netjes afgesloten voor morgen.',
      }),
    ]),
  }),
]);

export const STEPS = Object.freeze([
  ...WASTE_ITEMS.map((item) =>
    Object.freeze({
      id: `sort_${item.id}`,
      label: `Sorteer: ${item.name}`,
      level: 'Niv. 2 & 3',
      norm: item.norm,
    })
  ),
  ...MAINTENANCE_TASKS.map((task) =>
    Object.freeze({
      id: task.id,
      label: `Onderhoud: ${task.title}`,
      level: 'Niv. 2 & 3',
      norm: task.norm,
    })
  ),
]);

/* ==========================================================================
 * Pure Domain Validation Functions (Zero DOM dependency)
 * ========================================================================== */

export function classifyWasteItem(itemId, chosenStreamId) {
  const item = WASTE_ITEMS.find((entry) => entry.id === itemId) || null;
  const stream = WASTE_STREAMS.find((s) => s.id === chosenStreamId) || null;
  if (!item || !stream) {
    return {
      valid: false,
      itemId,
      chosenStreamId,
      expectedStreamId: item ? item.correctStream : null,
      penaltyEur: 0,
      isCircularReuse: false,
      title: 'Onbekend item of afvalstroom',
      feedback: 'Selecteer een geldig materiaal op de bouwplaats en kies één van de 8 afval- of hergebruikstromen.',
      norm: 'VGM / Milieu',
    };
  }

  const expectedStream = WASTE_STREAMS.find((s) => s.id === item.correctStream);
  if (chosenStreamId === item.correctStream) {
    return {
      valid: true,
      itemId: item.id,
      chosenStreamId,
      expectedStreamId: item.correctStream,
      penaltyEur: 0,
      isCircularReuse: chosenStreamId === 'hergebruik',
      title: `Correct gesorteerd in ${expectedStream.shortLabel}`,
      feedback: item.successBody,
      norm: item.norm,
    };
  }

  let penaltyEur = 120;
  let feedback = '';

  if (item.correctStream === 'c_hout' && (chosenStreamId === 'a_hout' || chosenStreamId === 'b_hout')) {
    penaltyEur = 450;
    feedback = `Vervuilingsboete €${penaltyEur}! Groen geïmpregneerd C-hout bevat schadelijke verduurzamingsmiddelen. Één plank in ${stream.shortLabel} keurt de hele container af als chemisch/C-hout.`;
  } else if (item.correctStream === 'kca') {
    penaltyEur = 350;
    feedback = `Gevaarlijk & €${penaltyEur} boete! "${item.name}" is Klein Chemisch Afval (KCA) met schadelijke stoffen/druk. Nooit bij ${stream.shortLabel} gooien, maar apart in de KCA-box!`;
  } else if (item.correctStream === 'gips') {
    penaltyEur = 220;
    feedback = `Afkeurkosten €${penaltyEur}! Gipsplaatresten horen apart in de gipscontainer. Gips in ${stream.shortLabel} vervuilt de recyclingstroom en kan schadelijk zwavelgas vormen.`;
  } else if (item.correctStream === 'hergebruik') {
    penaltyEur = 150;
    feedback = `Zonde van €${penaltyEur} materiaalwaarde! "${item.name}" is volledig heel en droog — gooi circulair herbruikbaar materiaal niet weg bij ${stream.shortLabel}, maar leg het op de Hergebruik-pallet.`;
  } else if (item.correctStream === 'b_hout' && chosenStreamId === 'a_hout') {
    penaltyEur = 180;
    feedback = `Afkeurkosten €${penaltyEur}! Geschilderd hout met verf- of lijmresten is B-hout en vervuilt een schone A-houtcontainer voor spaanplaatrecycling.`;
  } else {
    feedback = `Verkeerde afvalstroom (€${penaltyEur} sorteertoeslag): "${item.name}" hoort niet in ${stream.shortLabel}, maar in ${expectedStream.label} volgens de VGM/milieuregels.`;
  }

  return {
    valid: false,
    itemId: item.id,
    chosenStreamId,
    expectedStreamId: item.correctStream,
    penaltyEur,
    isCircularReuse: false,
    title: `Verkeerde container: ${stream.shortLabel} (+€${penaltyEur})`,
    feedback,
    norm: item.norm,
  };
}

export function getSortingProgress(sortedIds) {
  const validIdSet = new Set(WASTE_ITEMS.map((item) => item.id));
  const cleaned = new Set();
  if (sortedIds && typeof sortedIds[Symbol.iterator] === 'function') {
    for (const id of sortedIds) {
      if (validIdSet.has(id)) cleaned.add(id);
    }
  }

  const remainingIds = WASTE_ITEMS.filter((item) => !cleaned.has(item.id)).map((item) => item.id);
  const circularSavedCount = WASTE_ITEMS.filter(
    (item) => item.correctStream === 'hergebruik' && cleaned.has(item.id)
  ).length;

  return {
    done: cleaned.size,
    total: WASTE_ITEMS.length,
    remainingIds,
    nextItemId: remainingIds.length > 0 ? remainingIds[0] : null,
    phaseComplete: cleaned.size === WASTE_ITEMS.length,
    circularSavedCount,
  };
}

export function evaluateMaintenanceAction(taskId, optionId) {
  const task = MAINTENANCE_TASKS.find((t) => t.id === taskId) || null;
  if (!task) {
    return {
      valid: false,
      taskId,
      optionId,
      title: 'Onbekende onderhoudstaak',
      feedback: 'Kies één van de 4 dagelijkse onderhouds- en opleveringstaken op de opgeruimde werkbank.',
      norm: 'Dagelijks onderhoud',
    };
  }
  const opt = task.options.find((o) => o.id === optionId) || null;
  if (!opt) {
    return {
      valid: false,
      taskId,
      optionId,
      title: 'Onbekende actie',
      feedback: 'Selecteer een geldige handelswijze voor deze werkbanktaak.',
      norm: task.norm,
    };
  }
  return {
    valid: Boolean(opt.valid),
    taskId: task.id,
    optionId: opt.id,
    title: opt.title,
    feedback: opt.feedback,
    norm: task.norm,
  };
}

/* ==========================================================================
 * Helpers & Procedural SVG Renderers
 * ========================================================================== */

function getCurrentPhase(engine) {
  const sortDone = WASTE_ITEMS.every((item) => engine.isStepDone(`sort_${item.id}`));
  return sortDone ? 2 : 1;
}

function getNextUnsolvedMaintId(engine) {
  for (const task of MAINTENANCE_TASKS) {
    if (!engine.isStepDone(task.id)) return task.id;
  }
  return MAINTENANCE_TASKS[0].id;
}

function renderLocalDefs() {
  return (
    `<defs id="wp-w8-defs">` +
    `<linearGradient id="wp-w8-sunset" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#FDE68A"/>` +
    `<stop offset="52%" stop-color="#FDBA74"/>` +
    `<stop offset="100%" stop-color="#FED7AA"/>` +
    `</linearGradient>` +
    `<radialGradient id="wp-w8-sun" cx="80%" cy="22%" r="36%">` +
    `<stop offset="0%" stop-color="#FEF9C3" stop-opacity="0.95"/>` +
    `<stop offset="100%" stop-color="#FDE68A" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<linearGradient id="wp-w8-floor" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#E7E5E4"/>` +
    `<stop offset="100%" stop-color="#CBD5E1"/>` +
    `</linearGradient>` +
    `<linearGradient id="wp-w8-clean-sky" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#DBEAFE"/>` +
    `<stop offset="100%" stop-color="#F8FAFC"/>` +
    `</linearGradient>` +
    `<style>` +
    `.w8-glow { animation: w8Glow 1.5s ease-in-out infinite; }` +
    `@keyframes w8Glow { 0%,100% { stroke-opacity: 0.45; } 50% { stroke-opacity: 1; } }` +
    `@media (prefers-reduced-motion: reduce) { .w8-glow { animation: none !important; } }` +
    `</style>` +
    `</defs>`
  );
}

/** Distinct procedural illustration for each of the 10 construction site items. */
function renderSiteItemArtwork(item) {
  const { x, y } = item.pos;
  switch (item.id) {
    case 'schuttingplank_groen':
      return (
        `<rect x="${x + 6}" y="${y + 18}" width="108" height="26" rx="3" fill="#4D7C0F" stroke="#14532D" stroke-width="1.6"/>` +
        `<rect x="${x + 12}" y="${y + 24}" width="96" height="4" fill="#84CC16" opacity="0.5"/>` +
        `<rect x="${x + 12}" y="${y + 34}" width="96" height="3" fill="#365314" opacity="0.6"/>` +
        `<circle cx="${x + 30}" cy="${y + 31}" r="3.5" fill="#14532D"/>`
      );
    case 'vuren_klosjes':
      return (
        `<rect x="${x + 12}" y="${y + 26}" width="42" height="22" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.4"/>` +
        `<rect x="${x + 48}" y="${y + 18}" width="40" height="22" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.4"/>` +
        `<rect x="${x + 28}" y="${y + 38}" width="44" height="18" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.4"/>`
      );
    case 'kozijnstijl_geschilderd':
      return (
        `<rect x="${x + 8}" y="${y + 18}" width="108" height="28" rx="3" fill="#F8FAFC" stroke="#475569" stroke-width="1.6"/>` +
        `<path d="M${x + 10} ${y + 24} H${x + 114} V${y + 36} H${x + 10} Z" fill="#CBD5E1"/>` +
        `<path d="M${x + 32} ${y + 18} L${x + 56} ${y + 26} L${x + 48} ${y + 46} L${x + 24} ${y + 46} Z" fill="#92400E" opacity="0.65"/>`
      );
    case 'gipsplaatresten':
      return (
        `<polygon points="${x + 12},${y + 46} ${x + 52},${y + 14} ${x + 100},${y + 22} ${x + 92},${y + 56} ${x + 24},${y + 56}" fill="#E2E8F0" stroke="#64748B" stroke-width="1.6"/>` +
        `<polygon points="${x + 24},${y + 52} ${x + 90},${y + 52} ${x + 92},${y + 56} ${x + 24},${y + 56}" fill="#FFFFFF"/>` +
        `<line x1="${x + 44}" y1="${y + 26}" x2="${x + 76}" y2="${y + 44}" stroke="#94A3B8" stroke-width="1.4"/>`
      );
    case 'stalen_scharnieren':
      return (
        `<rect x="${x + 14}" y="${y + 18}" width="32" height="34" rx="3" fill="url(#wp-grad-steel)" stroke="#1E3A8A" stroke-width="1.5"/>` +
        `<rect x="${x + 28}" y="${y + 14}" width="6" height="42" rx="2" fill="#334155"/>` +
        `<circle cx="${x + 21}" cy="${y + 26}" r="2.5" fill="#1E293B"/>` +
        `<circle cx="${x + 21}" cy="${y + 42}" r="2.5" fill="#1E293B"/>` +
        `<line x1="${x + 58}" y1="${y + 24}" x2="${x + 86}" y2="${y + 24}" stroke="#475569" stroke-width="3.5" stroke-linecap="round"/>` +
        `<line x1="${x + 58}" y1="${y + 38}" x2="${x + 82}" y2="${y + 46}" stroke="#475569" stroke-width="3.5" stroke-linecap="round"/>`
      );
    case 'krimpfolie':
      return (
        `<path d="M${x + 14} ${y + 42} Q${x + 28} ${y + 12} ${x + 54} ${y + 20} Q${x + 82} ${y + 10} ${x + 94} ${y + 38} Q${x + 76} ${y + 58} ${x + 46} ${y + 52} Q${x + 20} ${y + 58} ${x + 14} ${y + 42} Z" fill="#BAE6FD" fill-opacity="0.72" stroke="#0369A1" stroke-width="1.8"/>` +
        `<path d="M${x + 30} ${y + 30} Q${x + 52} ${y + 24} ${x + 74} ${y + 36}" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>`
      );
    case 'pur_spuitbus':
      return (
        `<rect x="${x + 30}" y="${y + 16}" width="32" height="44" rx="5" fill="#FACC15" stroke="#B91C1C" stroke-width="1.8"/>` +
        `<rect x="${x + 30}" y="${y + 26}" width="32" height="14" fill="#DC2626"/>` +
        `<rect x="${x + 38}" y="${y + 8}" width="16" height="8" rx="2" fill="#1B1918"/>` +
        `<line x1="${x + 46}" y1="${y + 8}" x2="${x + 68}" y2="${y + 2}" stroke="#1B1918" stroke-width="2.4" stroke-linecap="round"/>`
      );
    case 'multiplexplaat_heel':
      return (
        `<rect x="${x + 8}" y="${y + 14}" width="106" height="46" rx="3" fill="url(#wp-wood-vuren)" stroke="#15803D" stroke-width="1.8"/>` +
        `<rect x="${x + 8}" y="${y + 54}" width="106" height="6" fill="url(#wp-wood-multiplex-edge)"/>` +
        `<path d="M${x + 52} ${y + 36} L${x + 58} ${y + 42} L${x + 70} ${y + 28}" fill="none" stroke="#15803D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`
      );
    case 'kitkoker':
      return (
        `<rect x="${x + 22}" y="${y + 24}" width="46" height="22" rx="4" fill="#FFFFFF" stroke="#B91C1C" stroke-width="1.8"/>` +
        `<rect x="${x + 30}" y="${y + 24}" width="14" height="22" fill="#DC2626"/>` +
        `<polygon points="${x + 68},${y + 30} ${x + 88},${y + 35} ${x + 68},${y + 40}" fill="#1B1918"/>`
      );
    default:
      // vuren_daklatten_bundel
      return (
        `<rect x="${x + 10}" y="${y + 16}" width="92" height="11" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.2"/>` +
        `<rect x="${x + 10}" y="${y + 29}" width="92" height="11" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.2"/>` +
        `<rect x="${x + 10}" y="${y + 42}" width="92" height="11" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.2"/>` +
        `<rect x="${x + 28}" y="${y + 14}" width="6" height="41" fill="#15803D"/>` +
        `<rect x="${x + 78}" y="${y + 14}" width="6" height="41" fill="#15803D"/>`
      );
  }
}

function renderPhase1Scene(engine) {
  const sortedIds = WASTE_ITEMS.filter((it) => engine.isStepDone(`sort_${it.id}`)).map((it) => it.id);
  const progress = getSortingProgress(sortedIds);
  const activeItem = WASTE_ITEMS.find((it) => it.id === progress.nextItemId) || null;
  const messRatio = 1 - progress.done / progress.total;

  // Golden-hour sunset sky, distant crane & gable silhouettes, site concrete floor
  const sunsetScene =
    `<rect x="0" y="0" width="920" height="156" fill="url(#wp-w8-sunset)"/>` +
    `<rect x="0" y="0" width="920" height="156" fill="url(#wp-w8-sun)"/>` +
    `<circle cx="748" cy="112" r="24" fill="#FEF08A" opacity="0.9"/>` +
    // Distant gables & crane silhouette
    `<path d="M0 156 L0 124 L42 104 L84 124 L84 134 L138 110 L192 134 L192 156 Z" fill="#C2410C" opacity="0.22"/>` +
    `<path d="M774 156 L774 122 L822 100 L870 122 L920 112 L920 156 Z" fill="#C2410C" opacity="0.22"/>` +
    `<line x1="812" y1="156" x2="812" y2="86" stroke="#9A3412" stroke-width="2.4" opacity="0.35"/>` +
    `<line x1="744" y1="94" x2="862" y2="94" stroke="#9A3412" stroke-width="2" opacity="0.35"/>` +
    // Site floor & work zone
    `<rect x="0" y="156" width="920" height="384" fill="url(#wp-w8-floor)"/>` +
    `<rect x="24" y="156" width="872" height="232" rx="10" fill="url(#wp-hatch-concrete)" opacity="0.45" stroke="#CBD2DC" stroke-width="1.2"/>` +
    // Sawdust piles fading out as site gets cleaned!
    (messRatio > 0.05
      ? `<g opacity="${(messRatio * 0.85).toFixed(2)}">` +
        `<ellipse cx="220" cy="348" rx="68" ry="14" fill="#D97706" opacity="0.35"/>` +
        `<ellipse cx="520" cy="356" rx="84" ry="16" fill="#D97706" opacity="0.32"/>` +
        `<ellipse cx="760" cy="346" rx="62" ry="12" fill="#94A3B8" opacity="0.4"/>` +
        `</g>`
      : '') +
    // Timber sawhorse on left background
    `<rect x="52" y="164" width="96" height="10" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1"/>` +
    `<line x1="66" y1="174" x2="56" y2="208" stroke="#92400E" stroke-width="4"/>` +
    `<line x1="134" y1="174" x2="144" y2="208" stroke="#92400E" stroke-width="4"/>`;

  // Render remaining unsorted items; ONLY the current active item is an interactive hotspot (minHit: 90)
  const itemsMarkup = WASTE_ITEMS.map((item) => {
    if (engine.isStepDone(`sort_${item.id}`)) return '';
    const art = renderSiteItemArtwork(item);
    if (activeItem && item.id === activeItem.id) {
      const box = item.pos;
      const highlight =
        `<rect x="${box.x - 4}" y="${box.y - 4}" width="${box.w + 8}" height="${box.h + 8}" rx="10" fill="#FFFFFF" fill-opacity="0.86" stroke="#ED1A3B" stroke-width="2.6" class="w8-glow" filter="url(#wp-shadow-md)"/>` +
        art;
      return renderHitTarget({
        x: box.x,
        y: box.y,
        width: box.w,
        height: box.h,
        minHit: 90,
        label: `Actief item ${progress.done + 1}/10: ${item.name}`,
        active: true,
        content: highlight,
        dataAttrs: {
          testid: `w8-item-${item.id}`,
          'wp-item': item.id,
        },
      });
    }
    return `<g opacity="0.72">${art}</g>`;
  }).join('');

  // Count sorted items per stream
  const counts = {};
  for (const s of WASTE_STREAMS) counts[s.id] = 0;
  for (const item of WASTE_ITEMS) {
    if (engine.isStepDone(`sort_${item.id}`)) {
      counts[item.correctStream] += 1;
    }
  }

  // 8 Color-coded Waste & Circular Reuse Containers along bottom (y=404..522, x = 18 + i*112, w=100)
  const binsMarkup = WASTE_STREAMS.map((stream, i) => {
    const x = 18 + i * 112;
    const count = counts[stream.id];
    const fillBars = Array.from({ length: Math.min(count, 3) }, (_, idx) => {
      const by = 456 - idx * 10;
      return `<rect x="${x + 12}" y="${by}" width="76" height="7" rx="2" fill="#FEF3C7" stroke="#1B1918" stroke-width="0.8"/>`;
    }).join('');

    return (
      `<g data-bin-visual="${stream.id}" style="cursor:pointer;">` +
      `<rect x="${x}" y="404" width="100" height="118" rx="10" fill="${stream.fill}" stroke="${stream.stroke}" stroke-width="1.6" filter="url(#wp-shadow-sm)"/>` +
      // Container lid rim
      `<rect x="${x - 2}" y="400" width="104" height="11" rx="4" fill="#1B1918"/>` +
      (stream.hazardBand
        ? `<rect x="${x + 4}" y="414" width="92" height="7" rx="2" fill="url(#wp-hatch-hazard)"/>`
        : '') +
      // Inner hopper window
      `<rect x="${x + 8}" y="426" width="84" height="40" rx="5" fill="#1B1918" fill-opacity="0.22"/>` +
      fillBars +
      // Count badge top-right inside container
      `<circle cx="${x + 82}" cy="422" r="10" fill="#FFFFFF" stroke="${stream.stroke}" stroke-width="1.2"/>` +
      `<text x="${x + 82}" y="426" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800" style="font-variant-numeric: tabular-nums">${count}</text>` +
      // Stream title & sublabel strictly separated (Δy = 22)
      `<text x="${x + 50}" y="486" text-anchor="middle" fill="${stream.fg}" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">${escapeSvgText(stream.shortLabel)}</text>` +
      `<text x="${x + 50}" y="508" text-anchor="middle" fill="${stream.fg}" fill-opacity="0.92" font-family="Inter, system-ui, sans-serif" font-size="9.5" font-weight="600">${escapeSvgText(stream.subLabel)}</text>` +
      `</g>`
    );
  }).join('');

  const bannerText = activeItem
    ? `Item ${progress.done + 1}/10: ${activeItem.name}`
    : 'Alle 10 bouwplaats-items zijn circulair gesorteerd ✓';

  return (
    sunsetScene +
    renderPillLabel({
      x: 460,
      y: 72,
      text: bannerText,
      tone: activeItem ? 'dark' : 'ok',
      fontSize: 12,
      maxWidth: 500,
    }) +
    itemsMarkup +
    binsMarkup
  );
}

function renderMaintStationIcon(taskId, done, x) {
  const cx = x + 95;
  if (taskId === 'maint_stofzuiger') {
    // Yellow/dark M-class industrial construction vacuum
    return (
      `<rect x="${cx - 34}" y="254" width="68" height="62" rx="8" fill="#FACC15" stroke="#854D0E" stroke-width="1.8"/>` +
      `<rect x="${cx - 34}" y="242" width="68" height="18" rx="5" fill="#1B1918"/>` +
      `<rect x="${cx - 18}" y="274" width="36" height="22" rx="4" fill="${done ? '#15803D' : '#1B1918'}"/>` +
      `<circle cx="${cx - 22}" cy="322" r="7" fill="#1B1918"/><circle cx="${cx + 22}" cy="322" r="7" fill="#1B1918"/>` +
      `<path d="M${cx + 34} 274 Q${cx + 58} 266 ${cx + 54} 236" fill="none" stroke="#334155" stroke-width="7" stroke-linecap="round"/>`
    );
  }
  if (taskId === 'maint_decoupeerzaag') {
    // Corded jigsaw with frayed copper cord + red NEN 3140 defect tag when done
    return (
      `<path d="M${cx - 44} 298 H${cx + 32} V312 H${cx - 44} Z" fill="url(#wp-grad-steel-dark)"/>` +
      `<path d="M${cx - 36} 298 L${cx - 24} 252 H${cx + 16} L${cx + 24} 298 Z" fill="#0369A1" stroke="#0C4A6E" stroke-width="1.6"/>` +
      `<rect x="${cx - 14}" y="264" width="22" height="14" rx="4" fill="#F8FAFC"/>` +
      `<path d="M${cx + 24} 290 C${cx + 46} 290 ${cx + 48} 316 ${cx + 62} 316" fill="none" stroke="#1B1918" stroke-width="4"/>` +
      `<path d="M${cx + 42} 298 L${cx + 52} 292 M${cx + 44} 302 L${cx + 54} 304" stroke="#D97706" stroke-width="2.2"/>` +
      (done
        ? `<rect x="${cx + 18}" y="238" width="44" height="24" rx="4" fill="#DC2626" stroke="#FFFFFF" stroke-width="1.5"/>` +
          `<circle cx="${cx + 26}" cy="250" r="3" fill="#FFFFFF"/>`
        : `<circle cx="${cx + 48}" cy="298" r="10" fill="none" stroke="#DC2626" stroke-width="2" stroke-dasharray="3 2"/>`)
    );
  }
  if (taskId === 'maint_transportgereed') {
    // Reusable sheets stacked on timber bearers + blue tarp + orange ratchet strap when done
    return (
      `<rect x="${cx - 48}" y="314" width="16" height="12" rx="2" fill="#92400E"/>` +
      `<rect x="${cx + 32}" y="314" width="16" height="12" rx="2" fill="#92400E"/>` +
      `<rect x="${cx - 56}" y="298" width="112" height="16" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.2"/>` +
      `<rect x="${cx - 56}" y="280" width="112" height="16" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.2"/>` +
      `<rect x="${cx - 56}" y="262" width="112" height="16" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.2"/>` +
      (done
        ? `<path d="M${cx - 60} 264 Q${cx} 248 ${cx + 60} 264 V280 H${cx - 60} Z" fill="#0284C7" fill-opacity="0.72" stroke="#0369A1" stroke-width="1.4"/>` +
          `<rect x="${cx - 24}" y="256" width="8" height="60" fill="#F97316"/>` +
          `<rect x="${cx + 16}" y="256" width="8" height="60" fill="#F97316"/>`
        : '')
    );
  }
  // maint_accu_gereedschap: 18V battery charger & clean toolbox
  return (
    `<rect x="${cx - 50}" y="280" width="100" height="44" rx="7" fill="#1B1918" stroke="#475569" stroke-width="1.6"/>` +
    `<rect x="${cx - 50}" y="288" width="100" height="5" fill="#ED1A3B"/>` +
    `<rect x="${cx - 32}" y="246" width="38" height="34" rx="5" fill="#334155" stroke="#1E293B" stroke-width="1.4"/>` +
    `<circle cx="${cx + 26}" cy="264" r="9" fill="${done ? '#22C55E' : '#EF4444'}" stroke="#FFFFFF" stroke-width="2"/>` +
    `<rect x="${cx - 16}" y="270" width="32" height="8" rx="3" fill="#94A3B8"/>`
  );
}

function renderPhase2Scene(engine, state) {
  const maintDone = MAINTENANCE_TASKS.filter((t) => engine.isStepDone(t.id)).length;

  const cleanBackdrop =
    `<rect x="0" y="0" width="920" height="540" fill="url(#wp-w8-clean-sky)"/>` +
    `<rect x="0" y="136" width="920" height="404" fill="#F4F5F7"/>` +
    `<rect x="24" y="136" width="872" height="296" rx="14" fill="url(#wp-wood-vuren)" fill-opacity="0.18" stroke="#CBD2DC" stroke-width="1.4"/>` +
    renderPillLabel({
      x: 460,
      y: 72,
      text: 'Opgeruimde werkbank — Rond 4 dagelijkse onderhoudstaken af',
      tone: maintDone === MAINTENANCE_TASKS.length ? 'ok' : 'dark',
      fontSize: 12,
      maxWidth: 500,
    });

  const stationCards = MAINTENANCE_TASKS.map((task, i) => {
    const x = 44 + i * 214;
    const isDone = engine.isStepDone(task.id);
    const isActive = state.selectedMaintId === task.id && !isDone;
    const cardMarkup =
      `<rect x="${x}" y="166" width="190" height="266" rx="12" fill="${isDone ? '#F0FDF4' : '#FFFFFF'}" stroke="${isDone ? '#15803D' : isActive ? '#ED1A3B' : '#CBD2DC'}" stroke-width="${isActive ? 2.4 : 1.4}" filter="url(#wp-shadow-sm)"/>` +
      `<text x="${x + 16}" y="194" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">TAAK ${i + 1}/4</text>` +
      `<text x="${x + 174}" y="194" text-anchor="end" fill="${isDone ? '#15803D' : isActive ? '#ED1A3B' : '#92400E'}" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">${isDone ? 'GEREED ✓' : isActive ? 'ACTIEF' : 'OPEN'}</text>` +
      `<line x1="${x + 14}" y1="208" x2="${x + 176}" y2="208" stroke="#E2E5EA" stroke-width="1"/>` +
      renderMaintStationIcon(task.id, isDone, x) +
      `<text x="${x + 95}" y="366" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">${escapeSvgText(task.shortTitle)}</text>` +
      renderPillLabel({
        x: x + 95,
        y: 404,
        text: task.norm,
        tone: isDone ? 'ok' : 'light',
        fontSize: 10,
        maxWidth: 164,
      });

    return renderHitTarget({
      x,
      y: 166,
      width: 190,
      height: 266,
      minHit: 84,
      label: `${task.title}${isDone ? ' (afgerond)' : ''}`,
      active: isActive,
      done: isDone,
      disabled: isDone,
      content: cardMarkup,
      dataAttrs: {
        testid: `w8-station-${task.id}`,
        'wp-station': task.id,
      },
    });
  }).join('');

  const barRatio = maintDone / MAINTENANCE_TASKS.length;
  const barW = Math.round(804 * barRatio);
  const footerStrip =
    `<rect x="44" y="460" width="832" height="50" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.4" filter="url(#wp-shadow-sm)"/>` +
    `<text x="62" y="482" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">Opleverstatus werkplek &amp; gereedschap</text>` +
    `<text x="858" y="482" text-anchor="end" fill="${maintDone === 4 ? '#15803D' : '#1B1918'}" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800" style="font-variant-numeric: tabular-nums">${maintDone} / 4 onderhoudstaken gereed</text>` +
    `<rect x="58" y="492" width="804" height="8" rx="4" fill="#E2E5EA"/>` +
    `<rect x="58" y="492" width="${barW}" height="8" rx="4" fill="#15803D"/>`;

  return cleanBackdrop + stationCards + footerStrip;
}

function renderStageSvg(engine, state) {
  const phase = getCurrentPhase(engine);
  const sortedCount = WASTE_ITEMS.filter((it) => engine.isStepDone(`sort_${it.id}`)).length;
  const maintCount = MAINTENANCE_TASKS.filter((t) => engine.isStepDone(t.id)).length;

  const centerText =
    phase === 1
      ? `Fase 1/2 · Sorteren (${sortedCount}/10)`
      : `Fase 2/2 · Gereedschapszorg (${maintCount}/4)`;
  const rightText =
    phase === 1
      ? `Afkeurkosten: €${state.totalPenaltyEur}`
      : `Onderhoud: ${maintCount}/4`;

  const body = phase === 1 ? renderPhase1Scene(engine) : renderPhase2Scene(engine, state);

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 540" data-testid="game-svg" role="img" aria-label="Circulaire bouwplaats-afvalstraat en gereedschapszorg voor B1-K1-W8">` +
    `${engine.svgDefs}` +
    `${renderLocalDefs()}` +
    body +
    // Top HUD Pills rendered last so they stay crisp above sky/sun
    renderPillLabel({
      x: 172,
      y: 27,
      text: 'B1-K1-W8 · Circulaire Afvalstraat',
      tone: 'dark',
      fontSize: 12,
      maxWidth: 296,
    }) +
    renderPillLabel({
      x: 478,
      y: 27,
      text: centerText,
      tone: engine.isCompleted() ? 'ok' : 'info',
      fontSize: 11.5,
      maxWidth: 300,
    }) +
    renderPillLabel({
      x: 790,
      y: 27,
      text: rightText,
      tone: phase === 1 && state.totalPenaltyEur > 0 ? 'danger' : engine.isCompleted() ? 'ok' : 'dark',
      fontSize: 11.5,
      maxWidth: 212,
    }) +
    `</svg>`
  );
}

/* ==========================================================================
 * Game Factory (Shell Contract)
 * ========================================================================== */

function createInitialState() {
  return {
    selectedItemId: WASTE_ITEMS[0].id,
    selectedMaintId: MAINTENANCE_TASKS[0].id,
    totalPenaltyEur: 0,
  };
}

export function createGame(engine) {
  let state = createInitialState();
  let stageEl = null;
  let controlsEl = null;
  let lastRenderKey = '';

  function syncActiveItem() {
    const sortedIds = WASTE_ITEMS.filter((it) => engine.isStepDone(`sort_${it.id}`)).map((it) => it.id);
    const prog = getSortingProgress(sortedIds);
    state.selectedItemId = prog.nextItemId;
  }

  function updateStageOnly() {
    if (!stageEl) return;
    stageEl.innerHTML = renderStageSvg(engine, state);
    const phase = getCurrentPhase(engine);
    engine.setSubStatus(
      engine.isCompleted()
        ? 'Werkplek opgeruimd ✓'
        : phase === 1
          ? 'Fase 1: Afval & Circulair Sorteren'
          : 'Fase 2: Gereedschapszorg & Onderhoud'
    );
  }

  function buildRenderKey() {
    const phase = getCurrentPhase(engine);
    return `${phase}|${state.selectedItemId || ''}|${state.selectedMaintId || ''}|${engine.getProgress().done}`;
  }

  function renderControls() {
    if (!controlsEl) return;
    lastRenderKey = buildRenderKey();
    const phase = getCurrentPhase(engine);

    if (engine.isCompleted()) {
      controlsEl.innerHTML =
        `<div style="padding:10px 12px;border-radius:10px;background:#DCFCE7;border:1.5px solid #86EFAC;color:#166534;font-size:13px;font-weight:700;">` +
        `Alle 14 stappen van B1-K1-W8 (10 afval-/hergebruikitems + 4 onderhoudstaken) zijn afgerond — bekijk je resultaat hieronder.` +
        `</div>`;
      return;
    }

    if (phase === 1) {
      syncActiveItem();
      const item = WASTE_ITEMS.find((it) => it.id === state.selectedItemId) || WASTE_ITEMS[0];
      const sortedCount = WASTE_ITEMS.filter((it) => engine.isStepDone(`sort_${it.id}`)).length;
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;">` +
        `<p style="margin:0;font-size:13px;font-weight:700;color:#1B1918;">` +
        `Item ${sortedCount + 1}/10 — Waar hoort <strong>${escapeSvgText(item.name)}</strong>? Kies de juiste container:` +
        `</p>` +
        `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:8px;">` +
        WASTE_STREAMS.map(
          (stream) =>
            `<button type="button" class="wp-tool-btn" data-testid="w8-bin-${stream.id}" data-wp-zone="${stream.id}" style="display:flex;align-items:center;gap:8px;justify-content:flex-start;text-align:left;">` +
            `<span aria-hidden="true" style="width:14px;height:14px;border-radius:4px;background:${stream.fill};flex-shrink:0;"></span>` +
            `<span>${escapeSvgText(stream.label)}</span>` +
            `</button>`
        ).join('') +
        `</div></div>`;
      return;
    }

    // Phase 2: Daily Maintenance Tasks
    const task = MAINTENANCE_TASKS.find((t) => t.id === state.selectedMaintId) || MAINTENANCE_TASKS[0];
    controlsEl.innerHTML =
      `<div style="display:flex;flex-direction:column;gap:10px;">` +
      `<p style="margin:0;font-size:13px;font-weight:700;color:#1B1918;">` +
      `Onderhoudstaak — <strong>${escapeSvgText(task.title)}</strong> (${escapeSvgText(task.norm)}):` +
      `</p>` +
      `<div class="wp-tool-grid">` +
      task.options
        .map(
          (opt) =>
            `<button type="button" class="wp-tool-btn" data-testid="w8-opt-${opt.id}" data-wp-action="maint:${task.id}:${opt.id}">` +
            `<span>${escapeSvgText(opt.label)}</span>` +
            `</button>`
        )
        .join('') +
      `</div></div>`;
  }

  function renderAll() {
    updateStageOnly();
    const key = buildRenderKey();
    if (key !== lastRenderKey) {
      renderControls();
    }
  }

  function handleBinChoice(streamId) {
    if (getCurrentPhase(engine) !== 1 || engine.isCompleted()) return;
    syncActiveItem();
    if (!state.selectedItemId) return;
    const res = classifyWasteItem(state.selectedItemId, streamId);
    if (res.valid) {
      engine.audio.playWood();
      engine.completeStep(`sort_${state.selectedItemId}`, res.title, res.feedback, res.norm);
      syncActiveItem();
      if (getCurrentPhase(engine) === 2) {
        state.selectedMaintId = getNextUnsolvedMaintId(engine);
      }
    } else {
      state.totalPenaltyEur += res.penaltyEur;
      engine.recordMistake(res.title, res.feedback, res.norm);
    }
    renderAll();
  }

  function handleStationSelect(taskId) {
    if (getCurrentPhase(engine) !== 2 || engine.isCompleted()) return;
    const task = MAINTENANCE_TASKS.find((t) => t.id === taskId);
    if (!task || engine.isStepDone(task.id)) return;
    if (state.selectedMaintId !== taskId) {
      state.selectedMaintId = taskId;
      engine.audio.playStep();
      engine.setInfo(task.title, `Kies de juiste vakkundige aanpak voor: ${task.title}.`, task.norm);
      renderAll();
    } else {
      engine.setInfo(task.title, `Taak geselecteerd: kies hieronder de juiste onderhoudsactie.`, task.norm);
    }
  }

  function handleMaintAction(taskId, optionId) {
    if (getCurrentPhase(engine) !== 2 || engine.isCompleted()) return;
    const res = evaluateMaintenanceAction(taskId, optionId);
    if (res.valid) {
      engine.audio.playOk();
      engine.completeStep(taskId, res.title, res.feedback, res.norm);
      state.selectedMaintId = getNextUnsolvedMaintId(engine);
    } else {
      engine.recordMistake(res.title, res.feedback, res.norm);
    }
    renderAll();
  }

  function onStageClick(ev) {
    if (!ev.target || !ev.target.closest) return;

    const itemEl = ev.target.closest('[data-wp-item]');
    if (itemEl && itemEl.getAttribute('aria-disabled') !== 'true') {
      const itemId = itemEl.getAttribute('data-wp-item');
      const item = WASTE_ITEMS.find((it) => it.id === itemId);
      if (item) {
        state.selectedItemId = item.id;
        engine.audio.playStep();
        engine.setInfo(
          `Geselecteerd: ${item.name}`,
          `Kies hieronder de juiste afvalcontainer of de circulaire hergebruik-pallet voor "${item.name}".`,
          item.norm
        );
      }
      return;
    }

    const binVisual = ev.target.closest('[data-bin-visual]');
    if (binVisual) {
      handleBinChoice(binVisual.getAttribute('data-bin-visual'));
      return;
    }

    const stationEl = ev.target.closest('[data-wp-station]');
    if (stationEl && stationEl.getAttribute('aria-disabled') !== 'true') {
      handleStationSelect(stationEl.getAttribute('data-wp-station'));
    }
  }

  function onControlsClick(ev) {
    if (!ev.target || !ev.target.closest) return;
    const binBtn = ev.target.closest('[data-wp-zone]');
    if (binBtn && !binBtn.disabled) {
      handleBinChoice(binBtn.getAttribute('data-wp-zone'));
      return;
    }
    const actBtn = ev.target.closest('[data-wp-action]');
    if (actBtn && !actBtn.disabled) {
      const raw = actBtn.getAttribute('data-wp-action') || '';
      if (raw.startsWith('maint:')) {
        const [, taskId, optionId] = raw.split(':');
        handleMaintAction(taskId, optionId);
      }
    }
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
