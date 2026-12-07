"""Tier 2 Boundary & Corner Cases E2E tests (71 distinct discoverable tests).

Covers:
- 42 multi-viewport geometry, SVG text overlap/clipping, overflow, and touch
  target checks across all 14 HTML deliverables × 3 viewports (Desktop
  ``1280x800``, iPad ``1024x768``, Mobile ``390x844``).
- 13 locked standalone isolation checks (both normal & ``?embed=true``).
- 6 certificate & scoring boundary checks (empty name, whitespace name,
  ``>= 80%`` unlock, ``< 80%`` retry panel, exact JS ``Math.round`` formula
  after 1 mistake, and culminating exam ``P2-K1-W5``).
- 2 reset behavior checks (mid-game & post-game ``Opnieuw``).
- 4 embed query variations (``?embed=1``, prefixed, suffixed, non-embed).
- 2 sandboxed ``localStorage`` ``SecurityError`` fallback checks.
- 2 offline CDN-blocked fallback checks.
"""

from __future__ import annotations

import unittest
from typing import Callable

from tests.e2e.harness import (
    ALL_DELIVERABLES,
    GAME_DELIVERABLES,
    GAMES_BY_ID,
    PORTAL_DELIVERABLE,
    Deliverable,
    PlaywrightTestCase,
    require_deliverable,
)
from tests.e2e.helpers import (
    CERT_CODE_PATTERN,
    DUTCH_DATE_PATTERN,
    assert_embed_mode,
    assert_locked_standalone,
    assert_no_horizontal_overflow,
    assert_no_svg_text_clipping,
    assert_no_svg_text_overlaps,
    assert_rich_svg_stage,
    assert_touch_targets,
    compute_js_score,
    discover_game_controls,
    execute_recorded_action,
    play_game_to_fail,
    play_game_to_pass,
    read_game_snapshot,
    run_discovery_loop,
    trigger_realistic_mistake,
)


def _click_visible_reset(page: object) -> None:
    """Click the visible Opnieuw reset button (falling back to retry/text button if needed)."""
    reset_btn = page.locator('[data-wp-role="reset-btn"]').first  # type: ignore[attr-defined]
    if reset_btn.count() == 0 or not reset_btn.is_visible():
        reset_btn = page.locator('button:has-text("Opnieuw")').first  # type: ignore[attr-defined]
    reset_btn.click()


def _bind_viewport_tests(
    cls: type[unittest.TestCase],
    deliverables: tuple[Deliverable, ...],
    viewports: tuple[str, ...],
    runner: Callable[[unittest.TestCase, Deliverable, str], None],
) -> None:
    for vp in viewports:
        for item in deliverables:
            method_name = f"test_viewport_{vp}_{item.py_id}"

            def _make(d: Deliverable, v: str) -> Callable[[unittest.TestCase], None]:
                def _test(self: unittest.TestCase) -> None:
                    runner(self, d, v)

                _test.__name__ = method_name
                _test.__doc__ = f"Geometry & a11y audit at {v} for {d.filename}"
                return _test

            setattr(cls, method_name, _make(item, vp))


def _bind_deliverable_tests(
    cls: type[unittest.TestCase],
    deliverables: tuple[Deliverable, ...],
    prefix: str,
    runner: Callable[[unittest.TestCase, Deliverable], None],
) -> None:
    for item in deliverables:
        method_name = f"test_{prefix}_{item.py_id}"

        def _make(d: Deliverable) -> Callable[[unittest.TestCase], None]:
            def _test(self: unittest.TestCase) -> None:
                runner(self, d)

            _test.__name__ = method_name
            _test.__doc__ = f"{prefix} for {d.filename}"
            return _test

        setattr(cls, method_name, _make(item))


# ---------------------------------------------------------------------------
# Class 1: Multi-Viewport Geometry & Touch Targets (42 tests)
# ---------------------------------------------------------------------------


class TestTier2MultiViewportGeometry(PlaywrightTestCase):
    """All 14 HTML deliverables audited across Desktop, iPad, and Mobile (42 tests)."""


