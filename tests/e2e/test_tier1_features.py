"""Tier 1 Feature Coverage E2E tests (98 distinct discoverable unittest tests).

Covers all 14 root HTML deliverables (``index.html`` + 13 locked standalone
werkproces files) and maps directly onto Feature Inventory ``F1``–``F26``.
Uses module-level dynamic method binding so ``python3 -m unittest discover``
discovers and counts every individual deliverable check distinctly.
"""

from __future__ import annotations

import json
import re
import unittest
from typing import Callable

from tests.e2e.harness import (
    ALL_DELIVERABLES,
    B1_GAMES,
    GAME_DELIVERABLES,
    GAMES_BY_ID,
    P2_GAMES,
    PORTAL_DELIVERABLE,
    REPO_ROOT,
    STORAGE_KEY,
    Deliverable,
    PlaywrightTestCase,
    get_canvas_iframe,
    require_deliverable,
)
from tests.e2e.helpers import (
    assert_embed_mode,
    assert_rich_svg_stage,
    audit_static_html_invariants,
)


def _bind_deliverable_tests(
    cls: type[unittest.TestCase],
    deliverables: tuple[Deliverable, ...],
    prefix: str,
    runner: Callable[[unittest.TestCase, Deliverable], None],
) -> None:
    """Attach distinct ``test_<prefix>_<py_id>`` methods onto ``cls``."""
    for item in deliverables:
        method_name = f"test_{prefix}_{item.py_id}"

        def _make(d: Deliverable) -> Callable[[unittest.TestCase], None]:
            def _test(self: unittest.TestCase) -> None:
                runner(self, d)

            _test.__name__ = method_name
            _test.__doc__ = f"{prefix} for {d.code} ({d.filename})"
            return _test

        setattr(cls, method_name, _make(item))


# ---------------------------------------------------------------------------
# Class 1: Static Standalone Artifact Checks (14 tests)
# ---------------------------------------------------------------------------


class TestTier1StandaloneArtifacts(unittest.TestCase):
    """Static self-containment, branding token, and structure checks for all 14 HTML files."""


def _check_standalone_artifact(self: unittest.TestCase, d: Deliverable) -> None:
    path = require_deliverable(d.filename)
    res = audit_static_html_invariants(
        path,
        is_locked=not d.is_portal,
        expected_code=None if d.is_portal else d.code,
    )
    self.assertTrue(
        res["passed"],
        f"Static HTML invariant check failed for {d.filename}:\n- "
        + "\n- ".join(res["reasons"]),
    )


_bind_deliverable_tests(
    TestTier1StandaloneArtifacts,
    ALL_DELIVERABLES,
    "standalone_artifact",
    _check_standalone_artifact,
)


# ---------------------------------------------------------------------------
# Class 2: Runtime Branding & Zero Errors (14 tests)
# ---------------------------------------------------------------------------


class TestTier1BrandingAndRuntimeHealth(PlaywrightTestCase):
    """Runtime Westpoort branding, inline logo, Dutch copy, and zero-error checks (14 files)."""


