import { escapeHtml } from '../shared/shell.js';
import {
  escapeSvgText,
  renderHitTarget,
  renderPillLabel,
} from '../shared/svg-workshop.js';

export const GAME_ID = 'p2-k1-w5';

export const STEPS = Object.freeze([
  Object.freeze({
    id: 'doc-hours',
    label: 'Urenbriefjes controleren (25u totaal + 1u meerwerk)',
    level: 'Niv. 3',
    norm: 'Nacalculatie',
  }),
  Object.freeze({
    id: 'doc-materials',
    label: 'Materiaal- & materieelstaat rapporteren (24 m², 3 dz, 6,5u)',
    level: 'Niv. 3',
    norm: 'Dagrapportage',
  }),
  Object.freeze({
    id: 'doc-nearmiss',
    label: 'Bijna-ongeval op steiger verplicht melden + maatregel',
    level: 'Niv. 3',
    norm: 'V&G Bijna-Ongeval',
  }),
  Object.freeze({
    id: 'doc-complaint',
    label: 'Klantnotitie / klacht objectief vastleggen met vervolgactie',
    level: 'Niv. 3',
    norm: 'Klantcommunicatie',
  }),
  Object.freeze({
    id: 'report-progress',
    label: 'Voortgang (85%) & volledig digitaal dagrapport verzenden',
    level: 'Niv. 3',
    norm: 'Dagrapportage',
  }),
  Object.freeze({
    id: 'verbal-briefing',
    label: 'Mondelinge briefing aan uitvoerder (gestructureerd & feitelijk)',
    level: 'Niv. 3',
    norm: 'Mondeling Rapporteren',
  }),
]);

export const SOURCE_DOCS = Object.freeze({
  hours: Object.freeze({
    id: 'hours',
    tabLabel: '1. Urenbriefjes',
    headerTitle: 'BRON 1/4 · URENBRIEFJES PLOEG',
    reportedSlipTotal: 23,
    timesheets: Object.freeze([
      Object.freeze({
        id: 'joris',
        name: 'Joris (BBL Niv. 2)',
        regularHours: 8,
        extraWorkHours: 0,
        task: 'Regelwerk & plinten',
      }),
      Object.freeze({
        id: 'fatima',
        name: 'Fatima (Timmerman)',
        regularHours: 8,
        extraWorkHours: 0,
        task: 'Gipsplaten badkamer',
      }),
      Object.freeze({
        id: 'jij',
        name: 'Jij (Allround Niv. 3)',
        regularHours: 8,
        extraWorkHours: 1,
        task: 'Stelwerk + meerwerk kozijn',
      }),
    ]),
  }),
  materials: Object.freeze({
    id: 'materials',
    tabLabel: '2. Materiaal',
    headerTitle: 'BRON 2/4 · MATERIAAL- & MATERIEELSTAAT',
    boardType: 'groen',
    boardLabel: 'Groene vochtwerende gipsplaat (12,5 mm)',
    gypsumBoardM2: 24,
    screwBoxes: 3,
    equipmentName: 'Gehuurde rolsteiger / hoogwerker',
    startMeterHours: 142.0,
    endMeterHours: 148.5,
    loggedEquipmentHours: 6.5,
  }),
  nearmiss: Object.freeze({
    id: 'nearmiss',
    tabLabel: '3. V&G Foto',
    headerTitle: 'BRON 3/4 · FOTO-NOTITIE BIJNA-ONGEVAL',
    time: '13:40',
    location: 'Rolsteiger 3,2 m hoogte',
    objectDropped: 'Klauwhamer',
    injury: false,
    damage: false,
    mandatoryReport: true,
    cause: 'Ontbrekende kantplank op steigervloer',
    preventiveMeasure: 'Kantplank direct terugplaatsen + gereedschapskoord gebruiken',
  }),
  complaint: Object.freeze({
    id: 'complaint',
    tabLabel: '4. Klantnotitie',
    headerTitle: 'BRON 4/4 · BEWONERSNOTITIE (NR. 14)',
    resident: 'Mevr. De Boer (Woning nr. 14)',
    issues: Object.freeze([
      'Kras op vensterbank in woonkamer',
      'Fijn bouwstof in de hal',
    ]),
    requiredAction:
      'Objectief melden in dagrapport, hal stofarm reinigen (klasse M) en herstel afstemmen via uitvoerder',
  }),
});

function toSafeNumber(value) {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') return Number(value);
  return Number.NaN;
}

export function calculateVerifiedHours(timesheets = SOURCE_DOCS.hours.timesheets) {
  const list = Array.isArray(timesheets) ? timesheets : [];
  let regularSum = 0;
  let extraSum = 0;

  for (const row of list) {
    if (!row || typeof row !== 'object') continue;
    const reg = toSafeNumber(row.regularHours);
    const ext = toSafeNumber(row.extraWorkHours);
    if (Number.isFinite(reg) && reg > 0) regularSum += reg;
    if (Number.isFinite(ext) && ext > 0) extraSum += ext;
  }

  const round1 = (n) => Math.round(n * 10) / 10;
  const regularHours = round1(regularSum);
  const extraWorkHours = round1(extraSum);
  const totalHours = round1(regularHours + extraWorkHours);

  return {
    regularHours,
    extraWorkHours,
    totalHours,
    memberCount: list.length,
  };
}

export function evaluateHoursReport(input) {
  if (typeof input === 'string') {
    switch (input) {
      case 'opt-25-split':
        return {
          ok: true,
          title: 'Urenstaat gecorrigeerd: 25 uur totaal (24u regulier + 1u meerwerk)',
          feedback:
            'Scherp gecontroleerd! Je hebt de optelfout op het handgeschreven urenbriefje (23u) hersteld naar 25 uur én het 1 uur meerwerk kozijn apart gespecificeerd voor correcte nacalculatie en facturatie.',
          normTag: 'Nacalculatie · KD P2-K1-W5',
        };
      case 'opt-23-slip':
        return {
          ok: false,
          title: 'Rekenfout overgenomen: 8 + 8 + 8 + 1 is 25 uur, geen 23 uur',
          feedback:
            'Je hebt het handgeschreven totaal van 23 uur zonder nacontrole overgenomen. Volgens KD P2-K1-W5 controleer je urenstaten altijd op juistheid: 3 × 8 uur regulier plus 1 uur meerwerk is 25 uur totaal.',
          normTag: 'Nacalculatie · Urencontrole',
        };
      case 'opt-24-no-extra':
        return {
          ok: false,
          title: 'Meerwerk vergeten: 1 uur meerwerk kozijn ontbreekt in rapportage',
          feedback:
            'Door alleen 24 reguliere uren te rapporteren en het 1 uur meerwerk kozijn weg te laten, loopt het bedrijf declarabele uren mis en klopt de nacalculatie van het project niet meer.',
          normTag: 'Nacalculatie · Meerwerk',
        };
      case 'opt-25-merged':
        return {
          ok: false,
          title: 'Onjuiste splitsing: meerwerk moet apart worden verantwoord',
          feedback:
            'Alle 25 uur als reguliere uren boeken maakt facturatie van het extra werk onmogelijk. Specificeer altijd duidelijk 24 uur regulier en 1 uur meerwerk (kozijn) in het dagrapport.',
          normTag: 'Dagrapportage · Splitsing',
        };
      default:
        return {
          ok: false,
          title: 'Ongeldige urenrapportage',
          feedback:
            'Controleer de urenbriefjes van Joris, Fatima en jezelf en rapporteer zowel het juiste totaal (25u) als de splitsing in 24u regulier en 1u meerwerk.',
          normTag: 'Nacalculatie · KD P2-K1-W5',
        };
    }
  }

  if (input && typeof input === 'object') {
    const total = toSafeNumber(input.totalHours);
    const regular = toSafeNumber(input.regularHours);
    const extra = toSafeNumber(input.extraWorkHours);
    const corrected = Boolean(input.slipErrorCorrected);

    if (total === 25 && regular === 24 && extra === 1 && corrected) {
      return evaluateHoursReport('opt-25-split');
    }
    if (total === 23) {
      return evaluateHoursReport('opt-23-slip');
    }
    if (total === 25 && extra === 0) {
      return evaluateHoursReport('opt-25-merged');
    }
    if (total === 24 || extra === 0) {
      return evaluateHoursReport('opt-24-no-extra');
    }
  }

  return evaluateHoursReport('');
}

