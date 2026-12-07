import { escapeHtml } from '../shared/shell.js';
import {
  escapeSvgText,
  renderHitTarget,
  renderPillLabel,
} from '../shared/svg-workshop.js';

export const GAME_ID = 'p2-k1-w2';

export const STEPS = Object.freeze([
  Object.freeze({
    id: 'w2_rolsteiger',
    label: 'Rolsteiger herstellen: kantplank aanbrengen & wielrem vergrendelen',
    level: 'Niv. 3',
    norm: 'Arbo / NEN 2484',
  }),
  Object.freeze({
    id: 'w2_kozijn',
    label: 'Buitenkozijn te lood stellen (9 mm) & DPC-slabbe boven latei plaatsen',
    level: 'Niv. 3',
    norm: 'BBL / Maattolerantie',
  }),
  Object.freeze({
    id: 'w2_spouw',
    label: 'Open naad in spouwisolatie sluiten tegen koudebrug',
    level: 'Niv. 3',
    norm: 'BBL / Energieprestatie',
  }),
  Object.freeze({
    id: 'w2_schroeven',
    label: 'Verzinkte binnenschroeven buiten vervangen door RVS A2/A4',
    level: 'Niv. 3',
    norm: 'Kwaliteit / Duurzaamheid',
  }),
  Object.freeze({
    id: 'w2_zaagmachine',
    label: 'Zaagmachine met verlopen NEN 3140-keuring buiten gebruik stellen',
    level: 'Niv. 3',
    norm: 'NEN 3140',
  }),
  Object.freeze({
    id: 'w2_pbm',
    label: 'Collega overtuigend aanspreken op veiligheidsbril & gehoorbescherming',
    level: 'Niv. 3',
    norm: 'Arbo PBM / VCA',
  }),
]);

