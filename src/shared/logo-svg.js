export const WESTPOORT_BRAND = Object.freeze({
  school: 'MBO College Westpoort',
  institution: 'ROC van Amsterdam',
  department: 'Opleiding Timmeren',
  dossier: 'KD Timmeren (Crebonr. 23331)',
  colors: Object.freeze({
    red: '#ED1A3B',
    redDark: '#C81430',
    redSoft: '#FDECEE',
    dark: '#1B1918',
    bg: '#F4F5F7',
    white: '#FFFFFF',
  }),
});

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderEmblemGroup(x, y, size) {
  const scale = size / 48;
  return `<g transform="translate(${x}, ${y}) scale(${scale.toFixed(4)})">` +
    `<rect x="0" y="0" width="48" height="48" rx="9" fill="#ED1A3B"/>` +
    `<polygon points="48,14 48,48 14,48" fill="#C81430" opacity="0.44"/>` +
    `<path d="M5 13V7a2 2 0 0 1 2-2h6" fill="none" stroke="#1B1918" stroke-width="2.2" stroke-linecap="round" opacity="0.34"/>` +
    `<polygon points="8.5,14 14.5,14 18.8,28.5 23.1,16.5 24.9,16.5 29.2,28.5 33.5,14 39.5,14 32.8,35.5 26.8,35.5 24,26.8 21.2,35.5 15.2,35.5" fill="#FFFFFF"/>` +
    `<rect x="14.8" y="38.2" width="18.4" height="2.4" rx="1.2" fill="#1B1918" opacity="0.28"/>` +
    `</g>`;
}

export function renderWestpoortLogo(options = {}) {
  const {
    variant = 'header',
    theme = 'light',
    subtitle = 'ROC van Amsterdam · Opleiding Timmeren',
    className = 'wp-logo-svg',
    decorative = false,
  } = options;

  const safeClass = escapeXml(className);
  const a11yAttrs = decorative
    ? 'aria-hidden="true" focusable="false"'
    : 'role="img" aria-label="MBO College Westpoort — ROC van Amsterdam"';

  const primaryInk = theme === 'dark' ? '#FFFFFF' : '#1B1918';
  const secondaryInk = theme === 'dark' ? '#D6D3D1' : '#57534E';
  const safeSubtitle = escapeXml(subtitle);

  if (variant === 'mark') {
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48" class="${safeClass}" ${a11yAttrs}>` +
      renderEmblemGroup(0, 0, 48) +
      `</svg>`
    );
  }

  if (variant === 'certificate') {
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 64" width="380" height="64" class="${safeClass}" ${a11yAttrs}>` +
      `<rect x="1" y="4" width="56" height="56" rx="11" fill="none" stroke="#1B1918" stroke-width="1.5" opacity="0.22"/>` +
      renderEmblemGroup(4, 7, 50) +
      `<line x1="68" y1="8" x2="68" y2="56" stroke="#ED1A3B" stroke-width="2.5" stroke-linecap="round"/>` +
      `<text x="80" y="25" fill="${primaryInk}" font-family="Inter, system-ui, -apple-system, Segoe UI, sans-serif" font-size="19" font-weight="800" letter-spacing="-0.02em">MBO College Westpoort</text>` +
      `<text x="80" y="42" fill="${secondaryInk}" font-family="Inter, system-ui, -apple-system, Segoe UI, sans-serif" font-size="12" font-weight="600">${safeSubtitle}</text>` +
      `<text x="80" y="56" fill="#57534E" font-family="Inter, system-ui, -apple-system, Segoe UI, sans-serif" font-size="10" font-weight="600">Kwalificatiedossier Timmeren · Crebonr. 23331</text>` +
      `</svg>`
    );
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 336 44" width="336" height="44" class="${safeClass}" ${a11yAttrs}>` +
    renderEmblemGroup(2, 3, 38) +
    `<text x="50" y="20" fill="${primaryInk}" font-family="Inter, system-ui, -apple-system, Segoe UI, sans-serif" font-size="15.5" font-weight="800" letter-spacing="-0.02em">MBO College Westpoort</text>` +
    `<circle cx="53.5" cy="32.5" r="2.6" fill="#ED1A3B"/>` +
    `<text x="61" y="36" fill="${secondaryInk}" font-family="Inter, system-ui, -apple-system, Segoe UI, sans-serif" font-size="10.5" font-weight="600">${safeSubtitle}</text>` +
    `</svg>`
  );
}

export function getFaviconSvg() {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">` +
    renderEmblemGroup(0, 0, 48) +
    `</svg>`
  );
}

export function getFaviconDataUri() {
  return `data:image/svg+xml,${encodeURIComponent(getFaviconSvg())}`;
}

export const FAVICON_DATA_URI = getFaviconDataUri();