export function evaluateMaterialReport(input) {
  if (typeof input === 'string') {
    switch (input) {
      case 'opt-exact':
        return {
          ok: true,
          title: 'Materiaal- en materieelverbruik nauwkeurig vastgelegd',
          feedback:
            'Exact goed uitgelezen: 24 m² groene vochtwerende gipsplaat, 3 dozen schroeven en 6,5 draaiuren (148,5 − 142,0) op het gehuurde materieel. Zo kloppen voorraadbeheer en huurnacalculatie.',
          normTag: 'Dagrapportage · Materieel',
        };
      case 'opt-wrong-hours-round':
        return {
          ok: false,
          title: 'Onnauwkeurige afronding: urenteller staat op 6,5 uur, niet 6 uur',
          feedback:
            'Het naar beneden afronden van 6,5 naar 6,0 draaiuren geeft een afwijking met de huurfactuur en projectnacalculatie. Rapporteer urenteller-verschillen altijd nauwkeurig (148,5 − 142,0 = 6,5 uur).',
          normTag: 'Nacalculatie · Materieel',
        };
      case 'opt-wrong-meter-total':
        return {
          ok: false,
          title: 'Tellerstand verwisseld met dagverbruik (148,5u vs 6,5u)',
          feedback:
            '148,5 uur is de cumulatieve eindstand van de urenteller, niet het dagverbruik! Trek altijd de beginstand (142,0u) van de eindstand (148,5u) af voor het werkelijke dagverbruik van 6,5 uur.',
          normTag: 'Dagrapportage · Urenteller',
        };
      case 'opt-wrong-material':
        return {
          ok: false,
          title: 'Verkeerd materiaaltype en -aantal genoteerd (wit vs groen / 2 vs 3 dz)',
          feedback:
            'In de badkamer is 24 m² groene vochtwerende gipsplaat (geen standaard wit gips) en 3 dozen schroeven verwerkt. Onjuiste specificatie verstoort de voorraadadministratie en kwaliteitscontrole.',
          normTag: 'Dagrapportage · Materiaal',
        };
      default:
        return {
          ok: false,
          title: 'Onvolledige materiaal- en materieelstaat',
          feedback:
            'Controleer Bron 2 op het klembord: 24 m² groene vochtwerende gipsplaat, 3 dozen schroeven en 6,5 materieeluren (148,5 − 142,0).',
          normTag: 'Dagrapportage · Materieel',
        };
    }
  }

  if (input && typeof input === 'object') {
    const m2 = toSafeNumber(input.gypsumM2);
    const boxes = toSafeNumber(input.screwBoxes);
    const eqHours = toSafeNumber(input.equipmentHours);
    const boardType = typeof input.boardType === 'string' ? input.boardType.trim().toLowerCase() : '';

    if (m2 === 24 && boxes === 3 && Math.abs(eqHours - 6.5) < 1e-6 && boardType === 'groen') {
      return evaluateMaterialReport('opt-exact');
    }
    if (Math.abs(eqHours - 148.5) < 1e-6) {
      return evaluateMaterialReport('opt-wrong-meter-total');
    }
    if (Math.abs(eqHours - 6) < 1e-6) {
      return evaluateMaterialReport('opt-wrong-hours-round');
    }
    return evaluateMaterialReport('opt-wrong-material');
  }

  return evaluateMaterialReport('');
}

export function evaluateNearMissReport(optionId) {
  switch (optionId) {
    case 'report-nearmiss-prevent':
      return {
        ok: true,
        title: 'Bijna-ongeval conform V&G-plicht gemeld inclusief preventieve maatregel',
        feedback:
          'Uitstekend! Een gevallen klauwhamer van 3,2 m zonder letsel of schade is een verplicht te melden bijna-ongeval (VCA & KD Timmeren 2022 p. 17). Met kantplank + gereedschapskoord voorkom je herhaling.',
        normTag: 'V&G Bijna-Ongeval · KD p. 17',
      };
    case 'ignore-no-injury':
      return {
        ok: false,
        title: 'Meldingsplicht geschonden: bijna-ongeval zonder letsel altijd melden!',
        feedback:
          'Volgens KD Timmeren 2022 (p. 17) en VCA moeten bijna-ongevallen ZONDER letsel of schade altijd officieel gemeld worden met oorzaak (ontbrekende kantplank) en maatregel (kantplank + gereedschapskoord) om ernstig hoofdletsel te voorkomen.',
        normTag: 'V&G Bijna-Ongeval · Meldplicht',
      };
    case 'verbal-only-warning':
      return {
        ok: false,
        title: 'Onvoldoende borging: alleen mondeling waarschuwen volstaat niet',
        feedback:
          'Een mondelinge waarschuwing aan een collega wordt niet vastgelegd in het V&G-register van de uitvoerder. Zonder formele bijna-ongevalmelding leren andere ploegen niet van het ontbreken van kantplanken.',
        normTag: 'V&G Registratie · VCA',
      };
    case 'classify-accident':
      return {
        ok: false,
        title: 'Onjuiste afweging: veiligheid hangt niet af van materiële schade',
        feedback:
          'Een vallende hamer van 3,2 m hoogte is een ernstig bijna-ongeval ongeacht of de hamer heel blijft. Meld de situatie altijd officieel met oorzaak en preventieve maatregel aan de uitvoerder.',
        normTag: 'V&G Bijna-Ongeval · Arbo',
      };
    default:
      return {
        ok: false,
        title: 'Geen geldige V&G-melding gekozen',
        feedback:
          'Beoordeel de foto-notitie van het bijna-ongeval (gevallen klauwhamer zonder letsel) en kies de verplichte melding met preventieve maatregel.',
        normTag: 'V&G Bijna-Ongeval',
      };
  }
}

