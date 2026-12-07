"""Self-contained positive + negative self-check for the E2E harness & helpers.

Creates synthetic HTML fixtures strictly inside ``tempfile.TemporaryDirectory``
(outside the repository) and removes them completely in ``tearDownClass``.

Verifies:
- 9 positive tests against a rich compliant multi-step carpentry fixture
  (all 3 viewports, embed & iframe auto-detect, locked isolation, offline CDN
  abort, blocked ``localStorage``, ``file://`` loading, certificate validation +
  ``@media print``, ``< 80%`` retry + ``Opnieuw`` reset, AND the full opaque-box
  playthrough engine covering single-click, two-click pair, and slider
  calibration steps).
- 11 negative tests proving every auditor fails loudly on deliberately broken
  fixtures (SVG text overlap, SVG text clipping, console/page errors,
  horizontal overflow, small touch targets, broken embed hiding, locked-file
  escape links, broken ``@media print`` isolation, placeholder SVG, unvalidated
  certificate print, and unguarded offline ``tailwind.config``).
- 4 targeted Round 2 regression tests covering subtle/rotated/mixed/visibility
  SVG overlaps, ``visibility:hidden -> visibility:visible`` print pattern vs
  nested ``print-btn`` leak, locked static ``<style>``/``<script>`` stripping +
  thin range slider + ancestor ``opacity:0`` + exact checklist class tokens +
  offline local console spoof, and a complex multi-mechanic playthrough fixture
  (``<select>`` non-zero/non-empty defaults, slider+checkbox combo, multi-item
  decoy pairing, and narrow off-center ``target=73±1`` slider).
"""

from __future__ import annotations

import tempfile
import unittest
from pathlib import Path

from tests.e2e.harness import LocalStaticServer, PlaywrightTestCase, get_canvas_iframe
from tests.e2e.helpers import (
    assert_embed_mode,
    assert_locked_standalone,
    assert_no_horizontal_overflow,
    assert_no_svg_text_clipping,
    assert_no_svg_text_overlaps,
    assert_print_media_isolation,
    assert_rich_svg_stage,
    assert_touch_targets,
    audit_embed_mode,
    audit_horizontal_overflow,
    audit_locked_standalone,
    audit_print_media_isolation,
    audit_rich_svg_stage,
    audit_static_html_invariants,
    audit_touch_targets,
    find_svg_text_clipping,
    find_svg_text_overlaps,
    play_game_to_fail,
    play_game_to_pass,
    read_game_snapshot,
    trigger_realistic_mistake,
    verify_certificate_flow,
)

_FAVICON_LINK = (
    '<link rel="icon" href="data:image/svg+xml,'
    '%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 32%27%3E'
    '%3Crect width=%2732%27 height=%2732%27 rx=%276%27 fill=%27%23ED1A3B%27/%3E%3C/svg%3E">'
)