def _check_runtime_branding(self: PlaywrightTestCase, d: Deliverable) -> None:
    require_deliverable(d.filename)
    session = self.open_page(viewport="desktop")
    self.goto_and_wait(session, self.repo_server.url_for(d.filename))
    session.assert_no_errors()

    page = session.page
    lang = (page.locator("html").get_attribute("lang") or "").lower()
    self.assertTrue(lang.startswith("nl"), f"Expected <html lang='nl'>, got {lang!r}")

    header = page.locator('[data-wp-role="header"]').first
    self.assertTrue(header.is_visible(), f"[data-wp-role='header'] not visible on {d.filename}")

    logo_metrics = header.evaluate(
        """(hdr) => {
          const svgs = Array.from(hdr.querySelectorAll('svg'));
          return svgs.map((s) => {
            const r = s.getBoundingClientRect();
            return { w: r.width, h: r.height };
          });
        }"""
    )
    self.assertTrue(
        any(m["w"] >= 20 and m["h"] >= 20 for m in logo_metrics),
        f"Header missing visible inline <svg> logo (>=20x20px) on {d.filename}: {logo_metrics}",
    )

    # Verify Westpoort brand styling is active in CSS / computed styles
    brand_check = page.evaluate(
        """() => {
          const allCss = Array.from(document.querySelectorAll('style'))
            .map((s) => s.textContent || '')
            .join('\\n')
            .toUpperCase();
          const bodyBg = window.getComputedStyle(document.body).backgroundColor;
          const headerEl = document.querySelector('[data-wp-role="header"]');
          const headerBg = headerEl ? window.getComputedStyle(headerEl).backgroundColor : '';
          return {
            hasRed: allCss.includes('#ED1A3B') || allCss.includes('237, 26, 59'),
            hasDark: allCss.includes('#1B1918') || allCss.includes('27, 25, 24'),
            hasBg: allCss.includes('#F4F5F7') || allCss.includes('244, 245, 247'),
            bodyBg,
            headerBg,
          };
        }"""
    )
    self.assertTrue(brand_check["hasRed"], f"Missing Westpoort #ED1A3B styling on {d.filename}")
    self.assertTrue(brand_check["hasDark"], f"Missing Westpoort #1B1918 styling on {d.filename}")
    self.assertTrue(brand_check["hasBg"], f"Missing Westpoort #F4F5F7 styling on {d.filename}")

    body_text = page.evaluate("() => (document.body.innerText || '').trim()")
    self.assertGreaterEqual(len(body_text), 100, f"Visible copy too short on {d.filename}")
    self.assertIn("westpoort", body_text.lower(), f"Missing 'Westpoort' in visible copy on {d.filename}")
    for forbidden in ("lorem ipsum", "todo:", "fixme"):
        self.assertNotIn(
            forbidden,
            body_text.lower(),
            f"Placeholder text {forbidden!r} found on {d.filename}",
        )


_bind_deliverable_tests(
    TestTier1BrandingAndRuntimeHealth,
    ALL_DELIVERABLES,
    "runtime_branding_and_zero_errors",
    _check_runtime_branding,
)


# ---------------------------------------------------------------------------
# Class 3: SVG Stage Richness (13 tests)
# ---------------------------------------------------------------------------


class TestTier1SvgStageRichness(PlaywrightTestCase):
    """Interactive carpentry SVG stage richness checks for all 13 standalone games."""


def _check_svg_stage(self: PlaywrightTestCase, d: Deliverable) -> None:
    require_deliverable(d.filename)
    session = self.open_page(viewport="desktop")
    self.goto_and_wait(session, self.repo_server.url_for(d.filename))
    session.assert_no_errors()

    stage = session.page.locator('[data-wp-role="stage"]').first
    self.assertTrue(stage.is_visible(), f"[data-wp-role='stage'] not visible on {d.filename}")

    res = assert_rich_svg_stage(
        session.page,
        min_width=280,
        min_height=180,
        min_primitives=15,
        min_defs=1,
        min_primitive_types=2,
        min_distinct_fills=2,
    )
    self.assertGreaterEqual(res["vbWidth"], 400, f"viewBox width too small on {d.filename}: {res['viewBox']}")
    self.assertGreaterEqual(res["vbHeight"], 250, f"viewBox height too small on {d.filename}: {res['viewBox']}")


_bind_deliverable_tests(
    TestTier1SvgStageRichness,
    GAME_DELIVERABLES,
    "svg_stage_rendered",
    _check_svg_stage,
)


# ---------------------------------------------------------------------------
# Class 4: Game Shell UI Contract (13 tests)
# ---------------------------------------------------------------------------


class TestTier1GameShellUI(PlaywrightTestCase):
    """Shared game shell UI contract checks across all 13 standalone games."""


