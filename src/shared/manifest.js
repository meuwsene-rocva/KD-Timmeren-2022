export const SITE_BASE_URL = 'https://meuwsene-rocva.github.io/KD-Timmeren-2022/';

export const SITE_META = Object.freeze({
  title: 'KD Timmeren 2022 — Interactieve Micro-Oefengames',
  shortTitle: 'KD Timmeren 2022',
  school: 'MBO College Westpoort',
  institution: 'ROC van Amsterdam',
  department: 'Opleiding Timmeren',
  domain: 'Bouw en infra',
  domainCrebo: '79000',
  kdName: 'Timmeren',
  kdVersion: 'Gewijzigd 2022',
  kdValidationDate: '09-09-2021',
  creboDossier: '23331',
  creboP1: '25829',
  creboP2: '25828',
  profiles: Object.freeze([
    Object.freeze({
      code: 'P1',
      name: 'Timmerman',
      crebo: '25829',
      level: 'MBO niv. 2',
      eqf: 2,
    }),
    Object.freeze({
      code: 'P2',
      name: 'Allround timmerman',
      crebo: '25828',
      level: 'MBO niv. 3',
      eqf: 3,
    }),
  ]),
  baseUrl: SITE_BASE_URL,
  repoUrl: 'https://github.com/meuwsene-rocva/KD-Timmeren-2022',
  storageKey: 'wp_kd_timmeren_2022_v1',
  passThreshold: 80,
  colors: Object.freeze({
    red: '#ED1A3B',
    redHover: '#C81430',
    redSoft: '#FDECEE',
    dark: '#1B1918',
    bg: '#F4F5F7',
    surface: '#FFFFFF',
    muted: '#57534E',
  }),
});

export const KERNTAKEN = Object.freeze({
  'B1-K1': Object.freeze({
    code: 'B1-K1',
    part: 'Basisdeel',
    title: 'Bewerken en verwerken bouwmaterialen en (prefab)elementen',
    level: 'Niv. 2 & 3',
    crebos: Object.freeze(['25829', '25828']),
  }),
  'P2-K1': Object.freeze({
    code: 'P2-K1',
    part: 'Profieldeel P2',
    title: "Organiseert dagelijkse werkzaamheden van de collega's",
    level: 'Niv. 3',
    crebos: Object.freeze(['25828']),
  }),
});

function createManifestEntry(entry) {
  return Object.freeze({
    ...entry,
    filename: `${entry.slug}.html`,
    norms: Object.freeze([...entry.norms]),
  });
}

