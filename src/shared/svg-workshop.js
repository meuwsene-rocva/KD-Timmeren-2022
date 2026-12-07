export const WORKSHOP_DEF_IDS = Object.freeze({
  woodVuren: 'wp-wood-vuren',
  woodVurenV: 'wp-wood-vuren-v',
  woodMeranti: 'wp-wood-meranti',
  woodBetonplex: 'wp-wood-betonplex',
  woodMultiplexEdge: 'wp-wood-multiplex-edge',
  woodOsb: 'wp-wood-osb',

  hatchConcrete: 'wp-hatch-concrete',
  hatchMasonry: 'wp-hatch-masonry',
  hatchInsulation: 'wp-hatch-insulation',
  hatchHazard: 'wp-hatch-hazard',
  gridBlueprint: 'wp-grid-blueprint',
  gridDark: 'wp-grid-dark',

  gradSteel: 'wp-grad-steel',
  gradSteelDark: 'wp-grad-steel-dark',
  gradBrass: 'wp-grad-brass',
  gradWestpoort: 'wp-grad-westpoort',
  gradSky: 'wp-grad-sky',
  gradConcreteWet: 'wp-grad-concrete-wet',
  gradVial: 'wp-grad-vial',

  shadowSm: 'wp-shadow-sm',
  shadowMd: 'wp-shadow-md',
  glowRed: 'wp-glow-red',
  glowOk: 'wp-glow-ok',

  arrowStart: 'wp-arrow-start',
  arrowEnd: 'wp-arrow-end',
  arrowRedEnd: 'wp-arrow-red-end',
  tickDim: 'wp-tick-dim',
});

