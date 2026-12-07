# E2E Test Infrastructure — KD-Timmeren-2022

> **Scope:** Independent, opaque-box, requirement-driven Playwright headless Chromium E2E test suite covering all **14 root HTML deliverables** (`index.html` + 13 locked standalone werkproces files for `B1-K1-W1`..`W8` and `P2-K1-W1`..`W5`) and all **26 Feature Inventory items (`F1`–`F26`)** defined in `PROJECT.md`.

---

## 1. Test Philosophy

1. **Opaque-Box & Requirement-Driven:**
   - Every test evaluates user-observable behavior, rendered DOM/SVG geometry, accessibility semantics, and documented public interfaces (`PROJECT.md`, `StartPrompt`, `KD_Timmeren_2022.pdf`).
   - Zero imports from `src/`, zero reads or writes of private JS internals (`window.__game`, `engine.completeStep`, etc.), and zero hidden debug/cheat hooks.
2. **Zero-Install Native Stack:**
   - Runs strictly on pre-installed Python `3.12.16` stdlib (`unittest`, `http.server`, `tempfile`, `pathlib`, `re`, `json`, `math`, `threading`, `atexit`) + pre-installed `playwright 1.65.2` + pre-installed headless Chromium. Zero `pip` or `npm` installs required.
3. **Four-Tier Testing Pyramid + Synthetic Self-Check:**
   - **Self-Check (`tests/e2e/test_harness_selfcheck.py` — 24 tests):** 9 positive + 11 negative + 4 targeted Round 2 regression synthetic HTML fixtures inside `tempfile.TemporaryDirectory` proving every geometry (subtle/rotated/mixed/visibility SVG overlaps + 45° SAT), visual, security, offline, print (`visibility:hidden`/`visible` + nested `print-btn` leak), and complex playthrough detector fires accurately on real defects and passes cleanly on compliant HTML.
   - **Tier 1 — Feature Coverage (`tests/e2e/test_tier1_features.py` — 98 tests):** Isolated per-deliverable and per-feature verification across all 14 root HTML files, portal hub, audio/storage, and GitHub Pages / Canvas embed docs.
   - **Tier 2 — Boundary & Corner Cases (`tests/e2e/test_tier2_boundaries.py` — 71 tests):** Multi-viewport geometry/SVG-overlap/clipping/overflow/touch stress across Desktop (`1280×800`), iPad (`1024×768`), and Mobile (`390×844`) for all 14 deliverables (`42` tests), locked standalone isolation (`13` tests), certificate validation & JS `Math.round` scoring boundaries (`6` tests), mid/post-game `Opnieuw` reset (`2` tests), embed query variations (`4` tests), sandboxed `localStorage` `SecurityError` fallback (`2` tests), and offline CDN-blocked fallback (`2` tests).
   - **Tier 3 — Cross-Feature Interactions (`tests/e2e/test_tier3_cross_feature.py` — 7 tests):** Pairwise feature combinations (mistake→norm feedback→reset→pass→certificate chain, portal filter→launch→complete→return→reload persistence, embed+iPad+touch+keyboard+mute persistence, direct `file://` protocol across all 14 deliverables, `@media print` isolation, cross-exercise student name persistence, and offline+sandboxed storage+embed triple fault tolerance).
   - **Tier 4 — Real-World MBO Application Scenarios (`tests/e2e/test_tier4_scenarios.py` — 8 scenarios):** Complete end-to-end MBO Level 2/3 student, Canvas LMS teacher, offline iPad classroom, keyboard-only accessibility, fail-to-mastery, and full visual/SVG craft QA workflows (`S1`–`S8`).
4. **Honest Failure & Progressive Testability:**
   - The entire suite imports and discovers cleanly with `python3 -m unittest discover -s tests/e2e` before implementation finishes.
   - Missing root HTML deliverables ALWAYS fail loudly via `require_deliverable()` (`AssertionError`, NEVER `skipTest()`), preventing false greens during integration.

---

