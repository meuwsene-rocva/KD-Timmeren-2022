"""Tier 3 Cross-Feature Pairwise E2E tests (7 pairwise interaction tests).

Tests interactions across features:
- T3.1 Mistake -> Norm Feedback -> Opnieuw -> Clean Pass -> Certificate Chain
- T3.2 Portal Filter -> Launch -> Complete -> Return -> Reload Persistence
- T3.3 Embed + iPad Touch + Keyboard + Mute Persistence Combined
- T3.4 Direct ``file://`` Protocol Across All 14 Standalone HTML Deliverables
- T3.5 ``@media print`` Emulation Certificate Isolation
- T3.6 Cross-Exercise ``localStorage`` Student Name Persistence
- T3.7 Offline CDN-Blocked + Sandboxed ``localStorage`` + Embed Combined
"""

from __future__ import annotations

import json
import unittest

from tests.e2e.harness import (
    ALL_DELIVERABLES,
    GAME_DELIVERABLES,
    GAMES_BY_ID,
    PORTAL_DELIVERABLE,
    STORAGE_KEY,
    PlaywrightTestCase,
    require_deliverable,
    wait_for_settled_layout,
)
from tests.e2e.helpers import (
    assert_embed_mode,
    assert_locked_standalone,
    assert_no_horizontal_overflow,
    assert_no_svg_text_clipping,
    assert_no_svg_text_overlaps,
    assert_print_media_isolation,
    assert_rich_svg_stage,
    discover_game_controls,
    play_game_to_pass,
    read_game_snapshot,
    trigger_realistic_mistake,
    verify_certificate_flow,
)