export const SVG_WORKSHOP_DEFS = `<defs id="wp-workshop-defs">
  <!-- Procedural Timber & Sheet Patterns (Tablet 60fps-Safe) -->
  <pattern id="wp-wood-vuren" width="120" height="60" patternUnits="userSpaceOnUse">
    <rect width="120" height="60" fill="#EED4A4"/>
    <rect y="6" width="120" height="10" fill="#DCAD6E" opacity="0.28"/>
    <rect y="30" width="120" height="13" fill="#DCAD6E" opacity="0.24"/>
    <path d="M0 9 C32 6, 78 13, 120 9" fill="none" stroke="#BE8744" stroke-width="1.2" opacity="0.65"/>
    <path d="M0 21 C40 24, 82 18, 120 21" fill="none" stroke="#BE8744" stroke-width="0.9" opacity="0.52"/>
    <path d="M0 33 C28 30, 74 37, 120 33" fill="none" stroke="#BE8744" stroke-width="1.3" opacity="0.68"/>
    <path d="M0 45 C36 48, 86 42, 120 45" fill="none" stroke="#BE8744" stroke-width="1" opacity="0.55"/>
    <path d="M0 55 C45 53, 92 57, 120 55" fill="none" stroke="#BE8744" stroke-width="0.85" opacity="0.48"/>
    <ellipse cx="78" cy="24" rx="7.5" ry="3.2" fill="#A87132" opacity="0.34"/>
    <ellipse cx="78" cy="24" rx="3.4" ry="1.4" fill="#8C5921" opacity="0.45"/>
  </pattern>

  <pattern id="wp-wood-vuren-v" width="60" height="120" patternUnits="userSpaceOnUse">
    <rect width="60" height="120" fill="#EED4A4"/>
    <rect x="6" width="10" height="120" fill="#DCAD6E" opacity="0.28"/>
    <rect x="30" width="13" height="120" fill="#DCAD6E" opacity="0.24"/>
    <path d="M9 0 C6 32, 13 78, 9 120" fill="none" stroke="#BE8744" stroke-width="1.2" opacity="0.65"/>
    <path d="M21 0 C24 40, 18 82, 21 120" fill="none" stroke="#BE8744" stroke-width="0.9" opacity="0.52"/>
    <path d="M33 0 C30 28, 37 74, 33 120" fill="none" stroke="#BE8744" stroke-width="1.3" opacity="0.68"/>
    <path d="M45 0 C48 36, 42 86, 45 120" fill="none" stroke="#BE8744" stroke-width="1" opacity="0.55"/>
    <path d="M55 0 C53 45, 57 92, 55 120" fill="none" stroke="#BE8744" stroke-width="0.85" opacity="0.48"/>
    <ellipse cx="24" cy="78" rx="3.2" ry="7.5" fill="#A87132" opacity="0.34"/>
    <ellipse cx="24" cy="78" rx="1.4" ry="3.4" fill="#8C5921" opacity="0.45"/>
  </pattern>

  <pattern id="wp-wood-meranti" width="120" height="60" patternUnits="userSpaceOnUse">
    <rect width="120" height="60" fill="#A8583B"/>
    <rect y="8" width="120" height="9" fill="#863B22" opacity="0.24"/>
    <rect y="34" width="120" height="11" fill="#C47556" opacity="0.18"/>
    <path d="M0 7 C40 6, 80 8, 120 7" fill="none" stroke="#863B22" stroke-width="1.1" opacity="0.6"/>
    <path d="M0 17 C34 19, 86 15, 120 17" fill="none" stroke="#C47556" stroke-width="0.9" opacity="0.45"/>
    <path d="M0 28 C44 26, 76 30, 120 28" fill="none" stroke="#863B22" stroke-width="1.2" opacity="0.58"/>
    <path d="M0 40 C38 42, 82 38, 120 40" fill="none" stroke="#C47556" stroke-width="0.85" opacity="0.42"/>
    <path d="M0 52 C42 50, 78 54, 120 52" fill="none" stroke="#863B22" stroke-width="1.05" opacity="0.55"/>
  </pattern>

  <pattern id="wp-wood-betonplex" width="100" height="60" patternUnits="userSpaceOnUse">
    <rect width="100" height="60" fill="#5C2E1E"/>
    <polygon points="0,0 44,0 18,60 0,60" fill="#733B27" opacity="0.24"/>
    <line x1="0" y1="14" x2="100" y2="14" stroke="#472115" stroke-width="0.8" opacity="0.5"/>
    <line x1="0" y1="31" x2="100" y2="31" stroke="#7A422E" stroke-width="0.7" opacity="0.32"/>
    <line x1="0" y1="47" x2="100" y2="47" stroke="#472115" stroke-width="0.8" opacity="0.46"/>
  </pattern>

  <pattern id="wp-wood-multiplex-edge" width="40" height="24" patternUnits="userSpaceOnUse">
    <rect width="40" height="4" y="0" fill="#EBD8B7"/>
    <rect width="40" height="4" y="4" fill="#C49B63"/>
    <rect width="40" height="4" y="8" fill="#E3CBA0"/>
    <rect width="40" height="4" y="12" fill="#B6884D"/>
    <rect width="40" height="4" y="16" fill="#EBD8B7"/>
    <rect width="40" height="4" y="20" fill="#C49B63"/>
  </pattern>

  <pattern id="wp-wood-osb" width="80" height="80" patternUnits="userSpaceOnUse">
    <rect width="80" height="80" fill="#D2A663"/>
    <rect x="4" y="6" width="26" height="9" rx="2" fill="#B8863E" transform="rotate(14 17 10)"/>
    <rect x="36" y="4" width="28" height="10" rx="2" fill="#E2BE84" transform="rotate(-11 50 9)"/>
    <rect x="52" y="22" width="24" height="9" rx="2" fill="#C4934B" transform="rotate(24 64 26)"/>
    <rect x="10" y="26" width="30" height="10" rx="2" fill="#E2BE84" transform="rotate(-18 25 31)"/>
    <rect x="24" y="44" width="28" height="10" rx="2" fill="#B8863E" transform="rotate(9 38 49)"/>
    <rect x="54" y="46" width="22" height="9" rx="2" fill="#E2BE84" transform="rotate(-22 65 50)"/>
    <rect x="2" y="58" width="26" height="9" rx="2" fill="#C4934B" transform="rotate(-8 15 62)"/>
    <rect x="34" y="64" width="30" height="9" rx="2" fill="#B8863E" transform="rotate(16 49 68)"/>
  </pattern>

  <!-- NEN 47 Technical Hatching & Drafting Grids -->
  <pattern id="wp-hatch-concrete" width="48" height="48" patternUnits="userSpaceOnUse">
    <rect width="48" height="48" fill="#DCE1E7"/>
    <path d="M-4 12 L12 -4 M-4 36 L36 -4 M12 52 L52 12 M36 52 L52 36" stroke="#94A3B8" stroke-width="1.2"/>
    <path d="M-4 18 L18 -4 M-4 42 L42 -4 M18 52 L52 18" stroke="#94A3B8" stroke-width="0.9" opacity="0.7"/>
    <polygon points="10,20 15,22 12,26" fill="#64748B" opacity="0.65"/>
    <polygon points="34,12 39,14 35,18" fill="#64748B" opacity="0.58"/>
    <polygon points="26,35 31,37 28,41" fill="#64748B" opacity="0.62"/>
    <circle cx="40" cy="36" r="1.4" fill="#64748B"/>
    <circle cx="16" cy="40" r="1.2" fill="#64748B"/>
    <circle cx="22" cy="10" r="1.2" fill="#64748B"/>
  </pattern>

  <pattern id="wp-hatch-masonry" width="48" height="24" patternUnits="userSpaceOnUse">
    <rect width="48" height="24" fill="#E2DFD9"/>
    <rect x="1" y="1" width="22" height="10" rx="1" fill="#BE654B"/>
    <rect x="25" y="1" width="22" height="10" rx="1" fill="#AE563D"/>
    <rect x="-11" y="13" width="22" height="10" rx="1" fill="#AE563D"/>
    <rect x="13" y="13" width="22" height="10" rx="1" fill="#BE654B"/>
    <rect x="37" y="13" width="22" height="10" rx="1" fill="#AE563D"/>
  </pattern>

  <pattern id="wp-hatch-insulation" width="32" height="24" patternUnits="userSpaceOnUse">
    <rect width="32" height="24" fill="#FEF08A"/>
    <path d="M0 12 C4 2, 12 2, 16 12 C20 22, 28 22, 32 12" fill="none" stroke="#B45309" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M0 12 C4 22, 12 22, 16 12 C20 2, 28 2, 32 12" fill="none" stroke="#D97706" stroke-width="0.9" opacity="0.55"/>
  </pattern>

  <pattern id="wp-hatch-hazard" width="24" height="24" patternUnits="userSpaceOnUse">
    <rect width="24" height="24" fill="#FACC15"/>
    <polygon points="0,0 12,0 0,12" fill="#1B1918"/>
    <polygon points="24,0 24,12 12,24 0,24" fill="#1B1918"/>
  </pattern>

  <pattern id="wp-grid-blueprint" width="40" height="40" patternUnits="userSpaceOnUse">
    <rect width="40" height="40" fill="#F8FAFC"/>
    <path d="M10 0 V40 M20 0 V40 M30 0 V40 M0 10 H40 M0 20 H40 M0 30 H40" fill="none" stroke="#EDF2F7" stroke-width="0.8"/>
    <path d="M40 0 H0 V40" fill="none" stroke="#CBD5E1" stroke-width="1"/>
  </pattern>

  <pattern id="wp-grid-dark" width="40" height="40" patternUnits="userSpaceOnUse">
    <rect width="40" height="40" fill="#1B1918"/>
    <path d="M20 0 V40 M0 20 H40" fill="none" stroke="#2E2A28" stroke-width="0.8"/>
    <path d="M40 0 H0 V40" fill="none" stroke="#3F3B38" stroke-width="1"/>
  </pattern>

  <!-- Metallic, Brand & Material Gradients -->
  <linearGradient id="wp-grad-steel" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#F1F5F9"/>
    <stop offset="35%" stop-color="#CBD5E1"/>
    <stop offset="68%" stop-color="#94A3B8"/>
    <stop offset="100%" stop-color="#E2E8F0"/>
  </linearGradient>

  <linearGradient id="wp-grad-steel-dark" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#64748B"/>
    <stop offset="48%" stop-color="#334155"/>
    <stop offset="100%" stop-color="#1E293B"/>
  </linearGradient>

  <linearGradient id="wp-grad-brass" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#FEF08A"/>
    <stop offset="42%" stop-color="#EAB308"/>
    <stop offset="78%" stop-color="#A16207"/>
    <stop offset="100%" stop-color="#FDE047"/>
  </linearGradient>

  <linearGradient id="wp-grad-westpoort" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#ED1A3B"/>
    <stop offset="100%" stop-color="#C81430"/>
  </linearGradient>

  <linearGradient id="wp-grad-sky" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#DBEAFE"/>
    <stop offset="55%" stop-color="#EFF6FF"/>
    <stop offset="100%" stop-color="#F8FAFC"/>
  </linearGradient>

  <linearGradient id="wp-grad-concrete-wet" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#94A3B8"/>
    <stop offset="55%" stop-color="#64748B"/>
    <stop offset="100%" stop-color="#475569"/>
  </linearGradient>

  <linearGradient id="wp-grad-vial" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop offset="0%" stop-color="#D9F99D"/>
    <stop offset="50%" stop-color="#84CC16"/>
    <stop offset="100%" stop-color="#65A30D"/>
  </linearGradient>

  <!-- Elevation & Glow Filters -->
  <filter id="wp-shadow-sm" x="-20%" y="-25%" width="140%" height="160%">
    <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" flood-color="#1B1918" flood-opacity="0.14"/>
  </filter>

  <filter id="wp-shadow-md" x="-20%" y="-25%" width="140%" height="160%">
    <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#1B1918" flood-opacity="0.18"/>
  </filter>

  <filter id="wp-glow-red" x="-20%" y="-20%" width="140%" height="140%">
    <feDropShadow dx="0" dy="0" stdDeviation="2.5" flood-color="#ED1A3B" flood-opacity="0.72"/>
  </filter>

  <filter id="wp-glow-ok" x="-20%" y="-20%" width="140%" height="140%">
    <feDropShadow dx="0" dy="0" stdDeviation="2.5" flood-color="#15803D" flood-opacity="0.65"/>
  </filter>

  <!-- Technical Dimension & Force Arrow Markers -->
  <marker id="wp-arrow-start" viewBox="0 0 10 10" refX="2" refY="5" markerWidth="7" markerHeight="7" orient="auto">
    <path d="M9 1.5 L1.5 5 L9 8.5 Z" fill="#1B1918"/>
  </marker>

  <marker id="wp-arrow-end" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
    <path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="#1B1918"/>
  </marker>

  <marker id="wp-arrow-red-end" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
    <path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="#ED1A3B"/>
  </marker>

  <marker id="wp-tick-dim" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="8" markerHeight="8" orient="auto">
    <path d="M2 8 L8 2" stroke="#1B1918" stroke-width="1.6" stroke-linecap="round"/>
  </marker>
</defs>`;

