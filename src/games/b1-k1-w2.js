import {
  escapeSvgText,
  renderHitTarget,
  renderPillLabel,
} from '../shared/svg-workshop.js';

export const GAME_ID = 'b1-k1-w2';

export const STEPS = Object.freeze([
  Object.freeze({
    id: 'laser-keuring',
    label: 'Bouwlaser keuren op keuringsdatum en schade',
    level: 'Niv. 3',
    norm: 'Keuring / Kalibratie',
  }),
  Object.freeze({
    id: 'stramien-ab',
    label: 'Stramienlijnen A en B op bouwramen spannen (3000 mm)',
    level: 'Niv. 2',
    norm: 'Stramien A–B',
  }),
  Object.freeze({
    id: 'stramien-12-geboorten',
    label: 'Stramien 1–2 spannen & geboorten markeren (4000 mm)',
    level: 'Niv. 3',
    norm: 'Geboorten / Referentie',
  }),
  Object.freeze({
    id: 'haaksheid-345',
    label: '3-4-5 steek & diagonaalcontrole afstellen (Δ ≤ 2 mm)',
    level: 'Niv. 2 & 3',
    norm: '3-4-5 Pythagoras',
  }),
  Object.freeze({
    id: 'laserpeil-1000p',
    label: 'Laserontvanger op peilmaat 1000+P uitrichten & aftekenen',
    level: 'Niv. 2 & 3',
    norm: '1000+P Peil (±1 mm)',
  }),
  Object.freeze({
    id: 'afwijking-melden',
    label: 'Controlemeting hoofdpunt MP-01 & afwijking afhandelen',
    level: 'Niv. 3',
    norm: 'KD Meldingsplicht',
  }),
]);

export const PLAN_SPEC = Object.freeze({
  widthMm: 4000,
  depthMm: 3000,
  idealDiagonalMm: 5000,
  maxDiagonalDiffMm: 2,
  initialSkewMm: 20,
  minSkewMm: -30,
  maxSkewMm: 30,
  targetPeilMm: 1000,
  peilToleranceMm: 1,
  initialReceiverMm: 982,
  minReceiverMm: 970,
  maxReceiverMm: 1030,
  benchmarkExpectedMm: 2500,
  benchmarkMeasuredMm: 2514,
});

export const LASERS = Object.freeze([
  Object.freeze({
    id: 'laser-a',
    name: 'Bouwlaser RL-200',
    sticker: 'Keuringsdatum: 04-2023 (VERLOPEN)',
    condition: 'Gebarsten prismaglas na val',
    valid: false,
    norm: 'Keuring / Kalibratie',
    title: 'Afkeur: ongekalibreerde en beschadigde bouwlaser!',
    reason:
      'De RL-200 heeft een verlopen kalibratiedatum (04-2023) en een gebarsten prismaglas. Een ontregelde bouwlaser veroorzaakt systematische hoogte- en peilfouten door het hele bouwwerk.',
  }),
  Object.freeze({
    id: 'laser-b',
    name: 'Bouwlaser RL-350 Pro',
    sticker: 'Gekeurd t/m 11-2026 (±0,5 mm/10 m)',
    condition: 'Behuizing & prisma onbeschadigd',
    valid: true,
    norm: 'Keuring / Kalibratie',
    title: 'Bouwlaser RL-350 Pro goedgekeurd & op statief geplaatst!',
    reason:
      'De kalibratie is actueel (t/m 11-2026), de nauwkeurigheid is ±0,5 mm op 10 m en het optische huis is schadevrij. Nu kunnen we betrouwbaar maatvoeren.',
  }),
]);

export const STRAMIEN_AB_OPTIONS = Object.freeze([
  Object.freeze({
    id: 'kerf-ab-3000',
    label: 'Zaagsneden Stramien A–B (3000 mm h.o.h.)',
    valid: true,
    norm: 'Stramien A–B',
    title: 'Stramienlijnen A en B strak gespannen (3000 mm)!',
    reason:
      'De metseldraad ligt exact in de ingezaagde kerven van de bouwramen op 3000 mm hart-op-hart. Zo blijft de referentielijn terugvindbaar tijdens het graaf- en funderingswerk.',
  }),
  Object.freeze({
    id: 'kerf-buiten-3240',
    label: 'Langs buitenkant bouwplank (3240 mm)',
    valid: false,
    norm: 'Stramien A–B',
    title: 'Onjuiste referentie: niet langs de buitenkant plank!',
    reason:
      'De buitenrand van de bouwplank is geen maatvoeringslijn. Span metseldraad altijd op exact ingemeten zaagsneden of spijkers die het hart van de stramienlijn (3000 mm) aangeven.',
  }),
  Object.freeze({
    id: 'kerf-smal-2800',
    label: 'Binnenste spijkers gebruiken (2800 mm)',
    valid: false,
    norm: 'Stramien A–B',
    title: 'Maatafwijking van 200 mm t.o.v. de tekening!',
    reason:
      'Op de werktekening is de afstand tussen Stramien A en B exact 3000 mm (passend bij de 3-4-5 steek). Met 2800 mm klopt de funderingsmaat niet met het ontwerp.',
  }),
]);

export const STRAMIEN_12_OPTIONS = Object.freeze([
  Object.freeze({
    id: 'stramien-12-geboorten-ok',
    label: 'Stramien 1–2 spannen (4000 mm) & geboorten A1–B2 markeren',
    valid: true,
    norm: 'Geboorten / Referentie',
    title: 'Stramien 1–2 gespannen & 4 geboorten gemarkeerd!',
    reason:
      'De snijpunten A1, A2, B1 en B2 vormen de geboorten (aanzetpunten van het bouwwerk). Controleer nu direct de haaksheid met de 3-4-5 steek en diagonalen!',
  }),
  Object.freeze({
    id: 'oog-inslaan',
    label: 'Hoekpaaltjes op het oog in de bouwput slaan',
    valid: false,
    norm: 'Geboorten / Referentie',
    title: 'Uitzetten op het oog is onnauwkeurig en oncontroleerbaar!',
    reason:
      'Zonder stramienlijnen op bouwramen buiten de bouwput gaan de geboorten (snijpunten A1–B2) verloren bij graafwerk en kun je de haaksheid niet betrouwbaar op diagonalen nameten.',
  }),
  Object.freeze({
    id: 'stramien-3800',
    label: 'Stramien 1–2 op 3800 mm spannen',
    valid: false,
    norm: 'Geboorten / Referentie',
    title: 'Foutieve stramienmaat: tekening geeft 4000 mm aan!',
    reason:
      'De lengtemaat tussen Stramien 1 en 2 is volgens de tekening 4000 mm. Een fout van 200 mm verschuift alle geboorten en laat prefab wandelementen niet meer passen.',
  }),
]);