COMPLIANT_GAME_HTML = f"""<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>B1-K1-W1 — Compliant Selfcheck Fixture</title>
  {_FAVICON_LINK}
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    if (window.tailwind) {{
      window.tailwind.config = {{
        theme: {{ extend: {{ colors: {{ wpRed: '#ED1A3B', wpDark: '#1B1918', wpBg: '#F4F5F7' }} }} }}
      }};
    }}
  </script>
  <style>
    :root {{
      --wp-red: #ED1A3B;
      --wp-dark: #1B1918;
      --wp-bg: #F4F5F7;
      --wp-surface: #FFFFFF;
    }}
    * {{ box-sizing: border-box; }}
    html, body {{
      margin: 0;
      padding: 0;
      background: var(--wp-bg);
      color: var(--wp-dark);
      font-family: system-ui, -apple-system, sans-serif;
      overflow-x: hidden;
    }}
    header[data-wp-role="header"] {{
      background: var(--wp-dark);
      color: #FFFFFF;
      padding: 12px 16px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      border-bottom: 4px solid var(--wp-red);
    }}
    .brand-row {{
      display: flex;
      align-items: center;
      gap: 10px;
    }}
    .header-actions {{
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }}
    main.workspace {{
      max-width: 1240px;
      margin: 0 auto;
      padding: 16px;
      display: grid;
      grid-template-columns: minmax(0, 1.5fr) minmax(280px, 1fr);
      gap: 16px;
    }}
    @media (max-width: 900px) {{
      main.workspace {{
        grid-template-columns: minmax(0, 1fr);
      }}
    }}
    .card {{
      background: var(--wp-surface);
      border: 1px solid #D1D5DB;
      border-radius: 10px;
      padding: 14px;
    }}
    svg[data-testid="game-svg"] {{
      width: 100%;
      height: auto;
      display: block;
      border-radius: 8px;
      background: #FAF8F5;
    }}
    button, [role="button"] {{
      touch-action: manipulation;
      cursor: pointer;
    }}
    button {{
      min-width: 48px;
      min-height: 48px;
      padding: 10px 14px;
      border-radius: 8px;
      border: 1px solid #1B1918;
      background: #FFFFFF;
      color: #1B1918;
      font-size: 14px;
      font-weight: 600;
    }}
    button.primary {{
      background: var(--wp-red);
      color: #FFFFFF;
      border-color: var(--wp-red);
    }}
    button[aria-pressed="true"] {{
      outline: 3px solid var(--wp-red);
      background: #FEF2F2;
    }}
    button:disabled {{
      opacity: 0.5;
      cursor: not-allowed;
    }}
    .controls-grid {{
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 12px;
    }}
    .slider-wrap {{
      margin-top: 12px;
      padding: 10px;
      border: 1px solid #D1D5DB;
      border-radius: 8px;
      min-height: 54px;
    }}
    input[type="range"] {{
      width: 100%;
      min-height: 46px;
    }}
    .status-pill {{
      display: inline-block;
      padding: 4px 10px;
      border-radius: 999px;
      font-weight: 700;
      font-size: 13px;
      background: #FEE2E2;
      color: #991B1B;
    }}
    .status-pill.is-ok {{
      background: #DCFCE7;
      color: #15803D;
    }}
    ul[data-wp-role="checklist"] {{
      list-style: none;
      padding: 0;
      margin: 8px 0 0 0;
    }}
    ul[data-wp-role="checklist"] li {{
      padding: 6px 8px;
      border-bottom: 1px solid #E5E7EB;
      font-size: 14px;
    }}
    ul[data-wp-role="checklist"] li[data-done="true"] {{
      color: #15803D;
      font-weight: 600;
    }}
    [data-wp-role="feedback"] {{
      margin-top: 10px;
      padding: 10px 12px;
      border-radius: 8px;
      background: #F4F5F7;
      border-left: 4px solid var(--wp-dark);
      font-size: 14px;
      min-height: 48px;
    }}
    [data-wp-role="result-panel"] {{
      max-width: 820px;
      margin: 16px auto;
      padding: 16px;
    }}
    #wp-cert-printable {{
      background: #FFFFFF;
      border: 4px solid var(--wp-dark);
      border-top: 10px solid var(--wp-red);
      border-radius: 10px;
      padding: 24px;
      min-height: 240px;
    }}
    [data-wp-role="cert-error"] {{
      color: #B91C1C;
      font-weight: 600;
      margin-top: 8px;
    }}
    .hidden {{ display: none !important; }}
    footer.wp-hide-embed {{
      padding: 12px 16px;
      text-align: center;
      font-size: 13px;
      color: #4B5563;
      border-top: 1px solid #E5E7EB;
      margin-top: 16px;
    }}
    body.is-embed .wp-hide-embed {{
      display: none !important;
    }}
    @media print {{
      header[data-wp-role="header"],
      main.workspace,
      [data-wp-role="stage"],
      [data-wp-role="checklist"],
      [data-wp-role="feedback"],
      [data-wp-role="reset-btn"],
      [data-wp-role="mute-btn"],
      [data-wp-role="back-to-hub"],
      [data-wp-role="print-btn"],
      [data-wp-role="student-name-input"],
      [data-wp-role="student-class-input"],
      .no-print,
      footer,
      .wp-hide-embed {{
        display: none !important;
      }}
      #wp-cert-printable {{
        display: block !important;
        border: 2px solid #1B1918;
      }}
    }}
  </style>
</head>
<body>
  <header data-wp-role="header">
    <div class="brand-row">
      <svg width="36" height="36" viewBox="0 0 36 36" aria-label="MBO College Westpoort Logo">
        <rect width="36" height="36" rx="6" fill="#ED1A3B"></rect>
        <path d="M7 25 L12 11 L18 22 L24 11 L29 25" fill="none" stroke="#FFFFFF" stroke-width="3"></path>
      </svg>
      <div>
        <strong>MBO College Westpoort</strong> — B1-K1-W1 Richt werkplek in
      </div>
    </div>
    <div class="header-actions">
      <span data-wp-role="progress">0 / 5</span>
      <span data-wp-role="mistakes">Fouten: 0</span>
      <button type="button" data-wp-role="mute-btn" aria-pressed="false">Geluid aan</button>
      <button type="button" data-wp-role="reset-btn">Opnieuw</button>
    </div>
  </header>

  <main class="workspace">
    <section class="card" data-wp-role="stage">
      <svg data-testid="game-svg" viewBox="0 0 920 540" role="img" aria-label="Bouwplaats werkbank">
        <defs>
          <pattern id="woodGrain" width="24" height="24" patternUnits="userSpaceOnUse">
            <rect width="24" height="24" fill="#DEB887"></rect>
            <path d="M0 6 Q12 4 24 6 M0 16 Q12 18 24 16" stroke="#B8864B" stroke-width="1.2" fill="none"></path>
          </pattern>
          <linearGradient id="steelGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#9CA3AF"></stop>
            <stop offset="100%" stop-color="#4B5563"></stop>
          </linearGradient>
          <marker id="dimArrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" fill="#1B1918"></path>
          </marker>
        </defs>
        <rect x="20" y="20" width="880" height="500" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"></rect>
        <rect x="48" y="88" width="380" height="190" rx="8" fill="url(#woodGrain)" stroke="#92400E" stroke-width="2"></rect>
        <rect x="468" y="88" width="400" height="190" rx="8" fill="#E2E8F0" stroke="#475569" stroke-width="2"></rect>
        <line x1="48" y1="305" x2="868" y2="305" stroke="#1B1918" stroke-width="2" marker-end="url(#dimArrow)"></line>
        <circle cx="110" cy="180" r="24" fill="url(#steelGrad)"></circle>
        <circle cx="210" cy="180" r="24" fill="#ED1A3B"></circle>
        <polygon points="310,155 345,205 275,205" fill="#F59E0B" stroke="#1B1918" stroke-width="2"></polygon>
        <rect x="498" y="135" width="90" height="55" fill="#0EA5E9" rx="4"></rect>
        <rect x="612" y="135" width="90" height="55" fill="#10B981" rx="4"></rect>
        <rect x="726" y="135" width="90" height="55" fill="#6366F1" rx="4"></rect>
        <polyline points="60,470 180,435 300,470" fill="none" stroke="#1B1918" stroke-width="3"></polyline>
        <ellipse cx="760" cy="445" rx="60" ry="26" fill="#CBD5E1" stroke="#334155" stroke-width="2"></ellipse>
        <rect x="48" y="340" width="230" height="88" rx="8" fill="#DCFCE7" stroke="#15803D" stroke-width="2"></rect>
        <rect x="310" y="340" width="230" height="88" rx="8" fill="#FEF3C7" stroke="#B45309" stroke-width="2"></rect>
        <rect x="572" y="340" width="296" height="88" rx="8" fill="#FEE2E2" stroke="#B91C1C" stroke-width="2"></rect>
        <line x1="48" y1="70" x2="868" y2="70" stroke="#94A3B8" stroke-width="1.5"></line>

        <!-- Clean single-line, inline tspan, and stacked tspan labels (zero overlap, inside viewBox) -->
        <text x="48" y="54" font-size="18" font-weight="700" fill="#1B1918">
          Werkplek <tspan fill="#ED1A3B">B1-K1-W1</tspan> Overzicht
        </text>
        <text x="64" y="122" font-size="15" font-weight="600" fill="#1B1918">
          <tspan x="64" dy="0">Houtopslag op balken</tspan>
          <tspan x="64" dy="20">Droog onder dekzeil</tspan>
        </text>
        <text x="486" y="122" font-size="15" font-weight="600" fill="#1B1918">NEN 3140 Keuringstafel</text>

        <!-- Accessible SVG hotspots (>= 48px on Desktop/iPad) -->
        <g role="button" tabindex="0" aria-label="Zone Houtopslag op balken" data-wp-zone="good-zone">
          <rect x="48" y="340" width="230" height="88" rx="8" fill="transparent"></rect>
          <text x="64" y="390" font-size="15" font-weight="700" fill="#14532D">Zone A: Hout op balken</text>
        </g>
        <g role="button" tabindex="0" aria-label="Zone Modderige grond" data-wp-zone="bad-zone">
          <rect x="572" y="340" width="296" height="88" rx="8" fill="transparent"></rect>
          <text x="588" y="390" font-size="15" font-weight="700" fill="#7F1D1D">Zone C: Modder / Looppad</text>
        </g>
      </svg>

      <div class="controls-grid" id="game-controls">
        <button type="button" data-wp-action="step1-ok">1. Plaats kabelbrug op looppad</button>
        <button type="button" data-wp-action="step1-bad">Fout: Kabel los over looppad</button>
        <button type="button" data-wp-action="step2-ok">2. Keur verlopen NEN 3140 zaag af</button>
        <button type="button" data-wp-action="step3-ok">3. Monteer randbeveiliging steiger</button>
        <button type="button" data-wp-item="timber" aria-pressed="false">4. Selecteer vurenhout (stap 4)</button>
      </div>

      <div class="slider-wrap" id="level-panel">
        <label for="plumb-slider"><strong>5. Waterpas afstelling (doel 0 mm):</strong></label>
        <span id="plumb-readout" class="status-pill">-12 mm (Niet waterpas)</span>
        <input id="plumb-slider" type="range" min="-20" max="20" step="1" value="-12" aria-label="Waterpas afstelling">
        <div class="controls-grid">
          <button type="button" data-wp-action="confirm-plumb">Bevestig waterpas</button>
        </div>
      </div>
    </section>

    <aside class="card">
      <h2 style="margin-top:0;font-size:18px;">Opdrachten B1-K1-W1</h2>
      <ul data-wp-role="checklist">
        <li data-step-id="s1" data-done="false">1. Veilige stroomvoorziening met kabelbrug</li>
        <li data-step-id="s2" data-done="false">2. NEN 3140 machinekeuring uitvoeren</li>
        <li data-step-id="s3" data-done="false">3. Randbeveiliging aanbrengen (Arbo)</li>
        <li data-step-id="s4" data-done="false">4. Vurenhout op balken in Zone A opslaan</li>
        <li data-step-id="s5" data-done="false">5. Stelwerk waterpas afstellen binnen 1 mm</li>
      </ul>
      <div data-wp-role="feedback" aria-live="polite">
        Voer alle vijf stappen veilig uit volgens Arbo, VCA en NEN 3140.
      </div>
    </aside>
  </main>

  <section data-wp-role="result-panel" class="hidden">
    <div id="wp-cert-printable" data-wp-role="certificate" class="hidden">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
        <svg width="42" height="42" viewBox="0 0 36 36" aria-label="Westpoort Certificaat Logo">
          <rect width="36" height="36" rx="6" fill="#ED1A3B"></rect>
          <path d="M7 25 L12 11 L18 22 L24 11 L29 25" fill="none" stroke="#FFFFFF" stroke-width="3"></path>
        </svg>
        <div>
          <h2 style="margin:0;">Certificaat — MBO College Westpoort</h2>
          <p style="margin:2px 0 0 0;">KD Timmeren 2022 · B1-K1-W1 Richt werkplek in</p>
        </div>
      </div>
      <p>Deelnemer: <strong data-wp-role="cert-name-display">-</strong> (<span id="cert-class-display">-</span>)</p>
      <p>Score: <strong id="cert-score-display">100%</strong> · Datum: <span>6 december 2026</span></p>
      <p>Verificatiecode: <code data-wp-role="cert-code">WP-B1K1W1-261206-TEST</code></p>
      <div class="no-print" style="margin-top:14px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
        <input type="text" data-wp-role="student-name-input" placeholder="Voor- en achternaam" style="min-height:48px;padding:8px 12px;border:1px solid #1B1918;border-radius:6px;">
        <input type="text" data-wp-role="student-class-input" placeholder="Klas (optioneel)" style="min-height:48px;padding:8px 12px;border:1px solid #1B1918;border-radius:6px;">
        <button type="button" class="primary" data-wp-role="print-btn">Printen / Opslaan als PDF</button>
      </div>
      <div data-wp-role="cert-error" class="hidden" role="alert"></div>
    </div>

    <div data-wp-role="retry-panel" class="card hidden">
      <h2>Nog niet geslaagd (<span id="retry-score-display">0%</span>)</h2>
      <p>Je score ligt onder de 80%. Bekijk de verbeterpunten en probeer opnieuw:</p>
      <ul id="retry-mistakes-list"></ul>
      <button type="button" class="primary" id="retry-reset-btn">Opnieuw</button>
    </div>
  </section>

  <footer class="wp-hide-embed">
    MBO College Westpoort · ROC van Amsterdam · Kwalificatiedossier Timmeren (23331)
  </footer>

  <script>
    (() => {{
      const STORAGE_KEY = 'wp_kd_timmeren_2022_v1';
      let memStore = {{ studentName: '', studentClass: '', muted: false, games: {{}} }};

      function loadStore() {{
        try {{
          const raw = window.localStorage.getItem(STORAGE_KEY);
          if (raw) memStore = Object.assign(memStore, JSON.parse(raw));
        }} catch (_) {{}}
        return memStore;
      }}
      function saveStore() {{
        try {{
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memStore));
        }} catch (_) {{}}
      }}

      // Embed & iframe auto-detection
      const params = new URLSearchParams(window.location.search);
      let inIframe = false;
      try {{ inIframe = window.self !== window.top; }} catch (_) {{ inIframe = true; }}
      if (params.get('embed') === 'true' || params.get('embed') === '1' || inIframe) {{
        document.body.classList.add('is-embed');
      }}

      loadStore();
      const state = {{
        done: new Set(),
        mistakes: 0,
        mistakeLog: [],
        selectedTimber: false,
      }};

      const progressEl = document.querySelector('[data-wp-role="progress"]');
      const mistakesEl = document.querySelector('[data-wp-role="mistakes"]');
      const feedbackEl = document.querySelector('[data-wp-role="feedback"]');
      const resultPanel = document.querySelector('[data-wp-role="result-panel"]');
      const certEl = document.querySelector('#wp-cert-printable');
      const retryEl = document.querySelector('[data-wp-role="retry-panel"]');
      const nameInput = document.querySelector('[data-wp-role="student-name-input"]');
      const classInput = document.querySelector('[data-wp-role="student-class-input"]');
      const nameDisplay = document.querySelector('[data-wp-role="cert-name-display"]');
      const classDisplay = document.querySelector('#cert-class-display');
      const certError = document.querySelector('[data-wp-role="cert-error"]');
      const muteBtn = document.querySelector('[data-wp-role="mute-btn"]');
      const slider = document.querySelector('#plumb-slider');
      const readout = document.querySelector('#plumb-readout');

      function updateMuteUI() {{
        muteBtn.setAttribute('aria-pressed', memStore.muted ? 'true' : 'false');
        muteBtn.textContent = memStore.muted ? 'Geluid uit' : 'Geluid aan';
      }}
      updateMuteUI();
      muteBtn.addEventListener('click', () => {{
        memStore.muted = !memStore.muted;
        saveStore();
        updateMuteUI();
      }});

      function updateSliderReadout() {{
        const v = Number(slider.value);
        if (Math.abs(v) <= 1) {{
          readout.textContent = `${{v}} mm Waterpas — In norm`;
          readout.classList.add('is-ok');
          readout.setAttribute('data-status', 'ok');
        }} else {{
          readout.textContent = `${{v}} mm (Niet waterpas)`;
          readout.classList.remove('is-ok');
          readout.setAttribute('data-status', 'bad');
        }}
      }}
      slider.addEventListener('input', updateSliderReadout);
      slider.addEventListener('change', updateSliderReadout);
      updateSliderReadout();

      function syncUI() {{
        progressEl.textContent = `${{state.done.size}} / 5`;
        mistakesEl.textContent = `Fouten: ${{state.mistakes}}`;
        document.querySelectorAll('[data-wp-role="checklist"] li').forEach((li) => {{
          const isDone = state.done.has(li.getAttribute('data-step-id'));
          li.setAttribute('data-done', isDone ? 'true' : 'false');
        }});
        const btn1 = document.querySelector('[data-wp-action="step1-ok"]');
        const btn2 = document.querySelector('[data-wp-action="step2-ok"]');
        const btn3 = document.querySelector('[data-wp-action="step3-ok"]');
        const btn4 = document.querySelector('[data-wp-item="timber"]');
        const btn5 = document.querySelector('[data-wp-action="confirm-plumb"]');
        btn1.disabled = state.done.has('s1');
        btn2.disabled = state.done.has('s2');
        btn3.disabled = state.done.has('s3');
        btn4.disabled = state.done.has('s4');
        btn4.setAttribute('aria-pressed', state.selectedTimber ? 'true' : 'false');
        btn5.disabled = state.done.has('s5');
        slider.disabled = state.done.has('s5');

        if (state.done.size === 5) {{
          const score = Math.max(0, Math.round((5 / (5 + state.mistakes)) * 100));
          resultPanel.classList.remove('hidden');
          if (score >= 80) {{
            certEl.classList.remove('hidden');
            retryEl.classList.add('hidden');
            document.querySelector('#cert-score-display').textContent = `${{score}}%`;
            if (memStore.studentName) {{
              nameInput.value = memStore.studentName;
              nameDisplay.textContent = memStore.studentName;
            }}
          }} else {{
            certEl.classList.add('hidden');
            retryEl.classList.remove('hidden');
            document.querySelector('#retry-score-display').textContent = `${{score}}%`;
            const ul = document.querySelector('#retry-mistakes-list');
            ul.innerHTML = state.mistakeLog.map((m) => `<li>${{m}}</li>`).join('');
          }}
        }} else {{
          resultPanel.classList.add('hidden');
          certEl.classList.add('hidden');
          retryEl.classList.add('hidden');
        }}
      }}

      function completeStep(id, msg) {{
        state.done.add(id);
        state.selectedTimber = false;
        feedbackEl.textContent = msg;
        syncUI();
      }}

      function recordMistake(msg) {{
        state.mistakes += 1;
        state.mistakeLog.push(msg);
        feedbackEl.textContent = msg;
        syncUI();
      }}

      document.querySelector('[data-wp-action="step1-ok"]').addEventListener('click', () =>
        completeStep('s1', 'Goed: kabelbrug voorkomt struikelgevaar en kabelbeschadiging (Arbo/VCA).')
      );
      document.querySelector('[data-wp-action="step1-bad"]').addEventListener('click', () =>
        recordMistake('Onveilig volgens Arbo/VCA: losse stroomkabels over een looppad veroorzaken struikelgevaar.')
      );
      document.querySelector('[data-wp-action="step2-ok"]').addEventListener('click', () =>
        completeStep('s2', 'Goed: gereedschap met verlopen NEN 3140 keuring direct buiten gebruik stellen.')
      );
      document.querySelector('[data-wp-action="step3-ok"]').addEventListener('click', () =>
        completeStep('s3', 'Goed: randbeveiliging voorkomt valgevaar vanaf 2,5 meter (Arbo).')
      );
      document.querySelector('[data-wp-item="timber"]').addEventListener('click', () => {{
        state.selectedTimber = !state.selectedTimber;
        feedbackEl.textContent = state.selectedTimber
          ? 'Vurenhout geselecteerd: kies nu de juiste opslagzone op de bouwplaats.'
          : 'Selectie geannuleerd.';
        syncUI();
      }});
      document.querySelector('[data-wp-zone="good-zone"]').addEventListener('click', () => {{
        if (state.done.has('s4')) return;
        if (!state.selectedTimber) {{
          recordMistake('Selecteer eerst het vurenhout voordat je een opslagzone kiest volgens werkplekinstructie.');
          return;
        }}
        completeStep('s4', 'Goed: hout op balken onder dekzeil blijft droog en maatvast.');
      }});
      document.querySelector('[data-wp-zone="bad-zone"]').addEventListener('click', () => {{
        recordMistake('Fout volgens VCA/materiaalzorg: hout in de modder of op een looppad raakt beschadigd en blokkeert vluchtwegen.');
      }});
      document.querySelector('[data-wp-action="confirm-plumb"]').addEventListener('click', () => {{
        const v = Number(slider.value);
        if (Math.abs(v) <= 1) {{
          completeStep('s5', 'Goed: profiel staat waterpas binnen de maattolerantie van 1 mm/m.');
        }} else {{
          recordMistake('Onjuist: stel de waterpas eerst bij tot binnen 1 mm/m voordat je bevestigt.');
        }}
      }});

      function resetAll() {{
        state.done.clear();
        state.mistakes = 0;
        state.mistakeLog = [];
        state.selectedTimber = false;
        slider.value = '-12';
        updateSliderReadout();
        certError.classList.add('hidden');
        certError.textContent = '';
        feedbackEl.textContent = 'Voer alle vijf stappen veilig uit volgens Arbo, VCA en NEN 3140.';
        syncUI();
      }}

      document.querySelector('[data-wp-role="reset-btn"]').addEventListener('click', resetAll);
      document.querySelector('#retry-reset-btn').addEventListener('click', resetAll);

      nameInput.addEventListener('input', () => {{
        const val = nameInput.value.trim();
        nameDisplay.textContent = val || '-';
        if (val) {{
          certError.classList.add('hidden');
          certError.textContent = '';
        }}
      }});
      classInput.addEventListener('input', () => {{
        classDisplay.textContent = classInput.value.trim() || '-';
      }});
      document.querySelector('[data-wp-role="print-btn"]').addEventListener('click', () => {{
        const val = nameInput.value.trim();
        if (!val) {{
          certError.textContent = 'Vul eerst je volledige naam in om het certificaat te printen.';
          certError.classList.remove('hidden');
          nameInput.focus();
          return;
        }}
        certError.classList.add('hidden');
        certError.textContent = '';
        nameDisplay.textContent = val;
        classDisplay.textContent = classInput.value.trim() || '-';
        memStore.studentName = val;
        saveStore();
        window.print();
      }});

      syncUI();
    }})();
  </script>
</body>
</html>
"""