export function getWorkshopDefs() {
  return SVG_WORKSHOP_DEFS;
}

export function escapeSvgText(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const PILL_TONES = Object.freeze({
  dark: { fill: '#1B1918', stroke: '#3F3B38', fg: '#FFFFFF', subFg: '#D6D3D1' },
  light: { fill: '#FFFFFF', stroke: '#CBD2DC', fg: '#1B1918', subFg: '#57534E' },
  red: { fill: '#C81430', stroke: '#9F1239', fg: '#FFFFFF', subFg: '#FDECEE' },
  ok: { fill: '#DCFCE7', stroke: '#16A34A', fg: '#14532D', subFg: '#166534' },
  warn: { fill: '#FEF3C7', stroke: '#D97706', fg: '#78350F', subFg: '#92400E' },
  danger: { fill: '#FEE2E2', stroke: '#DC2626', fg: '#991B1B', subFg: '#7F1D1D' },
  info: { fill: '#DBEAFE', stroke: '#2563EB', fg: '#1E3A8A', subFg: '#1E40AF' },
  wood: { fill: '#F5E6CC', stroke: '#B37E3C', fg: '#1B1918', subFg: '#57534E' },
});

function truncateText(str, maxChars) {
  const s = String(str ?? '');
  if (s.length <= maxChars) return s;
  return `${s.slice(0, Math.max(1, maxChars - 1))}…`;
}

export function renderPillLabel({
  x = 0,
  y = 0,
  text = '',
  tone = 'dark',
  anchor = 'middle',
  maxWidth = 220,
  fontSize = 12,
  subtext = '',
} = {}) {
  const palette = PILL_TONES[tone] || PILL_TONES.dark;
  const padX = 11;
  const fs = Math.max(9, Number(fontSize) || 12);
  const subFs = Math.max(9, fs - 1.5);
  const charW = fs * 0.62;
  const subCharW = subFs * 0.6;
  const safeMaxW = Math.max(48, Number(maxWidth) || 220);

  const maxChars = Math.max(4, Math.floor((safeMaxW - padX * 2) / charW));
  const displayText = truncateText(text, maxChars);

  const hasSub = Boolean(String(subtext ?? '').trim());
  const subMaxChars = Math.max(4, Math.floor((safeMaxW - padX * 2) / subCharW));
  const displaySub = hasSub ? truncateText(subtext, subMaxChars) : '';

  const textWidth = Math.ceil(displayText.length * charW + padX * 2);
  const subWidth = hasSub ? Math.ceil(displaySub.length * subCharW + padX * 2) : 0;
  const pillW = Math.min(safeMaxW, Math.max(36, textWidth, subWidth));
  const pillH = hasSub ? Math.max(36, Math.round(fs * 2 + 14)) : Math.max(24, Math.round(fs + 12));

  let rectX = x - pillW / 2;
  if (anchor === 'start') {
    rectX = x;
  } else if (anchor === 'end') {
    rectX = x - pillW;
  }

  const textX = rectX + pillW / 2;
  const svgAnchor = 'middle';

  const rectY = y - pillH / 2;
  const mainY = hasSub ? rectY + pillH * 0.34 : y;
  const subY = rectY + pillH * 0.72;

  return (
    `<g class="wp-pill-label">` +
    `<rect x="${rectX.toFixed(1)}" y="${rectY.toFixed(1)}" width="${pillW.toFixed(1)}" height="${pillH.toFixed(1)}" rx="12" fill="${palette.fill}" stroke="${palette.stroke}" stroke-width="1.2" filter="url(#wp-shadow-sm)"/>` +
    `<text x="${textX.toFixed(1)}" y="${mainY.toFixed(1)}" text-anchor="${svgAnchor}" dominant-baseline="central" fill="${palette.fg}" font-family="Inter, system-ui, sans-serif" font-size="${fs}" font-weight="700" style="font-variant-numeric: tabular-nums">${escapeSvgText(displayText)}</text>` +
    (hasSub
      ? `<text x="${textX.toFixed(1)}" y="${subY.toFixed(1)}" text-anchor="${svgAnchor}" dominant-baseline="central" fill="${palette.subFg}" font-family="Inter, system-ui, sans-serif" font-size="${subFs}" font-weight="600">${escapeSvgText(displaySub)}</text>`
      : '') +
    `</g>`
  );
}

export function renderHitTarget({
  id = '',
  x = 0,
  y = 0,
  width = 48,
  height = 48,
  label = '',
  role = 'button',
  active = false,
  done = false,
  disabled = false,
  content = '',
  dataAttrs = {},
  minHit = 56,
  showRing = true,
  shape = 'rect',
} = {}) {
  const safeW = Math.max(1, Number(width) || 48);
  const safeH = Math.max(1, Number(height) || 48);
  const safeMinHit = Math.max(48, Number(minHit) || 56);
  const hitW = Math.max(safeW, safeMinHit);
  const hitH = Math.max(safeH, safeMinHit);
  const cx = x + safeW / 2;
  const cy = y + safeH / 2;
  const hitX = cx - hitW / 2;
  const hitY = cy - hitH / 2;

  const classes = [
    'wp-hit-target',
    active ? 'is-active' : '',
    done ? 'is-done' : '',
    disabled ? 'is-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const serializedDataAttrs = Object.entries(dataAttrs || {})
    .filter(([key]) => /^[a-z0-9-]+$/i.test(key))
    .map(([key, val]) => ` data-${key}="${escapeSvgText(val)}"`)
    .join('');

  const idAttr = id ? ` id="${escapeSvgText(id)}"` : '';
  const disabledAttr = disabled ? ' aria-disabled="true"' : '';
  const ringRadius = (Math.max(safeW, safeH) / 2 + 3).toFixed(1);
  let ringMarkup = '';
  if (showRing) {
    ringMarkup =
      shape === 'circle'
        ? `<circle class="wp-hit-ring${active ? ' wp-pulse' : ''}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${ringRadius}"/>`
        : `<rect class="wp-hit-ring${active ? ' wp-pulse' : ''}" x="${(x - 3).toFixed(1)}" y="${(y - 3).toFixed(1)}" width="${(safeW + 6).toFixed(1)}" height="${(safeH + 6).toFixed(1)}" rx="8"/>`;
  } else if (!disabled) {
    ringMarkup =
      shape === 'circle'
        ? `<circle class="wp-hit-ring wp-hit-ring-focus-only" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${ringRadius}" fill="none" stroke="transparent" stroke-width="2"/>`
        : `<rect class="wp-hit-ring wp-hit-ring-focus-only" x="${(x - 3).toFixed(1)}" y="${(y - 3).toFixed(1)}" width="${(safeW + 6).toFixed(1)}" height="${(safeH + 6).toFixed(1)}" rx="8" fill="none" stroke="transparent" stroke-width="2"/>`;
  }

  return (
    `<g${idAttr} class="${classes}" role="${escapeSvgText(role)}" tabindex="${disabled ? '-1' : '0'}" aria-label="${escapeSvgText(label)}" aria-pressed="${active ? 'true' : 'false'}"${disabledAttr}${serializedDataAttrs}>` +
    `${content}` +
    ringMarkup +
    `<rect class="wp-hit-box" x="${hitX.toFixed(1)}" y="${hitY.toFixed(1)}" width="${hitW.toFixed(1)}" height="${hitH.toFixed(1)}" rx="8" fill="transparent"/>` +
    `</g>`
  );
}

export function renderDimensionLine({
  x1 = 0,
  y1 = 0,
  x2 = 100,
  y2 = 0,
  label = '',
  offset = 0,
  tone = 'light',
  unit = '',
  maxWidth = 220,
} = {}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const off = Number(offset) || 0;
  const lx1 = x1 + nx * off;
  const ly1 = y1 + ny * off;
  const lx2 = x2 + nx * off;
  const ly2 = y2 + ny * off;

  let witnessMarkup = '';
  if (off !== 0) {
    const ext = off > 0 ? 5 : -5;
    const wx1 = lx1 + nx * ext;
    const wy1 = ly1 + ny * ext;
    const wx2 = lx2 + nx * ext;
    const wy2 = ly2 + ny * ext;
    witnessMarkup =
      `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${wx1.toFixed(1)}" y2="${wy1.toFixed(1)}" stroke="#64748B" stroke-width="1" stroke-dasharray="2 2"/>` +
      `<line x1="${x2.toFixed(1)}" y1="${y2.toFixed(1)}" x2="${wx2.toFixed(1)}" y2="${wy2.toFixed(1)}" stroke="#64748B" stroke-width="1" stroke-dasharray="2 2"/>`;
  }

  const mx = (lx1 + lx2) / 2;
  const my = (ly1 + ly2) / 2;
  const fullLabel = unit ? `${label} ${unit}`.trim() : String(label ?? '');
  const safeMaxWidth = Math.max(80, Number(maxWidth) || 220);

  return (
    `<g class="wp-dim-line">` +
    witnessMarkup +
    `<line x1="${lx1.toFixed(1)}" y1="${ly1.toFixed(1)}" x2="${lx2.toFixed(1)}" y2="${ly2.toFixed(1)}" stroke="#1B1918" stroke-width="1.5" marker-start="url(#wp-arrow-start)" marker-end="url(#wp-arrow-end)"/>` +
    (fullLabel
      ? renderPillLabel({
          x: mx,
          y: my,
          text: fullLabel,
          tone,
          fontSize: 11,
          maxWidth: safeMaxWidth,
        })
      : '') +
    `</g>`
  );
}

export function renderRolmaat({
  x = 0,
  y = 0,
  lengthPx = 220,
  readingMm = 1000,
  maxPx = 320,
  showBadge = true,
} = {}) {
  const safeMax = Math.max(60, Number(maxPx) || 320);
  const bladeLen = Math.max(40, Math.min(Number(lengthPx) || 0, safeMax));
  const safeMm = Math.max(0, Math.round(Number(readingMm) || 0));

  let ticks = '';
  for (let i = 10; i < bladeLen - 4; i += 10) {
    const tx = 44 + i;
    const isMajor = i % 100 === 0;
    const isMed = !isMajor && i % 50 === 0;
    const h = isMajor ? 13 : isMed ? 9 : 5;
    ticks += `<line x1="${tx}" y1="8" x2="${tx}" y2="${8 + h}" stroke="#1B1918" stroke-width="${isMajor ? 1.4 : 0.9}"/>`;
    if (isMajor && i <= bladeLen - 18) {
      ticks += `<text x="${tx}" y="30" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="9" font-weight="700" style="font-variant-numeric: tabular-nums">${i / 10}</text>`;
    }
  }

  const hookX = 44 + bladeLen;

  return (
    `<g class="wp-rolmaat" transform="translate(${x}, ${y})">` +
    `<rect x="0" y="0" width="46" height="42" rx="8" fill="#1B1918" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="6" y="6" width="28" height="30" rx="5" fill="#ED1A3B"/>` +
    `<rect x="13" y="-3" width="14" height="5" rx="2" fill="#3F3B38"/>` +
    `<circle cx="20" cy="21" r="7" fill="#1B1918" opacity="0.22"/>` +
    `<rect x="44" y="8" width="${bladeLen.toFixed(1)}" height="26" fill="#FACC15" stroke="#854D0E" stroke-width="1"/>` +
    `<rect x="44" y="25" width="${bladeLen.toFixed(1)}" height="9" fill="#EAB308" opacity="0.72"/>` +
    ticks +
    `<path d="M${hookX.toFixed(1)} 7 h5 v29 h-5 v-5 h2 v-24 z" fill="url(#wp-grad-steel)" stroke="#475569" stroke-width="1"/>` +
    `<circle cx="${(hookX - 4).toFixed(1)}" cy="16" r="1.5" fill="#475569"/>` +
    `<circle cx="${(hookX - 4).toFixed(1)}" cy="26" r="1.5" fill="#475569"/>` +
    (showBadge
      ? renderPillLabel({
          x: 44 + bladeLen / 2,
          y: -14,
          text: `${safeMm} mm`,
          tone: 'dark',
          fontSize: 12,
          maxWidth: 130,
        })
      : '') +
    `</g>`
  );
}

export function renderWaterpas({
  x = 0,
  y = 0,
  width = 220,
  tiltDeg = 0,
  toleranceDeg = 0.5,
  label = '',
} = {}) {
  const w = Math.max(150, Number(width) || 220);
  const tilt = Number.isFinite(Number(tiltDeg)) ? Number(tiltDeg) : 0;
  const tol = Math.max(0.05, Number(toleranceDeg) || 0.5);
  const isLevel = Math.abs(tilt) <= tol;
  const clamped = Math.max(-1, Math.min(1, tilt / 5));
  const bubbleDx = Number((-clamped * 18).toFixed(2));
  const cx = w / 2;

  const statusText = isLevel
    ? label
      ? `${label}: Waterpas ✓`
      : 'Waterpas ✓'
    : `${label ? `${label}: ` : ''}${tilt > 0 ? '+' : ''}${tilt.toFixed(1)}°`;

  const statusTone = isLevel
    ? 'ok'
    : Math.abs(tilt) > tol * 3
      ? 'danger'
      : 'warn';

  return (
    `<g class="wp-waterpas" transform="translate(${x}, ${y})">` +
    `<rect x="0" y="0" width="${w}" height="34" rx="5" fill="#FACC15" stroke="#CA8A04" stroke-width="1.2" filter="url(#wp-shadow-sm)"/>` +
    `<rect x="0" y="0" width="14" height="34" rx="4" fill="#1B1918"/>` +
    `<rect x="${w - 14}" y="0" width="14" height="34" rx="4" fill="#1B1918"/>` +
    `<rect x="14" y="28" width="${w - 28}" height="3" fill="#ED1A3B"/>` +
    `<rect x="${(cx - 34).toFixed(1)}" y="7" width="68" height="20" rx="10" fill="url(#wp-grad-vial)" stroke="#3F6212" stroke-width="1.2"${isLevel ? ' filter="url(#wp-glow-ok)"' : ''}/>` +
    `<ellipse cx="${(cx + bubbleDx).toFixed(2)}" cy="17" rx="10" ry="6" fill="#F7FEE7" stroke="#3F6212" stroke-width="1"/>` +
    `<path d="M${(cx + bubbleDx - 5).toFixed(2)} 14 Q${(cx + bubbleDx).toFixed(2)} 11.5 ${(cx + bubbleDx + 5).toFixed(2)} 14" fill="none" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round"/>` +
    `<line x1="${(cx - 11).toFixed(1)}" y1="7" x2="${(cx - 11).toFixed(1)}" y2="27" stroke="#1B1918" stroke-width="1.4"/>` +
    `<line x1="${(cx + 11).toFixed(1)}" y1="7" x2="${(cx + 11).toFixed(1)}" y2="27" stroke="#1B1918" stroke-width="1.4"/>` +
    renderPillLabel({
      x: cx,
      y: 50,
      text: statusText,
      tone: statusTone,
      fontSize: 11,
      maxWidth: Math.max(160, w),
    }) +
    `</g>`
  );
}

function parseFiniteThreshold(value) {
  if (value === null || value === undefined || value === '' || typeof value === 'boolean') {
    return null;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

export function renderGauge({
  x = 0,
  y = 0,
  width = 185,
  value = 0,
  max = 100,
  unit = '',
  label = '',
  dangerThreshold = null,
  warnThreshold = null,
  invertDanger = false,
} = {}) {
  const w = Math.max(130, Number(width) || 185);
  const safeMax = Number(max) > 0 ? Number(max) : 100;
  const numVal = Number.isFinite(Number(value)) ? Number(value) : 0;
  const ratio = Math.max(0, Math.min(1, numVal / safeMax));

  const dangerVal = parseFiniteThreshold(dangerThreshold);
  const warnVal = parseFiniteThreshold(warnThreshold);

  const isDanger =
    dangerVal !== null &&
    (invertDanger ? numVal <= dangerVal : numVal >= dangerVal);
  const isWarn =
    !isDanger &&
    warnVal !== null &&
    (invertDanger ? numVal <= warnVal : numVal >= warnVal);

  const barColor = isDanger ? '#DC2626' : isWarn ? '#D97706' : '#15803D';
  const valueColor = isDanger ? '#991B1B' : isWarn ? '#92400E' : '#166534';

  const trackW = w - 24;
  const fillW = Math.round(trackW * ratio);
  const maxLabelChars = Math.max(5, Math.floor((w - 86) / 6.8));
  const safeLabel = truncateText(label, maxLabelChars);
  const valueText = unit ? `${numVal} ${unit}`.trim() : String(numVal);

  let thresholdTick = '';
  if (dangerVal !== null) {
    const tRatio = Math.max(0, Math.min(1, dangerVal / safeMax));
    const tx = 12 + trackW * tRatio;
    thresholdTick = `<line x1="${tx.toFixed(1)}" y1="29" x2="${tx.toFixed(1)}" y2="45" stroke="#1B1918" stroke-width="1.8" stroke-linecap="round"/>`;
  }

  return (
    `<g class="wp-gauge" transform="translate(${x}, ${y})">` +
    `<rect x="0" y="0" width="${w}" height="54" rx="10" fill="#FFFFFF" stroke="#CBD2DC" stroke-width="1.2" filter="url(#wp-shadow-sm)"/>` +
    `<text x="12" y="19" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="700">${escapeSvgText(safeLabel)}</text>` +
    `<text x="${w - 12}" y="19" text-anchor="end" fill="${valueColor}" font-family="Inter, system-ui, sans-serif" font-size="11.5" font-weight="800" style="font-variant-numeric: tabular-nums">${escapeSvgText(valueText)}</text>` +
    `<rect x="12" y="32" width="${trackW}" height="10" rx="5" fill="#E2E5EA"/>` +
    `<rect x="12" y="32" width="${fillW}" height="10" rx="5" fill="${barColor}"/>` +
    thresholdTick +
    `</g>`
  );
}

function buildRosettePoints(cx, cy, outerR, innerR, points) {
  const coords = [];
  const total = points * 2;
  for (let i = 0; i < total; i += 1) {
    const angle = (Math.PI * 2 * i) / total - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    coords.push(`${(cx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`);
  }
  return coords.join(' ');
}

export function renderCertSeal({ size = 104, standalone = true, x = 0, y = 0 } = {}) {
  const safeSize = Math.max(48, Number(size) || 104);
  const rosette = buildRosettePoints(60, 60, 56, 49, 24);
  const inner =
    `<polygon points="${rosette}" fill="#ED1A3B" stroke="#C81430" stroke-width="1.5"/>` +
    `<circle cx="60" cy="60" r="45" fill="#C81430" stroke="#FFFFFF" stroke-width="1.8"/>` +
    `<circle cx="60" cy="60" r="40.5" fill="#FFFFFF" stroke="#ED1A3B" stroke-width="1.2" stroke-dasharray="2.5 2"/>` +
    `<text x="60" y="38.5" text-anchor="middle" fill="#1B1918" font-family="Inter, system-ui, sans-serif" font-size="7.2" font-weight="800" letter-spacing="0.05em">WESTPOORT</text>` +
    `<path d="M43 46 H51 V66 H75 V73 H43 Z" fill="#1B1918" opacity="0.16"/>` +
    `<path d="M44 61 L55 71 L76 48" fill="none" stroke="#166534" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<rect x="26" y="77" width="68" height="17" rx="8.5" fill="#1B1918"/>` +
    `<text x="60" y="88.5" text-anchor="middle" fill="#FFFFFF" font-family="Inter, system-ui, sans-serif" font-size="9" font-weight="800" letter-spacing="0.08em">GESLAAGD</text>`;

  if (standalone) {
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${safeSize}" height="${safeSize}" role="img" aria-label="Officieel keurmerk MBO College Westpoort — Geslaagd" class="wp-cert-seal">` +
      inner +
      `</svg>`
    );
  }
  return `<g class="wp-cert-seal" transform="translate(${x}, ${y})">${inner}</g>`;
}