export const DEVIATION_OPTIONS = Object.freeze([
  Object.freeze({
    id: 'melden-leidinggevende',
    label: 'Direct melden bij direct leidinggevende vóór vervolgwerk',
    valid: true,
    norm: 'KD Meldingsplicht',
    title: 'Afwijking +14 mm correct gemeld aan leidinggevende!',
    reason:
      'Volgens KD B1-K1-W2 geef je afwijkingen van meetgegevens en hoofdpunten (+14 mm bij MP-01, ver buiten ±2 mm) altijd direct door aan je leidinggevende voordat er verder wordt gebouwd.',
  }),
  Object.freeze({
    id: 'zelf-smokkelen',
    label: 'Zelf 14 mm verdelen over de wanden zonder overleg',
    valid: false,
    norm: 'KD Meldingsplicht',
    title: 'Nooit eigenhandig maatverschillen wegsmokkelen!',
    reason:
      'Een afwijking van +14 mm t.o.v. hoofdpunt MP-01 kan erfgrens-, funderings- of prefab-passingsproblemen veroorzaken. Meld dit altijd eerst aan je direct leidinggevende.',
  }),
  Object.freeze({
    id: 'doorwerken-metselaar',
    label: 'Negeren en de metselaar gewoon laten starten',
    valid: false,
    norm: 'Maattolerantie ±2 mm',
    title: 'Afwijking van +14 mm overschrijdt de tolerantie ruim!',
    reason:
      'De toelaatbare maattolerantie bij uitzetten is ±2 mm. Doorwerken met 14 mm afwijking stapelt fouten op door de hele ruwbouw en veroorzaakt hoge faalkosten.',
  }),
]);

export function calculateDiagonals(widthMm, depthMm, skewMm = 0) {
  const w = Number(widthMm);
  const d = Number(depthMm);
  const s = Number.isFinite(Number(skewMm)) ? Number(skewMm) : 0;
  if (!Number.isFinite(w) || !Number.isFinite(d) || w <= 0 || d <= 0) {
    return { d1: 0, d2: 0, d1Exact: 0, d2Exact: 0, diffExact: 0, diffRounded: 0 };
  }
  const d1Exact = Math.hypot(w + s, d);
  const d2Exact = Math.hypot(w - s, d);
  const d1 = Math.round(d1Exact);
  const d2 = Math.round(d2Exact);
  const diffExact = Number(Math.abs(d1Exact - d2Exact).toFixed(1));
  const diffRounded = Math.abs(d1 - d2);
  return { d1, d2, d1Exact, d2Exact, diffExact, diffRounded };
}

export function isWithinDiagonalTolerance(d1, d2, maxDiff = PLAN_SPEC.maxDiagonalDiffMm) {
  const isValidNumberInput = (val) =>
    val !== null &&
    val !== undefined &&
    typeof val !== 'boolean' &&
    typeof val !== 'object' &&
    !(typeof val === 'string' && val.trim() === '');
  if (!isValidNumberInput(d1) || !isValidNumberInput(d2) || !isValidNumberInput(maxDiff)) {
    return false;
  }
  const a = Number(d1);
  const b = Number(d2);
  const tol = Number(maxDiff);
  if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(tol) || a <= 0 || b <= 0 || tol < 0) {
    return false;
  }
  return Math.abs(a - b) <= tol;
}

export function evaluateLaserSelection(laserId) {
  const found = LASERS.find((item) => item.id === laserId);
  if (!found) {
    return {
      valid: false,
      laserId: String(laserId ?? ''),
      norm: 'Keuring / Kalibratie',
      title: 'Kies een bouwlaser om te keuren',
      reason:
        'Controleer beide bouwlasers op kalibratiedatum en schade aan het prismaglas voordat je met de maatvoering start.',
    };
  }
  return {
    valid: found.valid,
    laserId: found.id,
    norm: found.norm,
    title: found.title,
    reason: found.reason,
  };
}

export function evaluateStramienChoice(stepId, optionId) {
  let catalog = null;
  if (stepId === 'stramien-ab') {
    catalog = STRAMIEN_AB_OPTIONS;
  } else if (stepId === 'stramien-12-geboorten') {
    catalog = STRAMIEN_12_OPTIONS;
  }
  if (!catalog) {
    return {
      valid: false,
      stepId: String(stepId ?? ''),
      optionId: String(optionId ?? ''),
      norm: 'Stramien & Maatvoering',
      title: 'Onbekende uitzetstap',
      reason:
        'Kies een geldige maatvoeringsstap (Stramien A–B of Stramien 1–2 & geboorten) om het uitzetraam volgens tekening en norm op te zetten.',
    };
  }
  const found = catalog.find((opt) => opt.id === optionId);
  if (!found) {
    return {
      valid: false,
      stepId: String(stepId ?? ''),
      optionId: String(optionId ?? ''),
      norm: 'Maatvoering',
      title: 'Onbekende maatvoeringsoptie',
      reason:
        'Selecteer een geldige optie om de stramienlijnen volgens de tekening op de uitzetramen te spannen en de geboorten te markeren.',
    };
  }
  return {
    valid: found.valid,
    stepId,
    optionId: found.id,
    norm: found.norm,
    title: found.title,
    reason: found.reason,
  };
}

export function evaluatePeilReceiver(
  heightMm,
  targetMm = PLAN_SPEC.targetPeilMm,
  toleranceMm = PLAN_SPEC.peilToleranceMm,
) {
  const h = Number.isFinite(Number(heightMm)) ? Math.round(Number(heightMm)) : PLAN_SPEC.initialReceiverMm;
  const target = Number.isFinite(Number(targetMm)) ? Number(targetMm) : PLAN_SPEC.targetPeilMm;
  const tol = Number.isFinite(Number(toleranceMm)) ? Math.max(0, Number(toleranceMm)) : PLAN_SPEC.peilToleranceMm;
  const diffMm = h - target;
  const ok = Math.abs(diffMm) <= tol;
  const direction = ok ? 'level' : diffMm < 0 ? 'up' : 'down';
  const lcdLabel = ok ? 'OP PEIL ✓' : diffMm < 0 ? 'TE LAAG ▲' : 'TE HOOG ▼';

  if (ok) {
    return {
      heightMm: h,
      targetMm: target,
      diffMm,
      direction,
      ok: true,
      lcdLabel,
      norm: '1000+P Peil (±1 mm)',
      title: `Peilmaat 1000+P exact afgetekend (${h} mm)!`,
      reason:
        'De laserontvanger geeft een doorlopende pieptoon binnen ±1 mm van 1000+P. Met het potloodmerk en het peildriehoekje (▽) op de referentiepaal hebben alle onderaannemers hetzelfde hoogteniveau.',
    };
  }

  const deltaDesc = diffMm < 0 ? `${Math.abs(diffMm)} mm te laag` : `${diffMm} mm te hoog`;
  return {
    heightMm: h,
    targetMm: target,
    diffMm,
    direction,
    ok: false,
    lcdLabel,
    norm: '1000+P Peil (±1 mm)',
    title: `Ontvanger staat nog ${deltaDesc}!`,
    reason: `De laserontvanger staat op ${h} mm (${deltaDesc} t.o.v. 1000+P). Schuif de ontvanger langs de peilpaal tot de afwijking binnen ±1 mm valt voordat je het peilmerk aftekent.`,
  };
}

export function evaluateDeviationAction(optionId) {
  const found = DEVIATION_OPTIONS.find((opt) => opt.id === optionId);
  if (!found) {
    return {
      valid: false,
      optionId: String(optionId ?? ''),
      norm: 'KD Meldingsplicht',
      title: 'Kies een afhandelingsactie',
      reason:
        'Bepaal hoe je de geconstateerde maatafwijking van +14 mm bij hoofdpunt MP-01 volgens KD B1-K1-W2 professioneel afhandelt.',
    };
  }
  return {
    valid: found.valid,
    optionId: found.id,
    norm: found.norm,
    title: found.title,
    reason: found.reason,
  };
}

function getCurrentStepIndex(engine) {
  for (let i = 0; i < STEPS.length; i += 1) {
    if (!engine.isStepDone(STEPS[i].id)) return i;
  }
  return STEPS.length;
}