BROKEN_SVG_OVERLAP_HTML = f"""<!DOCTYPE html>
<html lang="nl">
<head><meta charset="utf-8"><title>Broken SVG Overlap</title>{_FAVICON_LINK}</head>
<body>
  <svg data-testid="game-svg" viewBox="0 0 600 300" width="600" height="300">
    <text x="40" y="80" font-size="18">Label Een Bouwplaats</text>
    <text x="45" y="83" font-size="18">Label Twee Overlapt</text>
    <text x="40" y="180" font-size="16">
      <tspan x="40" dy="0">Regel Een Crushed</tspan>
      <tspan x="40" dy="4">Regel Twee Crushed</tspan>
    </text>
  </svg>
</body>
</html>
"""

BROKEN_SVG_CLIPPED_HTML = f"""<!DOCTYPE html>
<html lang="nl">
<head><meta charset="utf-8"><title>Broken SVG Clipped</title>{_FAVICON_LINK}</head>
<body>
  <svg data-testid="game-svg" viewBox="0 0 920 540" width="600" height="352" style="overflow:hidden;">
    <text x="880" y="100" font-size="22">Rechts Afgekapt Label</text>
    <text x="-40" y="200" font-size="22">Links Afgekapt</text>
  </svg>
</body>
</html>
"""

