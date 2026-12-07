import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

import {
  GAME_BY_ID,
  KERNTAKEN,
  MANIFEST,
  SITE_BASE_URL,
  SITE_META,
  getEmbedUrl,
  getManifestById,
  getManifestByKerntaak,
  getManifestBySlug,
} from '../../src/shared/manifest.js';
import {
  FAVICON_DATA_URI,
  WESTPOORT_BRAND,
  getFaviconDataUri,
  getFaviconSvg,
  renderWestpoortLogo,
} from '../../src/shared/logo-svg.js';
import {
  SVG_WORKSHOP_DEFS,
  WORKSHOP_DEF_IDS,
  escapeSvgText,
  getWorkshopDefs,
  renderCertSeal,
  renderDimensionLine,
  renderGauge,
  renderHitTarget,
  renderPillLabel,
  renderRolmaat,
  renderWaterpas,
} from '../../src/shared/svg-workshop.js';
import { createAudioEngine } from '../../src/shared/audio.js';
import {
  PASS_THRESHOLD,
  STORAGE_KEY,
  STUDENT_CLASS_MAX_LENGTH,
  STUDENT_NAME_MAX_LENGTH,
  applyEmbedMode,
  calculateScore,
  createStorage,
  detectEmbedMode,
  escapeHtml,
  formatDutchDate,
  generateCertCode,
  isPassingScore,
  sanitizeStudentText,
  validateStudentName,
} from '../../src/shared/shell.js';
import {
  clearRegistry,
  createPreviewGameModule,
  getGameModule,
  getRegisteredGameIds,
  hasGameModule,
  registerGameModule,
} from '../../src/shared/game-registry.js';
import {
  escapeForInlineScript,
  transformEsmModule,
  validateHtmlOutput,
} from '../../scripts/build.mjs';
import {
  buildIframeSnippet,
  generateCanvasEmbedsMarkdown,
} from '../../scripts/generate-embeds.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');

const EXPECTED_FILENAMES = [
  'b1-k1-w1-werkplek-inrichten.html',
  'b1-k1-w2-uitzetten-maatvoering.html',
  'b1-k1-w3-constructiedelen-verwijderen.html',
  'b1-k1-w4-hulpconstructies-stellen.html',
  'b1-k1-w5-bouwmaterialen-bewerken.html',
  'b1-k1-w6-prefab-elementen-plaatsen.html',
  'b1-k1-w7-producten-monteren.html',
  'b1-k1-w8-werkplek-opruimen.html',
  'p2-k1-w1-werkzaamheden-verdelen.html',
  'p2-k1-w2-kwaliteit-voorschriften.html',
  'p2-k1-w3-overleggen-derden.html',
  'p2-k1-w4-voortgang-bewaken.html',
  'p2-k1-w5-rapporteren-leidinggevende.html',
];

describe('1. Manifest completeness & canonical filenames', () => {
  it('defines all 13 KD Timmeren 2022 werkprocessen with exact locked filenames', () => {
    assert.equal(MANIFEST.length, 13);
    assert.equal(getManifestByKerntaak('B1-K1').length, 8);
    assert.equal(getManifestByKerntaak('P2-K1').length, 5);
    assert.equal(getManifestByKerntaak('ALL').length, 13);
    assert.equal(getManifestByKerntaak('UNKNOWN').length, 0);

    assert.deepEqual(
      MANIFEST.map((m) => m.filename),
      EXPECTED_FILENAMES,
    );

    const ids = new Set(MANIFEST.map((m) => m.id));
    const codes = new Set(MANIFEST.map((m) => m.code));
    const slugs = new Set(MANIFEST.map((m) => m.slug));
    assert.equal(ids.size, 13);
    assert.equal(codes.size, 13);
    assert.equal(slugs.size, 13);

    for (const item of MANIFEST) {
      assert.equal(item.filename, `${item.slug}.html`);
      assert.equal(GAME_BY_ID[item.id], item);
      assert.ok(item.norms.length >= 1);
      assert.ok(item.summary.length > 20);
      assert.equal(item.isExam, item.id === 'p2-k1-w5');
    }
  });

  it('exposes exact Crebo metadata, base URL, lookups, and embed URLs', () => {
    assert.equal(SITE_META.creboDossier, '23331');
    assert.equal(SITE_META.creboP1, '25829');
    assert.equal(SITE_META.creboP2, '25828');
    assert.equal(SITE_BASE_URL, 'https://meuwsene-rocva.github.io/KD-Timmeren-2022/');
    assert.equal(KERNTAKEN['B1-K1'].level, 'Niv. 2 & 3');
    assert.equal(KERNTAKEN['P2-K1'].level, 'Niv. 3');

    assert.equal(getManifestById('B1-K1-W1')?.code, 'B1-K1-W1');
    assert.equal(getManifestById('does-not-exist'), null);
    assert.equal(getManifestBySlug('b1-k1-w1-werkplek-inrichten.html')?.id, 'b1-k1-w1');
    assert.equal(getManifestBySlug('missing'), null);

    assert.equal(
      getEmbedUrl('index.html'),
      'https://meuwsene-rocva.github.io/KD-Timmeren-2022/index.html?embed=true',
    );
    assert.equal(
      getEmbedUrl('p2-k1-w5'),
      'https://meuwsene-rocva.github.io/KD-Timmeren-2022/p2-k1-w5-rapporteren-leidinggevende.html?embed=true',
    );
    assert.throws(() => getEmbedUrl('not-a-target'), /Unknown embed target/);
  });
});

describe('2. Scoring formula & >=80% boundary edge cases', () => {
  it('computes accurate rounded percentage scores across normal and edge cases', () => {
    assert.equal(calculateScore(5, 0), 100);
    assert.equal(calculateScore(5, 1), 83);
    assert.equal(calculateScore(5, 2), 71);
    assert.equal(calculateScore(4, 1), 80);
    assert.equal(calculateScore(8, 2), 80);
    assert.equal(calculateScore(11, 3), 79);
    assert.equal(calculateScore(6, 1), 86);
    assert.equal(calculateScore(6, 2), 75);
    assert.equal(calculateScore(0, 0), 0);
    assert.equal(calculateScore(-2, 1), 0);
    assert.equal(calculateScore(5, -3), 100);
    assert.equal(calculateScore(5, Infinity), 0);
    assert.equal(calculateScore(5, 999), 0);
    assert.equal(calculateScore(NaN, 1), 0);
  });

  it('enforces >= 80% pass threshold strictly', () => {
    assert.equal(PASS_THRESHOLD, 80);
    assert.equal(isPassingScore(79), false);
    assert.equal(isPassingScore(80), true);
    assert.equal(isPassingScore(100), true);
    assert.equal(isPassingScore(NaN), false);
    assert.equal(isPassingScore('85'), false);
  });
});

describe('3. Embed, iframe & cross-origin SecurityError detection', () => {
  it('detects query parameters, framed environments, and SecurityError safely', () => {
    assert.equal(detectEmbedMode({ search: '?embed=true', isFramed: false }), true);
    assert.equal(detectEmbedMode({ search: '?embed=1', isFramed: false }), true);
    assert.equal(detectEmbedMode({ search: '?foo=1&embed=TRUE', isFramed: false }), true);
    assert.equal(detectEmbedMode({ search: '?EMBED=TRUE', isFramed: false }), true);
    assert.equal(detectEmbedMode({ search: '?EmBeD=1', isFramed: false }), true);
    assert.equal(detectEmbedMode({ search: '?EMBED=false', isFramed: false }), false);
    assert.equal(detectEmbedMode({ search: '?embed=false', isFramed: false }), false);
    assert.equal(detectEmbedMode({ search: '', isFramed: false }), false);
    assert.equal(detectEmbedMode({ search: '', isFramed: true }), true);
    assert.equal(detectEmbedMode({ search: '', isFramed: false, throwOnTopCheck: true }), true);

    const sameWin = {};
    assert.equal(
      detectEmbedMode({ location: { search: '' }, self: sameWin, top: sameWin }),
      false,
    );
    assert.equal(detectEmbedMode({ location: { search: '' }, self: {}, top: {} }), true);
    assert.equal(
      detectEmbedMode({
        location: { search: '' },
        self: {},
        get top() {
          throw new Error('SecurityError');
        },
      }),
      true,
    );
    assert.equal(detectEmbedMode(null), false);
  });

  it('applies body.is-embed and data-wp-embed via applyEmbedMode', () => {
    const classes = new Set();
    const mockDoc = {
      body: {
        classList: {
          toggle(cls, force) {
            if (force) classes.add(cls);
            else classes.delete(cls);
          },
        },
      },
      documentElement: { dataset: {} },
    };

    assert.equal(applyEmbedMode(mockDoc, { search: '?embed=true', isFramed: false }), true);
    assert.equal(classes.has('is-embed'), true);
    assert.equal(mockDoc.documentElement.dataset.wpEmbed, 'true');

    assert.equal(applyEmbedMode(mockDoc, { search: '', isFramed: false }), false);
    assert.equal(classes.has('is-embed'), false);
    assert.equal(mockDoc.documentElement.dataset.wpEmbed, 'false');
  });
});