function renderBatterBoard(x, y, horizontal) {
  if (horizontal) {
    return (
      `<rect x="${x}" y="${y}" width="52" height="11" rx="2" fill="url(#wp-wood-vuren)" stroke="#92400E" stroke-width="1.2"/>` +
      `<rect x="${x + 4}" y="${y - 4}" width="6" height="19" rx="1" fill="#78350F"/>` +
      `<rect x="${x + 42}" y="${y - 4}" width="6" height="19" rx="1" fill="#78350F"/>`
    );
  }
  return (
    `<rect x="${x}" y="${y}" width="11" height="52" rx="2" fill="url(#wp-wood-vuren-v)" stroke="#92400E" stroke-width="1.2"/>` +
    `<rect x="${x - 4}" y="${y + 4}" width="19" height="6" rx="1" fill="#78350F"/>` +
    `<rect x="${x - 4}" y="${y + 42}" width="19" height="6" rx="1" fill="#78350F"/>`
  );
}

function renderRightPanelStep1(state) {
  const laserAContent =
    `<rect x="598" y="104" width="282" height="184" rx="10" fill="${state.laserErrorId === 'laser-a' ? '#FEF2F2' : '#FFFFFF'}" stroke="${state.laserErrorId === 'laser-a' ? '#ED1A3B' : '#CBD2DC'}" stroke-width="${state.laserErrorId === 'laser-a' ? 2.4 : 1.5}" filter="url(#wp-shadow-sm)"/>` +
    `<text x="739" y="126" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">Optie A · Bouwlaser RL-200</text>` +
    // RL-200 artwork (y=142..244)
    `<rect x="688" y="176" width="102" height="62" rx="8" fill="#D97706" stroke="#92400E" stroke-width="1.6"/>` +
    `<rect x="704" y="146" width="70" height="32" rx="4" fill="#1E293B" stroke="#0F172A" stroke-width="1.5"/>` +
    `<rect x="716" y="152" width="46" height="20" rx="2" fill="#BAE6FD" opacity="0.8"/>` +
    `<path d="M724 152 L738 164 L732 172 M748 152 L738 164 L754 172" fill="none" stroke="#DC2626" stroke-width="2.2"/>` +
    `<rect x="700" y="190" width="38" height="22" rx="3" fill="#FEE2E2" stroke="#DC2626" stroke-width="1.5"/>` +
    `<path d="M710 196 L728 206 M728 196 L710 206" stroke="#DC2626" stroke-width="2.2" stroke-linecap="round"/>` +
    `<circle cx="764" cy="204" r="10" fill="#1B1918"/>` +
    `<circle cx="764" cy="204" r="4" fill="#ED1A3B"/>` +
    renderPillLabel({
      x: 739,
      y: 266,
      text: 'Keuring 04-2023 · Prisma gebarsten',
      tone: 'danger',
      fontSize: 10.5,
      maxWidth: 264,
    });

  const laserBContent =
    `<rect x="598" y="308" width="282" height="184" rx="10" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.5" filter="url(#wp-shadow-sm)"/>` +
    `<text x="739" y="330" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">Optie B · Bouwlaser RL-350 Pro</text>` +
    // RL-350 Pro artwork (y=346..448)
    `<rect x="684" y="378" width="110" height="64" rx="8" fill="#ED1A3B" stroke="#9F1239" stroke-width="1.6"/>` +
    `<rect x="702" y="348" width="74" height="32" rx="4" fill="#1B1918" stroke="#3F3B38" stroke-width="1.5"/>` +
    `<rect x="714" y="354" width="50" height="20" rx="2" fill="#E0F2FE" opacity="0.9"/>` +
    `<circle cx="739" cy="364" r="5" fill="#ED1A3B" filter="url(#wp-glow-red)"/>` +
    `<rect x="698" y="392" width="40" height="22" rx="3" fill="#DCFCE7" stroke="#16A34A" stroke-width="1.5"/>` +
    `<path d="M708 403 L715 410 L728 396" fill="none" stroke="#15803D" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<circle cx="766" cy="406" r="10" fill="#1B1918"/>` +
    `<circle cx="766" cy="406" r="4" fill="#16A34A"/>` +
    renderPillLabel({
      x: 739,
      y: 470,
      text: 'Gekeurd t/m 11-2026 · ±0,5 mm/10 m',
      tone: 'ok',
      fontSize: 10.5,
      maxWidth: 264,
    });

  return (
    renderHitTarget({
      id: 'w2-hs-laser-a',
      x: 598,
      y: 104,
      width: 282,
      height: 184,
      label: 'Bouwlaser RL-200 kiezen (keuringsdatum 04-2023 verlopen, gebarsten prisma)',
      minHit: 80,
      content: laserAContent,
      dataAttrs: { 'w2-action': 'laser', 'w2-id': 'laser-a' },
    }) +
    renderHitTarget({
      id: 'w2-hs-laser-b',
      x: 598,
      y: 308,
      width: 282,
      height: 184,
      label: 'Bouwlaser RL-350 Pro kiezen (gekeurd tot 11-2026, onbeschadigd)',
      minHit: 80,
      content: laserBContent,
      dataAttrs: { 'w2-action': 'laser', 'w2-id': 'laser-b' },
    })
  );
}