export const MANIFEST = Object.freeze([
  createManifestEntry({
    id: 'b1-k1-w1',
    code: 'B1-K1-W1',
    kerntaak: 'B1-K1',
    kerntaakTitle: KERNTAKEN['B1-K1'].title,
    level: 'Niv. 2 & 3',
    title: 'Richt werkplek in',
    gameTitle: 'Bouwplaats-Inrichter & NEN 3140 Keuringstafel',
    slug: 'b1-k1-w1-werkplek-inrichten',
    difficulty: 1,
    estimatedMinutes: 6,
    norms: ['Arbo', 'VCA', 'NEN 3140'],
    isExam: false,
    summary:
      'Richt een bouwplaats logisch en veilig in met randbeveiliging, droge houtopslag en kabelbescherming, en keur gereedschap aan de NEN 3140-werkbank.',
  }),
  createManifestEntry({
    id: 'b1-k1-w2',
    code: 'B1-K1-W2',
    kerntaak: 'B1-K1',
    kerntaakTitle: KERNTAKEN['B1-K1'].title,
    level: 'Niv. 2 & 3',
    title: 'Zet bouwwerk uit en controleert maatvoering',
    gameTitle: 'Uitzetraam, 3-4-5 Haaksheid & Bouwlaser-Lab',
    slug: 'b1-k1-w2-uitzetten-maatvoering',
    difficulty: 2,
    estimatedMinutes: 7,
    norms: ['Maattolerantie ±2 mm', '3-4-5 Pythagoras', '1000+P Peil'],
    isExam: false,
    summary:
      'Controleer de bouwlaser, span stramienlijnen en geboorten op bouwramen, kalibreer haaksheid via de 3-4-5 steek en zet het 1000+P peil uit.',
  }),
  createManifestEntry({
    id: 'b1-k1-w3',
    code: 'B1-K1-W3',
    kerntaak: 'B1-K1',
    kerntaakTitle: KERNTAKEN['B1-K1'].title,
    level: 'Niv. 2 & 3',
    title: 'Verwijdert constructiedelen',
    gameTitle: 'Renovatie-Röntgen & Gecontroleerde Demontage',
    slug: 'b1-k1-w3-constructiedelen-verwijderen',
    difficulty: 2,
    estimatedMinutes: 7,
    norms: ['Arbo', 'VCA', 'Krachtenverdeling', 'PBM'],
    isExam: false,
    summary:
      'Scan dragende balken en verborgen leidingen, stempel de verdiepingsvloer veilig af met slof, onderslagbalk en bouwstempels, en demonteer van boven naar beneden.',
  }),
  createManifestEntry({
    id: 'b1-k1-w4',
    code: 'B1-K1-W4',
    kerntaak: 'B1-K1',
    kerntaakTitle: KERNTAKEN['B1-K1'].title,
    level: 'Niv. 2 & 3',
    title: 'Stelt hulp- en/of ondersteuningsconstructies',
    gameTitle: 'Profiel-Stelbank & Betonbekisting Druktest',
    slug: 'b1-k1-w4-hulpconstructies-stellen',
    difficulty: 3,
    estimatedMinutes: 8,
    norms: ['Lood ±1 mm/m', 'Betondekking 35 mm', 'Arbo'],
    isExam: false,
    summary:
      'Stel een metselprofiel haaks geschoord te lood met live waterpas, monteer een wandbekisting tegen hydrostatische betondruk en ontkist pas na verharding.',
  }),
  createManifestEntry({
    id: 'b1-k1-w5',
    code: 'B1-K1-W5',
    kerntaak: 'B1-K1',
    kerntaakTitle: KERNTAKEN['B1-K1'].title,
    level: 'Niv. 2 & 3',
    title: 'Bewerkt bouwmaterialen',
    gameTitle: 'Machinale Werkplaats — Afteken-, Zaagtafel- & Verbinding-Simulator',
    slug: 'b1-k1-w5-bouwmaterialen-bewerken',
    difficulty: 3,
    estimatedMinutes: 8,
    norms: ['Arbo Machines', 'Maattolerantie ±1 mm', 'FSC/PEFC'],
    isExam: false,
    summary:
      'Selecteer foutvrij FSC-vuren, teken nauwkeurig af met zaagsnede aan de afvalzijde, stel de cirkelzaagtafel veilig in en controleer de halfhoutverbinding.',
  }),
  createManifestEntry({
    id: 'b1-k1-w6',
    code: 'B1-K1-W6',
    kerntaak: 'B1-K1',
    kerntaakTitle: KERNTAKEN['B1-K1'].title,
    level: 'Niv. 2 & 3',
    title: 'Plaatst prefab elementen (ruwbouw)',
    gameTitle: 'Kraan-Hijsregie & Prefab HSB-Montage',
    slug: 'b1-k1-w6-prefab-elementen-plaatsen',
    difficulty: 3,
    estimatedMinutes: 8,
    norms: ['VCA Hijsen', 'Genormeerde Hijssignalen', 'HSB'],
    isExam: false,
    summary:
      'Controleer elementcode en passing, stuur de bouwkraan met officiële Nederlandse hijssignalen buiten de gevarenzone en schoor het HSB-element vóór het loshaken.',
  }),
  createManifestEntry({
    id: 'b1-k1-w7',
    code: 'B1-K1-W7',
    kerntaak: 'B1-K1',
    kerntaakTitle: KERNTAKEN['B1-K1'].title,
    level: 'Niv. 2 & 3',
    title: 'Monteert producten en onderdelen (afbouw)',
    gameTitle: 'Afbouw-Afstelbank: Draai-Kiep, Driepuntssluiting & PKVW',
    slug: 'b1-k1-w7-producten-monteren',
    difficulty: 4,
    estimatedMinutes: 8,
    norms: ['PKVW', 'SKG***', 'Kiernorm 2,5–3,0 mm'],
    isExam: false,
    summary:
      'Monteer PKVW/SKG*** hang- en sluitwerk met max. 3 mm cilinderuitsteek, stel 3D-scharnieren af binnen 2,5–3,0 mm kiernorm en test de driepuntssluiting.',
  }),
  createManifestEntry({
    id: 'b1-k1-w8',
    code: 'B1-K1-W8',
    kerntaak: 'B1-K1',
    kerntaakTitle: KERNTAKEN['B1-K1'].title,
    level: 'Niv. 2 & 3',
    title: 'Ruimt werkplek op',
    gameTitle: 'Circulaire Bouwplaats-Afvalstraat & Gereedschapszorg',
    slug: 'b1-k1-w8-werkplek-opruimen',
    difficulty: 1,
    estimatedMinutes: 6,
    norms: ['VGM / Milieu', 'A/B/C-hout & KCA', 'Stofklasse M'],
    isExam: false,
    summary:
      'Scheid bouwafval en herbruikbaar materiaal in de juiste containers, zuig stofarm met stofklasse M, label defect gereedschap en lever de werkplek transportgereed op.',
  }),
  createManifestEntry({
    id: 'p2-k1-w1',
    code: 'P2-K1-W1',
    kerntaak: 'P2-K1',
    kerntaakTitle: KERNTAKEN['P2-K1'].title,
    level: 'Niv. 3',
    title: "Verdeelt werkzaamheden en begeleidt collega's",
    gameTitle: 'Ploeg-Planbord & Vaktechnische Coach',
    slug: 'p2-k1-w1-werkzaamheden-verdelen',
    difficulty: 4,
    estimatedMinutes: 8,
    norms: ['Taakdifferentiatie', 'Arbo Jeugd/Leerling', 'Toolbox'],
    isExam: false,
    summary:
      'Verdeel dagtaken en materieel passend bij ervaring en bevoegdheden op het planbord, herplan bij onverwachte stortregen en begeleid een leerling vaktechnisch.',
  }),
  createManifestEntry({
    id: 'p2-k1-w2',
    code: 'P2-K1-W2',
    kerntaak: 'P2-K1',
    kerntaakTitle: KERNTAKEN['P2-K1'].title,
    level: 'Niv. 3',
    title: 'Bewaakt kwaliteit en controleert op naleving van voorschriften',
    gameTitle: 'V&G- & Kwaliteits-Inspectieronde ("Spot-the-Defect")',
    slug: 'p2-k1-w2-kwaliteit-voorschriften',
    difficulty: 4,
    estimatedMinutes: 9,
    norms: ['Arbo / V&G', 'NEN 3140', 'NEN 2484', 'BBL'],
    isExam: false,
    summary:
      "Spoor 6 kwaliteits- en veiligheidsgebreken op in een 2-laags bouwplaatspanorama met inspectieloep, benoem de geschonden norm en spreek collega's overtuigend aan.",
  }),
  createManifestEntry({
    id: 'p2-k1-w3',
    code: 'P2-K1-W3',
    kerntaak: 'P2-K1',
    kerntaakTitle: KERNTAKEN['P2-K1'].title,
    level: 'Niv. 3',
    title: 'Overlegt en stemt af met derden',
    gameTitle: 'Keten-Afstemming & Meerwerk-Balans',
    slug: 'p2-k1-w3-overleggen-derden',
    difficulty: 4,
    estimatedMinutes: 8,
    norms: ['Ketenintegratie', 'Meer-/Minderwerk', 'Faalkosten'],
    isExam: false,
    summary:
      'Bepaal de juiste ketenvolgorde tussen timmerman, elektricien, installateur en afbouw zonder faalkosten, en behandel een klantwens professioneel via een meerwerkbon.',
  }),
  createManifestEntry({
    id: 'p2-k1-w4',
    code: 'P2-K1-W4',
    kerntaak: 'P2-K1',
    kerntaakTitle: KERNTAKEN['P2-K1'].title,
    level: 'Niv. 3',
    title: 'Bewaakt voortgang',
    gameTitle: 'Lean-Bouwplanning & Kritiek-Pad Simulator',
    slug: 'p2-k1-w4-voortgang-bewaken',
    difficulty: 5,
    estimatedMinutes: 9,
    norms: ['Lean Planning', 'Kritiek Pad', 'Bestelpunt'],
    isExam: false,
    summary:
      'Bewaak een 5-daagse bouwplanning met kritiek pad en voorraadmeters, signaleer afwijkingen en bestelpunten op tijd en stuur binnen eigen kaders bij.',
  }),
  createManifestEntry({
    id: 'p2-k1-w5',
    code: 'P2-K1-W5',
    kerntaak: 'P2-K1',
    kerntaakTitle: KERNTAKEN['P2-K1'].title,
    level: 'Niv. 3',
    title: 'Rapporteert aan leidinggevende',
    gameTitle: 'Digitaal Uitvoerders-Dagrapport & V&G-Incidentmelder',
    slug: 'p2-k1-w5-rapporteren-leidinggevende',
    difficulty: 5,
    estimatedMinutes: 10,
    norms: ['Dagrapportage', 'V&G Bijna-Ongeval', 'Nacalculatie'],
    isExam: true,
    summary:
      'Afsluitend praktijkexamen: controleer urenstaten, materiaal- en materieelverbruik, herken de meldingsplicht bij een bijna-ongeval en rond een volledig dagrapport af.',
  }),
]);

