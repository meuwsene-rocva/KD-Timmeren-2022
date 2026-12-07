import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

import { MANIFEST, SITE_BASE_URL, SITE_META } from '../../src/shared/manifest.js';
import {
  clearRegistry,
  getGameModule,
  hasGameModule,
  registerGameModule,
} from '../../src/shared/game-registry.js';
import { createAudioEngine } from '../../src/shared/audio.js';
import { createStorage } from '../../src/shared/shell.js';
import {
  THUMBNAIL_IDS,
  THUMBNAIL_VIEWBOX,
  hasThumbnail,
  renderThumbnailSvg,
} from '../../src/shared/thumbnails-svg.js';
import {
  PORTAL_FILTERS,
  computePortalStats,
  createStrictPortalStorage,
  filterManifestItems,
  mountPortal,
  normalizeFilter,
  renderGameCardHtml,
  renderPortalMarkup,
  renderProgressRingSvg,
  sanitizeStorageState,
} from '../../src/portal/portal.js';
import { buildAll, validateHtmlOutput } from '../../scripts/build.mjs';
import {
  README_EMBEDS_END,
  README_EMBEDS_START,
  generateCanvasEmbedsMarkdown,
  syncReadmeEmbeds,
} from '../../scripts/generate-embeds.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

function sha256(content) {
  return crypto.createHash('sha256').update(content).digest('hex');
}

function stripDefs(svg) {
  return svg.replace(/<defs\b[^>]*>[\s\S]*?<\/defs>/gi, '');
}

function extractInlineScripts(html) {
  const scripts = [];
  const regex = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    scripts.push(match[1]);
  }
  return scripts;
}

describe('Suite 1 — 13 Real Game Registry, Portal Module & Bespoke Thumbnail SVGs', () => {
  it('dynamically imports and registers all 13 real game modules cleanly', async () => {
    clearRegistry();
    try {
      for (const item of MANIFEST) {
        const modPath = path.resolve(REPO_ROOT, 'src/games', `${item.id}.js`);
        assert.equal(fs.existsSync(modPath), true, `Missing game module: ${modPath}`);
        const mod = await import(pathToFileURL(modPath).href);
        assert.equal(mod.GAME_ID, item.id, `GAME_ID mismatch for ${item.id}`);
        assert.equal(Array.isArray(mod.STEPS), true, `STEPS must be array for ${item.id}`);
        assert.ok(mod.STEPS.length >= 5, `STEPS.length >= 5 required for ${item.id}`);
        const stepIds = new Set(mod.STEPS.map((s) => s.id));
        assert.equal(stepIds.size, mod.STEPS.length, `Duplicate step IDs in ${item.id}`);
        assert.equal(typeof mod.createGame, 'function', `createGame must be function for ${item.id}`);

        registerGameModule(mod.GAME_ID, mod);
        assert.equal(hasGameModule(item.id), true);
        assert.equal(getGameModule(item.id), mod);
      }
    } finally {
      clearRegistry();
    }
  });

  it('exports mountPortal and covers all 13 manifest IDs with rich, unique-ID bespoke mini-SVGs', () => {
    assert.equal(typeof mountPortal, 'function');
    assert.equal(THUMBNAIL_VIEWBOX, '0 0 320 140');
    assert.deepEqual(
      [...THUMBNAIL_IDS],
      MANIFEST.map((item) => item.id),
    );
    assert.equal(hasThumbnail('non-existent-id'), false);

    const allDefIds = new Set();
    const primitiveTagRe = /<(rect|path|line|circle|ellipse|polygon|polyline)\b/gi;

    for (const item of MANIFEST) {
      assert.equal(hasThumbnail(item.id), true, `Missing thumbnail for ${item.id}`);
      const svg = renderThumbnailSvg(item.id);
      assert.match(svg, /^<svg\b/, `${item.id} thumbnail must start with <svg`);
      assert.ok(svg.includes(`viewBox="${THUMBNAIL_VIEWBOX}"`), `${item.id} must use 0 0 320 140 viewBox`);
      assert.equal(/<img\b|<image\b|feTurbulence|https?:\/\//i.test(svg), false, `${item.id} contains disallowed asset/filter/URL`);
      assert.equal(/\bNaN\b|\bundefined\b/.test(svg), false, `${item.id} contains NaN/undefined`);

      const visibleSvg = stripDefs(svg);
      const primitiveMatches = [...visibleSvg.matchAll(primitiveTagRe)];
      assert.ok(
        primitiveMatches.length >= 14,
        `${item.id} must have >= 14 visible shape primitives (found ${primitiveMatches.length})`,
      );
      const distinctTypes = new Set(primitiveMatches.map((m) => m[1].toLowerCase()));
      assert.ok(
        distinctTypes.size >= 3,
        `${item.id} must use >= 3 distinct primitive types (found ${distinctTypes.size})`,
      );

      const paintValues = new Set();
      for (const m of visibleSvg.matchAll(/\b(?:fill|stroke)="([^"]+)"/gi)) {
        const val = m[1].trim().toLowerCase();
        if (val && val !== 'none') paintValues.add(val);
      }
      assert.ok(
        paintValues.size >= 4,
        `${item.id} must use >= 4 distinct fills/strokes (found ${paintValues.size})`,
      );

      const textTags = [...visibleSvg.matchAll(/<text\b([^>]*)>/gi)];
      assert.ok(
        textTags.length <= 1,
        `${item.id} must have <= 1 <text> stamp (found ${textTags.length})`,
      );
      for (const tag of textTags) {
        const attrs = tag[1];
        const xMatch = /\bx="([0-9.]+)"/.exec(attrs);
        const yMatch = /\by="([0-9.]+)"/.exec(attrs);
        assert.ok(xMatch && yMatch, `${item.id} <text> must have numeric x and y`);
        const xVal = Number(xMatch[1]);
        const yVal = Number(yMatch[1]);
        assert.ok(xVal >= 48 && xVal <= 272, `${item.id} <text> x=${xVal} must be inset in [48, 272]`);
        assert.ok(yVal >= 20 && yVal <= 120, `${item.id} <text> y=${yVal} must be inset in [20, 120]`);
      }

      for (const idMatch of svg.matchAll(/\bid="([^"]+)"/g)) {
        const idVal = idMatch[1];
        assert.equal(
          allDefIds.has(idVal),
          false,
          `Duplicate SVG id="${idVal}" found while checking ${item.id}`,
        );
        allDefIds.add(idVal);
      }
    }

    assert.ok(allDefIds.size >= 26, 'Expected >= 2 namespaced <defs> IDs per thumbnail');

    const fallbackSvg = renderThumbnailSvg('unknown-id');
    assert.match(fallbackSvg, /^<svg\b/);
    assert.ok(fallbackSvg.includes(`viewBox="${THUMBNAIL_VIEWBOX}"`));
  });
});

describe('Suite 2 — All 14 Compiled Root HTML Deliverables & Real-Game Bundling', () => {
  it('verifies index.html exists, passes validateHtmlOutput, and bundles real portal + thumbnails + all 13 games', () => {
    const indexPath = path.resolve(REPO_ROOT, 'index.html');
    assert.equal(fs.existsSync(indexPath), true, 'Missing root index.html');
    const html = fs.readFileSync(indexPath, 'utf8');
    assert.equal(validateHtmlOutput(html, { locked: false, filename: 'index.html' }, MANIFEST), true);

    assert.ok(html.includes('"src/portal/portal.js": function'), 'index.html must bundle custom src/portal/portal.js');
    assert.ok(html.includes('"src/shared/thumbnails-svg.js": function'), 'index.html must bundle src/shared/thumbnails-svg.js');
    for (const item of MANIFEST) {
      assert.ok(
        html.includes(`"src/games/${item.id}.js": function`),
        `index.html must bundle real game module src/games/${item.id}.js`,
      );
    }
  });

  it('verifies all 13 locked root HTML files bundle ONLY their own real game module', () => {
    for (const item of MANIFEST) {
      const filePath = path.resolve(REPO_ROOT, item.filename);
      assert.equal(fs.existsSync(filePath), true, `Missing root deliverable: ${item.filename}`);
      const html = fs.readFileSync(filePath, 'utf8');
      assert.equal(
        validateHtmlOutput(
          html,
          { locked: true, filename: item.filename, id: item.id, code: item.code },
          MANIFEST,
        ),
        true,
      );

      assert.ok(
        html.includes(`"src/games/${item.id}.js": function`),
        `${item.filename} must bundle its own real game module`,
      );
      assert.equal(html.includes('"src/portal/portal.js": function'), false, `${item.filename} must not bundle portal.js`);
      assert.equal(
        html.includes('"src/shared/thumbnails-svg.js": function'),
        false,
        `${item.filename} must not bundle thumbnails-svg.js`,
      );

      for (const other of MANIFEST) {
        if (other.id === item.id) continue;
        assert.equal(
          html.includes(`"src/games/${other.id}.js": function`),
          false,
          `${item.filename} leaked sibling game module ${other.id}`,
        );
      }
    }
  });
});