describe('4. Storage adapter persistence & sandboxed iframe fallback', () => {
  it('persists student info, mute state, bestScore monotonicity, and summary', () => {
    assert.equal(STORAGE_KEY, 'wp_kd_timmeren_2022_v1');
    const backing = new Map();
    const mockStorage = {
      getItem: (k) => (backing.has(k) ? backing.get(k) : null),
      setItem: (k, v) => backing.set(k, String(v)),
      removeItem: (k) => backing.delete(k),
    };

    const store = createStorage(mockStorage);
    store.setStudentInfo('Sanne de Vries', 'TIM2A');
    store.setMuted(true);
    store.saveGameResult('b1-k1-w1', 83, true, '2026-12-06T12:00:00Z');
    store.saveGameResult('b1-k1-w1', 71, false, '2026-12-06T12:05:00Z');
    store.saveGameResult('b1-k1-w2', 100, true, '2026-12-06T12:10:00Z');

    const snapshot = store.read();
    assert.equal(snapshot.studentName, 'Sanne de Vries');
    assert.equal(snapshot.studentClass, 'TIM2A');
    assert.equal(snapshot.muted, true);
    assert.equal(snapshot.games['b1-k1-w1'].bestScore, 83);
    assert.equal(snapshot.games['b1-k1-w1'].passed, true);
    assert.equal(store.isPersistent(), true);

    const summary = store.getSummary(MANIFEST);
    assert.equal(summary.total, 13);
    assert.equal(summary.attempted, 2);
    assert.equal(summary.passed, 2);
    assert.equal(summary.averageBestScore, 92);

    store.clear();
    assert.equal(store.read().studentName, '');
    assert.equal(store.getGameProgress('b1-k1-w1'), null);
  });

  it('recovers from throwing storage backends and corrupted JSON without throwing', () => {
    const throwingBackend = {
      getItem() {
        throw new Error('SecurityError');
      },
      setItem() {
        throw new Error('QuotaExceededError');
      },
      removeItem() {
        throw new Error('SecurityError');
      },
    };
    const safeStore = createStorage(throwingBackend);
    safeStore.setStudentInfo('Jan Timmer');
    safeStore.saveGameResult('b1-k1-w1', 100, true);
    assert.equal(safeStore.read().studentName, 'Jan Timmer');
    assert.equal(safeStore.getGameProgress('b1-k1-w1')?.bestScore, 100);
    assert.equal(safeStore.isPersistent(), false);

    const corruptBackend = {
      getItem: () => '{not valid json',
      setItem: () => {},
      removeItem: () => {},
    };
    const recovered = createStorage(corruptBackend);
    assert.deepEqual(recovered.read(), {
      studentName: '',
      studentClass: '',
      muted: false,
      games: {},
    });
  });

  it('rejects prototype keys and preserves in-memory fallback after QuotaExceededError', () => {
    const map = new Map();
    const protoStore = createStorage(
      {
        getItem: (k) => (map.has(k) ? map.get(k) : null),
        setItem: (k, v) => map.set(k, String(v)),
        removeItem: (k) => map.delete(k),
      },
      'proto_test_key',
    );
    assert.equal(protoStore.getGameProgress('constructor'), null);
    assert.equal(protoStore.getGameProgress('__proto__'), null);
    assert.equal(protoStore.getGameProgress('prototype'), null);
    assert.equal(protoStore.getGameProgress('toString'), null);

    protoStore.saveGameResult('constructor', 95, true);
    protoStore.saveGameResult('__proto__', 95, true);
    protoStore.saveGameResult('prototype', 95, true);
    assert.equal(protoStore.getGameProgress('constructor'), null);
    assert.equal(protoStore.getGameProgress('__proto__'), null);
    assert.equal(protoStore.getGameProgress('prototype'), null);
    assert.deepEqual(Object.keys(protoStore.read().games), []);

    // Malicious JSON containing __proto__ / constructor keys must be stripped
    const poisonedJson = '{"studentName":"Test","studentClass":"","muted":false,"games":{"__proto__":{"bestScore":99,"passed":true},"constructor":{"bestScore":88,"passed":true},"b1-k1-w1":{"bestScore":85,"passed":true}}}';
    const poisonedStore = createStorage(
      { getItem: () => poisonedJson, setItem: () => {}, removeItem: () => {} },
      'poison_key',
    );
    assert.equal(poisonedStore.getGameProgress('__proto__'), null);
    assert.equal(poisonedStore.getGameProgress('constructor'), null);
    assert.equal(poisonedStore.getGameProgress('b1-k1-w1')?.bestScore, 85);

    // QuotaExceededError must NOT overwrite newer in-memory writes with stale backend JSON
    const oldJson = JSON.stringify({
      studentName: 'Old',
      studentClass: '',
      muted: false,
      games: {},
    });
    const quotaBackend = {
      getItem: () => oldJson,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    const quotaStore = createStorage(quotaBackend, 'quota_key');
    quotaStore.saveGameResult('b1-k1-w1', 90, true);
    quotaStore.setStudentInfo('Nieuw', 'TIM3B');
    assert.equal(quotaStore.isPersistent(), false);
    assert.equal(quotaStore.getGameProgress('b1-k1-w1')?.bestScore, 90);
    assert.equal(quotaStore.getGameProgress('b1-k1-w1')?.passed, true);
    assert.equal(quotaStore.read().studentName, 'Nieuw');
    assert.equal(quotaStore.read().studentClass, 'TIM3B');
  });

  it('enforces strict boolean checks for muted and passed in stored JSON (rejects string coercion)', () => {
    const cases = [
      { rawMuted: 'yes', rawPassed: 'yes' },
      { rawMuted: 'false', rawPassed: 'false' },
      { rawMuted: 'true', rawPassed: 'true' },
      { rawMuted: 1, rawPassed: 1 },
      { rawMuted: {}, rawPassed: [] },
    ];
    for (const { rawMuted, rawPassed } of cases) {
      const payload = JSON.stringify({
        studentName: 'Leerling',
        studentClass: 'TIM2A',
        muted: rawMuted,
        games: {
          'b1-k1-w1': { bestScore: 85, passed: rawPassed, completedAt: '2026-12-07T10:00:00Z' },
          'b1-k1-w2': { bestScore: 90, passed: true, completedAt: '2026-12-07T10:05:00Z' },
        },
      });
      const store = createStorage(
        { getItem: () => payload, setItem: () => {}, removeItem: () => {} },
        'strict_bool_key',
      );
      const state = store.read();
      assert.equal(
        state.muted,
        false,
        `muted must not coerce non-boolean ${JSON.stringify(rawMuted)} to true`,
      );
      assert.equal(
        state.games['b1-k1-w1']?.passed,
        false,
        `passed must not coerce non-boolean ${JSON.stringify(rawPassed)} to true`,
      );
      assert.equal(state.games['b1-k1-w2']?.passed, true, 'literal boolean true must stay true');
    }

    const literalTruePayload = JSON.stringify({
      studentName: 'Leerling',
      studentClass: 'TIM2A',
      muted: true,
      games: {
        'b1-k1-w1': { bestScore: 100, passed: true, completedAt: '2026-12-07T10:00:00Z' },
      },
    });
    const trueStore = createStorage(
      { getItem: () => literalTruePayload, setItem: () => {}, removeItem: () => {} },
      'strict_bool_true_key',
    );
    assert.equal(trueStore.read().muted, true);
    assert.equal(trueStore.read().games['b1-k1-w1']?.passed, true);
  });
});

describe('5. Certificate code, name validation, Dutch date & HTML escaping', () => {
  it('validates required student name with clear Dutch error', () => {
    assert.equal(validateStudentName('').valid, false);
    assert.equal(validateStudentName('    ').valid, false);
    assert.match(validateStudentName('').error, /naam/i);

    const ok = validateStudentName('  Sanne de Vries  ');
    assert.equal(ok.valid, true);
    assert.equal(ok.value, 'Sanne de Vries');
    assert.equal(ok.error, '');
  });

  it('generates deterministic WP-<CODE>-<YYMMDD>-<RND> certificate codes and Dutch dates', () => {
    const code = generateCertCode('B1-K1-W1', new Date(2026, 11, 6), () => 0.5);
    assert.match(code, /^WP-B1-K1-W1-261206-[A-HJ-NP-Z2-9]{4}$/);
    assert.equal(code, generateCertCode('b1-k1-w1', new Date(2026, 11, 6), () => 0.5));

    assert.equal(formatDutchDate(new Date(2026, 11, 6)), '6 december 2026');
    assert.equal(formatDutchDate(new Date(2026, 0, 15)), '15 januari 2026');
    assert.equal(formatDutchDate(new Date(2026, 2, 9)), '9 maart 2026');
    assert.equal(escapeHtml('<script>"&\'</script>'), '&lt;script&gt;&quot;&amp;&#39;&lt;/script&gt;');
  });

  it('strips zero-width/invisible Unicode, trims whitespace, and enforces 80/48 length caps consistently', () => {
    assert.equal(STUDENT_NAME_MAX_LENGTH, 80);
    assert.equal(STUDENT_CLASS_MAX_LENGTH, 48);

    // Zero-width and invisible format characters must be rejected by validateStudentName & sanitizeStudentText
    for (const invisible of [
      '',
      '   ',
      '\t\n ',
      '\u200B',
      '\u200C\u200D\u2060',
      '\u00AD',
      '\uFEFF',
      ' \u200B\u200E\u202A\u2060\uFEFF ',
    ]) {
      assert.equal(sanitizeStudentText(invisible, STUDENT_NAME_MAX_LENGTH), '');
      const check = validateStudentName(invisible);
      assert.equal(check.valid, false, `Expected invalid for ${JSON.stringify(invisible)}`);
      assert.equal(check.value, '');
      assert.match(check.error, /naam/i);
    }

    // Preserves Dutch diacritics and 65-char Dutch names without truncation
    const dutchDiacritics = "Élodie van 't Hof-Müller";
    assert.equal(validateStudentName(`  \u200B${dutchDiacritics}\u200D  `).value, dutchDiacritics);
    const longDutch65 = 'Johannes Cornelis Willem Frederik van den Berg-van der Linden Sr.';
    assert.equal(longDutch65.length, 65);
    assert.equal(validateStudentName(longDutch65).value, longDutch65);

    // Clamps oversized name/class inputs to 80 / 48 chars
    assert.equal(sanitizeStudentText('W'.repeat(400), STUDENT_NAME_MAX_LENGTH), 'W'.repeat(80));
    assert.equal(validateStudentName('W'.repeat(400)).value, 'W'.repeat(80));
    assert.equal(sanitizeStudentText('K'.repeat(200), STUDENT_CLASS_MAX_LENGTH), 'K'.repeat(48));

    // Non-strings / Symbols never throw
    assert.equal(sanitizeStudentText(null), '');
    assert.equal(sanitizeStudentText(undefined), '');
    assert.equal(sanitizeStudentText(Symbol('x')), '');
    assert.equal(validateStudentName(Symbol('x')).valid, false);

    // Storage setStudentInfo & load normalization trim whitespace, strip invisible chars, and clamp lengths
    const backing = new Map();
    const mockStorage = {
      getItem: (k) => (backing.has(k) ? backing.get(k) : null),
      setItem: (k, v) => backing.set(k, String(v)),
      removeItem: (k) => backing.delete(k),
    };
    const store = createStorage(mockStorage, 'sanitize_test_key');
    store.setStudentInfo('   ', '   ');
    assert.equal(store.read().studentName, '');
    assert.equal(store.read().studentClass, '');
    assert.equal(JSON.parse(backing.get('sanitize_test_key')).studentName, '');
    assert.equal(JSON.parse(backing.get('sanitize_test_key')).studentClass, '');

    store.setStudentInfo('\u200B\u200C\u200D\u2060', '\u00AD\uFEFF');
    assert.equal(store.read().studentName, '');
    assert.equal(store.read().studentClass, '');

    store.setStudentInfo(`  ${'W'.repeat(150)}  `, `  ${'K'.repeat(100)}  `);
    assert.equal(store.read().studentName, 'W'.repeat(80));
    assert.equal(store.read().studentClass, 'K'.repeat(48));

    // Pre-seeded dirty storage JSON is sanitized on read
    backing.set(
      'dirty_seed_key',
      JSON.stringify({
        studentName: '  \u200B   ',
        studentClass: '  \u2060  ',
        muted: false,
        games: {},
      }),
    );
    const seeded = createStorage(mockStorage, 'dirty_seed_key');
    assert.equal(seeded.read().studentName, '');
    assert.equal(seeded.read().studentClass, '');

    // shell.js binds maxlength="80" and maxlength="48" onto certificate inputs
    const shellSrc = fs.readFileSync(path.resolve(REPO_ROOT, 'src/shared/shell.js'), 'utf8');
    assert.ok(shellSrc.includes('maxlength="${STUDENT_NAME_MAX_LENGTH}"'));
    assert.ok(shellSrc.includes('maxlength="${STUDENT_CLASS_MAX_LENGTH}"'));
  });
});

describe('6. Inline SVG logo, favicon & design-system.css tokens', () => {
  it('renders crisp inline SVG logos for all variants/themes with zero defs or external images', () => {
    assert.equal(WESTPOORT_BRAND.colors.red, '#ED1A3B');
    for (const variant of ['header', 'certificate', 'mark']) {
      for (const theme of ['light', 'dark']) {
        const svg = renderWestpoortLogo({ variant, theme });
        assert.match(svg, /^<svg\b/);
        assert.ok(svg.includes('#ED1A3B'));
        assert.ok(svg.includes('role="img"'));
        assert.ok(!svg.includes('<defs'));
        assert.ok(!/<img\b/i.test(svg));
        assert.ok(!/<image\b/i.test(svg));
        assert.ok(!/\b(?:href|src)\s*=\s*["']https?:/i.test(svg));
        if (variant !== 'mark') {
          assert.ok(svg.includes('MBO College Westpoort'));
        }
      }
    }
    const headerSvg = renderWestpoortLogo({ variant: 'header' });
    assert.ok(headerSvg.includes('viewBox="0 0 336 44"'));
    assert.ok(headerSvg.includes('width="336" height="44"'));
    const certSvg = renderWestpoortLogo({ variant: 'certificate' });
    assert.ok(certSvg.includes('viewBox="0 0 380 64"'));
    assert.ok(certSvg.includes('width="380" height="64"'));
    const markSvg = renderWestpoortLogo({ variant: 'mark' });
    assert.ok(markSvg.includes('viewBox="0 0 48 48"'));
    assert.ok(markSvg.includes('width="48" height="48"'));

    const deco = renderWestpoortLogo({ decorative: true });
    assert.ok(deco.includes('aria-hidden="true"'));

    const favSvg = getFaviconSvg();
    assert.match(favSvg, /^<svg\b[\s\S]*<\/svg>$/);
    assert.equal(FAVICON_DATA_URI, getFaviconDataUri());
    assert.ok(FAVICON_DATA_URI.startsWith('data:image/svg+xml,'));
    assert.equal(decodeURIComponent(FAVICON_DATA_URI.slice('data:image/svg+xml,'.length)), favSvg);
  });

  it('verifies design-system.css tokens, print/embed rules, focus ring, cert grid, and zero leaks', () => {
    const css = fs.readFileSync(path.resolve(REPO_ROOT, 'src/shared/design-system.css'), 'utf8');
    for (const required of [
      '#ED1A3B',
      '#C81430',
      '#FDECEE',
      '#1B1918',
      '#F4F5F7',
      '#FFFFFF',
      'body.is-embed',
      '.wp-hide-embed',
      'prefers-reduced-motion',
      ':not(.wp-hit-target):focus-visible',
      '.wp-hit-target:focus-visible',
      '.wp-hit-target:hover .wp-hit-ring:not(.wp-hit-ring-focus-only)',
      '.wp-hit-target:focus-visible .wp-hit-ring',
      '.wp-hit-target:not(:has(.wp-hit-ring)):focus-visible',
      'max-width: 820px',
      'repeat(3, minmax(0, 1fr))',
      '@media print',
      '#wp-cert-printable',
      'print-color-adjust: exact',
      'touch-action: manipulation',
    ]) {
      assert.ok(css.includes(required), `design-system.css missing ${required}`);
    }
    const fallbackRule =
      /\.wp-hit-target:not\(:has\(\.wp-hit-ring\)\):focus-visible\s*\{[^}]*\}/s.exec(css)?.[0] || '';
    assert.ok(
      fallbackRule.includes('outline: 3px solid var(--wp-red)'),
      'Fallback focus rule must render 3px solid var(--wp-red) outline',
    );
    for (const forbidden of ['portal-hub', 'back-to-hub', 'index.html']) {
      assert.ok(!css.includes(forbidden), `design-system.css must not contain "${forbidden}"`);
    }
  });
});

describe('7. SVG workshop defs & procedural carpentry widgets', () => {
  it('provides all 27 tablet-safe <defs> IDs with zero heavy feTurbulence filters', () => {
    assert.equal(getWorkshopDefs(), SVG_WORKSHOP_DEFS);
    assert.ok(!SVG_WORKSHOP_DEFS.includes('feTurbulence'));
    const allIds = Object.values(WORKSHOP_DEF_IDS);
    assert.ok(allIds.length >= 26);
    for (const id of allIds) {
      assert.ok(
        SVG_WORKSHOP_DEFS.includes(`id="${id}"`),
        `SVG_WORKSHOP_DEFS missing id="${id}"`,
      );
    }
  });

  it('renders escaped pill labels, >=56 hit targets, dimensions, rolmaat, waterpas, gauge, and seal', () => {
    assert.equal(escapeSvgText('V&G < 2 "mm" \'x\''), 'V&amp;G &lt; 2 &quot;mm&quot; &#39;x&#39;');

    for (const tone of ['dark', 'light', 'red', 'ok', 'warn', 'danger', 'info', 'wood']) {
      for (const anchor of ['start', 'middle', 'end']) {
        const pill = renderPillLabel({
          x: 100,
          y: 50,
          text: 'Zeer lange Nederlandse maatvoeringstitel die netjes wordt ingekort',
          tone,
          anchor,
          maxWidth: 140,
          subtext: 'V&G < 2 mm',
        });
        assert.ok(pill.includes('…'));
        assert.ok(pill.includes('V&amp;G &lt; 2 mm'));
      }
    }

    const hit = renderHitTarget({
      id: 'screw-1',
      x: 50,
      y: 50,
      width: 10,
      height: 10,
      label: 'Schroef 1',
      active: true,
      done: false,
      dataAttrs: { step: '1' },
    });
    assert.ok(hit.includes('role="button"'));
    assert.ok(hit.includes('tabindex="0"'));
    assert.ok(hit.includes('aria-label="Schroef 1"'));
    assert.ok(hit.includes('is-active'));
    assert.ok(hit.includes('data-step="1"'));
    assert.match(hit, /class="wp-hit-box"[^>]*width="56\.0" height="56\.0"/);

    const dim = renderDimensionLine({
      x1: 10,
      y1: 20,
      x2: 210,
      y2: 20,
      label: '2400',
      unit: 'mm',
      offset: -18,
    });
    assert.ok(dim.includes('wp-arrow-start'));
    assert.ok(dim.includes('wp-arrow-end'));
    assert.ok(dim.includes('stroke-dasharray="2 2"'));
    assert.ok(dim.includes('2400 mm'));

    const rolmaat = renderRolmaat({ x: 10, y: 20, lengthPx: 999, readingMm: 1850, maxPx: 250 });
    assert.ok(rolmaat.includes('width="250.0"'));
    assert.ok(rolmaat.includes('1850 mm'));

    const levelOk = renderWaterpas({ x: 0, y: 0, tiltDeg: 0.2, toleranceDeg: 0.5, label: 'Profiel' });
    const levelPos = renderWaterpas({ x: 0, y: 0, tiltDeg: 2.5, toleranceDeg: 0.5 });
    const levelNeg = renderWaterpas({ x: 0, y: 0, tiltDeg: -2.5, toleranceDeg: 0.5 });
    assert.ok(levelOk.includes('Profiel: Waterpas ✓'));
    assert.ok(levelPos.includes('+2.5°'));
    assert.ok(levelNeg.includes('-2.5°'));
    const cxPos = Number(/<ellipse cx="([0-9.]+)"/.exec(levelPos)?.[1]);
    const cxNeg = Number(/<ellipse cx="([0-9.]+)"/.exec(levelNeg)?.[1]);
    assert.ok(cxPos < cxNeg, 'Positive tilt moves bubble left, negative tilt moves bubble right');

    const gaugeOk = renderGauge({ value: 20, max: 100, warnThreshold: 60, dangerThreshold: 80 });
    const gaugeWarn = renderGauge({ value: 65, max: 100, warnThreshold: 60, dangerThreshold: 80 });
    const gaugeDanger = renderGauge({ value: 90, max: 100, warnThreshold: 60, dangerThreshold: 80 });
    const gaugeInv = renderGauge({
      value: 15,
      max: 100,
      warnThreshold: 40,
      dangerThreshold: 20,
      invertDanger: true,
    });
    assert.ok(gaugeOk.includes('#15803D'));
    assert.ok(gaugeWarn.includes('#D97706'));
    assert.ok(gaugeDanger.includes('#DC2626'));
    assert.ok(gaugeInv.includes('#DC2626'));

    assert.ok(SVG_WORKSHOP_DEFS.includes('id="wp-shadow-sm" x="-20%" y="-25%" width="140%" height="160%"'));
    assert.ok(SVG_WORKSHOP_DEFS.includes('id="wp-shadow-md" x="-20%" y="-25%" width="140%" height="160%"'));

    // Verify renderPillLabel always centers <text> symmetrically inside rect for start/middle/end
    for (const anchor of ['start', 'middle', 'end']) {
      const p = renderPillLabel({ x: 300, y: 40, text: 'Niv. 2 & 3 · 0/5 gereed', anchor });
      const rectM = /<rect x="([0-9.-]+)"[^>]*\swidth="([0-9.]+)"/.exec(p);
      const textM = /<text x="([0-9.-]+)"[^>]*text-anchor="([^"]+)"/.exec(p);
      assert.ok(rectM && textM);
      const rx = Number(rectM[1]);
      const rw = Number(rectM[2]);
      const tx = Number(textM[1]);
      assert.equal(textM[2], 'middle');
      assert.ok(Math.abs(tx - (rx + rw / 2)) <= 0.15, `textX ${tx} must center inside rect [${rx}, ${rx + rw}]`);
      if (anchor === 'start') assert.ok(Math.abs(rx - 300) <= 0.15);
      if (anchor === 'end') assert.ok(Math.abs(rx + rw - 300) <= 0.15);
      if (anchor === 'middle') assert.ok(Math.abs(rx + rw / 2 - 300) <= 0.15);
    }

    // Verify renderDimensionLine does not prematurely truncate carpentry measurements
    const longDim = renderDimensionLine({
      x1: 36,
      y1: 342,
      x2: 884,
      y2: 342,
      label: 'Werkbanklengte 2400 mm',
    });
    assert.ok(longDim.includes('Werkbanklengte 2400 mm'));
    assert.ok(!longDim.includes('…'));
    const narrowDim = renderDimensionLine({
      x1: 0,
      y1: 0,
      x2: 100,
      y2: 0,
      label: 'Werkbanklengte 2400 mm',
      maxWidth: 100,
    });
    assert.ok(narrowDim.includes('…'));

    // Verify renderGauge rejects NaN/Infinity thresholds without emitting NaN attributes
    const gaugeNan = renderGauge({
      value: 50,
      max: 100,
      dangerThreshold: NaN,
      warnThreshold: Infinity,
    });
    assert.ok(!gaugeNan.includes('NaN'));
    assert.ok(!gaugeNan.includes('Infinity'));
    assert.ok(!gaugeNan.includes('<line '));
    assert.ok(gaugeNan.includes('#15803D'));

    const sealSvg = renderCertSeal({ standalone: true });
    assert.match(sealSvg, /^<svg\b/);
    assert.ok(sealSvg.includes('r="45"'));
    assert.ok(sealSvg.includes('r="40.5"'));
    assert.ok(sealSvg.includes('y="38.5"'));
    assert.ok(sealSvg.includes('font-size="7.2"'));
    assert.ok(sealSvg.includes('M44 61 L55 71 L76 48'));
    assert.match(renderCertSeal({ standalone: false, x: 10, y: 20 }), /^<g\b/);
  });

  it('emits a focus-only SVG ring when showRing is false and !disabled, and omits focus stop when disabled', () => {
    const focusOnlyRect = renderHitTarget({
      id: 'wall-inspect',
      x: 60,
      y: 116,
      width: 520,
      height: 330,
      label: 'Wand inspecteren',
      showRing: false,
      disabled: false,
    });
    assert.ok(focusOnlyRect.includes('tabindex="0"'));
    assert.ok(focusOnlyRect.includes('role="button"'));
    assert.ok(focusOnlyRect.includes('class="wp-hit-ring wp-hit-ring-focus-only"'));
    assert.match(
      focusOnlyRect,
      /<rect class="wp-hit-ring wp-hit-ring-focus-only"[^>]*fill="none" stroke="transparent" stroke-width="2"\/>/,
    );
    assert.ok(!focusOnlyRect.includes('wp-pulse'));

    const focusOnlyCircle = renderHitTarget({
      id: 'circle-inspect',
      x: 100,
      y: 100,
      width: 60,
      height: 60,
      label: 'Cirkel inspecteren',
      showRing: false,
      disabled: false,
      shape: 'circle',
    });
    assert.ok(focusOnlyCircle.includes('tabindex="0"'));
    assert.match(
      focusOnlyCircle,
      /<circle class="wp-hit-ring wp-hit-ring-focus-only"[^>]*fill="none" stroke="transparent" stroke-width="2"\/>/,
    );

    const disabledNoRing = renderHitTarget({
      id: 'disabled-target',
      x: 40,
      y: 40,
      width: 100,
      height: 80,
      label: 'Uitgeschakeld',
      showRing: false,
      disabled: true,
    });
    assert.ok(disabledNoRing.includes('tabindex="-1"'));
    assert.ok(disabledNoRing.includes('aria-disabled="true"'));
    assert.ok(disabledNoRing.includes('is-disabled'));
    assert.ok(!disabledNoRing.includes('wp-hit-ring'));
  });
});

