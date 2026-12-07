"""Tier 4 Real-World MBO Application Scenarios (8 end-to-end workflows).

Scenarios:
- S1: Timmerman Niv. 2 student completing Basisdeel W1..W4 in ``index.html``
- S2: Timmerman Niv. 2/3 student completing locked standalone W5..W8
- S3: Allround Timmerman Niv. 3 student completing Profieldeel P2-W1..W5 +
      culminating Praktijkexamen A4 ``page.pdf()`` verification
- S4: Teacher embedding locked modules inside a real cross-origin Canvas LMS
      ``850px`` iframe host page (including no-query iframe auto-detection)
- S5: iPad classroom student (``1024x768``, ``has_touch=True``) completely
      offline with Tailwind CDN & Google Fonts aborted
- S6: Keyboard-only student navigating portal filters, launching a game, and
      operating SVG hotspots strictly via ``Tab``/``Enter``/``Space``
- S7: Student failing ``< 80%``, reviewing normative mistakes, clicking
      ``Opnieuw``, passing ``>= 80%``, and name persisting to the next module
- S8: Automated Visual & Graphics Craft Auditor capturing temp PNG screenshots
      (strictly outside the repo with guaranteed cleanup in ``finally``) and
      auditing elevated SVG craft richness + geometry across all 14 files
"""

from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path

from tests.e2e.harness import (
    ALL_DELIVERABLES,
    CANVAS_IFRAME_HEIGHT,
    CANVAS_IFRAME_WIDTH,
    GAME_DELIVERABLES,
    GAMES_BY_ID,
    PORTAL_DELIVERABLE,
    STORAGE_KEY,
    LocalStaticServer,
    PlaywrightTestCase,
    get_canvas_iframe,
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
    assert_touch_targets,
    play_game_to_fail,
    play_game_to_pass,
    read_game_snapshot,
    trigger_realistic_mistake,
    verify_certificate_flow,
)