def _check_viewport_geometry(self: PlaywrightTestCase, d: Deliverable, vp_name: str) -> None:
    require_deliverable(d.filename)
    session = self.open_page(viewport=vp_name, has_touch=(vp_name != "desktop"))
    self.goto_and_wait(session, self.repo_server.url_for(d.filename))
    session.assert_no_errors()

    assert_no_horizontal_overflow(session.page)
    assert_no_svg_text_overlaps(session.page)
    assert_no_svg_text_clipping(session.page)

    # Strict 43.5px on all HTML buttons/controls across all viewports;
    # mobile SVG hotspots may scale down inside 390px viewports (min 28px).
    svg_min = 28.0 if vp_name == "mobile" else 43.5
    assert_touch_targets(session.page, min_size_px=43.5, min_svg_hotspot_px=svg_min)


_bind_viewport_tests(
    TestTier2MultiViewportGeometry,
    ALL_DELIVERABLES,
    ("desktop", "ipad", "mobile"),
    _check_viewport_geometry,
)


# ---------------------------------------------------------------------------
# Class 2: Locked Standalone Isolation (13 tests)
# ---------------------------------------------------------------------------


class TestTier2LockedIsolation(PlaywrightTestCase):
    """Locked standalone isolation checks across all 13 individual HTML files."""


def _check_locked_isolation(self: PlaywrightTestCase, d: Deliverable) -> None:
    require_deliverable(d.filename)
    # Normal standalone load
    s1 = self.open_page(viewport="desktop")
    self.goto_and_wait(s1, self.repo_server.url_for(d.filename))
    s1.assert_no_errors()
    assert_locked_standalone(s1.page)

    # Embed mode load
    s2 = self.open_page(viewport="ipad")
    self.goto_and_wait(s2, self.repo_server.url_for(d.filename, "embed=true"))
    s2.assert_no_errors()
    assert_locked_standalone(s2.page)


_bind_deliverable_tests(
    TestTier2LockedIsolation,
    GAME_DELIVERABLES,
    "locked_isolation",
    _check_locked_isolation,
)


# ---------------------------------------------------------------------------
# Class 3: Certificate Validation & Scoring Boundaries (6 tests)
# ---------------------------------------------------------------------------