export function evaluateComplaintReport(optionId) {
  switch (optionId) {
    case 'log-objective-followup':
      return {
        ok: true,
        title: 'Bewonersklacht objectief vastgelegd met directe actie en opvolging',
        feedback:
          'Professioneel opgelost: je meldt zowel de kras op de vensterbank als het bouwstof feitelijk in het dagrapport, laat de hal direct stofarm (klasse M) reinigen en stemt het herstel af via de uitvoerder.',
        normTag: 'Klantcommunicatie · KD P2-K1-W5',
      };
    case 'dismiss-normal-dust':
      return {
        ok: false,
        title: 'Onprofessioneel: klantklachten en schademeldingen nooit negeren',
        feedback:
          'Het negeren van een kras op een vensterbank en fijn bouwstof schaadt het vertrouwen van de bewoner en leidt later tot escalatie bij de oplevering. Leg elke klantmelding objectief vast.',
        normTag: 'Klantcommunicatie · Kwaliteit',
      };
    case 'blame-resident':
      return {
        ok: false,
        title: 'Subjectieve reactie: schuld toeschuiven zonder objectief onderzoek',
        feedback:
          'In een professioneel dagrapport rapporteer je objectief en feitelijk zonder de bewoner te beschuldigen. Laat de uitvoerder de schade netjes beoordelen en zorg intussen direct voor een schone hal.',
        normTag: 'Objectief Rapporteren · KD P2-K1-W5',
      };
    case 'promise-free-replace':
      return {
        ok: false,
        title: 'Buiten eigen kaders: geen financiële schadevergoeding toezeggen zonder uitvoerder',
        feedback:
          'Je mag als Allround timmerman wel de hal schoonmaken en empathisch luisteren, maar financiële toezeggingen of vervanging op bedrijfskosten liggen buiten je mandaat en lopen altijd via de uitvoerder.',
        normTag: 'Bevoegdheid & Kaders · KD P2-K1-W5',
      };
    default:
      return {
        ok: false,
        title: 'Geen geldige afhandeling van de klantnotitie',
        feedback:
          'Lees Bron 4 (bewonersnotitie nr. 14) en kies een objectieve rapportage met nette, uitvoerbare vervolgactie binnen je eigen kaders.',
        normTag: 'Klantcommunicatie',
      };
  }
}

export function evaluateProgressReport(optionId) {
  switch (optionId) {
    case 'submit-85-complete':
      return {
        ok: true,
        title: 'Digitaal dagrapport volledig en realistisch (85%) ingediend!',
        feedback:
          'Het dagrapport is compleet verzonden met de werkelijke stand (85%, 17/20 taken gereed) en alle vier gecontroleerde bijlagen (uren, materiaal/materieel, bijna-ongeval en klantnotitie).',
        normTag: 'Dagrapportage · Voortgang',
      };
    case 'submit-100-inflate':
      return {
        ok: false,
        title: 'Onjuiste voortgangsrapportage: stand op 100% zetten geeft verstoring',
        feedback:
          'De werkelijke voortgang is 85% (17 van de 20 taken gereed). Op papier 100% melden misleidt de uitvoerder en zorgt ervoor dat opvolgende disciplines morgen vastlopen op niet-afgerond werk.',
        normTag: 'Voortgang · Realistisch Rapporteren',
      };
    case 'submit-without-vg':
      return {
        ok: false,
        title: 'Onvolledig dagrapport: V&G-incident en klantklacht mogen niet ontbreken',
        feedback:
          'Een geldig uitvoerders-dagrapport bevat naast voortgang en uren altijd alle V&G-meldingen (bijna-ongeval) en klantbijzonderheden zodat de uitvoerder direct kan sturen.',
        normTag: 'Dagrapportage · Volledigheid',
      };
    case 'postpone-friday':
      return {
        ok: false,
        title: 'Te laat rapporteren: dagrapport moet aan het einde van de werkdag weg',
        feedback:
          'Uitstellen tot vrijdag vertraagt de opvolging van het bijna-ongeval, de klacht van woning nr. 14 en de materiaalbehoefte voor morgen. Een dagrapport verstuur je dagelijks op tijd.',
        normTag: 'Dagrapportage · Tijdigheid',
      };
    default:
      return {
        ok: false,
        title: 'Kies een geldige indieningsoptie voor het dagrapport',
        feedback:
          'Verzend het digitale dagrapport met de werkelijke stand van 85% en alle vier geverifieerde onderdelen.',
        normTag: 'Dagrapportage',
      };
  }
}

export function evaluateVerbalBriefing(optionId) {
  switch (optionId) {
    case 'briefing-structured-complete':
      return {
        ok: true,
        title: 'Praktijkexamen voltooid: gestructureerde & feitelijke mondelinge briefing!',
        feedback:
          'Uitstekende eindbriefing aan de uitvoerder! Je meldt helder en feitelijk de stand (85%), 25u incl. 1u meerwerk, 24 m² groene gipsplaat & 6,5u materieel, het bijna-ongeval met genomen maatregel én de bewonersklacht.',
        normTag: 'Mondeling Rapporteren · KD P2-K1-W5',
      };
    case 'briefing-vague-ok':
      return {
        ok: false,
        title: 'Te vaag: uitvoerder mist cruciale cijfers, V&G-melding en klantactie',
        feedback:
          'Met "ging wel lekker, geen bijzonderheden" krijgt de uitvoerder geen zicht op het meerwerk, het bijna-ongeval op de steiger of de klacht op nr. 14. Rapporteer altijd feitelijk en volledig.',
        normTag: 'Mondeling Rapporteren · Volledigheid',
      };
    case 'briefing-only-hours':
      return {
        ok: false,
        title: 'Onvolledige briefing: veiligheid en klantklacht weggelaten',
        feedback:
          'Alleen uren en m² doorgeven laat twee cruciale risico’s buiten beeld: het bijna-ongeval (vallende hamer door ontbrekende kantplank) en de klacht van mevr. De Boer die opvolging vereist.',
        normTag: 'Mondeling Rapporteren · V&G & Klant',
      };
    case 'briefing-emotional-unstructured':
      return {
        ok: false,
        title: 'Niet professioneel: emotioneel klagen zonder feiten en structuur',
        feedback:
          'Een Allround timmerman rapporteert zakelijk, gestructureerd en oplossingsgericht met controleerbare cijfers en maatregelen in plaats van emotioneel te klagen over collega’s of bewoners.',
        normTag: 'Professioneel Rapporteren · KD P2-K1-W5',
      };
    default:
      return {
        ok: false,
        title: 'Geen geldige mondelinge briefing gekozen',
        feedback:
          'Kies de gestructureerde, feitelijke samenvatting waarmee je alle kernpunten uit het dagrapport helder overdraagt aan de uitvoerder.',
        normTag: 'Mondeling Rapporteren',
      };
  }
}