function renderRightPanelLaserLab(state, stepIndex) {
  const peil = evaluatePeilReceiver(state.receiverMm);
  const peilDone = stepIndex > 4;
  const peilActive = stepIndex === 4;
  const laserPlaneY = 248;
  const receiverY = Math.max(144, Math.min(352, laserPlaneY - (state.receiverMm - PLAN_SPEC.targetPeilMm) * 2.2));
  const chevronPath =
    peil.direction === 'up'
      ? `<polygon points="818,166 842,202 794,202" fill="#D97706" stroke="#92400E" stroke-width="1.5"/>`
      : peil.direction === 'down'
        ? `<polygon points="818,208 842,172 794,172" fill="#D97706" stroke="#92400E" stroke-width="1.5"/>`
        : `<line x1="786" y1="188" x2="850" y2="188" stroke="#16A34A" stroke-width="5" stroke-linecap="round"/>` +
          `<circle cx="818" cy="188" r="10" fill="#16A34A" filter="url(#wp-glow-ok)"/>`;

  const stakeTicks = [];
  for (let i = 0; i <= 14; i += 1) {
    const ty = 136 + i * 20;
    const isRef = ty === 248 || Math.abs(ty - 248) < 10;
    stakeTicks.push(
      `<line x1="704" y1="${ty}" x2="${isRef ? 726 : 716}" y2="${ty}" stroke="#78350F" stroke-width="${isRef ? 1.8 : 1}"/>`,
    );
  }

  const peilMarkSvg = peilDone
    ? `<g>` +
      `<line x1="696" y1="${laserPlaneY}" x2="736" y2="${laserPlaneY}" stroke="#1B1918" stroke-width="2.2"/>` +
      `<polygon points="716,${laserPlaneY} 708,${laserPlaneY - 12} 724,${laserPlaneY - 12}" fill="none" stroke="#1B1918" stroke-width="1.8"/>` +
      `</g>`
    : '';

  const peilStakeContent =
    `<rect x="702" y="114" width="28" height="328" rx="3" fill="url(#wp-wood-vuren-v)" stroke="#92400E" stroke-width="1.5"/>` +
    stakeTicks.join('') +
    peilMarkSvg +
    // Sliding laser receiver
    `<g id="w2-svg-receiver" transform="translate(0, ${(receiverY - laserPlaneY).toFixed(1)})">` +
    `<rect x="692" y="${laserPlaneY - 22}" width="48" height="44" rx="6" fill="#1B1918" stroke="${peil.ok ? '#16A34A' : '#ED1A3B'}" stroke-width="2" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="699" y="${laserPlaneY - 14}" width="34" height="14" rx="2" fill="${peil.ok ? '#DCFCE7' : '#FEF3C7'}"/>` +
    `<line x1="692" y1="${laserPlaneY}" x2="740" y2="${laserPlaneY}" stroke="#FACC15" stroke-width="1.5" stroke-dasharray="3 2"/>` +
    `<circle cx="716" cy="${laserPlaneY + 12}" r="4" fill="${peil.ok ? '#16A34A' : '#D97706'}"/>` +
    `</g>`;

  const stakeMarkup = peilActive
    ? renderHitTarget({
        id: 'w2-hs-peilpaal',
        x: 682,
        y: 124,
        width: 80,
        height: 292,
        label: 'Peilmerk 1000+P aftekenen op referentiepaal',
        active: peil.ok,
        minHit: 80,
        content: peilStakeContent,
        dataAttrs: { 'w2-action': 'confirm-peil' },
      })
    : peilStakeContent;

  const footerText = peilDone
    ? 'Peilmerk 1000+P afgetekend ✓'
    : peilActive
      ? peil.ok
        ? 'Op peil ✓ — klik aftekenen'
        : 'Schuif ontvanger naar 1000+P'
      : 'RL-350 Pro gekeurd · gereed';
  const footerTone = peilDone || (peilActive && peil.ok) ? 'ok' : peilActive ? 'warn' : 'info';

  return (
    // Ground line
    `<rect x="594" y="426" width="290" height="24" rx="4" fill="url(#wp-hatch-concrete)" stroke="#64748B" stroke-width="1.2"/>` +
    // Tripod + RL-350 Pro rotating laser
    `<line x1="636" y1="292" x2="606" y2="432" stroke="#D97706" stroke-width="4.5" stroke-linecap="round"/>` +
    `<line x1="636" y1="292" x2="664" y2="432" stroke="#D97706" stroke-width="4.5" stroke-linecap="round"/>` +
    `<line x1="636" y1="292" x2="636" y2="430" stroke="#92400E" stroke-width="3.5" stroke-linecap="round"/>` +
    `<rect x="616" y="286" width="40" height="10" rx="2" fill="#1B1918"/>` +
    `<rect x="616" y="254" width="40" height="32" rx="5" fill="#ED1A3B" stroke="#9F1239" stroke-width="1.4"/>` +
    `<rect x="622" y="236" width="28" height="18" rx="3" fill="#1B1918"/>` +
    `<circle cx="636" cy="${laserPlaneY}" r="4.5" fill="#ED1A3B" filter="url(#wp-glow-red)"/>` +
    // Glowing horizontal red laser plane
    `<line x1="640" y1="${laserPlaneY}" x2="744" y2="${laserPlaneY}" stroke="#ED1A3B" stroke-width="2.6" filter="url(#wp-glow-red)" class="w2-laser-beam"/>` +
    `<line x1="640" y1="${laserPlaneY}" x2="744" y2="${laserPlaneY}" stroke="#FFFFFF" stroke-width="0.9" opacity="0.7"/>` +
    // Reference stake & receiver
    stakeMarkup +
    // Magnified Digital LCD HUD
    `<rect x="754" y="116" width="128" height="202" rx="10" fill="#1B1918" stroke="#3F3B38" stroke-width="1.6" filter="url(#wp-shadow-sm)"/>` +
    `<text x="818" y="138" text-anchor="middle" fill="#D6D3D1" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800" letter-spacing="0.05em">ONTVANGER LCD</text>` +
    `<rect x="766" y="152" width="104" height="154" rx="6" fill="${peil.ok ? '#ECFDF5' : '#FEFCE8'}" stroke="${peil.ok ? '#16A34A' : '#CA8A04'}" stroke-width="1.5"/>` +
    chevronPath +
    `<text id="w2-svg-lcd-status" x="818" y="242" text-anchor="middle" fill="${peil.ok ? '#15803D' : '#92400E'}" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">${escapeSvgText(peil.lcdLabel)}</text>` +
    `<text id="w2-svg-lcd-mm" x="818" y="269" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="13" font-weight="800" style="font-variant-numeric:tabular-nums">${escapeSvgText(`${state.receiverMm} mm`)}</text>` +
    `<text x="818" y="294" text-anchor="middle" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700">Doel: 1000+P</text>` +
    renderPillLabel({
      x: 739,
      y: 482,
      text: footerText,
      tone: footerTone,
      fontSize: 10.5,
      maxWidth: 280,
    })
  );
}