## 2. Complete Feature Inventory Mapping (`F1`–`F26`)

Every single feature from `PROJECT.md § Feature Inventory` is explicitly mapped across Tiers 1–4 with zero gaps:

| Feature | Summary (`PROJECT.md`) | Tier 1 (`test_tier1_features.py`) | Tier 2 (`test_tier2_boundaries.py`) | Tier 3 (`test_tier3_cross_feature.py`) | Tier 4 (`test_tier4_scenarios.py`) |
|---|---|---|---|---|---|
| **F1** | MBO College Westpoort Huisstijl (`#ED1A3B`/`#1B1918`/`#F4F5F7`, inline CSS + Tailwind CDN, Dutch copy) | `TestTier1StandaloneArtifacts` (14), `TestTier1BrandingAndRuntimeHealth` (14) | `TestTier2OfflineCdnFallback` (2) | `test_direct_file_protocol_all_14_deliverables`, `test_offline_cdn_blocked_plus_blocked_storage_plus_embed`, `test_print_media_emulation_certificate_isolation` | `S5` (Offline iPad), `S8` (All-14 Visual Audit) |
| **F2** | Inline SVG School Logo & `data:image/svg+xml` Favicon (zero external images) | `TestTier1StandaloneArtifacts` (14), `TestTier1BrandingAndRuntimeHealth` (14) | `TestTier2CertificateAndScoring.test_cert_score_ge_80_unlocks_certificate_fields_and_print` | `test_direct_file_protocol_all_14_deliverables`, `test_print_media_emulation_certificate_isolation` | `S3` (Exam A4 PDF Logo), `S8` (Portal + Game SVG Audit) |
| **F3** | Procedural Carpentry SVG/Canvas Graphics (`svg[data-testid="game-svg"]`, `<defs>`, multi-primitive art, `prefers-reduced-motion`) | `TestTier1SvgStageRichness` (13), `TestTier1PortalHub.test_portal_cards_have_mini_svg_previews` | `TestTier2MultiViewportGeometry` (42: zero overlap/clipping) | `test_direct_file_protocol_all_14_deliverables`, `test_offline_cdn_blocked_plus_blocked_storage_plus_embed` | `S1` (SVG Stage Check), `S6` (Reduced Motion), `S8` (Elevated Craft Audit: `>=2 defs`, `>=25 prims`, `>=3 types`, `>=4 fills`) |
| **F4** | Game Shell: Checklist (`>=5` steps), Mistakes, Dutch Norm Feedback, `"Opnieuw"`, Scoring Formula | `TestTier1GameShellUI` (13) | `TestTier2CertificateAndScoring` (6), `TestTier2ResetBehavior` (2) | `test_mistake_feedback_reset_clean_pass_cert_chain` | `S1`, `S2`, `S3`, `S7` (Fail→Review→Reset→Pass) |
| **F5** | Synthesized Web Audio Foley + Persistent Mute Toggle | `TestTier1AudioAndPersistence` (4), `TestTier1GameShellUI` (13) | `TestTier2SandboxedStorageFallback` (2) | `test_embed_ipad_touch_keyboard_mute_persistence_combined`, `test_offline_cdn_blocked_plus_blocked_storage_plus_embed` | `S5` (Offline Touch), `S6` (Keyboard Accessibility) |
| **F6** | Canvas Embed (`?embed=true`, `?embed=1`, cross-origin `iframe` auto-detect → `body.is-embed`, `.wp-hide-embed` hidden) | `TestTier1EmbedMode` (16: 14 query + 2 iframe) | `TestTier2EmbedQueryVariations` (4) | `test_embed_ipad_touch_keyboard_mute_persistence_combined`, `test_offline_cdn_blocked_plus_blocked_storage_plus_embed` | `S4` (Cross-Origin Canvas `850px` Iframe Host) |
| **F7** | Tablet, Touch (`>=44px`), Keyboard (`tabindex="0"`, `role="button"`, `aria-live`), Responsive Zero Overflow | `TestTier1KeyboardAccessibility` (14) | `TestTier2MultiViewportGeometry` (42: Desktop/iPad/Mobile overflow + touch targets) | `test_embed_ipad_touch_keyboard_mute_persistence_combined` | `S4` (`850px` Column), `S5` (iPad `1024×768` Touch), `S6` (Keyboard-Only), `S8` (Multi-Viewport Geometry) |
| **F8** | `>= 80%` Printable A4 PDF Certificate + Name Validation + `< 80%` Retry Panel | `TestTier1GameShellUI` (13: result panel hidden initially) | `TestTier2CertificateAndScoring` (6: empty/whitespace block, `>=80%` cert, `<80%` retry, formula, `P2-K1-W5`) | `test_mistake_feedback_reset_clean_pass_cert_chain`, `test_print_media_emulation_certificate_isolation`, `test_cross_exercise_localstorage_student_name_persistence` | `S1`, `S2`, `S3` (A4 `page.pdf()`), `S4` (Iframe Cert), `S7` (`<80%` Retry → Pass) |
| **F9** | Safe `localStorage` Persistence (`wp_kd_timmeren_2022_v1`, `try/catch` fallback) | `TestTier1AudioAndPersistence` (`test_mute_preference_persists_in_localstorage_across_reload`, `test_mute_toggle_works_inside_portal_launched_game`) | `TestTier2SandboxedStorageFallback` (2) | `test_portal_filter_launch_complete_return_reload_persistence`, `test_cross_exercise_localstorage_student_name_persistence`, `test_offline_cdn_blocked_plus_blocked_storage_plus_embed` | `S1` (Hub Storage), `S7` (Name Persistence across W3→W8) |
| **F10** | Zero-Build Standalone HTML Compiler & Repo Hygiene (14 root `.html`, `.nojekyll`, `.gitignore`) | `TestTier1StandaloneArtifacts` (14), `TestTier1RepoAndCanvasDocs` (4) | `TestTier2LockedIsolation` (13), `TestTier2OfflineCdnFallback` (2) | `test_direct_file_protocol_all_14_deliverables` | `S8` (All 14 Deliverables Audit) |
| **F11** | `B1-K1-W1`: Richt werkplek in | `*_b1_k1_w1` across Artifacts, Runtime, SVG Stage, Shell UI, Embed, Keyboard (6) + iframe autodetect | `*_b1_k1_w1` × 3 viewports + Locked Isolation + Cert/Scoring/Reset/Embed/Storage/Offline | `T3.1`, `T3.2`, `T3.4`, `T3.5`, `T3.6` | `S1`, `S4`, `S5`, `S6`, `S8` |
| **F12** | `B1-K1-W2`: Zet bouwwerk uit en controleert maatvoering | `*_b1_k1_w2` across Artifacts, Runtime, SVG Stage, Shell UI, Embed, Keyboard (6) | `*_b1_k1_w2` × 3 viewports + Locked Isolation | `T3.3`, `T3.4` | `S1`, `S8` |
| **F13** | `B1-K1-W3`: Verwijdert constructiedelen | `*_b1_k1_w3` across Artifacts, Runtime, SVG Stage, Shell UI, Embed, Keyboard (6) | `*_b1_k1_w3` × 3 viewports + Locked Isolation | `T3.4` | `S1`, `S4` (Cross-origin no-query iframe), `S7` (`<80%` Fail→Reset→Pass), `S8` |
| **F14** | `B1-K1-W4`: Stelt hulp- en/of ondersteuningsconstructies | `*_b1_k1_w4` across Artifacts, Runtime, SVG Stage, Shell UI, Embed, Keyboard (6) | `*_b1_k1_w4` × 3 viewports + Locked Isolation | `T3.4`, `T3.6` | `S1`, `S5`, `S8` |
| **F15** | `B1-K1-W5`: Bewerkt bouwmaterialen | `*_b1_k1_w5` across Artifacts, Runtime, SVG Stage, Shell UI, Embed, Keyboard (6) | `*_b1_k1_w5` × 3 viewports + Locked Isolation | `T3.1`, `T3.4` | `S2`, `S8` |
| **F16** | `B1-K1-W6`: Plaatst prefab elementen (ruwbouw) | `*_b1_k1_w6` across Artifacts, Runtime, SVG Stage, Shell UI, Embed, Keyboard (6) | `*_b1_k1_w6` × 3 viewports + Locked Isolation | `T3.4`, `T3.7` | `S2`, `S4`, `S8` |
| **F17** | `B1-K1-W7`: Monteert producten en onderdelen (afbouw) | `*_b1_k1_w7` across Artifacts, Runtime, SVG Stage, Shell UI, Embed, Keyboard (6) | `*_b1_k1_w7` × 3 viewports + Locked Isolation | `T3.4` | `S2`, `S5`, `S8` |
| **F18** | `B1-K1-W8`: Ruimt werkplek op | `*_b1_k1_w8` across Artifacts, Runtime, SVG Stage, Shell UI, Embed, Keyboard (6) | `*_b1_k1_w8` × 3 viewports + Locked Isolation | `T3.4` | `S2`, `S7` (Name Persistence), `S8` |
| **F19** | `P2-K1-W1`: Verdeelt werkzaamheden en begeleidt collega's | `*_p2_k1_w1` across Artifacts, Runtime, SVG Stage, Shell UI, Embed, Keyboard (6) | `*_p2_k1_w1` × 3 viewports + Locked Isolation | `T3.4` | `S3`, `S8` |
| **F20** | `P2-K1-W2`: Bewaakt kwaliteit en controleert op naleving | `*_p2_k1_w2` across Artifacts, Runtime, SVG Stage, Shell UI, Embed, Keyboard (6) | `*_p2_k1_w2` × 3 viewports + Locked Isolation | `T3.3`, `T3.4` | `S3`, `S5`, `S6` (SVG Hotspot Keyboard), `S8` |
| **F21** | `P2-K1-W3`: Overlegt en stemt af met derden | `*_p2_k1_w3` across Artifacts, Runtime, SVG Stage, Shell UI, Embed, Keyboard (6) | `*_p2_k1_w3` × 3 viewports + Locked Isolation | `T3.4` | `S3`, `S8` |
| **F22** | `P2-K1-W4`: Bewaakt voortgang | `*_p2_k1_w4` across Artifacts, Runtime, SVG Stage, Shell UI, Embed, Keyboard (6) | `*_p2_k1_w4` × 3 viewports + Locked Isolation | `T3.4` | `S3`, `S8` |
| **F23** | `P2-K1-W5`: Rapporteert aan leidinggevende (Praktijkexamen) | `*_p2_k1_w5` across Artifacts, Runtime, SVG Stage, Shell UI, Embed, Keyboard (6) | `*_p2_k1_w5` × 3 viewports + Locked Isolation + `test_exam_p2_k1_w5_certificate_unlock_boundary` | `T3.1`, `T3.4`, `T3.5` | `S3` (Culminating Exam + A4 `page.pdf()`), `S4`, `S5`, `S8` |
| **F24** | Combined Hub Portal (`index.html`) + 13 Locked Standalone Files | `TestTier1PortalHub` (6), `TestTier1StandaloneArtifacts` (14), `TestTier1EmbedMode` (16) | `TestTier2LockedIsolation` (13), `TestTier2MultiViewportGeometry` (`*_index` × 3), `TestTier2OfflineCdnFallback` (`portal`), `TestTier2SandboxedStorageFallback` (`portal`) | `T3.2`, `T3.4` | `S1`, `S3`, `S5`, `S6`, `S8` |
| **F25** | GitHub Pages Readiness & Canvas `<iframe>` Embed Deliverables | `TestTier1RepoAndCanvasDocs` (4: `.nojekyll`, `.gitignore`, `README.md`, `docs/canvas-embeds.md`) | `TestTier2EmbedQueryVariations` (4) | `T3.3`, `T3.7` | `S4` (Cross-Origin Canvas `850px` Iframe Host) |
| **F26** | Pre-Delivery Technical, Visual & E2E Verification | Full Tier 1 (98) + `test_harness_selfcheck.py` (24) | Full Tier 2 (71) | Full Tier 3 (7) | Full Tier 4 (`S1`–`S8`, incl. `S8` All-14 Temp PNG + Geometry Audit) |