export const INSPECTION_POINTS = Object.freeze([
  Object.freeze({
    id: 'rolsteiger',
    number: 1,
    isDefect: true,
    stepId: 'w2_rolsteiger',
    title: 'Rolsteiger op 2e verdieping',
    shortLabel: '1. Rolsteiger',
    loupeTitle: '1. Rolsteiger',
    norm: 'Arbo / NEN 2484',
    correctActionId: 'herstel_steiger',
    box: Object.freeze({ x: 22, y: 164, w: 144, h: 224 }),
    loupeObs: Object.freeze([
      '• Kantplank ontbreekt',
      '• Wielrem staat los',
      '• Hoogte: 3,4 m (Arbo)',
    ]),
    loupeObsFixed: Object.freeze([
      '• Kantplank 15 cm ✓',
      '• Alle wielen op rem ✓',
      '• NEN 2484 conform ✓',
    ]),
    loupeDetail:
      'Inspectie rolsteiger (3,4 m): de houten kantplank langs de steigervloer ontbreekt en het linker steigerwiel staat niet op de rem. Beoordeel norm en vereiste maatregel.',
    actions: Object.freeze([
      Object.freeze({
        id: 'conform',
        label: 'Conform — rolsteiger voldoet, collega kan gewoon doorwerken',
        feedbackTitle: 'Gevaarlijke onderschatting van val- en kantelrisico',
        feedbackBody:
          'Zonder kantplank (min. 15 cm) valt gereedschap omlaag op collega’s en een losse wielrem veroorzaakt wegrijden bij het werken. Volgens Arbo en NEN 2484 mag deze steiger niet gebruikt worden.',
      }),
      Object.freeze({
        id: 'alleen_rem',
        label: 'Alleen de wielrem vastzetten; kantplank kan morgen wel gemonteerd worden',
        feedbackTitle: 'Onvolledige maatregel: vallend gereedschap blijft risico',
        feedbackBody:
          'Alleen het wiel vergrendelen lost het gebrek niet volledig op. Volgens Arbo en NEN 2484 zijn zowel geblokkeerde wielen als een volledige kantplank verplicht vóórdat er op de steiger gewerkt wordt.',
      }),
      Object.freeze({
        id: 'herstel_steiger',
        label: 'Werk stilzetten, kantplank rondom aanbrengen & alle wielremmen vergrendelen',
        feedbackTitle: 'Rolsteiger veilig hersteld volgens Arbo & NEN 2484',
        feedbackBody:
          'Je zet het werk direct stil, laat de kantplank rondom de werkvloer monteren en vergrendelt alle wielremmen. Hiermee voorkom je vallende voorwerpen en wegrijden van de rolsteiger.',
      }),
    ]),
  }),
  Object.freeze({
    id: 'kozijn',
    number: 2,
    isDefect: true,
    stepId: 'w2_kozijn',
    title: 'Gesteld buitenkozijn begane grond',
    shortLabel: '2. Kozijn+DPC',
    loupeTitle: '2. Kozijn & DPC',
    norm: 'BBL / Maattolerantie',
    correctActionId: 'herstel_kozijn_dpc',
    box: Object.freeze({ x: 204, y: 248, w: 134, h: 124 }),
    loupeObs: Object.freeze([
      '• 9 mm uit het lood!',
      '• Geen DPC-slabbe',
      '• Kans op lekkage',
    ]),
    loupeObsFixed: Object.freeze([
      '• Zuiver te lood (0mm) ✓',
      '• DPC boven latei ✓',
      '• Waterkerend OK ✓',
    ]),
    loupeDetail:
      'Inspectie buitenkozijn: het meranti kozijn staat 9 mm uit het lood (buiten maattolerantie) en boven de betonnen latei ontbreekt de waterkerende DPC-slabbe.',
    actions: Object.freeze([
      Object.freeze({
        id: 'conform',
        label: 'Conform — 9 mm valt binnen tolerantie en metselwerk houdt regen wel tegen',
        feedbackTitle: 'BBL- en kwaliteitsfout: lekkage en klemmend kozijn',
        feedbackBody:
          'Een afwijking van 9 mm uit het lood overschrijdt de maattolerantie ruim waardoor ramen en deuren gaan klemmen. Zonder DPC-slabbe boven de latei treedt vochtdoorslag op richting binnenspouwblad.',
      }),
      Object.freeze({
        id: 'pur_opvullen',
        label: 'Scheefstand opvangen met extra PUR-schuim en een dikke kitrand',
        feedbackTitle: 'Foutieve oplossing: PUR is geen waterkering of stelcorrectie',
        feedbackBody:
          'PUR-schuim vervangt geen DPC-waterkering en heft de scheefstand van het kozijn niet op. Bij open stootvoegen en regenwater ontstaat binnen korte tijd ernstige lekkage en houtrot.',
      }),
      Object.freeze({
        id: 'herstel_kozijn_dpc',
        label: 'Kozijn opnieuw te lood stellen (<=2 mm) & DPC-slabbe met opstand aanbrengen',
        feedbackTitle: 'Kozijn en DPC-slabbe vakkundig gecorrigeerd',
        feedbackBody:
          'Door het kozijn opnieuw zuiver te lood en haaks te stellen en de DPC-slabbe waterkerend over de latei aan te brengen, voldoet de gevel aan het BBL en voorkom je hoge herstelkosten.',
      }),
    ]),
  }),
  Object.freeze({
    id: 'spouw',
    number: 3,
    isDefect: true,
    stepId: 'w2_spouw',
    title: 'Spouwmuurisolatie bovenverdieping',
    shortLabel: '3. Spouwisol.',
    loupeTitle: '3. Spouwisolatie',
    norm: 'BBL / Energieprestatie',
    correctActionId: 'sluit_spouw_naad',
    box: Object.freeze({ x: 366, y: 108, w: 150, h: 116 }),
    loupeObs: Object.freeze([
      '• Open naad van 45 mm',
      '• Koudebrug & condens',
      '• Rc-waarde zakt fors',
    ]),
    loupeObsFixed: Object.freeze([
      '• Platen kierdicht ✓',
      '• Aansluitend gestukt ✓',
      '• BBL Rc-waarde OK ✓',
    ]),
    loupeDetail:
      'Inspectie spouwisolatie: tussen twee minerale wolplaten zit een open naad van circa 45 mm waardoor koude buitenlucht direct bij het binnenspouwblad komt.',
    actions: Object.freeze([
      Object.freeze({
        id: 'conform',
        label: 'Conform — kleine kier in de spouw hoort bij ventilatie',
        feedbackTitle: 'Koudebrug en BBL-afwijking door open isolatienaad',
        feedbackBody:
          'De luchtspouw dient voor ventilatie aan de buitenzijde, maar isolatieplaten moeten kierdicht tegen elkaar en tegen het binnenblad aansluiten. Een open naad veroorzaakt condens, schimmel en energieverlies.',
      }),
      Object.freeze({
        id: 'metsel_dicht',
        label: 'Door metselaar laten dichtmetselen; naad valt straks niet meer op',
        feedbackTitle: 'Verborgen gebrek met schimmel- en energieverlies',
        feedbackBody:
          'Het dichtmetselen van een isolatiefout creëert een blijvende koudebrug achter de gevelsteen. Achteraf herstellen is extreem kostbaar en schaadt de vereiste BBL-energieprestatie.',
      }),
      Object.freeze({
        id: 'sluit_spouw_naad',
        label: 'Isolatieplaten direct kierdicht aansluiten en correct met spouwankers klemmen',
        feedbackTitle: 'Spouwisolatie kierdicht hersteld conform BBL',
        feedbackBody:
          'Alle isolatieplaten sluiten nu strak en kierdicht tegen elkaar aan met juiste spouwankers en clips. Zo blijft de volledige Rc-waarde behouden en voorkom je condens- en schimmelklachten.',
      }),
    ]),
  }),
  Object.freeze({
    id: 'schroeven',
    number: 4,
    isDefect: true,
    stepId: 'w2_schroeven',
    title: 'Houten gevelbetimmering buiten',
    shortLabel: '4. Schroeven',
    loupeTitle: '4. Buitenschroeven',
    norm: 'Kwaliteit / Duurzaamheid',
    correctActionId: 'vervang_rvs',
    box: Object.freeze({ x: 550, y: 108, w: 156, h: 116 }),
    loupeObs: Object.freeze([
      '• Verzinkt binnentype',
      '• Roeststrepen op hout',
      '• Verkeerd buitenmater.',
    ]),
    loupeObsFixed: Object.freeze([
      '• RVS A2/A4 gebruikt ✓',
      '• Geen roestvorming ✓',
      '• Duurzaam buitentype ✓',
    ]),
    loupeDetail:
      'Inspectie gevelbetimmering: voor de buitenbekleding zijn elektrolytisch verzinkte binnenschroeven gebruikt. De eerste roeststrepen lopen al over het gevelhout.',
    actions: Object.freeze([
      Object.freeze({
        id: 'conform',
        label: 'Conform — verzinkte schroeven zijn sterk genoeg voor buitengevels',
        feedbackTitle: 'Corrosie en voortijdige aantasting van gevelhout',
        feedbackBody:
          'Elektrolytisch verzinkte binnenschroeven roesten buiten snel door regen en houtzuren, wat bruine uitlogingsstrepen en losrakende geveldelen veroorzaakt. Buitenwerk vereist RVS A2 of A4.',
      }),
      Object.freeze({
        id: 'overschilderen',
        label: 'Verzinkte schroefkoppen gewoon twee lagen dik overschilderen',
        feedbackTitle: 'Tijdelijke schijnoplossing: roest drukt door de verflaag',
        feedbackBody:
          'Verf stopt de oxidatie van verzinkte binnenschroeven in vochtig buitenhout niet. Binnen één seizoen barst de verflaag open met roestplekken en hoge garantiekosten als gevolg.',
      }),
      Object.freeze({
        id: 'vervang_rvs',
        label: 'Verzinkte binnenschroeven verwijderen en vervangen door RVS A2/A4 schroeven',
        feedbackTitle: 'Gevelbetimmering duurzaam hersteld met RVS A2/A4',
        feedbackBody:
          'Met roestvaststalen (RVS A2/A4) schroeven blijft de buitenbetimmering langdurig corrosievrij en stevig verankerd zonder lelijke roeststrepen op het houtwerk.',
      }),
    ]),
  }),
  Object.freeze({
    id: 'stelprofiel',
    number: 5,
    isDefect: false,
    stepId: null,
    title: 'Metselprofiel op de hoek (controlepunt)',
    shortLabel: '5. Profiel',
    loupeTitle: '5. Stelprofiel',
    norm: 'Maatvoering / Stelwerk',
    correctActionId: 'conform',
    box: Object.freeze({ x: 550, y: 248, w: 156, h: 124 }),
    loupeObs: Object.freeze([
      '• Zuiver te lood (0mm)',
      '• 2 haakse schoren ✓',
      '• Peilmaat afgetekend',
    ]),
    loupeObsFixed: Object.freeze([
      '• Gecontroleerd OK ✓',
      '• 2 haakse schoren ✓',
      '• Geen gebrek aanwezig',
    ]),
    loupeDetail:
      'Controlepunt metselprofiel: het houten profiel staat zuiver te lood, is in twee haakse richtingen stevig geschoord en voorzien van een duidelijke 1000+P peilmaat.',
    actions: Object.freeze([
      Object.freeze({
        id: 'conform',
        label: 'Conform — profiel staat te lood met twee haakse schoren en peilmaat',
        feedbackTitle: 'Correct beoordeeld: metselprofiel is conform voorschriften',
        feedbackBody:
          'Goed gezien! Het hoekprofiel staat exact te lood, is stevig in twee haakse richtingen geschoord en heeft een heldere peilmaat. Onnodig afkeuren zou tijdverlies en faalkosten opleveren.',
      }),
      Object.freeze({
        id: 'afkeuren_schoren',
        label: 'Profiel afkeuren omdat er maar twee schoren in plaats van vier zijn gebruikt',
        feedbackTitle: 'Onjuiste afkeuring: dit controlepunt is conform!',
        feedbackBody:
          'Een hoekprofiel wordt vaktechnisch gesteld met twee haaks op elkaar geplaatste schoren (X- en Y-richting). Dit profiel voldoet volledig aan de maatvoeringsnorm; onnodig afkeuren geeft stilstand.',
      }),
      Object.freeze({
        id: 'verwijderen_profiel',
        label: 'Stelprofiel direct demonteren omdat hout niet op metselwerk mag staan',
        feedbackTitle: 'Onjuiste afkeuring: houten stelprofiel is standaard vakwerk',
        feedbackBody:
          'Een recht houten metselprofiel op de hoek met twee haakse schoren en peilmaat is volledig conform de bouwpraktijk. Als kwaliteitsbewaker herken je ook wanneer werk wél goed is uitgevoerd.',
      }),
    ]),
  }),
  Object.freeze({
    id: 'zaagmachine',
    number: 6,
    isDefect: true,
    stepId: 'w2_zaagmachine',
    title: 'Cirkelzaag op werkbank (NEN 3140)',
    shortLabel: '6. Zaagtafel',
    loupeTitle: '6. Zaagmachine',
    norm: 'NEN 3140',
    correctActionId: 'buiten_gebruik_nen',
    box: Object.freeze({ x: 168, y: 408, w: 136, h: 104 }),
    loupeObs: Object.freeze([
      '• Keuring: verlopen!',
      '• Sticker toont 2024',
      '• Stekker nog in wand',
    ]),
    loupeObsFixed: Object.freeze([
      '• Stekker uit stopc. ✓',
      '• Label AFGEKEURD ✓',
      '• Gemeld uitvoerder ✓',
    ]),
    loupeDetail:
      'Inspectie elektrische cirkelzaag: de NEN 3140-keuringssticker is verlopen (geldig tot 2024), maar de machine staat nog aangesloten op de werkbank.',
    actions: Object.freeze([
      Object.freeze({
        id: 'conform',
        label: 'Conform — machine draait nog soepel, dus keuring is bijzaak',
        feedbackTitle: 'NEN 3140-overtreding: elektrisch risico oncontroleerbaar',
        feedbackBody:
          'Elektrisch arbeidsmiddel met een verlopen NEN 3140-keuring mag wettelijk en volgens VCA niet op de bouwplaats worden gebruikt wegens risico op isolatiefouten, kortsluiting en elektrocutie.',
      }),
      Object.freeze({
        id: 'zelf_sticker',
        label: 'Zelf met stift een nieuwe datum op de keuringssticker zetten en doorgaan',
        feedbackTitle: 'Zware V&G-overtreding: keuringssticker vervalsen is verboden',
        feedbackBody:
          'Alleen een gecertificeerde NEN 3140-keurmeester mag na elektrische meting en visuele inspectie een machine goedkeuren. Zelf een datum aanpassen brengt collega’s in direct levensgevaar.',
      }),
      Object.freeze({
        id: 'buiten_gebruik_nen',
        label: 'Stekker direct uitnemen, label AFGEKEURD bevestigen en vervanging regelen',
        feedbackTitle: 'Machine met verlopen NEN 3140 veilig buiten gebruik gesteld',
        feedbackBody:
          'Je haalt direct de spanning van de zaagmachine, hangt een duidelijk AFGEKEURD-label aan het snoer en meldt de machine aan bij de uitvoerder voor herkeuring en een gekeurd vervangend exemplaar.',
      }),
    ]),
  }),
  Object.freeze({
    id: 'pbm',
    number: 7,
    isDefect: true,
    stepId: 'w2_pbm',
    title: 'Collega aan het zagen zonder PBM',
    shortLabel: '7. PBM Zagen',
    loupeTitle: '7. PBM Collega',
    norm: 'Arbo PBM / VCA',
    correctActionId: 'aanspreken_pbm',
    box: Object.freeze({ x: 352, y: 408, w: 136, h: 104 }),
    loupeObs: Object.freeze([
      '• Geen veiligheidsbril',
      '• Geen gehoorbesch.',
      '• Houtsplinters & >85dB',
    ]),
    loupeObsFixed: Object.freeze([
      '• Veiligheidsbril op ✓',
      '• Gehoorbesch. op ✓',
      '• Collega akkoord ✓',
    ]),
    loupeDetail:
      'Inspectie werkgedrag: een collega zaagt balkhout met een afkortzaag (>85 dB en rondvliegende houtsplinters) zonder veiligheidsbril en zonder gehoorbescherming.',
    actions: Object.freeze([
      Object.freeze({
        id: 'conform',
        label: 'Conform — bij een paar zaagsneden zijn bril en gehoorbescherming optioneel',
        feedbackTitle: 'Arbo PBM-overtreding: direct gevaar voor oog- en gehoorschade',
        feedbackBody:
          'Eén enkele houtsplinter veroorzaakt al blijvend oogletsel en zaagmachines overschrijden direct 85 dB(A). Volgens Arbo en VCA zijn oog- en gehoorbescherming altijd verplicht bij machinaal zagen.',
      }),
      Object.freeze({
        id: 'negeren_haast',
        label: 'Even laten afmaken omdat de planning vandaag strak staat',
        feedbackTitle: 'Veiligheid gaat altijd vóór snelheid en planning',
        feedbackBody:
          'Als Allround timmerman (P2-K1-W2) spreek je collega’s direct en overtuigend aan bij onveilig gedrag, óók onder tijdsdruk. Tijdsdruk is nooit een geldige reden om PBM over te slaan.',
      }),
      Object.freeze({
        id: 'aanspreken_pbm',
        label: 'Collega direct en overtuigend aanspreken: werk pauzeren en bril + gehoorbescherming op',
        feedbackTitle: 'Collega effectief aangesproken: PBM direct in gebruik',
        feedbackBody:
          'Je spreekt je collega respectvol maar duidelijk aan op het risico van splinters en gehoorschade. De collega zet direct de veiligheidsbril en gehoorbescherming op voordat hij verder zaagt.',
      }),
    ]),
  }),
  Object.freeze({
    id: 'bouwstroomkast',
    number: 8,
    isDefect: false,
    stepId: null,
    title: 'Geaarde bouwstroomkast (controlepunt)',
    shortLabel: '8. Stroomkast',
    loupeTitle: '8. Stroomkast',
    norm: 'NEN 3140 / VCA',
    correctActionId: 'conform',
    box: Object.freeze({ x: 544, y: 408, w: 150, h: 104 }),
    loupeObs: Object.freeze([
      '• Aardlek 30 mA OK ✓',
      '• Keuring geldig 2027',
      '• Hoog & droog op bok',
    ]),
    loupeObsFixed: Object.freeze([
      '• Gecontroleerd OK ✓',
      '• NEN 3140 geldig ✓',
      '• Geen gebrek aanwezig',
    ]),
    loupeDetail:
      'Controlepunt bouwstroomkast: de gele bouwstroomkast staat droog op een stalen bok, is geaard met 30 mA aardlekschakelaar, heeft een gesloten deksel en een geldige groene NEN 3140-keuring.',
    actions: Object.freeze([
      Object.freeze({
        id: 'conform',
        label: 'Conform — geaarde bouwstroomkast met geldige NEN 3140-keuring is veilig',
        feedbackTitle: 'Correct beoordeeld: bouwstroomkast is conform voorschriften',
        feedbackBody:
          'Scherp gecontroleerd! De bouwstroomkast staat hoog en droog op een bok, is voorzien van een 30 mA aardlekschakelaar en heeft een geldige NEN 3140-sticker. Geen herstel nodig.',
      }),
      Object.freeze({
        id: 'stroom_afsluiten',
        label: 'Kast direct spanningsloos maken en afkeuren omdat hij buiten staat',
        feedbackTitle: 'Onjuiste afkeuring: deze bouwstroomkast is conform!',
        feedbackBody:
          'Een spatwaterdichte (IP44+) bouwstroomkast op een stalen bok met 30 mA aardlek en geldige NEN 3140-keuring is speciaal ontworpen voor buitengebruik. Onnodig uitschakelen legt de hele bouwplaats plat.',
      }),
      Object.freeze({
        id: 'verplaatsen_nat',
        label: 'Kast zonder overleg van de bok halen en plat op de grond zetten',
        feedbackTitle: 'Onjuiste actie: kast hoort juist hoog en droog op de bok',
        feedbackBody:
          'De bouwstroomkast staat nu juist conform VCA en NEN 3140 vrij van grondwater en aanrijdschade op een bok. Verplaatsen op de grond zou juist een onveilige situatie creëren.',
      }),
    ]),
  }),
]);