const STEP_SCENARIOS = Object.freeze([
  Object.freeze({
    stepId: 'doc-hours',
    docId: 'hours',
    heading: 'Onderdeel 1/6 · Urenbriefjes controleren (Bron 1)',
    prompt:
      'Controleer op het klembord de uren van Joris (8u), Fatima (8u) en jezelf (8u regulier + 1u meerwerk kozijn). Een collega schreef onderaan 23 uur. Wat vul je in op het digitale dagrapport?',
    evaluator: evaluateHoursReport,
    options: Object.freeze([
      Object.freeze({
        id: 'opt-23-slip',
        label: '23 uur totaal overnemen zoals onderaan op het urenbriefje geschreven staat',
      }),
      Object.freeze({
        id: 'opt-25-split',
        label: 'Optelfout corrigeren naar 25 uur totaal: 24u regulier + 1u meerwerk kozijn apart gespecificeerd',
      }),
      Object.freeze({
        id: 'opt-24-no-extra',
        label: '24 uur regulier invullen en het 1 uur meerwerk kozijn weglaten',
      }),
      Object.freeze({
        id: 'opt-25-merged',
        label: '25 uur als één blok reguliere uren boeken zonder vermelding van meerwerk',
      }),
    ]),
  }),
  Object.freeze({
    stepId: 'doc-materials',
    docId: 'materials',
    heading: 'Onderdeel 2/6 · Materiaal- & materieelstaat (Bron 2)',
    prompt:
      'Lees Bron 2 uit: verwerkt materiaal in de badkamer én het verschil tussen begin- en eindstand op de urenteller (142,0u → 148,5u). Welke registratie klopt?',
    evaluator: evaluateMaterialReport,
    options: Object.freeze([
      Object.freeze({
        id: 'opt-wrong-hours-round',
        label: '24 m² groene gipsplaat, 3 dozen schroeven en materieel naar beneden afronden op 6,0 uur',
      }),
      Object.freeze({
        id: 'opt-wrong-meter-total',
        label: '24 m² groene gipsplaat, 3 dozen schroeven en 148,5 uur gehuurd materieel boeken',
      }),
      Object.freeze({
        id: 'opt-exact',
        label: '24 m² groene vochtwerende gipsplaat, 3 dozen schroeven en 6,5 draaiuren (148,5 − 142,0)',
      }),
      Object.freeze({
        id: 'opt-wrong-material',
        label: '24 m² standaard witte gipsplaat, 2 dozen schroeven en 6,5 draaiuren',
      }),
    ]),
  }),
  Object.freeze({
    stepId: 'doc-nearmiss',
    docId: 'nearmiss',
    heading: 'Onderdeel 3/6 · V&G Bijna-ongeval melden (Bron 3)',
    prompt:
      'Om 13:40 viel een klauwhamer vanaf de rolsteiger (3,2 m) langs Fatima door een ontbrekende kantplank. Er is géén letsel en géén schade. Wat rapporteer je?',
    evaluator: evaluateNearMissReport,
    options: Object.freeze([
      Object.freeze({
        id: 'ignore-no-injury',
        label: 'Niet melden in het dagrapport want er is gelukkig geen letsel en geen materiële schade',
      }),
      Object.freeze({
        id: 'verbal-only-warning',
        label: 'Alleen mondeling tegen de collega op de steiger zeggen om beter op te letten',
      }),
      Object.freeze({
        id: 'report-nearmiss-prevent',
        label: 'Verplicht melden als bijna-ongeval incl. oorzaak (geen kantplank) en maatregel (kantplank + gereedschapskoord)',
      }),
      Object.freeze({
        id: 'classify-accident',
        label: 'Alleen een V&G-melding aanmaken als de klauwhamer of steiger beschadigd blijkt te zijn',
      }),
    ]),
  }),
  Object.freeze({
    stepId: 'doc-complaint',
    docId: 'complaint',
    heading: 'Onderdeel 4/6 · Bewonersnotitie nr. 14 verwerken (Bron 4)',
    prompt:
      'Mevr. De Boer (woning nr. 14) meldt een kras op de vensterbank in de woonkamer en fijn bouwstof in de hal. Hoe verwerk je dit in het dagrapport?',
    evaluator: evaluateComplaintReport,
    options: Object.freeze([
      Object.freeze({
        id: 'dismiss-normal-dust',
        label: 'Niet melden — bouwstof en kleine krasjes horen nu eenmaal bij een renovatie',
      }),
      Object.freeze({
        id: 'blame-resident',
        label: 'Noteren dat de kras er waarschijnlijk al zat en dat de bewoner zelf de hal kan stofzuigen',
      }),
      Object.freeze({
        id: 'promise-free-replace',
        label: 'Zelf direct een gloednieuwe vensterbank op bedrijfskosten beloven zonder overleg met uitvoerder',
      }),
      Object.freeze({
        id: 'log-objective-followup',
        label: 'Klacht objectief melden, hal direct stofarm (klasse M) reinigen en schadeherstel afstemmen via uitvoerder',
      }),
    ]),
  }),
  Object.freeze({
    stepId: 'report-progress',
    docId: null,
    heading: 'Onderdeel 5/6 · Voortgang & verzending dagrapport',
    prompt:
      'Vandaag zijn 17 van de 20 geplande taken afgerond (85%) en alle 4 klembord-bronnen zijn gecontroleerd. Hoe rond je het digitale dagrapport af?',
    evaluator: evaluateProgressReport,
    options: Object.freeze([
      Object.freeze({
        id: 'submit-100-inflate',
        label: 'Voortgang op 100% zetten en de laatste 3 taken morgenochtend stilzwijgend afmaken',
      }),
      Object.freeze({
        id: 'submit-85-complete',
        label: 'Werkelijke stand 85% (17/20 taken) invullen, alle 4 gecontroleerde onderdelen koppelen en vandaag verzenden',
      }),
      Object.freeze({
        id: 'submit-without-vg',
        label: 'Alleen uren en materiaal verzenden; het bijna-ongeval en de klacht eerst weglaten',
      }),
      Object.freeze({
        id: 'postpone-friday',
        label: 'Dagrapport opslaan als concept en pas aan het einde van de week op vrijdag opsturen',
      }),
    ]),
  }),
  Object.freeze({
    stepId: 'verbal-briefing',
    docId: null,
    heading: 'Onderdeel 6/6 · Mondelinge eindbriefing aan uitvoerder',
    prompt:
      'De uitvoerder loopt langs de bouwkeet voor een korte mondelinge overdracht van het dagrapport. Welke briefing past bij een Allround timmerman (Niv. 3)?',
    evaluator: evaluateVerbalBriefing,
    options: Object.freeze([
      Object.freeze({
        id: 'briefing-vague-ok',
        label: '"Ging wel lekker vandaag hoor, we zijn bijna klaar en er waren geen echte bijzonderheden."',
      }),
      Object.freeze({
        id: 'briefing-only-hours',
        label: '"We hebben 25 uur gemaakt en 24 m² gips gezet; de rest lees je volgende week wel."',
      }),
      Object.freeze({
        id: 'briefing-structured-complete',
        label: '"Stand 85% (17/20), 25u incl. 1u meerwerk, 24 m² groen gips & 6,5u materieel; bijna-ongeval opgelost met kantplank + koord, en klacht nr. 14 staat klaar voor opvolging."',
      }),
      Object.freeze({
        id: 'briefing-emotional-unstructured',
        label: '"Joris kan weer niet optellen en mevr. De Boer zeurt over elk stofje, dus kijk zelf maar op de tablet."',
      }),
    ]),
  }),
]);