describe('Suite 3 — Strict Locked Standalone Isolation & HTML/JS Invariants (All 14 Files)', () => {
  it('enforces zero cross-game/portal leaks across all 13 locked standalone HTML files', () => {
    for (const item of MANIFEST) {
      const html = fs.readFileSync(path.resolve(REPO_ROOT, item.filename), 'utf8');
      assert.equal(html.includes('index.html'), false, `${item.filename} must not mention index.html`);
      assert.equal(html.includes('portal-hub'), false, `${item.filename} must not mention portal-hub`);
      assert.equal(html.includes('back-to-hub'), false, `${item.filename} must not mention back-to-hub`);
      assert.equal(html.includes('data-wp-game-card'), false, `${item.filename} must not mention data-wp-game-card`);
      assert.equal(/<a\b[^>]*\bhref\s*=\s*["'][^"']*\.html/i.test(html), false, `${item.filename} has .html anchor link`);
      assert.equal(/<img\b/i.test(html), false, `${item.filename} has disallowed <img> tag`);

      for (const other of MANIFEST) {
        if (other.id === item.id) continue;
        assert.equal(html.includes(other.filename), false, `${item.filename} mentions sibling ${other.filename}`);
      }
    }
  });

  it('verifies Westpoort tokens, inline CSS/favicon/print/embed hooks, and valid JS syntax in all 14 files', () => {
    const allFiles = ['index.html', ...MANIFEST.map((m) => m.filename)];
    for (const filename of allFiles) {
      const html = fs.readFileSync(path.resolve(REPO_ROOT, filename), 'utf8');
      assert.ok(html.includes('<style id="wp-design-system">'), `${filename} missing inline design-system style`);
      assert.ok(html.includes('#ED1A3B'), `${filename} missing Westpoort red`);
      assert.ok(html.includes('#1B1918'), `${filename} missing Westpoort dark`);
      assert.ok(html.includes('#F4F5F7'), `${filename} missing Westpoort bg`);
      assert.ok(html.includes('data:image/svg+xml'), `${filename} missing inline SVG favicon`);
      assert.ok(html.includes('@media print'), `${filename} missing @media print`);
      assert.ok(html.includes('#wp-cert-printable'), `${filename} missing #wp-cert-printable`);
      assert.ok(html.includes('is-embed'), `${filename} missing embed mode hook`);

      const extScripts = [...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi)];
      for (const m of extScripts) {
        assert.equal(
          m[1],
          'https://cdn.tailwindcss.com',
          `${filename} has disallowed external script: ${m[1]}`,
        );
      }

      const inlineScripts = extractInlineScripts(html);
      assert.ok(inlineScripts.length >= 1, `${filename} missing inline scripts`);
      for (let i = 0; i < inlineScripts.length; i += 1) {
        assert.doesNotThrow(
          () => new vm.Script(inlineScripts[i], { filename: `${filename}#script-${i}` }),
          `${filename} inline script #${i} syntax error`,
        );
      }
    }
  });
});

describe('Suite 4 — Deterministic SHA-256 Rebuilds (Isolated Temp Directory)', () => {
  it('produces identical SHA-256 hashes across two isolated rebuilds matching committed root HTML files', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp-m5-det-'));
    try {
      fs.cpSync(path.resolve(REPO_ROOT, 'src'), path.resolve(tmpDir, 'src'), { recursive: true });

      const firstRun = buildAll({ rootDir: tmpDir, silent: true });
      const hashes1 = new Map();
      for (const entry of firstRun) {
        const content = fs.readFileSync(path.resolve(tmpDir, entry.filename), 'utf8');
        hashes1.set(entry.filename, sha256(content));
      }

      const secondRun = buildAll({ rootDir: tmpDir, silent: true });
      assert.equal(secondRun.length, 14);
      for (const entry of secondRun) {
        const rebuilt = fs.readFileSync(path.resolve(tmpDir, entry.filename), 'utf8');
        const hash2 = sha256(rebuilt);
        assert.equal(hash2, hashes1.get(entry.filename), `Non-deterministic rebuild for ${entry.filename}`);

        const committed = fs.readFileSync(path.resolve(REPO_ROOT, entry.filename), 'utf8');
        assert.equal(
          hash2,
          sha256(committed),
          `Committed root ${entry.filename} is stale vs src/ — re-run node scripts/build.mjs`,
        );
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('Suite 5 — docs/canvas-embeds.md & README.md 14-Embed & GitHub Pages Contract', () => {
  it('keeps docs/canvas-embeds.md byte-for-byte synced with exact 14 Canvas iframe blocks', () => {
    const embedsPath = path.resolve(REPO_ROOT, 'docs/canvas-embeds.md');
    assert.equal(fs.existsSync(embedsPath), true, 'Missing docs/canvas-embeds.md');
    const md = fs.readFileSync(embedsPath, 'utf8');
    assert.equal(md, generateCanvasEmbedsMarkdown(MANIFEST));

    const blocks = [...md.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1]);
    assert.equal(blocks.length, 14, 'docs/canvas-embeds.md must have exact 14 ```html blocks');

    const expectedUrls = [
      `${SITE_BASE_URL}index.html?embed=true`,
      ...MANIFEST.map((item) => `${SITE_BASE_URL}${item.filename}?embed=true`),
    ];
    for (let i = 0; i < expectedUrls.length; i += 1) {
      const block = blocks[i];
      assert.ok(block.includes('<iframe'), `Block ${i + 1} must contain <iframe`);
      assert.ok(block.includes(`src="${expectedUrls[i]}"`), `Block ${i + 1} missing ${expectedUrls[i]}`);
      assert.ok(block.includes('title="'), `Block ${i + 1} missing title`);
      assert.ok(block.includes('width="100%"'), `Block ${i + 1} missing width="100%"`);
      assert.ok(block.includes('loading="lazy"'), `Block ${i + 1} missing loading="lazy"`);
      assert.ok(block.includes('allowfullscreen'), `Block ${i + 1} missing allowfullscreen`);
    }
  });

  it('verifies README.md contains GitHub Pages URLs, all 14 synced iframe blocks, teacher guide, and commands', () => {
    const readmePath = path.resolve(REPO_ROOT, 'README.md');
    assert.equal(fs.existsSync(readmePath), true, 'Missing README.md');
    const readme = fs.readFileSync(readmePath, 'utf8');
    const embedsMd = fs.readFileSync(path.resolve(REPO_ROOT, 'docs/canvas-embeds.md'), 'utf8');

    assert.ok(readme.includes('KD-Timmeren-2022'));
    assert.ok(readme.includes('meuwsene-rocva.github.io/KD-Timmeren-2022'));
    assert.ok(readme.includes('23331'));
    assert.ok(readme.includes('25829'));
    assert.ok(readme.includes('25828'));
    assert.ok(readme.includes(README_EMBEDS_START));
    assert.ok(readme.includes(README_EMBEDS_END));
    assert.ok(readme.includes('index.html'));
    for (const item of MANIFEST) {
      assert.ok(readme.includes(item.filename), `README.md missing ${item.filename}`);
    }

    const readmeHtmlBlocks = [...readme.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1]);
    const embedsHtmlBlocks = [...embedsMd.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1]);
    assert.equal(readmeHtmlBlocks.length, 14, 'README.md must contain exact 14 ```html embed blocks');
    assert.deepEqual(readmeHtmlBlocks, embedsHtmlBlocks, 'README.md embed blocks must match docs/canvas-embeds.md');

    for (const cmd of ['npm run build', 'npm run embeds', 'npm run lint', 'npm run test:unit', 'npm run test:e2e']) {
      assert.ok(readme.includes(cmd), `README.md missing command: ${cmd}`);
    }
  });

  it('syncReadmeEmbeds updates marker region without corrupting surrounding prose', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp-m5-readme-'));
    try {
      const sample = `# Header\n\n${README_EMBEDS_START}\nOLD\n${README_EMBEDS_END}\n\n## Footer\n`;
      fs.writeFileSync(path.resolve(tmpDir, 'README.md'), sample, 'utf8');
      const result = syncReadmeEmbeds({ rootDir: tmpDir, silent: true });
      assert.equal(result.updated, true);
      const updated = fs.readFileSync(path.resolve(tmpDir, 'README.md'), 'utf8');
      assert.ok(updated.startsWith('# Header\n\n'));
      assert.ok(updated.endsWith('\n\n## Footer\n'));
      assert.equal([...updated.matchAll(/```html\n([\s\S]*?)```/g)].length, 14);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('Suite 6 — Repository Hygiene & CSS Regression Guards', () => {
  it('verifies .nojekyll, .gitignore, and package.json scripts', () => {
    const nojekyllPath = path.resolve(REPO_ROOT, '.nojekyll');
    assert.equal(fs.existsSync(nojekyllPath), true);
    assert.equal(fs.statSync(nojekyllPath).size, 0);

    const gitignore = fs.readFileSync(path.resolve(REPO_ROOT, '.gitignore'), 'utf8');
    for (const entry of ['.agents/', 'node_modules/', 'test-artifacts/', '.DS_Store', '__pycache__/', '*.pyc']) {
      assert.ok(gitignore.includes(entry), `.gitignore missing ${entry}`);
    }

    const pkg = JSON.parse(fs.readFileSync(path.resolve(REPO_ROOT, 'package.json'), 'utf8'));
    for (const scriptName of ['build', 'embeds', 'lint', 'test:unit', 'test:e2e', 'verify']) {
      assert.equal(typeof pkg.scripts[scriptName], 'string', `package.json missing script: ${scriptName}`);
    }
  });

  it('verifies Fix 1 (.wp-fade-up opacity 0.05), Fix 2 (@media print hardening), and zero forbidden tokens in CSS', () => {
    const css = fs.readFileSync(path.resolve(REPO_ROOT, 'src/shared/design-system.css'), 'utf8');
    assert.equal(css.includes('portal-hub'), false, 'design-system.css must never contain portal-hub');
    assert.equal(css.includes('back-to-hub'), false, 'design-system.css must never contain back-to-hub');
    assert.equal(css.includes('index.html'), false, 'design-system.css must never contain index.html');

    const fadeUpMatch = /@keyframes\s+wp-fade-up\s*\{[\s\S]*?from\s*\{([\s\S]*?)\}/m.exec(css);
    assert.ok(fadeUpMatch, 'Missing @keyframes wp-fade-up');
    assert.match(fadeUpMatch[1], /opacity\s*:\s*0\.05\s*;/, 'Fix 1: wp-fade-up must start at opacity: 0.05');

    const printIdx = css.indexOf('@media print');
    assert.ok(printIdx !== -1, 'Missing @media print block');
    const printBlock = css.slice(printIdx);
    assert.ok(printBlock.includes('.no-print'), 'Fix 2: @media print must hide .no-print');
    assert.ok(printBlock.includes('.wp-confetti-layer'), 'Fix 2: @media print must hide .wp-confetti-layer');
    assert.ok(printBlock.includes('.wp-hide-embed'), 'Fix 2: @media print must hide .wp-hide-embed');
    assert.ok(printBlock.includes('min-height: 0 !important;'), 'Fix 2: @media print must reset min-height to 0');
    assert.ok(printBlock.includes('animation: none !important;'), 'Fix 2: @media print must disable animation');
  });
});

describe('Suite 7 — Portal Filter, Progress & Markup Pure Helpers + Safe Storage Fallback', () => {
  it('normalizes kerntaak filters and returns exact 13 / 8 / 5 manifest slices', () => {
    assert.equal(normalizeFilter('all'), PORTAL_FILTERS.ALL);
    assert.equal(normalizeFilter('b1'), PORTAL_FILTERS.B1);
    assert.equal(normalizeFilter('B1-K1'), PORTAL_FILTERS.B1);
    assert.equal(normalizeFilter('p2'), PORTAL_FILTERS.P2);
    assert.equal(normalizeFilter('P2-K1'), PORTAL_FILTERS.P2);
    assert.equal(normalizeFilter('unknown'), PORTAL_FILTERS.ALL);

    assert.equal(filterManifestItems(MANIFEST, 'ALL').length, 13);
    assert.equal(filterManifestItems(MANIFEST, 'B1-K1').length, 8);
    assert.equal(filterManifestItems(MANIFEST, 'P2-K1').length, 5);
  });

  it('computes live portal stats accurately including fallback when localStorage throws', () => {
    const throwingBackend = {
      getItem() {
        throw new Error('SecurityError');
      },
      setItem() {
        throw new Error('SecurityError');
      },
      removeItem() {
        throw new Error('SecurityError');
      },
    };
    const store = createStorage(throwingBackend);
    assert.equal(store.isPersistent(), false);
    store.setStudentInfo('Sanne de Vries', '2B-TIM');
    store.saveGameResult('b1-k1-w1', 100, true);
    store.saveGameResult('p2-k1-w5', 90, true);
    store.saveGameResult('b1-k1-w2', 60, false);

    const stats = computePortalStats(MANIFEST, store.read());
    assert.equal(stats.total, 13);
    assert.equal(stats.attempted, 3);
    assert.equal(stats.passed, 2);
    assert.equal(stats.percent, Math.round((2 / 13) * 100));
    assert.equal(stats.averageBestScore, Math.round((100 + 90 + 60) / 3));
    assert.equal(stats.b1Total, 8);
    assert.equal(stats.b1Passed, 1);
    assert.equal(stats.p2Total, 5);
    assert.equal(stats.p2Passed, 1);
    assert.equal(stats.studentName, 'Sanne de Vries');
  });

  it('renders clean progress ring SVG (zero <text>), single-CTA cards, and full portal markup', () => {
    const ring0 = renderProgressRingSvg({ percent: 0, passed: 0, total: 13 });
    assert.match(ring0, /^<svg\b/);
    assert.equal(/<text\b/i.test(ring0), false, 'Progress ring SVG must contain zero <text> elements');
    assert.equal(ring0.includes('is-complete'), false);

    const ring100 = renderProgressRingSvg({ percent: 100, passed: 13, total: 13 });
    assert.ok(ring100.includes('is-complete'));

    const cardHtml = renderGameCardHtml(MANIFEST[0], { bestScore: 95, passed: true });
    assert.match(cardHtml, /<article\b[^>]*data-wp-game-card="b1-k1-w1"/);
    assert.equal(/<article\b[^>]*(?:tabindex|role="button")/i.test(cardHtml), false);
    assert.equal([...cardHtml.matchAll(/<button\b/gi)].length, 1, 'Card must contain exactly 1 <button>');
    assert.ok(cardHtml.includes('wp-card-norm'));
    assert.equal(cardHtml.includes('wp-norm-tag'), false);
    assert.ok(cardHtml.includes('✓ Geslaagd · 95%'));
    assert.ok(cardHtml.includes('Opnieuw oefenen'));

    const portalHtml = renderPortalMarkup({
      manifest: MANIFEST,
      siteMeta: SITE_META,
      activeFilter: 'ALL',
      storageState: { studentName: 'Koen', games: { 'b1-k1-w1': { bestScore: 100, passed: true } } },
      isMuted: true,
    });
    assert.ok(portalHtml.includes('data-wp-role="portal-hub"'));
    assert.ok(portalHtml.includes('data-wp-role="filter-all"'));
    assert.ok(portalHtml.includes('data-wp-role="filter-b1"'));
    assert.ok(portalHtml.includes('data-wp-role="filter-p2"'));
    assert.ok(portalHtml.includes('data-wp-role="mute-btn"'));
    assert.ok(portalHtml.includes('aria-pressed="true"'));
    assert.ok(portalHtml.includes('Welkom terug, Koen'));
    assert.ok(portalHtml.includes('class="wp-footer wp-hide-embed"'));
    assert.equal([...portalHtml.matchAll(/data-wp-game-card="/g)].length, 13);
  });
});

describe('Suite 8 — Adversarial Pure-Module Fuzz & Defensive Hardening (D1–D5 Regressions)', () => {
  const nullProto = Object.create(null);
  const sym = Symbol('hostile');
  const throwingObj = {
    toString() {
      throw new Error('boom-toString');
    },
    valueOf() {
      throw new Error('boom-valueOf');
    },
    [Symbol.toPrimitive]() {
      throw new Error('boom-toPrimitive');
    },
  };

  it('D1: never throws TypeError on Object.create(null), Symbol, or throwing-primitive objects', () => {
    const hostileValues = [nullProto, sym, throwingObj];

    for (const hostile of hostileValues) {
      assert.equal(normalizeFilter(hostile), PORTAL_FILTERS.ALL);
      assert.equal(filterManifestItems(MANIFEST, hostile).length, 13);
      assert.equal(hasThumbnail(hostile), false);

      const thumbSvg = renderThumbnailSvg(hostile, {
        className: hostile,
        label: hostile,
        bgTop: hostile,
        bgBottom: hostile,
        gridStroke: hostile,
        accent: hostile,
        decorative: false,
      });
      assert.match(thumbSvg, /^<svg\b/);
      assert.equal(/\bNaN\b|\bundefined\b/.test(thumbSvg), false);

      const ringSvg = renderProgressRingSvg({
        percent: hostile,
        passed: hostile,
        total: hostile,
        size: hostile,
      });
      assert.match(ringSvg, /^<svg\b/);
      assert.ok(ringSvg.includes('width="68" height="68"'));
      assert.ok(ringSvg.includes('0 van 0 werkprocessen behaald (0%)'));

      const cardHtml = renderGameCardHtml(
        {
          id: 'b1-k1-w1',
          code: hostile,
          title: hostile,
          gameTitle: hostile,
          summary: hostile,
          level: hostile,
          kerntaak: hostile,
          estimatedMinutes: hostile,
          norms: [hostile, 'NEN 3140'],
        },
        { passed: hostile, bestScore: hostile },
        () => hostile,
      );
      assert.match(cardHtml, /data-wp-game-card="b1-k1-w1"/);
      assert.ok(cardHtml.includes('NEN 3140'));
      assert.ok(cardHtml.includes('6 min'));

      const portalHtml = renderPortalMarkup({
        manifest: MANIFEST,
        siteMeta: {
          creboDossier: hostile,
          creboP1: hostile,
          creboP2: hostile,
          shortTitle: hostile,
          school: hostile,
          institution: hostile,
          passThreshold: hostile,
        },
        activeFilter: hostile,
        storageState: {
          studentName: hostile,
          games: Object.create(null),
        },
      });
      assert.ok(portalHtml.includes('data-wp-role="portal-hub"'));
      assert.ok(portalHtml.includes('Crebo 23331'));
      assert.ok(portalHtml.includes('Behaal minimaal 80%'));
    }
  });

  it('D2: handles null/malformed options, null manifest entries, non-array norms, and prototype keys safely', () => {
    assert.match(renderProgressRingSvg(null), /^<svg\b/);
    assert.match(renderProgressRingSvg(undefined), /^<svg\b/);
    assert.match(renderPortalMarkup(null), /data-wp-role="portal-hub"/);
    assert.match(renderPortalMarkup(undefined), /data-wp-role="portal-hub"/);
    assert.match(renderThumbnailSvg('b1-k1-w1', null), /^<svg\b/);
    assert.match(renderThumbnailSvg('b1-k1-w1', undefined), /^<svg\b/);
    assert.equal(renderGameCardHtml(null), '');
    assert.equal(renderGameCardHtml(undefined), '');
    assert.equal(renderGameCardHtml({}), '');
    assert.equal(renderGameCardHtml({ id: '   ' }), '');

    const dirtyManifest = [null, undefined, {}, { id: '' }, { id: '  ' }, MANIFEST[0], MANIFEST[8]];
    const filteredAll = filterManifestItems(dirtyManifest, 'ALL');
    assert.equal(filteredAll.length, 2);
    assert.deepEqual(
      filteredAll.map((item) => item.id),
      ['b1-k1-w1', 'p2-k1-w1'],
    );

    const stats = computePortalStats(dirtyManifest, { games: {} });
    assert.equal(stats.total, 2);
    assert.equal(stats.b1Total, 1);
    assert.equal(stats.p2Total, 1);

    const portalDirtyHtml = renderPortalMarkup({ manifest: dirtyManifest });
    assert.equal([...portalDirtyHtml.matchAll(/data-wp-game-card="/g)].length, 2);

    const nonArrayNormsCard = renderGameCardHtml(
      { ...MANIFEST[0], norms: 'Arbo' },
      null,
      'not-a-function',
    );
    assert.match(nonArrayNormsCard, /data-wp-game-card="b1-k1-w1"/);
    assert.ok(nonArrayNormsCard.includes('<svg'));

    const protoManifest = [
      { id: '__proto__', kerntaak: 'B1-K1', code: 'X1', title: 'P1' },
      { id: 'constructor', kerntaak: 'B1-K1', code: 'X2', title: 'P2' },
      { id: 'toString', kerntaak: 'P2-K1', code: 'X3', title: 'P3' },
    ];
    const protoStats = computePortalStats(protoManifest, { games: {} });
    assert.equal(protoStats.total, 3);
    assert.equal(protoStats.attempted, 0);
    assert.equal(protoStats.passed, 0);
    assert.equal(hasThumbnail('__proto__'), false);
    assert.equal(hasThumbnail('constructor'), false);
    assert.equal(hasThumbnail('toString'), false);
  });

  it('D3: blocks HTML and SVG attribute injection in passThreshold, portal metadata, cards, and wrapThumb options', () => {
    const xssPayload = 'red"/><script>alert(1)</script>';
    const portalHtml = renderPortalMarkup({
      manifest: [
        {
          ...MANIFEST[0],
          title: '<script>alert("title")</script>',
          estimatedMinutes: '<script>alert("min")</script>',
          norms: ['<img src=x onerror=alert(1)>'],
        },
      ],
      siteMeta: {
        ...SITE_META,
        passThreshold: '<script>alert(1)</script>',
        school: '<script>alert("school")</script>',
        creboDossier: '" onmouseover="alert(1)',
      },
      storageState: {
        studentName: '<script>alert("name")</script>',
        games: {},
      },
    });
    assert.equal(portalHtml.includes('<script>'), false, 'Portal HTML must never contain unescaped <script>');
    assert.equal(portalHtml.includes('<img '), false, 'Portal HTML must never contain unescaped <img>');
    assert.ok(portalHtml.includes('Behaal minimaal 80%'));
    assert.ok(portalHtml.includes('Behaald (≥ 80%)'));
    assert.ok(portalHtml.includes('&lt;script&gt;alert(&quot;name&quot;)&lt;/script&gt;'));

    const thumbHtml = renderThumbnailSvg('b1-k1-w1', {
      bgTop: xssPayload,
      bgBottom: xssPayload,
      gridStroke: xssPayload,
      accent: xssPayload,
      className: xssPayload,
      label: xssPayload,
      decorative: false,
    });
    assert.equal(thumbHtml.includes('<script>'), false, 'Thumbnail SVG must never contain unescaped <script>');
    assert.equal(thumbHtml.includes('stop-color="red"/>'), false, 'Thumbnail SVG must escape quotes in attributes');
    assert.ok(thumbHtml.includes('&quot;/&gt;&lt;script&gt;alert(1)&lt;/script&gt;'));
  });

  it('D4: clamps Infinity/NaN and prevents passed > total or Infinity attributes in renderProgressRingSvg', () => {
    const infRing = renderProgressRingSvg({
      percent: Infinity,
      passed: Infinity,
      total: 0,
      size: Infinity,
    });
    assert.equal(infRing.includes('Infinity'), false, 'Progress ring SVG must never emit Infinity');
    assert.equal(infRing.includes('NaN'), false, 'Progress ring SVG must never emit NaN');
    assert.ok(infRing.includes('width="68" height="68"'));
    assert.ok(infRing.includes('Totale voortgang: 0 van 0 werkprocessen behaald (0%)'));

    const zeroTotalRing = renderProgressRingSvg({
      percent: 50,
      passed: 5,
      total: 0,
      size: 68,
    });
    assert.ok(zeroTotalRing.includes('Totale voortgang: 0 van 0 werkprocessen behaald (50%)'));
    assert.equal(zeroTotalRing.includes('is-complete'), false);

    const hugeSizeRing = renderProgressRingSvg({ percent: 150, passed: 99, total: 13, size: 9999 });
    assert.ok(hugeSizeRing.includes('width="512" height="512"'));
    assert.ok(hugeSizeRing.includes('Totale voortgang: 13 van 13 werkprocessen behaald (100%)'));
    assert.ok(hugeSizeRing.includes('is-complete'));

    const tinySizeRing = renderProgressRingSvg({ percent: -25, passed: -4, total: 13, size: 10 });
    assert.ok(tinySizeRing.includes('width="48" height="48"'));
    assert.ok(tinySizeRing.includes('Totale voortgang: 0 van 13 werkprocessen behaald (0%)'));
  });

  it('D5: rejects corrupted storageState coercion for passed and bestScore in stats and game cards', () => {
    const corruptedState = {
      studentName: 12345,
      games: {
        'b1-k1-w1': { passed: 'yes', bestScore: null },
        'b1-k1-w2': { passed: 'false', bestScore: '' },
        'b1-k1-w3': { passed: 1, bestScore: false },
        'b1-k1-w4': { passed: false, bestScore: Number.NaN },
        'b1-k1-w5': { passed: false, bestScore: Infinity },
        'b1-k1-w6': { passed: true, bestScore: Number.NaN },
        'b1-k1-w7': { passed: true, bestScore: 140 },
        'b1-k1-w8': { passed: false, bestScore: -20 },
      },
    };

    const stats = computePortalStats(MANIFEST, corruptedState);
    assert.equal(stats.studentName, '');
    assert.equal(stats.passed, 2, 'Only strict boolean passed === true entries may count as passed');
    assert.equal(stats.attempted, 3, 'Only entries with passed === true or finite numeric bestScore count as attempted');
    assert.equal(stats.averageBestScore, 50, 'Only finite numeric bestScore (clamped 100 and 0 -> avg 50) may affect average');

    const cardYesNull = renderGameCardHtml(MANIFEST[0], corruptedState.games['b1-k1-w1']);
    assert.equal(cardYesNull.includes('Geslaagd'), false);
    assert.equal(cardYesNull.includes('Hoogste:'), false);
    assert.equal(cardYesNull.includes('Verbeteren'), false);
    assert.ok(cardYesNull.includes('Start oefening'));

    const cardFalseEmpty = renderGameCardHtml(MANIFEST[1], corruptedState.games['b1-k1-w2']);
    assert.equal(cardFalseEmpty.includes('Geslaagd'), false);
    assert.equal(cardFalseEmpty.includes('Hoogste:'), false);
    assert.ok(cardFalseEmpty.includes('Start oefening'));

    const cardBoolScore = renderGameCardHtml(MANIFEST[2], corruptedState.games['b1-k1-w3']);
    assert.equal(cardBoolScore.includes('Geslaagd'), false);
    assert.equal(cardBoolScore.includes('Hoogste:'), false);
    assert.ok(cardBoolScore.includes('Start oefening'));

    const cardClamped = renderGameCardHtml(MANIFEST[6], corruptedState.games['b1-k1-w7']);
    assert.ok(cardClamped.includes('✓ Geslaagd · 100%'));
    assert.ok(cardClamped.includes('Opnieuw oefenen'));

    const arrayGamesStats = computePortalStats(MANIFEST, { games: [{ passed: true, bestScore: 100 }] });
    assert.equal(arrayGamesStats.attempted, 0);
    assert.equal(arrayGamesStats.passed, 0);
  });
});

describe('Suite 9 — Strict Portal Storage Layer & Live-Browser D5 / Null-Storage Regression Guards', () => {
  function createMockLocalStorage(initialEntries = {}) {
    const map = new Map(Object.entries(initialEntries));
    return {
      getItem(k) {
        return map.has(k) ? map.get(k) : null;
      },
      setItem(k, v) {
        map.set(String(k), String(v));
      },
      removeItem(k) {
        map.delete(k);
      },
      _dump() {
        return Object.fromEntries(map.entries());
      },
    };
  }

  function createStubRootEl() {
    const listeners = new Map();
    const root = {
      innerHTML: '',
      querySelector() {
        return null;
      },
      querySelectorAll() {
        return [];
      },
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, new Set());
        listeners.get(type).add(fn);
      },
      removeEventListener(type, fn) {
        if (listeners.has(type)) listeners.get(type).delete(fn);
      },
    };
    return root;
  }

  function withStubbedWindowLocalStorage(mockLs, fn) {
    const hadWindow = Object.prototype.hasOwnProperty.call(globalThis, 'window');
    const prevWindow = globalThis.window;
    globalThis.window = { localStorage: mockLs };
    try {
      return fn();
    } finally {
      if (hadWindow) {
        globalThis.window = prevWindow;
      } else {
        delete globalThis.window;
      }
    }
  }

  it('prevents live-browser localStorage coercion for reviewer_m5_r2_2 scenario in both default and build.mjs boot paths', () => {
    const seededPayload = {
      studentName: 'Sam Timmer',
      muted: false,
      games: {
        'b1-k1-w1': { passed: true, bestScore: 100 },
        'p2-k1-w1': { passed: false, bestScore: 67 },
        'p2-k1-w2': { passed: 'false', bestScore: null },
        'p2-k1-w5': { passed: true, bestScore: 86 },
      },
    };

    // 1. Direct strict storage reader
    const directLs = createMockLocalStorage({
      [SITE_META.storageKey]: JSON.stringify(seededPayload),
    });
    const strictStore = createStrictPortalStorage(directLs, SITE_META.storageKey);
    const strictState = strictStore.read();
    assert.equal(strictState.studentName, 'Sam Timmer');
    assert.equal(strictState.muted, false);
    assert.equal(Object.prototype.hasOwnProperty.call(strictState.games, 'p2-k1-w2'), false);
    assert.deepEqual(strictState.games['b1-k1-w1'], { passed: true, bestScore: 100, completedAt: '' });
    assert.deepEqual(strictState.games['p2-k1-w1'], { passed: false, bestScore: 67, completedAt: '' });
    assert.deepEqual(strictState.games['p2-k1-w5'], { passed: true, bestScore: 86, completedAt: '' });

    // 2. mountPortal with default browser storage (no options.storage)
    const defaultLs = createMockLocalStorage({
      [SITE_META.storageKey]: JSON.stringify(seededPayload),
    });
    withStubbedWindowLocalStorage(defaultLs, () => {
      const rootEl = createStubRootEl();
      const portal = mountPortal({
        rootEl,
        manifest: MANIFEST,
        siteMeta: SITE_META,
        getGameModule: () => ({ STEPS: [{ id: 's1', label: 'S1' }], createGame: () => ({ destroy() {} }) }),
        mountGameShell: () => ({ destroy() {} }),
      });

      const { stats } = portal.getState();
      assert.equal(stats.passed, 2);
      assert.equal(stats.percent, 15);
      assert.equal(stats.b1Passed, 1);
      assert.equal(stats.p2Passed, 1);
      assert.equal(stats.averageBestScore, 84);

      const p2w2Match = /<article[^>]*data-wp-game-card="p2-k1-w2"[\s\S]*?<\/article>/.exec(
        rootEl.innerHTML,
      );
      assert.ok(p2w2Match, 'Expected p2-k1-w2 card in rendered portal HTML');
      const p2w2Body = p2w2Match[0].slice(p2w2Match[0].indexOf('<div class="wp-card-body">'));
      assert.equal(p2w2Match[0].includes('is-passed'), false, 'p2-k1-w2 must not render is-passed');
      assert.equal(p2w2Body.includes('0%'), false, 'p2-k1-w2 body must not render 0%');
      assert.equal(p2w2Body.includes('Geslaagd'), false, 'p2-k1-w2 body must not render Geslaagd');
      assert.equal(p2w2Body.includes('Hoogste:'), false, 'p2-k1-w2 body must not render Hoogste:');
      assert.ok(p2w2Body.includes('Start oefening'), 'p2-k1-w2 must render Start oefening');
      portal.destroy();
    });

    // 3. Exact scripts/build.mjs boot path: createStorage() + createAudioEngine() passed into mountPortal
    const buildLs = createMockLocalStorage({
      [SITE_META.storageKey]: JSON.stringify(seededPayload),
    });
    withStubbedWindowLocalStorage(buildLs, () => {
      const rootEl = createStubRootEl();
      const shellStore = createStorage();
      const shellAudio = createAudioEngine({
        initialMuted: shellStore.read().muted,
        onMuteChange: (muted) => shellStore.setMuted(muted),
      });
      let capturedShellStorage = null;
      let capturedShellAudio = null;
      const portal = mountPortal({
        rootEl,
        manifest: MANIFEST,
        siteMeta: SITE_META,
        storage: shellStore,
        audio: shellAudio,
        getGameModule: () => ({ STEPS: [{ id: 's1', label: 'S1' }], createGame: () => ({ destroy() {} }) }),
        mountGameShell: (opts) => {
          capturedShellStorage = opts.storage;
          capturedShellAudio = opts.audio;
          return { destroy() {} };
        },
      });

      const { stats } = portal.getState();
      assert.equal(stats.passed, 2);
      assert.equal(stats.percent, 15);
      assert.equal(stats.b1Passed, 1);
      assert.equal(stats.p2Passed, 1);
      assert.equal(stats.averageBestScore, 84);

      const p2w2Match = /<article[^>]*data-wp-game-card="p2-k1-w2"[\s\S]*?<\/article>/.exec(
        rootEl.innerHTML,
      );
      assert.ok(p2w2Match, 'Expected p2-k1-w2 card in rendered portal HTML');
      const p2w2Body = p2w2Match[0].slice(p2w2Match[0].indexOf('<div class="wp-card-body">'));
      assert.equal(p2w2Match[0].includes('is-passed'), false);
      assert.equal(p2w2Body.includes('0%'), false);
      assert.equal(p2w2Body.includes('Geslaagd'), false);
      assert.equal(p2w2Body.includes('Hoogste:'), false);
      assert.ok(p2w2Body.includes('Start oefening'));

      // Launching a game and toggling mute must not resurrect corrupted p2-k1-w2 in localStorage
      assert.equal(portal.launchGame('p2-k1-w5'), true);
      assert.ok(capturedShellStorage && capturedShellAudio);
      assert.equal(capturedShellAudio.toggleMute(), true);
      const persistedAfterMute = JSON.parse(buildLs.getItem(SITE_META.storageKey));
      assert.equal(persistedAfterMute.muted, true);
      assert.equal(
        Object.prototype.hasOwnProperty.call(persistedAfterMute.games, 'p2-k1-w2'),
        false,
        'Toggling mute must never write coerced p2-k1-w2 back into localStorage',
      );
      portal.returnToHub();
      assert.equal(portal.getState().isMuted, true);
      assert.equal(portal.getState().stats.passed, 2);
      assert.equal(portal.getState().stats.averageBestScore, 84);
      portal.destroy();
    });
  });

  it('preserves { passed: true, bestScore: null } without fabricating 0% in storage, stats, or game cards', () => {
    const mockLs = createMockLocalStorage({
      [SITE_META.storageKey]: JSON.stringify({
        studentName: 'Sam Timmer',
        muted: false,
        games: {
          'b1-k1-w1': { passed: true, bestScore: 100 },
          'p2-k1-w2': { passed: true, bestScore: null, completedAt: '2026-12-07T00:00:00Z' },
        },
      }),
    });

    const store = createStrictPortalStorage(mockLs, SITE_META.storageKey);
    const state = store.read();
    assert.deepEqual(state.games['p2-k1-w2'], {
      passed: true,
      completedAt: '2026-12-07T00:00:00Z',
    });
    assert.equal(
      Object.prototype.hasOwnProperty.call(state.games['p2-k1-w2'], 'bestScore'),
      false,
      'Must not fabricate bestScore: 0 when passed === true and bestScore is null',
    );

    const stats = computePortalStats(MANIFEST, state);
    assert.equal(stats.passed, 2);
    assert.equal(stats.attempted, 2);
    assert.equal(stats.averageBestScore, 100, 'Missing bestScore must not drag down averageBestScore');

    const p2w2Item = MANIFEST.find((m) => m.id === 'p2-k1-w2');
    const cardHtml = renderGameCardHtml(p2w2Item, state.games['p2-k1-w2']);
    const cardBody = cardHtml.slice(cardHtml.indexOf('<div class="wp-card-body">'));
    assert.ok(cardHtml.includes('is-passed'));
    assert.ok(cardBody.includes('>✓ Geslaagd<'));
    assert.equal(cardBody.includes('0%'), false, 'Passed card without bestScore must not render 0%');
    assert.equal(cardBody.includes('NaN'), false, 'Passed card without bestScore must not render NaN');
    assert.ok(cardBody.includes('Opnieuw oefenen'));

    // Persisting mute keeps passed-without-bestScore intact (still no fabricated 0)
    store.setMuted(true);
    const reloaded = store.read();
    assert.equal(reloaded.muted, true);
    assert.equal(Object.prototype.hasOwnProperty.call(reloaded.games['p2-k1-w2'], 'bestScore'), false);
    assert.equal(reloaded.games['p2-k1-w2'].passed, true);
  });

  it('sanitizes prototype keys, array games, invalid field types, invalid JSON, and handles SecurityError fallback', () => {
    const rawJson =
      '{"studentName":123,"studentClass":{"bad":1},"muted":"false","games":{"__proto__":{"passed":true,"bestScore":100},"constructor":{"passed":true,"bestScore":100},"prototype":{"passed":true,"bestScore":100},"b1-k1-w1":{"passed":"yes","bestScore":""},"b1-k1-w2":{"passed":1,"bestScore":null},"b1-k1-w3":{"passed":true,"bestScore":95.6}}}';
    const sanitized = sanitizeStorageState(JSON.parse(rawJson));
    assert.equal(sanitized.studentName, '');
    assert.equal(sanitized.studentClass, '');
    assert.equal(sanitized.muted, false);
    assert.deepEqual(Object.keys(sanitized.games), ['b1-k1-w3']);
    assert.equal(sanitized.games['b1-k1-w3'].bestScore, 96);
    assert.equal(sanitized.games['b1-k1-w3'].passed, true);
    assert.equal(({}).passed, undefined, 'Must not pollute Object.prototype');

    const arrayGames = sanitizeStorageState({ games: [{ passed: true, bestScore: 100 }] });
    assert.deepEqual(arrayGames.games, {});

    // Invalid JSON in localStorage
    const badJsonLs = createMockLocalStorage({
      [SITE_META.storageKey]: '{broken-json',
    });
    const badJsonStore = createStrictPortalStorage(badJsonLs, SITE_META.storageKey);
    assert.deepEqual(badJsonStore.read(), {
      studentName: '',
      studentClass: '',
      muted: false,
      games: {},
    });

    // SecurityError-throwing localStorage falls back cleanly in-memory for read/write/setMuted/saveGameResult
    const throwingLs = {
      getItem() {
        throw new Error('SecurityError');
      },
      setItem() {
        throw new Error('SecurityError');
      },
      removeItem() {
        throw new Error('SecurityError');
      },
    };
    const memStore = createStrictPortalStorage(throwingLs, SITE_META.storageKey);
    assert.equal(memStore.isPersistent(), false);
    assert.deepEqual(memStore.read(), {
      studentName: '',
      studentClass: '',
      muted: false,
      games: {},
    });
    memStore.setMuted(true);
    memStore.setStudentInfo('Klaas', 'TIM3A');
    memStore.saveGameResult('b1-k1-w4', 88, true);
    const memRead = memStore.read();
    assert.equal(memStore.isPersistent(), false);
    assert.equal(memRead.muted, true);
    assert.equal(memRead.studentName, 'Klaas');
    assert.equal(memRead.studentClass, 'TIM3A');
    assert.equal(memRead.games['b1-k1-w4'].passed, true);
    assert.equal(memRead.games['b1-k1-w4'].bestScore, 88);

    memStore.write({
      studentName: 'Bram',
      muted: false,
      games: {
        'b1-k1-w1': { passed: 'false', bestScore: null },
        'b1-k1-w2': { passed: true, bestScore: 90 },
      },
    });
    const afterWrite = memStore.read();
    assert.equal(afterWrite.studentName, 'Bram');
    assert.equal(afterWrite.muted, false);
    assert.deepEqual(Object.keys(afterWrite.games), ['b1-k1-w2']);
  });

  it('guards custom options.storage returning null without throwing in mountPortal', () => {
    const rootEl = createStubRootEl();
    let writeCount = 0;
    const nullStorage = {
      read: () => null,
      write() {
        writeCount += 1;
      },
    };

    const portal = mountPortal({
      rootEl,
      manifest: MANIFEST,
      siteMeta: SITE_META,
      storage: nullStorage,
      getGameModule: () => ({ STEPS: [{ id: 's1', label: 'S1' }], createGame: () => ({ destroy() {} }) }),
      mountGameShell: () => ({ destroy() {} }),
    });

    const state = portal.getState();
    assert.equal(state.isMuted, false);
    assert.equal(state.stats.total, 13);
    assert.equal(state.stats.passed, 0);
    assert.equal(state.stats.averageBestScore, 0);
    assert.equal(portal.setFilter('P2-K1'), PORTAL_FILTERS.P2);
    assert.equal(portal.launchGame('b1-k1-w1'), true);
    portal.returnToHub();
    portal.destroy();
    assert.equal(writeCount, 0);
  });

  it('M5-R3-F1: saveGameResult rejects non-numeric/hostile scores without throwing or fabricating bestScore: 0', () => {
    const nullProto = Object.create(null);
    const symScore = Symbol('score');
    const throwingValueOf = {
      valueOf() {
        throw new Error('score valueOf boom');
      },
    };
    const throwingToPrimitive = {
      [Symbol.toPrimitive]() {
        throw new Error('score toPrimitive boom');
      },
    };
    const hostileScores = [
      symScore,
      nullProto,
      throwingValueOf,
      throwingToPrimitive,
      null,
      undefined,
      '',
      false,
      true,
      '80',
      Number.NaN,
      Infinity,
      -Infinity,
    ];

    // 1. createStrictPortalStorage.saveGameResult
    const mockLs = createMockLocalStorage({
      [SITE_META.storageKey]: JSON.stringify({
        studentName: 'Sam',
        muted: false,
        games: {
          'p2-k1-w2': { passed: true, completedAt: '2026-01-01' },
        },
      }),
    });
    const store = createStrictPortalStorage(mockLs, SITE_META.storageKey);

    for (const badScore of hostileScores) {
      const unchanged = store.saveGameResult('b1-k1-w1', badScore, false);
      assert.equal(
        Object.prototype.hasOwnProperty.call(unchanged.games, 'b1-k1-w1'),
        false,
        'Non-numeric score with passed=false must not fabricate a 0% entry',
      );
      const nonBoolPassed = store.saveGameResult('b1-k1-w2', badScore, 'true');
      assert.equal(
        Object.prototype.hasOwnProperty.call(nonBoolPassed.games, 'b1-k1-w2'),
        false,
        'Non-boolean passed with non-numeric score must not fabricate an entry',
      );
      const keptPassed = store.saveGameResult('p2-k1-w2', badScore, true, '');
      assert.equal(keptPassed.games['p2-k1-w2'].passed, true);
      assert.equal(keptPassed.games['p2-k1-w2'].completedAt, '2026-01-01');
      assert.equal(
        Object.prototype.hasOwnProperty.call(keptPassed.games['p2-k1-w2'], 'bestScore'),
        false,
        'Passed entry without bestScore must never gain fabricated bestScore: 0',
      );
    }

    // Passed=true with hostile score on brand-new entry stores { passed: true } without bestScore
    const passedOnly = store.saveGameResult('b1-k1-w3', symScore, true, '2026-12-07T09:00:00Z');
    assert.deepEqual(passedOnly.games['b1-k1-w3'], {
      passed: true,
      completedAt: '2026-12-07T09:00:00Z',
    });
    assert.equal(Object.prototype.hasOwnProperty.call(passedOnly.games['b1-k1-w3'], 'bestScore'), false);

    // Genuine finite numeric score (including -0.4 -> +0) is clamped and stored properly; empty completedAt preserves previous
    const zeroAttempt = store.saveGameResult('b1-k1-w4', -0.4, false, '2026-12-07T09:05:00Z');
    assert.equal(Object.is(zeroAttempt.games['b1-k1-w4'].bestScore, 0), true);
    assert.equal(zeroAttempt.games['b1-k1-w4'].passed, false);

    const upgraded = store.saveGameResult('p2-k1-w2', 94, true, '');
    assert.deepEqual(upgraded.games['p2-k1-w2'], {
      bestScore: 94,
      passed: true,
      completedAt: '2026-01-01',
    });

    // Hostile setStudentInfo and setMuted inputs must never throw
    assert.doesNotThrow(() => store.setStudentInfo(symScore, nullProto));
    assert.doesNotThrow(() => store.setStudentInfo(throwingToPrimitive, throwingValueOf));
    assert.doesNotThrow(() => store.setMuted(symScore));
    assert.equal(store.read().studentName, '');
    assert.equal(store.read().studentClass, '');
    assert.equal(store.read().muted, true);

    // 2. wrapCustomStorage.saveGameResult (via mountPortal capturing wrapped storage passed to mountGameShell)
    let customState = {
      studentName: 'Lina',
      studentClass: 'TIM2A',
      muted: false,
      games: {
        'p2-k1-w2': { passed: true, completedAt: '2026-01-01' },
      },
    };
    const rootEl = createStubRootEl();
    let wrappedStore = null;
    const portal = mountPortal({
      rootEl,
      manifest: MANIFEST,
      siteMeta: SITE_META,
      storage: {
        read: () => customState,
        write(next) {
          customState = next;
        },
      },
      getGameModule: () => ({ STEPS: [{ id: 's1', label: 'S1' }], createGame: () => ({ destroy() {} }) }),
      mountGameShell: (opts) => {
        wrappedStore = opts.storage;
        return { destroy() {} };
      },
    });
    assert.equal(portal.launchGame('b1-k1-w1'), true);
    assert.ok(wrappedStore);

    for (const badScore of hostileScores) {
      const noEntry = wrappedStore.saveGameResult('b1-k1-w1', badScore, false);
      assert.equal(Object.prototype.hasOwnProperty.call(noEntry.games, 'b1-k1-w1'), false);

      const noFabricatedZero = wrappedStore.saveGameResult('p2-k1-w2', badScore, true, '');
      assert.equal(noFabricatedZero.games['p2-k1-w2'].passed, true);
      assert.equal(noFabricatedZero.games['p2-k1-w2'].completedAt, '2026-01-01');
      assert.equal(
        Object.prototype.hasOwnProperty.call(noFabricatedZero.games['p2-k1-w2'], 'bestScore'),
        false,
      );
    }

    // completedAt parity in wrapCustomStorage.saveGameResult when completedAt === ''
    const customUpgraded = wrappedStore.saveGameResult('p2-k1-w2', 88, true, '');
    assert.deepEqual(customUpgraded.games['p2-k1-w2'], {
      bestScore: 88,
      passed: true,
      completedAt: '2026-01-01',
    });

    assert.doesNotThrow(() => wrappedStore.setStudentInfo(symScore, throwingToPrimitive));
    assert.doesNotThrow(() => wrappedStore.setMuted(throwingValueOf));
    portal.destroy();
  });

  it('M5-R3-F2: sanitizeStorageState and store.write survive throwing getters, hostile Proxy ownKeys, and revoked Proxy', () => {
    const boomProp = (name) => {
      const obj = {};
      Object.defineProperty(obj, name, {
        enumerable: true,
        get() {
          throw new Error(`${name} getter boom`);
        },
      });
      return obj;
    };

    for (const prop of ['studentName', 'studentClass', 'muted', 'games']) {
      const res = sanitizeStorageState(boomProp(prop));
      assert.deepEqual(res, {
        studentName: '',
        studentClass: '',
        muted: false,
        games: {},
      });
    }

    // Throwing getter on one games entry preserves valid sibling entries
    const gamesWithThrowingEntry = {
      'b1-k1-w2': { passed: true, bestScore: 91, completedAt: '2026-12-07T08:00:00Z' },
    };
    Object.defineProperty(gamesWithThrowingEntry, 'b1-k1-w1', {
      enumerable: true,
      get() {
        throw new Error('entry getter boom');
      },
    });
    const partialGames = sanitizeStorageState({ games: gamesWithThrowingEntry });
    assert.deepEqual(Object.keys(partialGames.games), ['b1-k1-w2']);
    assert.equal(partialGames.games['b1-k1-w2'].bestScore, 91);

    // Throwing getters on entry.passed / entry.bestScore / entry.completedAt
    const throwingFieldsEntry = {};
    Object.defineProperty(throwingFieldsEntry, 'passed', {
      enumerable: true,
      get() {
        throw new Error('passed getter boom');
      },
    });
    Object.defineProperty(throwingFieldsEntry, 'bestScore', {
      enumerable: true,
      get() {
        throw new Error('bestScore getter boom');
      },
    });
    Object.defineProperty(throwingFieldsEntry, 'completedAt', {
      enumerable: true,
      get() {
        throw new Error('completedAt getter boom');
      },
    });
    const sanitizedEntryFields = sanitizeStorageState({
      games: { 'b1-k1-w1': throwingFieldsEntry },
    });
    assert.deepEqual(sanitizedEntryFields.games, {});

    // Hostile Proxy whose ownKeys trap throws
    const hostileGamesProxy = new Proxy(
      {},
      {
        ownKeys() {
          throw new Error('ownKeys boom');
        },
      },
    );
    const sanitizedProxy = sanitizeStorageState({
      studentName: 'Bram',
      games: hostileGamesProxy,
    });
    assert.equal(sanitizedProxy.studentName, 'Bram');
    assert.deepEqual(sanitizedProxy.games, {});

    // Revoked Proxy
    const { proxy: revokedProxy, revoke } = Proxy.revocable({}, {});
    revoke();
    assert.deepEqual(sanitizeStorageState(revokedProxy), {
      studentName: '',
      studentClass: '',
      muted: false,
      games: {},
    });

    // store.write with throwing getter object must not throw
    const ls = createMockLocalStorage();
    const store = createStrictPortalStorage(ls, SITE_META.storageKey);
    const writeTarget = boomProp('games');
    const written = store.write(writeTarget);
    assert.deepEqual(written, {
      studentName: '',
      studentClass: '',
      muted: false,
      games: {},
    });
    assert.deepEqual(store.write(revokedProxy), {
      studentName: '',
      studentClass: '',
      muted: false,
      games: {},
    });
  });

  it('M5-R3-F3: createStrictPortalStorage and mountPortal fall back cleanly when storage getters throw', () => {
    const throwingGetterBackend = {};
    for (const method of ['getItem', 'setItem', 'removeItem']) {
      Object.defineProperty(throwingGetterBackend, method, {
        get() {
          throw new Error(`${method} getter boom`);
        },
      });
    }

    const store = createStrictPortalStorage(throwingGetterBackend, SITE_META.storageKey);
    assert.equal(store.isPersistent(), false);
    assert.deepEqual(store.read(), {
      studentName: '',
      studentClass: '',
      muted: false,
      games: {},
    });

    store.setMuted(true);
    store.setStudentInfo('Rik', 'TIM2B');
    store.saveGameResult('b1-k1-w1', 85, true, '2026-12-07T10:00:00Z');
    assert.equal(store.isPersistent(), false);
    const state = store.read();
    assert.equal(state.muted, true);
    assert.equal(state.studentName, 'Rik');
    assert.equal(state.studentClass, 'TIM2B');
    assert.deepEqual(state.games['b1-k1-w1'], {
      bestScore: 85,
      passed: true,
      completedAt: '2026-12-07T10:00:00Z',
    });

    const cleared = store.clear();
    assert.equal(store.isPersistent(), false);
    assert.deepEqual(cleared, {
      studentName: '',
      studentClass: '',
      muted: false,
      games: {},
    });

    // Custom options.storage with throwing getters on every method never crashes mountPortal
    const hostileCustomStorage = {};
    for (const method of [
      'read',
      'write',
      'setMuted',
      'setStudentInfo',
      'saveGameResult',
      'clear',
      'isPersistent',
    ]) {
      Object.defineProperty(hostileCustomStorage, method, {
        get() {
          throw new Error(`${method} custom getter boom`);
        },
      });
    }

    const rootEl = createStubRootEl();
    let capturedStore = null;
    const portal = mountPortal({
      rootEl,
      manifest: MANIFEST,
      siteMeta: SITE_META,
      storage: hostileCustomStorage,
      getGameModule: () => ({ STEPS: [{ id: 's1', label: 'S1' }], createGame: () => ({ destroy() {} }) }),
      mountGameShell: (opts) => {
        capturedStore = opts.storage;
        return { destroy() {} };
      },
    });
    assert.equal(portal.getState().stats.total, 13);
    assert.equal(portal.launchGame('b1-k1-w1'), true);
    assert.ok(capturedStore);
    assert.doesNotThrow(() => capturedStore.read());
    assert.doesNotThrow(() => capturedStore.write({ studentName: 'Test', games: {} }));
    assert.doesNotThrow(() => capturedStore.setMuted(true));
    assert.doesNotThrow(() => capturedStore.setStudentInfo('Test', 'TIM1'));
    assert.doesNotThrow(() => capturedStore.saveGameResult('b1-k1-w1', 90, true));
    assert.doesNotThrow(() => capturedStore.clear());
    assert.equal(capturedStore.isPersistent(), false);
    portal.returnToHub();
    portal.destroy();
  });

  it('keeps portal sanitizeStorageState, strict storage, and stats aligned with shell student text rules', () => {
    const dirty = sanitizeStorageState({
      studentName: '  \u200B\u200C\u200D\u2060\u00AD\uFEFF   ',
      studentClass: '   \u200B   ',
      muted: false,
      games: {},
    });
    assert.equal(dirty.studentName, '');
    assert.equal(dirty.studentClass, '');

    const oversized = sanitizeStorageState({
      studentName: `  ${'W'.repeat(150)}  `,
      studentClass: `  ${'K'.repeat(120)}  `,
      muted: false,
      games: {},
    });
    assert.equal(oversized.studentName, 'W'.repeat(80));
    assert.equal(oversized.studentClass, 'K'.repeat(48));

    const store = createStrictPortalStorage(null, 'portal_sanitize_parity');
    store.setStudentInfo('   ', '   ');
    assert.equal(store.read().studentName, '');
    assert.equal(store.read().studentClass, '');

    store.setStudentInfo('\u200BÉlodie van \'t Hof-Müller\u2060', '  TIM-3B  ');
    assert.equal(store.read().studentName, "Élodie van 't Hof-Müller");
    assert.equal(store.read().studentClass, 'TIM-3B');

    const rawStats = computePortalStats(MANIFEST, {
      studentName: '\u200B\u200C\u200D',
      games: {},
    });
    assert.equal(rawStats.studentName, '');
  });
});