export function evaluateInspectionPoint(pointId, actionId) {
  const point = INSPECTION_POINTS.find((item) => item.id === pointId);
  if (!point) {
    return {
      ok: false,
      isDefect: false,
      isCompliantConfirm: false,
      stepId: null,
      title: 'Onbekend inspectiepunt',
      body: 'Selecteer een van de acht genummerde inspectiepunten op het bouwplaatspanorama om de inspectieloep te openen.',
      norm: 'KD P2-K1-W2',
    };
  }

  const chosen = point.actions.find((a) => a.id === actionId);
  const isCorrect = actionId === point.correctActionId;

  if (point.isDefect) {
    if (isCorrect && chosen) {
      return {
        ok: true,
        isDefect: true,
        isCompliantConfirm: false,
        stepId: point.stepId,
        title: chosen.feedbackTitle,
        body: chosen.feedbackBody,
        norm: point.norm,
      };
    }
    return {
      ok: false,
      isDefect: true,
      isCompliantConfirm: false,
      stepId: point.stepId,
      title: chosen ? chosen.feedbackTitle : 'Onjuiste beoordeling van kwaliteits- of V&G-gebrek',
      body: chosen
        ? chosen.feedbackBody
        : 'Dit controlepunt bevat een reëel kwaliteits- of veiligheidsgebrek. Benoem de geschonden norm en kies de volledige herstelmaatregel.',
      norm: point.norm,
    };
  }

  if (isCorrect && chosen) {
    return {
      ok: true,
      isDefect: false,
      isCompliantConfirm: true,
      stepId: null,
      title: chosen.feedbackTitle,
      body: chosen.feedbackBody,
      norm: point.norm,
    };
  }

  return {
    ok: false,
    isDefect: false,
    isCompliantConfirm: false,
    stepId: null,
    title: chosen ? chosen.feedbackTitle : 'Onjuiste afkeuring: dit controlepunt is conform!',
    body: chosen
      ? chosen.feedbackBody
      : 'Dit controlepunt voldoet volledig aan de geldende normen en voorschriften. Onterecht afkeuren veroorzaakt onnodige vertraging en faalkosten.',
    norm: point.norm,
  };
}