def _check_shell_ui(self: PlaywrightTestCase, d: Deliverable) -> None:
    require_deliverable(d.filename)
    session = self.open_page(viewport="desktop")
    self.goto_and_wait(session, self.repo_server.url_for(d.filename))
    session.assert_no_errors()
    page = session.page

    required_roles = (
        "header",
        "stage",
        "checklist",
        "feedback",
        "mistakes",
        "progress",
        "reset-btn",
        "mute-btn",
    )
    for role in required_roles:
        loc = page.locator(f'[data-wp-role="{role}"]').first
        self.assertGreater(loc.count(), 0, f"Missing [data-wp-role='{role}'] on {d.filename}")
        self.assertTrue(loc.is_visible(), f"[data-wp-role='{role}'] not visible on {d.filename}")

    step_count = page.locator(
        '[data-wp-role="checklist"] li, '
        '[data-wp-role="checklist"] [data-wp-step], '
        '[data-wp-role="checklist"] [data-step-id], '
        '[data-wp-role="checklist"] [role="listitem"]'
    ).count()
    self.assertGreaterEqual(
        step_count,
        5,
        f"Expected >= 5 checklist steps on {d.filename} (PROJECT.md contract), got {step_count}",
    )

    mistakes_text = page.locator('[data-wp-role="mistakes"]').first.inner_text()
    self.assertIn("0", mistakes_text, f"Initial mistakes counter should show 0 on {d.filename}: {mistakes_text!r}")

    reset_text = page.locator('[data-wp-role="reset-btn"]').first.inner_text().lower()
    self.assertIn("opnieuw", reset_text, f"Reset button missing 'Opnieuw' label on {d.filename}: {reset_text!r}")

    result_panel = page.locator('[data-wp-role="result-panel"]').first
    if result_panel.count() > 0:
        self.assertFalse(
            result_panel.is_visible(),
            f"[data-wp-role='result-panel'] must not be visible before completion on {d.filename}",
        )

    body_text = page.evaluate("() => document.body.innerText || ''")
    self.assertIn(d.code, body_text, f"Game KD code {d.code!r} missing from visible text on {d.filename}")


_bind_deliverable_tests(
    TestTier1GameShellUI,
    GAME_DELIVERABLES,
    "shell_ui_contract",
    _check_shell_ui,
)


# ---------------------------------------------------------------------------
# Class 5: Embed Mode & Iframe Auto-Detection (16 tests)
# ---------------------------------------------------------------------------


class TestTier1EmbedMode(PlaywrightTestCase):
    """Canvas ?embed=true query param (14 files) + real <iframe> auto-detection (2 tests)."""

    def test_iframe_autodetect_portal(self) -> None:
        require_deliverable(PORTAL_DELIVERABLE.filename)
        session = self.open_page(viewport="desktop")
        host_url = self.repo_server.canvas_host_url(f"/{PORTAL_DELIVERABLE.filename}")
        self.goto_and_wait(session, host_url)
        session.assert_no_errors()

        frame = get_canvas_iframe(session.page)
        assert_embed_mode(frame, expect_embed=True)
        self.assertTrue(frame.locator('[data-wp-role="portal-hub"]').first.is_visible())

    def test_iframe_autodetect_standalone_game(self) -> None:
        game = GAMES_BY_ID["b1-k1-w1"]
        require_deliverable(game.filename)
        session = self.open_page(viewport="desktop")
        host_url = self.repo_server.canvas_host_url(f"/{game.filename}")
        self.goto_and_wait(session, host_url)
        session.assert_no_errors()

        frame = get_canvas_iframe(session.page)
        assert_embed_mode(frame, expect_embed=True)
        self.assertTrue(frame.locator('[data-wp-role="stage"]').first.is_visible())


def _check_embed_query_mode(self: PlaywrightTestCase, d: Deliverable) -> None:
    require_deliverable(d.filename)
    session = self.open_page(viewport="ipad")
    self.goto_and_wait(session, self.repo_server.url_for(d.filename, "embed=true"))
    session.assert_no_errors()

    assert_embed_mode(session.page, expect_embed=True)
    primary_sel = '[data-wp-role="portal-hub"]' if d.is_portal else '[data-wp-role="stage"]'
    self.assertTrue(
        session.page.locator(primary_sel).first.is_visible(),
        f"Primary workspace {primary_sel} not visible in ?embed=true mode on {d.filename}",
    )