function renderDocContentSvg(docId, completedSteps) {
  const hoursDone = completedSteps.has('doc-hours');
  const matDone = completedSteps.has('doc-materials');
  const nearDone = completedSteps.has('doc-nearmiss');
  const compDone = completedSteps.has('doc-complaint');

  if (docId === 'hours') {
    const rows = SOURCE_DOCS.hours.timesheets
      .map((r, idx) => {
        const y = 248 + idx * 44;
        const rowBg = idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
        return (
          `<rect x="46" y="${y - 24}" width="518" height="44" fill="${rowBg}" stroke="#E2E5EA" stroke-width="1"/>` +
          `<text x="58" y="${y + 2}" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700">${escapeSvgText(r.name)}</text>` +
          `<text x="234" y="${y + 2}" fill="#475569" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">${escapeSvgText(r.task)}</text>` +
          `<text x="444" y="${y + 2}" text-anchor="end" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">${r.regularHours},0 u</text>` +
          `<text x="552" y="${y + 2}" text-anchor="end" fill="${r.extraWorkHours > 0 ? '#B45309' : '#64748B'}" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">${r.extraWorkHours > 0 ? `+${r.extraWorkHours},0 u MW` : '0,0 u'}</text>`
        );
      })
      .join('');

    return (
      `<rect x="46" y="192" width="518" height="32" fill="#E2E8F0" stroke="#CBD2DC" stroke-width="1"/>` +
      `<line x1="224" y1="192" x2="224" y2="356" stroke="#CBD2DC" stroke-width="1"/>` +
      `<line x1="382" y1="192" x2="382" y2="356" stroke="#CBD2DC" stroke-width="1"/>` +
      `<line x1="460" y1="192" x2="460" y2="356" stroke="#CBD2DC" stroke-width="1"/>` +
      `<text x="58" y="212" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">MEDEWERKER</text>` +
      `<text x="234" y="212" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">WERKZAAMHEDEN</text>` +
      `<text x="444" y="212" text-anchor="end" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">REGULIER</text>` +
      `<text x="552" y="212" text-anchor="end" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">MEERWERK</text>` +
      rows +
      `<rect x="46" y="356" width="518" height="40" fill="${hoursDone ? '#DCFCE7' : '#FEE2E2'}" stroke="${hoursDone ? '#16A34A' : '#DC2626'}" stroke-width="1.5"/>` +
      `<path d="M56 390 Q110 393 170 390" fill="none" stroke="${hoursDone ? '#16A34A' : '#DC2626'}" stroke-width="1.5" stroke-linecap="round"/>` +
      `<text x="58" y="380" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">Handgeschreven totaal briefje:</text>` +
      `<text x="552" y="380" text-anchor="end" fill="${hoursDone ? '#166534' : '#991B1B'}" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">${hoursDone ? 'Gecorrigeerd: 25u (24u + 1u MW) ✓' : '23 uur (! Controleer optelling)'}</text>` +
      `<rect x="46" y="410" width="518" height="86" rx="8" fill="#FFFBEB" stroke="#F59E0B" stroke-width="1.4"/>` +
      `<g class="p2w5-carpenter-pencil" transform="translate(466, 422)">` +
      `<rect x="0" y="0" width="66" height="12" rx="2" fill="#ED1A3B" stroke="#991B1B" stroke-width="1"/>` +
      `<line x1="6" y1="6" x2="60" y2="6" stroke="#FCA5A5" stroke-width="1.2"/>` +
      `<polygon points="66,0 82,6 66,12" fill="#FDE68A" stroke="#B45309" stroke-width="1"/>` +
      `<polygon points="76,3.8 82,6 76,8.2" fill="#1B1918"/>` +
      `</g>` +
      `<text x="62" y="436" fill="#92400E" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">AANDACHTSPUNT NACALCULATIE:</text>` +
      `<text x="62" y="458" fill="#78350F" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">• Controleer de optelling van alle drie de medewerkers (8 + 8 + 8 + 1).</text>` +
      `<text x="62" y="480" fill="#78350F" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">• Houd het 1 uur meerwerk kozijn gescheiden van reguliere uren.</text>`
    );
  }

  if (docId === 'materials') {
    return (
      `<rect x="46" y="192" width="518" height="134" rx="8" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.3"/>` +
      `<text x="62" y="214" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">VERWERKT MATERIAAL VANDAAG (BADKAMER NR. 14)</text>` +
      `<rect x="62" y="228" width="34" height="34" rx="5" fill="#86EFAC" stroke="#15803D" stroke-width="1.5"/>` +
      `<text x="108" y="242" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">Groene vochtwerende gipsplaat (12,5 mm)</text>` +
      `<text x="108" y="261" fill="#475569" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">Geschikt voor natte cel · 8 platen van 3 m²</text>` +
      renderPillLabel({ x: 512, y: 245, text: '24 m²', tone: 'ok', fontSize: 11, maxWidth: 84 }) +
      `<rect x="62" y="280" width="34" height="34" rx="5" fill="#FEF3C7" stroke="#D97706" stroke-width="1.5"/>` +
      `<circle cx="79" cy="297" r="7" fill="url(#wp-grad-steel)" stroke="#64748B" stroke-width="1.2"/>` +
      `<text x="108" y="294" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">Gipsplaatschroeven gefosfateerd (35 mm)</text>` +
      `<text x="108" y="313" fill="#475569" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">Verpakt per doos (1000 stuks)</text>` +
      renderPillLabel({ x: 512, y: 297, text: '3 dozen', tone: 'warn', fontSize: 11, maxWidth: 84 }) +
      `<rect x="46" y="338" width="518" height="158" rx="10" fill="#1B1918" filter="url(#wp-shadow-sm)"/>` +
      `<text x="64" y="362" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">URENTELLER GEHUURD MATERIEEL (HOOGWERKER / STEIGER)</text>` +
      `<rect x="64" y="378" width="144" height="72" rx="8" fill="#0F172A" stroke="#475569" stroke-width="1.4"/>` +
      `<text x="136" y="399" text-anchor="middle" fill="#94A3B8" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">BEGINSTAND 07:30</text>` +
      `<text x="136" y="432" text-anchor="middle" fill="#38BDF8" font-family="monospace" font-size="19" font-weight="800">142,0 u</text>` +
      `<rect x="234" y="378" width="144" height="72" rx="8" fill="#0F172A" stroke="#475569" stroke-width="1.4"/>` +
      `<text x="306" y="399" text-anchor="middle" fill="#94A3B8" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">EINDSTAND 16:00</text>` +
      `<text x="306" y="432" text-anchor="middle" fill="#FACC15" font-family="monospace" font-size="19" font-weight="800">148,5 u</text>` +
      `<rect x="404" y="378" width="144" height="72" rx="8" fill="#0F172A" stroke="${matDone ? '#16A34A' : '#ED1A3B'}" stroke-width="1.8"/>` +
      `<text x="476" y="399" text-anchor="middle" fill="#94A3B8" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">DAGVERBRUIK</text>` +
      `<text x="476" y="432" text-anchor="middle" fill="${matDone ? '#4ADE80' : '#F87171'}" font-family="monospace" font-size="19" font-weight="800">${matDone ? '6,5 u ✓' : '? u'}</text>` +
      `<text x="305" y="478" text-anchor="middle" fill="#CBD5E1" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">Bereken exact het dagverbruik: eindstand minus beginstand (niet afronden).</text>`
    );
  }

  if (docId === 'nearmiss') {
    return (
      `<rect x="46" y="192" width="518" height="222" rx="8" fill="url(#wp-grad-sky)" stroke="#64748B" stroke-width="1.6"/>` +
      `<rect x="46" y="376" width="518" height="38" fill="url(#wp-hatch-concrete)" stroke="#475569" stroke-width="1"/>` +
      `<line x1="98" y1="220" x2="98" y2="376" stroke="#475569" stroke-width="4"/>` +
      `<line x1="274" y1="220" x2="274" y2="376" stroke="#475569" stroke-width="4"/>` +
      `<line x1="98" y1="238" x2="274" y2="238" stroke="#64748B" stroke-width="3"/>` +
      `<line x1="98" y1="276" x2="274" y2="366" stroke="#94A3B8" stroke-width="2.5"/>` +
      `<line x1="274" y1="276" x2="98" y2="366" stroke="#94A3B8" stroke-width="2.5"/>` +
      `<rect x="94" y="272" width="184" height="10" fill="url(#wp-wood-vuren)" stroke="#78350F" stroke-width="1.2"/>` +
      (nearDone
        ? `<rect x="94" y="256" width="184" height="16" fill="url(#wp-wood-vuren)" stroke="#16A34A" stroke-width="2"/>`
        : `<rect x="234" y="256" width="44" height="16" fill="#FEE2E2" fill-opacity="0.7" stroke="#DC2626" stroke-width="2" stroke-dasharray="4 3"/>` +
          `<path d="M276 276 Q312 308 312 360" fill="none" stroke="#DC2626" stroke-width="2.6" stroke-dasharray="5 3" marker-end="url(#wp-arrow-red-end)"/>` +
          `<g transform="translate(296, 304) rotate(32)">` +
          `<rect x="0" y="0" width="24" height="6" rx="2" fill="#B45309"/>` +
          `<rect x="18" y="-7" width="12" height="18" rx="2" fill="url(#wp-grad-steel-dark)"/>` +
          `</g>` +
          `<ellipse cx="312" cy="378" rx="14" ry="5" fill="#DC2626" opacity="0.35"/>`) +
      `<g class="p2w5-worker">` +
      `<rect x="372" y="336" width="28" height="38" rx="6" fill="#F97316" stroke="#9A3412" stroke-width="1.2"/>` +
      `<line x1="372" y1="354" x2="400" y2="354" stroke="#FDE047" stroke-width="3"/>` +
      `<circle cx="386" cy="322" r="12" fill="#F6D5B8" stroke="#C89F7A" stroke-width="1"/>` +
      `<path d="M373 318 C375 305, 397 305, 399 318 Z" fill="#EAB308" stroke="#1B1918" stroke-width="1.1"/>` +
      `</g>` +
      renderPillLabel({
        x: 58,
        y: 212,
        anchor: 'start',
        text: 'FOTO · 13:40 · STEIGER',
        tone: 'dark',
        fontSize: 10,
        maxWidth: 162,
      }) +
      renderPillLabel({
        x: 312,
        y: 238,
        anchor: 'start',
        text: nearDone ? 'Kantplank & koord OK ✓' : 'Kantplank ontbreekt!',
        tone: nearDone ? 'ok' : 'danger',
        fontSize: 10.5,
        maxWidth: 180,
      }) +
      renderPillLabel({
        x: 554,
        y: 394,
        anchor: 'end',
        text: 'Geen letsel · Geen schade',
        tone: 'warn',
        fontSize: 10,
        maxWidth: 180,
      }) +
      `<rect x="46" y="424" width="518" height="72" rx="8" fill="${nearDone ? '#F0FDF4' : '#FEF2F2'}" stroke="${nearDone ? '#16A34A' : '#DC2626'}" stroke-width="1.4"/>` +
      `<text x="62" y="448" fill="${nearDone ? '#166534' : '#991B1B'}" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">V&amp;G-NOTITIE: Klauwhamer viel van 3,2 m naast collega Fatima.</text>` +
      `<text x="62" y="472" fill="#334155" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">Oorzaak: ontbrekende kantplank. Beoordeel meldingsplicht en maatregel!</text>`
    );
  }

  return (
    `<rect x="58" y="196" width="494" height="212" rx="8" fill="#FEFCE8" stroke="#CA8A04" stroke-width="1.5" filter="url(#wp-shadow-sm)"/>` +
    `<line x1="96" y1="196" x2="96" y2="408" stroke="#FCA5A5" stroke-width="1.8"/>` +
    `<line x1="58" y1="248" x2="552" y2="248" stroke="#E5E7EB" stroke-width="1"/>` +
    `<line x1="58" y1="282" x2="552" y2="282" stroke="#E5E7EB" stroke-width="1"/>` +
    `<line x1="58" y1="316" x2="552" y2="316" stroke="#E5E7EB" stroke-width="1"/>` +
    `<line x1="58" y1="350" x2="552" y2="350" stroke="#E5E7EB" stroke-width="1"/>` +
    `<line x1="58" y1="384" x2="552" y2="384" stroke="#E5E7EB" stroke-width="1"/>` +
    `<text x="112" y="224" fill="#854D0E" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">BEWONERSNOTITIE — MEVR. DE BOER (WONING NR. 14)</text>` +
    `<text x="112" y="268" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600">1. Er zit een nieuwe kras op de vensterbank in de woonkamer.</text>` +
    `<text x="112" y="302" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600">2. Er ligt fijn bouwstof in de hele hal na het zagen.</text>` +
    `<text x="112" y="336" fill="#475569" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600">Verzoek bewoonster: netjes oplossen en laten weten wanneer</text>` +
    `<text x="112" y="370" fill="#475569" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600">de vensterbank wordt hersteld. Status: ${compDone ? 'Gemeld &amp; opgepakt ✓' : 'Nog te verwerken'}</text>` +
    `<rect x="58" y="422" width="494" height="74" rx="8" fill="#EFF6FF" stroke="#3B82F6" stroke-width="1.4"/>` +
    `<text x="74" y="446" fill="#1E3A8A" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">RICHTLIJN KLANTKLACHTEN (KD P2-K1-W5):</text>` +
    `<text x="74" y="470" fill="#1E40AF" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">Rapporteer objectief, los schoonmaak direct op, stem herstel af via uitvoerder.</text>`
  );
}