BROKEN_CONSOLE_PAGE_ERROR_HTML = f"""<!DOCTYPE html>
<html lang="nl">
<head><meta charset="utf-8"><title>Broken Console & PageError</title>{_FAVICON_LINK}</head>
<body>
  <p>Broken Runtime</p>
  <script>
    console.error('E2E_FORCED_CONSOLE_ERR');
    nonExistentFunctionCall();
  </script>
</body>
</html>
"""

BROKEN_HORIZONTAL_OVERFLOW_HTML = f"""<!DOCTYPE html>
<html lang="nl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Broken Overflow</title>{_FAVICON_LINK}</head>
<body>
  <div style="width:1800px;height:120px;background:#ED1A3B;color:#fff;">Te breed blok</div>
</body>
</html>
"""

BROKEN_SMALL_TOUCH_TARGET_HTML = f"""<!DOCTYPE html>
<html lang="nl">
<head><meta charset="utf-8"><title>Broken Touch Target</title>{_FAVICON_LINK}</head>
<body>
  <button type="button" style="width:24px;height:24px;padding:0;font-size:10px;">X</button>
</body>
</html>
"""

BROKEN_EMBED_NOT_HIDDEN_HTML = f"""<!DOCTYPE html>
<html lang="nl">
<head><meta charset="utf-8"><title>Broken Embed</title>{_FAVICON_LINK}</head>
<body>
  <main data-wp-role="stage"><p>Stage</p></main>
  <footer class="wp-hide-embed" style="display:block;height:48px;">Zichtbare footer ondanks embed</footer>
</body>
</html>
"""

BROKEN_LOCKED_ESCAPE_LINK_HTML = f"""<!DOCTYPE html>
<html lang="nl">
<head><meta charset="utf-8"><title>Broken Locked Escape</title>{_FAVICON_LINK}</head>
<body>
  <a href="index.html">Terug naar overzicht</a>
  <button type="button" data-wp-role="back-to-hub">Terug</button>
</body>
</html>
"""

BROKEN_PRINT_ISOLATION_HTML = f"""<!DOCTYPE html>
<html lang="nl">
<head><meta charset="utf-8"><title>Broken Print Isolation</title>{_FAVICON_LINK}</head>
<body>
  <header data-wp-role="header" style="height:50px;">Header blijft zichtbaar bij print</header>
  <section data-wp-role="stage" style="height:180px;">Stage blijft zichtbaar bij print</section>
  <div id="wp-cert-printable" data-wp-role="certificate" style="width:500px;height:260px;">
    <svg width="32" height="32" viewBox="0 0 32 32"><rect width="32" height="32" fill="#ED1A3B"/></svg>
    <span data-wp-role="cert-name-display">Jan</span>
    <span data-wp-role="cert-code">WP-B1K1W1-261206-AAAA</span>
  </div>
</body>
</html>
"""

BROKEN_PLACEHOLDER_SVG_HTML = f"""<!DOCTYPE html>
<html lang="nl">
<head><meta charset="utf-8"><title>Broken Placeholder SVG</title>{_FAVICON_LINK}</head>
<body>
  <svg data-testid="game-svg" viewBox="0 0 120 80" width="120" height="80">
    <rect x="0" y="0" width="120" height="80" fill="#CCCCCC"></rect>
  </svg>
</body>
</html>
"""

BROKEN_CERT_NAME_VALIDATION_HTML = f"""<!DOCTYPE html>
<html lang="nl">
<head><meta charset="utf-8"><title>Broken Cert Validation</title>{_FAVICON_LINK}</head>
<body>
  <div id="wp-cert-printable" data-wp-role="certificate" style="width:500px;height:250px;">
    <svg width="32" height="32" viewBox="0 0 32 32"><rect width="32" height="32" fill="#ED1A3B"/></svg>
    <span data-wp-role="cert-name-display">-</span>
    <span data-wp-role="cert-code">WP-B1K1W1-261206-TEST</span>
    <span>6 december 2026</span>
    <input type="text" data-wp-role="student-name-input" value="">
    <button type="button" data-wp-role="print-btn" onclick="window.print()">Print</button>
    <div data-wp-role="cert-error"></div>
  </div>
</body>
</html>
"""

BROKEN_OFFLINE_UNGUARDED_TAILWIND_HTML = f"""<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="utf-8">
  <title>Broken Offline Tailwind</title>
  {_FAVICON_LINK}
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {{ theme: {{ extend: {{}} }} }};
  </script>
</head>
<body><p>Unguarded tailwind.config</p></body>
</html>
"""


REGRESSION_SVG_OVERLAPS_HTML = f"""<!DOCTYPE html>
<html lang="nl">
<head><meta charset="utf-8"><title>Regression SVG Overlaps</title>{_FAVICON_LINK}</head>
<body>
  <!-- 1. Subtle 5px overlap on 24px font separate <text> -->
  <svg data-testid="subtle-sep" viewBox="0 0 600 140" width="600" height="140">
    <text x="40" y="60" font-size="24">Koptekst Een</text>
    <text x="40" y="82" font-size="24">Koptekst Twee</text>
  </svg>
  <!-- 2. Rotated 90 deg separate <text> colliding by ~15x20px -->
  <svg data-testid="rot90-sep" viewBox="0 0 300 420" width="300" height="420">
    <text x="120" y="20" font-size="16" transform="rotate(90 120 20)">Eerste Verticale Lang Label</text>
    <text x="122" y="195" font-size="16" transform="rotate(90 122 195)">Tweede Verticale Lang Label</text>
  </svg>
  <!-- 3. Mixed direct-text + crushed <tspan dy="3"> -->
  <svg data-testid="mixed-crushed" viewBox="0 0 600 140" width="600" height="140">
    <text x="50" y="70" font-size="16">Regel Een Direct<tspan x="50" dy="3">Regel Twee Crushed Mixed</tspan></text>
  </svg>
  <!-- 4. visibility:visible override inside visibility:hidden group -->
  <svg data-testid="vis-override" viewBox="0 0 600 140" width="600" height="140">
    <text x="60" y="70" font-size="18">Zichtbaar Label 1</text>
    <g style="visibility:hidden">
      <text x="60" y="70" font-size="18" style="visibility:visible">Zichtbaar Door Override</text>
    </g>
  </svg>
  <!-- 5. Clean parallel 45 deg labels spaced cleanly apart (must NOT false-positive!) -->
  <svg data-testid="rot45-clean" viewBox="0 0 400 260" width="400" height="260">
    <text x="60" y="40" font-size="15" transform="rotate(45 60 40)">Diagonaal Schoor A</text>
    <text x="130" y="40" font-size="15" transform="rotate(45 130 40)">Diagonaal Schoor B</text>
  </svg>
</body>
</html>
"""

REGRESSION_PRINT_VISIBILITY_OK_HTML = f"""<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="utf-8"><title>Visibility Print Pattern OK</title>{_FAVICON_LINK}
  <style>
    @media print {{
      body * {{ visibility: hidden; }}
      #wp-cert-printable, #wp-cert-printable * {{ visibility: visible; }}
      #wp-cert-printable .no-print,
      #wp-cert-printable [data-wp-role="print-btn"],
      #wp-cert-printable [data-wp-role="student-name-input"],
      #wp-cert-printable [data-wp-role="student-class-input"] {{ display: none !important; }}
    }}
  </style>
</head>
<body>
  <header data-wp-role="header" style="height:50px;">Header</header>
  <section data-wp-role="stage" style="height:180px;">Stage</section>
  <div id="wp-cert-printable" data-wp-role="certificate" style="width:520px;height:280px;">
    <svg width="36" height="36" viewBox="0 0 36 36"><rect width="36" height="36" fill="#ED1A3B"/></svg>
    <span data-wp-role="cert-name-display">Jan de Timmerman</span>
    <span data-wp-role="cert-code">WP-B1K1W1-261206-VIS1</span>
    <div class="no-print">
      <input type="text" data-wp-role="student-name-input" value="Jan de Timmerman">
      <button type="button" data-wp-role="print-btn">Printen</button>
    </div>
  </div>
</body>
</html>
"""