class TestTier3CrossFeature(PlaywrightTestCase):
    """7 pairwise cross-feature interaction tests across F1–F26."""

    def test_mistake_feedback_reset_clean_pass_cert_chain(self) -> None:
        """T3.1: F4 x F5 x F8 across b1-k1-w1, b1-k1-w5, and p2-k1-w5."""
        for game_id in ("b1-k1-w1", "b1-k1-w5", "p2-k1-w5"):
            with self.subTest(game_id=game_id):
                game = GAMES_BY_ID[game_id]
                require_deliverable(game.filename)
                session = self.open_page(viewport="desktop", add_print_spy=True)
                try:
                    self.goto_and_wait(session, self.repo_server.url_for(game.filename))
                    page = session.page

                    # 1. Trigger realistic mistake -> normative Dutch feedback
                    obs = trigger_realistic_mistake(page, game_id=game.id)
                    self.assertGreaterEqual(obs.mistakes_after, 1)
                    self.assertGreaterEqual(len(obs.feedback_text.strip()), 20)

                    # 2. Reset via Opnieuw
                    page.locator('[data-wp-role="reset-btn"]').first.click()
                    reset_snap = read_game_snapshot(page)
                    self.assertEqual(reset_snap.mistakes, 0)
                    self.assertEqual(reset_snap.progress_done, 0)
                    self.assertFalse(reset_snap.completed)

                    # 3. Clean pass -> certificate validation -> print spy
                    res = play_game_to_pass(page, game_id=game.id)
                    self.assertTrue(res.passed)
                    cert_info = verify_certificate_flow(
                        page,
                        student_name="Sanne de Vries",
                        student_class="TIM-2A",
                        check_print_media=False,
                    )
                    self.assertEqual(cert_info["printCalls"], 1)
                    self.assertIn("Sanne de Vries", cert_info["studentName"])
                    session.assert_no_errors()
                finally:
                    session.close()

    def test_portal_filter_launch_complete_return_reload_persistence(self) -> None:
        """T3.2: F9 x F24 x F11 (portal filters -> launch -> complete -> return -> reload)."""
        require_deliverable(PORTAL_DELIVERABLE.filename)
        session = self.open_page(viewport="desktop", add_print_spy=True)
        self.goto_and_wait(session, self.repo_server.url_for(PORTAL_DELIVERABLE.filename))
        page = session.page

        # 1. Filter transitions: 13 -> 8 -> 5 -> 13
        page.locator('[data-wp-role="filter-all"]').first.click()
        self.assertEqual(
            page.locator("[data-wp-game-card]").evaluate_all(
                "els => els.filter(e => window.getComputedStyle(e).display !== 'none').length"
            ),
            13,
        )
        page.locator('[data-wp-role="filter-b1"]').first.click()
        self.assertEqual(
            page.locator("[data-wp-game-card]").evaluate_all(
                "els => els.filter(e => window.getComputedStyle(e).display !== 'none').length"
            ),
            8,
        )
        page.locator('[data-wp-role="filter-p2"]').first.click()
        self.assertEqual(
            page.locator("[data-wp-game-card]").evaluate_all(
                "els => els.filter(e => window.getComputedStyle(e).display !== 'none').length"
            ),
            5,
        )
        page.locator('[data-wp-role="filter-all"]').first.click()

        # 2. Launch b1-k1-w1 from hub
        card = page.locator('[data-wp-game-card="b1-k1-w1"]').first
        trigger = card.locator("button, a, [role='button']").first
        (trigger if trigger.count() > 0 and trigger.is_visible() else card).click()

        self.assertTrue(page.locator('svg[data-testid="game-svg"]').first.is_visible())
        self.assertTrue(page.locator('[data-wp-role="back-to-hub"]').first.is_visible())

        # 3. Complete b1-k1-w1 to >= 80%
        res = play_game_to_pass(page, game_id="b1-k1-w1")
        self.assertTrue(res.passed)

        # 4. Return to hub
        page.locator('[data-wp-role="back-to-hub"]').first.click()
        self.assertTrue(page.locator('[data-wp-role="portal-hub"]').first.is_visible())

        # 5. Verify localStorage persistence
        raw = page.evaluate("(k) => window.localStorage.getItem(k)", STORAGE_KEY)
        self.assertIsNotNone(raw)
        store = json.loads(raw)
        game_entry = (store.get("games") or {}).get("b1-k1-w1") or {}
        self.assertTrue(game_entry.get("passed"), f"Expected b1-k1-w1 passed=True in {store}")
        self.assertGreaterEqual(int(game_entry.get("bestScore", 0)), 80)

        # 6. Reload portal and verify persisted badge / progress indicator
        page.reload(wait_until="load")
        wait_for_settled_layout(page)
        hub_text = page.locator('[data-wp-role="portal-hub"]').first.inner_text()
        card_text = page.locator('[data-wp-game-card="b1-k1-w1"]').first.inner_text().lower()
        self.assertTrue(
            "100%" in card_text
            or "80%" in card_text
            or "geslaagd" in card_text
            or "behaald" in card_text
            or "voltooid" in card_text
            or "✓" in card_text
            or "1 / 13" in hub_text
            or "1/13" in hub_text
            or "1 van 13" in hub_text.lower(),
            f"Reloaded portal did not reflect b1-k1-w1 completion (card={card_text!r})",
        )
        session.assert_no_errors()

    def test_embed_ipad_touch_keyboard_mute_persistence_combined(self) -> None:
        """T3.3: F5 x F6 x F7 x F9 on b1-k1-w2 and p2-k1-w2 (?embed=true, iPad touch)."""
        for game_id in ("b1-k1-w2", "p2-k1-w2"):
            with self.subTest(game_id=game_id):
                game = GAMES_BY_ID[game_id]
                require_deliverable(game.filename)
                session = self.open_page(viewport="ipad", has_touch=True)
                try:
                    url = self.repo_server.url_for(game.filename, "embed=true")
                    self.goto_and_wait(session, url)
                    page = session.page

                    assert_embed_mode(page, expect_embed=True)
                    assert_no_horizontal_overflow(page)
                    assert_no_svg_text_overlaps(page)
                    assert_no_svg_text_clipping(page)

                    def _snapshot_mute() -> dict[str, object]:
                        return dict(
                            page.evaluate(
                                """(k) => {
                                  const btn = document.querySelector('[data-wp-role="mute-btn"]');
                                  let storedMuted = null;
                                  try {
                                    const raw = window.localStorage.getItem(k);
                                    if (raw) storedMuted = Boolean(JSON.parse(raw).muted);
                                  } catch (_) {}
                                  return {
                                    pressed: btn ? (btn.getAttribute('aria-pressed') || '') : '',
                                    label: btn ? (btn.getAttribute('aria-label') || '') : '',
                                    text: btn ? (btn.innerText || btn.textContent || '').trim() : '',
                                    cls: btn ? (typeof btn.className === 'string' ? btn.className : '') : '',
                                    storedMuted,
                                  };
                                }""",
                                STORAGE_KEY,
                            )
                        )

                    # Focus mute button and toggle via keyboard Enter (fall back to Space ONLY if
                    # neither button UI state nor localStorage muted changed)
                    mute_btn = page.locator('[data-wp-role="mute-btn"]').first
                    before_mute = _snapshot_mute()
                    mute_btn.focus()
                    page.keyboard.press("Enter")
                    after_mute = _snapshot_mute()
                    if after_mute == before_mute:
                        page.keyboard.press("Space")
                        after_mute = _snapshot_mute()
                    self.assertNotEqual(
                        after_mute,
                        before_mute,
                        f"Keyboard Enter/Space did not toggle mute button state on {game_id}",
                    )

                    raw = page.evaluate("(k) => window.localStorage.getItem(k)", STORAGE_KEY)
                    self.assertIsNotNone(raw)
                    muted_flag = bool(json.loads(raw).get("muted"))
                    self.assertTrue(muted_flag, f"Expected muted=True after keyboard toggle on {game_id}")

                    # Reload keeping ?embed=true and verify mute persists
                    page.reload(wait_until="load")
                    wait_for_settled_layout(page)
                    assert_embed_mode(page, expect_embed=True)
                    raw_reloaded = page.evaluate("(k) => window.localStorage.getItem(k)", STORAGE_KEY)
                    self.assertTrue(bool(json.loads(raw_reloaded).get("muted")))

                    # Tab to an interactive SVG hotspot (or workspace button) and activate via keyboard
                    reached_svg = False
                    for _ in range(30):
                        page.keyboard.press("Tab")
                        info = page.evaluate(
                            """() => {
                              const el = document.activeElement;
                              if (!el) return null;
                              return {
                                inSvg: el.closest('svg') !== null,
                                role: el.getAttribute('role') || '',
                                tabIndex: el.tabIndex,
                              };
                            }"""
                        )
                        if info and info["inSvg"] and info["role"] == "button":
                            reached_svg = True
                            page.keyboard.press("Enter")
                            break
                    self.assertTrue(
                        reached_svg
                        or page.locator('[data-wp-role="stage"] button:not([disabled])').count() > 0,
                        f"Could not reach SVG [role='button'] hotspot via Tab on {game_id}",
                    )
                    session.assert_no_errors()
                finally:
                    session.close()

    def test_direct_file_protocol_all_14_deliverables(self) -> None:
        """T3.4: Direct file:// loading across all 14 root HTML files (no HTTP server)."""
        for d in ALL_DELIVERABLES:
            with self.subTest(deliverable=d.filename):
                path = require_deliverable(d.filename)
                session = self.open_page(viewport="desktop")
                try:
                    self.goto_and_wait(session, path.resolve().as_uri())
                    session.assert_no_errors()
                    page = session.page

                    # Inline SVG logo present in header
                    self.assertGreater(
                        page.locator('[data-wp-role="header"] svg').count(),
                        0,
                        f"Missing inline SVG logo under file:// on {d.filename}",
                    )

                    if d.is_portal:
                        self.assertEqual(page.locator("[data-wp-game-card]").count(), 13)
                        card = page.locator('[data-wp-game-card="b1-k1-w1"]').first
                        trigger = card.locator("button, a, [role='button']").first
                        (trigger if trigger.count() > 0 and trigger.is_visible() else card).click()
                        self.assertTrue(page.locator('svg[data-testid="game-svg"]').first.is_visible())
                    else:
                        assert_rich_svg_stage(page, min_width=280, min_height=180, min_primitives=15, min_defs=1)
                        assert_locked_standalone(page)
                        ctrls = [c for c in discover_game_controls(page) if c.kind == "button"]
                        if ctrls:
                            page.locator(ctrls[0].selector).first.click()

                    session.assert_no_errors()
                finally:
                    session.close()

    def test_print_media_emulation_certificate_isolation(self) -> None:
        """T3.5: F1 x F2 x F8 @media print isolation on p2-k1-w5 and b1-k1-w1."""
        for game_id in ("p2-k1-w5", "b1-k1-w1"):
            with self.subTest(game_id=game_id):
                game = GAMES_BY_ID[game_id]
                require_deliverable(game.filename)
                session = self.open_page(viewport="desktop", add_print_spy=True)
                try:
                    self.goto_and_wait(session, self.repo_server.url_for(game.filename))
                    page = session.page

                    res = play_game_to_pass(page, game_id=game.id)
                    self.assertTrue(res.passed)

                    page.locator('[data-wp-role="student-name-input"]').first.fill("Bram van Dijk")
                    cls_in = page.locator('[data-wp-role="student-class-input"]').first
                    if cls_in.count() > 0 and cls_in.is_visible():
                        cls_in.fill("ALL-3B")

                    assert_print_media_isolation(
                        page,
                        expected_name="Bram van Dijk",
                        expected_code=game.code,
                    )

                    # Confirm screen media restored cleanly after emulate_media("screen")
                    self.assertTrue(page.locator('[data-wp-role="header"]').first.is_visible())
                    session.assert_no_errors()
                finally:
                    session.close()

    def test_cross_exercise_localstorage_student_name_persistence(self) -> None:
        """T3.6: F8 x F9 x F11 x F14 student name persists from b1-k1-w1 to b1-k1-w4."""
        g1 = GAMES_BY_ID["b1-k1-w1"]
        g4 = GAMES_BY_ID["b1-k1-w4"]
        require_deliverable(g1.filename)
        require_deliverable(g4.filename)

        session = self.open_page(viewport="desktop", add_print_spy=True)
        page = session.page

        # Complete b1-k1-w1 and save student name
        self.goto_and_wait(session, self.repo_server.url_for(g1.filename))
        self.assertTrue(play_game_to_pass(page, game_id=g1.id).passed)
        verify_certificate_flow(
            page,
            student_name="Youssef El Amrani",
            student_class="TIM-2B",
            check_print_media=False,
        )

        raw = page.evaluate("(k) => window.localStorage.getItem(k)", STORAGE_KEY)
        self.assertIsNotNone(raw)
        self.assertEqual(json.loads(raw).get("studentName"), "Youssef El Amrani")

        # Navigate to b1-k1-w4 in same BrowserContext & complete
        self.goto_and_wait(session, self.repo_server.url_for(g4.filename))
        self.assertTrue(play_game_to_pass(page, game_id=g4.id).passed)

        prefilled = page.locator('[data-wp-role="student-name-input"]').first.input_value().strip()
        displayed = page.locator('[data-wp-role="cert-name-display"]').first.inner_text().strip()
        self.assertEqual(prefilled, "Youssef El Amrani")
        self.assertIn("Youssef El Amrani", displayed)
        session.assert_no_errors()

    def test_offline_cdn_blocked_plus_blocked_storage_plus_embed(self) -> None:
        """T3.7: F1 x F3 x F6 x F9 triple fault tolerance on b1-k1-w6?embed=true."""
        game = GAMES_BY_ID["b1-k1-w6"]
        require_deliverable(game.filename)
        session = self.open_page(
            viewport="ipad",
            offline=True,
            block_local_storage=True,
        )
        self.goto_and_wait(session, self.repo_server.url_for(game.filename, "embed=true"))
        page = session.page

        session.assert_no_errors()
        assert_embed_mode(page, expect_embed=True)
        assert_no_horizontal_overflow(page)
        assert_rich_svg_stage(page, min_width=280, min_height=180, min_primitives=15, min_defs=1)

        # Verify inline CSS Westpoort styling is active even completely offline
        colors = page.evaluate(
            """() => ({
              bodyBg: window.getComputedStyle(document.body).backgroundColor,
              bodyColor: window.getComputedStyle(document.body).color,
            })"""
        )
        self.assertNotEqual(
            colors["bodyBg"],
            "rgba(0, 0, 0, 0)",
            f"Expected styled inline Design System background offline, got {colors}",
        )

        # Mute toggle & workspace controls work in-memory without throwing SecurityError
        page.locator('[data-wp-role="mute-btn"]').first.click()
        ctrls = [c for c in discover_game_controls(page) if c.kind == "button"]
        if ctrls:
            page.locator(ctrls[0].selector).first.click()
        session.assert_no_errors()


if __name__ == "__main__":
    unittest.main()