function renderExamSvg(state, engine) {
  const completedSteps = new Set(state.completedSteps);
  const activeStepIdx = Math.min(state.completedSteps.length, STEPS.length - 1);
  const docOrder = ['hours', 'materials', 'nearmiss', 'complaint'];
  const docStepMap = {
    hours: 'doc-hours',
    materials: 'doc-materials',
    nearmiss: 'doc-nearmiss',
    complaint: 'doc-complaint',
  };

  const tabsMarkup = docOrder
    .map((docId, idx) => {
      const doc = SOURCE_DOCS[docId];
      const tx = 30 + idx * 139;
      const isActive = state.activeDocId === docId;
      const isDone = completedSteps.has(docStepMap[docId]);
      const fill = isActive ? '#1B1918' : isDone ? '#DCFCE7' : '#FFFDF9';
      const stroke = isActive ? '#ED1A3B' : isDone ? '#16A34A' : '#CBD2DC';
      const fg1 = isActive ? '#FFFFFF' : '#1B1918';
      const fg2 = isActive ? '#FCA5A5' : isDone ? '#166534' : '#57534E';
      const statusText = isDone ? 'Gecontroleerd ✓' : isActive ? 'Nu geopend' : 'Openen';

      return renderHitTarget({
        id: `doc-tab-${docId}`,
        x: tx,
        y: 52,
        width: 133,
        height: 80,
        minHit: 80,
        active: isActive,
        done: isDone,
        label: `Brondocument openen: ${doc.tabLabel} (${statusText})`,
        dataAttrs: { 'hotspot-id': `doc-${docId}`, 'doc-id': docId },
        content:
          `<rect x="${tx}" y="52" width="133" height="80" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="${isActive ? 2.4 : 1.4}" filter="url(#wp-shadow-sm)"/>` +
          `<text x="${tx + 66.5}" y="82" text-anchor="middle" fill="${fg1}" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">${escapeSvgText(doc.tabLabel)}</text>` +
          `<text x="${tx + 66.5}" y="106" text-anchor="middle" fill="${fg2}" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">${escapeSvgText(statusText)}</text>`,
      });
    })
    .join('');

  const activeDoc = SOURCE_DOCS[state.activeDocId] || SOURCE_DOCS.hours;

  const tabletCardsMeta = [
    { id: 'doc-hours', title: '1. Uren & Meerwerk', doneText: '25u (24u + 1u MW) ✓' },
    { id: 'doc-materials', title: '2. Materiaal & Materieel', doneText: '24 m² · 3 dz · 6,5u ✓' },
    { id: 'doc-nearmiss', title: '3. V&G Bijna-Ongeval', doneText: 'Gemeld + maatregel ✓' },
    { id: 'doc-complaint', title: '4. Bewonersnotitie nr. 14', doneText: 'Objectief vastgelegd ✓' },
    { id: 'report-progress', title: '5. Voortgang & Verzenden', doneText: '85% · Verzonden ✓' },
    { id: 'verbal-briefing', title: '6. Mondelinge Briefing', doneText: 'Uitvoerder gebriefd ✓' },
  ];

  const tabletCardsMarkup = tabletCardsMeta
    .map((card, i) => {
      const rowY = 100 + i * 56;
      const isDone = completedSteps.has(card.id);
      const isCurrent = !engine.isCompleted() && i === activeStepIdx;
      const fill = isDone ? '#DCFCE7' : isCurrent ? '#FDECEE' : '#FFFFFF';
      const stroke = isDone ? '#16A34A' : isCurrent ? '#ED1A3B' : '#CBD2DC';
      const subText = isDone ? card.doneText : isCurrent ? 'Nu invullen' : 'Open';
      const subFg = isDone ? '#166534' : isCurrent ? '#B41028' : '#64748B';
      const iconMarkup = isDone
        ? `<circle cx="868" cy="${rowY + 24}" r="10" fill="#16A34A"/>` +
          `<path d="M863 ${rowY + 24} L867 ${rowY + 28} L874 ${rowY + 20}" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<circle cx="868" cy="${rowY + 24}" r="9" fill="${isCurrent ? '#ED1A3B' : '#E2E5EA'}"/>`;

      return (
        `<rect x="634" y="${rowY}" width="250" height="48" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="${isCurrent ? 2 : 1.3}"/>` +
        `<text x="646" y="${rowY + 18}" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">${escapeSvgText(card.title)}</text>` +
        `<text x="646" y="${rowY + 38}" fill="${subFg}" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="700">${escapeSvgText(subText)}</text>` +
        iconMarkup
      );
    })
    .join('');

  const doneCount = state.completedSteps.length;
  const barFillW = Math.round((246 * doneCount) / STEPS.length);

  return (
    `<svg viewBox="0 0 920 540" data-testid="game-svg" role="img" aria-label="Houten klembord met vier brondocumenten en digitaal uitvoerders-dagrapport voor het praktijkexamen P2-K1-W5">` +
    `${engine.svgDefs}` +
    `<defs id="wp-p2w5-defs">` +
    `<linearGradient id="p2w5-desk" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0%" stop-color="#ECEFF3"/><stop offset="100%" stop-color="#DDE3EC"/>` +
    `</linearGradient>` +
    `<linearGradient id="p2w5-paper" x1="0%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="#FFFDF9"/><stop offset="100%" stop-color="#F8FAFC"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<rect x="0" y="0" width="920" height="540" fill="url(#p2w5-desk)"/>` +
    `<rect x="0" y="0" width="920" height="540" fill="url(#wp-grid-blueprint)" opacity="0.35"/>` +
    `<rect x="14" y="26" width="582" height="500" rx="16" fill="url(#wp-wood-meranti)" stroke="#6B341E" stroke-width="2" filter="url(#wp-shadow-md)"/>` +
    `<polygon points="14,50 14,26 38,26" fill="url(#wp-grad-brass)" opacity="0.85"/>` +
    `<polygon points="596,50 596,26 572,26" fill="url(#wp-grad-brass)" opacity="0.85"/>` +
    `<polygon points="14,502 14,526 38,526" fill="url(#wp-grad-brass)" opacity="0.85"/>` +
    `<polygon points="596,502 596,526 572,526" fill="url(#wp-grad-brass)" opacity="0.85"/>` +
    `<path d="M275 10 Q305 -2 335 10" fill="none" stroke="#475569" stroke-width="3" stroke-linecap="round"/>` +
    `<rect x="212" y="8" width="186" height="36" rx="8" fill="url(#wp-grad-steel)" stroke="#475569" stroke-width="1.5" filter="url(#wp-shadow-sm)"/>` +
    `<line x1="238" y1="40" x2="372" y2="40" stroke="#64748B" stroke-width="1.5"/>` +
    `<circle cx="226" cy="26" r="5" fill="#475569"/><circle cx="384" cy="26" r="5" fill="#475569"/>` +
    `<text x="305" y="30" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">KLEMBORD BRONNEN</text>` +
    tabsMarkup +
    `<rect x="30" y="140" width="550" height="372" rx="10" fill="url(#p2w5-paper)" stroke="#CBD2DC" stroke-width="1.4" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="30" y="140" width="550" height="38" rx="8" fill="#1B1918"/>` +
    `<text x="46" y="164" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">${escapeSvgText(activeDoc.headerTitle)}</text>` +
    `<text x="564" y="164" text-anchor="end" fill="#D6D3D1" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700">Project: Renovatie nr. 14</text>` +
    renderDocContentSvg(state.activeDocId, completedSteps) +
    `<rect x="612" y="14" width="294" height="512" rx="18" fill="#1B1918" stroke="#3F3B38" stroke-width="2" filter="url(#wp-shadow-md)"/>` +
    `<circle cx="759" cy="26" r="3.5" fill="#57534E"/>` +
    `<rect x="729" y="512" width="60" height="5" rx="2.5" fill="#57534E"/>` +
    `<rect x="624" y="38" width="270" height="464" rx="10" fill="#F8FAFC"/>` +
    `<rect x="624" y="38" width="270" height="52" rx="8" fill="#1B1918"/>` +
    `<rect x="624" y="38" width="270" height="5" rx="3" fill="#ED1A3B"/>` +
    `<rect x="858" y="54" width="22" height="10" rx="2" fill="none" stroke="#86EFAC" stroke-width="1.3"/>` +
    `<rect x="860" y="56" width="16" height="6" rx="1" fill="#4ADE80"/>` +
    `<line x1="636" y1="440" x2="882" y2="440" stroke="#E2E5EA" stroke-width="1.2"/>` +
    `<text x="638" y="61" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="12" font-weight="800">DIGITAAL DAGRAPPORT</text>` +
    `<text x="638" y="81" fill="#D6D3D1" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">Praktijkexamen · P2-K1-W5</text>` +
    tabletCardsMarkup +
    `<text x="636" y="458" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">Rapportage-voortgang</text>` +
    `<text x="882" y="458" text-anchor="end" fill="#ED1A3B" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="800">${doneCount} / 6</text>` +
    `<rect x="636" y="468" width="246" height="10" rx="5" fill="#E2E5EA"/>` +
    `<rect x="636" y="468" width="${barFillW}" height="10" rx="5" fill="${doneCount >= 6 ? '#16A34A' : '#ED1A3B'}"/>` +
    `<text x="636" y="494" fill="#475569" font-family="Inter, system-ui, sans-serif" font-size="9.5" font-weight="700">${doneCount >= 6 ? 'Uitvoerder volledig geïnformeerd ✓' : 'Werkstand vandaag: 85% (17/20 taken)'}</text>` +
    `</svg>`
  );
}