function renderLoupeZoomGraphic(point, isSolved) {
  if (!point) {
    return (
      `<rect x="756" y="92" width="130" height="130" fill="#F1F5F9"/>` +
      `<circle cx="816" cy="148" r="24" fill="none" stroke="#1B1918" stroke-width="5"/>` +
      `<circle cx="816" cy="148" r="18" fill="#DBEAFE" opacity="0.65"/>` +
      `<line x1="834" y1="166" x2="854" y2="186" stroke="#ED1A3B" stroke-width="7" stroke-linecap="round"/>`
    );
  }

  switch (point.id) {
    case 'rolsteiger':
      return (
        `<rect x="756" y="92" width="130" height="130" fill="#E0F2FE"/>` +
        `<rect x="774" y="138" width="94" height="12" fill="url(#wp-wood-vuren)" stroke="#78350F" stroke-width="1.2"/>` +
        `<line x1="778" y1="100" x2="778" y2="210" stroke="#64748B" stroke-width="4"/>` +
        `<line x1="864" y1="100" x2="864" y2="210" stroke="#64748B" stroke-width="4"/>` +
        (isSolved
          ? `<rect x="776" y="122" width="90" height="16" fill="url(#wp-wood-vuren)" stroke="#16A34A" stroke-width="2"/>` +
            `<circle cx="778" cy="196" r="10" fill="#1B1918"/><rect x="766" y="182" width="14" height="6" rx="2" fill="#16A34A"/>`
          : `<rect x="776" y="122" width="90" height="16" fill="#FEE2E2" fill-opacity="0.55" stroke="#DC2626" stroke-width="2" stroke-dasharray="5 3"/>` +
            `<circle cx="778" cy="196" r="10" fill="#1B1918"/><rect x="784" y="182" width="14" height="6" rx="2" fill="#DC2626"/>`)
      );
    case 'kozijn':
      return (
        `<rect x="756" y="92" width="130" height="130" fill="url(#wp-hatch-masonry)"/>` +
        `<rect x="772" y="114" width="98" height="14" fill="url(#wp-hatch-concrete)" stroke="#475569" stroke-width="1.2"/>` +
        (isSolved
          ? `<path d="M770 112 L872 112 L872 132 L866 132 L866 118 L770 118 Z" fill="#1B1918"/>` +
            `<rect x="784" y="130" width="74" height="78" fill="#BAE6FD" stroke="url(#wp-wood-meranti)" stroke-width="8"/>` +
            `<line x1="780" y1="128" x2="780" y2="210" stroke="#16A34A" stroke-width="2" stroke-dasharray="4 3"/>`
          : `<g transform="rotate(3.5 821 168)">` +
            `<rect x="784" y="130" width="74" height="78" fill="#BAE6FD" stroke="#9A3412" stroke-width="8"/>` +
            `</g>` +
            `<line x1="780" y1="124" x2="780" y2="212" stroke="#DC2626" stroke-width="2.2" stroke-dasharray="4 3"/>` +
            `<path d="M774 114 L868 114" stroke="#DC2626" stroke-width="2.5" stroke-dasharray="5 4"/>`)
      );
    case 'spouw':
      return (
        `<rect x="756" y="92" width="130" height="130" fill="#334155"/>` +
        `<rect x="760" y="106" width="52" height="104" fill="url(#wp-hatch-insulation)" stroke="#CA8A04" stroke-width="1.5"/>` +
        (isSolved
          ? `<rect x="812" y="106" width="70" height="104" fill="url(#wp-hatch-insulation)" stroke="#16A34A" stroke-width="2"/>` +
            `<line x1="812" y1="106" x2="812" y2="210" stroke="#16A34A" stroke-width="2"/>`
          : `<rect x="836" y="106" width="50" height="104" fill="url(#wp-hatch-insulation)" stroke="#CA8A04" stroke-width="1.5"/>` +
            `<rect x="812" y="106" width="24" height="104" fill="#0F172A" stroke="#DC2626" stroke-width="2" stroke-dasharray="4 3"/>` +
            `<path d="M824 126 L824 190" stroke="#38BDF8" stroke-width="2.5" stroke-dasharray="3 3"/>`)
      );
    case 'schroeven':
      return (
        `<rect x="756" y="92" width="130" height="130" fill="url(#wp-wood-vuren)"/>` +
        `<line x1="756" y1="134" x2="886" y2="134" stroke="#92400E" stroke-width="1.5"/>` +
        `<line x1="756" y1="178" x2="886" y2="178" stroke="#92400E" stroke-width="1.5"/>` +
        (isSolved
          ? `<circle cx="798" cy="116" r="8" fill="url(#wp-grad-steel)" stroke="#16A34A" stroke-width="1.8"/>` +
            `<path d="M794 116 H802 M798 112 V120" stroke="#475569" stroke-width="1.5"/>` +
            `<circle cx="844" cy="156" r="8" fill="url(#wp-grad-steel)" stroke="#16A34A" stroke-width="1.8"/>` +
            `<path d="M840 156 H848 M844 152 V160" stroke="#475569" stroke-width="1.5"/>` +
            `<circle cx="798" cy="196" r="8" fill="url(#wp-grad-steel)" stroke="#16A34A" stroke-width="1.8"/>`
          : `<path d="M798 122 L795 162 L801 162 Z" fill="#9A3412" opacity="0.65"/>` +
            `<path d="M844 162 L840 206 L848 206 Z" fill="#9A3412" opacity="0.7"/>` +
            `<circle cx="798" cy="116" r="8" fill="#B45309" stroke="#7C2D12" stroke-width="1.8"/>` +
            `<circle cx="844" cy="156" r="8" fill="#B45309" stroke="#7C2D12" stroke-width="1.8"/>`)
      );
    case 'stelprofiel':
      return (
        `<rect x="756" y="92" width="130" height="130" fill="#E0F2FE"/>` +
        `<rect x="814" y="100" width="14" height="114" fill="url(#wp-wood-vuren-v)" stroke="#78350F" stroke-width="1.2"/>` +
        `<line x1="814" y1="128" x2="770" y2="210" stroke="#92400E" stroke-width="5"/>` +
        `<line x1="828" y1="138" x2="872" y2="210" stroke="#B45309" stroke-width="5"/>` +
        `<rect x="794" y="148" width="54" height="14" rx="4" fill="#FACC15" stroke="#CA8A04" stroke-width="1"/>` +
        `<circle cx="821" cy="155" r="4" fill="#16A34A"/>`
      );
    case 'zaagmachine':
      return (
        `<rect x="756" y="92" width="130" height="130" fill="#F8FAFC"/>` +
        `<rect x="772" y="156" width="98" height="44" rx="6" fill="url(#wp-grad-steel-dark)"/>` +
        `<path d="M796 156 A26 26 0 0 1 848 156 Z" fill="url(#wp-grad-steel)" stroke="#475569" stroke-width="1.5"/>` +
        (isSolved
          ? `<rect x="780" y="110" width="82" height="30" rx="6" fill="#DC2626" stroke="#FFFFFF" stroke-width="1.8"/>` +
            `<path d="M792 125 L804 125 M810 119 L852 119 M810 130 L846 130" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>`
          : `<rect x="784" y="110" width="74" height="34" rx="6" fill="#FEF08A" stroke="#DC2626" stroke-width="2.4"/>` +
            `<path d="M794 122 L848 122 M794 134 L832 134" stroke="#991B1B" stroke-width="3" stroke-linecap="round"/>` +
            `<circle cx="852" cy="116" r="8" fill="#DC2626"/>`)
      );
    case 'pbm':
      return (
        `<rect x="756" y="92" width="130" height="130" fill="#F1F5F9"/>` +
        `<circle cx="821" cy="156" r="30" fill="#F6D5B8" stroke="#C89F7A" stroke-width="1.5"/>` +
        `<path d="M791 144 C794 114, 848 114, 851 144 Z" fill="#EAB308" stroke="#1B1918" stroke-width="1.5"/>` +
        (isSolved
          ? `<rect x="798" y="146" width="20" height="13" rx="4" fill="#38BDF8" fill-opacity="0.7" stroke="#0284C7" stroke-width="2"/>` +
            `<rect x="824" y="146" width="20" height="13" rx="4" fill="#38BDF8" fill-opacity="0.7" stroke="#0284C7" stroke-width="2"/>` +
            `<line x1="818" y1="152" x2="824" y2="152" stroke="#0284C7" stroke-width="2"/>` +
            `<rect x="784" y="144" width="10" height="24" rx="5" fill="#ED1A3B" stroke="#1B1918" stroke-width="1.2"/>` +
            `<rect x="848" y="144" width="10" height="24" rx="5" fill="#ED1A3B" stroke="#1B1918" stroke-width="1.2"/>`
          : `<circle cx="810" cy="154" r="3" fill="#1B1918"/><circle cx="832" cy="154" r="3" fill="#1B1918"/>` +
            `<path d="M774 148 Q782 156 774 164 M868 148 Q860 156 868 164" fill="none" stroke="#DC2626" stroke-width="2.5" stroke-linecap="round"/>` +
            `<path d="M768 142 Q778 156 768 170 M874 142 Q864 156 874 170" fill="none" stroke="#DC2626" stroke-width="2" stroke-linecap="round"/>`)
      );
    case 'bouwstroomkast':
      return (
        `<rect x="756" y="92" width="130" height="130" fill="#E0F2FE"/>` +
        `<line x1="794" y1="178" x2="788" y2="212" stroke="#334155" stroke-width="4"/>` +
        `<line x1="848" y1="178" x2="854" y2="212" stroke="#334155" stroke-width="4"/>` +
        `<rect x="786" y="114" width="70" height="66" rx="6" fill="#FACC15" stroke="#854D0E" stroke-width="2"/>` +
        `<polygon points="822,126 812,146 822,146 816,164 834,140 823,140" fill="#1B1918"/>` +
        `<circle cx="844" cy="128" r="7" fill="#16A34A" stroke="#FFFFFF" stroke-width="1.5"/>`
      );
    default:
      return '';
  }
}