REGRESSION_PRINT_NESTED_BTN_LEAK_HTML = f"""<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="utf-8"><title>Nested Print Btn Leak</title>{_FAVICON_LINK}
  <style>
    @media print {{
      header, [data-wp-role="stage"] {{ display: none !important; }}
    }}
  </style>
</head>
<body>
  <header data-wp-role="header" style="height:50px;">Header</header>
  <section data-wp-role="stage" style="height:180px;">Stage</section>
  <div id="wp-cert-printable" data-wp-role="certificate" style="width:520px;height:280px;">
    <svg width="36" height="36" viewBox="0 0 36 36"><rect width="36" height="36" fill="#ED1A3B"/></svg>
    <span data-wp-role="cert-name-display">Jan de Timmerman</span>
    <span data-wp-role="cert-code">WP-B1K1W1-261206-LEAK</span>
    <button type="button" data-wp-role="print-btn" style="width:120px;height:44px;">Printen</button>
  </div>
</body>
</html>
"""

REGRESSION_MISC_CHECKS_HTML = f"""<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="utf-8"><title>Misc Regression Checks</title>{_FAVICON_LINK}
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body>
  <div style="height:70px;display:flex;flex-direction:column;justify-content:center;">
    <label for="thin-range">Dunne schuif</label>
    <input id="thin-range" type="range" min="0" max="100" value="50" style="width:200px;height:14px;">
  </div>
  <div style="opacity:0;">
    <svg data-testid="game-svg" viewBox="0 0 920 540" width="600" height="352">
      <defs><linearGradient id="g1"><stop offset="0%" stop-color="#ED1A3B"/></linearGradient></defs>
      <rect x="10" y="10" width="900" height="520" fill="url(#g1)"/>
      <circle cx="100" cy="100" r="30" fill="#1B1918"/>
      <line x1="20" y1="20" x2="200" y2="200" stroke="#F4F5F7"/>
      <rect x="200" y="20" width="40" height="40" fill="#10B981"/>
      <rect x="260" y="20" width="40" height="40" fill="#0EA5E9"/>
      <rect x="320" y="20" width="40" height="40" fill="#F59E0B"/>
      <rect x="380" y="20" width="40" height="40" fill="#6366F1"/>
      <rect x="440" y="20" width="40" height="40" fill="#EC4899"/>
      <rect x="500" y="20" width="40" height="40" fill="#14B8A6"/>
      <rect x="560" y="20" width="40" height="40" fill="#84CC16"/>
      <rect x="620" y="20" width="40" height="40" fill="#EF4444"/>
      <rect x="680" y="20" width="40" height="40" fill="#3B82F6"/>
      <rect x="740" y="20" width="40" height="40" fill="#8B5CF6"/>
      <rect x="800" y="20" width="40" height="40" fill="#F97316"/>
      <circle cx="300" cy="300" r="40" fill="#22C55E"/>
    </svg>
  </div>
  <ul data-wp-role="checklist">
    <li class="step-incomplete unchecked not-done">Stap 1 niet af</li>
    <li class="undone uncompleted">Stap 2 niet af</li>
  </ul>
  <span data-wp-role="mistakes">Fouten: 0</span>
  <div data-wp-role="feedback">Klaar</div>
  <script>
    console.error('APP_CRASH: ERR_INTERNET_DISCONNECTED in local fetch handler');
  </script>
</body>
</html>
"""

REGRESSION_COMPLEX_PLAYTHROUGH_HTML = f"""<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>B1-K1-W5 — Complex Playthrough Regression</title>
  {_FAVICON_LINK}
  <style>
    body {{ font-family: system-ui, sans-serif; margin: 16px; background: #F4F5F7; color: #1B1918; }}
    .hidden {{ display: none !important; }}
    button, select, input {{ min-height: 46px; font-size: 14px; margin: 4px; }}
    .panel {{ background: #FFF; padding: 14px; border-radius: 8px; border: 1px solid #D1D5DB; margin-bottom: 12px; }}
    .status.is-ok {{ color: #15803D; font-weight: 700; }}
    button[aria-pressed="true"] {{ outline: 3px solid #ED1A3B; }}
  </style>
</head>
<body>
  <header data-wp-role="header">
    <span data-wp-role="progress">0 / 5</span>
    <span data-wp-role="mistakes">Fouten: 0</span>
    <button type="button" data-wp-role="reset-btn">Opnieuw</button>
  </header>
  <main data-wp-role="stage">
    <!-- Phase 1: Select starting on non-empty wrong option (no empty placeholder) -->
    <div id="phase1" class="panel">
      <label for="norm-sel">Kies keuringsnorm:</label>
      <select id="norm-sel" aria-label="Keuringsnorm">
        <option value="wrong" selected>Verkeerde norm</option>
        <option value="nen3140">NEN 3140</option>
      </select>
      <button type="button" id="btn-p1">Controleer norm</button>
    </div>
    <!-- Phase 2: Select with empty placeholder, non-last winning option, checkbox, and disabled-until-selected submit -->
    <div id="phase2" class="panel hidden">
      <label for="wood-sel">Kies houtkwaliteit:</label>
      <select id="wood-sel" aria-label="Houtkwaliteit">
        <option value="">-- Kies --</option>
        <option value="wrong_vuren">Vuren met grote knoest</option>
        <option value="fsc_vuren">FSC Vuren C18 zonder knoest</option>
        <option value="wrong_spaanplaat">Onbehandeld spaanplaat</option>
      </select>
      <label><input type="checkbox" id="cb-pbm"> PBM gecontroleerd</label>
      <button type="button" id="btn-p2" disabled>Controleer materiaal</button>
    </div>
    <!-- Phase 3: Slider + Checkbox on the SAME step (B1-K1-W5 saw table) -->
    <div id="phase3" class="panel hidden">
      <label for="saw-slider">Zaagbladhoogte (+5 mm boven hout):</label>
      <span id="saw-readout" class="status">0 mm</span>
      <input id="saw-slider" type="range" min="0" max="20" step="1" value="0" aria-label="Zaagbladhoogte">
      <label><input type="checkbox" id="cb-riving"> Spouwmes geplaatst</label>
      <button type="button" id="btn-p3">Start zagen</button>
    </div>
    <!-- Phase 4: Multi-item two-click pairing with decoy source item -->
    <div id="phase4" class="panel hidden">
      <button type="button" id="item-decoy" aria-pressed="false">Afvalhout (decoy)</button>
      <button type="button" id="item-timber" aria-pressed="false">Vurenhout op maat</button>
      <button type="button" id="zone-bad">Zone modder</button>
      <button type="button" id="zone-good">Zone op balken</button>
    </div>
    <!-- Phase 5: Narrow off-center slider (min=0, max=100, target=73+-1) -->
    <div id="phase5" class="panel hidden">
      <label for="laser-slider">Laserhoogte peilmaat:</label>
      <span id="laser-readout" class="status">10 cm</span>
      <input id="laser-slider" type="range" min="0" max="100" step="1" value="10" aria-label="Laserhoogte">
      <button type="button" id="btn-p5">Bevestig peilmaat</button>
    </div>
  </main>
  <aside>
    <ul data-wp-role="checklist">
      <li data-step-id="p1" data-done="false">1. Norm kiezen</li>
      <li data-step-id="p2" data-done="false">2. Materiaal + PBM</li>
      <li data-step-id="p3" data-done="false">3. Zaagtafel instellen</li>
      <li data-step-id="p4" data-done="false">4. Hout opslaan</li>
      <li data-step-id="p5" data-done="false">5. Peilmaat 73 cm</li>
    </ul>
    <div data-wp-role="feedback" aria-live="polite">Start de complexe oefening.</div>
  </aside>
  <section data-wp-role="result-panel" class="hidden">
    <div id="wp-cert-printable" data-wp-role="certificate" class="hidden">
      <svg width="32" height="32" viewBox="0 0 32 32"><rect width="32" height="32" fill="#ED1A3B"/></svg>
      <span data-wp-role="cert-name-display">-</span>
      <span data-wp-role="cert-code">WP-B1K1W5-261206-CPLX</span>
      <span>6 december 2026</span>
      <input type="text" data-wp-role="student-name-input">
      <button type="button" data-wp-role="print-btn">Printen</button>
    </div>
    <div data-wp-role="retry-panel" class="hidden">
      <p>Score onder 80%. Probeer opnieuw met minder fouten.</p>
      <button type="button" id="retry-btn">Opnieuw</button>
    </div>
  </section>
  <script>
    (() => {{
      let phase = 1, mistakes = 0, selectedItem = null;
      const done = new Set();
      const progEl = document.querySelector('[data-wp-role="progress"]');
      const misEl = document.querySelector('[data-wp-role="mistakes"]');
      const fbEl = document.querySelector('[data-wp-role="feedback"]');
      const resEl = document.querySelector('[data-wp-role="result-panel"]');
      const certEl = document.querySelector('#wp-cert-printable');
      const retryEl = document.querySelector('[data-wp-role="retry-panel"]');
      const woodSel = document.querySelector('#wood-sel');
      const btnP2 = document.querySelector('#btn-p2');
      const sawSlider = document.querySelector('#saw-slider');
      const sawReadout = document.querySelector('#saw-readout');
      const laserSlider = document.querySelector('#laser-slider');
      const laserReadout = document.querySelector('#laser-readout');

      function updateWoodSubmit() {{
        btnP2.disabled = !woodSel.value;
      }}
      woodSel.addEventListener('change', updateWoodSubmit);

      function updateSaw() {{
        const v = Number(sawSlider.value);
        const ok = Math.abs(v - 5) <= 1;
        sawReadout.textContent = ok ? `${{v}} mm (+5 mm Veilig in norm)` : `${{v}} mm`;
        sawReadout.classList.toggle('is-ok', ok);
        sawReadout.setAttribute('data-status', ok ? 'ok' : 'bad');
      }}
      function updateLaser() {{
        const v = Number(laserSlider.value);
        const ok = Math.abs(v - 73) <= 1;
        laserReadout.textContent = ok ? `${{v}} cm (In norm)` : `${{v}} cm`;
        laserReadout.classList.toggle('is-ok', ok);
        laserReadout.setAttribute('data-status', ok ? 'ok' : 'bad');
      }}
      sawSlider.addEventListener('input', updateSaw);
      laserSlider.addEventListener('input', updateLaser);

      function sync() {{
        progEl.textContent = `${{done.size}} / 5`;
        misEl.textContent = `Fouten: ${{mistakes}}`;
        document.querySelectorAll('[data-wp-role="checklist"] li').forEach((li) => {{
          li.setAttribute('data-done', done.has(li.getAttribute('data-step-id')) ? 'true' : 'false');
        }});
        for (let i = 1; i <= 5; i++) {{
          document.querySelector('#phase' + i).classList.toggle('hidden', phase !== i);
        }}
        document.querySelector('#item-decoy').setAttribute('aria-pressed', selectedItem === 'decoy' ? 'true' : 'false');
        document.querySelector('#item-timber').setAttribute('aria-pressed', selectedItem === 'timber' ? 'true' : 'false');
        if (done.size === 5) {{
          const score = Math.max(0, Math.round((5 / (5 + mistakes)) * 100));
          resEl.classList.remove('hidden');
          certEl.classList.toggle('hidden', score < 80);
          retryEl.classList.toggle('hidden', score >= 80);
        }} else {{
          resEl.classList.add('hidden');
          certEl.classList.add('hidden');
          retryEl.classList.add('hidden');
        }}
      }}
      function mistake(msg) {{ mistakes += 1; fbEl.textContent = msg; sync(); }}
      function advance(id, msg) {{ done.add(id); phase += 1; selectedItem = null; fbEl.textContent = msg; sync(); }}

      document.querySelector('#btn-p1').addEventListener('click', () => {{
        if (document.querySelector('#norm-sel').value === 'nen3140') advance('p1', 'Goed: NEN 3140 gekozen.');
        else mistake('Fout (NEN 3140): Kies de juiste keuringsnorm voor elektrisch handgereedschap.');
      }});
      document.querySelector('#btn-p2').addEventListener('click', () => {{
        if (document.querySelector('#wood-sel').value === 'fsc_vuren' && document.querySelector('#cb-pbm').checked)
          advance('p2', 'Goed: FSC vuren en PBM gecontroleerd.');
        else mistake('Fout (Materiaal/Arbo): Kies FSC Vuren C18 en vink PBM aan.');
      }});
      document.querySelector('#btn-p3').addEventListener('click', () => {{
        if (Math.abs(Number(sawSlider.value) - 5) <= 1 && document.querySelector('#cb-riving').checked)
          advance('p3', 'Goed: zaagblad op +5 mm en spouwmes geplaatst.');
        else mistake('Fout (Machineveiligheid): Stel zaagblad op +5 mm én plaats het spouwmes.');
      }});
      document.querySelector('#item-decoy').addEventListener('click', () => {{ selectedItem = 'decoy'; sync(); }});
      document.querySelector('#item-timber').addEventListener('click', () => {{ selectedItem = 'timber'; sync(); }});
      document.querySelector('#zone-bad').addEventListener('click', () => mistake('Fout: leg hout nooit in de modder.'));
      document.querySelector('#zone-good').addEventListener('click', () => {{
        if (selectedItem === 'timber') advance('p4', 'Goed: vurenhout ligt droog op balken.');
        else mistake('Fout: selecteer eerst het juiste vurenhout voordat je de opslagzone kiest.');
      }});
      document.querySelector('#btn-p5').addEventListener('click', () => {{
        if (Math.abs(Number(laserSlider.value) - 73) <= 1) advance('p5', 'Goed: peilmaat staat op 73 cm.');
        else mistake('Fout (Maatvoering): Zet de laserhoogte op 73 cm binnen 1 cm tolerantie.');
      }});

      function resetAll() {{
        phase = 1; mistakes = 0; selectedItem = null; done.clear();
        document.querySelector('#norm-sel').value = 'wrong';
        woodSel.value = ''; updateWoodSubmit();
        document.querySelector('#cb-pbm').checked = false;
        sawSlider.value = '0'; updateSaw();
        document.querySelector('#cb-riving').checked = false;
        laserSlider.value = '10'; updateLaser();
        fbEl.textContent = 'Start de complexe oefening.';
        sync();
      }}
      document.querySelector('[data-wp-role="reset-btn"]').addEventListener('click', resetAll);
      document.querySelector('#retry-btn').addEventListener('click', resetAll);
      updateWoodSubmit(); updateSaw(); updateLaser(); sync();
    }})();
  </script>
</body>
</html>
"""