_bind_deliverable_tests(
    TestTier1EmbedMode,
    ALL_DELIVERABLES,
    "embed_query_mode",
    _check_embed_query_mode,
)


# ---------------------------------------------------------------------------
# Class 6: Keyboard Accessibility (14 tests)
# ---------------------------------------------------------------------------


class TestTier1KeyboardAccessibility(PlaywrightTestCase):
    """Keyboard focusability, Tab traversal, SVG hotspot support, and aria-live (14 files)."""


def _check_keyboard_a11y(self: PlaywrightTestCase, d: Deliverable) -> None:
    require_deliverable(d.filename)
    session = self.open_page(viewport="desktop")
    self.goto_and_wait(session, self.repo_server.url_for(d.filename))
    session.assert_no_errors()
    page = session.page

    if d.is_portal:
        roles = ("filter-all", "filter-b1", "filter-p2")
    else:
        roles = ("reset-btn", "mute-btn")

    for role in roles:
        tab_idx = page.locator(f'[data-wp-role="{role}"]').first.evaluate("el => el.tabIndex")
        self.assertGreaterEqual(tab_idx, 0, f"[data-wp-role='{role}'] not keyboard focusable on {d.filename}")

    page.keyboard.press("Tab")
    active = page.evaluate(
        """() => {
          const el = document.activeElement;
          if (!el || el === document.body || el === document.documentElement) return null;
          const r = el.getBoundingClientRect();
          return {
            tag: el.tagName,
            role: el.getAttribute('role') || '',
            tabIndex: el.tabIndex,
            visible: r.width > 0 && r.height > 0,
          };
        }"""
    )
    self.assertIsNotNone(active, f"Pressing Tab did not move focus onto an interactive element on {d.filename}")
    assert active is not None
    self.assertTrue(active["visible"], f"Focused element on first Tab is not visible on {d.filename}: {active}")

    if not d.is_portal:
        stage_interactives = page.evaluate(
            """() => {
              const els = document.querySelectorAll(
                '[data-wp-role="stage"] button:not([disabled]), ' +
                '[data-wp-role="stage"] [role="button"][tabindex="0"], ' +
                '[data-wp-role="stage"] input:not([disabled]), ' +
                '[data-wp-role="stage"] select:not([disabled]), ' +
                'main button:not([disabled]), main [role="button"][tabindex="0"]'
              );
              return els.length;
            }"""
        )
        self.assertGreaterEqual(
            stage_interactives,
            1,
            f"No keyboard-accessible interactive targets found in workspace on {d.filename}",
        )

        has_aria_live = page.evaluate(
            """() => {
              const fb = document.querySelector('[data-wp-role="feedback"]');
              if (!fb) return false;
              const check = (el) => {
                if (!el) return false;
                const live = (el.getAttribute('aria-live') || '').toLowerCase();
                const role = (el.getAttribute('role') || '').toLowerCase();
                return live === 'polite' || live === 'assertive' || role === 'status' || role === 'alert';
              };
              if (check(fb)) return true;
              if (fb.closest('[aria-live="polite"], [aria-live="assertive"], [role="status"], [role="alert"]')) return true;
              return Boolean(fb.querySelector('[aria-live="polite"], [aria-live="assertive"], [role="status"], [role="alert"]'));
            }"""
        )
        self.assertTrue(
            has_aria_live,
            f"[data-wp-role='feedback'] missing aria-live='polite'|'assertive' or role='status'|'alert' on {d.filename}",
        )


_bind_deliverable_tests(
    TestTier1KeyboardAccessibility,
    ALL_DELIVERABLES,
    "keyboard_focusable",
    _check_keyboard_a11y,
)


# ---------------------------------------------------------------------------
# Class 7: Portal Hub Functionality (6 tests)
# ---------------------------------------------------------------------------