function renderHotspotSceneGraphic(pt, isSolved) {
  switch (pt.id) {
    case 'rolsteiger':
      return (
        `<line x1="46" y1="184" x2="46" y2="352" stroke="#475569" stroke-width="4"/>` +
        `<line x1="142" y1="184" x2="142" y2="352" stroke="#475569" stroke-width="4"/>` +
        `<line x1="46" y1="204" x2="142" y2="204" stroke="#64748B" stroke-width="3"/>` +
        `<line x1="46" y1="224" x2="142" y2="224" stroke="#64748B" stroke-width="2.5"/>` +
        `<line x1="46" y1="264" x2="142" y2="338" stroke="#94A3B8" stroke-width="2.5"/>` +
        `<line x1="142" y1="264" x2="46" y2="338" stroke="#94A3B8" stroke-width="2.5"/>` +
        `<rect x="44" y="254" width="100" height="10" fill="url(#wp-wood-vuren)" stroke="#78350F" stroke-width="1"/>` +
        (isSolved
          ? `<rect x="44" y="242" width="100" height="12" fill="url(#wp-wood-vuren)" stroke="#16A34A" stroke-width="1.6"/>` +
            `<circle cx="46" cy="354" r="7" fill="#1B1918"/><rect x="35" y="346" width="10" height="5" fill="#16A34A"/>` +
            `<circle cx="142" cy="354" r="7" fill="#1B1918"/><rect x="131" y="346" width="10" height="5" fill="#16A34A"/>`
          : `<rect x="44" y="242" width="100" height="12" fill="#FEE2E2" fill-opacity="0.55" stroke="#DC2626" stroke-width="1.6" stroke-dasharray="4 3"/>` +
            `<circle cx="46" cy="354" r="7" fill="#1B1918"/><rect x="52" y="346" width="10" height="5" fill="#DC2626"/>` +
            `<circle cx="142" cy="354" r="7" fill="#1B1918"/><rect x="148" y="346" width="10" height="5" fill="#DC2626"/>`)
      );
    case 'kozijn':
      return (
        `<rect x="224" y="264" width="94" height="10" fill="url(#wp-hatch-concrete)" stroke="#475569" stroke-width="1"/>` +
        (isSolved
          ? `<rect x="222" y="260" width="98" height="4" fill="#1B1918"/>` +
            `<rect x="234" y="274" width="74" height="66" fill="url(#p2w2-glass)" stroke="url(#wp-wood-meranti)" stroke-width="6"/>` +
            `<line x1="271" y1="274" x2="271" y2="340" stroke="#7C2D12" stroke-width="3"/>`
          : `<g transform="rotate(2.6 271 307)">` +
            `<rect x="234" y="274" width="74" height="66" fill="url(#p2w2-glass)" stroke="#9A3412" stroke-width="6"/>` +
            `<line x1="271" y1="274" x2="271" y2="340" stroke="#7C2D12" stroke-width="3"/>` +
            `</g>` +
            `<line x1="230" y1="270" x2="230" y2="342" stroke="#DC2626" stroke-width="2" stroke-dasharray="4 3"/>`)
      );
    case 'spouw':
      return (
        `<rect x="384" y="122" width="114" height="72" rx="4" fill="#1E293B" stroke="#475569" stroke-width="1.2"/>` +
        `<rect x="388" y="126" width="46" height="64" fill="url(#wp-hatch-insulation)" stroke="#CA8A04" stroke-width="1"/>` +
        (isSolved
          ? `<rect x="434" y="126" width="60" height="64" fill="url(#wp-hatch-insulation)" stroke="#16A34A" stroke-width="1.6"/>`
          : `<rect x="454" y="126" width="40" height="64" fill="url(#wp-hatch-insulation)" stroke="#CA8A04" stroke-width="1"/>` +
            `<rect x="434" y="126" width="20" height="64" fill="#0F172A" stroke="#DC2626" stroke-width="1.8" stroke-dasharray="4 2"/>`)
      );
    case 'schroeven':
      return (
        `<rect x="570" y="122" width="118" height="72" rx="4" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.3"/>` +
        `<line x1="570" y1="146" x2="688" y2="146" stroke="#92400E" stroke-width="1"/>` +
        `<line x1="570" y1="170" x2="688" y2="170" stroke="#92400E" stroke-width="1"/>` +
        (isSolved
          ? `<circle cx="598" cy="134" r="3.5" fill="url(#wp-grad-steel)" stroke="#16A34A" stroke-width="1"/>` +
            `<circle cx="656" cy="134" r="3.5" fill="url(#wp-grad-steel)" stroke="#16A34A" stroke-width="1"/>` +
            `<circle cx="598" cy="158" r="3.5" fill="url(#wp-grad-steel)" stroke="#16A34A" stroke-width="1"/>` +
            `<circle cx="656" cy="158" r="3.5" fill="url(#wp-grad-steel)" stroke="#16A34A" stroke-width="1"/>`
          : `<line x1="598" y1="136" x2="598" y2="156" stroke="#9A3412" stroke-width="3" opacity="0.7"/>` +
            `<line x1="656" y1="160" x2="656" y2="184" stroke="#9A3412" stroke-width="3" opacity="0.7"/>` +
            `<circle cx="598" cy="134" r="3.8" fill="#B45309" stroke="#7C2D12" stroke-width="1"/>` +
            `<circle cx="656" cy="158" r="3.8" fill="#B45309" stroke="#7C2D12" stroke-width="1"/>`)
      );
    case 'stelprofiel':
      return (
        `<rect x="622" y="258" width="10" height="84" fill="url(#wp-wood-vuren-v)" stroke="#78350F" stroke-width="1"/>` +
        `<line x1="622" y1="278" x2="586" y2="340" stroke="#92400E" stroke-width="3.5"/>` +
        `<line x1="632" y1="286" x2="672" y2="340" stroke="#B45309" stroke-width="3.5"/>` +
        `<rect x="612" y="294" width="30" height="8" rx="3" fill="#FACC15" stroke="#CA8A04" stroke-width="0.8"/>` +
        `<circle cx="627" cy="298" r="2.5" fill="#16A34A"/>`
      );
    case 'zaagmachine':
      return (
        `<rect x="192" y="454" width="88" height="28" rx="4" fill="url(#wp-wood-betonplex)" stroke="#1B1918" stroke-width="1.2"/>` +
        `<line x1="200" y1="482" x2="200" y2="492" stroke="#334155" stroke-width="4"/>` +
        `<line x1="272" y1="482" x2="272" y2="492" stroke="#334155" stroke-width="4"/>` +
        `<path d="M220 454 A18 18 0 0 1 256 454 Z" fill="url(#wp-grad-steel)" stroke="#475569" stroke-width="1.3"/>` +
        (isSolved
          ? `<rect x="212" y="420" width="52" height="18" rx="4" fill="#DC2626" stroke="#FFFFFF" stroke-width="1.2"/>` +
            `<line x1="220" y1="429" x2="256" y2="429" stroke="#FFFFFF" stroke-width="2.2"/>`
          : `<rect x="218" y="420" width="44" height="20" rx="4" fill="#FEF08A" stroke="#DC2626" stroke-width="1.8"/>` +
            `<circle cx="256" cy="424" r="5" fill="#DC2626"/>`)
      );
    case 'pbm':
      return (
        `<path d="M402 484 C404 456, 436 456, 438 484 Z" fill="#F97316"/>` +
        `<circle cx="420" cy="442" r="14" fill="#F6D5B8" stroke="#C89F7A" stroke-width="1"/>` +
        `<path d="M406 437 C408 422, 432 422, 434 437 Z" fill="#EAB308" stroke="#1B1918" stroke-width="1.1"/>` +
        (isSolved
          ? `<rect x="410" y="439" width="20" height="6" rx="2" fill="#38BDF8" stroke="#0284C7" stroke-width="1.2"/>` +
            `<rect x="403" y="438" width="5" height="11" rx="2" fill="#ED1A3B"/>` +
            `<rect x="432" y="438" width="5" height="11" rx="2" fill="#ED1A3B"/>`
          : `<circle cx="415" cy="442" r="1.6" fill="#1B1918"/><circle cx="425" cy="442" r="1.6" fill="#1B1918"/>` +
            `<path d="M396 436 L402 442 L396 448 M444 436 L438 442 L444 448" fill="none" stroke="#DC2626" stroke-width="2" stroke-linecap="round"/>`)
      );
    case 'bouwstroomkast':
      return (
        `<line x1="600" y1="466" x2="594" y2="486" stroke="#334155" stroke-width="3.5"/>` +
        `<line x1="638" y1="466" x2="644" y2="486" stroke="#334155" stroke-width="3.5"/>` +
        `<rect x="594" y="422" width="50" height="46" rx="5" fill="#FACC15" stroke="#854D0E" stroke-width="1.6"/>` +
        `<polygon points="620,432 613,446 620,446 616,458 628,442 621,442" fill="#1B1918"/>` +
        `<circle cx="636" cy="432" r="5" fill="#16A34A" stroke="#FFFFFF" stroke-width="1.2"/>`
      );
    default:
      return '';
  }
}

