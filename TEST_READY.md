# E2E Test Suite Ready — KD-Timmeren-2022

> **Status:** **READY** (Verified & Gate PASSED across 3 iterations: 2/2 Reviewers APPROVE, 2/2 Challengers PASS, Forensic Integrity Auditor CLEAN)  
> **Runtime Stack:** Python `3.12.16` stdlib (`unittest`) + pre-installed `playwright 1.65.2` (`/opt/ms-playwright/chromium-1255`) — **zero package installs required**  
> **Architecture Reference:** [TEST_INFRA.md](TEST_INFRA.md) & [PROJECT.md](PROJECT.md)

---

## 1. Exact Runner Commands

Run all commands from the repository root (`/home/antigravity/meuwsene-rocva/KD-Timmeren-2022`):

```bash
# Syntax check across all E2E modules
python3 -m py_compile tests/e2e/*.py

# Harness Self-Check (24 positive + negative + regression synthetic fixture tests)
python3 -m unittest tests/e2e/test_harness_selfcheck.py -v

# Tier 1 — Feature Coverage (98 distinct tests across all 14 HTML deliverables & F1–F26)
python3 -m unittest tests/e2e/test_tier1_features.py -v

# Tier 2 — Boundary & Corner Cases (71 tests: 3 viewports, SVG overlap/clip, overflow, touch, isolation, cert/score, reset, embed, storage, offline)
python3 -m unittest tests/e2e/test_tier2_boundaries.py -v

# Tier 3 — Cross-Feature Pairwise Combinations (7 pairwise workflow tests)
python3 -m unittest tests/e2e/test_tier3_cross_feature.py -v

# Tier 4 — Real-World MBO Student & Teacher Application Scenarios (8 scenarios S1–S8)
python3 -m unittest tests/e2e/test_tier4_scenarios.py -v

# Full Suite (all 208 discoverable tests across Self-Check + Tiers 1–4)
python3 -m unittest discover -s tests/e2e -v
```

### Optional Environment Flags
- Default mode stubs `cdn.tailwindcss.com` and Google Fonts in 0ms for deterministic, flake-free execution while exercising the offline-safe inline Design System (and keeps dedicated `offline=True` tests that abort CDN requests via `page.route`).
- To test against live external CDNs: `E2E_ALLOW_LIVE_CDN=1 python3 -m unittest discover -s tests/e2e -v`.

---

## 2. Verified Coverage Counts per Tier

| Module | Tier | Target Minimum | Verified Discoverable Count |
|---|---|---:|---:|
| `tests/e2e/test_harness_selfcheck.py` | Harness Self-Check (Positive + Negative + Regression) | `>= 10` | **24** |
| `tests/e2e/test_tier1_features.py` | Tier 1 — Feature Coverage | `>= 80` | **98** |
| `tests/e2e/test_tier2_boundaries.py` | Tier 2 — Boundary & Corner Cases | `>= 50` | **71** |
| `tests/e2e/test_tier3_cross_feature.py` | Tier 3 — Cross-Feature Pairwise | `>= 7` | **7** |
| `tests/e2e/test_tier4_scenarios.py` | Tier 4 — Real-World Application Scenarios | `>= 8` | **8** |
| **Total Discoverable Suite** | **Self-Check + Tiers 1–4** | **`>= 155`** | **208** |

- `python3 -m py_compile tests/e2e/*.py`: **PASS** (`exit 0`)
- `python3 -m unittest tests/e2e/test_harness_selfcheck.py -v`: **24/24 PASS** (`OK`)
- `unittest.defaultTestLoader.discover("tests/e2e")`: **208 tests**, **0 loader errors**, **0 `skipTest`** (missing deliverables fail loudly with `AssertionError`)

---

## 3. Complete Feature Coverage Checklist (`F1`–`F26`)