export const GAME_BY_ID = Object.freeze(
  Object.fromEntries(MANIFEST.map((item) => [item.id, item])),
);

export function getManifestById(id) {
  const key = String(id ?? '').trim().toLowerCase();
  if (!key) return null;
  return Object.prototype.hasOwnProperty.call(GAME_BY_ID, key) ? GAME_BY_ID[key] : null;
}

export function getManifestBySlug(slug) {
  const normalized = String(slug ?? '')
    .trim()
    .toLowerCase()
    .replace(/\.html$/, '');
  if (!normalized) return null;
  return MANIFEST.find((item) => item.slug === normalized) || null;
}

export function getManifestByKerntaak(kerntaak) {
  const normalized = String(kerntaak ?? '').trim().toUpperCase();
  if (!normalized || normalized === 'ALL') {
    return [...MANIFEST];
  }
  return MANIFEST.filter((item) => item.kerntaak === normalized);
}

export function getEmbedUrl(target) {
  const raw = String(target ?? '').trim();
  const lower = raw.toLowerCase();
  if (lower === 'index' || lower === 'index.html') {
    return `${SITE_BASE_URL}index.html?embed=true`;
  }
  const byId = getManifestById(lower);
  if (byId) {
    return `${SITE_BASE_URL}${byId.filename}?embed=true`;
  }
  const bySlug = getManifestBySlug(lower);
  if (bySlug) {
    return `${SITE_BASE_URL}${bySlug.filename}?embed=true`;
  }
  if (/^[a-z0-9-]+\.html$/.test(lower)) {
    return `${SITE_BASE_URL}${lower}?embed=true`;
  }
  throw new Error(`Unknown embed target: ${target}`);
}