class TestTier1PortalHub(PlaywrightTestCase):
    """Portal hub card inventory, mini-SVG previews, Kerntaak filters, and game launching."""

    def _open_portal(self):
        require_deliverable(PORTAL_DELIVERABLE.filename)
        session = self.open_page(viewport="desktop")
        self.goto_and_wait(session, self.repo_server.url_for(PORTAL_DELIVERABLE.filename))
        session.assert_no_errors()
        return session

    def test_portal_hub_renders_all_13_game_cards(self) -> None:
        session = self._open_portal()
        page = session.page
        self.assertTrue(page.locator('[data-wp-role="portal-hub"]').first.is_visible())

        for g in GAME_DELIVERABLES:
            card = page.locator(f'[data-wp-game-card="{g.id}"]').first
            self.assertGreater(card.count(), 0, f"Portal missing card [data-wp-game-card='{g.id}']")
            self.assertTrue(card.is_visible(), f"Portal card '{g.id}' is not visible")
            self.assertIn(g.code, card.inner_text(), f"Portal card '{g.id}' missing KD code {g.code}")

    def test_portal_cards_have_mini_svg_previews(self) -> None:
        session = self._open_portal()
        page = session.page
        for g in GAME_DELIVERABLES:
            metrics = page.locator(f'[data-wp-game-card="{g.id}"]').first.evaluate(
                """(card) => {
                  const svgs = Array.from(card.querySelectorAll('svg'));
                  return svgs.map((s) => {
                    const r = s.getBoundingClientRect();
                    const shapes = s.querySelectorAll('path, rect, circle, ellipse, line, polygon, polyline').length;
                    return { w: r.width, h: r.height, shapes };
                  });
                }"""
            )
            self.assertTrue(
                any(m["w"] >= 40 and m["h"] >= 30 and m["shapes"] >= 3 for m in metrics),
                f"Portal card '{g.id}' missing mini-SVG preview (>=40x30px, >=3 shapes): {metrics}",
            )

    def test_portal_filter_b1_shows_only_8_basisdeel_cards(self) -> None:
        session = self._open_portal()
        page = session.page
        page.locator('[data-wp-role="filter-b1"]').first.click()

        for g in B1_GAMES:
            self.assertTrue(
                page.locator(f'[data-wp-game-card="{g.id}"]').first.is_visible(),
                f"Expected B1 card '{g.id}' visible under filter-b1",
            )
        for g in P2_GAMES:
            loc = page.locator(f'[data-wp-game-card="{g.id}"]').first
            if loc.count() > 0:
                self.assertFalse(loc.is_visible(), f"Expected P2 card '{g.id}' hidden under filter-b1")
        session.assert_no_errors()

    def test_portal_filter_p2_shows_only_5_profieldeel_cards(self) -> None:
        session = self._open_portal()
        page = session.page
        page.locator('[data-wp-role="filter-p2"]').first.click()

        for g in P2_GAMES:
            self.assertTrue(
                page.locator(f'[data-wp-game-card="{g.id}"]').first.is_visible(),
                f"Expected P2 card '{g.id}' visible under filter-p2",
            )
        for g in B1_GAMES:
            loc = page.locator(f'[data-wp-game-card="{g.id}"]').first
            if loc.count() > 0:
                self.assertFalse(loc.is_visible(), f"Expected B1 card '{g.id}' hidden under filter-p2")
        session.assert_no_errors()

    def test_portal_filter_all_restores_13_cards(self) -> None:
        session = self._open_portal()
        page = session.page
        page.locator('[data-wp-role="filter-p2"]').first.click()
        page.locator('[data-wp-role="filter-all"]').first.click()
        for g in GAME_DELIVERABLES:
            self.assertTrue(
                page.locator(f'[data-wp-game-card="{g.id}"]').first.is_visible(),
                f"Expected card '{g.id}' restored under filter-all",
            )
        session.assert_no_errors()

    def test_portal_launch_game_and_back_to_hub(self) -> None:
        session = self._open_portal()
        page = session.page
        card = page.locator('[data-wp-game-card="b1-k1-w1"]').first
        trigger = card.locator("button, a, [role='button']").first
        if trigger.count() > 0 and trigger.is_visible():
            trigger.click()
        else:
            card.click()

        self.assertTrue(page.locator('[data-wp-role="stage"]').first.is_visible())
        self.assertTrue(page.locator('svg[data-testid="game-svg"]').first.is_visible())
        back_btn = page.locator('[data-wp-role="back-to-hub"]').first
        self.assertTrue(back_btn.is_visible())

        back_btn.click()
        self.assertTrue(page.locator('[data-wp-role="portal-hub"]').first.is_visible())
        session.assert_no_errors()