class TestTier2CertificateAndScoring(PlaywrightTestCase):
    """Name validation, >=80% cert unlock, <80% retry panel, JS Math.round formula, & exam."""

    def test_cert_empty_name_blocks_print_with_dutch_warning(self) -> None:
        game = GAMES_BY_ID["b1-k1-w1"]
        require_deliverable(game.filename)
        session = self.open_page(viewport="desktop", add_print_spy=True)
        self.goto_and_wait(session, self.repo_server.url_for(game.filename))

        res = play_game_to_pass(session.page, game_id=game.id)
        self.assertTrue(res.passed)

        page = session.page
        self.assertTrue(page.locator('#wp-cert-printable, [data-wp-role="certificate"]').first.is_visible())
        page.locator('[data-wp-role="student-name-input"]').first.fill("")
        page.locator('[data-wp-role="print-btn"]').first.click()

        calls = int(page.evaluate("() => window.__wpPrintCalls || 0"))
        self.assertEqual(calls, 0, "Empty student name must block window.print()")
        err = page.locator('[data-wp-role="cert-error"]').first
        self.assertTrue(err.is_visible(), "Expected visible Dutch warning in [data-wp-role='cert-error']")
        err_text = err.inner_text().strip().lower()
        self.assertTrue(
            len(err_text) >= 5 and ("naam" in err_text or "vul" in err_text or "verplicht" in err_text),
            f"Expected Dutch name warning, got {err_text!r}",
        )
        session.assert_no_errors()

    def test_cert_whitespace_only_name_blocks_print(self) -> None:
        game = GAMES_BY_ID["b1-k1-w1"]
        require_deliverable(game.filename)
        session = self.open_page(viewport="desktop", add_print_spy=True)
        self.goto_and_wait(session, self.repo_server.url_for(game.filename))

        res = play_game_to_pass(session.page, game_id=game.id)
        self.assertTrue(res.passed)

        page = session.page
        page.locator('[data-wp-role="student-name-input"]').first.fill("   \t  ")
        page.locator('[data-wp-role="print-btn"]').first.click()

        calls = int(page.evaluate("() => window.__wpPrintCalls || 0"))
        self.assertEqual(calls, 0, "Whitespace-only student name must block window.print()")
        self.assertTrue(page.locator('[data-wp-role="cert-error"]').first.is_visible())
        session.assert_no_errors()

    def test_cert_score_ge_80_unlocks_certificate_fields_and_print(self) -> None:
        game = GAMES_BY_ID["b1-k1-w1"]
        require_deliverable(game.filename)
        session = self.open_page(viewport="desktop", add_print_spy=True)
        self.goto_and_wait(session, self.repo_server.url_for(game.filename))

        res = play_game_to_pass(session.page, game_id=game.id)
        self.assertTrue(res.passed)

        page = session.page
        self.assertTrue(page.locator('[data-wp-role="result-panel"]').first.is_visible())
        cert = page.locator('#wp-cert-printable, [data-wp-role="certificate"]').first
        self.assertTrue(cert.is_visible())
        retry = page.locator('[data-wp-role="retry-panel"]').first
        if retry.count() > 0:
            self.assertFalse(retry.is_visible())

        page.locator('[data-wp-role="student-name-input"]').first.fill("Sanne de Vries")
        cls_input = page.locator('[data-wp-role="student-class-input"]').first
        if cls_input.count() > 0 and cls_input.is_visible():
            cls_input.fill("TIM-2A")

        page.locator('[data-wp-role="print-btn"]').first.click()
        self.assertEqual(int(page.evaluate("() => window.__wpPrintCalls || 0")), 1)
        self.assertIn("Sanne de Vries", page.locator('[data-wp-role="cert-name-display"]').first.inner_text())

        cert_code = page.locator('[data-wp-role="cert-code"]').first.inner_text().strip()
        self.assertRegex(cert_code, CERT_CODE_PATTERN)
        self.assertRegex(cert.inner_text(), DUTCH_DATE_PATTERN)
        self.assertGreater(cert.locator("svg").count(), 0, "Certificate missing inline <svg> logo")

        err = page.locator('[data-wp-role="cert-error"]').first
        if err.count() > 0 and err.is_visible():
            self.assertEqual(err.inner_text().strip(), "")
        session.assert_no_errors()

    def test_score_below_80_withholds_certificate_and_shows_retry_panel(self) -> None:
        game = GAMES_BY_ID["b1-k1-w1"]
        require_deliverable(game.filename)
        session = self.open_page(viewport="desktop")
        self.goto_and_wait(session, self.repo_server.url_for(game.filename))

        res = play_game_to_fail(session.page, game_id=game.id)
        self.assertTrue(res.failed_under_80)

        page = session.page
        self.assertTrue(page.locator('[data-wp-role="result-panel"]').first.is_visible())
        retry = page.locator('[data-wp-role="retry-panel"]').first
        self.assertTrue(retry.is_visible())
        self.assertGreaterEqual(len(retry.inner_text().strip()), 20)
        self.assertTrue(
            page.locator('[data-wp-role="reset-btn"], [data-wp-role="retry-panel"] button').first.is_visible()
        )
        cert = page.locator('#wp-cert-printable, [data-wp-role="certificate"]').first
        if cert.count() > 0:
            self.assertFalse(cert.is_visible(), "Certificate must stay locked when score < 80%")
        session.assert_no_errors()

    def test_scoring_formula_matches_contract_after_one_mistake(self) -> None:
        game = GAMES_BY_ID["b1-k1-w1"]
        require_deliverable(game.filename)
        session = self.open_page(viewport="desktop")
        self.goto_and_wait(session, self.repo_server.url_for(game.filename))
        page = session.page

        # First discover clean winning trace so we can execute exactly 1 mistake + clean steps
        discovery = play_game_to_pass(page, game_id=game.id)
        self.assertTrue(discovery.passed)
        total_steps = max(discovery.final_snapshot.progress_total, 5)

        _click_visible_reset(page)
        obs = trigger_realistic_mistake(page, game_id=game.id)
        self.assertEqual(obs.mistakes_after, 1)
        self.assertGreaterEqual(len(obs.feedback_text.strip()), 20)

        # Replay winning trace cleanly to complete all steps with exactly 1 mistake
        for act in discovery.winning_trace:
            if read_game_snapshot(page).completed:
                break
            execute_recorded_action(page, act)

        snap = read_game_snapshot(page)
        if not snap.completed:
            # Finish any remaining dynamic step without resetting
            snap, _, _ = run_discovery_loop(page, game_id=game.id, max_actions=60, timeout_s=25.0)

        expected_score = compute_js_score(total_steps, snap.mistakes)
        result_text = page.locator('[data-wp-role="result-panel"]').first.inner_text()
        self.assertIn(
            f"{expected_score}%",
            result_text,
            f"Expected exact JS Math.round score '{expected_score}%' (steps={total_steps}, mistakes={snap.mistakes}), "
            f"got result text: {result_text!r}",
        )
        if snap.mistakes == 1:
            self.assertGreaterEqual(expected_score, 80)
            self.assertTrue(snap.certificate_visible)
        session.assert_no_errors()

    def test_exam_p2_k1_w5_certificate_unlock_boundary(self) -> None:
        exam = GAMES_BY_ID["p2-k1-w5"]
        require_deliverable(exam.filename)
        session = self.open_page(viewport="desktop", add_print_spy=True)
        self.goto_and_wait(session, self.repo_server.url_for(exam.filename))

        res = play_game_to_pass(session.page, game_id=exam.id)
        self.assertTrue(res.passed)

        page = session.page
        self.assertTrue(page.locator('#wp-cert-printable, [data-wp-role="certificate"]').first.is_visible())
        page.locator('[data-wp-role="student-name-input"]').first.fill("Daan Bakker")
        cert_code = page.locator('[data-wp-role="cert-code"]').first.inner_text().strip()
        self.assertRegex(cert_code, CERT_CODE_PATTERN)
        page.locator('[data-wp-role="print-btn"]').first.click()
        self.assertEqual(int(page.evaluate("() => window.__wpPrintCalls || 0")), 1)
        session.assert_no_errors()