---

## 3. Test Architecture

### 3.1 Module Layout (`tests/e2e/`)
- `tests/e2e/__init__.py` — Package docstring.
- `tests/e2e/harness.py` — Authoritative `Deliverable` manifest (`PORTAL_DELIVERABLE`, `GAME_DELIVERABLES`, `ALL_DELIVERABLES`, `GAMES_BY_ID`, `B1_GAMES`, `P2_GAMES`), `require_deliverable()`, thread-safe ephemeral `LocalStaticServer` with zero-disk `/__canvas_host__?src=...&w=850&h=760&sandbox=0|1` virtual route (supporting both same-origin and cross-origin Canvas `<iframe>` hosting), singleton headless Chromium manager (`get_browser()`, `get_repo_server()`, `shutdown_all()` via `atexit`), isolated per-test `PageSession` with context-level `route("**/*")` policy (`stub` / `offline` / `live`), and `PlaywrightTestCase` mixin.
- `tests/e2e/helpers.py` — Unified `Page | Frame` auditors and opaque-box playthrough engine:
  - **SVG Geometry Engine:**
    - `find_svg_text_overlaps` / `assert_no_svg_text_overlaps`: leaf `<tspan>` / `<text>` / mixed direct-text `Range` extractor honoring CSS `visibility` override semantics, applying `minOverlapYRatio` (`0.22 * lineThickness`) strictly to same-`<text>` multi-line `<tspan>` pairs, direct `1.5px` thresholds to separate `<text>` elements (catching subtle 3–5px and rotated 90° collisions), and 2D SAT oriented-quad verification for diagonal (`45°`) labels.
    - `find_svg_text_clipping` / `assert_no_svg_text_clipping`: intersects `svg.getBoundingClientRect()` with `svg.getScreenCTM()`-projected `viewBox` rect (`margin_px=2.5`) and horizontal viewport bounds.
  - **Layout, Touch, Craft, Print, Embed & Security Auditors:**
    - `audit_horizontal_overflow`, `audit_touch_targets` (`>= 43.5px` on HTML buttons/controls and `<input type="range">` directly or via `<label>`; `>= 43.5px` on Desktop/iPad SVG hotspots, `>= 28.0px` on `390px` Mobile SVG hotspots), `audit_rich_svg_stage` (with ancestor `display`/`opacity` check), `audit_print_media_isolation` (CSS `visibility`-override compliant, always flagging leaked interactive controls even inside `#wp-cert-printable`, `try...finally` restoring `media="screen"`), `audit_embed_mode`, `audit_locked_standalone`, `audit_static_html_invariants` (strips `<style>`/`<script>` before locked HTML markup checks), `verify_certificate_flow`.
  - **Opaque-Box Playthrough & Mistake-Trigger Engine:**
    - `read_game_snapshot` (exact class-token matching), `compute_js_score`, `compute_min_mistakes_to_fail`, `discover_game_controls`, `trigger_realistic_mistake`, `calibrate_sliders` (coarse-to-fine + dense full-range fallback), `execute_recorded_action`, `run_discovery_loop` (separate slider vs checkbox/select tracking, full `<select>` option/combination probing, multi-item two-click pairing state preservation), `play_game_to_pass` (Discover → Reset → Clean Replay), `play_game_to_fail`, and declarative `GAME_PROFILES` for all 13 werkprocessen.