function renderW2Svg(state, engine) {
  const stepIndex = getCurrentStepIndex(engine);
  const abDone = engine.isStepDone('stramien-ab');
  const s12Done = engine.isStepDone('stramien-12-geboorten');
  const sqDone = engine.isStepDone('haaksheid-345');
  const showDeviation = stepIndex >= 5;

  const diag = calculateDiagonals(PLAN_SPEC.widthMm, PLAN_SPEC.depthMm, state.skewMm);
  const isSquare = isWithinDiagonalTolerance(diag.d1, diag.d2, PLAN_SPEC.maxDiagonalDiffMm);
  const visualSkew = Number((state.skewMm * 1.1).toFixed(1));

  // Stramien geometry (4:3:5 exact ratio: 272px × 204px → 340px)
  const x1Top = 158;
  const x2Top = 430;
  const x1Bot = Number((x1Top + visualSkew).toFixed(1));
  const x2Bot = Number((x2Top + visualSkew).toFixed(1));
  const yA = 165;
  const yB = 369;

  // Interactive batter-board hotspots when Step 2 or Step 3 is active
  const leftBoardHotspot =
    stepIndex === 1
      ? renderHitTarget({
          id: 'w2-hs-ab',
          x: 72,
          y: 130,
          width: 80,
          height: 274,
          label: 'Stramienlijnen A en B op 3000 mm spannen',
          active: true,
          minHit: 80,
          content:
            renderBatterBoard(90, 140, false) +
            renderBatterBoard(90, 344, false) +
            `<line x1="96" y1="${yA}" x2="496" y2="${yA}" stroke="#F97316" stroke-width="2" stroke-dasharray="6 4" opacity="0.55"/>` +
            `<line x1="96" y1="${yB}" x2="496" y2="${yB}" stroke="#F97316" stroke-width="2" stroke-dasharray="6 4" opacity="0.55"/>`,
          dataAttrs: { 'w2-action': 'stramien-ab', 'w2-id': 'kerf-ab-3000' },
        })
      : renderBatterBoard(90, 140, false) + renderBatterBoard(90, 344, false);

  const topBoardHotspot =
    stepIndex === 2
      ? renderHitTarget({
          id: 'w2-hs-12',
          x: 126,
          y: 124,
          width: 336,
          height: 80,
          label: 'Stramienlijnen 1 en 2 op 4000 mm spannen en geboorten markeren',
          active: true,
          minHit: 80,
          content:
            renderBatterBoard(132, 130, true) +
            renderBatterBoard(404, 130, true) +
            `<line x1="${x1Top}" y1="136" x2="${x1Top}" y2="416" stroke="#F97316" stroke-width="2" stroke-dasharray="6 4" opacity="0.55"/>` +
            `<line x1="${x2Top}" y1="136" x2="${x2Top}" y2="416" stroke="#F97316" stroke-width="2" stroke-dasharray="6 4" opacity="0.55"/>`,
          dataAttrs: { 'w2-action': 'stramien-12', 'w2-id': 'stramien-12-geboorten-ok' },
        })
      : renderBatterBoard(132, 130, true) + renderBatterBoard(404, 130, true);

  // Corner confirm hotspot during Step 4
  const squareConfirmHotspot =
    stepIndex === 3
      ? renderHitTarget({
          id: 'w2-hs-square',
          x: 118,
          y: 125,
          width: 84,
          height: 84,
          label: 'Haaksheid bevestigen en spijkerpunt vastzetten',
          active: isSquare,
          minHit: 80,
          content: `<circle cx="${x1Top}" cy="${yA}" r="12" fill="${isSquare ? '#16A34A' : '#D97706'}" opacity="0.22"/>`,
          dataAttrs: { 'w2-action': 'confirm-square' },
        })
      : '';

  const abStrings = abDone
    ? `<line x1="94" y1="${yA}" x2="496" y2="${yA}" stroke="#F97316" stroke-width="2.4"/>` +
      `<line x1="94" y1="${yB}" x2="496" y2="${yB}" stroke="#F97316" stroke-width="2.4"/>` +
      `<circle cx="96" cy="${yA}" r="3.5" fill="url(#wp-grad-brass)" stroke="#78350F" stroke-width="1"/>` +
      `<circle cx="494" cy="${yA}" r="3.5" fill="url(#wp-grad-brass)" stroke="#78350F" stroke-width="1"/>` +
      `<circle cx="96" cy="${yB}" r="3.5" fill="url(#wp-grad-brass)" stroke="#78350F" stroke-width="1"/>` +
      `<circle cx="494" cy="${yB}" r="3.5" fill="url(#wp-grad-brass)" stroke="#78350F" stroke-width="1"/>`
    : '';

  const s12Strings = s12Done
    ? `<polygon points="${x1Top},${yA} ${x2Top},${yA} ${x2Bot},${yB} ${x1Bot},${yB}" fill="${isSquare ? '#DCFCE7' : '#FEF3C7'}" fill-opacity="0.34" stroke="${isSquare ? '#16A34A' : '#D97706'}" stroke-width="1.8"/>` +
      `<line x1="${x1Top}" y1="136" x2="${x1Bot}" y2="416" stroke="#F97316" stroke-width="2.4"/>` +
      `<line x1="${x2Top}" y1="136" x2="${x2Bot}" y2="416" stroke="#F97316" stroke-width="2.4"/>` +
      // Diagonals
      `<line x1="${x1Top}" y1="${yA}" x2="${x2Bot}" y2="${yB}" stroke="${isSquare ? '#16A34A' : '#2563EB'}" stroke-width="2" stroke-dasharray="7 4"/>` +
      `<line x1="${x2Top}" y1="${yA}" x2="${x1Bot}" y2="${yB}" stroke="${isSquare ? '#16A34A' : '#ED1A3B'}" stroke-width="2" stroke-dasharray="7 4"/>` +
      // Right-angle bracket when square
      (isSquare
        ? `<path d="M${x1Top} ${yA + 24} H${x1Top + 24} V${yA}" fill="none" stroke="#15803D" stroke-width="2.2"/>` +
          `<circle cx="${x1Top + 11}" cy="${yA + 11}" r="2.6" fill="#15803D"/>`
        : '') +
      // 4 Geboorten intersection markers + labels
      `<circle cx="${x1Top}" cy="${yA}" r="5.5" fill="#1B1918" stroke="#FFFFFF" stroke-width="1.8"/>` +
      `<circle cx="${x2Top}" cy="${yA}" r="5.5" fill="#1B1918" stroke="#FFFFFF" stroke-width="1.8"/>` +
      `<circle cx="${x1Bot}" cy="${yB}" r="5.5" fill="#1B1918" stroke="#FFFFFF" stroke-width="1.8"/>` +
      `<circle cx="${x2Bot}" cy="${yB}" r="5.5" fill="#1B1918" stroke="#FFFFFF" stroke-width="1.8"/>` +
      `<text x="136" y="152" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">A1</text>` +
      `<text x="452" y="152" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">A2</text>` +
      `<text x="${(x1Bot - 22).toFixed(1)}" y="388" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">B1</text>` +
      `<text x="${(x2Bot + 22).toFixed(1)}" y="388" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="10" font-weight="800">B2</text>`
    : '';

  const mp01Overlay = showDeviation
    ? `<g>` +
      `<rect x="186" y="216" width="220" height="102" rx="10" fill="#FEF2F2" stroke="#DC2626" stroke-width="2" filter="url(#wp-shadow-sm)"/>` +
      `<text x="296" y="238" text-anchor="middle" fill="#991B1B" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">HOOFDPUNT MP-01 · AFWIJKING</text>` +
      `<text x="296" y="264" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="700" style="font-variant-numeric:tabular-nums">Gemeten: 2514 mm (+14 mm)</text>` +
      `<text x="296" y="290" text-anchor="middle" fill="#57534E" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="600" style="font-variant-numeric:tabular-nums">Tekening: 2500 mm (norm ±2 mm)</text>` +
      `</g>`
    : '';

  const topRightLabel =
    stepIndex >= STEPS.length
      ? 'Alle 6 maatvoeringsstappen ✓'
      : `Stap ${stepIndex + 1} / ${STEPS.length} · ${STEPS[stepIndex].norm}`;

  const d1Text = s12Done ? `D1: ${diag.d1} mm` : 'D1: — mm';
  const d2Text = s12Done ? `D2: ${diag.d2} mm` : 'D2: — mm';
  const deltaText = s12Done
    ? `Δ: ${diag.diffExact.toFixed(1).replace('.', ',')} mm`
    : 'Δ: — mm';
  const deltaTone = !s12Done ? 'light' : isSquare || sqDone ? 'ok' : 'danger';

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 540" data-testid="game-svg" role="img" aria-label="Uitzetraam, 3-4-5 haaksheid en bouwlaser-lab voor B1-K1-W2">` +
    `${engine.svgDefs}` +
    `<style>` +
    `.w2-laser-beam{animation:w2-glow 1.4s ease-in-out infinite}@keyframes w2-glow{0%,100%{opacity:1}50%{opacity:.68}}` +
    `@media (prefers-reduced-motion:reduce){.w2-laser-beam{animation:none}}` +
    `</style>` +
    `<rect x="0" y="0" width="920" height="540" fill="url(#wp-grid-blueprint)"/>` +
    // Top HUD pills
    renderPillLabel({
      x: 24,
      y: 28,
      text: 'B1-K1-W2 · Uitzetraam & Bouwlaser-Lab',
      tone: 'dark',
      anchor: 'start',
      fontSize: 12,
      maxWidth: 320,
    }) +
    renderPillLabel({
      x: 896,
      y: 28,
      text: topRightLabel,
      tone: stepIndex >= STEPS.length ? 'ok' : 'red',
      anchor: 'end',
      fontSize: 11.5,
      maxWidth: 280,
    }) +
    // Left Blueprint Card (Uitzetraam + 3-4-5 pit)
    `<rect x="24" y="56" width="540" height="452" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.5" filter="url(#wp-shadow-sm)"/>` +
    `<path d="M24 68 Q24 56 36 56 H552 Q564 56 564 68 V88 H24 Z" fill="#1B1918"/>` +
    `<text x="40" y="76" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">BOUWPUT · UITZETRAAM &amp; 3-4-5 HAAKSHEID</text>` +
    `<text x="548" y="76" text-anchor="end" fill="#D6D3D1" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="600">Schaal 1:50 · mm</text>` +
    // Excavation pit base
    `<rect x="116" y="144" width="356" height="248" rx="8" fill="#F1F5F9" stroke="#94A3B8" stroke-width="1.2"/>` +
    `<rect x="136" y="156" width="316" height="224" rx="4" fill="url(#wp-hatch-concrete)" opacity="0.42" stroke="#CBD5E1" stroke-width="1"/>` +
    // 4 Corner batter boards (left, right, top, bottom)
    leftBoardHotspot +
    renderBatterBoard(488, 140, false) +
    renderBatterBoard(488, 344, false) +
    topBoardHotspot +
    renderBatterBoard(132, 412, true) +
    renderBatterBoard(404, 412, true) +
    // Stramien bubbles
    `<circle cx="158" cy="114" r="13" fill="#1B1918" stroke="#ED1A3B" stroke-width="1.8"/>` +
    `<text x="158" y="114" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">1</text>` +
    `<circle cx="430" cy="114" r="13" fill="#1B1918" stroke="#ED1A3B" stroke-width="1.8"/>` +
    `<text x="430" y="114" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">2</text>` +
    `<circle cx="68" cy="165" r="13" fill="#1B1918" stroke="#ED1A3B" stroke-width="1.8"/>` +
    `<text x="68" y="165" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">A</text>` +
    `<circle cx="68" cy="369" r="13" fill="#1B1918" stroke="#ED1A3B" stroke-width="1.8"/>` +
    `<text x="68" y="369" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="11" font-weight="800">B</text>` +
    // Dimension pills
    renderPillLabel({
      x: 294,
      y: 114,
      text: '4000 mm',
      tone: 'wood',
      fontSize: 11,
      maxWidth: 96,
    }) +
    renderPillLabel({
      x: 512,
      y: 267,
      text: '3000 mm',
      tone: 'wood',
      fontSize: 10.5,
      maxWidth: 88,
    }) +
    // Strings, diagonals, geboorten, hotspots
    abStrings +
    s12Strings +
    squareConfirmHotspot +
    mp01Overlay +
    // Bottom diagonal telemetry pills
    renderPillLabel({
      x: 116,
      y: 482,
      text: d1Text,
      tone: 'light',
      fontSize: 11,
      maxWidth: 136,
    }) +
    renderPillLabel({
      x: 294,
      y: 482,
      text: d2Text,
      tone: 'light',
      fontSize: 11,
      maxWidth: 136,
    }) +
    renderPillLabel({
      x: 470,
      y: 482,
      text: deltaText,
      tone: deltaTone,
      fontSize: 11,
      maxWidth: 136,
    }) +
    // Right Card (Step 1 Laser Keuring OR Steps 2-6 Bouwlaser 1000+P Lab)
    `<rect x="582" y="56" width="314" height="452" rx="12" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.5" filter="url(#wp-shadow-sm)"/>` +
    `<path d="M582 68 Q582 56 594 56 H884 Q896 56 896 68 V88 H582 Z" fill="#1B1918"/>` +
    `<text x="598" y="76" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800">${stepIndex === 0 ? 'KEURING BOUWLASER (NIV. 3)' : 'BOUWLASER &amp; PEILMAAT 1000+P'}</text>` +
    (stepIndex === 0 ? renderRightPanelStep1(state) : renderRightPanelLaserLab(state, stepIndex)) +
    `</svg>`
  );
}