# ---------------------------------------------------------------------------
# Class 4: Reset Behavior (2 tests)
# ---------------------------------------------------------------------------


class TestTier2ResetBehavior(PlaywrightTestCase):
    """Mid-game and post-game Opnieuw full reset behavior."""

    def test_reset_mid_game_restores_clean_state(self) -> None:
        game = GAMES_BY_ID["b1-k1-w1"]
        require_deliverable(game.filename)
        session = self.open_page(viewport="desktop")
        self.goto_and_wait(session, self.repo_server.url_for(game.filename))
        page = session.page

        # Discover a clean trace first, then reset and advance cleanly mid-game
        discovery = play_game_to_pass(page, game_id=game.id)
        self.assertTrue(discovery.passed)
        _click_visible_reset(page)

        # Advance cleanly until progress_done >= 1 (stopping strictly before completion)
        for act in discovery.winning_trace:
            cur = read_game_snapshot(page)
            if cur.progress_done >= 1 or cur.completed:
                break
            execute_recorded_action(page, act)

        prog = read_game_snapshot(page)
        self.assertGreaterEqual(prog.progress_done, 1, f"Expected progress_done >= 1 mid-game, got {prog}")
        self.assertFalse(prog.completed, f"Game completed before mid-game reset test could trigger mistake: {prog}")

        # Now incur a realistic mistake mid-game so both progress_done >= 1 and mistakes >= 1
        trigger_realistic_mistake(page, game_id=game.id)

        mid = read_game_snapshot(page)
        self.assertGreaterEqual(mid.mistakes, 1)
        self.assertGreaterEqual(mid.progress_done, 1)
        self.assertFalse(mid.completed)

        _click_visible_reset(page)
        after = read_game_snapshot(page)
        self.assertEqual(after.mistakes, 0)
        self.assertEqual(after.progress_done, 0)
        self.assertFalse(after.completed)
        result_panel = page.locator('[data-wp-role="result-panel"]').first
        if result_panel.count() > 0:
            self.assertFalse(result_panel.is_visible())
        self.assertTrue(page.locator('svg[data-testid="game-svg"]').first.is_visible())
        session.assert_no_errors()

    def test_reset_post_game_clears_result_panel_and_restarts(self) -> None:
        game = GAMES_BY_ID["b1-k1-w1"]
        require_deliverable(game.filename)
        session = self.open_page(viewport="desktop")
        self.goto_and_wait(session, self.repo_server.url_for(game.filename))
        page = session.page

        res = play_game_to_pass(page, game_id=game.id)
        self.assertTrue(res.passed)
        self.assertTrue(page.locator('[data-wp-role="result-panel"]').first.is_visible())

        _click_visible_reset(page)

        after = read_game_snapshot(page)
        self.assertFalse(after.completed)
        self.assertEqual(after.mistakes, 0)
        self.assertEqual(after.progress_done, 0)
        self.assertTrue(page.locator('[data-wp-role="stage"]').first.is_visible())
        self.assertTrue(page.locator('svg[data-testid="game-svg"]').first.is_visible())
        session.assert_no_errors()