- `tests/e2e/test_harness_selfcheck.py` — 24 self-contained positive, negative & regression synthetic fixture tests inside `tempfile.TemporaryDirectory`.
- `tests/e2e/test_tier1_features.py` — 98 isolated Tier 1 tests.
- `tests/e2e/test_tier2_boundaries.py` — 71 boundary & multi-viewport Tier 2 tests.
- `tests/e2e/test_tier3_cross_feature.py` — 7 pairwise cross-feature Tier 3 tests.
- `tests/e2e/test_tier4_scenarios.py` — 8 end-to-end MBO application scenarios.

### 3.2 Network & Error Collection Policy
- **`stub` (default unless `E2E_ALLOW_LIVE_CDN=1`):** Local `127.0.0.1` / `file://` URLs continue natively; external `cdn.tailwindcss.com` resolves in 0ms to `window.tailwind = window.tailwind || {};` (exercising the offline-safe inline Design System with zero external flakiness); external images are logged and fail `assert_no_errors()`.
- **`offline` (`offline=True`):** External requests are aborted via `route.abort("internetdisconnected")`. Chromium's expected external-CDN-abort resource log is segregated into `expected_offline_errors`, while ANY `pageerror` (e.g., unguarded `tailwind.config`), ANY JS `console.error`, or ANY local request failure still fails the test immediately.
- **`live` (`E2E_ALLOW_LIVE_CDN=1`):** External CDN requests pass through live.