function renderSiteSvg(state, engine) {
  const defectsSolved = INSPECTION_POINTS.filter(
    (p) => p.isDefect && state.resolvedPoints[p.id],
  ).length;
  const conformConfirmed = INSPECTION_POINTS.filter(
    (p) => !p.isDefect && state.resolvedPoints[p.id],
  ).length;

  const selectedPoint =
    INSPECTION_POINTS.find((p) => p.id === state.selectedPointId) || null;
  const selectedSolved = selectedPoint ? Boolean(state.resolvedPoints[selectedPoint.id]) : false;

  const hotspotsMarkup = INSPECTION_POINTS.map((pt) => {
    const { x, y, w, h } = pt.box;
    const isSolved = Boolean(state.resolvedPoints[pt.id]);
    const isSelected = state.selectedPointId === pt.id;

    const pillText = isSolved
      ? pt.isDefect
        ? `${pt.number}. Hersteld ✓`
        : `${pt.number}. Conform ✓`
      : pt.shortLabel;
    const pillTone = isSolved ? 'ok' : isSelected ? 'red' : 'dark';
    const badgeFill = isSolved ? '#16A34A' : isSelected ? '#ED1A3B' : '#1B1918';

    const content =
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${isSolved ? '#F0FDF4' : isSelected ? '#FDECEE' : '#FFFFFF'}" fill-opacity="${isSolved ? '0.45' : isSelected ? '0.52' : '0.26'}" stroke="${isSolved ? '#16A34A' : isSelected ? '#ED1A3B' : '#1B1918'}" stroke-width="${isSelected ? 2.4 : 1.4}" stroke-dasharray="${isSolved ? '0' : '5 3'}"/>` +
      renderHotspotSceneGraphic(pt, isSolved) +
      `<circle cx="${x + 16}" cy="${y + 16}" r="12" fill="${badgeFill}" stroke="#FFFFFF" stroke-width="1.6"/>` +
      `<text x="${x + 16}" y="${y + 20}" text-anchor="middle" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">${pt.number}</text>` +
      renderPillLabel({
        x: x + w / 2,
        y: y + h - 14,
        text: pillText,
        tone: pillTone,
        fontSize: 10.5,
        maxWidth: w - 10,
      });

    return renderHitTarget({
      id: `p2w2-spot-${pt.id}`,
      x,
      y,
      width: w,
      height: h,
      minHit: 84,
      active: isSelected,
      done: isSolved,
      disabled: isSolved,
      label: `Controlepunt ${pt.number}: ${pt.title}${isSolved ? ' (afgehandeld)' : ' inspecteren'}`,
      dataAttrs: { 'hotspot-id': pt.id, 'point-id': pt.id },
      content,
    });
  }).join('');

  let targetingLine = '';
  if (selectedPoint) {
    const sx = selectedPoint.box.x + selectedPoint.box.w;
    const sy = selectedPoint.box.y + selectedPoint.box.h / 2;
    targetingLine =
      `<line x1="${sx}" y1="${sy}" x2="736" y2="156" stroke="#ED1A3B" stroke-width="2" stroke-dasharray="6 4"/>` +
      `<circle cx="${sx}" cy="${sy}" r="5" fill="#ED1A3B" stroke="#FFFFFF" stroke-width="1.5"/>`;
  }

  const loupeTitle = selectedPoint ? selectedPoint.loupeTitle : 'Inspectieloep';
  const loupeStatus = !selectedPoint
    ? 'Kies een punt (1-8)'
    : selectedSolved
      ? selectedPoint.isDefect
        ? 'Gebrek hersteld ✓'
        : 'Conform bevestigd ✓'
      : 'Beoordeel norm';
  const loupeStatusTone = !selectedPoint
    ? 'info'
    : selectedSolved
      ? 'ok'
      : 'warn';
  const obsLines = !selectedPoint
    ? ['• Klik of Tab naar punt', '• Zoek 6 gebreken', '• Check 2 OK-punten']
    : selectedSolved
      ? selectedPoint.loupeObsFixed
      : selectedPoint.loupeObs;
  const normText = selectedPoint ? selectedPoint.norm : 'Arbo · NEN · BBL';

  return (
    `<svg viewBox="0 0 920 540" data-testid="game-svg" role="img" aria-label="2-laags bouwplaatspanorama met 8 genummerde kwaliteits- en veiligheidsinspectiepunten en inspectieloep">` +
    `${engine.svgDefs}` +
    `<defs id="wp-p2w2-defs">` +
    `<linearGradient id="p2w2-sky" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#BAE6FD"/><stop offset="100%" stop-color="#F0F9FF"/>` +
    `</linearGradient>` +
    `<linearGradient id="p2w2-ground" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#E7D7C1"/><stop offset="100%" stop-color="#D4BE9E"/>` +
    `</linearGradient>` +
    `<linearGradient id="p2w2-glass" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0%" stop-color="#E0F2FE"/><stop offset="100%" stop-color="#7DD3FC"/>` +
    `</linearGradient>` +
    `<radialGradient id="p2w2-loupe-lens" cx="35%" cy="30%" r="70%">` +
    `<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.45"/><stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<linearGradient id="p2w2-roof" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#B91C1C"/><stop offset="100%" stop-color="#7F1D1D"/>` +
    `</linearGradient>` +
    `<clipPath id="p2w2-loupe-clip"><circle cx="821" cy="156" r="56"/></clipPath>` +
    `</defs>` +
    `<rect x="0" y="0" width="920" height="540" fill="#F1F5F9"/>` +
    `<rect x="12" y="8" width="896" height="38" rx="8" fill="#1B1918" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="12" y="8" width="8" height="38" rx="4" fill="#ED1A3B"/>` +
    `<text x="28" y="31" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="800">V&amp;G- &amp; KWALITEITS-INSPECTIERONDE (P2-K1-W2)</text>` +
    renderPillLabel({
      x: 625,
      y: 27,
      text: `Gebreken: ${defectsSolved} / 6`,
      tone: defectsSolved === 6 ? 'ok' : 'red',
      fontSize: 11,
      maxWidth: 145,
    }) +
    renderPillLabel({
      x: 896,
      y: 27,
      anchor: 'end',
      text: `Conform: ${conformConfirmed} / 2`,
      tone: conformConfirmed === 2 ? 'ok' : 'info',
      fontSize: 11,
      maxWidth: 145,
    }) +
    `<rect x="14" y="54" width="710" height="474" rx="12" fill="url(#p2w2-sky)" stroke="#94A3B8" stroke-width="1.5" filter="url(#wp-shadow-sm)"/>` +
    `<ellipse cx="122" cy="96" rx="42" ry="16" fill="#FFFFFF" opacity="0.8"/>` +
    `<ellipse cx="290" cy="84" rx="34" ry="13" fill="#FFFFFF" opacity="0.75"/>` +
    `<rect x="14" y="368" width="710" height="30" fill="url(#wp-hatch-concrete)" stroke="#64748B" stroke-width="1"/>` +
    `<rect x="14" y="398" width="710" height="130" rx="10" fill="url(#p2w2-ground)"/>` +
    `<polygon points="166,106 446,60 720,106" fill="url(#p2w2-roof)" stroke="#7F1D1D" stroke-width="1.8"/>` +
    `<rect x="176" y="106" width="538" height="266" fill="url(#wp-hatch-masonry)" stroke="#64748B" stroke-width="1.8"/>` +
    `<rect x="176" y="232" width="538" height="14" fill="url(#wp-wood-vuren)" stroke="#78350F" stroke-width="1.2"/>` +
    `<rect x="190" y="114" width="154" height="106" rx="4" fill="#F8FAFC" opacity="0.25"/>` +
    `<rect x="360" y="252" width="170" height="114" rx="4" fill="#334155" opacity="0.18"/>` +
    `<rect x="16" y="398" width="706" height="6" fill="#94A3B8"/>` +
    hotspotsMarkup +
    targetingLine +
    `<rect x="736" y="54" width="170" height="474" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.6" filter="url(#wp-shadow-md)"/>` +
    `<rect x="736" y="54" width="170" height="30" rx="10" fill="#1B1918"/>` +
    `<text x="821" y="73" text-anchor="middle" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">INSPECTIELOEP 4×</text>` +
    `<circle cx="821" cy="156" r="60" fill="#1B1918" stroke="#64748B" stroke-width="3" filter="url(#wp-shadow-sm)"/>` +
    `<g clip-path="url(#p2w2-loupe-clip)">${renderLoupeZoomGraphic(selectedPoint, selectedSolved)}</g>` +
    `<circle cx="821" cy="156" r="56" fill="url(#p2w2-loupe-lens)" stroke="#ED1A3B" stroke-width="2.5"/>` +
    `<line x1="765" y1="156" x2="778" y2="156" stroke="#ED1A3B" stroke-width="1.4" opacity="0.7"/>` +
    `<line x1="864" y1="156" x2="877" y2="156" stroke="#ED1A3B" stroke-width="1.4" opacity="0.7"/>` +
    `<line x1="821" y1="100" x2="821" y2="113" stroke="#ED1A3B" stroke-width="1.4" opacity="0.7"/>` +
    `<line x1="821" y1="199" x2="821" y2="212" stroke="#ED1A3B" stroke-width="1.4" opacity="0.7"/>` +
    renderPillLabel({
      x: 821,
      y: 244,
      text: loupeTitle,
      tone: 'dark',
      fontSize: 10.5,
      maxWidth: 156,
    }) +
    renderPillLabel({
      x: 821,
      y: 280,
      text: loupeStatus,
      tone: loupeStatusTone,
      fontSize: 10,
      maxWidth: 156,
    }) +
    `<text x="746" y="320" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="600">${escapeSvgText(obsLines[0])}</text>` +
    `<text x="746" y="342" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="600">${escapeSvgText(obsLines[1])}</text>` +
    `<text x="746" y="364" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="600">${escapeSvgText(obsLines[2])}</text>` +
    `<rect x="744" y="386" width="154" height="34" rx="8" fill="#DBEAFE" stroke="#93C5FD" stroke-width="1.2"/>` +
    `<text x="821" y="407" text-anchor="middle" fill="#1E3A8A" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">${escapeSvgText(normText)}</text>` +
    `<text x="821" y="456" text-anchor="middle" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="600">Kies norm &amp; actie</text>` +
    `<text x="821" y="478" text-anchor="middle" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="600">in het paneel onder</text>` +
    `</svg>`
  );
}