# ---------------------------------------------------------------------------
# Class 5: Embed Query Variations (4 tests)
# ---------------------------------------------------------------------------


class TestTier2EmbedQueryVariations(PlaywrightTestCase):
    """?embed=1, extra query params, and non-embed default chrome visibility."""

    def test_embed_param_numeric_one(self) -> None:
        game = GAMES_BY_ID["b1-k1-w1"]
        require_deliverable(game.filename)
        session = self.open_page(viewport="ipad")
        self.goto_and_wait(session, self.repo_server.url_for(game.filename, "embed=1"))
        session.assert_no_errors()
        assert_embed_mode(session.page, expect_embed=True)

    def test_embed_param_prefixed_extra_query(self) -> None:
        game = GAMES_BY_ID["b1-k1-w1"]
        require_deliverable(game.filename)
        session = self.open_page(viewport="ipad")
        self.goto_and_wait(session, self.repo_server.url_for(game.filename, "foo=bar&embed=true"))
        session.assert_no_errors()
        assert_embed_mode(session.page, expect_embed=True)

    def test_embed_param_suffixed_utm_canvas(self) -> None:
        require_deliverable(PORTAL_DELIVERABLE.filename)
        session = self.open_page(viewport="ipad")
        self.goto_and_wait(session, self.repo_server.url_for(PORTAL_DELIVERABLE.filename, "embed=true&utm=canvas"))
        session.assert_no_errors()
        assert_embed_mode(session.page, expect_embed=True)

    def test_non_embed_default_mode_keeps_normal_chrome_visible(self) -> None:
        game = GAMES_BY_ID["b1-k1-w1"]
        require_deliverable(game.filename)
        session = self.open_page(viewport="desktop")
        self.goto_and_wait(session, self.repo_server.url_for(game.filename))
        session.assert_no_errors()
        assert_embed_mode(session.page, expect_embed=False)


# ---------------------------------------------------------------------------
# Class 6: Sandboxed localStorage SecurityError Fallback (2 tests)
# ---------------------------------------------------------------------------