### 3.3 Progressive Testability Assumptions (Accessibility Best Practices)
The opaque-box playthrough engine requires **zero** private JS hooks and relies exclusively on the public DOM contracts in `PROJECT.md § Interface Contracts § 3` plus standard HTML/ARIA semantics:
1. Interactive SVG hotspots carry `role="button"`, `tabindex="0"`, and a descriptive Dutch `aria-label`.
2. Completed checklist items inside `[data-wp-role="checklist"]` expose `data-done="true"` or `aria-checked="true"` (or `✓`), and `[data-wp-role="progress"]` displays `"X / Y"` (or `"X van Y"`).
3. Selected items in two-click pairing exercises expose `aria-pressed="true"` or `aria-selected="true"`.
4. Solved controls become `disabled` or `aria-disabled="true"`.
5. Continuous calibration widgets (`b1-k1-w2`, `b1-k1-w4`, `b1-k1-w5`, `b1-k1-w7`) render visible live numeric/status alignment readouts (e.g., `mm` readout + `.is-ok` / `[data-status="ok"]` / green indicator).
6. `[data-wp-role="feedback"]` exposes `aria-live="polite"` (or `assertive`) and displays substantive (`>= 20` chars) Dutch normative explanations on every mistake.

---

## 4. Tier 4 Real-World Application Scenarios (`S1`–`S8`)