export function createGame(engine) {
  let stageEl = null;
  let controlsEl = null;
  let renderedControlsStep = -1;

  const state = {
    skewMm: PLAN_SPEC.initialSkewMm,
    receiverMm: PLAN_SPEC.initialReceiverMm,
    laserErrorId: null,
  };

  function renderStage() {
    if (!stageEl) return;
    stageEl.innerHTML = renderW2Svg(state, engine);
  }

  function updateDiagonalReadoutInPlace() {
    if (!controlsEl || typeof controlsEl.querySelector !== 'function') return;
    const diag = calculateDiagonals(PLAN_SPEC.widthMm, PLAN_SPEC.depthMm, state.skewMm);
    const ok = isWithinDiagonalTolerance(diag.d1, diag.d2, PLAN_SPEC.maxDiagonalDiffMm);
    const badge = controlsEl.querySelector('[data-wp-readout="diagonal"]');
    if (badge) {
      badge.textContent = `D1: ${diag.d1} mm · D2: ${diag.d2} mm · Δ: ${diag.diffExact.toFixed(1).replace('.', ',')} mm ${ok ? '(Haaks ✓)' : '(Te scheef)'}`;
      badge.setAttribute('data-status', ok ? 'ok' : 'warn');
      badge.className = `wp-stat-pill${ok ? ' is-complete is-ok' : ''}`;
      badge.style.background = ok ? 'var(--wp-ok-bg)' : 'var(--wp-warn-bg)';
      badge.style.color = ok ? 'var(--wp-ok-fg)' : 'var(--wp-warn-fg)';
      badge.style.borderColor = ok ? 'var(--wp-ok-border)' : 'var(--wp-warn-border)';
    }
    const slider = controlsEl.querySelector('#wp-w2-skew-range');
    if (slider && String(slider.value) !== String(state.skewMm)) {
      slider.value = String(state.skewMm);
    }
  }

  function updatePeilReadoutInPlace() {
    if (!controlsEl || typeof controlsEl.querySelector !== 'function') return;
    const peil = evaluatePeilReceiver(state.receiverMm);
    const badge = controlsEl.querySelector('[data-wp-readout="peil"]');
    if (badge) {
      badge.textContent = `Hoogte: ${peil.heightMm} mm · ${peil.lcdLabel} (doel 1000 ±1 mm)`;
      badge.setAttribute('data-status', peil.ok ? 'ok' : 'warn');
      badge.className = `wp-stat-pill${peil.ok ? ' is-complete is-ok' : ''}`;
      badge.style.background = peil.ok ? 'var(--wp-ok-bg)' : 'var(--wp-warn-bg)';
      badge.style.color = peil.ok ? 'var(--wp-ok-fg)' : 'var(--wp-warn-fg)';
      badge.style.borderColor = peil.ok ? 'var(--wp-ok-border)' : 'var(--wp-warn-border)';
    }
    const slider = controlsEl.querySelector('#wp-w2-peil-range');
    if (slider && String(slider.value) !== String(state.receiverMm)) {
      slider.value = String(state.receiverMm);
    }
  }

  function renderControls(force = false) {
    if (!controlsEl) return;
    const stepIndex = getCurrentStepIndex(engine);
    if (!force && stepIndex === renderedControlsStep && (stepIndex === 3 || stepIndex === 4)) {
      if (stepIndex === 3) updateDiagonalReadoutInPlace();
      if (stepIndex === 4) updatePeilReadoutInPlace();
      return;
    }
    renderedControlsStep = stepIndex;

    if (stepIndex >= STEPS.length) {
      controlsEl.innerHTML =
        `<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">` +
        `<span class="wp-stat-pill is-complete is-ok" data-status="ok" style="background:var(--wp-ok-bg);color:var(--wp-ok-fg);border-color:var(--wp-ok-border);white-space:normal;max-width:100%;height:auto;line-height:1.35;border-radius:16px;">✓ Alle 6 maatvoeringsstappen vakkundig afgerond</span>` +
        `</div>`;
      return;
    }

    if (stepIndex === 0) {
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;min-width:0;">` +
        `<div style="font-size:0.88rem;font-weight:700;color:var(--wp-ink);">Stap 1 (Allround): Welke bouwlaser is goedgekeurd en veilig inzetbaar?</div>` +
        `<div class="wp-tool-grid">` +
        LASERS.map(
          (laser) =>
            `<button type="button" class="wp-tool-btn" data-w2-action="laser" data-w2-id="${escapeSvgText(laser.id)}">` +
            `<span>${escapeSvgText(`${laser.name} — ${laser.sticker}`)}</span></button>`,
        ).join('') +
        `</div>` +
        `</div>`;
      return;
    }

    if (stepIndex === 1) {
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;min-width:0;">` +
        `<div style="font-size:0.88rem;font-weight:700;color:var(--wp-ink);">Stap 2: Span Stramien A en B over de bouwramen (tekeningmaat: 3000 mm h.o.h.):</div>` +
        `<div class="wp-tool-grid">` +
        STRAMIEN_AB_OPTIONS.map(
          (opt) =>
            `<button type="button" class="wp-tool-btn" data-w2-action="stramien-ab" data-w2-id="${escapeSvgText(opt.id)}">` +
            `<span>${escapeSvgText(opt.label)}</span></button>`,
        ).join('') +
        `</div>` +
        `</div>`;
      return;
    }

    if (stepIndex === 2) {
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;min-width:0;">` +
        `<div style="font-size:0.84rem;color:var(--wp-ink-muted);background:var(--wp-surface-subtle);border:1px solid var(--wp-border);border-radius:8px;padding:8px 10px;">` +
        `<strong>Vakbegrip geboorten (KD B1-K1-W2):</strong> Een <em>geboorte</em> is het constructieve snij- en aanzetpunt van stramienlijnen (A1, A2, B1, B2) waaruit muren, kozijnen of booglijnen vertrekken.` +
        `</div>` +
        `<div style="font-size:0.88rem;font-weight:700;color:var(--wp-ink);">Stap 3: Span Stramien 1 en 2 (4000 mm) en markeer de geboorten:</div>` +
        `<div class="wp-tool-grid">` +
        STRAMIEN_12_OPTIONS.map(
          (opt) =>
            `<button type="button" class="wp-tool-btn" data-w2-action="stramien-12" data-w2-id="${escapeSvgText(opt.id)}">` +
            `<span>${escapeSvgText(opt.label)}</span></button>`,
        ).join('') +
        `</div>` +
        `</div>`;
      return;
    }

    if (stepIndex === 3) {
      const diag = calculateDiagonals(PLAN_SPEC.widthMm, PLAN_SPEC.depthMm, state.skewMm);
      const ok = isWithinDiagonalTolerance(diag.d1, diag.d2, PLAN_SPEC.maxDiagonalDiffMm);
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;min-width:0;">` +
        `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">` +
        `<label for="wp-w2-skew-range" class="wp-label" style="margin:0;">Stap 4 · Verschuif spijkerpunt Stramien B (3-4-5 haaksheid, Δ ≤ 2 mm)</label>` +
        `<span class="wp-stat-pill${ok ? ' is-complete is-ok' : ''}" data-wp-readout="diagonal" data-status="${ok ? 'ok' : 'warn'}" ` +
        `style="background:${ok ? 'var(--wp-ok-bg)' : 'var(--wp-warn-bg)'};color:${ok ? 'var(--wp-ok-fg)' : 'var(--wp-warn-fg)'};border-color:${ok ? 'var(--wp-ok-border)' : 'var(--wp-warn-border)'};white-space:normal;max-width:100%;height:auto;line-height:1.35;border-radius:16px;">` +
        `${escapeSvgText(`D1: ${diag.d1} mm · D2: ${diag.d2} mm · Δ: ${diag.diffExact.toFixed(1).replace('.', ',')} mm ${ok ? '(Haaks ✓)' : '(Te scheef)'}`)}</span>` +
        `</div>` +
        `<div style="display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:8px;align-items:center;">` +
        `<button type="button" class="wp-btn wp-btn-ghost wp-btn-sm" data-w2-action="skew-step" data-delta="-1" aria-label="Verschuif 1 millimeter naar links">−1 mm</button>` +
        `<input id="wp-w2-skew-range" type="range" class="wp-range" min="${PLAN_SPEC.minSkewMm}" max="${PLAN_SPEC.maxSkewMm}" step="1" value="${state.skewMm}" aria-label="Verschuiving Stramien B in millimeter"/>` +
        `<button type="button" class="wp-btn wp-btn-ghost wp-btn-sm" data-w2-action="skew-step" data-delta="1" aria-label="Verschuif 1 millimeter naar rechts">+1 mm</button>` +
        `</div>` +
        `<button type="button" class="wp-btn wp-btn-primary" data-w2-action="confirm-square">Spijkerpunt vastzetten &amp; haaksheid bevestigen</button>` +
        `</div>`;
      return;
    }

    if (stepIndex === 4) {
      const peil = evaluatePeilReceiver(state.receiverMm);
      controlsEl.innerHTML =
        `<div style="display:flex;flex-direction:column;gap:10px;min-width:0;">` +
        `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">` +
        `<label for="wp-w2-peil-range" class="wp-label" style="margin:0;">Stap 5 · Schuif laserontvanger naar peilmaat 1000+P (±1 mm)</label>` +
        `<span class="wp-stat-pill${peil.ok ? ' is-complete is-ok' : ''}" data-wp-readout="peil" data-status="${peil.ok ? 'ok' : 'warn'}" ` +
        `style="background:${peil.ok ? 'var(--wp-ok-bg)' : 'var(--wp-warn-bg)'};color:${peil.ok ? 'var(--wp-ok-fg)' : 'var(--wp-warn-fg)'};border-color:${peil.ok ? 'var(--wp-ok-border)' : 'var(--wp-warn-border)'};white-space:normal;max-width:100%;height:auto;line-height:1.35;border-radius:16px;">` +
        `${escapeSvgText(`Hoogte: ${peil.heightMm} mm · ${peil.lcdLabel} (doel 1000 ±1 mm)`)}</span>` +
        `</div>` +
        `<div style="display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:8px;align-items:center;">` +
        `<button type="button" class="wp-btn wp-btn-ghost wp-btn-sm" data-w2-action="peil-step" data-delta="-1" aria-label="Ontvanger 1 millimeter omlaag">▼ −1 mm</button>` +
        `<input id="wp-w2-peil-range" type="range" class="wp-range" min="${PLAN_SPEC.minReceiverMm}" max="${PLAN_SPEC.maxReceiverMm}" step="1" value="${state.receiverMm}" aria-label="Hoogte laserontvanger in millimeter"/>` +
        `<button type="button" class="wp-btn wp-btn-ghost wp-btn-sm" data-w2-action="peil-step" data-delta="1" aria-label="Ontvanger 1 millimeter omhoog">▲ +1 mm</button>` +
        `</div>` +
        `<button type="button" class="wp-btn wp-btn-primary" data-w2-action="confirm-peil">Peilmerk 1000+P met potlood aftekenen</button>` +
        `</div>`;
      return;
    }

    // Step 6: afwijking-melden
    controlsEl.innerHTML =
      `<div style="display:flex;flex-direction:column;gap:10px;min-width:0;">` +
      `<div style="font-size:0.88rem;font-weight:700;color:var(--wp-ink);">Stap 6 (Allround): Controlemeting vanaf hoofdpunt MP-01 geeft 2514 mm i.p.v. 2500 mm (+14 mm). Wat doe je?</div>` +
      `<div class="wp-tool-grid">` +
      DEVIATION_OPTIONS.map(
        (opt) =>
          `<button type="button" class="wp-tool-btn" data-w2-action="deviation" data-w2-id="${escapeSvgText(opt.id)}">` +
          `<span>${escapeSvgText(opt.label)}</span></button>`,
      ).join('') +
      `</div>` +
      `</div>`;
  }

  function updateSubStatus() {
    const idx = getCurrentStepIndex(engine);
    if (idx >= STEPS.length) {
      engine.setSubStatus('Maatvoering & peil 1000+P voltooid ✓');
      return;
    }
    engine.setSubStatus(`Stap ${idx + 1}/${STEPS.length}: ${STEPS[idx].norm}`);
  }

  function renderAll(forceControls = false) {
    updateSubStatus();
    renderStage();
    renderControls(forceControls);
  }

  function handleAction(action, id, deltaRaw) {
    if (engine.isCompleted()) return;
    const stepIndex = getCurrentStepIndex(engine);

    if (action === 'laser' && stepIndex === 0) {
      const res = evaluateLaserSelection(id);
      if (res.valid) {
        state.laserErrorId = null;
        engine.completeStep('laser-keuring', res.title, res.reason, res.norm);
        renderAll(true);
      } else {
        state.laserErrorId = id;
        engine.recordMistake(res.title, res.reason, res.norm);
        renderStage();
      }
      return;
    }

    if (action === 'stramien-ab' && stepIndex === 1) {
      const res = evaluateStramienChoice('stramien-ab', id);
      if (res.valid) {
        engine.audio.playMeasure();
        engine.completeStep('stramien-ab', res.title, res.reason, res.norm);
        renderAll(true);
      } else {
        engine.recordMistake(res.title, res.reason, res.norm);
      }
      return;
    }

    if (action === 'stramien-12' && stepIndex === 2) {
      const res = evaluateStramienChoice('stramien-12-geboorten', id);
      if (res.valid) {
        engine.audio.playMeasure();
        engine.completeStep('stramien-12-geboorten', res.title, res.reason, res.norm);
        renderAll(true);
      } else {
        engine.recordMistake(res.title, res.reason, res.norm);
      }
      return;
    }

    if (action === 'skew-step' && stepIndex === 3) {
      const delta = Number(deltaRaw) || 0;
      state.skewMm = Math.max(PLAN_SPEC.minSkewMm, Math.min(PLAN_SPEC.maxSkewMm, state.skewMm + delta));
      engine.audio.playStep();
      renderStage();
      updateDiagonalReadoutInPlace();
      return;
    }

    if (action === 'confirm-square' && stepIndex === 3) {
      const diag = calculateDiagonals(PLAN_SPEC.widthMm, PLAN_SPEC.depthMm, state.skewMm);
      if (isWithinDiagonalTolerance(diag.d1, diag.d2, PLAN_SPEC.maxDiagonalDiffMm)) {
        engine.audio.playLevel();
        engine.completeStep(
          'haaksheid-345',
          `Haaksheid 3-4-5 geverifieerd (D1 ${diag.d1} mm / D2 ${diag.d2} mm)!`,
          `Het diagonaalverschil is ${diag.diffExact.toFixed(1).replace('.', ',')} mm (binnen de norm ≤ 2 mm). Het uitzetraam staat exact haaks op 90°.`,
          '3-4-5 Pythagoras',
        );
        renderAll(true);
      } else {
        engine.recordMistake(
          `Nog niet haaks: diagonaalverschil is ${diag.diffExact.toFixed(1).replace('.', ',')} mm!`,
          `De diagonalen zijn ${diag.d1} mm en ${diag.d2} mm (verschil ${diag.diffExact.toFixed(1).replace('.', ',')} mm > 2 mm norm). Verplaats het spijkerpunt van Stramien B tot beide diagonalen rond 5000 mm liggen (Δ ≤ 2 mm).`,
          'Maattolerantie ±2 mm',
        );
      }
      return;
    }

    if (action === 'peil-step' && stepIndex === 4) {
      const delta = Number(deltaRaw) || 0;
      state.receiverMm = Math.max(
        PLAN_SPEC.minReceiverMm,
        Math.min(PLAN_SPEC.maxReceiverMm, state.receiverMm + delta),
      );
      engine.audio.playStep();
      renderStage();
      updatePeilReadoutInPlace();
      return;
    }

    if (action === 'confirm-peil' && stepIndex === 4) {
      const peil = evaluatePeilReceiver(state.receiverMm);
      if (peil.ok) {
        engine.audio.playLevel();
        engine.completeStep('laserpeil-1000p', peil.title, peil.reason, peil.norm);
        renderAll(true);
      } else {
        engine.recordMistake(peil.title, peil.reason, peil.norm);
      }
      return;
    }

    if (action === 'deviation' && stepIndex === 5) {
      const res = evaluateDeviationAction(id);
      if (res.valid) {
        engine.completeStep('afwijking-melden', res.title, res.reason, res.norm);
        renderAll(true);
      } else {
        engine.recordMistake(res.title, res.reason, res.norm);
      }
    }
  }

  function onStageClick(event) {
    if (event.detail >= 2) return;
    const target = event.target && typeof event.target.closest === 'function'
      ? event.target.closest('.wp-hit-target')
      : null;
    if (!target || target.getAttribute('aria-disabled') === 'true') return;
    handleAction(target.getAttribute('data-w2-action'), target.getAttribute('data-w2-id'), null);
  }

  function onControlsClick(event) {
    const btn = event.target && typeof event.target.closest === 'function'
      ? event.target.closest('button[data-w2-action]')
      : null;
    if (!btn || btn.disabled || btn.getAttribute('aria-disabled') === 'true') return;
    const action = btn.getAttribute('data-w2-action');
    if (event.detail >= 2 && action !== 'skew-step' && action !== 'peil-step') return;
    handleAction(
      action,
      btn.getAttribute('data-w2-id'),
      btn.getAttribute('data-delta'),
    );
  }

  function onControlsInput(event) {
    const target = event.target;
    if (!target || !target.id) return;
    const stepIndex = getCurrentStepIndex(engine);
    if (target.id === 'wp-w2-skew-range' && stepIndex === 3) {
      state.skewMm = Math.max(
        PLAN_SPEC.minSkewMm,
        Math.min(PLAN_SPEC.maxSkewMm, Math.round(Number(target.value) || 0)),
      );
      renderStage();
      updateDiagonalReadoutInPlace();
    } else if (target.id === 'wp-w2-peil-range' && stepIndex === 4) {
      state.receiverMm = Math.max(
        PLAN_SPEC.minReceiverMm,
        Math.min(PLAN_SPEC.maxReceiverMm, Math.round(Number(target.value) || PLAN_SPEC.targetPeilMm)),
      );
      renderStage();
      updatePeilReadoutInPlace();
    }
  }

  function resetState() {
    state.skewMm = PLAN_SPEC.initialSkewMm;
    state.receiverMm = PLAN_SPEC.initialReceiverMm;
    state.laserErrorId = null;
    renderedControlsStep = -1;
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
        controlsEl.addEventListener('input', onControlsInput);
        controlsEl.addEventListener('change', onControlsInput);
      }
      renderAll(true);
    },
    reset() {
      resetState();
      renderAll(true);
    },
    getState() {
      return {
        stepIndex: getCurrentStepIndex(engine),
        skewMm: state.skewMm,
        receiverMm: state.receiverMm,
        diagonals: calculateDiagonals(PLAN_SPEC.widthMm, PLAN_SPEC.depthMm, state.skewMm),
        peil: evaluatePeilReceiver(state.receiverMm),
      };
    },
  };
}
