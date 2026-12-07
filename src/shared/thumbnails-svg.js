export const THUMBNAIL_VIEWBOX = '0 0 320 140';

export const THUMBNAIL_IDS = Object.freeze([
  'b1-k1-w1',
  'b1-k1-w2',
  'b1-k1-w3',
  'b1-k1-w4',
  'b1-k1-w5',
  'b1-k1-w6',
  'b1-k1-w7',
  'b1-k1-w8',
  'p2-k1-w1',
  'p2-k1-w2',
  'p2-k1-w3',
  'p2-k1-w4',
  'p2-k1-w5',
]);

function safeString(value, fallback = '') {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'boolean') return String(value);
  return fallback;
}

function escapeXml(value) {
  return safeString(value, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderBadgeStamp(text, cx, cy, fill = '#1B1918', ink = '#FFFFFF') {
  const safe = escapeXml(text);
  const safeFill = escapeXml(safeString(fill, '#1B1918') || '#1B1918');
  const safeInk = escapeXml(safeString(ink, '#FFFFFF') || '#FFFFFF');
  const w = Math.max(54, safe.length * 6.4 + 16);
  const h = 19;
  const x = (cx - w / 2).toFixed(1);
  const y = (cy - h / 2).toFixed(1);
  return (
    `<g>` +
    `<rect x="${x}" y="${y}" width="${w.toFixed(1)}" height="${h}" rx="9.5" fill="${safeFill}" opacity="0.94"/>` +
    `<text x="${cx}" y="${(cy + 3.4).toFixed(1)}" text-anchor="middle" fill="${safeInk}" font-family="Inter, system-ui, -apple-system, sans-serif" font-size="9.5" font-weight="800" letter-spacing="0.03em">${safe}</text>` +
    `</g>`
  );
}

function wrapThumb(prefix, defsExtra, body, options) {
  const opts = options && typeof options === 'object' ? options : {};
  const safePrefix = escapeXml(safeString(prefix, 'thumb') || 'thumb');
  const safeClass = escapeXml(safeString(opts.className, 'wp-thumb-svg'));
  const decorative = opts.decorative !== undefined ? Boolean(opts.decorative) : true;
  const safeLabel = escapeXml(safeString(opts.label, '').trim() || 'Werkproces illustratie');
  const safeBgTop = escapeXml(safeString(opts.bgTop, '#F8FAFC') || '#F8FAFC');
  const safeBgBottom = escapeXml(safeString(opts.bgBottom, '#EEF2F7') || '#EEF2F7');
  const safeGridStroke = escapeXml(safeString(opts.gridStroke, '#CBD5E1') || '#CBD5E1');
  const safeAccent = escapeXml(safeString(opts.accent, '#ED1A3B') || '#ED1A3B');

  const a11yAttrs = decorative
    ? 'aria-hidden="true" focusable="false"'
    : `role="img" aria-label="${safeLabel}"`;

  return (
    `<svg viewBox="${THUMBNAIL_VIEWBOX}" preserveAspectRatio="xMidYMid slice" class="${safeClass}" ${a11yAttrs}>` +
    `<defs>` +
    `<linearGradient id="${safePrefix}-bg" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0%" stop-color="${safeBgTop}"/>` +
    `<stop offset="100%" stop-color="${safeBgBottom}"/>` +
    `</linearGradient>` +
    `<pattern id="${safePrefix}-grid" width="20" height="20" patternUnits="userSpaceOnUse">` +
    `<path d="M20 0H0V20" fill="none" stroke="${safeGridStroke}" stroke-width="0.7" opacity="0.55"/>` +
    `</pattern>` +
    defsExtra +
    `</defs>` +
    `<rect x="0" y="0" width="320" height="140" fill="url(#${safePrefix}-bg)"/>` +
    `<rect x="0" y="0" width="320" height="140" fill="url(#${safePrefix}-grid)"/>` +
    `<path d="M294 131 H308 V119" fill="none" stroke="${safeAccent}" stroke-width="2" stroke-linecap="round" opacity="0.6"/>` +
    `<line x1="12" y1="131" x2="54" y2="131" stroke="#94A3B8" stroke-width="1.2" opacity="0.65"/>` +
    `<line x1="12" y1="127" x2="12" y2="133" stroke="#94A3B8" stroke-width="1.2" opacity="0.65"/>` +
    `<line x1="33" y1="128" x2="33" y2="133" stroke="#94A3B8" stroke-width="1.2" opacity="0.65"/>` +
    `<line x1="54" y1="127" x2="54" y2="133" stroke="#94A3B8" stroke-width="1.2" opacity="0.65"/>` +
    body +
    `</svg>`
  );
}

const THUMBNAIL_RENDERERS = {
  // 1. B1-K1-W1: Richt werkplek in (Bouwplaats-inrichter & NEN 3140 keuring)
  'b1-k1-w1': (opts) => {
    const p = 'thumb-b1w1';
    const defs =
      `<linearGradient id="${p}-wood" x1="0" y1="0" x2="1" y2="0">` +
      `<stop offset="0%" stop-color="#EED4A4"/><stop offset="100%" stop-color="#D4A359"/>` +
      `</linearGradient>` +
      `<linearGradient id="${p}-tarp" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="#3B82F6"/><stop offset="100%" stop-color="#1D4ED8"/>` +
      `</linearGradient>`;
    const body =
      // Site isometric ground pad
      `<polygon points="22,108 164,84 300,108 164,132" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.2"/>` +
      // Timber stack on 3 bearers + weather tarp
      `<rect x="44" y="96" width="12" height="7" rx="1.5" fill="#78350F"/>` +
      `<rect x="74" y="96" width="12" height="7" rx="1.5" fill="#78350F"/>` +
      `<rect x="104" y="96" width="12" height="7" rx="1.5" fill="#78350F"/>` +
      `<rect x="38" y="83" width="84" height="13" rx="2" fill="url(#${p}-wood)" stroke="#9A6728" stroke-width="1.2"/>` +
      `<rect x="42" y="71" width="76" height="12" rx="2" fill="url(#${p}-wood)" stroke="#9A6728" stroke-width="1.2"/>` +
      `<path d="M36 74 L80 54 L126 74 L120 82 L80 64 L42 82 Z" fill="url(#${p}-tarp)" stroke="#1E3A8A" stroke-width="1.1"/>` +
      // Red/white double-rail edge protection + toe-board
      `<rect x="150" y="42" width="5" height="60" rx="1" fill="#1B1918"/>` +
      `<rect x="226" y="42" width="5" height="60" rx="1" fill="#1B1918"/>` +
      `<rect x="148" y="48" width="86" height="7" rx="2" fill="#ED1A3B"/>` +
      `<rect x="166" y="48" width="14" height="7" fill="#FFFFFF"/>` +
      `<rect x="196" y="48" width="14" height="7" fill="#FFFFFF"/>` +
      `<rect x="148" y="68" width="86" height="6" rx="2" fill="#ED1A3B"/>` +
      `<rect x="178" y="68" width="14" height="6" fill="#FFFFFF"/>` +
      `<rect x="150" y="90" width="81" height="10" rx="1.5" fill="#D97706" stroke="#92400E" stroke-width="1"/>` +
      // Black/yellow cable bridge
      `<polygon points="104,116 146,108 160,115 118,123" fill="#1B1918"/>` +
      `<line x1="114" y1="115" x2="148" y2="109" stroke="#FACC15" stroke-width="3" stroke-dasharray="6 4"/>` +
      // Green NEN 3140 shield with check mark
      `<path d="M266 56 L286 63 V79 C286 92 276 101 266 106 C256 101 246 92 246 79 V63 Z" fill="#15803D" stroke="#FFFFFF" stroke-width="2"/>` +
      `<path d="M256 80 L263 87 L277 72" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      renderBadgeStamp('NEN 3140', 264, 24, '#1B1918', '#FFFFFF');
    return wrapThumb(p, defs, body, opts);
  },

  // 2. B1-K1-W2: Zet bouwwerk uit en controleert maatvoering (3-4-5 & Bouwlaser)
  'b1-k1-w2': (opts) => {
    const p = 'thumb-b1w2';
    const defs =
      `<linearGradient id="${p}-timber" x1="0" y1="0" x2="1" y2="0">` +
      `<stop offset="0%" stop-color="#EED4A4"/><stop offset="100%" stop-color="#C99349"/>` +
      `</linearGradient>`;
    const body =
      // Batter-board (bouwraam) left & top posts + horizontal boards
      `<rect x="26" y="34" width="7" height="84" rx="1.5" fill="#9A6728"/>` +
      `<rect x="74" y="102" width="7" height="24" rx="1.5" fill="#9A6728"/>` +
      `<rect x="20" y="42" width="58" height="10" rx="2" fill="url(#${p}-timber)" stroke="#854D0E" stroke-width="1"/>` +
      `<rect x="24" y="106" width="164" height="10" rx="2" fill="url(#${p}-timber)" stroke="#854D0E" stroke-width="1"/>` +
      `<rect x="176" y="100" width="7" height="26" rx="1.5" fill="#9A6728"/>` +
      // 3-4-5 right-angle stringline triangle
      `<polygon points="54,48 54,108 168,108" fill="#ED1A3B" opacity="0.1"/>` +
      `<line x1="54" y1="30" x2="54" y2="118" stroke="#ED1A3B" stroke-width="2"/>` +
      `<line x1="36" y1="108" x2="190" y2="108" stroke="#ED1A3B" stroke-width="2"/>` +
      `<line x1="54" y1="48" x2="168" y2="108" stroke="#15803D" stroke-width="2.2" stroke-dasharray="5 3"/>` +
      // Square right-angle marker at (54, 108)
      `<path d="M54 94 H68 V108" fill="none" stroke="#1B1918" stroke-width="1.8"/>` +
      `<circle cx="54" cy="48" r="3.8" fill="#ED1A3B" stroke="#FFFFFF" stroke-width="1.4"/>` +
      `<circle cx="54" cy="108" r="3.8" fill="#1B1918" stroke="#FFFFFF" stroke-width="1.4"/>` +
      `<circle cx="168" cy="108" r="3.8" fill="#15803D" stroke="#FFFFFF" stroke-width="1.4"/>` +
      // Rotating laser on tripod (right side)
      `<line x1="256" y1="68" x2="232" y2="124" stroke="#475569" stroke-width="3" stroke-linecap="round"/>` +
      `<line x1="256" y1="68" x2="256" y2="126" stroke="#334155" stroke-width="3" stroke-linecap="round"/>` +
      `<line x1="256" y1="68" x2="280" y2="124" stroke="#475569" stroke-width="3" stroke-linecap="round"/>` +
      `<rect x="244" y="42" width="24" height="24" rx="4" fill="#ED1A3B" stroke="#1B1918" stroke-width="1.5"/>` +
      `<rect x="248" y="34" width="16" height="9" rx="2" fill="#1B1918"/>` +
      `<circle cx="256" cy="39" r="3" fill="#FCA5A5"/>` +
      // Horizontal laser beam
      `<line x1="88" y1="39" x2="244" y2="39" stroke="#ED1A3B" stroke-width="1.8" stroke-dasharray="7 4"/>` +
      `<line x1="268" y1="39" x2="306" y2="39" stroke="#ED1A3B" stroke-width="1.8" stroke-dasharray="7 4"/>` +
      renderBadgeStamp('3-4-5', 112, 84, '#1B1918', '#FFFFFF');
    return wrapThumb(p, defs, body, opts);
  },

  // 3. B1-K1-W3: Verwijdert constructiedelen (Röntgen-scan & bouwstempels)
  'b1-k1-w3': (opts) => {
    const p = 'thumb-b1w3';
    const defs =
      `<linearGradient id="${p}-xray" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0%" stop-color="#0F172A"/><stop offset="100%" stop-color="#1E293B"/>` +
      `</linearGradient>` +
      `<linearGradient id="${p}-steel" x1="0" y1="0" x2="1" y2="0">` +
      `<stop offset="0%" stop-color="#94A3B8"/><stop offset="50%" stop-color="#E2E8F0"/><stop offset="100%" stop-color="#64748B"/>` +
      `</linearGradient>`;
    const body =
      // Left: renovation wall + X-ray scan window revealing electric & water conduits
      `<rect x="18" y="44" width="128" height="78" rx="4" fill="#B45309" opacity="0.24" stroke="#9A3412" stroke-width="1.2"/>` +
      `<line x1="18" y1="62" x2="146" y2="62" stroke="#9A3412" stroke-width="0.9" opacity="0.5"/>` +
      `<line x1="18" y1="80" x2="146" y2="80" stroke="#9A3412" stroke-width="0.9" opacity="0.5"/>` +
      `<line x1="18" y1="98" x2="146" y2="98" stroke="#9A3412" stroke-width="0.9" opacity="0.5"/>` +
      `<rect x="30" y="50" width="104" height="64" rx="6" fill="url(#${p}-xray)" stroke="#38BDF8" stroke-width="1.8"/>` +
      // Hidden utilities inside X-ray frame
      `<path d="M40 98 V74 H92 V58" fill="none" stroke="#FACC15" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M56 106 V86 H120 V64" fill="none" stroke="#38BDF8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="92" cy="74" r="4" fill="#FACC15"/>` +
      `<circle cx="120" cy="86" r="4" fill="#38BDF8"/>` +
      // Right: headbeam (onderslagbalk), soleplate (slof), 2 acro-props (bouwstempels)
      `<rect x="166" y="42" width="134" height="12" rx="2" fill="#D9AC6C" stroke="#854D0E" stroke-width="1.2"/>` +
      `<rect x="166" y="114" width="134" height="10" rx="2" fill="#D9AC6C" stroke="#854D0E" stroke-width="1.2"/>` +
      // Acro-prop 1
      `<rect x="196" y="54" width="8" height="60" fill="url(#${p}-steel)" stroke="#475569" stroke-width="1"/>` +
      `<rect x="190" y="54" width="20" height="4" fill="#1B1918"/>` +
      `<rect x="190" y="110" width="20" height="4" fill="#1B1918"/>` +
      `<rect x="192" y="80" width="16" height="8" rx="2" fill="#ED1A3B"/>` +
      // Acro-prop 2
      `<rect x="262" y="54" width="8" height="60" fill="url(#${p}-steel)" stroke="#475569" stroke-width="1"/>` +
      `<rect x="256" y="54" width="20" height="4" fill="#1B1918"/>` +
      `<rect x="256" y="110" width="20" height="4" fill="#1B1918"/>` +
      `<rect x="258" y="80" width="16" height="8" rx="2" fill="#ED1A3B"/>` +
      // 3 downward structural load arrows
      `<path d="M188 18 V35 M183 30 L188 36 L193 30" fill="none" stroke="#ED1A3B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M233 18 V35 M228 30 L233 36 L238 30" fill="none" stroke="#ED1A3B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M278 18 V35 M273 30 L278 36 L283 30" fill="none" stroke="#ED1A3B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      renderBadgeStamp('RÖNTGEN', 66, 24, '#1B1918', '#FFFFFF');
    return wrapThumb(p, defs, body, opts);
  },

  // 4. B1-K1-W4: Stelt hulp- en ondersteuningsconstructies (Profiel + Bekisting)
  'b1-k1-w4': (opts) => {
    const p = 'thumb-b1w4';
    const defs =
      `<linearGradient id="${p}-betonplex" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="#6B3624"/><stop offset="100%" stop-color="#4A2215"/>` +
      `</linearGradient>` +
      `<linearGradient id="${p}-vial" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="#BEF264"/><stop offset="100%" stop-color="#4ADE80"/>` +
      `</linearGradient>`;
    const body =
      // Left: vertical masonry profile + 2 braces + spirit level bubble vial
      `<line x1="18" y1="122" x2="148" y2="122" stroke="#64748B" stroke-width="2"/>` +
      `<rect x="74" y="40" width="12" height="82" rx="1.5" fill="#EED4A4" stroke="#9A6728" stroke-width="1.2"/>` +
      `<line x1="74" y1="62" x2="34" y2="122" stroke="#C99349" stroke-width="5" stroke-linecap="round"/>` +
      `<line x1="86" y1="70" x2="126" y2="122" stroke="#B37E3C" stroke-width="5" stroke-linecap="round"/>` +
      // Spirit level housing + centered bubble
      `<rect x="96" y="42" width="46" height="15" rx="3" fill="#FACC15" stroke="#1B1918" stroke-width="1.2"/>` +
      `<rect x="106" y="45" width="26" height="9" rx="4" fill="url(#${p}-vial)" stroke="#15803D" stroke-width="0.9"/>` +
      `<ellipse cx="119" cy="49.5" rx="4.5" ry="2.8" fill="#FFFFFF" opacity="0.88"/>` +
      `<line x1="113" y1="45" x2="113" y2="54" stroke="#1B1918" stroke-width="1"/>` +
      `<line x1="125" y1="45" x2="125" y2="54" stroke="#1B1918" stroke-width="1"/>` +
      // Right: betonplex wall formwork + wet concrete + walers + dense bottom tie-rods + pressure triangle
      `<rect x="174" y="34" width="16" height="88" rx="1.5" fill="url(#${p}-betonplex)" stroke="#2E130B" stroke-width="1.2"/>` +
      `<rect x="234" y="34" width="16" height="88" rx="1.5" fill="url(#${p}-betonplex)" stroke="#2E130B" stroke-width="1.2"/>` +
      `<rect x="190" y="46" width="44" height="76" fill="#94A3B8"/>` +
      `<path d="M190 46 Q201 41 212 46 T234 46" fill="none" stroke="#64748B" stroke-width="2"/>` +
      // Tie-rods (denser at bottom for hydrostatic concrete pressure)
      `<line x1="164" y1="54" x2="260" y2="54" stroke="#1B1918" stroke-width="2.5"/>` +
      `<line x1="164" y1="84" x2="260" y2="84" stroke="#1B1918" stroke-width="2.5"/>` +
      `<line x1="164" y1="102" x2="260" y2="102" stroke="#1B1918" stroke-width="2.5"/>` +
      `<line x1="164" y1="114" x2="260" y2="114" stroke="#1B1918" stroke-width="2.5"/>` +
      `<circle cx="164" cy="102" r="3" fill="#ED1A3B"/>` +
      `<circle cx="260" cy="102" r="3" fill="#ED1A3B"/>` +
      `<circle cx="164" cy="114" r="3" fill="#ED1A3B"/>` +
      `<circle cx="260" cy="114" r="3" fill="#ED1A3B"/>` +
      // Hydrostatic pressure triangle on far right
      `<polygon points="274,46 274,120 304,120" fill="#ED1A3B" opacity="0.22" stroke="#ED1A3B" stroke-width="1.4"/>` +
      renderBadgeStamp('±1 mm/m', 66, 24, '#1B1918', '#FFFFFF');
    return wrapThumb(p, defs, body, opts);
  },

  // 5. B1-K1-W5: Bewerkt bouwmaterialen (Cirkelzaagtafel, spouwmes & halfhout)
  'b1-k1-w5': (opts) => {
    const p = 'thumb-b1w5';
    const defs =
      `<linearGradient id="${p}-steel" x1="0" y1="0" x2="1" y2="0">` +
      `<stop offset="0%" stop-color="#CBD5E1"/><stop offset="50%" stop-color="#F1F5F9"/><stop offset="100%" stop-color="#94A3B8"/>` +
      `</linearGradient>` +
      `<linearGradient id="${p}-vuren" x1="0" y1="0" x2="1" y2="0">` +
      `<stop offset="0%" stop-color="#F2DBA9"/><stop offset="100%" stop-color="#D49F55"/>` +
      `</linearGradient>`;
    const body =
      // Saw table base & brushed steel tabletop
      `<rect x="26" y="76" width="166" height="14" rx="3" fill="url(#${p}-steel)" stroke="#475569" stroke-width="1.4"/>` +
      `<rect x="38" y="90" width="142" height="34" rx="2" fill="#1B1918"/>` +
      `<rect x="52" y="96" width="38" height="16" rx="2" fill="#2E2A28" stroke="#57534E" stroke-width="1"/>` +
      `<circle cx="64" cy="104" r="4" fill="#15803D"/>` +
      `<circle cx="78" cy="104" r="4" fill="#ED1A3B"/>` +
      // Circular saw blade rising from slot + teeth ring
      `<circle cx="110" cy="76" r="24" fill="#E2E8F0" stroke="#475569" stroke-width="1.6"/>` +
      `<circle cx="110" cy="76" r="24" fill="none" stroke="#1B1918" stroke-width="3" stroke-dasharray="3.5 3.5"/>` +
      `<circle cx="110" cy="76" r="5" fill="#64748B"/>` +
      `<rect x="26" y="76" width="166" height="14" rx="3" fill="url(#${p}-steel)" stroke="#475569" stroke-width="1.4"/>` +
      // Red riving knife (spouwmes) & clear-blue guard hood
      `<path d="M134 76 C138 58 134 48 122 44 L126 52 C130 57 130 66 128 76 Z" fill="#ED1A3B"/>` +
      `<path d="M84 54 C96 42 124 42 138 54 L138 66 H84 Z" fill="#38BDF8" opacity="0.34" stroke="#0284C7" stroke-width="1.5"/>` +
      // Parallel fence
      `<rect x="148" y="60" width="36" height="16" rx="2" fill="#334155" stroke="#1B1918" stroke-width="1"/>` +
      // Right: Golden vuren half-lap beam + steel try-square (winkelhaak)
      `<path d="M206 58 H298 V78 H266 V94 H206 Z" fill="url(#${p}-vuren)" stroke="#9A6728" stroke-width="1.4"/>` +
      `<line x1="212" y1="68" x2="292" y2="68" stroke="#B37E3C" stroke-width="1" opacity="0.6"/>` +
      `<rect x="256" y="48" width="9" height="62" rx="1.5" fill="#1E3A8A"/>` +
      `<rect x="256" y="98" width="46" height="12" rx="1.5" fill="#94A3B8" stroke="#334155" stroke-width="1"/>` +
      renderBadgeStamp('±1 mm', 266, 24, '#1B1918', '#FFFFFF');
    return wrapThumb(p, defs, body, opts);
  },

  // 6. B1-K1-W6: Plaatst prefab elementen (Kraan-hijsregie & Prefab HSB)
  'b1-k1-w6': (opts) => {
    const p = 'thumb-b1w6';
    const defs =
      `<linearGradient id="${p}-crane" x1="0" y1="0" x2="1" y2="0">` +
      `<stop offset="0%" stop-color="#FACC15"/><stop offset="100%" stop-color="#EAB308"/>` +
      `</linearGradient>`;
    const body =
      // Tower crane lattice jib at top
      `<rect x="16" y="16" width="288" height="13" fill="url(#${p}-crane)" stroke="#854D0E" stroke-width="1.2"/>` +
      `<path d="M24 29 L42 16 L60 29 L78 16 L96 29 L114 16 L132 29 L150 16 L168 29 L186 16 L204 29 L222 16 L240 29 L258 16 L276 29 L294 16" fill="none" stroke="#1B1918" stroke-width="1.2"/>` +
      // Crane trolley + double cables + hook
      `<rect x="148" y="29" width="36" height="7" rx="1.5" fill="#1B1918"/>` +
      `<line x1="158" y1="36" x2="162" y2="50" stroke="#334155" stroke-width="1.6"/>` +
      `<line x1="174" y1="36" x2="170" y2="50" stroke="#334155" stroke-width="1.6"/>` +
      `<path d="M166 48 V55 C166 59 160 60 160 56" fill="none" stroke="#ED1A3B" stroke-width="2.4" stroke-linecap="round"/>` +
      // Slings from hook to HSB panel
      `<line x1="166" y1="54" x2="112" y2="66" stroke="#1B1918" stroke-width="1.6"/>` +
      `<line x1="166" y1="54" x2="220" y2="66" stroke="#1B1918" stroke-width="1.6"/>` +
      // Suspended Prefab HSB wall panel (vuren frame + insulation + window cutout)
      `<rect x="104" y="66" width="124" height="52" rx="2" fill="#EED4A4" stroke="#9A6728" stroke-width="1.6"/>` +
      `<rect x="112" y="74" width="22" height="36" fill="#FDE047" stroke="#CA8A04" stroke-width="0.9"/>` +
      `<rect x="142" y="74" width="48" height="28" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.2"/>` +
      `<rect x="198" y="74" width="22" height="36" fill="#FDE047" stroke="#CA8A04" stroke-width="0.9"/>` +
      // Concrete foundation + compriband + diagonal steel props
      `<rect x="64" y="122" width="204" height="12" rx="2" fill="#94A3B8" stroke="#475569" stroke-width="1.2"/>` +
      `<rect x="104" y="119" width="124" height="3.5" fill="#1B1918"/>` +
      `<line x1="82" y1="122" x2="104" y2="86" stroke="#ED1A3B" stroke-width="2.6" stroke-linecap="round"/>` +
      `<line x1="250" y1="122" x2="228" y2="86" stroke="#ED1A3B" stroke-width="2.6" stroke-linecap="round"/>` +
      renderBadgeStamp('HSB-W03', 166, 90, '#1B1918', '#FFFFFF');
    return wrapThumb(p, defs, body, opts);
  },

  // 7. B1-K1-W7: Monteert producten en onderdelen (PKVW, driepuntssluiting & scharnieren)
  'b1-k1-w7': (opts) => {
    const p = 'thumb-b1w7';
    const defs =
      `<linearGradient id="${p}-meranti" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0%" stop-color="#B86243"/><stop offset="100%" stop-color="#8A3E24"/>` +
      `</linearGradient>` +
      `<linearGradient id="${p}-brass" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="#FDE68A"/><stop offset="100%" stop-color="#D97706"/>` +
      `</linearGradient>`;
    const body =
      // Outer meranti frame & door leaf
      `<rect x="66" y="18" width="144" height="110" rx="4" fill="url(#${p}-meranti)" stroke="#5C2614" stroke-width="1.6"/>` +
      `<rect x="80" y="28" width="116" height="96" rx="2" fill="#FFFFFF" stroke="#64748B" stroke-width="1.4"/>` +
      `<rect x="92" y="38" width="92" height="44" rx="2" fill="#E0F2FE" stroke="#94A3B8" stroke-width="1.2"/>` +
      `<line x1="100" y1="74" x2="124" y2="46" stroke="#FFFFFF" stroke-width="3" opacity="0.75"/>` +
      // 3 brass 3D hinges on left stile
      `<rect x="74" y="34" width="10" height="14" rx="2" fill="url(#${p}-brass)" stroke="#92400E" stroke-width="1"/>` +
      `<rect x="74" y="68" width="10" height="14" rx="2" fill="url(#${p}-brass)" stroke="#92400E" stroke-width="1"/>` +
      `<rect x="74" y="102" width="10" height="14" rx="2" fill="url(#${p}-brass)" stroke="#92400E" stroke-width="1"/>` +
      // Vertical steel 3-point lock strip + 3 red hook bolts on right stile
      `<rect x="192" y="32" width="6" height="86" rx="1" fill="#64748B"/>` +
      `<path d="M198 40 H208 V46 L202 44 Z" fill="#ED1A3B"/>` +
      `<rect x="198" y="72" width="10" height="7" rx="1" fill="#ED1A3B"/>` +
      `<path d="M198 104 H208 V110 L202 108 Z" fill="#ED1A3B"/>` +
      // SKG*** cylinder escutcheon detail on right
      `<rect x="234" y="54" width="30" height="62" rx="6" fill="#CBD5E1" stroke="#475569" stroke-width="1.5"/>` +
      `<circle cx="249" cy="74" r="7" fill="#1B1918"/>` +
      `<rect x="247" y="74" width="4" height="12" rx="1.5" fill="#1B1918"/>` +
      `<circle cx="249" cy="100" r="3" fill="#ED1A3B"/>` +
      // Green tolerance gap indicators (left/top)
      `<path d="M44 40 H62 M57 36 L62 40 L57 44" fill="none" stroke="#15803D" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M44 108 H62 M57 104 L62 108 L57 112" fill="none" stroke="#15803D" stroke-width="2" stroke-linecap="round"/>` +
      renderBadgeStamp('PKVW', 268, 24, '#1B1918', '#FFFFFF');
    return wrapThumb(p, defs, body, opts);
  },

  // 8. B1-K1-W8: Ruimt werkplek op (Circulaire afvalstraat & M-klasse stofzuiger)
  'b1-k1-w8': (opts) => {
    const p = 'thumb-b1w8';
    const defs =
      `<linearGradient id="${p}-vac" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0F172A"/>` +
      `</linearGradient>`;
    const body =
      // Ground floor slab
      `<rect x="14" y="114" width="292" height="8" rx="2" fill="#CBD5E1"/>` +
      // Skip 1: A-hout (amber) with clean plank ends
      `<polygon points="22,68 74,68 68,114 28,114" fill="#F59E0B" stroke="#92400E" stroke-width="1.4"/>` +
      `<rect x="30" y="52" width="12" height="16" rx="1" fill="#EED4A4" stroke="#9A6728" stroke-width="1" transform="rotate(-8 36 60)"/>` +
      `<rect x="48" y="50" width="12" height="18" rx="1" fill="#EED4A4" stroke="#9A6728" stroke-width="1" transform="rotate(6 54 60)"/>` +
      // Skip 2: B-hout (warm brown)
      `<polygon points="82,72 132,72 126,114 88,114" fill="#92400E" stroke="#451A03" stroke-width="1.4"/>` +
      `<rect x="92" y="60" width="28" height="12" rx="1.5" fill="#B45309" stroke="#451A03" stroke-width="1"/>` +
      // Pallet 3: Circulair Hergebruik (green) with strapped sheet goods
      `<rect x="142" y="106" width="54" height="8" rx="1.5" fill="#D9AC6C" stroke="#854D0E" stroke-width="1"/>` +
      `<rect x="144" y="76" width="50" height="30" rx="2" fill="#15803D" stroke="#14532D" stroke-width="1.4"/>` +
      `<line x1="158" y1="76" x2="158" y2="106" stroke="#FFFFFF" stroke-width="2"/>` +
      `<line x1="180" y1="76" x2="180" y2="106" stroke="#FFFFFF" stroke-width="2"/>` +
      `<circle cx="169" cy="91" r="7" fill="none" stroke="#BBF7D0" stroke-width="2" stroke-dasharray="14 5"/>` +
      // Skip 4: KCA hazardous red box
      `<rect x="206" y="78" width="38" height="36" rx="4" fill="#ED1A3B" stroke="#991B1B" stroke-width="1.4"/>` +
      `<polygon points="225,86 235,104 215,104" fill="#FACC15" stroke="#1B1918" stroke-width="1"/>` +
      // M-class industrial vacuum extractor with curved hose
      `<rect x="256" y="64" width="38" height="44" rx="6" fill="url(#${p}-vac)" stroke="#0F172A" stroke-width="1.4"/>` +
      `<rect x="260" y="54" width="30" height="12" rx="4" fill="#2563EB"/>` +
      `<circle cx="264" cy="111" r="5" fill="#1B1918" stroke="#94A3B8" stroke-width="1.5"/>` +
      `<circle cx="286" cy="111" r="5" fill="#1B1918" stroke="#94A3B8" stroke-width="1.5"/>` +
      `<path d="M294 82 C308 82 308 106 296 112" fill="none" stroke="#475569" stroke-width="3" stroke-linecap="round"/>` +
      renderBadgeStamp('KLASSE M', 264, 24, '#1B1918', '#FFFFFF');
    return wrapThumb(p, defs, body, opts);
  },

  // 9. P2-K1-W1: Verdeelt werkzaamheden en begeleidt collega's (Planbord & stortregen)
  'p2-k1-w1': (opts) => {
    const p = 'thumb-p2w1';
    const defs =
      `<linearGradient id="${p}-cloud" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="#64748B"/><stop offset="100%" stop-color="#334155"/>` +
      `</linearGradient>`;
    const body =
      // Magnetic site-cabin planning board
      `<rect x="22" y="16" width="192" height="110" rx="8" fill="#FFFFFF" stroke="#1B1918" stroke-width="2.4"/>` +
      `<rect x="24" y="18" width="188" height="20" rx="6" fill="#1B1918"/>` +
      // 3 crew columns: amber (leerling), blue (timmerman), charcoal (allround)
      `<rect x="32" y="44" width="52" height="10" rx="3" fill="#D97706"/>` +
      `<rect x="92" y="44" width="52" height="10" rx="3" fill="#2563EB"/>` +
      `<rect x="152" y="44" width="52" height="10" rx="3" fill="#334155"/>` +
      // Pinned magnetic task cards
      `<rect x="32" y="60" width="52" height="22" rx="4" fill="#FEF3C7" stroke="#D97706" stroke-width="1"/>` +
      `<circle cx="58" cy="62" r="3" fill="#ED1A3B"/>` +
      `<rect x="32" y="88" width="52" height="22" rx="4" fill="#FEF3C7" stroke="#D97706" stroke-width="1"/>` +
      `<rect x="92" y="60" width="52" height="22" rx="4" fill="#DBEAFE" stroke="#2563EB" stroke-width="1"/>` +
      `<circle cx="118" cy="62" r="3" fill="#15803D"/>` +
      `<rect x="92" y="88" width="52" height="22" rx="4" fill="#DCFCE7" stroke="#15803D" stroke-width="1"/>` +
      `<rect x="152" y="60" width="52" height="22" rx="4" fill="#F1F5F9" stroke="#475569" stroke-width="1"/>` +
      `<circle cx="178" cy="62" r="3" fill="#2563EB"/>` +
      `<rect x="152" y="88" width="52" height="22" rx="4" fill="#FEE2E2" stroke="#ED1A3B" stroke-width="1.2"/>` +
      // Raincloud + raindrops + red reschedule arrow to indoor shelter
      `<path d="M244 48 H286 C294 48 298 42 296 36 C295 31 289 28 284 30 C280 22 266 20 260 28 C252 27 244 33 244 40 Z" fill="url(#${p}-cloud)"/>` +
      `<line x1="254" y1="53" x2="250" y2="63" stroke="#2563EB" stroke-width="2" stroke-linecap="round"/>` +
      `<line x1="268" y1="53" x2="264" y2="63" stroke="#2563EB" stroke-width="2" stroke-linecap="round"/>` +
      `<line x1="282" y1="53" x2="278" y2="63" stroke="#2563EB" stroke-width="2" stroke-linecap="round"/>` +
      // Indoor shelter house icon + curved reschedule arrow
      `<polygon points="242,96 270,76 298,96" fill="#1B1918"/>` +
      `<rect x="250" y="96" width="40" height="26" fill="#EED4A4" stroke="#9A6728" stroke-width="1.2"/>` +
      `<rect x="264" y="104" width="12" height="18" fill="#15803D"/>` +
      `<path d="M210 98 C224 98 228 84 238 84" fill="none" stroke="#ED1A3B" stroke-width="2.6" stroke-linecap="round"/>` +
      `<polygon points="236,79 245,84 236,89" fill="#ED1A3B"/>` +
      renderBadgeStamp('PLANBORD', 82, 28, '#ED1A3B', '#FFFFFF');
    return wrapThumb(p, defs, body, opts);
  },

  // 10. P2-K1-W2: Bewaakt kwaliteit en voorschriften (Steiger, spouwmuur & inspectieloep)
  'p2-k1-w2': (opts) => {
    const p = 'thumb-p2w2';
    const defs =
      `<linearGradient id="${p}-lens" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.72"/><stop offset="100%" stop-color="#BAE6FD" stop-opacity="0.35"/>` +
      `</linearGradient>`;
    const body =
      // Left: steel rolling scaffold with toe-board & lockable wheels
      `<line x1="30" y1="124" x2="296" y2="124" stroke="#64748B" stroke-width="2"/>` +
      `<rect x="38" y="34" width="5" height="82" fill="#475569"/>` +
      `<rect x="108" y="34" width="5" height="82" fill="#475569"/>` +
      `<line x1="42" y1="42" x2="108" y2="42" stroke="#ED1A3B" stroke-width="3"/>` +
      `<line x1="42" y1="62" x2="108" y2="112" stroke="#64748B" stroke-width="2"/>` +
      `<rect x="38" y="64" width="75" height="8" rx="1.5" fill="#D9AC6C" stroke="#854D0E" stroke-width="1"/>` +
      `<rect x="38" y="56" width="75" height="8" fill="#F59E0B" opacity="0.88"/>` +
      `<circle cx="40.5" cy="119" r="5" fill="#1B1918" stroke="#ED1A3B" stroke-width="1.5"/>` +
      `<circle cx="110.5" cy="119" r="5" fill="#1B1918" stroke="#ED1A3B" stroke-width="1.5"/>` +
      // Right: 2-story brick cavity wall cutaway with insulation & window frame
      `<rect x="136" y="28" width="142" height="96" rx="2" fill="#C26D4A" stroke="#7C2D12" stroke-width="1.4"/>` +
      `<rect x="150" y="34" width="16" height="84" fill="#FDE047" stroke="#CA8A04" stroke-width="1"/>` +
      `<rect x="186" y="48" width="66" height="50" rx="2" fill="#FFFFFF" stroke="#1B1918" stroke-width="2"/>` +
      `<rect x="193" y="54" width="52" height="38" fill="#E0F2FE" stroke="#64748B" stroke-width="1.2"/>` +
      `<line x1="219" y1="54" x2="219" y2="92" stroke="#64748B" stroke-width="1.4"/>` +
      // Bold red-rimmed inspection loupe glass & dark handle
      `<line x1="176" y1="90" x2="206" y2="122" stroke="#1B1918" stroke-width="7" stroke-linecap="round"/>` +
      `<circle cx="156" cy="70" r="28" fill="url(#${p}-lens)" stroke="#ED1A3B" stroke-width="4.5"/>` +
      `<path d="M144 69 L152 77 L169 60" fill="none" stroke="#15803D" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      renderBadgeStamp('V&G CHECK', 260, 24, '#1B1918', '#FFFFFF');
    return wrapThumb(p, defs, body, opts);
  },

  // 11. P2-K1-W3: Overlegt en stemt af met derden (5-laags keten-wanddoorsnede)
  'p2-k1-w3': (opts) => {
    const p = 'thumb-p2w3';
    const defs =
      `<linearGradient id="${p}-tile" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#E2E8F0"/>` +
      `</linearGradient>`;
    const body =
      // Layer 1: Vuren HSB studs
      `<rect x="20" y="42" width="44" height="80" rx="3" fill="#EED4A4" stroke="#9A6728" stroke-width="1.4"/>` +
      `<rect x="28" y="42" width="8" height="80" fill="#C99349"/>` +
      `<rect x="48" y="42" width="8" height="80" fill="#C99349"/>` +
      // Layer 2: Electric & water rough-in conduits
      `<rect x="76" y="42" width="44" height="80" rx="3" fill="#1E293B" stroke="#0F172A" stroke-width="1.4"/>` +
      `<path d="M88 118 V70 H106 V48" fill="none" stroke="#F97316" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M108 118 V86 H88 V54" fill="none" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>` +
      // Layer 3: Yellow mineral wool insulation
      `<rect x="132" y="42" width="44" height="80" rx="3" fill="#FDE047" stroke="#CA8A04" stroke-width="1.4"/>` +
      `<path d="M136 56 Q154 48 172 56 M136 74 Q154 66 172 74 M136 92 Q154 84 172 92 M136 110 Q154 102 172 110" fill="none" stroke="#A16207" stroke-width="1.4"/>` +
      // Layer 4: Green moisture-resistant drywall (WR-gips)
      `<rect x="188" y="42" width="44" height="80" rx="3" fill="#86EFAC" stroke="#15803D" stroke-width="1.4"/>` +
      `<circle cx="196" cy="54" r="2" fill="#14532D"/>` +
      `<circle cx="196" cy="82" r="2" fill="#14532D"/>` +
      `<circle cx="196" cy="110" r="2" fill="#14532D"/>` +
      `<circle cx="224" cy="54" r="2" fill="#14532D"/>` +
      `<circle cx="224" cy="110" r="2" fill="#14532D"/>` +
      // Layer 5: Crisp tiled finish
      `<rect x="244" y="42" width="56" height="80" rx="3" fill="url(#${p}-tile)" stroke="#475569" stroke-width="1.4"/>` +
      `<line x1="272" y1="42" x2="272" y2="122" stroke="#94A3B8" stroke-width="1.1"/>` +
      `<line x1="244" y1="68" x2="300" y2="68" stroke="#94A3B8" stroke-width="1.1"/>` +
      `<line x1="244" y1="94" x2="300" y2="94" stroke="#94A3B8" stroke-width="1.1"/>` +
      // 4 progression chevrons linking all 5 trade layers
      `<polygon points="67,77 73,82 67,87" fill="#ED1A3B"/>` +
      `<polygon points="123,77 129,82 123,87" fill="#ED1A3B"/>` +
      `<polygon points="179,77 185,82 179,87" fill="#ED1A3B"/>` +
      `<polygon points="235,77 241,82 235,87" fill="#ED1A3B"/>` +
      renderBadgeStamp('KETEN', 58, 24, '#1B1918', '#FFFFFF');
    return wrapThumb(p, defs, body, opts);
  },

  // 12. P2-K1-W4: Bewaakt voortgang (Lean-bouwplanning, kritiek pad & groeiende woning)
  'p2-k1-w4': (opts) => {
    const p = 'thumb-p2w4';
    const defs =
      `<linearGradient id="${p}-roof" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0%" stop-color="#ED1A3B"/><stop offset="100%" stop-color="#B91C1C"/>` +
      `</linearGradient>`;
    const body =
      // 5-day Lean/Gantt board grid (left)
      `<rect x="18" y="40" width="194" height="84" rx="6" fill="#FFFFFF" stroke="#1B1918" stroke-width="1.8"/>` +
      `<line x1="56" y1="40" x2="56" y2="124" stroke="#E2E8F0" stroke-width="1.2"/>` +
      `<line x1="95" y1="40" x2="95" y2="124" stroke="#E2E8F0" stroke-width="1.2"/>` +
      `<line x1="134" y1="40" x2="134" y2="124" stroke="#E2E8F0" stroke-width="1.2"/>` +
      `<line x1="173" y1="40" x2="173" y2="124" stroke="#E2E8F0" stroke-width="1.2"/>` +
      // Staggered Gantt schedule bars
      `<rect x="24" y="48" width="54" height="12" rx="3" fill="#1B1918"/>` +
      `<rect x="64" y="66" width="60" height="12" rx="3" fill="#2563EB"/>` +
      `<rect x="108" y="84" width="56" height="12" rx="3" fill="#15803D"/>` +
      `<rect x="148" y="102" width="56" height="12" rx="3" fill="#D97706"/>` +
      // Critical-path red polyline + diamond milestone nodes
      `<path d="M78 54 H88 V72 H124 V90 H148 V108" fill="none" stroke="#ED1A3B" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<polygon points="78,49 83,54 78,59 73,54" fill="#ED1A3B"/>` +
      `<polygon points="124,67 129,72 124,77 119,72" fill="#ED1A3B"/>` +
      `<polygon points="164,85 169,90 164,95 159,90" fill="#ED1A3B"/>` +
      `<polygon points="204,103 209,108 204,113 199,108" fill="#15803D"/>` +
      // Rising timber house silhouette on right
      `<rect x="234" y="74" width="62" height="48" rx="2" fill="#EED4A4" stroke="#9A6728" stroke-width="1.4"/>` +
      `<polygon points="226,76 265,42 304,76" fill="url(#${p}-roof)" stroke="#1B1918" stroke-width="1.4"/>` +
      `<rect x="244" y="86" width="16" height="16" rx="1.5" fill="#E0F2FE" stroke="#475569" stroke-width="1.2"/>` +
      `<rect x="270" y="90" width="16" height="32" rx="1.5" fill="#9A6728" stroke="#5C2614" stroke-width="1.2"/>` +
      renderBadgeStamp('LEAN', 56, 24, '#1B1918', '#FFFFFF');
    return wrapThumb(p, defs, body, opts);
  },

  // 13. P2-K1-W5: Rapporteert aan leidinggevende (Uitvoerders-dagrapport & Praktijkexamen)
  'p2-k1-w5': (opts) => {
    const p = 'thumb-p2w5';
    const defs =
      `<linearGradient id="${p}-board" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0%" stop-color="#B86243"/><stop offset="100%" stop-color="#7C321A"/>` +
      `</linearGradient>` +
      `<linearGradient id="${p}-clip" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="#E2E8F0"/><stop offset="100%" stop-color="#64748B"/>` +
      `</linearGradient>`;
    const body =
      // Warm meranti site clipboard
      `<rect x="44" y="18" width="128" height="112" rx="8" fill="url(#${p}-board)" stroke="#4A1D0E" stroke-width="1.6"/>` +
      `<rect x="56" y="28" width="104" height="94" rx="3" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1"/>` +
      `<rect x="84" y="12" width="48" height="18" rx="4" fill="url(#${p}-clip)" stroke="#334155" stroke-width="1.2"/>` +
      `<circle cx="108" cy="19" r="3" fill="#1B1918"/>` +
      // Structured daily report rows with green check boxes
      `<rect x="66" y="42" width="10" height="10" rx="2" fill="#15803D"/>` +
      `<line x1="82" y1="47" x2="148" y2="47" stroke="#1B1918" stroke-width="3" stroke-linecap="round"/>` +
      `<rect x="66" y="60" width="10" height="10" rx="2" fill="#15803D"/>` +
      `<line x1="82" y1="65" x2="142" y2="65" stroke="#475569" stroke-width="2.5" stroke-linecap="round"/>` +
      `<rect x="66" y="78" width="10" height="10" rx="2" fill="#15803D"/>` +
      `<line x1="82" y1="83" x2="136" y2="83" stroke="#475569" stroke-width="2.5" stroke-linecap="round"/>` +
      `<rect x="66" y="96" width="84" height="14" rx="3" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1"/>` +
      `<line x1="74" y1="103" x2="130" y2="103" stroke="#ED1A3B" stroke-width="2" stroke-linecap="round"/>` +
      // Amber V&G near-miss warning triangle
      `<polygon points="212,50 236,92 188,92" fill="#FACC15" stroke="#1B1918" stroke-width="2" stroke-linejoin="round"/>` +
      `<line x1="212" y1="64" x2="212" y2="77" stroke="#1B1918" stroke-width="3" stroke-linecap="round"/>` +
      `<circle cx="212" cy="84" r="2.2" fill="#1B1918"/>` +
      // Official circular red Praktijkexamen seal with white check
      `<circle cx="268" cy="92" r="24" fill="#ED1A3B" stroke="#FFFFFF" stroke-width="2.5"/>` +
      `<circle cx="268" cy="92" r="18" fill="none" stroke="#FFFFFF" stroke-width="1.4" stroke-dasharray="3 2.5"/>` +
      `<path d="M259 92 L265 98 L278 85" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      renderBadgeStamp('EXAMEN', 264, 24, '#ED1A3B', '#FFFFFF');
    return wrapThumb(p, defs, body, opts);
  },
};

function renderFallbackThumbnail(opts) {
  const p = 'thumb-fallback';
  const defs =
    `<linearGradient id="${p}-wood" x1="0" y1="0" x2="1" y2="0">` +
    `<stop offset="0%" stop-color="#EED4A4"/><stop offset="100%" stop-color="#C99349"/>` +
    `</linearGradient>`;
  const body =
    `<rect x="44" y="54" width="232" height="24" rx="4" fill="url(#${p}-wood)" stroke="#9A6728" stroke-width="1.5"/>` +
    `<rect x="64" y="42" width="18" height="68" rx="2" fill="#1B1918"/>` +
    `<rect x="238" y="42" width="18" height="68" rx="2" fill="#1B1918"/>` +
    `<line x1="92" y1="66" x2="228" y2="66" stroke="#9A6728" stroke-width="1.2" opacity="0.65"/>` +
    `<circle cx="73" cy="66" r="3" fill="#ED1A3B"/>` +
    `<circle cx="247" cy="66" r="3" fill="#ED1A3B"/>` +
    `<polygon points="146,34 174,34 160,52" fill="#ED1A3B"/>` +
    `<rect x="116" y="88" width="88" height="16" rx="4" fill="#334155"/>` +
    `<line x1="126" y1="96" x2="194" y2="96" stroke="#FACC15" stroke-width="2" stroke-dasharray="6 4"/>` +
    `<circle cx="104" cy="96" r="4" fill="#15803D"/>` +
    `<circle cx="216" cy="96" r="4" fill="#2563EB"/>` +
    renderBadgeStamp('TIMMEREN', 160, 24, '#1B1918', '#FFFFFF');
  return wrapThumb(p, defs, body, opts);
}

export function hasThumbnail(gameId) {
  const key = safeString(gameId, '').trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(THUMBNAIL_RENDERERS, key);
}

export function renderThumbnailSvg(gameId, options) {
  const key = safeString(gameId, '').trim().toLowerCase();
  const safeOpts = options && typeof options === 'object' ? options : {};
  const renderer = hasThumbnail(key) ? THUMBNAIL_RENDERERS[key] : renderFallbackThumbnail;
  return renderer(safeOpts);
}