class TestHarnessSelfCheck(PlaywrightTestCase):
    """24 self-contained tests verifying all positive, negative, and regression harness capabilities."""

    _tmp_dir_obj: tempfile.TemporaryDirectory[str]
    _fixture_dir: Path
    _server: LocalStaticServer

    @classmethod
    def setUpClass(cls) -> None:
        super().setUpClass()
        cls._tmp_dir_obj = tempfile.TemporaryDirectory(prefix="kd_e2e_selfcheck_")
        cls._fixture_dir = Path(cls._tmp_dir_obj.name)

        fixtures = {
            "compliant_game.html": COMPLIANT_GAME_HTML,
            "broken_svg_overlap.html": BROKEN_SVG_OVERLAP_HTML,
            "broken_svg_clipped.html": BROKEN_SVG_CLIPPED_HTML,
            "broken_console_page_error.html": BROKEN_CONSOLE_PAGE_ERROR_HTML,
            "broken_horizontal_overflow.html": BROKEN_HORIZONTAL_OVERFLOW_HTML,
            "broken_small_touch_target.html": BROKEN_SMALL_TOUCH_TARGET_HTML,
            "broken_embed_not_hidden.html": BROKEN_EMBED_NOT_HIDDEN_HTML,
            "broken_locked_escape_link.html": BROKEN_LOCKED_ESCAPE_LINK_HTML,
            "broken_print_isolation.html": BROKEN_PRINT_ISOLATION_HTML,
            "broken_placeholder_svg.html": BROKEN_PLACEHOLDER_SVG_HTML,
            "broken_cert_name_validation.html": BROKEN_CERT_NAME_VALIDATION_HTML,
            "broken_offline_unguarded_tailwind.html": BROKEN_OFFLINE_UNGUARDED_TAILWIND_HTML,
            "regression_svg_overlaps.html": REGRESSION_SVG_OVERLAPS_HTML,
            "regression_print_visibility_ok.html": REGRESSION_PRINT_VISIBILITY_OK_HTML,
            "regression_print_nested_btn_leak.html": REGRESSION_PRINT_NESTED_BTN_LEAK_HTML,
            "regression_misc_checks.html": REGRESSION_MISC_CHECKS_HTML,
            "regression_complex_playthrough.html": REGRESSION_COMPLEX_PLAYTHROUGH_HTML,
        }
        for fname, content in fixtures.items():
            (cls._fixture_dir / fname).write_text(content, encoding="utf-8")

        cls._server = LocalStaticServer(cls._fixture_dir).start()

    @classmethod
    def tearDownClass(cls) -> None:
        try:
            cls._server.stop()
        finally:
            cls._tmp_dir_obj.cleanup()
        super().tearDownClass()

    # ------------------------------------------------------------------
    # 9 Positive Tests
    # ------------------------------------------------------------------

    def test_positive_geometry_and_zero_errors_all_viewports(self) -> None:
        static_res = audit_static_html_invariants(
            self._fixture_dir / "compliant_game.html",
            is_locked=True,
            expected_code="B1-K1-W1",
        )
        self.assertTrue(static_res["passed"], static_res["reasons"])

        for vp_name in ("desktop", "ipad", "mobile"):
            session = self.open_page(viewport=vp_name)
            self.goto_and_wait(session, self._server.url_for("compliant_game.html"))
            session.assert_no_errors()
            assert_no_horizontal_overflow(session.page)
            assert_no_svg_text_overlaps(session.page)
            assert_no_svg_text_clipping(session.page)
            svg_min = 28.0 if vp_name == "mobile" else 43.5
            assert_touch_targets(session.page, min_size_px=43.5, min_svg_hotspot_px=svg_min)
            assert_rich_svg_stage(session.page, min_primitives=15, min_defs=1)

    def test_positive_embed_query_and_canvas_iframe_auto_detect(self) -> None:
        # Normal non-embed mode
        s_norm = self.open_page(viewport="desktop")
        self.goto_and_wait(s_norm, self._server.url_for("compliant_game.html"))
        s_norm.assert_no_errors()
        assert_embed_mode(s_norm.page, expect_embed=False)

        # ?embed=true and ?embed=1
        for query in ("embed=true", "embed=1"):
            s_emb = self.open_page(viewport="ipad")
            self.goto_and_wait(s_emb, self._server.url_for("compliant_game.html", query))
            s_emb.assert_no_errors()
            assert_embed_mode(s_emb.page, expect_embed=True)

        # Virtual /__canvas_host__ iframe WITHOUT ?embed query param
        s_iframe = self.open_page(viewport="desktop")
        host_url = self._server.canvas_host_url("/compliant_game.html")
        self.goto_and_wait(s_iframe, host_url)
        s_iframe.assert_no_errors()
        target_frame = get_canvas_iframe(s_iframe.page)
        assert_embed_mode(target_frame, expect_embed=True)

    def test_positive_locked_standalone_isolation(self) -> None:
        session = self.open_page(viewport="desktop")
        self.goto_and_wait(session, self._server.url_for("compliant_game.html"))
        session.assert_no_errors()
        assert_locked_standalone(session.page)

    def test_positive_offline_cdn_abort_resilience(self) -> None:
        session = self.open_page(viewport="desktop", offline=True)
        self.goto_and_wait(session, self._server.url_for("compliant_game.html"))
        self.assertTrue(
            any("cdn.tailwindcss.com" in u for u in session.aborted_external_urls),
            f"Expected Tailwind CDN abort, got {session.aborted_external_urls}",
        )
        session.assert_no_errors()
        assert_no_horizontal_overflow(session.page)
        assert_rich_svg_stage(session.page)

    def test_positive_localstorage_security_error_fallback(self) -> None:
        session = self.open_page(viewport="desktop", block_local_storage=True)
        self.goto_and_wait(session, self._server.url_for("compliant_game.html"))
        session.assert_no_errors()
        session.page.locator('[data-wp-role="mute-btn"]').click()
        session.page.locator('[data-wp-action="step1-ok"]').click()
        session.page.locator('[data-wp-role="reset-btn"]').click()
        session.assert_no_errors()

    def test_positive_file_protocol_standalone(self) -> None:
        session = self.open_page(viewport="desktop")
        file_url = (self._fixture_dir / "compliant_game.html").resolve().as_uri()
        self.goto_and_wait(session, file_url)
        session.assert_no_errors()
        assert_rich_svg_stage(session.page)
        assert_locked_standalone(session.page)

    def test_positive_happy_path_certificate_validation_and_print_isolation(self) -> None:
        session = self.open_page(viewport="desktop", add_print_spy=True)
        self.goto_and_wait(session, self._server.url_for("compliant_game.html"))
        p = session.page
        p.locator('[data-wp-action="step1-ok"]').click()
        p.locator('[data-wp-action="step2-ok"]').click()
        p.locator('[data-wp-action="step3-ok"]').click()
        p.locator('[data-wp-item="timber"]').click()
        p.locator('[data-wp-zone="good-zone"]').click()
        p.locator("#plumb-slider").evaluate(
            "(el) => { el.value = '0'; el.dispatchEvent(new Event('input', {bubbles:true})); }"
        )
        p.locator('[data-wp-action="confirm-plumb"]').click()

        cert_info = verify_certificate_flow(
            p,
            student_name="Sanne de Vries",
            student_class="TIM-2A",
            check_print_media=True,
        )
        self.assertEqual(cert_info["printCalls"], 1)
        self.assertIn("Sanne de Vries", cert_info["studentName"])
        session.assert_no_errors()

    def test_positive_below_80_retry_and_opnieuw_full_reset(self) -> None:
        session = self.open_page(viewport="desktop")
        self.goto_and_wait(session, self._server.url_for("compliant_game.html"))
        p = session.page
        for _ in range(3):
            p.locator('[data-wp-action="step1-bad"]').click()
        p.locator('[data-wp-action="step1-ok"]').click()
        p.locator('[data-wp-action="step2-ok"]').click()
        p.locator('[data-wp-action="step3-ok"]').click()
        p.locator('[data-wp-item="timber"]').click()
        p.locator('[data-wp-zone="good-zone"]').click()
        p.locator("#plumb-slider").evaluate(
            "(el) => { el.value = '0'; el.dispatchEvent(new Event('input', {bubbles:true})); }"
        )
        p.locator('[data-wp-action="confirm-plumb"]').click()

        snap_fail = read_game_snapshot(p)
        self.assertTrue(snap_fail.retry_visible)
        self.assertFalse(snap_fail.certificate_visible)

        p.locator('[data-wp-role="reset-btn"]').click()
        snap_reset = read_game_snapshot(p)
        self.assertEqual(snap_reset.mistakes, 0)
        self.assertEqual(snap_reset.progress_done, 0)
        self.assertFalse(snap_reset.completed)
        session.assert_no_errors()

    def test_positive_opaque_box_playthrough_engine_full_lifecycle(self) -> None:
        """Exercise trigger_realistic_mistake, play_game_to_fail, Opnieuw, and play_game_to_pass."""
        session = self.open_page(viewport="desktop", add_print_spy=True)
        self.goto_and_wait(session, self._server.url_for("compliant_game.html"))
        p = session.page

        # 1. Trigger realistic mistake and verify normative feedback
        obs = trigger_realistic_mistake(p, game_id="b1-k1-w1")
        self.assertGreater(obs.mistakes_after, obs.mistakes_before)
        self.assertGreaterEqual(len(obs.feedback_text), 20)

        # 2. Play to fail (< 80% retry panel)
        fail_res = play_game_to_fail(p, game_id="b1-k1-w1")
        self.assertTrue(fail_res.failed_under_80)
        self.assertFalse(fail_res.passed)
        self.assertTrue(fail_res.final_snapshot.retry_visible)
        self.assertFalse(fail_res.final_snapshot.certificate_visible)

        # 3. Reset via Opnieuw
        p.locator('[data-wp-role="reset-btn"]').click()
        after_reset = read_game_snapshot(p)
        self.assertEqual(after_reset.mistakes, 0)
        self.assertEqual(after_reset.progress_done, 0)

        # 4. Play to pass (Discover -> Reset -> Clean Replay covering single-click, pair, & slider!)
        pass_res = play_game_to_pass(p, game_id="b1-k1-w1")
        self.assertTrue(pass_res.passed)
        self.assertTrue(pass_res.final_snapshot.certificate_visible)
        self.assertGreaterEqual(len(pass_res.winning_trace), 5)
        verify_certificate_flow(p, student_name="Daan Bakker", check_print_media=True)
        session.assert_no_errors()

    # ------------------------------------------------------------------
    # 11 Negative Tests (Deliberately Broken Fixtures)
    # ------------------------------------------------------------------

    def test_negative_catches_svg_text_overlap(self) -> None:
        session = self.open_page(viewport="desktop")
        self.goto_and_wait(session, self._server.url_for("broken_svg_overlap.html"))
        overlaps = find_svg_text_overlaps(session.page)
        self.assertGreaterEqual(len(overlaps), 2, f"Expected >= 2 overlaps, got {overlaps}")
        with self.assertRaises(AssertionError):
            assert_no_svg_text_overlaps(session.page)

    def test_negative_catches_svg_text_clipping(self) -> None:
        session = self.open_page(viewport="desktop")
        self.goto_and_wait(session, self._server.url_for("broken_svg_clipped.html"))
        clipped = find_svg_text_clipping(session.page)
        edges = {edge for item in clipped for edge in item["edges"]}
        self.assertIn("right", edges)
        self.assertIn("left", edges)
        with self.assertRaises(AssertionError):
            assert_no_svg_text_clipping(session.page)

    def test_negative_catches_console_and_page_errors(self) -> None:
        session = self.open_page(viewport="desktop")
        self.goto_and_wait(session, self._server.url_for("broken_console_page_error.html"))
        self.assertTrue(any("E2E_FORCED_CONSOLE_ERR" in e for e in session.console_errors))
        self.assertGreaterEqual(len(session.page_errors), 1)
        with self.assertRaises(AssertionError):
            session.assert_no_errors()

    def test_negative_catches_horizontal_overflow(self) -> None:
        session = self.open_page(viewport="desktop")
        self.goto_and_wait(session, self._server.url_for("broken_horizontal_overflow.html"))
        res = audit_horizontal_overflow(session.page)
        self.assertFalse(res["passed"])
        self.assertGreater(res["docScrollWidth"], res["innerWidth"] + 1)

    def test_negative_catches_small_touch_target(self) -> None:
        session = self.open_page(viewport="desktop")
        self.goto_and_wait(session, self._server.url_for("broken_small_touch_target.html"))
        res = audit_touch_targets(session.page)
        self.assertFalse(res["passed"])
        self.assertTrue(any(v["width"] <= 25 and v["height"] <= 25 for v in res["violations"]))

    def test_negative_catches_embed_not_hidden(self) -> None:
        # Query param case
        s1 = self.open_page(viewport="ipad")
        self.goto_and_wait(s1, self._server.url_for("broken_embed_not_hidden.html", "embed=true"))
        res_query = audit_embed_mode(s1.page, expect_embed=True)
        self.assertFalse(res_query["passed"])

        # Iframe host case
        s2 = self.open_page(viewport="desktop")
        self.goto_and_wait(s2, self._server.canvas_host_url("/broken_embed_not_hidden.html"))
        target_frame = get_canvas_iframe(s2.page)
        res_iframe = audit_embed_mode(target_frame, expect_embed=True)
        self.assertFalse(res_iframe["passed"])

    def test_negative_catches_locked_escape_link(self) -> None:
        session = self.open_page(viewport="desktop")
        self.goto_and_wait(session, self._server.url_for("broken_locked_escape_link.html"))
        res = audit_locked_standalone(session.page)
        self.assertFalse(res["passed"])
        self.assertGreaterEqual(len(res["violations"]), 2)

    def test_negative_catches_broken_print_isolation(self) -> None:
        session = self.open_page(viewport="desktop")
        self.goto_and_wait(session, self._server.url_for("broken_print_isolation.html"))
        res = audit_print_media_isolation(session.page)
        self.assertFalse(res["passed"])
        self.assertGreaterEqual(len(res["leakedChrome"]), 2)
        with self.assertRaises(AssertionError):
            assert_print_media_isolation(session.page)

    def test_negative_catches_placeholder_svg(self) -> None:
        session = self.open_page(viewport="desktop")
        self.goto_and_wait(session, self._server.url_for("broken_placeholder_svg.html"))
        res = audit_rich_svg_stage(session.page)
        self.assertFalse(res["passed"])
        self.assertGreaterEqual(len(res["reasons"]), 3)

    def test_negative_catches_unvalidated_cert_print(self) -> None:
        session = self.open_page(viewport="desktop", add_print_spy=True)
        self.goto_and_wait(session, self._server.url_for("broken_cert_name_validation.html"))
        with self.assertRaises(AssertionError):
            verify_certificate_flow(session.page, check_print_media=False)

    def test_negative_catches_offline_unguarded_tailwind(self) -> None:
        session = self.open_page(viewport="desktop", offline=True)
        self.goto_and_wait(session, self._server.url_for("broken_offline_unguarded_tailwind.html"))
        self.assertGreaterEqual(len(session.page_errors), 1)
        with self.assertRaises(AssertionError):
            session.assert_no_errors()

    # ------------------------------------------------------------------
    # 4 Targeted Round 2 Regression Tests
    # ------------------------------------------------------------------

    def test_regression_svg_subtle_rotated_mixed_and_visibility_overlaps(self) -> None:
        session = self.open_page(viewport="desktop")
        self.goto_and_wait(session, self._server.url_for("regression_svg_overlaps.html"))
        p = session.page

        # All 4 real collision fixtures MUST be caught
        for test_id in ("subtle-sep", "rot90-sep", "mixed-crushed", "vis-override"):
            overlaps = find_svg_text_overlaps(p, svg_selector=f'svg[data-testid="{test_id}"]')
            self.assertGreaterEqual(
                len(overlaps),
                1,
                f"Expected SVG overlap collision in svg[data-testid='{test_id}'], got {overlaps}",
            )

        # Clean parallel 45 deg diagonal labels MUST produce zero false positives
        clean_45 = find_svg_text_overlaps(p, svg_selector='svg[data-testid="rot45-clean"]')
        self.assertEqual(clean_45, [], f"False positive on parallel 45-deg labels: {clean_45}")

    def test_regression_visibility_print_pattern_and_nested_print_btn_leak(self) -> None:
        # 1. Standard visibility:hidden -> #wp-cert-printable visibility:visible print CSS MUST pass
        s_ok = self.open_page(viewport="desktop")
        self.goto_and_wait(s_ok, self._server.url_for("regression_print_visibility_ok.html"))
        res_ok = audit_print_media_isolation(
            s_ok.page,
            expected_name="Jan de Timmerman",
            expected_code="WP-B1K1W1-261206-VIS1",
        )
        self.assertTrue(res_ok["passed"], f"Standard visibility print pattern falsely failed: {res_ok}")

        # 2. [data-wp-role="print-btn"] nested inside #wp-cert-printable NOT hidden in print MUST fail
        s_leak = self.open_page(viewport="desktop")
        self.goto_and_wait(s_leak, self._server.url_for("regression_print_nested_btn_leak.html"))
        res_leak = audit_print_media_isolation(s_leak.page)
        self.assertFalse(res_leak["passed"], f"Leaked nested print-btn was missed: {res_leak}")
        self.assertTrue(
            any(item["selector"] == '[data-wp-role="print-btn"]' for item in res_leak["leakedChrome"]),
            f"Expected [data-wp-role='print-btn'] in leakedChrome, got {res_leak}",
        )

    def test_regression_static_strip_range_slider_opacity_classes_and_offline_spoof(self) -> None:
        # 1. Locked static check ignores shared <style>/<script> references but catches real HTML markup
        shared_css_js = COMPLIANT_GAME_HTML.replace(
            "</style>",
            '  [data-wp-role="portal-hub"], [data-wp-role="back-to-hub"] { display: flex; }\n  </style>',
            1,
        ).replace(
            "</script>",
            '  const _tpl = \'<a href="index.html" data-wp-role="back-to-hub">Terug</a>\';\n  </script>',
            1,
        )
        ok_path = self._fixture_dir / "regression_locked_shared_css_js.html"
        ok_path.write_text(shared_css_js, encoding="utf-8")
        res_static_ok = audit_static_html_invariants(ok_path, is_locked=True, expected_code="B1-K1-W1")
        self.assertTrue(res_static_ok["passed"], f"Shared CSS/JS false-failed locked check: {res_static_ok}")

        bad_markup = shared_css_js.replace("</body>", '<a href="index.html">Terug</a></body>', 1)
        bad_path = self._fixture_dir / "regression_locked_real_link.html"
        bad_path.write_text(bad_markup, encoding="utf-8")
        res_static_bad = audit_static_html_invariants(bad_path, is_locked=True, expected_code="B1-K1-W1")
        self.assertFalse(res_static_bad["passed"], "Real HTML href='index.html' must fail locked static check")

        # 2. Thin range slider in tall <div>, ancestor opacity:0 SVG, negative checklist classes, offline spoof
        session = self.open_page(viewport="desktop", offline=True)
        self.goto_and_wait(session, self._server.url_for("regression_misc_checks.html"))
        p = session.page

        touch_res = audit_touch_targets(p)
        self.assertFalse(touch_res["passed"], f"Thin 14px range slider in tall div was missed: {touch_res}")

        svg_res = audit_rich_svg_stage(p)
        self.assertFalse(svg_res["passed"], f"SVG inside opacity:0 ancestor was missed: {svg_res}")

        snap = read_game_snapshot(p)
        self.assertEqual(snap.progress_done, 0, f"Negative class tokens false-positived progress_done: {snap}")

        self.assertTrue(
            any("APP_CRASH" in err for err in session.console_errors),
            f"Local console.error containing ERR_INTERNET_DISCONNECTED was swallowed: {session.console_errors}",
        )
        with self.assertRaises(AssertionError):
            session.assert_no_errors()

    def test_regression_complex_playthrough_select_combo_pairing_and_narrow_slider(self) -> None:
        session = self.open_page(viewport="desktop", add_print_spy=True)
        self.goto_and_wait(session, self._server.url_for("regression_complex_playthrough.html"))
        # Precondition: Phase 2 confirm button starts disabled until a <select> option is chosen
        self.assertTrue(session.page.locator("#btn-p2").is_disabled())

        res = play_game_to_pass(session.page, game_id="b1-k1-w5", max_actions=140)
        self.assertTrue(res.passed, f"Complex playthrough failed: {res}")
        self.assertTrue(res.replayed_clean, f"Expected Run 2 Clean Replay after exploratory mistakes: {res}")
        self.assertEqual(res.final_snapshot.mistakes, 0, f"Clean Replay must finish with 0 mistakes: {res}")
        self.assertTrue(res.final_snapshot.certificate_visible)
        self.assertEqual(res.final_snapshot.progress_done, 5)

        select_trace = [(a.label, a.value) for a in res.winning_trace if a.kind == "select"]
        self.assertIn(
            ("Keuringsnorm", "nen3140"),
            select_trace,
            f"Missing norm-sel in winning_trace: {res.winning_trace}",
        )
        self.assertIn(
            ("Houtkwaliteit", "fsc_vuren"),
            select_trace,
            f"Missing disabled-until-selected non-last wood-sel option in winning_trace: {res.winning_trace}",
        )
        click_trace = [a.selector for a in res.winning_trace if a.kind == "click"]
        self.assertIn(
            "#btn-p2",
            click_trace,
            f"Missing dynamically-enabled #btn-p2 confirm in winning_trace: {res.winning_trace}",
        )
        session.assert_no_errors()


if __name__ == "__main__":
    unittest.main()