class TestTier2SandboxedStorageFallback(PlaywrightTestCase):
    """Graceful in-memory fallback when sandboxed iframes deny localStorage."""

    def test_standalone_game_playable_when_localstorage_throws_security_error(self) -> None:
        game = GAMES_BY_ID["b1-k1-w1"]
        require_deliverable(game.filename)
        session = self.open_page(viewport="desktop", block_local_storage=True)
        self.goto_and_wait(session, self.repo_server.url_for(game.filename))
        session.assert_no_errors()

        page = session.page
        self.assertTrue(page.locator('svg[data-testid="game-svg"]').first.is_visible())
        page.locator('[data-wp-role="mute-btn"]').first.click()

        ctrls = [c for c in discover_game_controls(page) if c.kind == "button"]
        self.assertGreater(len(ctrls), 0)
        page.locator(ctrls[0].selector).first.click()
        page.locator('[data-wp-role="reset-btn"]').first.click()
        session.assert_no_errors()

    def test_portal_hub_works_when_localstorage_throws_security_error(self) -> None:
        require_deliverable(PORTAL_DELIVERABLE.filename)
        session = self.open_page(viewport="desktop", block_local_storage=True)
        self.goto_and_wait(session, self.repo_server.url_for(PORTAL_DELIVERABLE.filename))
        session.assert_no_errors()

        page = session.page
        self.assertEqual(page.locator("[data-wp-game-card]").count(), 13)
        page.locator('[data-wp-role="filter-b1"]').first.click()
        page.locator('[data-wp-role="filter-all"]').first.click()

        card = page.locator('[data-wp-game-card="b1-k1-w1"]').first
        trigger = card.locator("button, a, [role='button']").first
        (trigger if trigger.count() > 0 and trigger.is_visible() else card).click()
        self.assertTrue(page.locator('[data-wp-role="stage"]').first.is_visible())
        page.locator('[data-wp-role="back-to-hub"]').first.click()
        self.assertTrue(page.locator('[data-wp-role="portal-hub"]').first.is_visible())
        session.assert_no_errors()


# ---------------------------------------------------------------------------
# Class 7: Offline CDN-Blocked Fallback (2 tests)
# ---------------------------------------------------------------------------


class TestTier2OfflineCdnFallback(PlaywrightTestCase):
    """Offline rendering via inline Design System when Tailwind CDN & fonts are aborted."""

    def test_standalone_game_renders_offline_when_tailwind_cdn_aborted(self) -> None:
        game = GAMES_BY_ID["b1-k1-w1"]
        require_deliverable(game.filename)
        session = self.open_page(viewport="desktop", offline=True)
        self.goto_and_wait(session, self.repo_server.url_for(game.filename))
        session.assert_no_errors()

        page = session.page
        self.assertTrue(page.locator('[data-wp-role="header"]').first.is_visible())
        self.assertTrue(page.locator('[data-wp-role="checklist"]').first.is_visible())
        assert_rich_svg_stage(page, min_width=280, min_height=180, min_primitives=15, min_defs=1)
        assert_no_horizontal_overflow(page)
        assert_no_svg_text_overlaps(page)
        assert_touch_targets(page, scope_selector='[data-wp-role="header"]')

    def test_portal_hub_renders_offline_when_tailwind_cdn_aborted(self) -> None:
        require_deliverable(PORTAL_DELIVERABLE.filename)
        session = self.open_page(viewport="desktop", offline=True)
        self.goto_and_wait(session, self.repo_server.url_for(PORTAL_DELIVERABLE.filename))
        session.assert_no_errors()

        page = session.page
        self.assertTrue(page.locator('[data-wp-role="portal-hub"]').first.is_visible())
        assert_no_horizontal_overflow(page)
        assert_no_svg_text_overlaps(page)

        for g in GAME_DELIVERABLES:
            rect = page.locator(f'[data-wp-game-card="{g.id}"]').first.bounding_box()
            self.assertIsNotNone(rect, f"Card '{g.id}' missing bounding box offline")
            assert rect is not None
            self.assertGreaterEqual(rect["width"], 150, f"Card '{g.id}' collapsed offline: {rect}")
            self.assertGreaterEqual(rect["height"], 80, f"Card '{g.id}' collapsed offline: {rect}")


if __name__ == "__main__":
    unittest.main()