- [x] **F1 — MBO College Westpoort Huisstijl & Design System** (`#ED1A3B` / `#1B1918` / `#F4F5F7`, offline-safe inline CSS + Tailwind CDN, Dutch copy): Tier 1 (`TestTier1StandaloneArtifacts`, `TestTier1BrandingAndRuntimeHealth`), Tier 2 (`TestTier2OfflineCdnFallback`), Tier 3 (`T3.4`, `T3.5`, `T3.7`), Tier 4 (`S5`, `S8`).
- [x] **F2 — Inline SVG School Logo & Favicon** (zero external images): Tier 1 (`TestTier1StandaloneArtifacts`, `TestTier1BrandingAndRuntimeHealth`), Tier 2 (`TestTier2CertificateAndScoring`), Tier 3 (`T3.4`, `T3.5`), Tier 4 (`S3`, `S8`).
- [x] **F3 — Procedural Carpentry SVG/Canvas Graphics Library** (`svg[data-testid="game-svg"]`, `<defs>`, multi-primitive craft, `prefers-reduced-motion`): Tier 1 (`TestTier1SvgStageRichness`, `TestTier1PortalHub`), Tier 2 (`TestTier2MultiViewportGeometry` — 42 zero-overlap/clipping tests), Tier 3 (`T3.4`, `T3.7`), Tier 4 (`S1`, `S6`, `S8` elevated craft audit).
- [x] **F4 — Game Shell: Checklist (`>= 5` steps), Mistakes, Norm Feedback & `"Opnieuw"` Reset**: Tier 1 (`TestTier1GameShellUI`), Tier 2 (`TestTier2CertificateAndScoring`, `TestTier2ResetBehavior`), Tier 3 (`T3.1`), Tier 4 (`S1`, `S2`, `S3`, `S7`).
- [x] **F5 — Synthesized Web Audio Foley + Persistent Mute Toggle**: Tier 1 (`TestTier1AudioAndPersistence`, `TestTier1GameShellUI`), Tier 2 (`TestTier2SandboxedStorageFallback`), Tier 3 (`T3.3`, `T3.7`), Tier 4 (`S5`, `S6`).
- [x] **F6 — Canvas Embed & Iframe Auto-Detection** (`?embed=true`, `?embed=1`, cross-origin `iframe` → `body.is-embed`, `.wp-hide-embed` hidden): Tier 1 (`TestTier1EmbedMode` — 16 tests), Tier 2 (`TestTier2EmbedQueryVariations`), Tier 3 (`T3.3`, `T3.7`), Tier 4 (`S4` cross-origin `850px` Canvas host).
- [x] **F7 — Tablet, Touch (`>= 44px`), Keyboard (`Tab`/`Enter`/`Space`, `aria-live`) & Zero Horizontal Overflow**: Tier 1 (`TestTier1KeyboardAccessibility`), Tier 2 (`TestTier2MultiViewportGeometry` across `1280×800`, `1024×768`, `390×844`), Tier 3 (`T3.3`), Tier 4 (`S4`, `S5`, `S6`, `S8`).
- [x] **F8 — `>= 80%` Printable A4 PDF Certificate + Student Name Validation + `< 80%` Retry Panel**: Tier 1 (`TestTier1GameShellUI`), Tier 2 (`TestTier2CertificateAndScoring`), Tier 3 (`T3.1`, `T3.5` `@media print`, `T3.6`), Tier 4 (`S1`, `S2`, `S3` A4 `page.pdf()`, `S4`, `S7`).
- [x] **F9 — Safe `localStorage` Persistence (`wp_kd_timmeren_2022_v1`, `try/catch` Sandbox Fallback)**: Tier 1 (`TestTier1AudioAndPersistence`), Tier 2 (`TestTier2SandboxedStorageFallback`), Tier 3 (`T3.2`, `T3.6`, `T3.7`), Tier 4 (`S1`, `S7`).
- [x] **F10 — Zero-Build Standalone HTML Deliverables & Repo Hygiene**: Tier 1 (`TestTier1StandaloneArtifacts`, `TestTier1RepoAndCanvasDocs`), Tier 2 (`TestTier2LockedIsolation`, `TestTier2OfflineCdnFallback`), Tier 3 (`T3.4` direct `file://`), Tier 4 (`S8`).
- [x] **F11 — `B1-K1-W1`: Richt werkplek in** (`b1-k1-w1-werkplek-inrichten.html`): Tiers 1–4 (`S1`, `S4`, `S5`, `S6`, `S8`).
- [x] **F12 — `B1-K1-W2`: Zet bouwwerk uit en controleert maatvoering** (`b1-k1-w2-uitzetten-maatvoering.html`): Tiers 1–4 (`T3.3`, `S1`, `S8`).
- [x] **F13 — `B1-K1-W3`: Verwijdert constructiedelen** (`b1-k1-w3-constructiedelen-verwijderen.html`): Tiers 1–4 (`S1`, `S4`, `S7`, `S8`).
- [x] **F14 — `B1-K1-W4`: Stelt hulp- en/of ondersteuningsconstructies** (`b1-k1-w4-hulpconstructies-stellen.html`): Tiers 1–4 (`T3.6`, `S1`, `S5`, `S8`).
- [x] **F15 — `B1-K1-W5`: Bewerkt bouwmaterialen** (`b1-k1-w5-bouwmaterialen-bewerken.html`): Tiers 1–4 (`T3.1`, `S2`, `S8`).
- [x] **F16 — `B1-K1-W6`: Plaatst prefab elementen (ruwbouw)** (`b1-k1-w6-prefab-elementen-plaatsen.html`): Tiers 1–4 (`T3.7`, `S2`, `S4`, `S8`).
- [x] **F17 — `B1-K1-W7`: Monteert producten en onderdelen (afbouw)** (`b1-k1-w7-producten-monteren.html`): Tiers 1–4 (`S2`, `S5`, `S8`).
- [x] **F18 — `B1-K1-W8`: Ruimt werkplek op** (`b1-k1-w8-werkplek-opruimen.html`): Tiers 1–4 (`S2`, `S7`, `S8`).
- [x] **F19 — `P2-K1-W1`: Verdeelt werkzaamheden en begeleidt collega's** (`p2-k1-w1-werkzaamheden-verdelen.html`): Tiers 1–4 (`S3`, `S8`).
- [x] **F20 — `P2-K1-W2`: Bewaakt kwaliteit en controleert op naleving van voorschriften** (`p2-k1-w2-kwaliteit-voorschriften.html`): Tiers 1–4 (`T3.3`, `S3`, `S5`, `S6`, `S8`).
- [x] **F21 — `P2-K1-W3`: Overlegt en stemt af met derden** (`p2-k1-w3-overleggen-derden.html`): Tiers 1–4 (`S3`, `S8`).
- [x] **F22 — `P2-K1-W4`: Bewaakt voortgang** (`p2-k1-w4-voortgang-bewaken.html`): Tiers 1–4 (`S3`, `S8`).
- [x] **F23 — `P2-K1-W5`: Rapporteert aan leidinggevende (Praktijkexamen)** (`p2-k1-w5-rapporteren-leidinggevende.html`): Tiers 1–4 (`T3.1`, `T3.5`, `S3` A4 PDF, `S4`, `S5`, `S8`).
- [x] **F24 — Combined Hub Portal (`index.html`) + 13 Locked Standalone Files**: Tier 1 (`TestTier1PortalHub`, `TestTier1StandaloneArtifacts`, `TestTier1EmbedMode`), Tier 2 (`TestTier2LockedIsolation`), Tier 3 (`T3.2`, `T3.4`), Tier 4 (`S1`, `S3`, `S5`, `S6`, `S8`).
- [x] **F25 — GitHub Pages Readiness & Canvas `<iframe>` Embed Deliverables**: Tier 1 (`TestTier1RepoAndCanvasDocs`), Tier 2 (`TestTier2EmbedQueryVariations`), Tier 3 (`T3.3`, `T3.7`), Tier 4 (`S4`).
- [x] **F26 — Pre-Delivery Technical, Visual & E2E Verification**: Full 208-test suite (`test_harness_selfcheck.py` + Tiers 1–4 including `S8` all-14 visual screenshot & geometry craft audit).