describe('8. Web Audio engine & Game Registry', () => {
  it('runs safely in Node without window and respects mute & lazy AudioContext creation', () => {
    const silentEngine = createAudioEngine();
    for (const fn of [
      'playOk',
      'playErr',
      'playStep',
      'playWin',
      'playWood',
      'playMeasure',
      'playSaw',
      'playLevel',
    ]) {
      assert.equal(silentEngine[fn](), false);
    }

    let created = 0;
    let oscCount = 0;
    let bufferAllocations = 0;
    const rampValues = [];
    const muteHistory = [];

    const makeMockCtx = () => {
      created += 1;
      return {
        currentTime: 0,
        sampleRate: 44100,
        state: 'running',
        destination: {},
        createOscillator: () => {
          oscCount += 1;
          return {
            type: 'sine',
            frequency: {
              setValueAtTime: () => {},
              exponentialRampToValueAtTime: (v) => rampValues.push(v),
            },
            connect: () => {},
            start: () => {},
            stop: () => {},
          };
        },
        createGain: () => ({
          gain: {
            setValueAtTime: () => {},
            linearRampToValueAtTime: () => {},
            exponentialRampToValueAtTime: (v) => rampValues.push(v),
          },
          connect: () => {},
        }),
        createBiquadFilter: () => ({
          type: 'lowpass',
          frequency: {
            setValueAtTime: () => {},
            exponentialRampToValueAtTime: (v) => rampValues.push(v),
          },
          Q: { setValueAtTime: () => {} },
          connect: () => {},
        }),
        createBuffer: (_ch, len) => {
          bufferAllocations += 1;
          const arr = new Float32Array(len);
          return { getChannelData: () => arr };
        },
        createBufferSource: () => ({
          buffer: null,
          connect: () => {},
          start: () => {},
          stop: () => {},
        }),
        close: () => Promise.resolve(),
      };
    };

    const audio = createAudioEngine({
      initialMuted: true,
      onMuteChange: (m) => muteHistory.push(m),
      audioContextFactory: makeMockCtx,
    });
    assert.equal(audio.playWood(), false);
    assert.equal(created, 0);

    audio.setMuted(false);
    assert.equal(audio.playWood(), true);
    assert.equal(audio.playSaw(), true);
    assert.equal(audio.playMeasure(), true);
    assert.equal(audio.playOk(), true);
    assert.equal(audio.playErr(), true);
    assert.equal(audio.playWin(), true);
    assert.equal(audio.playLevel(), true);
    assert.equal(created, 1);
    assert.equal(bufferAllocations, 1, 'White noise buffer must be cached per AudioContext');
    assert.ok(oscCount > 5);
    assert.ok(rampValues.every((v) => v > 0), 'Exponential ramps must never target 0');
    assert.deepEqual(muteHistory, [false]);
    audio.dispose();

    const brokenAudio = createAudioEngine({
      audioContextFactory: () => {
        throw new Error('Blocked');
      },
    });
    assert.equal(brokenAudio.playOk(), false);
  });

  it('provides 5-step preview modules for all 13 IDs and enforces registration contracts', () => {
    clearRegistry();
    for (const item of MANIFEST) {
      assert.equal(hasGameModule(item.id), false);
      const mod = getGameModule(item.id);
      assert.equal(mod.GAME_ID, item.id);
      assert.ok(mod.STEPS.length >= 5);
      assert.equal(typeof mod.createGame, 'function');
    }

    const custom = createPreviewGameModule(MANIFEST[0]);
    registerGameModule('b1-k1-w1', custom);
    assert.equal(hasGameModule('b1-k1-w1'), true);
    assert.deepEqual(getRegisteredGameIds(), ['b1-k1-w1']);
    assert.equal(getGameModule('b1-k1-w1'), custom);

    assert.throws(() => registerGameModule('b1-k1-w2', { GAME_ID: 'b1-k1-w2', STEPS: [] }), TypeError);
    assert.throws(() => getGameModule('nonexistent-id'), /Unknown gameId/);

    // Verify blueprint Normen truncation prevents right-border overflow on long norm lists (b1-k1-w2, b1-k1-w5)
    for (const id of ['b1-k1-w2', 'b1-k1-w5']) {
      const item = getManifestById(id);
      const preview = createPreviewGameModule(item);
      let stageHtml = '';
      const mockStage = {
        set innerHTML(v) {
          stageHtml = v;
        },
        querySelectorAll: () => [],
      };
      const mockControls = { innerHTML: '', querySelectorAll: () => [] };
      const mockEngine = {
        isStepDone: () => false,
        isCompleted: () => false,
        setSubStatus: () => {},
        svgDefs: getWorkshopDefs(),
      };
      const instance = preview.createGame(mockEngine);
      instance.mount(mockStage, mockControls);
      const normMatch = /<text x="54" y="200"[^>]*font-size="11"[^>]*>([^<]+)<\/text>/.exec(stageHtml);
      assert.ok(normMatch, `Expected font-size="11" Normen line on ${id}`);
      assert.ok(normMatch[1].length <= 48, `Normen line on ${id} must be <= 48 chars (got ${normMatch[1].length})`);
      assert.ok(stageHtml.includes('Werkbanklengte 2400 mm'), `Dimension label must not truncate on ${id}`);
    }

    clearRegistry();
  });
});