# ---------------------------------------------------------------------------
# Class 8: Web Audio Foley & Persistence (4 tests)
# ---------------------------------------------------------------------------


class TestTier1AudioAndPersistence(PlaywrightTestCase):
    """Mute toggle state, localStorage persistence, portal integration, and AudioContext fallback."""

    def _read_mute_snapshot(self, page) -> dict[str, str]:
        return dict(
            page.locator('[data-wp-role="mute-btn"]').first.evaluate(
                """(el) => ({
                  pressed: el.getAttribute('aria-pressed') || '',
                  label: el.getAttribute('aria-label') || '',
                  text: (el.innerText || el.textContent || '').trim(),
                  cls: typeof el.className === 'string' ? el.className : '',
                })"""
            )
        )

    def test_mute_button_toggles_state_and_aria(self) -> None:
        game = GAMES_BY_ID["b1-k1-w1"]
        require_deliverable(game.filename)
        session = self.open_page(viewport="desktop")
        self.goto_and_wait(session, self.repo_server.url_for(game.filename))

        btn = session.page.locator('[data-wp-role="mute-btn"]').first
        before = self._read_mute_snapshot(session.page)
        btn.click()
        toggled = self._read_mute_snapshot(session.page)
        self.assertNotEqual(before, toggled, "Mute button click did not change visible or ARIA state")

        btn.click()
        restored = self._read_mute_snapshot(session.page)
        self.assertEqual(before, restored, "Second mute click did not restore original state")
        session.assert_no_errors()

    def test_mute_preference_persists_in_localstorage_across_reload(self) -> None:
        game = GAMES_BY_ID["b1-k1-w1"]
        require_deliverable(game.filename)
        session = self.open_page(viewport="desktop")
        self.goto_and_wait(session, self.repo_server.url_for(game.filename))
        page = session.page

        btn = page.locator('[data-wp-role="mute-btn"]').first
        btn.click()
        muted_state = self._read_mute_snapshot(page)

        raw = page.evaluate("(k) => window.localStorage.getItem(k)", STORAGE_KEY)
        self.assertIsNotNone(raw, f"Expected localStorage key {STORAGE_KEY!r} to be written")
        data = json.loads(raw)
        self.assertTrue(data.get("muted"), f"Expected muted=True in {STORAGE_KEY}, got {data}")

        page.reload(wait_until="load")
        after_reload = self._read_mute_snapshot(page)
        self.assertEqual(muted_state, after_reload, "Mute state did not persist across reload")
        raw2 = page.evaluate("(k) => window.localStorage.getItem(k)", STORAGE_KEY)
        self.assertTrue(json.loads(raw2).get("muted"))
        session.assert_no_errors()

    def test_mute_toggle_works_inside_portal_launched_game(self) -> None:
        require_deliverable(PORTAL_DELIVERABLE.filename)
        session = self.open_page(viewport="desktop")
        self.goto_and_wait(session, self.repo_server.url_for(PORTAL_DELIVERABLE.filename))
        page = session.page

        card = page.locator('[data-wp-game-card="b1-k1-w1"]').first
        trigger = card.locator("button, a, [role='button']").first
        (trigger if trigger.count() > 0 and trigger.is_visible() else card).click()

        before = self._read_mute_snapshot(page)
        page.locator('[data-wp-role="mute-btn"]').first.click()
        after = self._read_mute_snapshot(page)
        self.assertNotEqual(before, after)

        raw = page.evaluate("(k) => window.localStorage.getItem(k)", STORAGE_KEY)
        self.assertIsNotNone(raw)
        self.assertTrue(json.loads(raw).get("muted"))
        session.assert_no_errors()

    def test_audio_degrades_gracefully_without_audio_context(self) -> None:
        game = GAMES_BY_ID["b1-k1-w1"]
        require_deliverable(game.filename)
        session = self.open_page(viewport="desktop", block_audio_context=True)
        self.goto_and_wait(session, self.repo_server.url_for(game.filename))
        page = session.page

        page.locator('[data-wp-role="mute-btn"]').first.click()
        page.locator('[data-wp-role="mute-btn"]').first.click()
        first_ctrl = page.locator(
            '[data-wp-role="stage"] button:not([disabled]), '
            '[data-wp-role="stage"] [role="button"][tabindex="0"]'
        ).first
        if first_ctrl.count() > 0 and first_ctrl.is_visible():
            first_ctrl.click()
        session.assert_no_errors()