export function createGame(engine) {
  let stageEl = null;
  let controlsEl = null;

  const createInitialState = () => ({
    selectedPointId: null,
    resolvedPoints: {},
  });

  let state = createInitialState();

  function getNextUnresolvedPoint() {
    return (
      INSPECTION_POINTS.find((pt) => pt.isDefect && !state.resolvedPoints[pt.id]) ||
      INSPECTION_POINTS.find((pt) => !state.resolvedPoints[pt.id]) ||
      null
    );
  }

  function selectPoint(pointId) {
    if (engine.isCompleted()) return;
    const pt = INSPECTION_POINTS.find((item) => item.id === pointId);
    if (!pt || state.resolvedPoints[pt.id]) return;

    state.selectedPointId = pt.id;
    engine.audio.playMeasure();
    engine.setInfo(`Inspectieloep · ${pt.title}`, pt.loupeDetail, pt.norm);
    render();
  }

  function handleActionChoice(pointId, actionId) {
    if (engine.isCompleted()) return;
    if (state.resolvedPoints[pointId]) return;

    const result = evaluateInspectionPoint(pointId, actionId);
    if (!result.ok) {
      engine.recordMistake(result.title, result.body, result.norm);
      render();
      return;
    }

    state.resolvedPoints[pointId] = true;
    state.selectedPointId = null;

    const defectsDone = INSPECTION_POINTS.filter(
      (p) => p.isDefect && state.resolvedPoints[p.id],
    ).length;
    engine.setSubStatus(`Inspectie · ${defectsDone}/6 gebreken hersteld`);

    if (result.isDefect && result.stepId) {
      engine.audio.playWood();
      engine.completeStep(result.stepId, result.title, result.body, result.norm);
    } else {
      engine.audio.playStep();
      engine.setInfo(result.title, result.body, result.norm);
    }

    render();
  }

  function renderControls() {
    if (!controlsEl) return;

    if (engine.isCompleted()) {
      controlsEl.innerHTML =
        `<div class="wp-card" style="padding:12px;">` +
        `<div class="wp-card-title" style="color:var(--wp-ok-fg);">Inspectieronde voltooid ✓</div>` +
        `<p style="margin:6px 0 0;font-size:13.5px;color:var(--wp-ink-muted);">Alle 6 kwaliteits- en veiligheidsgebreken zijn opgespoord en hersteld volgens Arbo, NEN 3140, NEN 2484 en BBL.</p>` +
        `</div>`;
      return;
    }

    const activePoint =
      INSPECTION_POINTS.find((p) => p.id === state.selectedPointId && !state.resolvedPoints[p.id]) ||
      null;

    if (!activePoint) {
      const nextPt = getNextUnresolvedPoint();
      controlsEl.innerHTML =
        `<div class="wp-card" style="padding:12px;">` +
        `<div class="wp-card-title" style="margin-bottom:6px;">Selecteer een controlepunt (1 t/m 8) op de bouwplaats</div>` +
        `<p style="margin:0 0 10px;font-size:13.5px;color:var(--wp-ink-muted);">Klik, tik of gebruik <strong>Tab + Enter</strong> op een genummerd punt in het bouwplaatspanorama om de inspectieloep te openen. Let op: 6 punten bevatten een gebrek en 2 controlepunten zijn conform!</p>` +
        (nextPt
          ? `<button type="button" class="wp-btn wp-btn-primary" data-action="open-next" data-point-id="${escapeHtml(nextPt.id)}">Volgend controlepunt openen (${escapeHtml(nextPt.shortLabel)}) →</button>`
          : '') +
        `</div>`;

      const nextBtn = controlsEl.querySelector('[data-action="open-next"]');
      if (nextBtn) {
        nextBtn.addEventListener('click', () =>
          selectPoint(nextBtn.getAttribute('data-point-id')),
        );
      }
      return;
    }

    const actionButtons = activePoint.actions
      .map(
        (action, idx) =>
          `<button type="button" class="wp-tool-btn" data-action="judge" data-point-id="${escapeHtml(activePoint.id)}" data-choice-id="${escapeHtml(action.id)}" style="min-height:50px;">` +
          `<span><strong>Optie ${String.fromCharCode(65 + idx)}:</strong> ${escapeHtml(action.label)}</span>` +
          `</button>`,
      )
      .join('');

    controlsEl.innerHTML =
      `<div class="wp-card" style="padding:12px;">` +
      `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">` +
      `<div class="wp-card-title" style="margin:0;">Inspectiepunt ${activePoint.number}: ${escapeHtml(activePoint.title)}</div>` +
      `<span class="wp-norm-tag">${escapeHtml(activePoint.norm)}</span>` +
      `</div>` +
      `<p style="margin:0 0 10px;font-size:13.5px;color:var(--wp-ink-muted);">${escapeHtml(activePoint.loupeDetail)}</p>` +
      `<div class="wp-tool-grid" style="grid-template-columns:1fr;">${actionButtons}</div>` +
      `</div>`;

    controlsEl.querySelectorAll('[data-action="judge"]').forEach((btn) => {
      btn.addEventListener('click', () =>
        handleActionChoice(
          btn.getAttribute('data-point-id'),
          btn.getAttribute('data-choice-id'),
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

    stageEl.innerHTML = renderSiteSvg(state, engine);

    stageEl.querySelectorAll('.wp-hit-target').forEach((el) => {
      if (el.getAttribute('aria-disabled') === 'true') return;
      const pointId = el.getAttribute('data-point-id');
      if (pointId) {
        engine.bindHotspot(el, () => selectPoint(pointId));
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
      engine.setSubStatus('Inspectie · 0/6 gebreken hersteld');
      render();
    },
    reset() {
      state = createInitialState();
      engine.setSubStatus('Inspectie · 0/6 gebreken hersteld');
      render();
    },
    getState() {
      return {
        selectedPointId: state.selectedPointId,
        resolvedPoints: { ...state.resolvedPoints },
      };
    },
  };
}