describe('9. ESM bundler & static validator negative tests', () => {
  it('transforms complex ESM modules cleanly and executes live bindings in vm.Script', () => {
    const depSrc = `
      export let counter = 1;
      export function inc() { counter += 1; }
      export const { a, b: renamedB } = { a: 10, b: 20 };
      export default function greet(name) { return \`Hallo \${name} export const </script>\`; }
    `;
    const mainSrc = `
      import greet, {
        a,
        renamedB as bVal,
      } from './dep.js';
      import * as depNs from './dep.js';
      // export const fake = 1;
      const re = /export\\s+const\\s+['"]/g;
      depNs.inc();
      export const result = {
        msg: greet('Timmerman'),
        sum: a + bVal,
        liveCount: depNs.counter,
        regexOk: re.test('export const "x"'),
      };
    `;

    const depOut = transformEsmModule(depSrc, (s) => s);
    const mainOut = transformEsmModule(mainSrc, (s) => (s === './dep.js' ? 'dep' : s));
    const runner = `
      const mods = {
        dep: function (__exp, __req) { ${depOut} },
        main: function (__exp, __req) { ${mainOut} },
      };
      const cache = {};
      function req(id) {
        if (cache[id]) return cache[id];
        const e = {};
        cache[id] = e;
        mods[id](e, req);
        return e;
      }
      req('main').result;
    `;
    const out = new vm.Script(runner).runInNewContext({});
    assert.equal(out.sum, 30);
    assert.equal(out.liveCount, 2);
    assert.equal(out.regexOk, true);
    assert.ok(out.msg.includes('Hallo Timmerman'));

    const escaped = escapeForInlineScript('const x = "</script><!--";');
    assert.ok(!escaped.includes('</script>'));
    assert.ok(!escaped.includes('<!--'));
  });

  it('preserves named-import live bindings, respects shadowing/shorthand, handles control-flow regex & unicode regex escaping', () => {
    const counterSrc = `
      export let count = 0;
      export function inc() { count += 1; }
      export default function getVal() { return count; }
    `;
    const reexportSrc = `
      import { count } from './counter.js';
      export { count as liveCount };
    `;
    const entrySrc = `
      import getVal, { count, inc } from './counter.js';
      import { liveCount } from './reexport.js';
      const before = count;
      const beforeRe = liveCount;
      inc();
      inc();
      const after = count;
      const afterRe = liveCount;
      function shadowedParam(count) { return count; }
      function defaultUsesLive(x = count) { return x; }
      const arrowShadow = (count) => count + 100;
      const arrowSingleShadow = count => count * 10;
      const arrowDestructShadow = ({ count }) => count + 50;
      const arrowUsesLive = x => x + count;
      const shorthandObj = { count };
      const propKeyObj = { count: 999, live: count };
      const memberObj = { count: 77 };
      const memberRead = memberObj.count + memberObj?.count;
      const ternaryRead = true ? count : 0;
      let regexHit = false;
      const s = "a'b";
      if (s) /'/.test(s) && (regexHit = true);
      export const AFTER_REGEX = 123;
      export const out = {
        before,
        beforeRe,
        after,
        afterRe,
        defaultCall: getVal(),
        shadowedParam: shadowedParam(42),
        defaultUsesLive: defaultUsesLive(),
        arrowShadow: arrowShadow(7),
        arrowSingleShadow: arrowSingleShadow(3),
        arrowDestructShadow: arrowDestructShadow({ count: 5 }),
        arrowUsesLive: arrowUsesLive(10),
        shorthandObj,
        propKeyObj,
        memberRead,
        ternaryRead,
        regexHit,
      };
    `;

    const counterOut = transformEsmModule(counterSrc, (s) => s);
    const reexportOut = transformEsmModule(reexportSrc, (s) => (s === './counter.js' ? 'counter' : s));
    const entryOut = transformEsmModule(entrySrc, (s) => {
      if (s === './counter.js') return 'counter';
      if (s === './reexport.js') return 'reexport';
      return s;
    });

    const runner = `
      const mods = {
        counter: function (__exp, __req) { ${counterOut} },
        reexport: function (__exp, __req) { ${reexportOut} },
        entry: function (__exp, __req) { ${entryOut} },
      };
      const cache = {};
      function req(id) {
        if (cache[id]) return cache[id];
        const e = {};
        cache[id] = e;
        mods[id](e, req);
        return e;
      }
      req('entry');
    `;
    const mod = new vm.Script(runner).runInNewContext({});
    assert.equal(mod.AFTER_REGEX, 123);
    assert.equal(mod.out.before, 0);
    assert.equal(mod.out.beforeRe, 0);
    assert.equal(mod.out.after, 2);
    assert.equal(mod.out.afterRe, 2);
    assert.equal(mod.out.defaultCall, 2);
    assert.equal(mod.out.shadowedParam, 42);
    assert.equal(mod.out.defaultUsesLive, 2);
    assert.equal(mod.out.arrowShadow, 107);
    assert.equal(mod.out.arrowSingleShadow, 30);
    assert.equal(mod.out.arrowDestructShadow, 55);
    assert.equal(mod.out.arrowUsesLive, 12);
    assert.deepEqual({ ...mod.out.shorthandObj }, { count: 2 });
    assert.deepEqual({ ...mod.out.propKeyObj }, { count: 999, live: 2 });
    assert.equal(mod.out.memberRead, 154);
    assert.equal(mod.out.ternaryRead, 2);
    assert.equal(mod.out.regexHit, true);

    // Unicode regex /<!--/u must remain valid after escapeForInlineScript
    const unicodeEscaped = escapeForInlineScript(
      'const re = /<!--/u; const str = "<!--</script>"; ({ match: re.test(str), str });',
    );
    assert.ok(!unicodeEscaped.includes('<!--'));
    assert.ok(!unicodeEscaped.includes('</script>'));
    const uniResult = new vm.Script(unicodeEscaped).runInNewContext({});
    assert.equal(uniResult.match, true);
    assert.equal(uniResult.str, '<!--</script>');
  });

  it('handles template interpolation stacks, destructured defaults, and ternary false-branch object literals', () => {
    const depSrc = `
      export let count = 5;
      export const DEFAULT_X = 220;
      export const x = 42;
      export const val = 'ok';
      export const loop = 'OUTER_LOOP';
      export function escapeHtml(s) { return '[' + s + ']'; }
      export function tag(strings, ...vals) {
        return strings.reduce((acc, str, idx) => acc + str + (idx < vals.length ? String(vals[idx]) : ''), '');
      }
      export function bump() { count += 2; }
    `;
    const entrySrc = `
      import { count, DEFAULT_X, x, val, loop, escapeHtml, tag, bump } from './dep.js';

      // 1. Templates inside object literals (single, multi-interpolation, nested, key/shorthand)
      const objSingleShort = { label: \`v=\${1}\`, count };
      const objMultiShort = { msg: \`a=\${count} b=\${count * 2}\`, count };
      const objSingleKey = { label: \`v=\${1}\`, count: 999 };
      const objMultiKey = { msg: \`a=\${1} b=\${2}\`, count: 99 };
      const objNestedTpl = { nested: \`outer \${\`inner \${count}\`} end\`, count };
      const taggedTpl = tag\`a=\${count} b=\${count}\`;

      // Shadowed block + sibling functions with templates followed by outer import reference
      function blockShadowWithTpl() {
        if (true) {
          const x = 99;
          const msg = \`a \${x} b \${x + 1}\`;
          void msg;
        }
        return x;
      }
      function siblingOne(escapeHtml) {
        const s = \`hi \${escapeHtml} and \${escapeHtml}\`;
        return s;
      }
      function siblingTwo(v) {
        return escapeHtml(v);
      }
      function labeledAfterTpl() {
        const msg = \`a \${val} b \${val}\`;
        let hits = 0;
        loop: for (let i = 0; i < 3; i += 1) {
          hits += 1;
          break loop;
        }
        return { msg, hits, outerLoop: loop };
      }

      // 2. Destructured defaults referencing imports (params, arrow, const/let, nested, object default, assignment)
      function render({ x = DEFAULT_X } = {}) { return x; }
      const arrowDefault = ({ a = DEFAULT_X }) => a;
      const { a = count } = {};
      let { a: b = DEFAULT_X } = {};
      const { inner: { deepVal = DEFAULT_X } = {} } = {};
      function withObjDefault({ opt = { count } } = {}) { return opt; }
      let assignOut;
      ({ assignOut = DEFAULT_X } = {});

      // 3. Object literal in ternary false-branch & nested ternaries
      bump(); // count is now 7
      const ternFalse = false ? { count: 1 } : { count };
      const ternNestedMid = false ? { count: 1 } : true ? { count } : { count: 2 };
      const ternNestedEnd = false ? { count: 1 } : false ? { count: 2 } : { count };
      const ternInObj = { branch: false ? { count: 1 } : { count }, count };

      export const out = {
        objSingleShort,
        objMultiShort,
        objSingleKey,
        objMultiKey,
        objNestedTpl,
        taggedTpl,
        blockShadow: blockShadowWithTpl(),
        siblingOne: siblingOne('local'),
        siblingTwo: siblingTwo('live'),
        labeled: labeledAfterTpl(),
        renderDefault: render(),
        renderOverride: render({ x: 11 }),
        arrowDefault: arrowDefault({}),
        constDestructDefault: a,
        letRenamedDefault: b,
        nestedDestructDefault: deepVal,
        withObjDefault: withObjDefault(),
        assignOut,
        ternFalse,
        ternNestedMid,
        ternNestedEnd,
        ternInObj,
      };
    `;

    const depOut = transformEsmModule(depSrc, (s) => s);
    const entryOut = transformEsmModule(entrySrc, (s) => (s === './dep.js' ? 'dep' : s));

    // Template expressions must NOT wrap bare identifiers in spurious (0, ...)
    assert.ok(!entryOut.includes('(0, __imp_1.count)'), 'Must not emit spurious (0, ...) wrap inside ${count}');
    assert.ok(entryOut.includes('(0, __imp_1.tag)`'), 'Real tagged template must preserve (0, ...) direct call wrap');

    const runner = `
      const mods = {
        dep: function (__exp, __req) { ${depOut} },
        entry: function (__exp, __req) { ${entryOut} },
      };
      const cache = {};
      function req(id) {
        if (cache[id]) return cache[id];
        const e = {};
        cache[id] = e;
        mods[id](e, req);
        return e;
      }
      req('entry').out;
    `;
    const out = new vm.Script(runner).runInNewContext({});
    assert.deepEqual({ ...out.objSingleShort }, { label: 'v=1', count: 5 });
    assert.deepEqual({ ...out.objMultiShort }, { msg: 'a=5 b=10', count: 5 });
    assert.deepEqual({ ...out.objSingleKey }, { label: 'v=1', count: 999 });
    assert.deepEqual({ ...out.objMultiKey }, { msg: 'a=1 b=2', count: 99 });
    assert.deepEqual({ ...out.objNestedTpl }, { nested: 'outer inner 5 end', count: 5 });
    assert.equal(out.taggedTpl, 'a=5 b=5');
    assert.equal(out.blockShadow, 42);
    assert.equal(out.siblingOne, 'hi local and local');
    assert.equal(out.siblingTwo, '[live]');
    assert.deepEqual({ ...out.labeled }, { msg: 'a ok b ok', hits: 1, outerLoop: 'OUTER_LOOP' });
    assert.equal(out.renderDefault, 220);
    assert.equal(out.renderOverride, 11);
    assert.equal(out.arrowDefault, 220);
    assert.equal(out.constDestructDefault, 5);
    assert.equal(out.letRenamedDefault, 220);
    assert.equal(out.nestedDestructDefault, 220);
    assert.deepEqual({ ...out.withObjDefault }, { count: 7 });
    assert.equal(out.assignOut, 220);
    assert.deepEqual({ ...out.ternFalse }, { count: 7 });
    assert.deepEqual({ ...out.ternNestedMid }, { count: 7 });
    assert.deepEqual({ ...out.ternNestedEnd }, { count: 7 });
    assert.deepEqual({ ...out.ternInObj.branch }, { count: 7 });
    assert.equal(out.ternInObj.count, 7);
  });

  it('handles ASI arrows, braceless for loops, and for-await / block-close regex scanning', async () => {
    const depSrc = `
      export let count = 100;
      export const a = 10;
      export const b = 20;
    `;
    const entrySrc = `
      import { count, a, b } from './dep.js'

      // 4. ASI expression-bodied arrows (single-line, multi-line, nested, postfix ++, inside template, before export)
      const fnSingle = count => count + 1
      const outerSingle = count

      const fnMulti = count =>
        count +
        1
      const outerMulti = count

      const fnCurried = a => b => a + b
      const outerAB = a + b

      const fnPostfix = count => count++
      const outerPostfix = count

      const tplArrow = \`\${typeof (count => count + 1)}\`
      const outerAfterTplArrow = count

      // 5. Braceless single-statement for loops (classic, for-of, for-in, nested, ASI, if/else, braced)
      let classicSum = 0;
      for (let count = 1; count <= 3; count += 1) classicSum += count;
      const afterClassic = count;

      let ofSum = 0;
      for (const count of [10, 20, 30]) ofSum += count;
      const afterOf = count;

      const inKeys = [];
      for (let count in { x: 1, y: 2 }) inKeys.push(count);
      const afterIn = count;

      let asiForSum = 0
      for (let count = 1; count <= 2; count += 1)
        asiForSum += count
      const afterAsiFor = count

      let nestedSum = 0;
      for (let a = 1; a <= 2; a += 1)
        for (let b = 1; b <= 2; b += 1)
          nestedSum += a * 10 + b;
      const afterNested = a + b;

      let ifElseSum = 0;
      for (let count = 1; count <= 3; count += 1)
        if (count === 2) ifElseSum += count * 10;
        else ifElseSum += count;
      const afterIfElse = count;

      let bracedSum = 0;
      for (let count = 1; count <= 3; count += 1) {
        bracedSum += count;
      }
      const afterBraced = count;

      // 6. Control-flow regex after for-await (...) and after block closing } + division after object literals
      async function checkForAwait(arr) {
        let hits = 0;
        for await (const x of arr) /'/.test(x) && (hits += 1);
        return hits;
      }
      let blockRegexHit = false;
      if (true) { const tmp = 1; void tmp; } /'/.test("a'b") && (blockRegexHit = true);
      const tplRegexHit = \`\${/'/.test("a'b")}\`;
      const divAfterParenObj = ({ a: 1 }) / 2;
      const divAfterObj = { a: 1 } / 2;

      const fnBeforeExport = count => count + 5
      export const AFTER_EXPORT_ARROW = count
      export const AFTER = 1;
      export const out = {
        fnSingle: fnSingle(4),
        outerSingle,
        fnMulti: fnMulti(4),
        outerMulti,
        fnCurried: fnCurried(2)(3),
        outerAB,
        fnPostfix: fnPostfix(9),
        outerPostfix,
        tplArrow,
        outerAfterTplArrow,
        classicSum,
        afterClassic,
        ofSum,
        afterOf,
        inKeys,
        afterIn,
        asiForSum,
        afterAsiFor,
        nestedSum,
        afterNested,
        ifElseSum,
        afterIfElse,
        bracedSum,
        afterBraced,
        checkForAwait,
        blockRegexHit,
        tplRegexHit,
        divAfterParenObjIsNaN: Number.isNaN(divAfterParenObj),
        divAfterObjIsNaN: Number.isNaN(divAfterObj),
        fnBeforeExport: fnBeforeExport(2),
      };
    `;

    const depOut = transformEsmModule(depSrc, (s) => s);
    const entryOut = transformEsmModule(entrySrc, (s) => (s === './dep.js' ? 'dep' : s));
    const runner = `
      const mods = {
        dep: function (__exp, __req) { ${depOut} },
        entry: function (__exp, __req) { ${entryOut} },
      };
      const cache = {};
      function req(id) {
        if (cache[id]) return cache[id];
        const e = {};
        cache[id] = e;
        mods[id](e, req);
        return e;
      }
      req('entry');
    `;
    const mod = new vm.Script(runner).runInNewContext({});
    assert.equal(mod.AFTER, 1);
    assert.equal(mod.AFTER_EXPORT_ARROW, 100);
    assert.equal(mod.out.fnSingle, 5);
    assert.equal(mod.out.outerSingle, 100);
    assert.equal(mod.out.fnMulti, 5);
    assert.equal(mod.out.outerMulti, 100);
    assert.equal(mod.out.fnCurried, 5);
    assert.equal(mod.out.outerAB, 30);
    assert.equal(mod.out.fnPostfix, 9);
    assert.equal(mod.out.outerPostfix, 100);
    assert.equal(mod.out.tplArrow, 'function');
    assert.equal(mod.out.outerAfterTplArrow, 100);
    assert.equal(mod.out.classicSum, 6);
    assert.equal(mod.out.afterClassic, 100);
    assert.equal(mod.out.ofSum, 60);
    assert.equal(mod.out.afterOf, 100);
    assert.deepEqual([...mod.out.inKeys], ['x', 'y']);
    assert.equal(mod.out.afterIn, 100);
    assert.equal(mod.out.asiForSum, 3);
    assert.equal(mod.out.afterAsiFor, 100);
    assert.equal(mod.out.nestedSum, 11 + 12 + 21 + 22);
    assert.equal(mod.out.afterNested, 30);
    assert.equal(mod.out.ifElseSum, 1 + 20 + 3);
    assert.equal(mod.out.afterIfElse, 100);
    assert.equal(mod.out.bracedSum, 6);
    assert.equal(mod.out.afterBraced, 100);
    assert.equal(mod.out.blockRegexHit, true);
    assert.equal(mod.out.tplRegexHit, 'true');
    assert.equal(mod.out.divAfterParenObjIsNaN, true);
    assert.equal(mod.out.divAfterObjIsNaN, true);
    assert.equal(mod.out.fnBeforeExport, 7);

    const asyncHits = await mod.out.checkForAwait(["a'b", 'clean', "c'd"]);
    assert.equal(asyncHits, 2);
  });

  it('handles postfix ++/-- division, computed/string/numeric object & class methods, and ASI export declarator boundaries', async () => {
    const stateSrc = `
      export let count = 10;
      export let total = 4;
      export const label = 'Balk';
      export function doubleIt(v) { return v * 2; }
      export function bump() { count += 5; total += 4; }
    `;
    const entrySrc = `
      import { count, total, label, doubleIt, bump } from './state.js';

      // 1. Postfix ++ / -- followed by division alongside SVG template tags and exports
      export function renderSvgRatio() {
        let step = 2;
        const ratio = step++ / total;
        const svg = \`<g>\${label}</g>\`;
        return { ratio, svg, step };
      }
      let i = 4;
      const divInc = i++ / 2;
      const divLive = count / 2;
      let j = 6;
      const divDec = j-- / 2;
      const regexAfterPlus = 'a' + /ok/.test('ok');
      export const AFTER_INC_DEC_DIV = 12 / 3;

      // 2. Computed, string, numeric, async, generator, setter & static methods vs property call values
      const k = 'm';
      let setterCaptured = null;
      const obj = {
        [k](count) { return count + 1; },
        's'(count) { return count + 2; },
        1(count) { return count + 3; },
        async [k + 'Async'](count) { return count + 4; },
        *[k + 'Gen'](count) { yield count + 5; },
        set [k + 'Set'](count) { setterCaptured = count; },
        [k + 'Default'](x = count) { return x; },
        [k + 'Call']: doubleIt(count),
        count,
      };

      class Tool {
        field = doubleIt(count);
        [k](count) { return count * 2; }
        static [k + 'Static'](count) { return count * 3; }
        's'(count) { return count * 4; }
        1(count) { return count * 5; }
      }

      obj[k + 'Set'] = 77;
      const tool = new Tool();
      bump(); // count = 15, total = 8

      export const out = {
        divInc,
        divLive,
        divDec,
        regexAfterPlus,
        objComputed: obj[k](3),
        objString: obj.s(3),
        objNumeric: obj[1](3),
        objAsyncPromise: obj[k + 'Async'](3),
        objGen: [...obj[k + 'Gen'](3)],
        setterCaptured,
        objDefaultLive: obj[k + 'Default'](),
        objPropCall: obj[k + 'Call'],
        objShorthand: obj.count,
        toolField: tool.field,
        toolComputed: tool[k](3),
        toolStatic: Tool[k + 'Static'](3),
        toolString: tool.s(3),
        toolNumeric: tool[1](3),
        afterBumpCount: count,
      };
    `;

    // 3. ASI export const declarator ending in postfix ++ must NOT leak comma-separated declarator on next line
    const asiExportSrc = [
      'let n = 1',
      'export const a = n++',
      'const c = 1, d = 2',
      'export const sum = a + c + d',
    ].join('\n');

    const stateOut = transformEsmModule(stateSrc, (s) => s);
    const entryOut = transformEsmModule(entrySrc, (s) => (s === './state.js' ? 'state' : s));
    const asiExportOut = transformEsmModule(asiExportSrc, (s) => s);

    const runner = `
      const mods = {
        state: function (__exp, __req) { ${stateOut} },
        entry: function (__exp, __req) { ${entryOut} },
        asiExport: function (__exp, __req) { ${asiExportOut} },
      };
      const cache = {};
      function req(id) {
        if (cache[id]) return cache[id];
        const e = {};
        cache[id] = e;
        mods[id](e, req);
        return e;
      }
      ({ entry: req('entry'), asiExport: req('asiExport') });
    `;
    const { entry, asiExport } = new vm.Script(runner).runInNewContext({});

    assert.equal(entry.AFTER_INC_DEC_DIV, 4);
    assert.deepEqual({ ...entry.renderSvgRatio() }, { ratio: 2 / 8, svg: '<g>Balk</g>', step: 3 });
    assert.equal(entry.out.divInc, 2);
    assert.equal(entry.out.divLive, 5);
    assert.equal(entry.out.divDec, 3);
    assert.equal(entry.out.regexAfterPlus, 'atrue');
    assert.equal(entry.out.objComputed, 4);
    assert.equal(entry.out.objString, 5);
    assert.equal(entry.out.objNumeric, 6);
    assert.equal(await entry.out.objAsyncPromise, 7);
    assert.deepEqual([...entry.out.objGen], [8]);
    assert.equal(entry.out.setterCaptured, 77);
    assert.equal(entry.out.objDefaultLive, 15);
    assert.equal(entry.out.objPropCall, 20);
    assert.equal(entry.out.objShorthand, 10);
    assert.equal(entry.out.toolField, 20);
    assert.equal(entry.out.toolComputed, 6);
    assert.equal(entry.out.toolStatic, 9);
    assert.equal(entry.out.toolString, 12);
    assert.equal(entry.out.toolNumeric, 15);
    assert.equal(entry.out.afterBumpCount, 15);

    assert.equal(asiExport.a, 1);
    assert.equal(asiExport.sum, 4);
    assert.equal('c' in asiExport, false, 'Non-exported c must not leak onto module exports');
    assert.equal('d' in asiExport, false, 'Non-exported d must not leak onto module exports');
  });

  it('preserves ASI before indirect calls without breaking control flow and skips static/ASI class field declarations', () => {
    const depSrc = `
      export let count = 0;
      export let count2 = 99;
      export let taggedLog = [];
      export function bump() { count += 1; return count; }
      export function tag(strings, ...vals) {
        const res = strings.reduce((acc, s, i) => acc + s + (i < vals.length ? String(vals[i]) : ''), '');
        taggedLog.push(res);
        return res;
      }
    `;

    const asiEntrySrc = [
      'import { count, bump, tag, taggedLog } from "./dep.js"',
      'const x = count',
      'bump()', // count -> 1
      'const o = { a: 1 }',
      'bump()', // count -> 2
      'let corruptCalled = false',
      'const fn = () => () => { corruptCalled = true; return "CORRUPTED"; }',
      'const res = fn',
      'bump()', // count -> 3 (must NOT call fn(0, bump)())
      'const num1 = 42',
      'bump?.()', // count -> 4
      'const num2 = 42',
      'tag`hi`',
      'const num3 = 42',
      'tag`v=${count}`',
      'const tplStr = `plain`',
      'bump()', // count -> 5
      'let n = 1',
      'const postVal = n++',
      'bump()', // count -> 6
      'const fArrow = () => { return 1 }',
      'bump()', // count -> 7
      'const fExpr = function () { return 2 }',
      'bump()', // count -> 8
      'const CExpr = class { m() { return 3 } }',
      'bump()', // count -> 9
      '',
      '// Control-flow & labels MUST NOT receive a spurious leading semicolon',
      'if (false)',
      'bump()', // must NOT run
      'if (true)',
      'bump()', // count -> 10
      'if (false) {',
      '  void num1',
      '} else',
      'bump()', // count -> 11
      'while (false)',
      'bump()', // must NOT run
      'let w = 0',
      'while (w++ < 1)',
      'bump()', // count -> 12
      'for (;false;)',
      'bump()', // must NOT run
      'do',
      'bump()', // count -> 13
      'while (false)',
      'lbl:',
      'bump()', // count -> 14
      '',
      'export const out = {',
      '  x,',
      '  o,',
      '  resIsFn: res === fn,',
      '  corruptCalled,',
      '  num1,',
      '  num2,',
      '  num3,',
      '  tplStr,',
      '  postVal,',
      '  arrowRes: fArrow(),',
      '  fnExprRes: fExpr(),',
      '  clsExprRes: new CExpr().m(),',
      '  count,',
      '  taggedLog,',
      '};',
    ].join('\n');

    const defaultNewlineSrc = [
      'import { bump } from "./dep.js"',
      'export default',
      'bump()', // count -> 15
    ].join('\n');

    const classFieldsSrc = [
      'import { count, count2, bump } from "./dep.js";',
      'class Box {',
      '  count = 5;',
      '  static count = 6;',
      '  static count2;',
      '  static liveInit = count;',
      '  read() { return [this.count, Box.count, Box.count2, Box.liveInit, count, count2]; }',
      '}',
      'class Box2 {',
      '  count',
      '  static count',
      '  static liveInit = count',
      '  static {',
      '    const beforeStaticBlock = count',
      '    bump()', // count -> 16
      '    Box2.staticBlockSeen = beforeStaticBlock',
      '  }',
      '  read() { return [this.count, Box2.count, Box2.liveInit, Box2.staticBlockSeen, count]; }',
      '}',
      'const b1 = new Box();',
      'const b2 = new Box2();',
      'bump();', // count -> 17
      'export const out = {',
      '  box1: b1.read(),',
      '  box2: b2.read(),',
      '  hasOwnBox2Count: Object.prototype.hasOwnProperty.call(b2, "count"),',
      '  hasOwnBox2StaticCount: Object.prototype.hasOwnProperty.call(Box2, "count"),',
      '};',
    ].join('\n');

    const depOut = transformEsmModule(depSrc, (s) => s);
    const asiEntryOut = transformEsmModule(asiEntrySrc, (s) => (s === './dep.js' ? 'dep' : s));
    const defaultNewlineOut = transformEsmModule(defaultNewlineSrc, (s) => (s === './dep.js' ? 'dep' : s));
    const classFieldsOut = transformEsmModule(classFieldsSrc, (s) => (s === './dep.js' ? 'dep' : s));

    // Structural checks: no spurious ';' after control flow / labels
    assert.ok(!asiEntryOut.includes('if (false)\n;'), 'if (false) must not get spurious leading semicolon');
    assert.ok(!asiEntryOut.includes('else\n;'), 'else must not get spurious leading semicolon');
    assert.ok(!asiEntryOut.includes('while (false)\n;'), 'while (false) must not get spurious leading semicolon');
    assert.ok(!asiEntryOut.includes('for (;false;)\n;'), 'for (;false;) must not get spurious leading semicolon');
    assert.ok(!asiEntryOut.includes('do\n;'), 'do must not get spurious leading semicolon');
    assert.ok(!asiEntryOut.includes('lbl:\n;'), 'label must not get spurious leading semicolon');
    assert.ok(
      classFieldsOut.includes('static liveInit = __imp_1.count'),
      'Static class field RHS must still rewrite imported identifier',
    );

    const runner = `
      const mods = {
        dep: function (__exp, __req) { ${depOut} },
        asiEntry: function (__exp, __req) { ${asiEntryOut} },
        defaultNewline: function (__exp, __req) { ${defaultNewlineOut} },
        classFields: function (__exp, __req) { ${classFieldsOut} },
      };
      const cache = {};
      function req(id) {
        if (cache[id]) return cache[id];
        const e = {};
        cache[id] = e;
        mods[id](e, req);
        return e;
      }
      const a = req('asiEntry').out;
      const d = req('defaultNewline').default;
      const c = req('classFields').out;
      ({ a, d, c });
    `;

    const { a, d, c } = new vm.Script(runner).runInNewContext({});
    assert.equal(a.x, 0);
    assert.deepEqual({ ...a.o }, { a: 1 });
    assert.equal(a.resIsFn, true);
    assert.equal(a.corruptCalled, false);
    assert.equal(a.postVal, 1);
    assert.equal(a.arrowRes, 1);
    assert.equal(a.fnExprRes, 2);
    assert.equal(a.clsExprRes, 3);
    assert.equal(a.count, 14);
    assert.deepEqual([...a.taggedLog], ['hi', 'v=4']);
    assert.equal(d, 15);
    assert.deepEqual([...c.box1], [5, 6, undefined, 15, 17, 99]);
    assert.deepEqual([...c.box2], [undefined, undefined, 15, 15, 17]);
    assert.equal(c.hasOwnBox2Count, true);
    assert.equal(c.hasOwnBox2StaticCount, true);
  });

  it('preserves ASI across export lists, anonymous/named default exports, and keyword-named property/private accesses (R5-1..R5-3)', async () => {
    const depSrc = `
      export let count = 0;
      export let lastThis = 'UNSET';
      export const async = 77;
      export function bump() { count += 1; return count; }
      export function recordThis() { lastThis = this; return typeof this; }
    `;

    // R5-1: export { ... }; / export { ... } / export {}; / export * from before bump() and non-import [...]
    const r51FnSrc = [
      'import { bump, count } from "./dep.js"',
      'let bad = false',
      'const fn = () => { bad = true; return () => "CORRUPT" }',
      'const a = fn',
      'export { a };',
      'bump()', // count -> 1
      'const b = fn',
      'export { b }',
      'bump()', // count -> 2
      'const n = 1',
      'export { n };',
      'bump()', // count -> 3
      'export const out = { bad, aIsFn: a === fn, bIsFn: b === fn, count }',
    ].join('\n');

    const r51NoImportSrc = [
      'let sum = 0',
      'const a = 1',
      'export { a };',
      '[10, 20].forEach((v) => { sum += v })',
      'const b = 2',
      'export {};',
      '[3, 4].forEach((v) => { sum += v })',
      'export const out = { a, b, sum }',
    ].join('\n');

    const r51StarSrc = [
      'import { bump, count } from "./dep.js"',
      'export * from "./dep.js"',
      'bump()', // count -> 4
      'export const afterStar = count',
    ].join('\n');

    // R5-2: anonymous export default\nfunction / async function / function* / async function* / class / class extends + named declarations
    const r52AnonFnSrc = [
      'import { bump, count } from "./dep.js"',
      'let called = false',
      'export default',
      'function () { called = true; return () => 0 }',
      'bump()', // count -> 5
      'let bracketSum = 0',
      'export const meta = { called, count }',
      'const x = 1',
      'export { x };',
      '[5, 6].forEach((v) => { bracketSum += v })',
      'export const bSum = bracketSum',
    ].join('\n');

    const r52AnonAsyncSrc = [
      'import { bump, count } from "./dep.js"',
      'let called = false',
      'export default',
      'async function () { called = true; return 42 }',
      'bump()', // count -> 6
      'export const meta = { called, count }',
    ].join('\n');

    const r52AnonGenSrc = [
      'import { bump, count } from "./dep.js"',
      'let called = false',
      'export default',
      'function* () { called = true; yield 1 }',
      'bump()', // count -> 7
      'export const meta = { called, count }',
    ].join('\n');

    const r52AnonAsyncGenSrc = [
      'import { bump, count } from "./dep.js"',
      'let called = false',
      'export default',
      'async function* () { called = true; yield 2 }',
      'bump()', // count -> 8
      'export const meta = { called, count }',
    ].join('\n');

    const r52AnonClassSrc = [
      'import { bump, count } from "./dep.js"',
      'export default',
      'class { v() { return 11 } }',
      'bump()', // count -> 9
      'export const meta = { count }',
    ].join('\n');

    const r52AnonExtendsSrc = [
      'import { bump, count } from "./dep.js"',
      'class Base { baseVal() { return 22 } }',
      'export default',
      'class extends Base { subVal() { return 33 } }',
      'bump()', // count -> 10
      'export const meta = { count }',
    ].join('\n');

    const r52AnonBracketSrc = [
      'let hits = 0',
      'export default',
      'function () { return 99 }',
      '[1, 2, 3].forEach((v) => { hits += v })',
      'export const out = { hits }',
    ].join('\n');

    const r52NamedFnSrc = [
      'import { bump, count } from "./dep.js"',
      'export default',
      'function namedDef() { return 101 }',
      'bump()', // count -> 11
      'export const meta = { count, hoistedName: namedDef.name }',
    ].join('\n');

    const r52NamedClassSrc = [
      'import { bump, count } from "./dep.js"',
      'export default',
      'class NamedCls { val() { return 202 } }',
      'bump()', // count -> 12
      'export const meta = { count, hoistedName: NamedCls.name }',
    ].join('\n');

    const r52AsyncNewlineSrc = [
      'import { async } from "./dep.js"',
      'export default',
      'async',
      'function separateDecl() { return 55 }',
      'export const sep = separateDecl()',
    ].join('\n');

    // R5-3: keyword-named property accesses (obj.<kw>, obj?.<kw>, this.#<kw>) before \nbump() & \nrecordThis() + sibling cases
    const r53Src = [
      'import { bump, count, recordThis, lastThis } from "./dep.js"',
      'let bad = 0',
      'const trap = () => { bad += 1; return () => 0 }',
      'const obj = {',
      '  delete: trap,',
      '  in: trap,',
      '  of: trap,',
      '  new: trap,',
      '  else: trap,',
      '  do: trap,',
      '  await: trap,',
      '  typeof: trap,',
      '  void: trap,',
      '  instanceof: trap,',
      '  case: trap,',
      '  try: trap,',
      '  finally: trap,',
      '  break: trap,',
      '  continue: trap,',
      '}',
      'const r1 = obj.delete',
      'bump()', // 13
      'const r2 = obj.in',
      'bump()', // 14
      'const r3 = obj.of',
      'bump()', // 15
      'const r4 = obj.new',
      'bump()', // 16
      'const r5 = obj.else',
      'bump()', // 17
      'const r6 = obj.do',
      'bump()', // 18
      'const r7 = obj.await',
      'bump()', // 19
      'const r8 = obj.typeof',
      'bump()', // 20
      'const r9 = obj.void',
      'bump()', // 21
      'const r10 = obj.instanceof',
      'bump()', // 22
      'const r11 = obj.case',
      'bump()', // 23
      'const r12 = obj.try',
      'bump()', // 24
      'const r13 = obj.finally',
      'bump()', // 25
      'const r14 = obj?.delete',
      'bump()', // 26
      'const r15 = obj.break',
      'bump()', // 27
      'const r16 = obj.continue',
      'bump()', // 28
      'const vNew = obj.new',
      'recordThis()',
      'const thisAfterDotNew = lastThis',
      'const vOptNew = obj?.new',
      'recordThis()',
      'const thisAfterOptNew = lastThis',
      'const numObj = { delete: 5, in: 10, of: 4 }',
      'numObj.delete++',
      'bump()', // 29
      'const divAfterKwProp = numObj.in / 2 + numObj.of / 2',
      'const arrowAfterKwProp = count => obj.delete',
      'const outerCountAfterArrow = count',
      'function breakAsiTest() {',
      '  for (let i = 0; i < 1; i += 1) {',
      '    if (false) break',
      '    bump()', // 30
      '  }',
      '}',
      'breakAsiTest()',
      'class KwPriv {',
      '  #delete = trap',
      '  #new = 123',
      '  #in = 8',
      '  #if(v) { return v / 2 }',
      '  run() {',
      '    const p1 = this.#delete',
      '    bump()', // 31
      '    const p2 = this.#new',
      '    recordThis()',
      '    const pThis = lastThis',
      '    let pInc = this.#in',
      '    this.#in++',
      '    bump()', // 32
      '    const pDiv = this.#in / 3 + this.#if(10)',
      '    return { p1: typeof p1, p2, pThis, pInc, pDiv }',
      '  }',
      '}',
      'const kwPrivRes = new KwPriv().run()',
      'export const leakCheckA = obj.delete',
      'const notExportedB = 1, notExportedC = 2',
      'export const out = {',
      '  bad,',
      '  count,',
      '  allRefsOk: [r1, r2, r3, r4, r5, r6, r7, r8, r9, r10, r11, r12, r13, r14, r15, r16].every((f) => f === trap),',
      '  vNewIsTrap: vNew === trap,',
      '  vOptNewIsTrap: vOptNew === trap,',
      '  thisAfterDotNew,',
      '  thisAfterOptNew,',
      '  numDelete: numObj.delete,',
      '  divAfterKwProp,',
      '  arrowResOk: arrowAfterKwProp(0) === trap,',
      '  outerCountAfterArrow,',
      '  kwPrivRes,',
      '  notExportedSum: notExportedB + notExportedC,',
      '}',
    ].join('\n');

    const resolver = (s) => (s === './dep.js' ? 'dep' : s);
    const modsOut = {
      dep: transformEsmModule(depSrc, resolver),
      r51Fn: transformEsmModule(r51FnSrc, resolver),
      r51NoImport: transformEsmModule(r51NoImportSrc, resolver),
      r51Star: transformEsmModule(r51StarSrc, resolver),
      r52AnonFn: transformEsmModule(r52AnonFnSrc, resolver),
      r52AnonAsync: transformEsmModule(r52AnonAsyncSrc, resolver),
      r52AnonGen: transformEsmModule(r52AnonGenSrc, resolver),
      r52AnonAsyncGen: transformEsmModule(r52AnonAsyncGenSrc, resolver),
      r52AnonClass: transformEsmModule(r52AnonClassSrc, resolver),
      r52AnonExtends: transformEsmModule(r52AnonExtendsSrc, resolver),
      r52AnonBracket: transformEsmModule(r52AnonBracketSrc, resolver),
      r52NamedFn: transformEsmModule(r52NamedFnSrc, resolver),
      r52NamedClass: transformEsmModule(r52NamedClassSrc, resolver),
      r52AsyncNewline: transformEsmModule(r52AsyncNewlineSrc, resolver),
      r53: transformEsmModule(r53Src, resolver),
    };

    // Structural checks
    assert.ok(!modsOut.r52NamedFn.includes('__exp.default ='), 'Named default function must stay hoisted declaration');
    assert.ok(!modsOut.r52NamedClass.includes('__exp.default ='), 'Named default class must stay hoisted declaration');
    assert.ok(
      modsOut.r53.includes(';(0, __imp_1.recordThis)()'),
      'obj.new\\nrecordThis() must emit indirect call with ASI guard',
    );

    const modDefs = Object.entries(modsOut)
      .map(([k, code]) => `${JSON.stringify(k)}: function (__exp, __req) { ${code} }`)
      .join(',\n');
    const runner = `
      'use strict';
      const mods = { ${modDefs} };
      const cache = {};
      function req(id) {
        if (cache[id]) return cache[id];
        const e = {};
        cache[id] = e;
        mods[id](e, req);
        return e;
      }
      ({
        r51Fn: req('r51Fn'),
        r51NoImport: req('r51NoImport'),
        r51Star: req('r51Star'),
        r52AnonFn: req('r52AnonFn'),
        r52AnonAsync: req('r52AnonAsync'),
        r52AnonGen: req('r52AnonGen'),
        r52AnonAsyncGen: req('r52AnonAsyncGen'),
        r52AnonClass: req('r52AnonClass'),
        r52AnonExtends: req('r52AnonExtends'),
        r52AnonBracket: req('r52AnonBracket'),
        r52NamedFn: req('r52NamedFn'),
        r52NamedClass: req('r52NamedClass'),
        r52AsyncNewline: req('r52AsyncNewline'),
        r53: req('r53'),
      });
    `;

    const res = new vm.Script(runner).runInNewContext({});

    // R5-1 assertions
    assert.equal(res.r51Fn.out.bad, false);
    assert.equal(res.r51Fn.out.aIsFn, true);
    assert.equal(res.r51Fn.out.bIsFn, true);
    assert.equal(res.r51Fn.out.count, 3);
    assert.deepEqual({ ...res.r51NoImport.out }, { a: 1, b: 2, sum: 37 });
    assert.equal(res.r51Star.afterStar, 4);

    // R5-2 assertions
    assert.equal(typeof res.r52AnonFn.default, 'function');
    assert.equal(res.r52AnonFn.meta.called, false);
    assert.equal(res.r52AnonFn.meta.count, 5);
    assert.equal(res.r52AnonFn.bSum, 11);

    assert.equal(typeof res.r52AnonAsync.default, 'function');
    assert.equal(res.r52AnonAsync.meta.called, false);
    assert.equal(res.r52AnonAsync.meta.count, 6);
    assert.equal(await res.r52AnonAsync.default(), 42);

    assert.equal(typeof res.r52AnonGen.default, 'function');
    assert.equal(res.r52AnonGen.meta.called, false);
    assert.equal(res.r52AnonGen.meta.count, 7);
    assert.deepEqual([...res.r52AnonGen.default()], [1]);

    assert.equal(typeof res.r52AnonAsyncGen.default, 'function');
    assert.equal(res.r52AnonAsyncGen.meta.called, false);
    assert.equal(res.r52AnonAsyncGen.meta.count, 8);
    const asyncGenItems = [];
    for await (const item of res.r52AnonAsyncGen.default()) asyncGenItems.push(item);
    assert.deepEqual(asyncGenItems, [2]);

    assert.equal(typeof res.r52AnonClass.default, 'function');
    assert.equal(new res.r52AnonClass.default().v(), 11);
    assert.equal(res.r52AnonClass.meta.count, 9);

    assert.equal(typeof res.r52AnonExtends.default, 'function');
    const subInst = new res.r52AnonExtends.default();
    assert.equal(subInst.baseVal(), 22);
    assert.equal(subInst.subVal(), 33);
    assert.equal(res.r52AnonExtends.meta.count, 10);

    assert.equal(typeof res.r52AnonBracket.default, 'function');
    assert.equal(res.r52AnonBracket.default(), 99);
    assert.equal(res.r52AnonBracket.out.hits, 6);

    assert.equal(res.r52NamedFn.default(), 101);
    assert.equal(res.r52NamedFn.meta.count, 11);
    assert.equal(res.r52NamedFn.meta.hoistedName, 'namedDef');

    assert.equal(new res.r52NamedClass.default().val(), 202);
    assert.equal(res.r52NamedClass.meta.count, 12);
    assert.equal(res.r52NamedClass.meta.hoistedName, 'NamedCls');

    assert.equal(res.r52AsyncNewline.default, 77);
    assert.equal(res.r52AsyncNewline.sep, 55);

    // R5-3 assertions
    assert.equal(res.r53.out.bad, 0);
    assert.equal(res.r53.out.allRefsOk, true);
    assert.equal(res.r53.out.vNewIsTrap, true);
    assert.equal(res.r53.out.vOptNewIsTrap, true);
    assert.equal(res.r53.out.thisAfterDotNew, undefined);
    assert.equal(res.r53.out.thisAfterOptNew, undefined);
    assert.equal(res.r53.out.numDelete, 6);
    assert.equal(res.r53.out.divAfterKwProp, 7);
    assert.equal(res.r53.out.arrowResOk, true);
    assert.equal(res.r53.out.outerCountAfterArrow, 29);
    assert.equal(res.r53.out.kwPrivRes.p1, 'function');
    assert.equal(res.r53.out.kwPrivRes.p2, 123);
    assert.equal(res.r53.out.kwPrivRes.pThis, undefined);
    assert.equal(res.r53.out.kwPrivRes.pInc, 8);
    assert.equal(res.r53.out.kwPrivRes.pDiv, 8);
    assert.equal(res.r53.out.count, 32);
    assert.equal(res.r53.out.notExportedSum, 3);
    assert.equal('notExportedB' in res.r53, false);
    assert.equal('notExportedC' in res.r53, false);
  });

  it('handles private class identifiers, ASI fields before computed/gen/private members, and imported get/set/async modifiers (R5-4..R5-6)', async () => {
    const depSrc = `
      export let count = 10;
      export let count2 = 20;
      export const key = 'dynProp';
      export const get = 7;
      export const set = [100, 200];
      export const async = 30;
      export function bump() { count += 1; return count; }
      export function tag(strings, ...vals) {
        return strings.reduce((acc, s, i) => acc + s + (i < vals.length ? String(vals[i]) : ''), '');
      }
    `;

    const entrySrc = [
      'import { count, count2, key, get, set, async, bump, tag } from "./dep.js";',
      '',
      '// R5-4: private fields, static private fields, private methods, private calls in methods & field initializers, brand checks, param shadowing',
      'class Priv {',
      '  #count = count;',
      '  static #count2 = count2 + 1;',
      '  #stored = 0;',
      '  initCall = this.#bump();',
      '  initOpt = this.#bump?.();',
      '  initTag = this.#tag`x=${count}`;',
      '  #bump() { return bump(); }',
      '  #tag(strings, ...vals) { return "P:" + tag(strings, ...vals); }',
      '  #calc(count) { return count * 10; }',
      '  static #m(count) { return count * 2; }',
      '  get #val() { return this.#stored + count; }',
      '  set #val(count) { this.#stored = count; }',
      '  async *#ag(count) { yield count + 1; }',
      '  static async *#sag(count) { yield count + 2; }',
      '  async inspect() {',
      '    this.#val = 50;',
      '    const agItems = [];',
      '    for await (const x of this.#ag(5)) agItems.push(x);',
      '    const sagItems = [];',
      '    for await (const x of Priv.#sag(5)) sagItems.push(x);',
      '    return {',
      '      privCount: this.#count,',
      '      staticPrivCount2: Priv.#count2,',
      '      initCall: this.initCall,',
      '      initOpt: this.initOpt,',
      '      initTag: this.initTag,',
      '      methodBump: this.#bump(),',
      '      optBump: this.#bump?.(),',
      '      tagged: this.#tag`hi`,',
      '      brandIn: #count in this,',
      '      calcShadow: this.#calc(3),',
      '      staticShadow: Priv.#m(4),',
      '      getSetVal: this.#val,',
      '      agItems,',
      '      sagItems,',
      '      liveCount: count,',
      '    };',
      '  }',
      '}',
      '',
      '// R5-5: ASI-terminated uninitialized instance/static fields before [key], *gen(), and #priv',
      'class CompNext {',
      '  count',
      '  [key] = count',
      '}',
      'class StaticGenNext {',
      '  static count',
      '  *gen() { yield count }',
      '}',
      'class PrivNext {',
      '  count',
      '  #priv = count',
      '  read() { return [this.count, this.#priv, count]; }',
      '}',
      'class StaticPrivNext {',
      '  static count',
      '  static #priv = count',
      '  static read() { return [StaticPrivNext.count, StaticPrivNext.#priv, count]; }',
      '}',
      '',
      '// R5-6: imported get/set/async in class field initializers + class modifiers before # / [ / * + contextual async',
      'class Panel {',
      '  #saved = 0',
      '  static #sPriv = get',
      '  factor = get * 2',
      '  item = set[0]',
      '  plain = get',
      '  other = 1',
      '  asyncVal = async + 1',
      '  asyncArrow = async () => get',
      '  asyncSingle = async x => x + set[1]',
      '  asyncFn = async function () { return async }',
      '  get #gp() { return this.#saved + get; }',
      '  set #gp(get) { this.#saved = get; }',
      '  async #ap() { return set[0] + get; }',
      '  static async *#sgen(count) { yield count + 100; }',
      '  static get [key]() { return get * 3; }',
      '  async readPanel() {',
      '    this.#gp = 10;',
      '    const sgenItems = [];',
      '    for await (const x of Panel.#sgen(8)) sgenItems.push(x);',
      '    return {',
      '      sPriv: Panel.#sPriv,',
      '      factor: this.factor,',
      '      item: this.item,',
      '      plain: this.plain,',
      '      other: this.other,',
      '      asyncVal: this.asyncVal,',
      '      asyncArrow: await this.asyncArrow(),',
      '      asyncSingle: await this.asyncSingle(5),',
      '      asyncFn: await this.asyncFn(),',
      '      gp: this.#gp,',
      '      ap: await this.#ap(),',
      '      sgenItems,',
      '      staticComputedGetter: Panel[key],',
      '    };',
      '  }',
      '}',
      '',
      'class ModFieldNames {',
      '  get = get * 2',
      '  set = set[0]',
      '  async = async + 2',
      '}',
      '',
      'const priv = new Priv();',
      'const compNext = new CompNext();',
      'const staticGenNext = new StaticGenNext();',
      'const privNext = new PrivNext();',
      'const panel = new Panel();',
      'const modFieldNames = new ModFieldNames();',
      'export const run = async () => ({',
      '  priv: await priv.inspect(),',
      '  compNext: {',
      '    hasOwnCount: Object.prototype.hasOwnProperty.call(compNext, "count"),',
      '    ownCount: compNext.count,',
      '    dynVal: compNext[key],',
      '  },',
      '  staticGenNext: {',
      '    hasOwnStaticCount: Object.prototype.hasOwnProperty.call(StaticGenNext, "count"),',
      '    ownStaticCount: StaticGenNext.count,',
      '    yielded: [...staticGenNext.gen()],',
      '  },',
      '  privNext: {',
      '    hasOwnCount: Object.prototype.hasOwnProperty.call(privNext, "count"),',
      '    vals: privNext.read(),',
      '  },',
      '  staticPrivNext: {',
      '    hasOwnStaticCount: Object.prototype.hasOwnProperty.call(StaticPrivNext, "count"),',
      '    vals: StaticPrivNext.read(),',
      '  },',
      '  panel: await panel.readPanel(),',
      '  modFieldNames: { get: modFieldNames.get, set: modFieldNames.set, async: modFieldNames.async },',
      '});',
    ].join('\n');

    const depOut = transformEsmModule(depSrc, (s) => s);
    const entryOut = transformEsmModule(entrySrc, (s) => (s === './dep.js' ? 'dep' : s));

    // Structural checks: never rewrite private identifiers after '#'
    assert.ok(!entryOut.includes('#__imp_'), 'Private identifiers after # must never be rewritten');
    assert.ok(!entryOut.includes('#(0,'), 'Private method calls after # must never be wrapped in (0, ...)');
    assert.ok(entryOut.includes('factor = __imp_1.get * 2'), 'Imported get in class field RHS must be rewritten');
    assert.ok(entryOut.includes('item = __imp_1.set[0]'), 'Imported set in class field RHS must be rewritten');

    const runner = `
      const mods = {
        dep: function (__exp, __req) { ${depOut} },
        entry: function (__exp, __req) { ${entryOut} },
      };
      const cache = {};
      function req(id) {
        if (cache[id]) return cache[id];
        const e = {};
        cache[id] = e;
        mods[id](e, req);
        return e;
      }
      req('entry').run();
    `;

    const out = await new vm.Script(runner).runInNewContext({});

    // R5-4 assertions (initial count = 10; Priv ctor calls initCall -> 11, initOpt -> 12, initTag sees 12; inspect calls methodBump -> 13, optBump -> 14)
    assert.equal(out.priv.privCount, 10);
    assert.equal(out.priv.staticPrivCount2, 21);
    assert.equal(out.priv.initCall, 11);
    assert.equal(out.priv.initOpt, 12);
    assert.equal(out.priv.initTag, 'P:x=12');
    assert.equal(out.priv.methodBump, 13);
    assert.equal(out.priv.optBump, 14);
    assert.equal(out.priv.tagged, 'P:hi');
    assert.equal(out.priv.brandIn, true);
    assert.equal(out.priv.calcShadow, 30);
    assert.equal(out.priv.staticShadow, 8);
    assert.equal(out.priv.getSetVal, 64);
    assert.deepEqual([...out.priv.agItems], [6]);
    assert.deepEqual([...out.priv.sagItems], [7]);
    assert.equal(out.priv.liveCount, 14);

    // R5-5 assertions (constructed when count === 12, inspect ran after construction bringing live count to 14)
    assert.equal(out.compNext.hasOwnCount, true);
    assert.equal(out.compNext.ownCount, undefined);
    assert.equal(out.compNext.dynVal, 12);
    assert.equal(out.staticGenNext.hasOwnStaticCount, true);
    assert.equal(out.staticGenNext.ownStaticCount, undefined);
    assert.deepEqual([...out.staticGenNext.yielded], [14]);
    assert.equal(out.privNext.hasOwnCount, true);
    assert.deepEqual([...out.privNext.vals], [undefined, 12, 14]);
    assert.equal(out.staticPrivNext.hasOwnStaticCount, true);
    assert.deepEqual([...out.staticPrivNext.vals], [undefined, 10, 14]);

    // R5-6 assertions
    assert.equal(out.panel.sPriv, 7);
    assert.equal(out.panel.factor, 14);
    assert.equal(out.panel.item, 100);
    assert.equal(out.panel.plain, 7);
    assert.equal(out.panel.other, 1);
    assert.equal(out.panel.asyncVal, 31);
    assert.equal(out.panel.asyncArrow, 7);
    assert.equal(out.panel.asyncSingle, 205);
    assert.equal(out.panel.asyncFn, 30);
    assert.equal(out.panel.gp, 17);
    assert.equal(out.panel.ap, 107);
    assert.deepEqual([...out.panel.sgenItems], [108]);
    assert.equal(out.panel.staticComputedGetter, 21);
    assert.deepEqual({ ...out.modFieldNames }, { get: 14, set: 100, async: 32 });
  });

  it('eliminates all Round 6 grammar/scope defects (R6-1..R6-6) with strict-mode native-ESM semantics', () => {
    const depSrc = `
      export let count = 10;
      export let ofCalls = 0;
      export function of() { ofCalls += 1; return 'OF_CORRUPT'; }
      export function bump() { count += 1; return count; }
      export class Base {
        baseTag() { return 'BASE'; }
      }
      export function getBase(label) {
        return class {
          getLabel() { return label; }
        };
      }
    `;
    const depOfNumSrc = `
      export const of = 20;
      export let count = 10;
    `;

    // R6-1: Contextual `of` outside `for` across all 6 failure modes + `for-of` controls
    const r61InvokeSrc = [
      'import { of, ofCalls, bump, count } from "./dep.js"',
      'const x = of',
      'bump()',
      'export const result = { ofCalls, count, xIsFn: typeof x === "function" }',
    ].join('\n');

    const r61NumSrc = [
      'import { of, count } from "./depOfNum.js"',
      'const divRes = of / 2 + of / 4',
      'const x = of',
      '{ const count = 999; void count }',
      'const arrowFn = count => of',
      'class FieldAsi {',
      '  x = of',
      '  count = count',
      '}',
      'const fa = new FieldAsi()',
      'let regexItems = []',
      'for (const item of /count/.exec("count") || []) regexItems.push(item)',
      'let iterItems = []',
      'for (const item of { [Symbol.iterator]() { let i = 0; return { next: () => (i < 2 ? { value: i++, done: false } : { done: true }) }; } }) iterItems.push(item)',
      'let nlItems = []',
      'for (const item of',
      '  [3, 4]) nlItems.push(item)',
      'export const exportedOf = of',
      'const hiddenA = 1, secret = 2',
      'export const result = { divRes, x, count, arrowVal: arrowFn(1), faX: fa.x, faCount: fa.count, regexItems, iterItems, nlItems, hiddenSum: hiddenA + secret }',
    ].join('\n');

    const r61PostfixOfSrc = [
      'import { count } from "./depOfNum.js"',
      'let of = 5',
      'const arrowPost = count => of++',
      'export const a = of++',
      'const b = 1, leaked = 2',
      'export const result = { arrowRes: arrowPost(1), afterArrowCount: count, ofFinal: of, bSum: b + leaked }',
    ].join('\n');

    // R6-2: Named function/class expressions must NOT poison enclosing scopes + hoisted block decl control
    const r62Src = [
      'import { count } from "./depOfNum.js"',
      'const topFn = function count() { return 999 }',
      'const TopCls = class count { static id = 888 }',
      'function inBlock() {',
      '  const f = function count() { return 777 }',
      '  const arr = [function count() { return 666 }]',
      '  const C = class count { static v = 444 }',
      '  return { fVal: f(), arrVal: arr[0](), clsV: C.v, liveCount: count }',
      '}',
      'function blockHoistedDeclControl() {',
      '  {',
      '    const before = count()',
      '    function count() { return 555 }',
      '    return before',
      '  }',
      '}',
      'export const result = {',
      '  topFnVal: topFn(),',
      '  topClsId: TopCls.id,',
      '  topLiveCount: count,',
      '  inBlock: inBlock(),',
      '  hoistedDecl: blockHoistedDeclControl(),',
      '}',
    ].join('\n');

    // R6-3: Multi-line `extends` and regex heritage `/count{1}/.constructor`
    const r63DeclSrc = [
      'import { getBase, count } from "./dep.js"',
      'class MultiLineSub extends',
      '  getBase("ok") {',
      '  v = count',
      '}',
      'class MyRe extends /count{1}/.constructor {',
      '  count = count',
      '}',
      'const m = new MultiLineSub()',
      'const r = new MyRe("ok")',
      'export const result = { label: m.getLabel(), v: m.v, reOk: r.test("ok"), reCount: r.count }',
    ].join('\n');

    const r63DefaultSrc = [
      'import { getBase, bump, count } from "./dep.js"',
      'export default class extends',
      '  getBase("def") {',
      '  v = count',
      '}',
      'bump()',
      'export const afterCount = count',
    ].join('\n');

    // R6-4: Class `extends` heritage expressions containing `{ ... }`
    const r64DefClassSrc = [
      'import { count, bump } from "./dep.js"',
      'export default class extends class { base = count } {',
      '  count = count + 1',
      '}',
      'bump()',
      'export const afterCount = count',
    ].join('\n');

    const r64DeclAndObjSrc = [
      'import { Base, count } from "./dep.js"',
      'class Outer extends class { a = count } {',
      '  count = count + 2',
      '}',
      'class SubShort extends { Base }.Base {',
      '  count = count + 5',
      '}',
      'const o = new Outer()',
      'const s = new SubShort()',
      'export const result = { oa: o.a, oc: o.count, sBase: s.baseTag(), sc: s.count }',
    ].join('\n');

    const r64DefFnSrc = [
      'import { count } from "./dep.js"',
      'export default class extends function () { this.b = count } {',
      '  count = count + 3',
      '}',
    ].join('\n');

    const r64DefObjSrc = [
      'import { Base, count } from "./dep.js"',
      'export default class extends { B: Base }.B {',
      '  count = count + 4',
      '}',
    ].join('\n');

    // R6-5: Function-scoped `var` hoisting + ES6 parameter-default scope separation
    const r65Src = [
      'import { count } from "./depOfNum.js"',
      'function directVar() {',
      '  const before = count',
      '  var count = 42',
      '  return { before, after: count }',
      '}',
      'function nestedIfVar() {',
      '  const before = count',
      '  if (false) { var count = 99 }',
      '  return { before, after: count }',
      '}',
      'function forVar() {',
      '  const before = count',
      '  for (var count of [7]) {}',
      '  return { before, after: count }',
      '}',
      'function paramDefaultVsBodyVar(a = count) {',
      '  const beforeBody = count',
      '  var count = 88',
      '  return { a, beforeBody, afterBody: count }',
      '}',
      'function paramDefaultClosureVsBodyVar(getA = () => count) {',
      '  const beforeBody = count',
      '  var count = 66',
      '  return { fromParam: getA(), beforeBody, afterBody: count }',
      '}',
      'export const result = {',
      '  directVar: directVar(),',
      '  nestedIfVar: nestedIfVar(),',
      '  forVar: forVar(),',
      '  paramDefault: paramDefaultVsBodyVar(),',
      '  paramClosure: paramDefaultClosureVsBodyVar(),',
      '  outerCount: count,',
      '}',
    ].join('\n');

    // R6-6: Braceless `for (let count ...)` with `do { ... } while (false)` body
    const r66Src = [
      'import { count } from "./depOfNum.js"',
      'const out = []',
      'for (let count = 0; count < 2; count++)',
      '  do { out.push(count) } while (false)',
      'export const result = { out, after: count }',
    ].join('\n');

    const resolve = (s) => {
      if (s === './dep.js') return 'dep';
      if (s === './depOfNum.js') return 'depOfNum';
      return s;
    };

    const modsOut = {
      dep: transformEsmModule(depSrc, resolve),
      depOfNum: transformEsmModule(depOfNumSrc, resolve),
      r61Invoke: transformEsmModule(r61InvokeSrc, resolve),
      r61Num: transformEsmModule(r61NumSrc, resolve),
      r61PostfixOf: transformEsmModule(r61PostfixOfSrc, resolve),
      r62: transformEsmModule(r62Src, resolve),
      r63Decl: transformEsmModule(r63DeclSrc, resolve),
      r63Default: transformEsmModule(r63DefaultSrc, resolve),
      r64DefClass: transformEsmModule(r64DefClassSrc, resolve),
      r64DeclAndObj: transformEsmModule(r64DeclAndObjSrc, resolve),
      r64DefFn: transformEsmModule(r64DefFnSrc, resolve),
      r64DefObj: transformEsmModule(r64DefObjSrc, resolve),
      r65: transformEsmModule(r65Src, resolve),
      r66: transformEsmModule(r66Src, resolve),
    };

    const modDefs = Object.entries(modsOut)
      .map(([k, code]) => `${JSON.stringify(k)}: function (__exp, __req) {\n${code}\n}`)
      .join(',\n');
    const runner = `
      'use strict';
      const mods = { ${modDefs} };
      const cache = Object.create(null);
      function req(id) {
        if (Object.prototype.hasOwnProperty.call(cache, id)) return cache[id];
        const e = Object.create(null);
        cache[id] = e;
        mods[id](e, req);
        return e;
      }
      ({
        r61Invoke: req('r61Invoke'),
        r61Num: req('r61Num'),
        r61PostfixOf: req('r61PostfixOf'),
        r62: req('r62'),
        r63Decl: req('r63Decl'),
        r63Default: req('r63Default'),
        r64DefClass: req('r64DefClass'),
        r64DeclAndObj: req('r64DeclAndObj'),
        r64DefFn: req('r64DefFn'),
        r64DefObj: req('r64DefObj'),
        r65: req('r65'),
        r66: req('r66'),
      });
    `;

    const res = new vm.Script(runner).runInNewContext({});

    // R6-1 assertions (dep.count starts at 10 -> r61Invoke bumps to 11)
    assert.deepEqual({ ...res.r61Invoke.result }, { ofCalls: 0, count: 11, xIsFn: true });
    assert.equal(res.r61Num.exportedOf, 20);
    assert.equal('secret' in res.r61Num, false, 'Unexported secret must not leak after `export const x = of`');
    assert.equal('hiddenA' in res.r61Num, false);
    assert.equal(res.r61Num.result.divRes, 15);
    assert.equal(res.r61Num.result.x, 20);
    assert.equal(res.r61Num.result.count, 10);
    assert.equal(res.r61Num.result.arrowVal, 20);
    assert.equal(res.r61Num.result.faX, 20);
    assert.equal(res.r61Num.result.faCount, 10);
    assert.deepEqual([...res.r61Num.result.regexItems], ['count']);
    assert.deepEqual([...res.r61Num.result.iterItems], [0, 1]);
    assert.deepEqual([...res.r61Num.result.nlItems], [3, 4]);
    assert.equal(res.r61Num.result.hiddenSum, 3);
    assert.equal(res.r61PostfixOf.a, 5);
    assert.equal('leaked' in res.r61PostfixOf, false, 'Unexported leaked must not leak after `export const a = of++`');
    assert.deepEqual(
      { ...res.r61PostfixOf.result },
      { arrowRes: 6, afterArrowCount: 10, ofFinal: 7, bSum: 3 },
    );

    // R6-2 assertions
    assert.equal(res.r62.result.topFnVal, 999);
    assert.equal(res.r62.result.topClsId, 888);
    assert.equal(res.r62.result.topLiveCount, 10);
    assert.deepEqual(
      { ...res.r62.result.inBlock },
      { fVal: 777, arrVal: 666, clsV: 444, liveCount: 10 },
    );
    assert.equal(res.r62.result.hoistedDecl, 555);

    // R6-3 assertions (dep.count is 11 during r63Decl, then r63Default bumps to 12)
    assert.deepEqual(
      { ...res.r63Decl.result },
      { label: 'ok', v: 11, reOk: true, reCount: 11 },
    );
    const r63DefInst = new res.r63Default.default();
    assert.equal(r63DefInst.getLabel(), 'def');
    assert.equal(r63DefInst.v, 13, 'Instance field reads live dep.count after r64DefClass bumped it to 13');
    assert.equal(res.r63Default.afterCount, 12);

    // R6-4 assertions (r64DefClass bumps dep.count to 13)
    const r64DefClsInst = new res.r64DefClass.default();
    assert.equal(r64DefClsInst.base, 13);
    assert.equal(r64DefClsInst.count, 14);
    assert.equal(res.r64DefClass.afterCount, 13);
    assert.deepEqual(
      { ...res.r64DeclAndObj.result },
      { oa: 13, oc: 15, sBase: 'BASE', sc: 18 },
    );
    const r64FnInst = new res.r64DefFn.default();
    assert.equal(r64FnInst.b, 13);
    assert.equal(r64FnInst.count, 16);
    const r64ObjInst = new res.r64DefObj.default();
    assert.equal(r64ObjInst.baseTag(), 'BASE');
    assert.equal(r64ObjInst.count, 17);

    // R6-5 assertions
    assert.deepEqual({ ...res.r65.result.directVar }, { before: undefined, after: 42 });
    assert.deepEqual({ ...res.r65.result.nestedIfVar }, { before: undefined, after: undefined });
    assert.deepEqual({ ...res.r65.result.forVar }, { before: undefined, after: 7 });
    assert.deepEqual(
      { ...res.r65.result.paramDefault },
      { a: 10, beforeBody: undefined, afterBody: 88 },
    );
    assert.deepEqual(
      { ...res.r65.result.paramClosure },
      { fromParam: 10, beforeBody: undefined, afterBody: 66 },
    );
    assert.equal(res.r65.result.outerCount, 10);

    // R6-6 assertions
    assert.deepEqual([...res.r66.result.out], [0, 1]);
    assert.equal(res.r66.result.after, 10);
  });

  it('handles ES2022-ES2026 AST torture cases (Unicode escapes, switch scope, kebab exports, parens, hoisting, circularity, temp collisions, ASI chains)', () => {
    const depSrc = `
      export let count = 1;
      export let lastThis = 'UNSET';
      export const shared = 'FROM_DEP';
      export const onlyDep = 'ONLY_DEP';
      export const other = 'FROM_DEP_OTHER';
      export function bump() { lastThis = this; count += 1; return count; }
      export function tag(strings, ...vals) {
        lastThis = this;
        return ' ' + strings.reduce((acc, s, i) => acc + s + (i < vals.length ? String(vals[i]) : ''), '') + ' ';
      }
      export default function defFn() { return 'DEF:' + count; }
    `;

    const overrideSrc = `
      export const other = 'FROM_OVERRIDE';
    `;

    // Unicode escapes, switch shared lexical scope, import def + * as ns with ns shadowed,
    // user local __imp_1 collision avoidance, shorthand destructuring default, left-spine ASI chains
    const tortureSrc = [
      'import def, * as ns from "./dep.js"',
      'import { count, bump, tag, lastThis } from "./dep.js"',
      '',
      '// User local __imp_1 must not hijack generated temp import binding',
      'const __imp_1 = { count: 9999, default: () => "HIJACKED" }',
      '',
      '// Unicode escape identifiers: direct read, shorthand object property, direct call',
      'const uniBefore = c\\u006funt',
      'const uniObj = { c\\u006funt }',
      'const uniBump = b\\u0075mp()', // count -> 2
      'const uniThis = lastThis',
      '',
      '// switch shared lexical scope + unbraced case ASI',
      'function testSwitch(mode) {',
      '  let seen = null',
      '  switch (mode) {',
      '    case 1:',
      '      seen = count',
      '      break',
      '    case 2: {',
      '      const count = 777',
      '      seen = count',
      '      break',
      '    }',
      '    case 3:',
      '      const x = 1',
      '      bump()', // count -> 3
      '      seen = x + count',
      '      break',
      '  }',
      '  return seen',
      '}',
      'function testSwitchSharedLexical(mode) {',
      '  switch (mode) {',
      '    case 1: return typeof count',
      '    case 2: let count = 55; return count',
      '  }',
      '}',
      'function checkSwitchSharedCase1Tdz() {',
      '  try {',
      '    return testSwitchSharedLexical(1)',
      '  } catch (err) {',
      '    return err.name',
      '  }',
      '}',
      '',
      '// import def, * as ns with inner shadowed `ns` must NOT break `def`',
      'function shadowNs() {',
      '  const ns = { default: () => "BAD_NS_SHADOW" }',
      '  return { fromDef: def(), localNs: ns.default() }',
      '}',
      '',
      '// Shorthand destructuring assignment with default on import binding (valid syntax; throws TypeError if run)',
      'function deadDestructAssign(obj) {',
      '  if (false) {',
      '    ({ count } = obj)',
      '    ({ count = 5 } = obj)',
      '  }',
      '  return count',
      '}',
      'function liveDestructAssignThrows(obj) {',
      '  try {',
      '    ({ count = 5 } = obj)',
      '    return "NO_THROW"',
      '  } catch (err) {',
      '    return err.name',
      '  }',
      '}',
      '',
      '// Left-spine ASI chains after unsemicoloned function reference',
      'let bad = false',
      'const trap = () => { bad = true; return () => "BAD" }',
      'const r1 = trap',
      'bump()?.toString()', // count -> 4
      'const t1 = lastThis',
      'const r2 = trap',
      'bump() + 1', // count -> 5
      'const t2 = lastThis',
      'const r3 = trap',
      'tag`hi`.trim()',
      'const t3 = lastThis',
      'const r4 = trap',
      'bump(), bump()', // count -> 6, 7
      'const t4 = lastThis',
      '',
      'export const result = {',
      '  userImp1: __imp_1.count,',
      '  nsCount: ns.count,',
      '  uniBefore,',
      '  uniObj,',
      '  uniBump,',
      '  uniThis,',
      '  sw1: testSwitch(1),',
      '  sw2: testSwitch(2),',
      '  sw3: testSwitch(3),',
      '  swSharedCase1Tdz: checkSwitchSharedCase1Tdz(),',
      '  swSharedCase2: testSwitchSharedLexical(2),',
      '  shadowNs: shadowNs(),',
      '  deadDestruct: deadDestructAssign({}),',
      '  destructErr: liveDestructAssignThrows({}),',
      '  bad,',
      '  refsOk: r1 === trap && r2 === trap && r3 === trap && r4 === trap,',
      '  thisAllUndef: t1 === undefined && t2 === undefined && t3 === undefined && t4 === undefined,',
      '  finalCount: count,',
      '}',
    ].join('\n');

    // ES2022 kebab-case string export/import names + export * as "ns-kebab"
    const strProducerSrc = `
      let val = 41;
      function fn() { val += 1; return [val, this]; }
      export { val as "kebab-val", fn as "kebab-fn" };
    `;
    const strMidSrc = `
      export { "kebab-val" as "re-kebab", "kebab-fn" as "re-fn" } from "./strProducer.js";
      export * as "ns-kebab" from "./strProducer.js";
    `;
    const strConsumerSrc = `
      import { "re-kebab" as kv, "re-fn" as kf, "ns-kebab" as nsk } from "./strMid.js";
      const before = kv;
      const callRes = kf();
      const after = kv;
      const viaNs = nsk["kebab-val"];
      export const result = { before, callRes, after, viaNs };
    `;

    // Parenthesized `export default (1 + 2)` and `export default (function () {})` before `bump()`
    const parenExprDefSrc = [
      'export default (1 + 2)',
      'const x = 10',
      'export const sum = x + 5',
    ].join('\n');

    const parenFnDefSrc = [
      'import { bump, count } from "./dep.js"',
      'let defCalled = false',
      'export default (function () { defCalled = true; return 42 })',
      'bump()', // count -> 8
      'export const meta = { defCalled, count }',
    ].join('\n');

    // Bottom-of-file hoisted `import`
    const bottomImportSrc = [
      'export { count as hoistedLive }',
      'const before = count',
      'bump()', // count -> 9
      'export const meta = { before, after: count }',
      'import { count, bump } from "./dep.js"',
    ].join('\n');

    // `export *` local-export & explicit re-export shadowing + excluding `default`
    const starShadowSrc = [
      'export * from "./dep.js"',
      'export { other } from "./override.js"',
      'export const shared = "LOCAL"',
    ].join('\n');

    // Circular hoisted `export function`
    const circASrc = `
      import { bFn } from './circB.js';
      export function aFn() { return 21; }
      export const combined = bFn();
    `;
    const circBSrc = `
      import { aFn } from './circA.js';
      export function bFn() { return aFn() * 2; }
    `;

    const resolve = (s) => s.replace(/^\.\//, '').replace(/\.js$/, '');
    const modsOut = {
      dep: transformEsmModule(depSrc, resolve),
      override: transformEsmModule(overrideSrc, resolve),
      torture: transformEsmModule(tortureSrc, resolve),
      strProducer: transformEsmModule(strProducerSrc, resolve),
      strMid: transformEsmModule(strMidSrc, resolve),
      strConsumer: transformEsmModule(strConsumerSrc, resolve),
      parenExprDef: transformEsmModule(parenExprDefSrc, resolve),
      parenFnDef: transformEsmModule(parenFnDefSrc, resolve),
      bottomImport: transformEsmModule(bottomImportSrc, resolve),
      starShadow: transformEsmModule(starShadowSrc, resolve),
      circA: transformEsmModule(circASrc, resolve),
      circB: transformEsmModule(circBSrc, resolve),
    };

    // Structural checks: __imp_1 collision avoidance & outer parens preserved on export default (1 + 2)
    assert.ok(
      modsOut.torture.includes('const __imp_2 = __req("dep")'),
      'User local __imp_1 must cause temp allocator to advance to __imp_2',
    );
    assert.ok(
      modsOut.parenExprDef.includes('__exp.default = (1 + 2)'),
      'Parenthesized export default (1 + 2) must preserve outer parens',
    );

    const modDefs = Object.entries(modsOut)
      .map(([k, code]) => `${JSON.stringify(k)}: function (__exp, __req) {\n${code}\n}`)
      .join(',\n');
    const runner = `
      'use strict';
      const mods = { ${modDefs} };
      const cache = Object.create(null);
      function req(id) {
        if (Object.prototype.hasOwnProperty.call(cache, id)) return cache[id];
        const e = Object.create(null);
        cache[id] = e;
        mods[id](e, req);
        return e;
      }
      ({
        torture: req('torture'),
        strConsumer: req('strConsumer'),
        parenExprDef: req('parenExprDef'),
        parenFnDef: req('parenFnDef'),
        bottomImport: req('bottomImport'),
        starShadow: req('starShadow'),
        circA: req('circA'),
      });
    `;

    const res = new vm.Script(runner).runInNewContext({});

    assert.equal(res.torture.result.userImp1, 9999);
    assert.equal(res.torture.result.nsCount, 6);
    assert.equal(res.torture.result.uniBefore, 1);
    assert.deepEqual({ ...res.torture.result.uniObj }, { count: 1 });
    assert.equal(res.torture.result.uniBump, 2);
    assert.equal(res.torture.result.uniThis, undefined);
    assert.equal(res.torture.result.sw1, 6);
    assert.equal(res.torture.result.sw2, 777);
    assert.equal(res.torture.result.sw3, 8);
    assert.equal(res.torture.result.swSharedCase1Tdz, 'ReferenceError');
    assert.equal(res.torture.result.swSharedCase2, 55);
    assert.deepEqual(
      { ...res.torture.result.shadowNs },
      { fromDef: 'DEF:7', localNs: 'BAD_NS_SHADOW' },
    );
    assert.equal(res.torture.result.deadDestruct, 7);
    assert.equal(res.torture.result.destructErr, 'TypeError');
    assert.equal(res.torture.result.bad, false);
    assert.equal(res.torture.result.refsOk, true);
    assert.equal(res.torture.result.thisAllUndef, true);
    assert.equal(res.torture.result.finalCount, 7);

    // ES2022 kebab-case string exports/imports
    assert.equal(res.strConsumer.result.before, 41);
    assert.deepEqual([...res.strConsumer.result.callRes], [42, undefined]);
    assert.equal(res.strConsumer.result.after, 42);
    assert.equal(res.strConsumer.result.viaNs, 42);

    // Parenthesized default exports
    assert.equal(res.parenExprDef.default, 3);
    assert.equal(res.parenExprDef.sum, 15);
    assert.equal(typeof res.parenFnDef.default, 'function');
    assert.equal(res.parenFnDef.meta.defCalled, false);
    assert.equal(res.parenFnDef.meta.count, 8);
    assert.equal(res.parenFnDef.default(), 42);

    // Bottom-of-file hoisted import
    assert.equal(res.bottomImport.meta.before, 8);
    assert.equal(res.bottomImport.meta.after, 9);
    assert.equal(res.bottomImport.hoistedLive, 9);

    // export * shadowing & default exclusion
    assert.equal(res.starShadow.shared, 'LOCAL');
    assert.equal(res.starShadow.other, 'FROM_OVERRIDE');
    assert.equal(res.starShadow.onlyDep, 'ONLY_DEP');
    assert.equal('default' in res.starShadow, false, 'export * must never forward default export');

    // Circular hoisted export function
    assert.equal(res.circA.aFn(), 21);
    assert.equal(res.circA.combined, 42);
  });

  it('rejects invalid JS, <img>, relative links, and locked-file isolation leaks', () => {
    const validLocked = fs.readFileSync(
      path.resolve(REPO_ROOT, 'b1-k1-w1-werkplek-inrichten.html'),
      'utf8',
    );
    const meta = {
      locked: true,
      id: 'b1-k1-w1',
      code: 'B1-K1-W1',
      filename: 'b1-k1-w1-werkplek-inrichten.html',
    };
    assert.equal(validateHtmlOutput(validLocked, meta, MANIFEST), true);

    assert.throws(
      () => validateHtmlOutput(validLocked.replace('</body>', '<script>const =;</script></body>'), meta, MANIFEST),
      /Invalid JS syntax/,
    );
    assert.throws(
      () => validateHtmlOutput(validLocked.replace('</body>', '<img src="x.png"></body>'), meta, MANIFEST),
      /Disallowed <img>/,
    );
    assert.throws(
      () => validateHtmlOutput(validLocked.replace('</head>', '<script src="./local.js"></script></head>'), meta, MANIFEST),
      /Disallowed external script/,
    );
    assert.throws(
      () => validateHtmlOutput(validLocked.replace('</head>', '<link rel="stylesheet" href="a.css"></head>'), meta, MANIFEST),
      /Disallowed <link>/,
    );
    for (const leak of [
      'index.html',
      'back-to-hub',
      'portal-hub',
      'b1-k1-w2-uitzetten-maatvoering.html',
    ]) {
      assert.throws(
        () => validateHtmlOutput(validLocked.replace('</body>', `<!-- ${leak} --></body>`), meta, MANIFEST),
        /Locked standalone isolation violation/,
      );
    }
  });
});

describe('10. Compiled 14 HTML deliverables, Canvas embeds & repo hygiene', () => {
  it('ensures .wp-norm-tag & .wp-feedback-head CSS wrap cleanly inside narrow containers', () => {
    const css = fs.readFileSync(path.resolve(REPO_ROOT, 'src/shared/design-system.css'), 'utf8');
    const normTagRules = [...css.matchAll(/\.wp-norm-tag\s*\{[^}]*\}/gs)].map((m) => m[0]);
    const normTagRule = normTagRules[normTagRules.length - 1] || '';
    const feedbackHeadRule = /\.wp-feedback-head\s*\{[^}]*\}/s.exec(css)?.[0] || '';
    const feedbackRule = /\.wp-feedback\s*\{[^}]*\}/s.exec(css)?.[0] || '';

    assert.ok(normTagRule.includes('max-width: 100%'), '.wp-norm-tag must cap width to 100%');
    assert.ok(normTagRule.includes('white-space: normal'), '.wp-norm-tag must allow multi-line wrapping');
    assert.ok(normTagRule.includes('overflow-wrap: anywhere'), '.wp-norm-tag must allow safe line breaking');
    assert.ok(normTagRule.includes('line-height: 1.35'), '.wp-norm-tag must keep comfortable wrapped line-height');
    assert.ok(normTagRule.includes('border-radius: 12px'), '.wp-norm-tag must keep clean wrapped corner radius');
    assert.ok(feedbackHeadRule.includes('min-width: 0'), '.wp-feedback-head must allow flex shrinking');
    assert.ok(feedbackHeadRule.includes('max-width: 100%'), '.wp-feedback-head must cap width to 100%');
    assert.ok(feedbackRule.includes('min-width: 0'), '.wp-feedback must allow flex/grid shrinking');

    // Mobile embed CSS cascade: @media (max-width: 639px) body.is-embed .wp-stage-canvas { padding: 6px }
    // must appear AFTER desktop body.is-embed .wp-stage-canvas { padding: 8px }
    const embedDesktopIdx = css.indexOf('body.is-embed .wp-stage-canvas {\n  padding: 8px;');
    const embedMobileMatch =
      /@media\s*\(max-width:\s*639px\)\s*\{\s*body\.is-embed\s+\.wp-stage-canvas\s*\{\s*padding:\s*6px;\s*\}\s*\}/s.exec(
        css,
      );
    assert.ok(embedDesktopIdx !== -1, 'Expected desktop body.is-embed .wp-stage-canvas rule');
    assert.ok(embedMobileMatch, 'Expected mobile @media (max-width: 639px) body.is-embed .wp-stage-canvas { padding: 6px; }');
    assert.ok(
      embedMobileMatch.index > embedDesktopIdx,
      'Mobile embed canvas padding rule must come after desktop embed canvas padding rule',
    );
    assert.ok(
      css.includes('#wp-cert-printable .wp-cert-name-display'),
      'Expected print typography rule for #wp-cert-printable .wp-cert-name-display',
    );
  });

  it('maintains repo hygiene (.gitignore excludes .agents/ and 0-byte .nojekyll exists)', () => {
    const gitignore = fs.readFileSync(path.resolve(REPO_ROOT, '.gitignore'), 'utf8');
    for (const entry of ['.agents/', 'node_modules/', 'test-artifacts/', '.DS_Store', '__pycache__/', '*.pyc']) {
      assert.ok(gitignore.includes(entry), `.gitignore missing ${entry}`);
    }
    const nojekyllStat = fs.statSync(path.resolve(REPO_ROOT, '.nojekyll'));
    assert.equal(nojekyllStat.size, 0);
  });

  it('validates all 14 committed root HTML files on disk', () => {
    const portalHtml = fs.readFileSync(path.resolve(REPO_ROOT, 'index.html'), 'utf8');
    assert.equal(
      validateHtmlOutput(portalHtml, { locked: false, id: 'index', filename: 'index.html' }, MANIFEST),
      true,
    );

    for (const item of MANIFEST) {
      const html = fs.readFileSync(path.resolve(REPO_ROOT, item.filename), 'utf8');
      assert.equal(
        validateHtmlOutput(
          html,
          { locked: true, id: item.id, code: item.code, filename: item.filename },
          MANIFEST,
        ),
        true,
      );
    }
  });

  it('verifies docs/canvas-embeds.md has all 14 fenced HTML iframe snippets', () => {
    const md = fs.readFileSync(path.resolve(REPO_ROOT, 'docs/canvas-embeds.md'), 'utf8');
    const blocks = [...md.matchAll(/```html\n([\s\S]*?)```/g)];
    assert.equal(blocks.length, 14);
    assert.equal(md, generateCanvasEmbedsMarkdown(MANIFEST));

    const expectedUrls = [
      `${SITE_BASE_URL}index.html?embed=true`,
      ...MANIFEST.map((item) => `${SITE_BASE_URL}${item.filename}?embed=true`),
    ];
    for (const url of expectedUrls) {
      assert.ok(md.includes(`src="${url}"`), `docs/canvas-embeds.md missing iframe for ${url}`);
    }

    const sample = buildIframeSnippet({ target: 'b1-k1-w1', title: 'Test' });
    assert.ok(sample.includes('<iframe'));
    assert.ok(sample.includes('?embed=true'));
  });
});