| ID | Method (`tests/e2e/test_tier4_scenarios.py`) | Real-World MBO Persona & Workflow |
|---|---|---|
| **S1** | `test_scenario_1_timmerman_niv2_basisdeel_w1_to_w4_workflow` | **Timmerman Niv. 2 student** ("Daan Vermeer", `TIM-2A`) filtering `B1-K1` in `index.html` and completing `W1`..`W4` with mistake→norm feedback→reset→pass, certificate validation, hub return, and persisted `localStorage` scores. |
| **S2** | `test_scenario_2_timmerman_niv23_bewerken_prefab_afbouw_opruimen_w5_to_w8` | **Timmerman Niv. 2/3 student** ("Noor Bakker", `TIM-2B`) completing locked standalone `B1-K1-W5`..`W8` with locked isolation, realistic safety/PKVW/waste mistakes, recovery, and verified certificates. |
| **S3** | `test_scenario_3_allround_niv3_profieldeel_p2_w1_to_w5_exam_pdf` | **Allround Timmerman Niv. 3 student** ("Lotte Hendriks", `ALL-3A`) filtering `P2-K1` in `index.html`, completing `P2-K1-W1`..`W4`, completing culminating Praktijkexamen `P2-K1-W5`, verifying `@media print` isolation, and generating a real in-memory A4 PDF (`page.pdf()`, valid `%PDF-` header, `> 3000` bytes). |
| **S4** | `test_scenario_4_teacher_canvas_lms_iframe_embed_column` | **Teacher** embedding locked modules (`b1-k1-w1?embed=true`, `b1-k1-w6?embed=true`, `p2-k1-w5?embed=true`, and no-query `b1-k1-w3`) inside a genuine **cross-origin** Canvas `850px` iframe host (second ephemeral local HTTP port), verifying embed auto-detection, isolation, geometry, and full in-iframe completion + certificate flow. |
| **S5** | `test_scenario_5_ipad_classroom_offline_touch_workflow` | **iPad classroom student** (`1024×768`, `has_touch=True`) completely offline (`cdn.tailwindcss.com` & Google Fonts aborted), auditing `index.html` + 5 diverse games for inline Westpoort CSS, zero overflow, zero SVG text overlap/clipping, `>= 44×44px` touch targets, and full offline touch completion. |
| **S6** | `test_scenario_6_keyboard_only_portal_and_svg_hotspot_navigation` | **Keyboard-only student** (`prefers-reduced-motion: reduce`, zero mouse clicks) using `Tab`/`Enter`/`Space` to filter `B1-K1`, launch `b1-k1-w1`, focus and activate inline SVG `[role="button"][tabindex="0"]` hotspots on `b1-k1-w1` and `p2-k1-w2`, and verify `aria-live` feedback announcements. |
| **S7** | `test_scenario_7_fail_under_80_review_reset_pass_and_name_persistence` | **Student learning from failure** ("Kevin de Groot", `TIM-2C`) scoring `< 80%` on `b1-k1-w3` (verifying retry panel & locked certificate), reviewing normative mistake points, clicking `"Opnieuw"`, passing `>= 80%`, and verifying student name auto-populates on `b1-k1-w8`. |
| **S8** | `test_scenario_8_all_14_deliverables_screenshot_and_svg_richness_audit` | **Automated Visual & Graphics Craft Auditor** capturing valid PNG screenshots (`>= 8000` bytes) across all 14 deliverables (`1280×800` & `1024×768`) in a temporary directory strictly outside the repo (verified deleted in `finally`), verifying zero overflow/overlap/clipping and elevated carpentry SVG craft thresholds (`>= 2 <defs>`, `>= 25` primitives, `>= 3` primitive types, `>= 4` distinct fills/strokes; `>= 13` portal mini-SVGs with `>= 5` primitives each). |