export function createGame(engine) {
  let stageEl = null;
  let controlsEl = null;

  const createInitialState = () => ({
    activeDocId: 'hours',
    completedSteps: [],
  });

  let state = createInitialState();

  function openDocument(docId) {
    if (!Object.hasOwn(SOURCE_DOCS, docId)) return;
    state.activeDocId = docId;
    const doc = SOURCE_DOCS[docId];
    engine.audio.playStep();
    engine.setInfo(
      `Klembord geopend: ${doc.tabLabel}`,
      `Je bekijkt nu ${doc.headerTitle}. Controleer alle cijfers, meldingen en details zorgvuldig voordat je het digitale dagrapport invult.`,
      'Broninspectie',
    );
    render();
  }

  function handleStepOption(stepIndex, optionId) {
    if (engine.isCompleted()) return;
    const scenario = STEP_SCENARIOS[stepIndex];
    if (!scenario || state.completedSteps.includes(scenario.stepId)) return;

    const res = scenario.evaluator(optionId);
    if (!res.ok) {
      engine.recordMistake(res.title, res.feedback, res.normTag);
      render();
      return;
    }

    state.completedSteps.push(scenario.stepId);
    const nextScenario = STEP_SCENARIOS[state.completedSteps.length];
    if (nextScenario && nextScenario.docId) {
      state.activeDocId = nextScenario.docId;
    }

    engine.setSubStatus(
      state.completedSteps.length >= STEPS.length
        ? 'Praktijkexamen Dagrapport afgerond ✓'
        : `Examen · Onderdeel ${state.completedSteps.length + 1}/6`,
    );
    engine.completeStep(scenario.stepId, res.title, res.feedback, res.normTag);
    render();
  }

  function renderControls() {
    if (!controlsEl) return;

    const allDone = state.completedSteps.length >= STEPS.length || engine.isCompleted();
    if (allDone) {
      controlsEl.innerHTML =
        `<div class="wp-card" style="padding:12px;">` +
        `<div class="wp-card-title" style="color:var(--wp-ok-fg);">Praktijkexamen P2-K1-W5 voltooid ✓</div>` +
        `<p style="margin:6px 0 0;font-size:13.5px;color:var(--wp-ink-muted);">Het digitale uitvoerders-dagrapport en de mondelinge eindbriefing zijn volledig afgerond. Bekijk hieronder je resultaat en eventuele examencertificaat.</p>` +
        `</div>`;
      return;
    }

    const stepIndex = state.completedSteps.length;
    const scenario = STEP_SCENARIOS[stepIndex];

    const optionBtns = scenario.options
      .map(
        (opt, idx) =>
          `<button type="button" class="wp-tool-btn" data-action="exam-choice" data-step-index="${stepIndex}" data-option-id="${escapeHtml(opt.id)}" style="min-height:50px;">` +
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

    controlsEl.querySelectorAll('[data-action="exam-choice"]').forEach((btn) => {
      btn.addEventListener('click', () =>
        handleStepOption(
          Number(btn.getAttribute('data-step-index')),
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

    stageEl.innerHTML = renderExamSvg(state, engine);

    stageEl.querySelectorAll('.wp-hit-target').forEach((el) => {
      if (el.getAttribute('aria-disabled') === 'true') return;
      const docId = el.getAttribute('data-doc-id');
      if (docId) {
        engine.bindHotspot(el, () => openDocument(docId));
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
      engine.setSubStatus('Examen · Onderdeel 1/6');
      render();
    },
    reset() {
      state = createInitialState();
      engine.setSubStatus('Examen · Onderdeel 1/6');
      render();
    },
    getState() {
      return {
        activeDocId: state.activeDocId,
        completedSteps: [...state.completedSteps],
      };
    },
  };
}