class TestTier4RealWorldScenarios(PlaywrightTestCase):
    """8 realistic end-to-end MBO classroom, Canvas LMS, and visual QA scenarios."""

    def _launch_card_from_hub(self, page, game_id: str) -> None:
        card = page.locator(f'[data-wp-game-card="{game_id}"]').first
        trigger = card.locator("button, a, [role='button']").first
        if trigger.count() > 0 and trigger.is_visible():
            trigger.click()
        else:
            card.click()
        wait_for_settled_layout(page)

    def test_scenario_1_timmerman_niv2_basisdeel_w1_to_w4_workflow(self) -> None:
        """S1: Niv. 2 student completes B1-K1-W1..W4 via portal hub with name persistence."""
        require_deliverable(PORTAL_DELIVERABLE.filename)
        session = self.open_page(viewport="desktop", add_print_spy=True)
        self.goto_and_wait(session, self.repo_server.url_for(PORTAL_DELIVERABLE.filename))
        page = session.page

        page.locator('[data-wp-role="filter-b1"]').first.click()
        visible_cards = page.locator("[data-wp-game-card]").evaluate_all(
            "els => els.filter(e => window.getComputedStyle(e).display !== 'none').length"
        )
        self.assertEqual(visible_cards, 8)

        for idx, game_id in enumerate(("b1-k1-w1", "b1-k1-w2", "b1-k1-w3", "b1-k1-w4")):
            with self.subTest(game_id=game_id):
                self._launch_card_from_hub(page, game_id)
                assert_rich_svg_stage(page, min_width=280, min_height=180, min_primitives=15, min_defs=1)
                assert_no_svg_text_overlaps(page)

                obs = trigger_realistic_mistake(page, game_id=game_id)
                self.assertGreaterEqual(obs.mistakes_after, 1)
                self.assertGreaterEqual(len(obs.feedback_text.strip()), 20)

                page.locator('[data-wp-role="reset-btn"]').first.click()
                res = play_game_to_pass(page, game_id=game_id)
                self.assertTrue(res.passed)

                if idx == 0:
                    verify_certificate_flow(
                        page,
                        student_name="Daan Vermeer",
                        student_class="TIM-2A",
                        check_print_media=False,
                    )
                else:
                    prefilled = page.locator('[data-wp-role="student-name-input"]').first.input_value().strip()
                    self.assertEqual(prefilled, "Daan Vermeer")
                    cert_code = page.locator('[data-wp-role="cert-code"]').first.inner_text().strip()
                    self.assertTrue(cert_code.startswith("WP-"), f"Unexpected cert code: {cert_code!r}")

                page.locator('[data-wp-role="back-to-hub"]').first.click()
                self.assertTrue(page.locator('[data-wp-role="portal-hub"]').first.is_visible())

        raw = page.evaluate("(k) => window.localStorage.getItem(k)", STORAGE_KEY)
        self.assertIsNotNone(raw)
        games_store = json.loads(raw).get("games") or {}
        for gid in ("b1-k1-w1", "b1-k1-w2", "b1-k1-w3", "b1-k1-w4"):
            self.assertTrue(games_store.get(gid, {}).get("passed"), f"Expected {gid} passed in storage")
            self.assertGreaterEqual(int(games_store.get(gid, {}).get("bestScore", 0)), 80)
        session.assert_no_errors()

    def test_scenario_2_timmerman_niv23_bewerken_prefab_afbouw_opruimen_w5_to_w8(self) -> None:
        """S2: Niv. 2/3 student completes locked standalone B1-K1-W5..W8."""
        session = self.open_page(viewport="desktop", add_print_spy=True)
        page = session.page

        for game_id in ("b1-k1-w5", "b1-k1-w6", "b1-k1-w7", "b1-k1-w8"):
            with self.subTest(game_id=game_id):
                game = GAMES_BY_ID[game_id]
                require_deliverable(game.filename)
                self.goto_and_wait(session, self.repo_server.url_for(game.filename))

                assert_locked_standalone(page)
                obs = trigger_realistic_mistake(page, game_id=game.id)
                self.assertGreaterEqual(obs.mistakes_after, 1)
                self.assertGreaterEqual(len(obs.feedback_text.strip()), 20)

                page.locator('[data-wp-role="reset-btn"]').first.click()
                res = play_game_to_pass(page, game_id=game.id)
                self.assertTrue(res.passed)

                cert_info = verify_certificate_flow(
                    page,
                    student_name="Noor Bakker",
                    student_class="TIM-2B",
                    check_print_media=False,
                )
                self.assertEqual(cert_info["printCalls"], 1)
                session.assert_no_errors()

    def test_scenario_3_allround_niv3_profieldeel_p2_w1_to_w5_exam_pdf(self) -> None:
        """S3: Allround Niv. 3 completes P2-K1-W1..W5 + culminating P2-K1-W5 A4 PDF check."""
        require_deliverable(PORTAL_DELIVERABLE.filename)
        exam_game = GAMES_BY_ID["p2-k1-w5"]
        require_deliverable(exam_game.filename)

        session = self.open_page(viewport="desktop", add_print_spy=True)
        self.goto_and_wait(session, self.repo_server.url_for(PORTAL_DELIVERABLE.filename))
        page = session.page

        page.locator('[data-wp-role="filter-p2"]').first.click()
        visible_p2 = page.locator("[data-wp-game-card]").evaluate_all(
            "els => els.filter(e => window.getComputedStyle(e).display !== 'none').length"
        )
        self.assertEqual(visible_p2, 5)

        for game_id in ("p2-k1-w1", "p2-k1-w2", "p2-k1-w3", "p2-k1-w4"):
            with self.subTest(hub_game=game_id):
                self._launch_card_from_hub(page, game_id)
                if game_id in ("p2-k1-w2", "p2-k1-w4"):
                    obs = trigger_realistic_mistake(page, game_id=game_id)
                    self.assertGreaterEqual(len(obs.feedback_text.strip()), 20)
                    page.locator('[data-wp-role="reset-btn"]').first.click()
                self.assertTrue(play_game_to_pass(page, game_id=game_id).passed)
                page.locator('[data-wp-role="back-to-hub"]').first.click()

        # Culminating Praktijkexamen P2-K1-W5 standalone with A4 PDF export verification
        self.goto_and_wait(session, self.repo_server.url_for(exam_game.filename))
        assert_locked_standalone(page)
        obs_exam = trigger_realistic_mistake(page, game_id=exam_game.id)
        self.assertGreaterEqual(len(obs_exam.feedback_text.strip()), 20)
        page.locator('[data-wp-role="reset-btn"]').first.click()

        self.assertTrue(play_game_to_pass(page, game_id=exam_game.id).passed)
        verify_certificate_flow(
            page,
            student_name="Lotte Hendriks",
            student_class="ALL-3A",
            check_print_media=False,
        )
        assert_print_media_isolation(
            page,
            expected_name="Lotte Hendriks",
            expected_code=exam_game.code,
        )

        # Generate in-memory A4 PDF via headless Chromium and validate PDF header & payload size
        pdf_bytes = page.pdf(format="A4", print_background=True)
        self.assertTrue(pdf_bytes.startswith(b"%PDF-"), "Generated A4 certificate lacks valid %PDF- header")
        self.assertGreater(len(pdf_bytes), 3000, f"Generated A4 PDF too small ({len(pdf_bytes)} bytes)")
        session.assert_no_errors()

    def test_scenario_4_teacher_canvas_lms_iframe_embed_column(self) -> None:
        """S4: Teacher embeds locked modules in a cross-origin 850px Canvas LMS iframe."""
        targets = (
            ("b1-k1-w1", "embed=true"),
            ("b1-k1-w6", "embed=true"),
            ("p2-k1-w5", "embed=true"),
            ("b1-k1-w3", None),  # Cross-origin iframe auto-detection WITHOUT ?embed=true
        )
        for gid, _ in targets:
            require_deliverable(GAMES_BY_ID[gid].filename)

        # Second ephemeral local port creates genuine cross-origin Canvas host!
        with LocalStaticServer(self.repo_server.root_dir) as canvas_host_server:
            self.assertNotEqual(canvas_host_server.port, self.repo_server.port)

            for gid, query in targets:
                with self.subTest(game_id=gid, query=query):
                    game = GAMES_BY_ID[gid]
                    session = self.open_page(viewport="desktop", add_print_spy=True)
                    try:
                        app_url = self.repo_server.url_for(game.filename, query)
                        host_url = canvas_host_server.canvas_host_url(
                            app_url,
                            width=CANVAS_IFRAME_WIDTH,
                            height=CANVAS_IFRAME_HEIGHT,
                        )
                        self.goto_and_wait(session, host_url)
                        session.assert_no_errors()

                        frame = get_canvas_iframe(session.page)

                        assert_embed_mode(frame, expect_embed=True)
                        assert_locked_standalone(frame)
                        assert_no_horizontal_overflow(frame)
                        assert_no_svg_text_overlaps(frame)
                        assert_no_svg_text_clipping(frame)

                        if gid == "b1-k1-w1":
                            res = play_game_to_pass(frame, game_id=gid)
                            self.assertTrue(res.passed)
                            verify_certificate_flow(
                                session.page,
                                target=frame,
                                student_name="Milan Peeters",
                                student_class="TIM-2A",
                                check_print_media=False,
                            )
                        session.assert_no_errors()
                    finally:
                        session.close()

    def test_scenario_5_ipad_classroom_offline_touch_workflow(self) -> None:
        """S5: iPad 1024x768 touch student working completely offline (CDN & fonts aborted)."""
        audit_files = (
            PORTAL_DELIVERABLE.filename,
            GAMES_BY_ID["b1-k1-w1"].filename,
            GAMES_BY_ID["b1-k1-w4"].filename,
            GAMES_BY_ID["b1-k1-w7"].filename,
            GAMES_BY_ID["p2-k1-w2"].filename,
            GAMES_BY_ID["p2-k1-w5"].filename,
        )
        for fname in audit_files:
            require_deliverable(fname)

        for fname in audit_files:
            with self.subTest(offline_ipad_file=fname):
                session = self.open_page(viewport="ipad", has_touch=True, offline=True)
                try:
                    self.goto_and_wait(session, self.repo_server.url_for(fname))
                    session.assert_no_errors()

                    assert_no_horizontal_overflow(session.page)
                    assert_no_svg_text_overlaps(session.page)
                    assert_no_svg_text_clipping(session.page)
                    assert_touch_targets(session.page, min_size_px=43.5, min_svg_hotspot_px=43.5)
                finally:
                    session.close()

        # Complete b1-k1-w1 end-to-end offline on iPad touch context (including touch mute toggle)
        s_play = self.open_page(viewport="ipad", has_touch=True, offline=True, add_print_spy=True)
        self.goto_and_wait(s_play, self.repo_server.url_for(GAMES_BY_ID["b1-k1-w1"].filename))
        mute_btn = s_play.page.locator('[data-wp-role="mute-btn"]').first
        mute_before = s_play.page.evaluate(
            """(k) => {
              const b = document.querySelector('[data-wp-role="mute-btn"]');
              const raw = window.localStorage.getItem(k);
              return {
                pressed: b ? (b.getAttribute('aria-pressed') || '') : '',
                text: b ? (b.innerText || b.textContent || '').trim() : '',
                muted: raw ? Boolean(JSON.parse(raw).muted) : null,
              };
            }""",
            STORAGE_KEY,
        )
        mute_btn.tap()
        mute_after = s_play.page.evaluate(
            """(k) => {
              const b = document.querySelector('[data-wp-role="mute-btn"]');
              const raw = window.localStorage.getItem(k);
              return {
                pressed: b ? (b.getAttribute('aria-pressed') || '') : '',
                text: b ? (b.innerText || b.textContent || '').trim() : '',
                muted: raw ? Boolean(JSON.parse(raw).muted) : null,
              };
            }""",
            STORAGE_KEY,
        )
        self.assertNotEqual(mute_after, mute_before, "Offline iPad touch tap did not toggle mute control")
        self.assertTrue(play_game_to_pass(s_play.page, game_id="b1-k1-w1").passed)
        s_play.assert_no_errors()

    def test_scenario_6_keyboard_only_portal_and_svg_hotspot_navigation(self) -> None:
        """S6: Keyboard-only student navigating portal filters, launching game, and SVG hotspots."""
        require_deliverable(PORTAL_DELIVERABLE.filename)
        p2_w2 = GAMES_BY_ID["p2-k1-w2"]
        require_deliverable(p2_w2.filename)

        session = self.open_page(viewport="desktop", reduced_motion="reduce")
        self.goto_and_wait(session, self.repo_server.url_for(PORTAL_DELIVERABLE.filename))
        page = session.page

        # Tab to filter-b1 and press Enter (zero mouse clicks!)
        reached_b1 = False
        for _ in range(40):
            page.keyboard.press("Tab")
            role = page.evaluate(
                "() => document.activeElement ? (document.activeElement.getAttribute('data-wp-role') || '') : ''"
            )
            if role == "filter-b1":
                reached_b1 = True
                page.keyboard.press("Enter")
                break
        self.assertTrue(reached_b1, "Could not reach [data-wp-role='filter-b1'] via Tab")

        count_b1 = page.locator("[data-wp-game-card]").evaluate_all(
            "els => els.filter(e => window.getComputedStyle(e).display !== 'none').length"
        )
        self.assertEqual(count_b1, 8)

        # Tab to b1-k1-w1 card trigger and launch with Enter
        launched_w1 = False
        for _ in range(60):
            page.keyboard.press("Tab")
            is_w1 = page.evaluate(
                """() => {
                  const el = document.activeElement;
                  return Boolean(el && el.closest('[data-wp-game-card="b1-k1-w1"]'));
                }"""
            )
            if is_w1:
                page.keyboard.press("Enter")
                launched_w1 = True
                break
        self.assertTrue(launched_w1, "Could not reach and launch b1-k1-w1 card via keyboard")
        wait_for_settled_layout(page)
        self.assertTrue(page.locator('svg[data-testid="game-svg"]').first.is_visible())

        # Verify keyboard-only mute toggle works via Enter/Space without mouse clicks (F5 x F7)
        mute_btn = page.locator('[data-wp-role="mute-btn"]').first
        if mute_btn.count() > 0 and mute_btn.is_visible():
            def _read_kb_mute() -> dict[str, object]:
                return dict(
                    page.evaluate(
                        """(k) => {
                          const b = document.querySelector('[data-wp-role="mute-btn"]');
                          let muted = null;
                          try {
                            const raw = window.localStorage.getItem(k);
                            if (raw) muted = Boolean(JSON.parse(raw).muted);
                          } catch (_) {}
                          return {
                            pressed: b ? (b.getAttribute('aria-pressed') || '') : '',
                            label: b ? (b.getAttribute('aria-label') || '') : '',
                            text: b ? (b.innerText || b.textContent || '').trim() : '',
                            cls: b ? (typeof b.className === 'string' ? b.className : '') : '',
                            muted,
                          };
                        }""",
                        STORAGE_KEY,
                    )
                )

            kb_mute_before = _read_kb_mute()
            mute_btn.focus()
            page.keyboard.press("Enter")
            kb_mute_after = _read_kb_mute()
            if kb_mute_after == kb_mute_before:
                page.keyboard.press("Space")
                kb_mute_after = _read_kb_mute()
            self.assertNotEqual(
                kb_mute_after,
                kb_mute_before,
                "Keyboard Enter/Space did not toggle [data-wp-role='mute-btn'] in S6",
            )

        # Verify keyboard SVG hotspot focus & activation on BOTH b1-k1-w1 and p2-k1-w2
        for target_url in (None, self.repo_server.url_for(p2_w2.filename)):
            if target_url is not None:
                self.goto_and_wait(session, target_url)

            has_aria_live = page.evaluate(
                """() => {
                  const fb = document.querySelector('[data-wp-role="feedback"]');
                  if (!fb) return false;
                  return Boolean(
                    fb.getAttribute('aria-live') ||
                    fb.closest('[aria-live]') ||
                    fb.querySelector('[aria-live]')
                  );
                }"""
            )
            self.assertTrue(has_aria_live, "Missing aria-live region on [data-wp-role='feedback']")

            svg_focused = False
            for _ in range(50):
                page.keyboard.press("Tab")
                active_info = page.evaluate(
                    """() => {
                      const el = document.activeElement;
                      if (!el) return null;
                      const st = window.getComputedStyle(el);
                      return {
                        inSvg: el.closest('svg') !== null,
                        role: el.getAttribute('role') || '',
                        outlineWidth: parseFloat(st.outlineWidth || '0') || 0,
                        boxShadow: st.boxShadow || 'none',
                        stroke: el.getAttribute('stroke') || st.stroke || '',
                      };
                    }"""
                )
                if active_info and active_info["inSvg"] and active_info["role"] == "button":
                    svg_focused = True
                    page.keyboard.press("Enter")
                    page.keyboard.press("Space")
                    break
            self.assertTrue(
                svg_focused or page.locator('[data-wp-role="stage"] button:not([disabled])').count() > 0,
                "Expected keyboard-focusable SVG [role='button'][tabindex='0'] hotspot",
            )
        session.assert_no_errors()

    def test_scenario_7_fail_under_80_review_reset_pass_and_name_persistence(self) -> None:
        """S7: Fail <80% on b1-k1-w3 -> review -> Opnieuw -> pass -> name persists to b1-k1-w8."""
        g3 = GAMES_BY_ID["b1-k1-w3"]
        g8 = GAMES_BY_ID["b1-k1-w8"]
        require_deliverable(g3.filename)
        require_deliverable(g8.filename)

        session = self.open_page(viewport="desktop", add_print_spy=True)
        page = session.page

        # 1. Fail < 80% on b1-k1-w3
        self.goto_and_wait(session, self.repo_server.url_for(g3.filename))
        fail_res = play_game_to_fail(page, game_id=g3.id)
        self.assertTrue(fail_res.failed_under_80)
        retry_panel = page.locator('[data-wp-role="retry-panel"]').first
        self.assertTrue(retry_panel.is_visible())
        self.assertGreaterEqual(len(retry_panel.inner_text().strip()), 20)

        # 2. Reset via Opnieuw
        reset_btn = page.locator('[data-wp-role="reset-btn"]').first
        if not reset_btn.is_visible():
            reset_btn = page.locator('[data-wp-role="retry-panel"] button').first
        reset_btn.click()
        after_reset = read_game_snapshot(page)
        self.assertEqual(after_reset.mistakes, 0)
        self.assertEqual(after_reset.progress_done, 0)
        self.assertFalse(after_reset.retry_visible)

        # 3. Clean pass & save student name
        self.assertTrue(play_game_to_pass(page, game_id=g3.id).passed)
        verify_certificate_flow(
            page,
            student_name="Kevin de Groot",
            student_class="TIM-2C",
            check_print_media=False,
        )

        # 4. Navigate to b1-k1-w8 and confirm name persists onto next certificate
        self.goto_and_wait(session, self.repo_server.url_for(g8.filename))
        self.assertTrue(play_game_to_pass(page, game_id=g8.id).passed)
        self.assertEqual(
            page.locator('[data-wp-role="student-name-input"]').first.input_value().strip(),
            "Kevin de Groot",
        )
        self.assertIn(
            "Kevin de Groot",
            page.locator('[data-wp-role="cert-name-display"]').first.inner_text(),
        )
        session.assert_no_errors()

    def test_scenario_8_all_14_deliverables_screenshot_and_svg_richness_audit(self) -> None:
        """S8: All 14 deliverables temp PNG screenshot capture + elevated SVG craft & geometry audit."""
        for d in ALL_DELIVERABLES:
            require_deliverable(d.filename)

        with tempfile.TemporaryDirectory(prefix="wp_kd_audit_") as tmp_dir_str:
            tmp_path = Path(tmp_dir_str)
            # Ensure temp directory is strictly outside the git repository
            self.assertFalse(
                str(tmp_path.resolve()).startswith(str(self.repo_server.root_dir.resolve())),
                f"Temp screenshot directory {tmp_path} must be outside repo root",
            )

            for d in ALL_DELIVERABLES:
                for vp_name in ("desktop", "ipad"):
                    with self.subTest(deliverable=d.filename, viewport=vp_name):
                        session = self.open_page(viewport=vp_name)
                        try:
                            self.goto_and_wait(session, self.repo_server.url_for(d.filename))
                            session.assert_no_errors()

                            # Capture PNG screenshot into temp dir & verify valid non-blank PNG
                            shot_path = tmp_path / f"{d.py_id}_{vp_name}.png"
                            session.page.screenshot(path=str(shot_path), full_page=False)
                            raw_png = shot_path.read_bytes()
                            self.assertTrue(
                                raw_png.startswith(b"\x89PNG\r\n\x1a\n"),
                                f"Invalid PNG header for {shot_path.name}",
                            )
                            self.assertGreaterEqual(
                                len(raw_png),
                                8000,
                                f"Screenshot {shot_path.name} suspiciously small/blank ({len(raw_png)} bytes)",
                            )

                            assert_no_horizontal_overflow(session.page)
                            assert_no_svg_text_overlaps(session.page)
                            assert_no_svg_text_clipping(session.page)

                            if vp_name == "desktop":
                                if d.is_portal:
                                    # Portal must render >= 13 card mini-SVGs (max primitives per card >= 5) + logo
                                    card_svgs = session.page.evaluate(
                                        """() => Array.from(document.querySelectorAll('[data-wp-game-card]')).map((c) => {
                                          const svgs = Array.from(c.querySelectorAll('svg'));
                                          if (!svgs.length) return 0;
                                          return Math.max(
                                            0,
                                            ...svgs.map((svg) =>
                                              svg.querySelectorAll('path, rect, circle, ellipse, line, polygon, polyline').length
                                            )
                                          );
                                        })"""
                                    )
                                    self.assertEqual(len(card_svgs), 13)
                                    self.assertTrue(
                                        all(cnt >= 5 for cnt in card_svgs),
                                        f"Portal card mini-SVGs below >=5 primitives threshold: {card_svgs}",
                                    )
                                else:
                                    # Elevated carpentry art craft thresholds ("verbeter alle graphics en UI")
                                    assert_rich_svg_stage(
                                        session.page,
                                        min_width=300,
                                        min_height=180,
                                        min_defs=2,
                                        min_primitives=25,
                                        min_primitive_types=3,
                                        min_distinct_fills=4,
                                    )
                        finally:
                            session.close()

        self.assertFalse(Path(tmp_dir_str).exists(), f"Failed to clean up temp audit dir: {tmp_dir_str}")


if __name__ == "__main__":
    unittest.main()