---

## 5. Coverage Thresholds & Verification Commands

| Module | Tier | Target Minimum | Exact Verified Count |
|---|---|---:|---:|
| `tests/e2e/test_harness_selfcheck.py` | Self-Check (Positive + Negative + Regression) | `>= 10` | **24** |
| `tests/e2e/test_tier1_features.py` | Tier 1 — Feature Coverage | `>= 80` | **98** |
| `tests/e2e/test_tier2_boundaries.py` | Tier 2 — Boundaries & Viewports | `>= 50` | **71** |
| `tests/e2e/test_tier3_cross_feature.py` | Tier 3 — Cross-Feature Pairwise | `>= 7` | **7** |
| `tests/e2e/test_tier4_scenarios.py` | Tier 4 — Real-World Scenarios | `>= 8` | **8** |
| **Total Discoverable Suite** | **All Tiers + Self-Check** | **`>= 155`** | **208** |

### Canonical Runner Commands

```bash
# 1. Syntax compile check
python3 -m py_compile tests/e2e/*.py

# 2. Self-contained harness positive + negative self-check (runs before HTML build)
python3 -m unittest tests/e2e/test_harness_selfcheck.py -v

# 3. Individual tiers (once root HTML deliverables are built)
python3 -m unittest tests/e2e/test_tier1_features.py -v
python3 -m unittest tests/e2e/test_tier2_boundaries.py -v
python3 -m unittest tests/e2e/test_tier3_cross_feature.py -v
python3 -m unittest tests/e2e/test_tier4_scenarios.py -v

# 4. Full suite discovery & execution
python3 -m unittest discover -s tests/e2e -v
```