# ---------------------------------------------------------------------------
# Class 9: Repository Hygiene & Canvas Embed Docs (4 tests)
# ---------------------------------------------------------------------------


class TestTier1RepoAndCanvasDocs(unittest.TestCase):
    """GitHub Pages readiness (.nojekyll, .gitignore, README.md) and Canvas embed snippets."""

    def test_nojekyll_file_exists(self) -> None:
        self.assertTrue(
            (REPO_ROOT / ".nojekyll").is_file(),
            f"Missing .nojekyll at {REPO_ROOT / '.nojekyll'}",
        )

    def test_gitignore_excludes_agents_directory(self) -> None:
        gitignore = REPO_ROOT / ".gitignore"
        self.assertTrue(gitignore.is_file(), f"Missing .gitignore at {gitignore}")
        content = gitignore.read_text(encoding="utf-8")
        self.assertRegex(
            content,
            r"(?m)^\s*\.agents/?\s*$",
            ".gitignore must exclude .agents/ directory",
        )

    def test_readme_exists_with_github_pages_and_all_14_files(self) -> None:
        readme = REPO_ROOT / "README.md"
        self.assertTrue(readme.is_file(), f"Missing README.md at {readme}")
        content = readme.read_text(encoding="utf-8")
        self.assertIn("KD-Timmeren-2022", content)
        self.assertIn("meuwsene-rocva.github.io/KD-Timmeren-2022", content)
        for d in ALL_DELIVERABLES:
            self.assertIn(
                d.filename,
                content,
                f"README.md missing reference to deliverable {d.filename}",
            )

    def test_canvas_embeds_doc_has_all_14_iframe_snippets(self) -> None:
        doc = REPO_ROOT / "docs" / "canvas-embeds.md"
        self.assertTrue(doc.is_file(), f"Missing docs/canvas-embeds.md at {doc}")
        content = doc.read_text(encoding="utf-8")

        fenced_blocks = re.findall(r"```[^\n]*\n(.*?)```", content, re.DOTALL)
        iframe_blocks = [b for b in fenced_blocks if "<iframe" in b.lower()]
        self.assertGreaterEqual(
            len(iframe_blocks),
            14,
            f"Expected >= 14 separate fenced <iframe> code blocks in docs/canvas-embeds.md, found {len(iframe_blocks)}",
        )

        # Verify portal embed snippet
        has_portal_iframe = any(
            "<iframe" in b.lower()
            and ("index.html?embed=true" in b or "KD-Timmeren-2022/?embed=true" in b)
            for b in iframe_blocks
        )
        self.assertTrue(
            has_portal_iframe,
            "docs/canvas-embeds.md missing <iframe> snippet with ?embed=true for portal index.html",
        )

        # Verify all 13 locked game embed snippets
        for g in GAME_DELIVERABLES:
            needle = f"{g.filename}?embed=true"
            self.assertTrue(
                any("<iframe" in b.lower() and needle in b for b in iframe_blocks),
                f"docs/canvas-embeds.md missing <iframe> code block referencing {needle}",
            )


if __name__ == "__main__":
    unittest.main()
