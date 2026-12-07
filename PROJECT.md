# Project: KD-Timmeren-2022

> **Kwalificatiedossier:** Timmeren (Crebonr. 23331, Gewijzigd 2022) — P1 Timmerman (Crebonr. 25829, MBO niv. 2) & P2 Allround timmerman (Crebonr. 25828, MBO niv. 3)  
> **Huisstijl:** MBO College Westpoort (ROC van Amsterdam) — `#ED1A3B` / `#1B1918` / `#F4F5F7`  
> **Gebruikersdoel:** Per werkproces (alle 13 werkprocessen: `B1-K1-W1`..`W8` en `P2-K1-W1`..`W5`) een hoogwaardige, contextrijke interactieve micro-oefengame met sterk verbeterde graphics en UI, geleverd als 1 zelfstandig totaalbestand (`index.html`) + 13 losse vergrendelde standalone HTML-bestanden klaar voor GitHub Pages en Canvas ELO.

---

## Architecture

- **Zero-Runtime-Dependency Modular Source + Single-File HTML Compiler:**
  - Clean modular ESM source files under `src/` (`shared/`, `games/`, `portal/`) compile via a zero-runtime-dependency Node.js 22 bundler (`scripts/build.mjs`, leveraging ESLint's pre-installed `espree` + `eslint-scope` AST toolchain) into **14 committed, 100%-self-contained standalone HTML deliverables** at the repository root (`index.html` + 13 locked `b1-k1-w*.html` / `p2-k1-w*.html` files).
  - End users, teachers, Canvas LMS iframes, and GitHub Pages open/serve the committed root `.html` files directly with **zero build step, zero external images, and zero local file fetches**.
- **Hybrid CSS Resilience Strategy:**
  - Every generated HTML file includes `<script src="https://cdn.tailwindcss.com"></script>` (with inline `tailwind.config` for Westpoort tokens, honoring `StartPrompt §4`) **paired with** a complete, studio-grade inline `<style>` Design System (`src/shared/design-system.css`) so 100% of layout, colors, animations, responsive grids, and `@media print` A4 certificates render crisply with zero FOUC even completely offline or when a school firewall blocks CDNs.
- **Studio-Grade Procedural SVG + Lightweight Canvas Graphics Engine (`svg-workshop.js`):**
  - Shared SVG `<defs>` library: realistic procedural wood-grain patterns (vuren, meranti, betonplex, multiplex layers, OSB), NEN 47 material hatching (insulation, concrete, masonry), brushed steel/brass gradients, soft elevation shadows, blueprint grids, and technical dimension arrow markers (`tabular-nums`).
  - Shared interactive woodworking craft widgets (Pointer Events `pointerdown/move/up` + click/tap + keyboard `Tab`/`Enter`/`Space`, `≥ 44×44px` touch targets, zero hover-only critical info): extendable rolmaat, physics-interpolated waterpas bubble, X-ray structural toggle, inspection loupe, live gauges, animated particle feedback (`prefers-reduced-motion` aware).
  - Bespoke inline SVG MBO College Westpoort (ROC van Amsterdam) emblem + wordmark (header, inline SVG favicon, A4 certificate).
- **Shared Game Shell (`shell.js`) & Audio Engine (`audio.js`):**
  - Automatic `?embed=true` / `?embed=1` and `try/catch (window.self !== window.top)` iframe detection applying `body.is-embed` to hide footer and non-essential chrome.
  - Unified workspace-first responsive layout (Desktop/iPad landscape two-column: large SVG Workbench Stage + structured Mission/Checklist/Norm-Feedback/Tools panel; portrait/mobile stacked with zero horizontal overflow).
  - Live progress checklist, live mistake counter (`Fouten`), immediate normative educational feedback explaining *why* an action is wrong/unsafe per Dutch construction norm (Arbo/VCA/NEN 3140/NEN 2484/PKVW/BBL/KD), `"Opnieuw"` full reset, synthesized Web Audio API carpentry foley with mute toggle, `try/catch`-guarded `localStorage` persistence (`wp_kd_timmeren_2022_v1`), and ≥ 80% printable A4 PDF certificate (`@media print` isolating `#wp-cert-printable`) on all 13 exercises.
- **Data Flow & Purity Separation:**
  - Each of the 13 games separates pure domain/scoring/validation logic (exported for fast `node --test` unit testing) from its interactive SVG/DOM renderer (`render(container, engine)`), registered in a central manifest (`src/shared/manifest.js`).
  - Locked standalone HTML builds embed ONLY that single game's module and shell (zero links or references to `index.html` or any other werkproces).
  - The combined portal (`index.html`) embeds the hub UI (`src/portal/portal.js`) + visual SVG thumbnails (`src/shared/thumbnails-svg.js`) + all 13 game modules so every exercise is playable directly inside `index.html` with a return-to-hub button and aggregated progress dashboard.

---

## Feature Inventory

Every feature discovered during Step 0 Survey (`spec_miner_survey_1`, `spec_miner_survey_2`, `explorer_survey_3`) is assigned to a milestone (none unassigned).

| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| F1 | MBO College Westpoort Huisstijl & Design System | Exact colors `#ED1A3B` (accent), `#1B1918` (dark charcoal), `#F4F5F7` (canvas), `#FFFFFF` (cards), WCAG AA contrast, calm studio-grade MBO educational styling, Tailwind CDN + complete offline-safe inline CSS Design System | M1 | StartPrompt §4, survey_1, survey_3 |
| F2 | Inline SVG School Logo & Favicon | Crisp inline SVG MBO College Westpoort (ROC van Amsterdam · Opleiding Timmeren) emblem & wordmark for header, inline `data:image/svg+xml` favicon, and A4 certificate (zero external images) | M1 | StartPrompt §1/§3/§4, survey_1, survey_2 |
| F3 | Procedural Carpentry SVG/Canvas Graphics Library | Shared `<defs>` textures (vuren, meranti, betonplex, multiplex, OSB, masonry, concrete, insulation, steel), dimension arrows, interactive instruments (rolmaat, waterpas, loep, meters), micro-animations honoring `prefers-reduced-motion` | M1 | ORIGINAL_REQUEST ("verbeter alle graphics en UI"), survey_1, survey_3 |
| F4 | Game Shell: Checklist, Mistakes, Norm Feedback & Reset | Live progress checklist, mistake counter, immediate Dutch normative feedback (*why* wrong/unsafe per norm), full `"Opnieuw"` reset, transparent scoring `Math.max(0, Math.round((totalSteps / (totalSteps + mistakes)) * 100))` (`totalSteps >= 5`) | M1 | StartPrompt §3, survey_1, survey_2 |
| F5 | Synthesized Web Audio Foley + Mute Toggle | Procedural Web Audio API carpentry sound cues (wood click, tick, saw, chime, gentle error thud, win fanfare), lazy `AudioContext` unlock on user gesture, persistent mute toggle | M1 | StartPrompt §3, survey_1, survey_3 |
| F6 | Canvas Embed & Iframe Auto-Detection | Automatic `?embed=true` / `?embed=1` (`URLSearchParams`) AND `try/catch (window.self !== window.top)` detection adding `body.is-embed` to hide `.wp-hide-embed` footer & superfluous chrome | M1 | StartPrompt §4, survey_1, survey_3 |
| F7 | Tablet, Touch & Keyboard Accessibility | Touch targets `≥ 44×44px`, `touch-action: manipulation`, zero hover-only critical info, keyboard-navigable SVG hotspots (`role="button"`, `tabindex="0"`, Enter/Space, `#ED1A3B` focus ring), `aria-live="polite"`, responsive Desktop/iPad/Mobile with zero horizontal overflow | M1 | StartPrompt §4, survey_1, survey_3 |
| F8 | ≥ 80% Printable A4 PDF Certificate + Validation | Unlocked at score `≥ 80%` on all 13 games (retry + mistake review when `< 80%`); inline SVG logo, required student name input (blocks print with Dutch warning if empty), optional klas/studentnr, werkproces metadata, Dutch date, unique code `WP-<CODE>-<YYMMDD>-<RND>`, single-page `@media print` A4 output | M1 | StartPrompt §3, survey_1, survey_2 |
| F9 | Safe `localStorage` Persistence | `try/catch`-guarded storage (`wp_kd_timmeren_2022_v1`) for student name, mute preference, and per-game best scores/completion (graceful in-memory fallback in sandboxed Canvas iframes) | M1 | survey_1 |
| F10 | Zero-Build Standalone HTML Compiler & Repo Hygiene | `scripts/build.mjs` compiling `src/` into 14 100%-self-contained root HTML files with static invariant checks, `.gitignore` excluding `.agents/`, `.nojekyll`, `package.json`, `eslint.config.mjs` | M1 | StartPrompt §4, survey_1, survey_3 |
| F11 | `B1-K1-W1`: Richt werkplek in | *Bouwplaats-Inrichter & NEN 3140 Keuringstafel* — Phase 1: isometric site spatial placement (6 elements: timber on bearers+tarp, saw station+extraction, edge protection, power box+cable bridge, escape/supply route, weather tarp); Phase 2: workbench inspection loupe for 4 tools (NEN 3140 sticker, damaged cable, missing riving knife, OK drill); Niv. 2 & 3 nuances | M2 | KD_Timmeren_2022 pp. 8–9, survey_2 |
| F12 | `B1-K1-W2`: Zet bouwwerk uit en controleert maatvoering | *Uitzetraam, 3-4-5 Haaksheid & Bouwlaser-Lab* — Instrument calibration/inspection check (Allround), batter-board stringline layout (`stramien A-B / 1-2` + `geboorten` explanation), live 3-4-5 Pythagoras & diagonal adjustment (`≤ 2 mm` tolerance), rotating laser `1000+P` peilmaat marking | M2 | KD_Timmeren_2022 p. 9, survey_2 |
| F13 | `B1-K1-W3`: Verwijdert constructiedelen | *Renovatie-Röntgen & Gecontroleerde Demontage* — X-ray structural beam & hidden utility scan, live load/stability meter (`kN`), strict sequence: consult drawing/supervisor → utility detection & shutoff → PPE → install soleplate/headbeam/acro-props (Allround) BEFORE dismantling → top-down safe demolition | M2 | KD_Timmeren_2022 pp. 9–10, survey_2 |
| F14 | `B1-K1-W4`: Stelt hulp- en/of ondersteuningsconstructies | *Profiel-Stelbank & Betonbekisting Druktest* — Part A: plumb masonry profile with 2 perpendicular braces & live moving-bubble waterpas (`±1 mm/m`); Part B: assemble wall formwork (betonplex, walers, dense bottom tie-rods, struts, 35mm cover spacers, release oil) + animated hydrostatic concrete pour test; Part C: safe stripping after cure check | M2 | KD_Timmeren_2022 p. 10, survey_2 |
| F15 | `B1-K1-W5`: Bewerkt bouwmaterialen | *Machinale Werkplaats — Afteken-, Zaagtafel- & Verbinding-Simulator* — Phase 1: select FSC spruce without knot in joint, mark with try-square & pencil + waste-side `X` (3 mm kerf); Phase 2: configure circular saw table (parallel fence, blade height +5 mm, riving knife, guard, dust extraction, push-stick); Phase 3: animated cut & 90° half-lap/corner joint fit test (`≤ 1 mm`) | M3 | KD_Timmeren_2022 pp. 10–11, survey_2 |
| F16 | `B1-K1-W6`: Plaatst prefab elementen (ruwbouw) | *Kraan-Hijsregie & Prefab HSB-Montage* — Phase 1: check element code (`HSB-W03`) against plan, measure opening, place compriband & shims; Phase 2: move worker out of danger zone & direct crane using official illustrated Dutch hand signals (hijsen/zwenken/zakken/stop); Phase 3: plumb, secure temporary props & floor anchors BEFORE unhooking crane | M3 | KD_Timmeren_2022 pp. 11–12, survey_2 |
| F17 | `B1-K1-W7`: Monteert producten en onderdelen (afbouw) | *Afbouw-Afstelbank: Draai-Kiep, Driepuntssluiting & PKVW* — Phase 1: mount PKVW/SKG*** hardware (hinges+security pins, 3-point lock, anti-snap escutcheon with `≤ 3 mm` cylinder protrusion check, draught seal); Phase 2: 3D hinge Allen-key calibration bringing all 4 live mm gap gauges into `2.5–3.0 mm` norm; Phase 3: animated turn/tilt/3-point lock function test | M3 | KD_Timmeren_2022 p. 12, survey_2 |
| F18 | `B1-K1-W8`: Ruimt werkplek op | *Circulaire Bouwplaats-Afvalstraat & Gereedschapszorg* — Phase 1: sort 10 realistic site items into color-coded waste/reuse streams (A-hout, B-hout, C-hout, Gips, Metaal, Folie, KCA, Circulair Hergebruik-pallet) clearing the SVG site live; Phase 2: 4 daily maintenance tasks (M-class vacuum not dry broom, tag broken jigsaw cord, stack/cover/strap reuse sheets, charge battery) | M3 | KD_Timmeren_2022 p. 12, survey_2 |
| F19 | `P2-K1-W1`: Verdeelt werkzaamheden en begeleidt collega's | *Ploeg-Planbord & Vaktechnische Coach* — Phase 1: assign 4 tasks & equipment on magnetic site-cabin board respecting capacities/rules (1st-yr apprentice Joris, Level-2 Fatima, Allround You); Phase 2: animated sudden rainstorm reschedule from roof to indoor work; Phase 3: visual workshop coaching intervention on apprentice mistake | M4 | KD_Timmeren_2022 p. 16, survey_2 |
| F20 | `P2-K1-W2`: Bewaakt kwaliteit en controleert op naleving van voorschriften | *V&G- & Kwaliteits-Inspectieronde ("Spot-the-Defect")* — Interactive panoramic 2-level site SVG with 6 hidden quality/safety defects (scaffold missing toe-board/brake, expired NEN 3140 saw, missing eye/ear PPE, crooked frame + missing DPC, cavity insulation gap, indoor screws outside) + 2 valid control points; inspection loupe + norm & corrective action selection visually repairing each defect | M4 | KD_Timmeren_2022 p. 16, survey_2 |
| F21 | `P2-K1-W3`: Overlegt en stemt af met derden | *Keten-Afstemming & Meerwerk-Balans* — Phase 1: sequence 5 cross-trade steps (HSB+noggings → electrician/plumber rough-in → joint dimension check → insulation+green drywall → tile/paint) building a layered cutaway wall SVG with live failure-cost (`€`) meter; Phase 2: resident extra-work conversation balancing Klanttevredenheid / Bedrijfsbelang / Duidelijkheid & meerwerkbon | M4 | KD_Timmeren_2022 p. 16, survey_2 |
| F22 | `P2-K1-W4`: Bewaakt voortgang | *Lean-Bouwplanning & Kritiek-Pad Simulator* — 5-day (Mon–Fri) interactive SVG Lean/Gantt board with critical-path arrows, growing isometric house-in-progress, material/crane stock gauges, and 3 mid-week deviations (Day 2 HSB delay threatening Day 3 crane, Day 3 fastener reorder point, Day 4 roofer early-start request) testing timely in-scope steering | M4 | KD_Timmeren_2022 p. 17, survey_2 |
| F23 | `P2-K1-W5`: Rapporteert aan leidinggevende | *Digitaal Uitvoerders-Dagrapport & V&G-Incidentmelder* (Afsluitend Praktijkexamen) — Inspect 4 visual site source docs on wooden clipboard (crew timesheets with 1 math error + 1 hr extra work, material & equipment hour meter, near-miss photo of dropped hammer without injury, resident complaint) and complete structured digital daily report + factual verbal briefing + certificate | M4 | KD_Timmeren_2022 p. 17, survey_2 |
| F24 | Combined Hub Portal (`index.html`) + 13 Locked Standalone Files | Visual Westpoort portal with custom mini-SVG thumbnails for all 13 games, Kerntaak filter tabs (`Alle` / `B1-K1` / `P2-K1`), Niveau badges, live overall progress ring/dashboard, all 13 games playable inside `index.html`, PLUS 13 compiled locked root HTML files with zero cross-game navigation | M5 | StartPrompt §4, survey_1, survey_3 |
| F25 | GitHub Pages Readiness & Canvas `<iframe>` Embed Deliverables | `README.md` + `docs/canvas-embeds.md` with all 14 ready-to-paste Canvas `<iframe>` embed codes (`?embed=true`) 1-by-1 in separate code blocks + final Google Doc delivery in Drive folder `KD_Timmeren_2022 (N)/` | M5 / M6 | StartPrompt §5, survey_1, survey_3 |
| F26 | Pre-Delivery Technical, Visual & E2E Verification | Automated Node unit tests + independent 4-tier Python Playwright headless Chromium E2E suite (Desktop `1280×800`, iPad `1024×768`, Mobile `390×844`; zero console/page errors; zero overlapping SVG `<text>`; full happy + `<80%` retry + `Opnieuw` + `?embed=true` + locked isolation + certificate checks) + Tier 5 adversarial hardening | E2E Track & M6 | StartPrompt §5, survey_1, survey_3 |

---

## Milestones

| # | Name | Scope | Dependencies | Status |
|---|------|-------|--------------|--------|
| M1 | Foundation, Design System, Graphics Engine & Build Pipeline | Shared CSS design system, inline SVG Westpoort logo, procedural SVG workshop `<defs>` & craft widgets, shared game shell, Web Audio foley, manifest, zero-runtime-dep ESTree AST HTML bundler (`scripts/build.mjs`), repo hygiene (`.gitignore`, `.nojekyll`, `package.json`, `eslint.config.mjs`), foundation unit tests | none | DONE (`sub_orch_m1_resume` Iteration 7: 5/5 Unanimous Gate PASS, Auditor CLEAN, `32/32` unit tests, `eslint` 0, `42/42` offline Chromium PASS, `15/15` deterministic SHA-256) |
| M2 | Basisdeel Ruwbouw & Voorbereiding (`B1-K1-W1`..`W4`) | 4 rich interactive games (`b1-k1-w1.js`..`b1-k1-w4.js`) + pure domain logic unit tests (`tests/unit/b1-w1-w4.test.mjs`) | M1 | DONE (`sub_orch_m2_r2` Iteration 4: 5/5 Unanimous Gate PASS, Auditor CLEAN, `12/12` unit tests, ESLint 0, `196/196` containment/SVG audits across `1,028` controls, 14 offline PNGs PASS) |
| M3 | Basisdeel Bewerken, Montage & Opruimen (`B1-K1-W5`..`W8`) | 4 rich interactive games (`b1-k1-w5.js`..`b1-k1-w8.js`) + pure domain logic unit tests (`tests/unit/b1-w5-w8.test.mjs`) | M1 | DONE (`sub_orch_m3_r2` Iteration 3: 5/5 Unanimous Gate PASS, Auditor CLEAN, `25/25` unit tests, ESLint 0, `1,309/1,309` fuzz assertions, `225+` Playwright states & 10 PNGs PASS) |
| M4 | Profieldeel Allround Timmerman (`P2-K1-W1`..`W5`) | 5 rich interactive games (`p2-k1-w1.js`..`p2-k1-w5.js`) + pure domain logic unit tests (`tests/unit/p2-w1-w5.test.mjs`) | M1 | DONE (`sub_orch_m4_r2` Iteration 2: 5/5 Unanimous Gate PASS, Auditor CLEAN, `35/35` unit tests, ESLint 0, `3,388/3,388` fuzz assertions, 12 offline PNGs & 35/35 viewport/embed/PDF Playwright PASS) |
| M5 | Portal Hub, Full Build Integration & Canvas Embed Docs | Visual portal (`src/portal/portal.js`), bespoke mini-SVG thumbnails (`src/shared/thumbnails-svg.js`), full compilation of all 14 root HTML deliverables (`index.html` + 13 locked files), `README.md`, `docs/canvas-embeds.md`, integration unit tests | M2, M3, M4 | DONE (`sub_orch_m5_r3` Iteration 4: 5/5 Unanimous Gate PASS, Auditor CLEAN, `131/131` unit tests, ESLint 0, `281/281` fuzz, `14/14` HTML + `2/2` doc deterministic SHA-256, `14/14` offline PNGs, `39/39` targeted E2E PASS) |
| M6 | Final Milestone: E2E Tiers 1–4 & Tier 5 Adversarial Hardening | Phase 1: sequential Tiers 1→2→3→4 E2E pass after `TEST_READY.md`; Phase 2: white-box Tier 5 adversarial hardening | M5, TEST_READY.md | IN_PROGRESS (Phase 1 Tiers 1–4 DONE 5/5: `208/208` E2E PASS + Whole-Project Auditor CLEAN; Phase 2 Tier 5: `sub_orch_m6_t5` / `77934d45796324f5c05c6917d10796f2`) |
| M7 | Publishing & Canvas Embed Delivery | Clean git commit & push to `meuwsene-rocva/KD-Timmeren-2022` (`.agents/` excluded), GitHub Pages enabled & verified, Canvas `<iframe>` embed Google Doc created & verified inside Drive folder `1_4_GLXO6f5zJHjdYBuIn7PRteq1ES3Se`, final whole-project gate | M6 | PLANNED |
| E2E | E2E Testing Track (Parallel) | Opaque-box requirement-driven Python Playwright E2E test infrastructure (`TEST_INFRA.md`) + Tiers 1–4 test cases across all 26 Feature Inventory items + publishes `TEST_READY.md` | none | DONE (`TEST_INFRA.md`, `TEST_READY.md`, `tests/e2e/`: 208 discoverable tests, 24/24 selfcheck PASS, 5/5 Round 3 Gate PASS, Auditor CLEAN) |

---

## Interface Contracts

### 1. Canonical Deliverable Filenames & Manifest (`src/shared/manifest.js`)
Every game entry in `MANIFEST` MUST expose:
```js
{
  id: 'b1-k1-w1',                        // Unique lowercase id
  code: 'B1-K1-W1',                      // Exact KD code
  kerntaak: 'B1-K1',                     // 'B1-K1' | 'P2-K1'
  kerntaakTitle: 'Bewerken en verwerken bouwmaterialen en (prefab)elementen',
  level: 'Niv. 2 & 3',                   // 'Niv. 2 & 3' (B1-K1) | 'Niv. 3' (P2-K1)
  title: 'Richt werkplek in',            // Exact KD werkproces title
  gameTitle: 'Bouwplaats-Inrichter & NEN 3140 Keuringstafel',
  slug: 'b1-k1-w1-werkplek-inrichten',   // Root filename: `${slug}.html`
  filename: 'b1-k1-w1-werkplek-inrichten.html',
  difficulty: 1,                         // 1..5 escalating difficulty
  estimatedMinutes: 6,
  norms: ['Arbo', 'VCA', 'NEN 3140'],
  isExam: false,                         // true for p2-k1-w5 (all 13 unlock >=80% cert)
  summary: '...'                         // Concise MBO Dutch description
}
```
Exact 13 root standalone filenames (plus `index.html` = 14 HTML files):
1. `b1-k1-w1-werkplek-inrichten.html`
2. `b1-k1-w2-uitzetten-maatvoering.html`
3. `b1-k1-w3-constructiedelen-verwijderen.html`
4. `b1-k1-w4-hulpconstructies-stellen.html`
5. `b1-k1-w5-bouwmaterialen-bewerken.html`
6. `b1-k1-w6-prefab-elementen-plaatsen.html`
7. `b1-k1-w7-producten-monteren.html`
8. `b1-k1-w8-werkplek-opruimen.html`
9. `p2-k1-w1-werkzaamheden-verdelen.html`
10. `p2-k1-w2-kwaliteit-voorschriften.html`
11. `p2-k1-w3-overleggen-derden.html`
12. `p2-k1-w4-voortgang-bewaken.html`
13. `p2-k1-w5-rapporteren-leidinggevende.html`

### 2. Game Module ↔ Shared Shell (`src/games/<id>.js` ↔ `src/shared/shell.js`)
Each game file `src/games/<id>.js` MUST export:
1. `export const GAME_ID = '<id>';`
2. `export const STEPS = [ { id: string, label: string, level?: 'Niv. 2'|'Niv. 3', norm?: string }, ... ];` (MUST have `>= 5` steps so 1 mistake still yields `>= 83%` and 2 mistakes yields `<= 71%` on 5-step games).
3. Pure domain functions (named exports, zero DOM dependency) so `node --test` can directly verify rules, tolerances, scoring, and normative error messages.
4. `export function createGame(engine)` returning `{ mount(stageEl, controlsEl), reset(), getState() }`:
   - `engine` provided by `shell.js` exposes:
     - `engine.completeStep(stepId, feedbackTitle, feedbackBody, normTag?)` — marks step done, plays positive sound, updates checklist & progress bar, auto-triggers completion when all `STEPS` done.
     - `engine.recordMistake(feedbackTitle, feedbackBody, normTag?)` — increments mistake counter, logs mistake for post-game review, shows immediate normative feedback banner + subtle shake + gentle error tone.
     - `engine.setInfo(title, body, normTag?)` — updates neutral/informational guidance without penalty.
     - `engine.setSubStatus(text)` — optional compact status pill inside stage header.
     - `engine.audio` — `{ playOk, playErr, playStep, playWin, playWood, playMeasure, playSaw, playLevel }`.
     - `engine.svgDefs` — shared `<defs>` string from `svg-workshop.js`.
     - `engine.isStepDone(stepId)` — boolean.
     - `engine.isCompleted()` — boolean.
   - `mount(stageEl, controlsEl)` renders an interactive inline `<svg viewBox="0 0 920 540" ...>` (with `data-testid="game-svg"`, generous `>= 44px` touch/click targets, `role="button" tabindex="0"` keyboard support on hotspots, zero overlapping `<text>`) into `stageEl` and structured contextual tool/action controls into `controlsEl`.
   - `reset()` cleanly resets ALL internal game state and re-renders initial scene.

### 3. Stable DOM / Test Hooks (Opaque-Box E2E Contract)
To keep user-facing semantics clear and reliable for accessibility & E2E verification across all 14 HTML files:
- `body.is-embed` — set automatically when `?embed=true`, `?embed=1`, or `window.self !== window.top`.
- `.wp-hide-embed` — applied to footer and external/non-essential chrome hidden in embed mode.
- `[data-wp-role="header"]`, `[data-wp-role="stage"]`, `[data-wp-role="checklist"]`, `[data-wp-role="feedback"]`, `[data-wp-role="mistakes"]`, `[data-wp-role="progress"]`, `[data-wp-role="reset-btn"]` (`Opnieuw`), `[data-wp-role="mute-btn"]`.
- `[data-wp-role="result-panel"]` — shown upon completion of all steps.
  - When `score >= 80`: renders `#wp-cert-printable` (`[data-wp-role="certificate"]`), `[data-wp-role="student-name-input"]`, `[data-wp-role="student-class-input"]`, `[data-wp-role="cert-name-display"]`, `[data-wp-role="cert-code"]`, `[data-wp-role="cert-error"]`, and `[data-wp-role="print-btn"]` (`Printen / Opslaan als PDF`).
  - When `score < 80`: renders `[data-wp-role="retry-panel"]` (NO certificate unlocked!) with score, mistake learning points, and prominent `"Opnieuw"` button.
- Portal (`index.html`) only: `[data-wp-role="portal-hub"]`, `[data-wp-role="filter-all"]`, `[data-wp-role="filter-b1"]`, `[data-wp-role="filter-p2"]`, `[data-wp-game-card="<id>"]`, `[data-wp-role="back-to-hub"]`.
- Locked standalone files (`b1-k1-w*.html`, `p2-k1-w*.html`): MUST contain ZERO elements matching `[data-wp-role="portal-hub"]`, `[data-wp-role="back-to-hub"]`, or `<a href="index.html">` / `<a href="*.html">`.

### 4. Scoring & Storage Contract
- Score formula: `score = Math.max(0, Math.round((totalSteps / (totalSteps + mistakes)) * 100))`
- Pass threshold: `score >= 80`
- Storage key: `wp_kd_timmeren_2022_v1` (JSON object `{ studentName, studentClass, muted, games: { [id]: { bestScore, passed, completedAt } } }`), all reads/writes wrapped in `try/catch`.

### 5. Build & Verification Commands
- Build all 14 standalone HTML deliverables: `node scripts/build.mjs`
- Generate Canvas embed markdown: `node scripts/generate-embeds.mjs`
- Lint: `eslint src scripts`
- Unit tests: `node --test tests/unit/*.test.mjs`
- E2E tests (once published by E2E Track): `python3 -m unittest discover -s tests/e2e -v`

---

## Code Layout

```text
KD-Timmeren-2022/
├── .gitignore                                # Excludes .agents/, node_modules/, test-artifacts/, .DS_Store
├── .nojekyll                                 # Enables direct static GitHub Pages serving
├── package.json                              # Zero runtime deps; build/lint/test:unit/test:e2e/verify scripts
├── eslint.config.mjs                         # ESLint v10 flat config for src/ and scripts/
├── README.md                                 # Overview, live GitHub Pages URLs, all 14 Canvas <iframe> embed blocks
├── PROJECT.md                                # Living architecture & milestone index (orchestrator-owned)
├── TEST_INFRA.md                             # E2E test architecture & coverage plan (E2E Track)
├── TEST_READY.md                             # E2E suite readiness signal (E2E Track)
├── index.html                                # [GENERATED & COMMITTED] Combined standalone portal + all 13 games
├── b1-k1-w1-werkplek-inrichten.html          # [GENERATED & COMMITTED] Locked standalone game 1
├── b1-k1-w2-uitzetten-maatvoering.html       # [GENERATED & COMMITTED] Locked standalone game 2
├── b1-k1-w3-constructiedelen-verwijderen.html# [GENERATED & COMMITTED] Locked standalone game 3
├── b1-k1-w4-hulpconstructies-stellen.html    # [GENERATED & COMMITTED] Locked standalone game 4
├── b1-k1-w5-bouwmaterialen-bewerken.html     # [GENERATED & COMMITTED] Locked standalone game 5
├── b1-k1-w6-prefab-elementen-plaatsen.html   # [GENERATED & COMMITTED] Locked standalone game 6
├── b1-k1-w7-producten-monteren.html          # [GENERATED & COMMITTED] Locked standalone game 7
├── b1-k1-w8-werkplek-opruimen.html           # [GENERATED & COMMITTED] Locked standalone game 8
├── p2-k1-w1-werkzaamheden-verdelen.html      # [GENERATED & COMMITTED] Locked standalone game 9
├── p2-k1-w2-kwaliteit-voorschriften.html     # [GENERATED & COMMITTED] Locked standalone game 10
├── p2-k1-w3-overleggen-derden.html           # [GENERATED & COMMITTED] Locked standalone game 11
├── p2-k1-w4-voortgang-bewaken.html           # [GENERATED & COMMITTED] Locked standalone game 12
├── p2-k1-w5-rapporteren-leidinggevende.html  # [GENERATED & COMMITTED] Locked standalone game 13
├── docs/
│   └── canvas-embeds.md                      # [GENERATED] All 14 ready-to-paste Canvas <iframe> embed snippets
├── src/
│   ├── shared/
│   │   ├── manifest.js                       # Authoritative catalog of all 13 KD werkprocessen
│   │   ├── design-system.css                 # Full Westpoort + carpentry studio UI CSS + @media print
│   │   ├── logo-svg.js                       # Inline SVG MBO College Westpoort emblem, wordmark & favicon
│   │   ├── audio.js                          # Synthesized Web Audio carpentry foley + mute toggle
│   │   ├── svg-workshop.js                   # Shared SVG <defs> textures, hatching, gradients & craft widgets
│   │   ├── shell.js                          # Shared game engine, embed mode, checklist, feedback, certificate
│   │   ├── game-registry.js                  # Maps game IDs to game modules (with build-time bundling)
│   │   └── thumbnails-svg.js                 # Custom mini-SVG visual previews for all 13 portal cards (M5)
│   ├── portal/
│   │   └── portal.js                         # Combined hub UI, filters, progress dashboard, game switcher (M5)
│   └── games/
│       ├── b1-k1-w1.js                       # M2
│       ├── b1-k1-w2.js                       # M2
│       ├── b1-k1-w3.js                       # M2
│       ├── b1-k1-w4.js                       # M2
│       ├── b1-k1-w5.js                       # M3
│       ├── b1-k1-w6.js                       # M3
│       ├── b1-k1-w7.js                       # M3
│       ├── b1-k1-w8.js                       # M3
│       ├── p2-k1-w1.js                       # M4
│       ├── p2-k1-w2.js                       # M4
│       ├── p2-k1-w3.js                       # M4
│       ├── p2-k1-w4.js                       # M4
│       └── p2-k1-w5.js                       # M4
├── scripts/
│   ├── build.mjs                             # Zero-dep Node 22 bundler & static invariant verifier (M1)
│   └── generate-embeds.mjs                   # Generates docs/canvas-embeds.md & README embed section (M1/M5)
└── tests/
    ├── unit/                                 # `node --test` unit & build-invariant tests (Implementation Track)
    │   ├── foundation.test.mjs               # M1
    │   ├── b1-w1-w4.test.mjs                 # M2
    │   ├── b1-w5-w8.test.mjs                 # M3
    │   ├── p2-w1-w5.test.mjs                 # M4
    │   └── integration.test.mjs              # M5
    └── e2e/                                  # `python3 -m unittest` Playwright headless Chromium E2E suite (E2E Track)
        └── ...                               # Owned by E2E Testing Track (defined in TEST_INFRA.md)
```
