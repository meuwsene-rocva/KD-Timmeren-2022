import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  KERNTAKEN,
  MANIFEST,
  SITE_BASE_URL,
  SITE_META,
  getEmbedUrl,
} from '../src/shared/manifest.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function escapeAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function buildIframeSnippet({ target, title, height = 780 }) {
  const url = getEmbedUrl(target);
  const parsedHeight = Number(height);
  const safeHeight = Number.isFinite(parsedHeight)
    ? Math.max(480, Math.min(2400, Math.round(parsedHeight)))
    : 780;
  const minHeight = Math.max(460, safeHeight - 20);
  const safeTitle = escapeAttr(`${title} — ${SITE_META.school}`);

  return [
    '<iframe',
    `  src="${url}"`,
    `  title="${safeTitle}"`,
    '  width="100%"',
    `  height="${safeHeight}"`,
    `  style="border: 1px solid #E2E5EA; border-radius: 12px; width: 100%; min-height: ${minHeight}px; background: #F4F5F7;"`,
    '  loading="lazy"',
    '  allowfullscreen',
    '></iframe>',
  ].join('\n');
}

export const README_EMBEDS_START = '<!-- WP-CANVAS-EMBEDS:START -->';
export const README_EMBEDS_END = '<!-- WP-CANVAS-EMBEDS:END -->';

export function generateEmbedSectionsMarkdown(manifest = MANIFEST) {
  const lines = [
    '## 1. Totaaloverzicht (Alle 13 werkprocessen — `index.html`)',
    '',
    `- **Directe link:** ${SITE_BASE_URL}index.html`,
    `- **Canvas embed-URL:** ${getEmbedUrl('index.html')}`,
    '',
    '```html',
    buildIframeSnippet({
      target: 'index.html',
      title: SITE_META.title,
      height: 860,
    }),
    '```',
    '',
  ];

  let currentKerntaak = '';
  manifest.forEach((item, idx) => {
    const number = idx + 2;
    if (item.kerntaak !== currentKerntaak) {
      currentKerntaak = item.kerntaak;
      const kt = KERNTAKEN[currentKerntaak];
      lines.push('---', '');
      lines.push(
        `### ${kt ? `${kt.part} — ${kt.code}: ${kt.title} (${kt.level})` : currentKerntaak}`,
        '',
      );
    }

    lines.push(
      `## ${number}. ${item.code} — ${item.title} (${item.level})`,
      '',
      `- **Oefengame:** ${item.gameTitle}`,
      `- **Bestand (vergrendeld):** \`${item.filename}\``,
      `- **Normen:** ${item.norms.join(' · ')}`,
      `- **Directe link:** ${SITE_BASE_URL}${item.filename}`,
      '',
      '```html',
      buildIframeSnippet({
        target: item.id,
        title: `${item.code}: ${item.title}`,
        height: 780,
      }),
      '```',
      '',
    );
  });

  return lines.join('\n').trimEnd();
}

export function generateCanvasEmbedsMarkdown(manifest = MANIFEST) {
  const lines = [
    '# Canvas ELO `<iframe>` Embedcodes — KD Timmeren 2022',
    '',
    `> **Instelling:** ${SITE_META.school} (${SITE_META.institution}) — ${SITE_META.department}  `,
    `> **Kwalificatiedossier:** Timmeren (Crebonr. ${SITE_META.creboDossier}, ${SITE_META.kdVersion}) — P1 Timmerman (${SITE_META.creboP1}) & P2 Allround timmerman (${SITE_META.creboP2})  `,
    `> **GitHub Pages basis-URL:** ${SITE_BASE_URL}`,
    '',
    'Plak onderstaande HTML-embedcodes één voor één in de **HTML-editor (`</>`)** van een Canvas-pagina of -opdracht. Dankzij `?embed=true` en automatische iframe-detectie worden voettekst en overbodige kaders automatisch verborgen.',
    '',
    '---',
    '',
    generateEmbedSectionsMarkdown(manifest),
  ];

  return `${lines.join('\n').trimEnd()}\n`;
}

export function writeCanvasEmbedsDoc({ rootDir = REPO_ROOT, silent = false } = {}) {
  const docsDir = path.resolve(rootDir, 'docs');
  fs.mkdirSync(docsDir, { recursive: true });
  const outPath = path.resolve(docsDir, 'canvas-embeds.md');
  const markdown = generateCanvasEmbedsMarkdown(MANIFEST);
  fs.writeFileSync(outPath, markdown, 'utf8');
  if (!silent) {
    console.log(`Generated docs/canvas-embeds.md (${MANIFEST.length + 1} Canvas iframe embed blocks).`);
  }
  return outPath;
}

export function syncReadmeEmbeds({ rootDir = REPO_ROOT, silent = false } = {}) {
  const readmePath = path.resolve(rootDir, 'README.md');
  if (!fs.existsSync(readmePath)) {
    return { updated: false, path: readmePath };
  }

  const current = fs.readFileSync(readmePath, 'utf8');
  const startIdx = current.indexOf(README_EMBEDS_START);
  const endIdx = current.indexOf(README_EMBEDS_END);
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    return { updated: false, path: readmePath };
  }

  const before = current.slice(0, startIdx + README_EMBEDS_START.length);
  const after = current.slice(endIdx);
  const section = generateEmbedSectionsMarkdown(MANIFEST);
  const next = `${before}\n\n${section}\n\n${after}`;
  fs.writeFileSync(readmePath, next, 'utf8');
  if (!silent) {
    console.log(`Synced README.md (${MANIFEST.length + 1} Canvas iframe embed blocks).`);
  }
  return { updated: true, path: readmePath };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  writeCanvasEmbedsDoc();
  syncReadmeEmbeds();
}
