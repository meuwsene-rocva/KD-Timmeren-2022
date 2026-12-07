"""Opaque-box geometry, accessibility, security, and playthrough helpers.

Every DOM/SVG evaluator accepts ``target: Page | Frame`` so the exact same
assertions run cleanly on top-level standalone pages, portal-launched games,
and cross-origin Canvas LMS ``<iframe>`` documents.

Zero imports from ``src/`` and zero reads of private JS internals.
"""

from __future__ import annotations

import hashlib
import itertools
import math
import re
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Callable

from playwright.sync_api import Frame, Locator, Page

Scope = Page | Frame

CERT_CODE_PATTERN = re.compile(r"^WP-[A-Z0-9]+(?:-[A-Z0-9]+)*-\d{6}-[A-Z0-9]{3,8}$")
CERT_CODE_RELAXED_PATTERN = re.compile(r"^WP-[A-Z0-9-]{6,}$")
DUTCH_DATE_PATTERN = re.compile(
    r"(?:januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december)\s+20\d{2}"
    r"|\b\d{1,2}[-/]\d{1,2}[-/]20\d{2}\b",
    re.IGNORECASE,
)


# ---------------------------------------------------------------------------
# Part A: Geometry, Visual, Security & Static HTML Auditors
# ---------------------------------------------------------------------------

_LEAF_SVG_TEXT_JS = """
const isElementVisible = (el, stopAt) => {
  if (!el || el.nodeType !== 1) return false;
  const ownStyle = window.getComputedStyle(el);
  if (ownStyle.visibility === 'hidden' || ownStyle.visibility === 'collapse') {
    return false;
  }
  let cur = el;
  while (cur && cur !== stopAt && cur.nodeType === 1) {
    const style = window.getComputedStyle(cur);
    if (style.display === 'none' || parseFloat(style.opacity || '1') <= 0.01) {
      return false;
    }
    cur = cur.parentElement;
  }
  return true;
};

const getOrientedGeometry = (el) => {
  try {
    if (typeof el.getScreenCTM !== 'function' || typeof el.getBBox !== 'function') {
      return { isDiagonal: false, quad: null };
    }
    const ctm = el.getScreenCTM();
    if (!ctm) return { isDiagonal: false, quad: null };
    const isDiagonal = Math.abs(ctm.a * ctm.b) + Math.abs(ctm.c * ctm.d) > 1e-4;
    if (!isDiagonal) return { isDiagonal: false, quad: null };
    const bb = el.getBBox();
    if (!bb || bb.width < 0.5 || bb.height < 0.5) return { isDiagonal: false, quad: null };
    const pts = [
      [bb.x, bb.y],
      [bb.x + bb.width, bb.y],
      [bb.x + bb.width, bb.y + bb.height],
      [bb.x, bb.y + bb.height],
    ].map(([x, y]) => [
      ctm.a * x + ctm.c * y + ctm.e,
      ctm.b * x + ctm.d * y + ctm.f,
    ]);
    return { isDiagonal: true, quad: pts };
  } catch (_) {
    return { isDiagonal: false, quad: null };
  }
};

const extractLeafTextBoxes = (svg) => {
  const boxes = [];
  const textEls = Array.from(svg.querySelectorAll('text'));
  textEls.forEach((textEl, ownerTextIdx) => {
    if (textEl.closest('defs, clipPath, mask, symbol, pattern, marker, title, desc')) return;
    if (!isElementVisible(textEl, svg.parentElement)) return;

    const directTspans = Array.from(textEl.children).filter(
      (c) => c.tagName && c.tagName.toLowerCase() === 'tspan'
    );
    const hasDirectText = Array.from(textEl.childNodes).some(
      (n) => n.nodeType === 3 && (n.textContent || '').trim().length > 0
    );

    const pushBox = (txt, r, geom) => {
      if (!txt || r.width < 0.5 || r.height < 0.5) return;
      boxes.push({
        text: txt,
        ownerTextIdx,
        isDiagonal: Boolean(geom && geom.isDiagonal),
        quad: geom ? geom.quad : null,
        rect: {
          left: r.left,
          top: r.top,
          right: r.right,
          bottom: r.bottom,
          width: r.width,
          height: r.height,
        },
      });
    };

    if (directTspans.length > 0 && !hasDirectText) {
      directTspans.forEach((ts) => {
        if (!isElementVisible(ts, svg.parentElement)) return;
        const txt = (ts.textContent || '').trim();
        if (!txt) return;
        pushBox(txt, ts.getBoundingClientRect(), getOrientedGeometry(ts));
      });
    } else if (directTspans.length > 0 && hasDirectText) {
      const parentGeom = getOrientedGeometry(textEl);
      Array.from(textEl.childNodes).forEach((node) => {
        if (node.nodeType === 3) {
          const raw = node.textContent || '';
          const lead = raw.length - raw.trimStart().length;
          const trail = raw.length - raw.trimEnd().length;
          const endIdx = raw.length - trail;
          if (lead < endIdx) {
            const range = document.createRange();
            range.setStart(node, lead);
            range.setEnd(node, endIdx);
            pushBox(raw.slice(lead, endIdx), range.getBoundingClientRect(), { isDiagonal: false, quad: null });
          }
        } else if (node.nodeType === 1 && node.tagName && node.tagName.toLowerCase() === 'tspan') {
          if (!isElementVisible(node, svg.parentElement)) return;
          const txt = (node.textContent || '').trim();
          if (!txt) return;
          pushBox(txt, node.getBoundingClientRect(), parentGeom.isDiagonal ? getOrientedGeometry(node) : { isDiagonal: false, quad: null });
        }
      });
    } else {
      const txt = (textEl.textContent || '').trim();
      if (!txt) return;
      pushBox(txt, textEl.getBoundingClientRect(), getOrientedGeometry(textEl));
    }
  });
  return boxes;
};
"""


def find_svg_text_overlaps(
    target: Scope,
    *,
    svg_selector: str = "svg",
    min_overlap_x_px: float = 1.5,
    min_overlap_y_px: float = 1.5,
    min_overlap_y_ratio: float = 0.22,
) -> list[dict[str, Any]]:
    """Detect pairwise collisions between visible leaf SVG text elements."""
    js = (
        "({ svgSelector, minOverlapX, minOverlapY, minOverlapYRatio }) => {\n"
        + _LEAF_SVG_TEXT_JS
        + """
      const rectToQuad = (r) => [
        [r.left, r.top],
        [r.right, r.top],
        [r.right, r.bottom],
        [r.left, r.bottom],
      ];

      const satMinPenetration = (qA, qB) => {
        const edges = [
          [qA[1][0] - qA[0][0], qA[1][1] - qA[0][1]],
          [qA[2][0] - qA[1][0], qA[2][1] - qA[1][1]],
          [qB[1][0] - qB[0][0], qB[1][1] - qB[0][1]],
          [qB[2][0] - qB[1][0], qB[2][1] - qB[1][1]],
        ];
        let minPen = Infinity;
        for (const [dx, dy] of edges) {
          const len = Math.hypot(dx, dy);
          if (len < 1e-6) continue;
          const nx = -dy / len;
          const ny = dx / len;
          let minA = Infinity, maxA = -Infinity;
          for (const [x, y] of qA) {
            const p = x * nx + y * ny;
            if (p < minA) minA = p;
            if (p > maxA) maxA = p;
          }
          let minB = Infinity, maxB = -Infinity;
          for (const [x, y] of qB) {
            const p = x * nx + y * ny;
            if (p < minB) minB = p;
            if (p > maxB) maxB = p;
          }
          const pen = Math.min(maxA, maxB) - Math.max(minA, minB);
          if (pen < minPen) minPen = pen;
        }
        return minPen;
      };

      const lineThickness = (r) => (r.height > r.width * 1.5 ? r.width : r.height);

      const collisions = [];
      const svgs = Array.from(document.querySelectorAll(svgSelector));
      svgs.forEach((svg, svgIndex) => {
        if (!isElementVisible(svg, document.documentElement)) return;
        const svgRect = svg.getBoundingClientRect();
        if (svgRect.width < 1 || svgRect.height < 1) return;

        const boxes = extractLeafTextBoxes(svg);
        for (let i = 0; i < boxes.length; i++) {
          for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i];
            const b = boxes[j];
            const sameText = a.ownerTextIdx === b.ownerTextIdx;
            const overlapX = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
            const overlapY = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
            const minLineH = Math.min(lineThickness(a.rect), lineThickness(b.rect));
            const yThreshold = sameText
              ? Math.max(minOverlapY, minOverlapYRatio * minLineH)
              : minOverlapY;
            if (overlapX >= minOverlapX && overlapY >= yThreshold) {
              if (a.isDiagonal || b.isDiagonal) {
                const qA = a.quad || rectToQuad(a.rect);
                const qB = b.quad || rectToQuad(b.rect);
                const pen = satMinPenetration(qA, qB);
                if (pen < Math.min(minOverlapX, yThreshold)) {
                  continue;
                }
              }
              collisions.push({
                svgIndex,
                svgTestId: svg.getAttribute('data-testid') || svg.id || '',
                textA: a.text,
                textB: b.text,
                sameTextElement: sameText,
                rectA: a.rect,
                rectB: b.rect,
                overlapX: Math.round(overlapX * 100) / 100,
                overlapY: Math.round(overlapY * 100) / 100,
                yThreshold: Math.round(yThreshold * 100) / 100,
              });
            }
          }
        }
      });
      return collisions;
    }
    """
    )
    return list(
        target.evaluate(
            js,
            {
                "svgSelector": svg_selector,
                "minOverlapX": min_overlap_x_px,
                "minOverlapY": min_overlap_y_px,
                "minOverlapYRatio": min_overlap_y_ratio,
            },
        )
    )


def assert_no_svg_text_overlaps(target: Scope, **kwargs: Any) -> None:
    """Assert zero overlapping SVG ``<text>`` / ``<tspan>`` labels."""
    overlaps = find_svg_text_overlaps(target, **kwargs)
    if overlaps:
        lines = [
            f"  - SVG[{c['svgIndex']} {c['svgTestId']!r}]: {c['textA']!r} overlaps {c['textB']!r} "
            f"(overlapX={c['overlapX']}px, overlapY={c['overlapY']}px >= {c['yThreshold']}px)"
            for c in overlaps[:10]
        ]
        raise AssertionError(
            f"Found {len(overlaps)} SVG text overlap(s):\n" + "\n".join(lines)
        )


def find_svg_text_clipping(
    target: Scope,
    *,
    svg_selector: str = "svg",
    margin_px: float = 2.5,
) -> list[dict[str, Any]]:
    """Detect visible SVG text clipped by owning SVG rect, viewBox, or viewport."""
    js = (
        "({ svgSelector, marginPx }) => {\n"
        + _LEAF_SVG_TEXT_JS
        + """
      const clipped = [];
      const svgs = Array.from(document.querySelectorAll(svgSelector));
      const vw = window.innerWidth;

      svgs.forEach((svg, svgIndex) => {
        if (!isElementVisible(svg, document.documentElement)) return;
        const svgRect = svg.getBoundingClientRect();
        if (svgRect.width < 1 || svgRect.height < 1) return;

        const bounds = {
          left: svgRect.left,
          top: svgRect.top,
          right: svgRect.right,
          bottom: svgRect.bottom,
        };

        try {
          const vb = svg.viewBox && svg.viewBox.baseVal;
          const ctm = typeof svg.getScreenCTM === 'function' ? svg.getScreenCTM() : null;
          if (vb && vb.width > 0 && vb.height > 0 && ctm && typeof svg.createSVGPoint === 'function') {
            const corners = [
              [vb.x, vb.y],
              [vb.x + vb.width, vb.y],
              [vb.x, vb.y + vb.height],
              [vb.x + vb.width, vb.y + vb.height],
            ].map(([x, y]) => {
              const pt = svg.createSVGPoint();
              pt.x = x;
              pt.y = y;
              return pt.matrixTransform(ctm);
            });
            const vbMinX = Math.min(...corners.map((p) => p.x));
            const vbMaxX = Math.max(...corners.map((p) => p.x));
            const vbMinY = Math.min(...corners.map((p) => p.y));
            const vbMaxY = Math.max(...corners.map((p) => p.y));
            bounds.left = Math.max(bounds.left, vbMinX);
            bounds.top = Math.max(bounds.top, vbMinY);
            bounds.right = Math.min(bounds.right, vbMaxX);
            bounds.bottom = Math.min(bounds.bottom, vbMaxY);
          }
        } catch (_) {
          // Fall back to svgRect bounds if CTM is unavailable
        }

        const boxes = extractLeafTextBoxes(svg);
        boxes.forEach((box) => {
          const r = box.rect;
          const ovLeft = Math.max(0, bounds.left - r.left, -r.left);
          const ovRight = Math.max(0, r.right - bounds.right, r.right - vw);
          const ovTop = Math.max(0, bounds.top - r.top);
          const ovBottom = Math.max(0, r.bottom - bounds.bottom);
          const maxOv = Math.max(ovLeft, ovRight, ovTop, ovBottom);
          if (maxOv > marginPx) {
            const edges = [];
            if (ovLeft > marginPx) edges.push('left');
            if (ovRight > marginPx) edges.push('right');
            if (ovTop > marginPx) edges.push('top');
            if (ovBottom > marginPx) edges.push('bottom');
            clipped.push({
              svgIndex,
              svgTestId: svg.getAttribute('data-testid') || svg.id || '',
              text: box.text,
              edges,
              overflowPx: {
                left: Math.round(ovLeft * 100) / 100,
                top: Math.round(ovTop * 100) / 100,
                right: Math.round(ovRight * 100) / 100,
                bottom: Math.round(ovBottom * 100) / 100,
              },
              textRect: r,
              bounds,
            });
          }
        });
      });
      return clipped;
    }
    """
    )
    return list(target.evaluate(js, {"svgSelector": svg_selector, "marginPx": margin_px}))


def assert_no_svg_text_clipping(target: Scope, **kwargs: Any) -> None:
    """Assert zero visible SVG text elements are clipped by their viewBox or viewport."""
    clipped = find_svg_text_clipping(target, **kwargs)
    if clipped:
        lines = [
            f"  - SVG[{c['svgIndex']} {c['svgTestId']!r}]: {c['text']!r} clipped on "
            f"{','.join(c['edges'])} ({c['overflowPx']})"
            for c in clipped[:10]
        ]
        raise AssertionError(
            f"Found {len(clipped)} clipped SVG text element(s):\n" + "\n".join(lines)
        )


def audit_horizontal_overflow(target: Scope, *, tolerance_px: float = 1.0) -> dict[str, Any]:
    """Audit document and main container horizontal overflow."""
    js = """
    ({ tol }) => {
      const innerWidth = window.innerWidth;
      const docScrollWidth = document.documentElement ? document.documentElement.scrollWidth : 0;
      const bodyScrollWidth = document.body ? document.body.scrollWidth : 0;
      const mainEl = document.querySelector('main');
      let mainOverflowOk = true;
      let mainScrollWidth = 0;
      let mainClientWidth = 0;
      if (mainEl) {
        const ms = window.getComputedStyle(mainEl);
        mainScrollWidth = mainEl.scrollWidth;
        mainClientWidth = mainEl.clientWidth;
        if (ms.overflowX === 'visible' && mainScrollWidth > mainClientWidth + tol) {
          mainOverflowOk = false;
        }
      }

      const offenders = [];
      const all = Array.from(document.querySelectorAll('body *'));
      for (const el of all) {
        if (offenders.length >= 5) break;
        const st = window.getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden') continue;
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) continue;
        if (r.right <= innerWidth + tol) continue;

        let clippedByAncestor = false;
        let p = el.parentElement;
        while (p && p !== document.documentElement) {
          const ps = window.getComputedStyle(p);
          if (['hidden', 'clip', 'auto', 'scroll'].includes(ps.overflowX)) {
            clippedByAncestor = true;
            break;
          }
          p = p.parentElement;
        }
        if (!clippedByAncestor) {
          offenders.push({
            tag: el.tagName.toLowerCase(),
            id: el.id || '',
            className: typeof el.className === 'string' ? el.className.slice(0, 60) : '',
            right: Math.round(r.right * 10) / 10,
            width: Math.round(r.width * 10) / 10,
          });
        }
      }

      const passed =
        docScrollWidth <= innerWidth + tol &&
        bodyScrollWidth <= innerWidth + tol &&
        mainOverflowOk;

      return {
        passed,
        innerWidth,
        docScrollWidth,
        bodyScrollWidth,
        mainScrollWidth,
        mainClientWidth,
        mainOverflowOk,
        offenders,
      };
    }
    """
    return dict(target.evaluate(js, {"tol": tolerance_px}))


def assert_no_horizontal_overflow(target: Scope, *, tolerance_px: float = 1.0) -> dict[str, Any]:
    """Assert zero horizontal page overflow."""
    res = audit_horizontal_overflow(target, tolerance_px=tolerance_px)
    if not res["passed"]:
        raise AssertionError(
            f"Horizontal overflow detected: innerWidth={res['innerWidth']}px, "
            f"docScrollWidth={res['docScrollWidth']}px, bodyScrollWidth={res['bodyScrollWidth']}px, "
            f"mainOverflowOk={res['mainOverflowOk']}, offenders={res['offenders']}"
        )
    return res


def audit_touch_targets(
    target: Scope,
    *,
    min_size_px: float = 43.5,
    min_svg_hotspot_px: float | None = None,
    scope_selector: str | None = None,
) -> dict[str, Any]:
    """Audit visible interactive HTML controls and SVG hotspots for >= 44px size."""
    svg_min = min_size_px if min_svg_hotspot_px is None else min_svg_hotspot_px
    js = """
    ({ minSize, minSvgSize, scopeSelector }) => {
      const root = scopeSelector ? document.querySelector(scopeSelector) : document;
      if (!root) {
        return { passed: false, checkedCount: 0, violations: [{ reason: 'scope not found' }] };
      }

      const isVisible = (el) => {
        if (!el || el.nodeType !== 1) return false;
        const own = window.getComputedStyle(el);
        if (own.visibility === 'hidden' || own.visibility === 'collapse') {
          return false;
        }
        let cur = el;
        while (cur && cur !== document.documentElement && cur.nodeType === 1) {
          const st = window.getComputedStyle(cur);
          if (st.display === 'none' || parseFloat(st.opacity || '1') <= 0.01) {
            return false;
          }
          cur = cur.parentElement;
        }
        return true;
      };

      const selector = [
        'button',
        '[role="button"]',
        'a[href]',
        'input[type="range"]',
        'input[type="checkbox"]',
        'input[type="radio"]',
        'select',
        'summary',
        'svg [role="button"]',
        'svg [tabindex="0"]',
      ].join(', ');

      const seen = new Set();
      const elements = Array.from(root.querySelectorAll(selector)).filter((el) => {
        if (seen.has(el)) return false;
        seen.add(el);
        return true;
      });

      const violations = [];
      let checkedCount = 0;

      for (const el of elements) {
        if (!isVisible(el)) continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue;

        let effWidth = r.width;
        let effHeight = r.height;
        const tag = el.tagName.toLowerCase();
        const type = (el.getAttribute('type') || '').toLowerCase();

        if (tag === 'input' && (type === 'checkbox' || type === 'radio')) {
          let label = el.closest('label');
          if (!label && el.id) {
            label = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
          }
          if (label && isVisible(label)) {
            const lr = label.getBoundingClientRect();
            effWidth = Math.max(effWidth, lr.width);
            effHeight = Math.max(effHeight, lr.height);
          }
        } else if (tag === 'input' && type === 'range') {
          const label = el.closest('label');
          if (label && isVisible(label)) {
            const lr = label.getBoundingClientRect();
            effWidth = Math.max(effWidth, lr.width);
            effHeight = Math.max(effHeight, lr.height);
          }
        }

        const isSvg = el.closest('svg') !== null;
        const required = isSvg ? minSvgSize : minSize;
        checkedCount += 1;

        if (effWidth < required || effHeight < required) {
          violations.push({
            tag,
            role: el.getAttribute('role') || '',
            isSvg,
            text: (el.innerText || el.textContent || '').trim().slice(0, 48),
            ariaLabel: (el.getAttribute('aria-label') || '').slice(0, 64),
            width: Math.round(effWidth * 10) / 10,
            height: Math.round(effHeight * 10) / 10,
            required,
          });
        }
      }

      return {
        passed: violations.length === 0,
        checkedCount,
        violations,
      };
    }
    """
    return dict(
        target.evaluate(
            js,
            {
                "minSize": min_size_px,
                "minSvgSize": svg_min,
                "scopeSelector": scope_selector,
            },
        )
    )


def assert_touch_targets(target: Scope, **kwargs: Any) -> dict[str, Any]:
    """Assert all visible interactive controls meet minimum touch target size."""
    res = audit_touch_targets(target, **kwargs)
    if not res["passed"]:
        lines = [
            f"  - <{v['tag']} role={v['role']!r} svg={v['isSvg']}> "
            f"label={v['ariaLabel'] or v['text']!r} size={v['width']}x{v['height']}px "
            f"(required >= {v['required']}px)"
            for v in res["violations"][:10]
        ]
        raise AssertionError(
            f"Found {len(res['violations'])} undersized touch target(s) out of {res['checkedCount']}:\n"
            + "\n".join(lines)
        )
    return res


def audit_rich_svg_stage(
    target: Scope,
    *,
    selector: str = 'svg[data-testid="game-svg"]',
    min_width: float = 280.0,
    min_height: float = 180.0,
    min_primitives: int = 15,
    min_defs: int = 1,
    min_primitive_types: int = 2,
    min_distinct_fills: int = 2,
) -> dict[str, Any]:
    """Verify the interactive game SVG stage is a rich, multi-element carpentry scene."""
    js = """
    ({ selector, minW, minH, minPrims, minDefs, minPrimTypes, minFills }) => {
      const svg = document.querySelector(selector);
      if (!svg) {
        return {
          passed: false,
          found: false,
          width: 0,
          height: 0,
          viewBox: '',
          defsCount: 0,
          primitiveCount: 0,
          primitiveTypes: [],
          distinctFills: 0,
          externalImages: [],
          reasons: [`SVG selector ${selector} not found`],
        };
      }

      const isVisible = (el) => {
        if (!el || el.nodeType !== 1) return false;
        const own = window.getComputedStyle(el);
        if (own.visibility === 'hidden' || own.visibility === 'collapse') {
          return false;
        }
        let cur = el;
        while (cur && cur !== document.documentElement && cur.nodeType === 1) {
          const st = window.getComputedStyle(cur);
          if (st.display === 'none' || parseFloat(st.opacity || '1') <= 0.01) {
            return false;
          }
          cur = cur.parentElement;
        }
        return true;
      };

      const visible = isVisible(svg);
      const r = svg.getBoundingClientRect();
      const viewBox = (svg.getAttribute('viewBox') || '').trim();
      const vbParts = viewBox.split(/[\\s,]+/).map(Number).filter((n) => Number.isFinite(n));
      const vbValid = vbParts.length === 4 && vbParts[2] > 0 && vbParts[3] > 0;

      const defsCount = svg.querySelectorAll(
        'defs pattern, defs linearGradient, defs radialGradient, defs marker, defs filter, defs clipPath'
      ).length;

      const primTags = 'path, rect, circle, ellipse, polygon, polyline, line';
      const prims = Array.from(svg.querySelectorAll(primTags)).filter((el) => {
        if (el.closest('defs, pattern, marker, clipPath, mask')) return false;
        return isVisible(el);
      });

      const primTypes = Array.from(new Set(prims.map((el) => el.tagName.toLowerCase())));
      const paintSet = new Set();
      prims.forEach((el) => {
        const fillAttr = (el.getAttribute('fill') || '').trim();
        const strokeAttr = (el.getAttribute('stroke') || '').trim();
        const cs = window.getComputedStyle(el);
        const fillVal = fillAttr || cs.fill || '';
        const strokeVal = strokeAttr || cs.stroke || '';
        if (fillVal && fillVal !== 'none' && fillVal !== 'transparent' && fillVal !== 'rgba(0, 0, 0, 0)') {
          paintSet.add(fillVal.toLowerCase());
        }
        if (strokeVal && strokeVal !== 'none' && strokeVal !== 'transparent' && strokeVal !== 'rgba(0, 0, 0, 0)') {
          paintSet.add(strokeVal.toLowerCase());
        }
      });

      const externalImages = Array.from(svg.querySelectorAll('image'))
        .map((img) => img.getAttribute('href') || img.getAttribute('xlink:href') || '')
        .filter((href) => href && !href.startsWith('data:image/svg+xml'));

      const reasons = [];
      if (!visible) reasons.push('SVG stage is not visible');
      if (r.width < minW || r.height < minH) {
        reasons.push(`SVG rendered size ${Math.round(r.width)}x${Math.round(r.height)}px < ${minW}x${minH}px`);
      }
      if (!vbValid) reasons.push(`Invalid or missing viewBox: "${viewBox}"`);
      if (defsCount < minDefs) reasons.push(`SVG <defs> count ${defsCount} < ${minDefs}`);
      if (prims.length < minPrims) reasons.push(`SVG primitive count ${prims.length} < ${minPrims}`);
      if (primTypes.length < minPrimTypes) {
        reasons.push(`SVG primitive diversity ${primTypes.length} (${primTypes.join(',')}) < ${minPrimTypes}`);
      }
      if (paintSet.size < minFills) reasons.push(`SVG distinct fills/strokes ${paintSet.size} < ${minFills}`);
      if (externalImages.length > 0) reasons.push(`External SVG <image> elements forbidden: ${externalImages.join(', ')}`);

      return {
        passed: reasons.length === 0,
        found: true,
        width: Math.round(r.width * 10) / 10,
        height: Math.round(r.height * 10) / 10,
        viewBox,
        vbWidth: vbValid ? vbParts[2] : 0,
        vbHeight: vbValid ? vbParts[3] : 0,
        defsCount,
        primitiveCount: prims.length,
        primitiveTypes: primTypes,
        distinctFills: paintSet.size,
        externalImages,
        reasons,
      };
    }
    """
    return dict(
        target.evaluate(
            js,
            {
                "selector": selector,
                "minW": min_width,
                "minH": min_height,
                "minPrims": min_primitives,
                "minDefs": min_defs,
                "minPrimTypes": min_primitive_types,
                "minFills": min_distinct_fills,
            },
        )
    )


def assert_rich_svg_stage(target: Scope, **kwargs: Any) -> dict[str, Any]:
    """Assert the interactive SVG stage meets all carpentry art richness invariants."""
    res = audit_rich_svg_stage(target, **kwargs)
    if not res["passed"]:
        raise AssertionError(
            "SVG stage richness check failed: " + "; ".join(res["reasons"])
        )
    return res


def audit_print_media_isolation(
    page: Page,
    *,
    expected_name: str | None = None,
    expected_code: str | None = None,
) -> dict[str, Any]:
    """Audit ``@media print`` isolates ``#wp-cert-printable`` and hides game chrome."""
    js = """
    ({ expectedName, expectedCode }) => {
      const isHidden = (el) => {
        if (!el || el.nodeType !== 1) return true;
        const own = window.getComputedStyle(el);
        if (own.visibility === 'hidden' || own.visibility === 'collapse') {
          return true;
        }
        let cur = el;
        while (cur && cur !== document.documentElement && cur.nodeType === 1) {
          const st = window.getComputedStyle(cur);
          if (st.display === 'none' || parseFloat(st.opacity || '1') <= 0.01) {
            return true;
          }
          cur = cur.parentElement;
        }
        const r = el.getBoundingClientRect();
        return r.width < 1 || r.height < 1;
      };

      const cert = document.querySelector('#wp-cert-printable') || document.querySelector('[data-wp-role="certificate"]');
      const reasons = [];
      let certVisible = false;
      let certRect = { width: 0, height: 0 };
      let hasLogoSvg = false;
      let nameText = '';
      let codeText = '';

      if (!cert) {
        reasons.push('#wp-cert-printable not found in DOM');
      } else {
        const r = cert.getBoundingClientRect();
        certRect = { width: Math.round(r.width * 10) / 10, height: Math.round(r.height * 10) / 10 };
        certVisible = !isHidden(cert) && r.width >= 200 && r.height >= 150;
        if (!certVisible) {
          reasons.push(`#wp-cert-printable is hidden or too small under media="print" (${certRect.width}x${certRect.height})`);
        }
        const logoSvg = cert.querySelector('svg');
        if (logoSvg && !isHidden(logoSvg)) {
          const lr = logoSvg.getBoundingClientRect();
          hasLogoSvg = lr.width >= 16 && lr.height >= 16;
        }
        if (!hasLogoSvg) {
          reasons.push('#wp-cert-printable missing visible inline <svg> school logo under media="print"');
        }
        const nameEl = cert.querySelector('[data-wp-role="cert-name-display"]');
        const codeEl = cert.querySelector('[data-wp-role="cert-code"]');
        nameText = nameEl ? (nameEl.textContent || '').trim() : '';
        codeText = codeEl ? (codeEl.textContent || '').trim() : '';
        if (!nameText) reasons.push('Certificate student name display is empty under media="print"');
        if (!codeText) reasons.push('Certificate code is empty under media="print"');
        if (expectedName && !nameText.includes(expectedName)) {
          reasons.push(`Expected student name "${expectedName}" in certificate, got "${nameText}"`);
        }
        if (expectedCode && !(cert.textContent || '').includes(expectedCode)) {
          reasons.push(`Expected code "${expectedCode}" in certificate text`);
        }
      }

      // Interactive controls & .no-print MUST be hidden under @media print even if nested inside #wp-cert-printable
      const alwaysHiddenControls = [
        '[data-wp-role="print-btn"]',
        '[data-wp-role="reset-btn"]',
        '[data-wp-role="mute-btn"]',
        '[data-wp-role="back-to-hub"]',
        '[data-wp-role="student-name-input"]',
        '[data-wp-role="student-class-input"]',
        '.no-print',
      ];
      // Outer game chrome must be hidden outside #wp-cert-printable
      const externalChromeSelectors = [
        '[data-wp-role="header"]',
        '[data-wp-role="stage"]',
        '[data-wp-role="checklist"]',
        '[data-wp-role="feedback"]',
        'footer',
        '.wp-hide-embed',
      ];
      const leakedChrome = [];
      const seenLeaked = new Set();
      const recordLeaks = (selectors, skipInsideCert) => {
        for (const sel of selectors) {
          const els = Array.from(document.querySelectorAll(sel));
          for (const el of els) {
            if (seenLeaked.has(el)) continue;
            if (skipInsideCert && cert && cert.contains(el)) continue;
            if (!isHidden(el)) {
              seenLeaked.add(el);
              const r = el.getBoundingClientRect();
              leakedChrome.push({
                selector: sel,
                width: Math.round(r.width * 10) / 10,
                height: Math.round(r.height * 10) / 10,
              });
            }
          }
        }
      };
      recordLeaks(alwaysHiddenControls, false);
      recordLeaks(externalChromeSelectors, true);
      if (leakedChrome.length > 0) {
        reasons.push(`Non-certificate chrome visible under media="print": ${JSON.stringify(leakedChrome)}`);
      }

      return {
        passed: reasons.length === 0,
        certVisible,
        certRect,
        hasLogoSvg,
        nameText,
        codeText,
        leakedChrome,
        reasons,
      };
    }
    """
    page.emulate_media(media="print")
    try:
        return dict(
            page.evaluate(
                js,
                {"expectedName": expected_name, "expectedCode": expected_code},
            )
        )
    finally:
        page.emulate_media(media="screen")


def assert_print_media_isolation(
    page: Page,
    *,
    expected_name: str | None = None,
    expected_code: str | None = None,
) -> dict[str, Any]:
    """Assert ``@media print`` isolates ``#wp-cert-printable`` cleanly."""
    res = audit_print_media_isolation(
        page,
        expected_name=expected_name,
        expected_code=expected_code,
    )
    if not res["passed"]:
        raise AssertionError(
            "Print media isolation failed: " + "; ".join(res["reasons"])
        )
    return res


def audit_embed_mode(target: Scope, *, expect_embed: bool) -> dict[str, Any]:
    """Verify ``body.is-embed`` and ``.wp-hide-embed`` visibility match embed expectation."""
    js = """
    ({ expectEmbed }) => {
      const hasBodyClass = document.body.classList.contains('is-embed');
      const hideEls = Array.from(document.querySelectorAll('.wp-hide-embed'));
      const isVisible = (el) => {
        if (!el || el.nodeType !== 1) return false;
        const own = window.getComputedStyle(el);
        if (own.visibility === 'hidden' || own.visibility === 'collapse') {
          return false;
        }
        let cur = el;
        while (cur && cur !== document.documentElement && cur.nodeType === 1) {
          const st = window.getComputedStyle(cur);
          if (st.display === 'none' || parseFloat(st.opacity || '1') <= 0.01) {
            return false;
          }
          cur = cur.parentElement;
        }
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      };

      const visibleHideEls = hideEls.filter(isVisible).map((el) => ({
        tag: el.tagName.toLowerCase(),
        text: (el.innerText || el.textContent || '').trim().slice(0, 40),
      }));

      const reasons = [];
      if (hasBodyClass !== expectEmbed) {
        reasons.push(`Expected body.is-embed=${expectEmbed}, got ${hasBodyClass}`);
      }
      if (hideEls.length === 0) {
        reasons.push('No .wp-hide-embed elements found in DOM');
      } else if (expectEmbed && visibleHideEls.length > 0) {
        reasons.push(`.wp-hide-embed elements remain visible in embed mode: ${JSON.stringify(visibleHideEls)}`);
      } else if (!expectEmbed && visibleHideEls.length === 0) {
        reasons.push('All .wp-hide-embed elements are hidden in non-embed mode');
      }

      return {
        passed: reasons.length === 0,
        hasBodyClass,
        hideEmbedCount: hideEls.length,
        visibleHideEmbedCount: visibleHideEls.length,
        visibleHideEls,
        reasons,
      };
    }
    """
    return dict(target.evaluate(js, {"expectEmbed": expect_embed}))


def assert_embed_mode(target: Scope, *, expect_embed: bool) -> dict[str, Any]:
    """Assert embed mode state and ``.wp-hide-embed`` visibility."""
    res = audit_embed_mode(target, expect_embed=expect_embed)
    if not res["passed"]:
        raise AssertionError("Embed mode audit failed: " + "; ".join(res["reasons"]))
    return res


def audit_locked_standalone(target: Scope) -> dict[str, Any]:
    """Verify locked standalone HTML has zero portal/hub or cross-game escape navigation."""
    js = """
    () => {
      const violations = [];
      const forbiddenRoles = [
        '[data-wp-role="portal-hub"]',
        '[data-wp-role="back-to-hub"]',
        '[data-wp-game-card]',
      ];
      for (const sel of forbiddenRoles) {
        const matches = document.querySelectorAll(sel);
        if (matches.length > 0) {
          violations.push(`Forbidden selector ${sel} found (${matches.length} element(s))`);
        }
      }

      const htmlLinkRe = /(^|\\/)((index|b1-k1-w\\d+|p2-k1-w\\d+)[^"']*\\.html|[^"']+\\.html)([?#]|$)/i;
      const navRootRe = /^(\\.\\/|\\.\\.\\/|\\/)([?#]|$)/;
      const anchors = Array.from(document.querySelectorAll('a[href]'));
      for (const a of anchors) {
        const rawHref = (a.getAttribute('href') || '').trim();
        if (htmlLinkRe.test(rawHref) || navRootRe.test(rawHref)) {
          violations.push(`Forbidden navigation link <a href="${rawHref}">${(a.textContent || '').trim().slice(0, 40)}</a>`);
        }
      }

      const forbiddenPhrases = [
        'terug naar overzicht',
        'alle oefeningen',
        'volgende oefening',
        'kies oefening',
      ];
      const interactives = Array.from(document.querySelectorAll('a, button, [role="button"]'));
      for (const el of interactives) {
        const st = window.getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden') continue;
        const txt = (el.innerText || el.textContent || '').trim().toLowerCase();
        for (const phrase of forbiddenPhrases) {
          if (txt.includes(phrase)) {
            violations.push(`Forbidden cross-game control text "${txt.slice(0, 60)}"`);
          }
        }
      }

      return {
        passed: violations.length === 0,
        violations,
      };
    }
    """
    return dict(target.evaluate(js))


def assert_locked_standalone(target: Scope) -> dict[str, Any]:
    """Assert locked standalone isolation holds with zero escape links."""
    res = audit_locked_standalone(target)
    if not res["passed"]:
        raise AssertionError(
            "Locked standalone isolation violated:\n- " + "\n- ".join(res["violations"])
        )
    return res


def audit_static_html_invariants(
    html_path: Path,
    *,
    is_locked: bool,
    expected_code: str | None = None,
    min_bytes: int = 5000,
) -> dict[str, Any]:
    """Audit static HTML self-containment, Westpoort tokens, and lock invariants."""
    reasons: list[str] = []
    if not html_path.is_file():
        return {
            "passed": False,
            "path": str(html_path),
            "sizeBytes": 0,
            "reasons": [f"File does not exist: {html_path}"],
        }

    raw = html_path.read_text(encoding="utf-8")
    size_bytes = len(raw.encode("utf-8"))
    if size_bytes < min_bytes:
        reasons.append(f"File too small ({size_bytes} bytes < {min_bytes} bytes)")

    stripped = raw.lstrip()
    if not stripped.lower().startswith("<!doctype html>"):
        reasons.append("Missing leading <!DOCTYPE html> declaration")
    if not re.search(r"<html\b[^>]*\blang\s*=\s*[\"']nl(?:-[A-Za-z]+)?[\"']", raw, re.IGNORECASE):
        reasons.append('Missing <html lang="nl"> attribute')
    if not re.search(r"<meta\b[^>]*\bcharset\s*=\s*[\"']?utf-8[\"']?", raw, re.IGNORECASE):
        reasons.append("Missing UTF-8 <meta charset> tag")
    if not re.search(r"<meta\b[^>]*\bname\s*=\s*[\"']viewport[\"']", raw, re.IGNORECASE):
        reasons.append("Missing <meta name='viewport'> tag")

    # Zero external or relative <img> tags (only data:image/svg+xml permitted)
    for m in re.finditer(r"<img\b[^>]*\bsrc\s*=\s*[\"']([^\"']+)[\"']", raw, re.IGNORECASE):
        src = m.group(1).strip()
        if not src.lower().startswith("data:image/svg+xml"):
            reasons.append(f"Forbidden <img src='{src}'> (only inline SVG or data:image/svg+xml allowed)")

    # Zero local/relative stylesheet <link>
    for m in re.finditer(r"<link\b[^>]*>", raw, re.IGNORECASE):
        tag = m.group(0)
        if re.search(r"\brel\s*=\s*[\"']stylesheet[\"']", tag, re.IGNORECASE):
            href_m = re.search(r"\bhref\s*=\s*[\"']([^\"']+)[\"']", tag, re.IGNORECASE)
            href = href_m.group(1).strip() if href_m else ""
            if href and not href.startswith(("https://", "http://", "data:")):
                reasons.append(f"Forbidden local stylesheet link: {href}")

    # Zero local/relative <script src=...>; only https://cdn.tailwindcss.com permitted externally
    for m in re.finditer(r"<script\b[^>]*\bsrc\s*=\s*[\"']([^\"']+)[\"']", raw, re.IGNORECASE):
        src = m.group(1).strip()
        if not src.lower().startswith("https://cdn.tailwindcss.com"):
            reasons.append(f"Forbidden external or local <script src='{src}'>")

    # Inline <style> and <script> presence for offline standalone resilience
    style_blocks = re.findall(r"<style\b[^>]*>(.*?)</style>", raw, re.IGNORECASE | re.DOTALL)
    total_style_chars = sum(len(b.strip()) for b in style_blocks)
    if total_style_chars < 500:
        reasons.append(f"Inline <style> content too short ({total_style_chars} chars < 500)")

    inline_scripts = [
        m.group(2)
        for m in re.finditer(r"<script\b([^>]*)>(.*?)</script>", raw, re.IGNORECASE | re.DOTALL)
        if not re.search(r"\bsrc\s*=", m.group(1), re.IGNORECASE)
    ]
    total_script_chars = sum(len(s.strip()) for s in inline_scripts)
    if total_script_chars < 500:
        reasons.append(f"Inline <script> content too short ({total_script_chars} chars < 500)")

    # Inline SVG favicon and <svg present
    has_svg_favicon = bool(
        re.search(
            r"<link\b[^>]*\brel\s*=\s*[\"'][^\"']*icon[^\"']*[\"'][^>]*\bhref\s*=\s*[\"']data:image/svg\+xml",
            raw,
            re.IGNORECASE,
        )
        or re.search(
            r"<link\b[^>]*\bhref\s*=\s*[\"']data:image/svg\+xml[^>]*\brel\s*=\s*[\"'][^\"']*icon[^\"']*[\"']",
            raw,
            re.IGNORECASE,
        )
    )
    if not has_svg_favicon:
        reasons.append('Missing inline SVG favicon (<link rel="icon" href="data:image/svg+xml,...">)')
    if "<svg" not in raw.lower():
        reasons.append("Missing inline <svg> markup in standalone HTML")

    # Brand tokens
    upper_raw = raw.upper()
    for token in ("#ED1A3B", "#1B1918", "#F4F5F7"):
        if token not in upper_raw:
            reasons.append(f"Missing Westpoort brand color token {token}")
    if "westpoort" not in raw.lower():
        reasons.append("Missing 'Westpoort' school identity in HTML")

    if expected_code and expected_code.upper() not in upper_raw:
        reasons.append(f"Missing KD werkproces code '{expected_code}' in HTML")

    if is_locked:
        # Strip inline <style> and <script> blocks so shared CSS selectors or conditional
        # shell.js branches do not false-fail locked standalone HTML markup checks.
        markup_only = re.sub(r"<style\b[^>]*>.*?</style>", "", raw, flags=re.IGNORECASE | re.DOTALL)
        markup_only = re.sub(r"<script\b[^>]*>.*?</script>", "", markup_only, flags=re.IGNORECASE | re.DOTALL)
        if re.search(r'href\s*=\s*["\'][^"\']*\.html(?:[?#][^"\']*)?["\']', markup_only, re.IGNORECASE):
            reasons.append("Locked standalone HTML contains forbidden *.html href link")
        if 'data-wp-role="portal-hub"' in markup_only or "data-wp-role='portal-hub'" in markup_only:
            reasons.append("Locked standalone HTML contains forbidden portal-hub hook")
        if 'data-wp-role="back-to-hub"' in markup_only or "data-wp-role='back-to-hub'" in markup_only:
            reasons.append("Locked standalone HTML contains forbidden back-to-hub hook")

    return {
        "passed": len(reasons) == 0,
        "path": str(html_path),
        "sizeBytes": size_bytes,
        "totalStyleChars": total_style_chars,
        "totalScriptChars": total_script_chars,
        "reasons": reasons,
    }


def verify_certificate_flow(
    page: Page,
    *,
    target: Scope | None = None,
    student_name: str = "Jan de Timmerman",
    student_class: str = "TIM-3A",
    check_print_media: bool = True,
) -> dict[str, Any]:
    """Verify full >=80% certificate validation, metadata, print spy, and @media print."""
    scope: Scope = target or page

    # Ensure non-blocking window.print spy is installed and reset counter
    scope.evaluate(
        """() => {
          window.__wpPrintCalls = 0;
          window.print = () => {
            window.__wpPrintCalls = (window.__wpPrintCalls || 0) + 1;
          };
        }"""
    )

    cert_loc = scope.locator('#wp-cert-printable, [data-wp-role="certificate"]').first
    if not cert_loc.is_visible():
        raise AssertionError("Certificate (#wp-cert-printable) is not visible")

    name_input = scope.locator('[data-wp-role="student-name-input"]').first
    class_input = scope.locator('[data-wp-role="student-class-input"]').first
    print_btn = scope.locator('[data-wp-role="print-btn"]').first
    err_loc = scope.locator('[data-wp-role="cert-error"]').first
    name_display = scope.locator('[data-wp-role="cert-name-display"]').first
    code_loc = scope.locator('[data-wp-role="cert-code"]').first

    # 1. Empty name must block print with Dutch warning
    name_input.fill("")
    print_btn.click()
    calls_empty = int(scope.evaluate("() => window.__wpPrintCalls || 0"))
    if calls_empty != 0:
        raise AssertionError(f"Empty student name did not block window.print() (calls={calls_empty})")
    err_empty_text = (err_loc.inner_text() if err_loc.count() > 0 else "").strip()
    if not err_loc.is_visible() or not err_empty_text:
        raise AssertionError("Empty student name did not display visible Dutch [data-wp-role='cert-error']")

    # 2. Whitespace-only name must block print
    name_input.fill("   \t  ")
    print_btn.click()
    calls_ws = int(scope.evaluate("() => window.__wpPrintCalls || 0"))
    if calls_ws != 0:
        raise AssertionError(f"Whitespace student name did not block window.print() (calls={calls_ws})")
    if not err_loc.is_visible():
        raise AssertionError("Whitespace student name did not keep [data-wp-role='cert-error'] visible")

    # 3. Valid name (+ optional class) updates certificate display and triggers print once
    name_input.fill(student_name)
    if class_input.count() > 0 and class_input.is_visible():
        class_input.fill(student_class)
    print_btn.click()

    calls_valid = int(scope.evaluate("() => window.__wpPrintCalls || 0"))
    if calls_valid != 1:
        raise AssertionError(f"Valid student name expected window.print() called once, got {calls_valid}")

    displayed_name = name_display.inner_text().strip()
    if student_name not in displayed_name:
        raise AssertionError(
            f"Certificate name display '{displayed_name}' does not contain '{student_name}'"
        )

    cert_code = code_loc.inner_text().strip()
    if not CERT_CODE_RELAXED_PATTERN.match(cert_code):
        raise AssertionError(f"Certificate code '{cert_code}' does not match WP-... format")

    cert_text = cert_loc.inner_text()
    if not DUTCH_DATE_PATTERN.search(cert_text):
        raise AssertionError(f"Certificate missing Dutch date in text: {cert_text[:200]!r}")

    has_logo_svg = cert_loc.locator("svg").count() > 0
    if not has_logo_svg:
        raise AssertionError("Certificate (#wp-cert-printable) missing inline <svg> school logo")

    if err_loc.count() > 0 and err_loc.is_visible() and err_loc.inner_text().strip():
        raise AssertionError(
            f"Certificate error still visible after valid name: {err_loc.inner_text().strip()!r}"
        )

    print_audit: dict[str, Any] | None = None
    if check_print_media and target is None:
        print_audit = assert_print_media_isolation(page, expected_name=student_name)

    return {
        "studentName": displayed_name,
        "certCode": cert_code,
        "printCalls": calls_valid,
        "printMediaAudit": print_audit,
    }


# ---------------------------------------------------------------------------
# Part B: Resilient Opaque-Box Playthrough & Mistake-Trigger Engine
# ---------------------------------------------------------------------------


@dataclass(frozen=True)
class GameSnapshot:
    """User-observable snapshot read exclusively through contracted DOM hooks."""

    mistakes: int
    progress_done: int
    progress_total: int
    feedback_text: str
    completed: bool
    certificate_visible: bool
    retry_visible: bool
    dom_signature: str


@dataclass(frozen=True)
class ControlCandidate:
    """Visible, enabled interactive control discovered inside stage or controls."""

    kind: str  # "button" | "slider" | "select" | "checkbox" | "radio" | "number" | "text"
    selector: str
    label: str
    tag: str
    is_svg: bool
    aria_pressed: str = ""
    aria_selected: str = ""
    min_val: float = 0.0
    max_val: float = 100.0
    step_val: float = 1.0
    value: str = ""
    options: tuple[str, ...] = ()


@dataclass(frozen=True)
class RecordedAction:
    """Replayable opaque-box browser action."""

    kind: str  # "click" | "pair" | "slider" | "select" | "checkbox" | "number"
    selector: str
    secondary_selector: str | None = None
    value: str | None = None
    label: str = ""


@dataclass(frozen=True)
class MistakeObservation:
    """Verified realistic mistake event and Dutch normative feedback."""

    mistakes_before: int
    mistakes_after: int
    feedback_text: str
    trigger_label: str


@dataclass(frozen=True)
class PlaythroughResult:
    """Outcome of an opaque-box pass or fail playthrough."""

    game_id: str
    passed: bool
    failed_under_80: bool
    final_snapshot: GameSnapshot
    actions_taken: int
    replayed_clean: bool
    winning_trace: list[RecordedAction] = field(default_factory=list)


class PlaythroughStalledError(AssertionError):
    """Raised with rich state dump if playthrough cannot progress within budget."""


@dataclass(frozen=True)
class GameProfile:
    """Declarative domain keywords & optional opaque-box override for a game."""

    game_id: str
    mechanic: str
    mistake_priority_keywords: tuple[str, ...] = ()
    confirm_keywords: tuple[str, ...] = (
        "bevestig",
        "controleer",
        "indienen",
        "verstuur",
        "stort",
        "zagen",
        "ontkist",
        "loshaken",
        "start",
        "test",
        "volgende",
        "klaar",
        "opslaan",
        "toepassen",
        "keuren",
    )
    slider_tolerance_hints: tuple[str, ...] = (
        "0 mm",
        "0,0",
        "±0",
        "in norm",
        "waterpas",
        "haaks",
        "ok",
        "goedgekeurd",
        "1000+p",
        "5000",
    )
    optional_override_fn: Callable[[Scope], bool] | None = None


GAME_PROFILES: dict[str, GameProfile] = {
    "b1-k1-w1": GameProfile(
        game_id="b1-k1-w1",
        mechanic="site_placement_and_tool_inspection",
        mistake_priority_keywords=("modder", "looppad", "goedkeuren", "zonder", "verlopen"),
        confirm_keywords=("goedkeuren", "afkeuren", "bevestig", "controleer"),
    ),
    "b1-k1-w2": GameProfile(
        game_id="b1-k1-w2",
        mechanic="layout_345_and_laser_calibration",
        mistake_priority_keywords=("verlopen", "controleer", "bevestig", "markeer", "onjuist"),
        confirm_keywords=("controleer", "bevestig", "markeer", "vastzetten", "volgende"),
        slider_tolerance_hints=("5000", "0 mm", "0,0", "1000+p", "haaks", "in norm", "ok", "═"),
    ),
    "b1-k1-w3": GameProfile(
        game_id="b1-k1-w3",
        mechanic="xray_and_sequenced_demolition",
        mistake_priority_keywords=("sloop", "verwijder", "breek", "onder", "demonteer"),
        confirm_keywords=("scan", "röntgen", "plaats", "stempel", "verwijder", "sloop", "bevestig"),
    ),
    "b1-k1-w4": GameProfile(
        game_id="b1-k1-w4",
        mechanic="plumb_profile_and_formwork_pour",
        mistake_priority_keywords=("stort", "ontkist", "bevestig", "controleer"),
        confirm_keywords=("controleer", "bevestig", "stort", "beton", "ontkist", "volgende"),
        slider_tolerance_hints=("0 mm", "0,0", "±0", "waterpas", "loodrecht", "in norm", "ok"),
    ),
    "b1-k1-w5": GameProfile(
        game_id="b1-k1-w5",
        mechanic="marking_saw_table_and_joint_fit",
        mistake_priority_keywords=("zagen", "zaag", "knoest", "afvalzijde", "start"),
        confirm_keywords=("zagen", "zaag", "controleer", "bevestig", "pas", "test"),
        slider_tolerance_hints=("+5 mm", "5 mm", "in norm", "veilig", "ok", "passend"),
    ),
    "b1-k1-w6": GameProfile(
        game_id="b1-k1-w6",
        mechanic="crane_signals_and_prefab_hsb",
        mistake_priority_keywords=("loshaken", "hijs", "hsb-w04", "verkeerd"),
        confirm_keywords=("controleer", "plaats", "hijs", "zwenk", "zak", "stop", "loshaken", "bevestig"),
    ),
    "b1-k1-w7": GameProfile(
        game_id="b1-k1-w7",
        mechanic="pkvw_hardware_and_3d_hinge_calibration",
        mistake_priority_keywords=("controleer", "bevestig", "test", "standaard"),
        confirm_keywords=("controleer", "bevestig", "test", "sluit", "draai", "kiep"),
        slider_tolerance_hints=("2.7", "2,7", "2.8", "2,8", "2.6", "2,6", "2.5", "3.0", "in norm", "ok"),
    ),
    "b1-k1-w8": GameProfile(
        game_id="b1-k1-w8",
        mechanic="circular_waste_sorting_and_maintenance",
        mistake_priority_keywords=("bezem", "a-hout", "folie", "restafval", "negeren"),
        confirm_keywords=("bevestig", "controleer", "afronden", "volgende"),
    ),
    "p2-k1-w1": GameProfile(
        game_id="p2-k1-w1",
        mechanic="crew_planning_weather_and_coaching",
        mistake_priority_keywords=("joris", "dak", "steiger", "negeren", "doorgaan", "zelf doen"),
        confirm_keywords=("bevestig", "wijs toe", "plan", "controleer", "volgende"),
    ),
    "p2-k1-w2": GameProfile(
        game_id="p2-k1-w2",
        mechanic="panoramic_spot_the_defect_inspection",
        mistake_priority_keywords=("doorwerken", "akkoord", "geen gebrek", "negeren", "afkeuren"),
        confirm_keywords=("bevestig", "meld", "herstel", "goedkeuren", "controleer"),
    ),
    "p2-k1-w3": GameProfile(
        game_id="p2-k1-w3",
        mechanic="cross_trade_sequence_and_extra_work",
        mistake_priority_keywords=("tegel", "stuc", "gips", "gratis", "mondeling"),
        confirm_keywords=("bevestig", "afstemmen", "meerwerkbon", "volgende"),
    ),
    "p2-k1-w4": GameProfile(
        game_id="p2-k1-w4",
        mechanic="lean_gantt_critical_path_steering",
        mistake_priority_keywords=("afwachten", "negeren", "dag 4", "zelf beslissen"),
        confirm_keywords=("start dag", "volgende dag", "bevestig", "kies", "voer uit"),
    ),
    "p2-k1-w5": GameProfile(
        game_id="p2-k1-w5",
        mechanic="clipboard_daily_report_and_incident_briefing",
        mistake_priority_keywords=("indienen", "verstuur", "niet melden", "overslaan", "bevestig"),
        confirm_keywords=("indienen", "verstuur", "rapporteer", "bevestig", "briefing", "volgende"),
    ),
}


def compute_js_score(total_steps: int, mistakes: int) -> int:
    """Compute exact JS ``Math.max(0, Math.round((totalSteps / (totalSteps + mistakes)) * 100))``."""
    n = max(1, int(total_steps))
    m = max(0, int(mistakes))
    raw = (n / (n + m)) * 100.0
    return max(0, int(math.floor(raw + 0.5)))


def compute_min_mistakes_to_fail(total_steps: int) -> int:
    """Return mistake count guaranteed to score strictly ``< 80%`` under JS ``Math.round``."""
    n = max(1, int(total_steps))
    m = 1
    while compute_js_score(n, m) >= 80:
        m += 1
    return m + 1


def read_game_snapshot(scope: Scope) -> GameSnapshot:
    """Read live game state strictly from contracted public DOM hooks."""
    js = """
    () => {
      const isVisible = (el) => {
        if (!el || el.nodeType !== 1) return false;
        const own = window.getComputedStyle(el);
        if (own.visibility === 'hidden' || own.visibility === 'collapse') {
          return false;
        }
        let cur = el;
        while (cur && cur !== document.documentElement && cur.nodeType === 1) {
          const st = window.getComputedStyle(cur);
          if (st.display === 'none' || parseFloat(st.opacity || '1') <= 0.01) {
            return false;
          }
          cur = cur.parentElement;
        }
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      };

      const mistakesEl = document.querySelector('[data-wp-role="mistakes"]');
      const mistakesRaw = mistakesEl ? (mistakesEl.innerText || mistakesEl.textContent || '') : '';
      const mistakesMatch = mistakesRaw.match(/\\d+/);
      const mistakes = mistakesMatch ? parseInt(mistakesMatch[0], 10) : 0;

      let progressDone = 0;
      let progressTotal = 0;
      const checklistEl = document.querySelector('[data-wp-role="checklist"]');
      if (checklistEl) {
        const items = Array.from(checklistEl.querySelectorAll('li, [data-wp-step], [data-step-id], [role="listitem"]'));
        if (items.length > 0) {
          progressTotal = items.length;
          const doneClassTokens = [
            'done',
            'is-done',
            'step-done',
            'complete',
            'completed',
            'is-complete',
            'is-completed',
            'checked',
            'is-checked',
          ];
          progressDone = items.filter((item) => {
            const clsRaw = typeof item.className === 'string' ? item.className : '';
            const tokens = new Set(clsRaw.toLowerCase().split(/\\s+/).filter(Boolean));
            const hasDoneClass = doneClassTokens.some((tok) => tokens.has(tok));
            const txt = item.textContent || '';
            return (
              item.getAttribute('data-done') === 'true' ||
              item.getAttribute('data-completed') === 'true' ||
              item.getAttribute('aria-checked') === 'true' ||
              hasDoneClass ||
              txt.includes('✓') ||
              txt.includes('✔')
            );
          }).length;
        }
      }

      const progressEl = document.querySelector('[data-wp-role="progress"]');
      if (progressEl) {
        const pTxt = (progressEl.innerText || progressEl.textContent || '').trim();
        const frac = pTxt.match(/(\\d+)\\s*(?:\\/|van)\\s*(\\d+)/i);
        if (frac) {
          const d = parseInt(frac[1], 10);
          const t = parseInt(frac[2], 10);
          if (t > 0) {
            progressDone = Math.max(progressDone, d);
            progressTotal = Math.max(progressTotal, t);
          }
        }
      }

      const feedbackEl = document.querySelector('[data-wp-role="feedback"]');
      const feedbackText = feedbackEl ? (feedbackEl.innerText || feedbackEl.textContent || '').trim() : '';

      const resultEl = document.querySelector('[data-wp-role="result-panel"]');
      const certEl = document.querySelector('#wp-cert-printable') || document.querySelector('[data-wp-role="certificate"]');
      const retryEl = document.querySelector('[data-wp-role="retry-panel"]');

      const resultVisible = isVisible(resultEl);
      const certVisible = isVisible(certEl);
      const retryVisible = isVisible(retryEl);
      const completed = resultVisible || certVisible || retryVisible;

      const sigParts = [];
      const controls = document.querySelectorAll(
        'button, [role="button"], input[type="range"], select, input[type="checkbox"], input[type="radio"], input[type="number"]'
      );
      controls.forEach((el) => {
        if (!isVisible(el)) return;
        if (el.closest('[data-wp-role="header"], [data-wp-role="result-panel"]')) return;
        const roleAttr = el.getAttribute('data-wp-role') || '';
        if (['reset-btn', 'mute-btn', 'back-to-hub', 'print-btn'].includes(roleAttr)) return;
        sigParts.push([
          el.tagName,
          el.getAttribute('role') || '',
          el.getAttribute('aria-label') || '',
          el.getAttribute('aria-pressed') || '',
          el.getAttribute('aria-selected') || '',
          el.disabled ? '1' : '0',
          el.getAttribute('aria-disabled') || '',
          (el.textContent || '').trim().slice(0, 28),
        ].join('|'));
      });

      return {
        mistakes,
        progressDone,
        progressTotal,
        feedbackText,
        completed,
        certVisible,
        retryVisible,
        sigRaw: sigParts.join('\\n'),
      };
    }
    """
    data = scope.evaluate(js)
    sig_hash = hashlib.sha1(str(data["sigRaw"]).encode("utf-8")).hexdigest()[:12]
    return GameSnapshot(
        mistakes=int(data["mistakes"]),
        progress_done=int(data["progressDone"]),
        progress_total=int(data["progressTotal"]),
        feedback_text=str(data["feedbackText"]),
        completed=bool(data["completed"]),
        certificate_visible=bool(data["certVisible"]),
        retry_visible=bool(data["retryVisible"]),
        dom_signature=sig_hash,
    )


def discover_game_controls(scope: Scope) -> list[ControlCandidate]:
    """Discover all visible, enabled, non-shell game controls with stable selectors."""
    js = """
    () => {
      const isVisible = (el) => {
        if (!el || el.nodeType !== 1) return false;
        const own = window.getComputedStyle(el);
        if (own.visibility === 'hidden' || own.visibility === 'collapse') {
          return false;
        }
        let cur = el;
        while (cur && cur !== document.documentElement && cur.nodeType === 1) {
          const st = window.getComputedStyle(cur);
          if (st.display === 'none' || parseFloat(st.opacity || '1') <= 0.01) {
            return false;
          }
          cur = cur.parentElement;
        }
        const r = el.getBoundingClientRect();
        return r.width >= 2 && r.height >= 2;
      };

      const excludedRoles = new Set([
        'reset-btn',
        'mute-btn',
        'back-to-hub',
        'filter-all',
        'filter-b1',
        'filter-p2',
        'print-btn',
        'student-name-input',
        'student-class-input',
      ]);

      const esc = (s) => String(s).replace(/\\\\/g, '\\\\\\\\').replace(/"/g, '\\\\"');

      const buildUniqueSelector = (el) => {
        const tag = el.tagName.toLowerCase();
        const attrs = ['data-testid', 'data-wp-action', 'data-wp-item', 'data-wp-zone', 'data-step', 'data-id', 'aria-label', 'name'];
        for (const attr of attrs) {
          const val = el.getAttribute(attr);
          if (val && val.trim().length > 0 && val.length < 120) {
            const sel = `${tag}[${attr}="${esc(val)}"]`;
            try {
              if (document.querySelectorAll(sel).length === 1) return sel;
            } catch (_) {}
          }
        }
        if (el.id && !/^\\d/.test(el.id)) {
          const sel = `#${CSS.escape(el.id)}`;
          try {
            if (document.querySelectorAll(sel).length === 1) return sel;
          } catch (_) {}
        }
        // Deterministic CSS path fallback
        const parts = [];
        let cur = el;
        while (cur && cur.nodeType === 1 && cur !== document.body) {
          const cTag = cur.tagName.toLowerCase();
          if (cur.id && !/^\\d/.test(cur.id)) {
            parts.unshift(`#${CSS.escape(cur.id)}`);
            break;
          }
          const parent = cur.parentElement;
          if (!parent) {
            parts.unshift(cTag);
            break;
          }
          const siblings = Array.from(parent.children).filter((s) => s.tagName === cur.tagName);
          const idx = siblings.indexOf(cur) + 1;
          parts.unshift(siblings.length > 1 ? `${cTag}:nth-of-type(${idx})` : cTag);
          cur = parent;
        }
        return parts.join(' > ');
      };

      const query = [
        'button:not([disabled])',
        '[role="button"]:not([aria-disabled="true"])',
        'input[type="range"]:not([disabled])',
        'select:not([disabled])',
        'input[type="checkbox"]:not([disabled])',
        'input[type="radio"]:not([disabled])',
        'input[type="number"]:not([disabled])',
      ].join(', ');

      const seen = new Set();
      const out = [];
      for (const el of Array.from(document.querySelectorAll(query))) {
        if (seen.has(el)) continue;
        seen.add(el);
        if (!isVisible(el)) continue;
        if (el.disabled || el.getAttribute('aria-disabled') === 'true') continue;
        if (el.closest('[data-wp-role="header"], [data-wp-role="result-panel"], [data-wp-role="portal-hub"]')) continue;
        const wpRole = el.getAttribute('data-wp-role') || '';
        if (excludedRoles.has(wpRole)) continue;
        if (el.closest('[data-wp-role="reset-btn"], [data-wp-role="mute-btn"], [data-wp-role="back-to-hub"]')) continue;

        const tag = el.tagName.toLowerCase();
        const type = (el.getAttribute('type') || '').toLowerCase();
        let kind = 'button';
        if (tag === 'input' && type === 'range') kind = 'slider';
        else if (tag === 'select') kind = 'select';
        else if (tag === 'input' && type === 'checkbox') kind = 'checkbox';
        else if (tag === 'input' && type === 'radio') kind = 'radio';
        else if (tag === 'input' && type === 'number') kind = 'number';

        const label = (
          el.getAttribute('aria-label') ||
          el.innerText ||
          el.textContent ||
          el.getAttribute('title') ||
          el.getAttribute('name') ||
          ''
        ).trim().replace(/\\s+/g, ' ');

        let options = [];
        if (kind === 'select') {
          options = Array.from(el.options)
            .filter((o) => !o.disabled)
            .map((o) => String(o.value));
        }

        const rawMin = parseFloat(el.min);
        const rawMax = parseFloat(el.max);
        const rawStep = parseFloat(el.step);
        const isNumeric = kind === 'slider' || kind === 'number';
        const minVal = isNumeric && Number.isFinite(rawMin) ? rawMin : 0;
        const maxVal = isNumeric && Number.isFinite(rawMax) ? rawMax : 100;
        const stepVal = isNumeric && Number.isFinite(rawStep) && rawStep > 0 ? rawStep : 1;

        out.push({
          kind,
          selector: buildUniqueSelector(el),
          label,
          tag,
          isSvg: el.closest('svg') !== null,
          ariaPressed: el.getAttribute('aria-pressed') || '',
          ariaSelected: el.getAttribute('aria-selected') || '',
          minVal,
          maxVal,
          stepVal,
          value: 'value' in el ? String(el.value ?? '') : '',
          options,
        });
      }
      return out;
    }
    """
    raw_items = scope.evaluate(js)
    return [
        ControlCandidate(
            kind=str(item["kind"]),
            selector=str(item["selector"]),
            label=str(item["label"]),
            tag=str(item["tag"]),
            is_svg=bool(item["isSvg"]),
            aria_pressed=str(item["ariaPressed"]),
            aria_selected=str(item["ariaSelected"]),
            min_val=float(item["minVal"]),
            max_val=float(item["maxVal"]),
            step_val=float(item["stepVal"]) if float(item["stepVal"]) > 0 else 1.0,
            value=str(item["value"]),
            options=tuple(item["options"]),
        )
        for item in raw_items
    ]


def _click_selector(scope: Scope, selector: str) -> bool:
    loc: Locator = scope.locator(selector).first
    try:
        if loc.count() == 0 or not loc.is_visible():
            return False
        loc.click(timeout=3000)
        return True
    except Exception:
        try:
            loc.dispatch_event("click")
            return True
        except Exception:
            return False


def _set_input_value(scope: Scope, selector: str, value: str) -> bool:
    loc = scope.locator(selector).first
    try:
        if loc.count() == 0:
            return False
        loc.evaluate(
            """(el, val) => {
              el.value = val;
              el.dispatchEvent(new Event('input', { bubbles: true }));
              el.dispatchEvent(new Event('change', { bubbles: true }));
            }""",
            value,
        )
        return True
    except Exception:
        return False


def _score_visual_alignment(scope: Scope, hints: tuple[str, ...]) -> float:
    """Opaque-box visual alignment scorer for continuous calibration widgets."""
    js = """
    ({ hints }) => {
      let score = 0;
      const roots = [
        document.querySelector('[data-wp-role="stage"]'),
        document.querySelector('[data-wp-role="feedback"]'),
        document.querySelector('main'),
      ].filter(Boolean);

      const seen = new Set();
      for (const root of roots) {
        const els = Array.from(root.querySelectorAll('*'));
        for (const el of els) {
          if (seen.has(el)) continue;
          seen.add(el);
          const st = window.getComputedStyle(el);
          if (st.display === 'none' || st.visibility === 'hidden') continue;
          const cls = (typeof el.className === 'string' ? el.className : (el.className?.baseVal || '')).toLowerCase();
          const status = (el.getAttribute('data-status') || el.getAttribute('data-valid') || '').toLowerCase();
          if (
            cls.includes('is-ok') ||
            cls.includes('is-valid') ||
            cls.includes('is-aligned') ||
            cls.includes('in-norm') ||
            status === 'ok' ||
            status === 'valid' ||
            status === 'true'
          ) {
            score += 4.0;
          }
          const fill = (el.getAttribute('fill') || st.color || '').toLowerCase();
          if (
            fill.includes('#15803d') ||
            fill.includes('#16a34a') ||
            fill.includes('#22c55e') ||
            fill.includes('#84cc16') ||
            fill.includes('rgb(21, 128, 61)') ||
            fill.includes('rgb(22, 163, 74)') ||
            fill.includes('rgb(34, 197, 94)')
          ) {
            score += 1.0;
          }
        }
      }

      const stageEl = document.querySelector('[data-wp-role="stage"]') || document.body;
      const stageText = (stageEl.innerText || stageEl.textContent || '').toLowerCase();
      for (const h of hints) {
        if (h && stageText.includes(h.toLowerCase())) {
          score += 2.5;
        }
      }

      // Bonus for explicit 0 mm / <= 1 mm / 2.5-3.0 mm gap readings
      const zeroMm = stageText.match(/(?:±|\\+|-)?\\b0(?:[.,]0)?\\s*mm\\b/g);
      if (zeroMm) score += 3.0 * zeroMm.length;
      const gapMatches = stageText.matchAll(/\\b([0-9]+(?:[.,][0-9]+)?)\\s*mm\\b/g);
      for (const m of gapMatches) {
        const val = parseFloat(m[1].replace(',', '.'));
        if (val >= 2.5 && val <= 3.0) score += 2.0;
      }

      return score;
    }
    """
    return float(scope.evaluate(js, {"hints": list(hints)}))


def _snap_to_step(val: float, min_val: float, max_val: float, step: float) -> float:
    clamped = max(min_val, min(max_val, val))
    if step <= 0:
        return clamped
    steps = round((clamped - min_val) / step)
    snapped = min_val + steps * step
    return max(min_val, min(max_val, round(snapped, 6)))


def _format_number(val: float, step: float) -> str:
    if abs(step - round(step)) < 1e-6 and abs(val - round(val)) < 1e-6:
        return str(int(round(val)))
    return f"{val:g}"


def calibrate_sliders(
    scope: Scope,
    sliders: list[ControlCandidate] | None = None,
    game_id: str | None = None,
) -> list[RecordedAction]:
    """Calibrate visible range sliders via coarse-to-fine + dense fallback visual sweep."""
    if sliders is None:
        sliders = [c for c in discover_game_controls(scope) if c.kind == "slider"]
    if not sliders:
        return []

    profile = GAME_PROFILES.get(game_id or "", GameProfile(game_id=game_id or "", mechanic="generic"))
    recorded: list[RecordedAction] = []

    for slider in sliders:
        snap_before = read_game_snapshot(scope)
        min_v, max_v, step_v = slider.min_val, slider.max_val, slider.step_val
        if max_v <= min_v:
            continue

        # Coarse sweep: midpoint + 11 evenly spaced points
        coarse_pts = [min_v + (max_v - min_v) * (i / 10.0) for i in range(11)]
        coarse_pts.insert(0, (min_v + max_v) / 2.0)
        snapped_coarse: list[float] = []
        for p in coarse_pts:
            sp = _snap_to_step(p, min_v, max_v, step_v)
            if sp not in snapped_coarse:
                snapped_coarse.append(sp)

        tried_scores: dict[float, float] = {}
        best_val = snapped_coarse[0]
        best_score = -1e9
        min_score = 1e9
        progressed = False

        for val in snapped_coarse:
            _set_input_value(scope, slider.selector, _format_number(val, step_v))
            cur_snap = read_game_snapshot(scope)
            if cur_snap.progress_done > snap_before.progress_done or cur_snap.completed:
                best_val = val
                progressed = True
                break
            sc = _score_visual_alignment(scope, profile.slider_tolerance_hints)
            tried_scores[val] = sc
            if sc < min_score:
                min_score = sc
            if sc > best_score:
                best_score = sc
                best_val = val

        # If coarse sweep produced uniform / non-discriminative scores (e.g. narrow
        # off-center target like min=0, max=100, target=73+-1), run a denser full-range sweep.
        has_coarse_signal = best_score > min_score and best_score > 0.0
        if not progressed and not has_coarse_signal:
            total_steps = int(round((max_v - min_v) / step_v)) if step_v > 0 else 100
            if total_steps <= 105:
                dense_pts = [_snap_to_step(min_v + k * step_v, min_v, max_v, step_v) for k in range(total_steps + 1)]
                dense_gap = step_v
            else:
                dense_count = 60
                dense_gap = (max_v - min_v) / dense_count
                dense_pts = [_snap_to_step(min_v + k * dense_gap, min_v, max_v, step_v) for k in range(dense_count + 1)]

            baseline = best_score
            hit_val: float | None = None
            for val in dense_pts:
                if val in tried_scores:
                    continue
                _set_input_value(scope, slider.selector, _format_number(val, step_v))
                cur_snap = read_game_snapshot(scope)
                if cur_snap.progress_done > snap_before.progress_done or cur_snap.completed:
                    best_val = val
                    progressed = True
                    break
                sc = _score_visual_alignment(scope, profile.slider_tolerance_hints)
                tried_scores[val] = sc
                if sc > best_score:
                    best_score = sc
                    best_val = val
                    if sc > baseline:
                        hit_val = val
                        break

            # Refine around detected dense peak to center inside narrow tolerance band
            if not progressed and hit_val is not None:
                ref_lo = max(min_v, hit_val - max(3.0 * step_v, 2.0 * dense_gap))
                ref_hi = min(max_v, hit_val + max(3.0 * step_v, 2.0 * dense_gap))
                ref_steps = int(min(40, max(1, round((ref_hi - ref_lo) / step_v))))
                ref_step = (ref_hi - ref_lo) / ref_steps if ref_steps > 0 else step_v
                for k in range(ref_steps + 1):
                    val = _snap_to_step(ref_lo + k * ref_step, min_v, max_v, step_v)
                    if val in tried_scores:
                        continue
                    _set_input_value(scope, slider.selector, _format_number(val, step_v))
                    cur_snap = read_game_snapshot(scope)
                    if cur_snap.progress_done > snap_before.progress_done or cur_snap.completed:
                        best_val = val
                        progressed = True
                        break
                    sc = _score_visual_alignment(scope, profile.slider_tolerance_hints)
                    tried_scores[val] = sc
                    if sc > best_score:
                        best_score = sc
                        best_val = val

                if not progressed and tried_scores:
                    peak_vals = sorted(v for v, s in tried_scores.items() if abs(s - best_score) < 1e-6)
                    best_val = peak_vals[len(peak_vals) // 2]

        elif not progressed:
            # Fine sweep around best coarse point
            coarse_gap = max(step_v, (max_v - min_v) / 10.0)
            lo = max(min_v, best_val - 2.0 * coarse_gap)
            hi = min(max_v, best_val + 2.0 * coarse_gap)
            steps_count = int(min(40, max(1, round((hi - lo) / step_v))))
            fine_step = (hi - lo) / steps_count if steps_count > 0 else step_v
            for k in range(steps_count + 1):
                val = _snap_to_step(lo + k * fine_step, min_v, max_v, step_v)
                _set_input_value(scope, slider.selector, _format_number(val, step_v))
                cur_snap = read_game_snapshot(scope)
                if cur_snap.progress_done > snap_before.progress_done or cur_snap.completed:
                    best_val = val
                    progressed = True
                    break
                sc = _score_visual_alignment(scope, profile.slider_tolerance_hints)
                tried_scores[val] = sc
                if sc > best_score:
                    best_score = sc
                    best_val = val

        if not progressed:
            _set_input_value(scope, slider.selector, _format_number(best_val, step_v))

        recorded.append(
            RecordedAction(
                kind="slider",
                selector=slider.selector,
                value=_format_number(best_val, step_v),
                label=slider.label,
            )
        )

    return recorded


def _keyword_score(label: str, keywords: tuple[str, ...]) -> int:
    low = label.lower()
    for idx, kw in enumerate(keywords):
        if kw.lower() in low:
            return len(keywords) - idx
    return 0


def trigger_realistic_mistake(
    scope: Scope,
    game_id: str | None = None,
    max_attempts: int = 35,
) -> MistakeObservation:
    """Trigger an authentic domain mistake via UI controls and verify Dutch norm feedback."""
    before = read_game_snapshot(scope)
    profile = GAME_PROFILES.get(game_id or "", GameProfile(game_id=game_id or "", mechanic="generic"))

    tried_primary: set[str] = set()
    attempts = 0
    last_labels: list[str] = []

    while attempts < max_attempts:
        controls = [
            c for c in discover_game_controls(scope)
            if c.kind == "button" and c.selector not in tried_primary
        ]
        controls.sort(key=lambda c: _keyword_score(c.label, profile.mistake_priority_keywords), reverse=True)
        last_labels = [c.label or c.selector for c in controls[:12]]
        if not controls:
            break

        ctrl = controls[0]
        tried_primary.add(ctrl.selector)
        attempts += 1

        sig_before = read_game_snapshot(scope).dom_signature
        if not _click_selector(scope, ctrl.selector):
            continue
        after = read_game_snapshot(scope)
        if after.mistakes > before.mistakes:
            if len(after.feedback_text.strip()) < 20:
                raise AssertionError(
                    f"Mistake triggered by {ctrl.label!r} produced short/non-normative feedback: "
                    f"{after.feedback_text!r}"
                )
            return MistakeObservation(
                mistakes_before=before.mistakes,
                mistakes_after=after.mistakes,
                feedback_text=after.feedback_text,
                trigger_label=ctrl.label or ctrl.selector,
            )

        # Two-click pair probe when first click selected an item / opened an inspector
        if after.dom_signature != sig_before and not after.completed:
            secondary = [
                c for c in discover_game_controls(scope)
                if c.kind == "button" and c.selector != ctrl.selector
            ]
            secondary.sort(
                key=lambda c: _keyword_score(c.label, profile.mistake_priority_keywords),
                reverse=True,
            )
            for sec in secondary:
                if attempts >= max_attempts:
                    break
                attempts += 1
                if not _click_selector(scope, sec.selector):
                    continue
                after2 = read_game_snapshot(scope)
                if after2.mistakes > before.mistakes:
                    if len(after2.feedback_text.strip()) < 20:
                        raise AssertionError(
                            f"Mistake triggered by {ctrl.label!r} -> {sec.label!r} produced short feedback: "
                            f"{after2.feedback_text!r}"
                        )
                    return MistakeObservation(
                        mistakes_before=before.mistakes,
                        mistakes_after=after2.mistakes,
                        feedback_text=after2.feedback_text,
                        trigger_label=f"{ctrl.label or ctrl.selector} -> {sec.label or sec.selector}",
                    )

    raise PlaythroughStalledError(
        f"Could not trigger a realistic mistake within {attempts} attempt(s) for game={game_id!r}. "
        f"Snapshot={read_game_snapshot(scope)}, controls={last_labels}"
    )


def execute_recorded_action(scope: Scope, action: RecordedAction) -> bool:
    """Replay a single recorded opaque-box browser action."""
    if action.kind == "click":
        return _click_selector(scope, action.selector)
    if action.kind == "pair" and action.secondary_selector:
        ok1 = _click_selector(scope, action.selector)
        ok2 = _click_selector(scope, action.secondary_selector)
        return ok1 and ok2
    if action.kind == "slider" and action.value is not None:
        return _set_input_value(scope, action.selector, action.value)
    if action.kind == "select" and action.value is not None:
        try:
            scope.locator(action.selector).first.select_option(action.value, timeout=3000)
            return True
        except Exception:
            return False
    if action.kind == "checkbox":
        try:
            loc = scope.locator(action.selector).first
            if action.value == "true":
                loc.check(timeout=3000)
            else:
                loc.uncheck(timeout=3000)
            return True
        except Exception:
            return False
    if action.kind == "number" and action.value is not None:
        return _set_input_value(scope, action.selector, action.value)
    return False


_execute_recorded_action = execute_recorded_action


def _find_active_selected_control(scope: Scope) -> ControlCandidate | None:
    """Return currently active selectable button (aria-pressed/aria-selected='true'), if any."""
    for c in discover_game_controls(scope):
        if c.kind == "button" and (c.aria_pressed == "true" or c.aria_selected == "true"):
            return c
    return None


def _get_confirm_buttons(
    scope: Scope,
    profile: GameProfile,
) -> list[ControlCandidate]:
    """Return visible confirm/submit buttons prioritized by domain confirm keywords."""
    btns = [c for c in discover_game_controls(scope) if c.kind == "button"]
    kw_btns = [c for c in btns if _keyword_score(c.label, profile.confirm_keywords) > 0]
    kw_btns.sort(key=lambda c: _keyword_score(c.label, profile.confirm_keywords), reverse=True)
    if kw_btns:
        return kw_btns
    # Fallback: non-SVG buttons without aria-pressed toggle state
    return [c for c in btns if not c.is_svg and not c.aria_pressed][:4]


def run_discovery_loop(
    scope: Scope,
    *,
    game_id: str | None,
    max_actions: int,
    timeout_s: float,
) -> tuple[GameSnapshot, list[RecordedAction], int]:
    """Explore visible controls to complete all steps and record winning trace."""
    profile = GAME_PROFILES.get(game_id or "", GameProfile(game_id=game_id or "", mechanic="generic"))
    start_ts = time.monotonic()
    actions_taken = 0
    winning_trace: list[RecordedAction] = []
    action_log: list[str] = []

    bad_single: dict[tuple[int, str], set[str]] = {}
    bad_pairs: dict[tuple[int, str], set[tuple[str, str]]] = {}
    calibrated_slider_sigs: set[tuple[int, str]] = set()
    form_tried_sigs: set[tuple[int, str]] = set()
    tried_neutral: dict[tuple[int, str], set[str]] = {}

    while actions_taken < max_actions and (time.monotonic() - start_ts) < timeout_s:
        snap = read_game_snapshot(scope)
        if snap.completed:
            return snap, winning_trace, actions_taken

        state_key = (snap.progress_done, snap.dom_signature)
        controls = discover_game_controls(scope)

        # 1. Calibrate any visible sliders not yet calibrated in this state
        sliders = [c for c in controls if c.kind == "slider"]
        if sliders and state_key not in calibrated_slider_sigs:
            calibrated_slider_sigs.add(state_key)
            slider_actions = calibrate_sliders(scope, sliders, game_id=game_id)
            actions_taken += len(slider_actions)
            winning_trace.extend(slider_actions)
            action_log.extend(f"slider:{a.label}={a.value}" for a in slider_actions)

            after_slider = read_game_snapshot(scope)
            if after_slider.progress_done > snap.progress_done or after_slider.completed:
                continue

            cur_controls = discover_game_controls(scope)
            cur_state_key = (after_slider.progress_done, after_slider.dom_signature)
            calibrated_slider_sigs.add(cur_state_key)
            has_pending_form = (
                any(c.kind in ("checkbox", "select") for c in cur_controls)
                and cur_state_key not in form_tried_sigs
            )

            # Only immediately confirm if no unconfigured checkboxes/selects coexist on this screen
            if not has_pending_form:
                confirm_btns = _get_confirm_buttons(scope, profile)
                confirmed = False
                for btn in confirm_btns:
                    if actions_taken >= max_actions:
                        break
                    actions_taken += 1
                    _click_selector(scope, btn.selector)
                    action_log.append(f"confirm:{btn.label}")
                    after_conf = read_game_snapshot(scope)
                    if after_conf.progress_done > snap.progress_done or after_conf.completed:
                        winning_trace.append(RecordedAction(kind="click", selector=btn.selector, label=btn.label))
                        confirmed = True
                        break
                if confirmed:
                    continue

            # Refresh snapshot & controls before falling through to Phase 2 (form controls)
            snap = read_game_snapshot(scope)
            if snap.completed:
                return snap, winning_trace, actions_taken
            state_key = (snap.progress_done, snap.dom_signature)
            controls = discover_game_controls(scope)

        # 2. Handle visible checkboxes and <select> dropdowns (separately tracked from sliders!)
        checkboxes = [c for c in controls if c.kind == "checkbox"]
        selects = [c for c in controls if c.kind == "select"]
        if (checkboxes or selects) and state_key not in form_tried_sigs:
            form_tried_sigs.add(state_key)
            cb_actions: list[RecordedAction] = []
            for cb in checkboxes:
                try:
                    loc = scope.locator(cb.selector).first
                    if not loc.is_checked():
                        loc.check(timeout=2000)
                        actions_taken += 1
                        action_log.append(f"checkbox:{cb.label}=true")
                        cb_actions.append(
                            RecordedAction(kind="checkbox", selector=cb.selector, value="true", label=cb.label)
                        )
                except Exception:
                    pass

            if cb_actions:
                winning_trace.extend(cb_actions)
                after_cb = read_game_snapshot(scope)
                if after_cb.progress_done > snap.progress_done or after_cb.completed:
                    continue

            if selects:
                form_progressed = False

                def _ordered_options(sel: ControlCandidate) -> list[str]:
                    non_empty = [opt for opt in sel.options if opt.strip()]
                    # Prioritize values different from current value so non-empty wrong defaults
                    # are switched immediately, while still trying the current value as fallback.
                    others = [opt for opt in non_empty if opt != sel.value]
                    if sel.value.strip() and sel.value in non_empty:
                        others.append(sel.value)
                    return others

                def _try_confirm_after_select(sel_acts: list[RecordedAction]) -> bool:
                    nonlocal actions_taken
                    after_sel = read_game_snapshot(scope)
                    if after_sel.progress_done > snap.progress_done or after_sel.completed:
                        winning_trace.extend(sel_acts)
                        return True
                    # Query confirm buttons AFTER select_option() so buttons that start disabled
                    # or hidden until an option is chosen are discovered and recorded.
                    confirm_btns = _get_confirm_buttons(scope, profile)
                    for btn in confirm_btns:
                        if actions_taken >= max_actions or (time.monotonic() - start_ts) >= timeout_s:
                            break
                        before_c = read_game_snapshot(scope)
                        actions_taken += 1
                        _click_selector(scope, btn.selector)
                        action_log.append(f"confirm:{btn.label}")
                        after_c = read_game_snapshot(scope)
                        if after_c.progress_done > snap.progress_done or after_c.completed:
                            winning_trace.extend(sel_acts)
                            winning_trace.append(
                                RecordedAction(kind="click", selector=btn.selector, label=btn.label)
                            )
                            return True
                        if after_c.mistakes > before_c.mistakes:
                            # This option combination was rejected by confirm; move to next option
                            break
                    return False

                opt_lists = [_ordered_options(s) for s in selects]
                total_combos = 1
                for ol in opt_lists:
                    total_combos *= max(1, len(ol))

                if len(selects) == 1:
                    sel = selects[0]
                    for opt in opt_lists[0]:
                        if actions_taken >= max_actions or (time.monotonic() - start_ts) >= timeout_s:
                            break
                        try:
                            scope.locator(sel.selector).first.select_option(opt, timeout=2000)
                        except Exception:
                            continue
                        actions_taken += 1
                        action_log.append(f"select:{sel.label}={opt}")
                        sel_act = RecordedAction(kind="select", selector=sel.selector, value=opt, label=sel.label)
                        if _try_confirm_after_select([sel_act]):
                            form_progressed = True
                            break
                elif total_combos <= 24 and all(opt_lists):
                    for combo in itertools.product(*opt_lists):
                        if actions_taken >= max_actions or (time.monotonic() - start_ts) >= timeout_s:
                            break
                        sel_acts: list[RecordedAction] = []
                        ok_all = True
                        for sel, opt in zip(selects, combo):
                            try:
                                scope.locator(sel.selector).first.select_option(opt, timeout=2000)
                                actions_taken += 1
                                action_log.append(f"select:{sel.label}={opt}")
                                sel_acts.append(
                                    RecordedAction(kind="select", selector=sel.selector, value=opt, label=sel.label)
                                )
                            except Exception:
                                ok_all = False
                                break
                        if ok_all and _try_confirm_after_select(sel_acts):
                            form_progressed = True
                            break
                else:
                    # Fallback for large multi-select forms: initialize empties, then sweep per select
                    current_acts: dict[str, RecordedAction] = {}
                    for sel, opts in zip(selects, opt_lists):
                        if opts and not sel.value.strip():
                            try:
                                scope.locator(sel.selector).first.select_option(opts[0], timeout=2000)
                                actions_taken += 1
                                current_acts[sel.selector] = RecordedAction(
                                    kind="select", selector=sel.selector, value=opts[0], label=sel.label
                                )
                            except Exception:
                                pass
                    for sel, opts in zip(selects, opt_lists):
                        for opt in opts:
                            if actions_taken >= max_actions or (time.monotonic() - start_ts) >= timeout_s:
                                break
                            try:
                                scope.locator(sel.selector).first.select_option(opt, timeout=2000)
                            except Exception:
                                continue
                            actions_taken += 1
                            action_log.append(f"select:{sel.label}={opt}")
                            current_acts[sel.selector] = RecordedAction(
                                kind="select", selector=sel.selector, value=opt, label=sel.label
                            )
                            if _try_confirm_after_select(list(current_acts.values())):
                                form_progressed = True
                                break
                        if form_progressed:
                            break

                if form_progressed:
                    continue
            elif cb_actions:
                # Checkboxes were toggled (possibly alongside calibrated sliders): try confirm buttons
                confirm_btns = _get_confirm_buttons(scope, profile)
                confirmed = False
                for btn in confirm_btns:
                    if actions_taken >= max_actions:
                        break
                    actions_taken += 1
                    _click_selector(scope, btn.selector)
                    action_log.append(f"confirm:{btn.label}")
                    after_conf = read_game_snapshot(scope)
                    if after_conf.progress_done > snap.progress_done or after_conf.completed:
                        winning_trace.append(RecordedAction(kind="click", selector=btn.selector, label=btn.label))
                        confirmed = True
                        break
                if confirmed:
                    continue

            snap = read_game_snapshot(scope)
            if snap.completed:
                return snap, winning_trace, actions_taken
            state_key = (snap.progress_done, snap.dom_signature)
            controls = discover_game_controls(scope)

        # 3. Probe clickable controls (single click and two-click pairing)
        buttons = [c for c in controls if c.kind == "button"]
        known_bad = bad_single.setdefault(state_key, set())
        known_neutral = tried_neutral.setdefault(state_key, set())
        known_bad_pairs = bad_pairs.setdefault(state_key, set())

        made_progress = False
        for btn in buttons:
            if actions_taken >= max_actions or (time.monotonic() - start_ts) >= timeout_s:
                break
            if btn.selector in known_bad or btn.selector in known_neutral:
                continue

            before_click = read_game_snapshot(scope)
            if before_click.completed:
                return before_click, winning_trace, actions_taken
            pre_active = _find_active_selected_control(scope)

            actions_taken += 1
            if not _click_selector(scope, btn.selector):
                known_neutral.add(btn.selector)
                continue
            action_log.append(f"click:{btn.label or btn.selector}")
            after_click = read_game_snapshot(scope)

            if after_click.progress_done > before_click.progress_done or after_click.completed:
                if pre_active is not None and pre_active.selector != btn.selector:
                    winning_trace.append(
                        RecordedAction(
                            kind="pair",
                            selector=pre_active.selector,
                            secondary_selector=btn.selector,
                            label=f"{pre_active.label} -> {btn.label}",
                        )
                    )
                else:
                    winning_trace.append(RecordedAction(kind="click", selector=btn.selector, label=btn.label))
                made_progress = True
                break

            if after_click.mistakes > before_click.mistakes:
                known_bad.add(btn.selector)
                continue

            # Staging / selection / modal opened without mistakes: probe secondary controls
            if after_click.dom_signature != before_click.dom_signature:
                # First check if a NEW slider or form control appeared inside the newly opened panel
                prev_form_sels = {c.selector for c in controls if c.kind in ("slider", "select", "checkbox")}
                new_controls = discover_game_controls(scope)
                if any(
                    c.kind in ("slider", "select", "checkbox") and c.selector not in prev_form_sels
                    for c in new_controls
                ):
                    winning_trace.append(RecordedAction(kind="click", selector=btn.selector, label=btn.label))
                    made_progress = True
                    break

                sig_after_btn = after_click.dom_signature
                active_after_btn = _find_active_selected_control(scope)
                btn_is_aria_active = (
                    active_after_btn is not None and active_after_btn.selector == btn.selector
                )
                active_source = active_after_btn if active_after_btn is not None else btn

                sec_buttons = [
                    c for c in new_controls
                    if c.kind == "button" and c.selector != active_source.selector
                ]
                pair_progressed = False
                for sec in sec_buttons:
                    if actions_taken >= max_actions or (time.monotonic() - start_ts) >= timeout_s:
                        break
                    if (active_source.selector, sec.selector) in known_bad_pairs:
                        continue
                    snap_mid = read_game_snapshot(scope)
                    actions_taken += 1
                    if not _click_selector(scope, sec.selector):
                        continue
                    action_log.append(f"pair:{active_source.label}->{sec.label}")
                    after_sec = read_game_snapshot(scope)
                    if after_sec.progress_done > before_click.progress_done or after_sec.completed:
                        winning_trace.append(
                            RecordedAction(
                                kind="pair",
                                selector=active_source.selector,
                                secondary_selector=sec.selector,
                                label=f"{active_source.label} -> {sec.label}",
                            )
                        )
                        pair_progressed = True
                        break
                    if after_sec.mistakes > snap_mid.mistakes:
                        known_bad_pairs.add((active_source.selector, sec.selector))
                        # Re-select active source if mistake cleared selection
                        cur_active = _find_active_selected_control(scope)
                        if (
                            (btn_is_aria_active and (cur_active is None or cur_active.selector != active_source.selector))
                            or after_sec.dom_signature == before_click.dom_signature
                        ):
                            _click_selector(scope, active_source.selector)
                    else:
                        # No mistake and no progress: if sec switched selection away from active_source
                        # (e.g. clicking another selectable source item), restore active_source immediately
                        # so neither btn's inner loop nor subsequent outer-loop iterations get corrupted!
                        cur_active = _find_active_selected_control(scope)
                        if btn_is_aria_active:
                            if cur_active is None or cur_active.selector != active_source.selector:
                                _click_selector(scope, active_source.selector)
                        elif cur_active is not None and cur_active.selector != active_source.selector:
                            _click_selector(scope, active_source.selector)
                        elif after_sec.dom_signature != sig_after_btn:
                            _click_selector(scope, active_source.selector)
                if pair_progressed:
                    made_progress = True
                    break

            known_neutral.add(btn.selector)

        if not made_progress:
            # Clear neutral memory once if DOM changed, otherwise stall loudly
            snap_end = read_game_snapshot(scope)
            if snap_end.completed:
                return snap_end, winning_trace, actions_taken
            if snap_end.dom_signature != snap.dom_signature:
                continue
            raise PlaythroughStalledError(
                f"Opaque-box playthrough stalled for game={game_id!r} after {actions_taken} actions. "
                f"Snapshot={snap_end}, last_actions={action_log[-10:]}, "
                f"visible_controls={[c.label or c.selector for c in buttons[:12]]}"
            )

    final_snap = read_game_snapshot(scope)
    if not final_snap.completed:
        raise PlaythroughStalledError(
            f"Opaque-box playthrough exceeded budget (actions={actions_taken}/{max_actions}, "
            f"elapsed={time.monotonic() - start_ts:.1f}s) for game={game_id!r}. "
            f"Snapshot={final_snap}, last_actions={action_log[-10:]}"
        )
    return final_snap, winning_trace, actions_taken


_run_discovery_loop = run_discovery_loop


def play_game_to_pass(
    scope: Scope,
    game_id: str | None = None,
    *,
    max_actions: int = 120,
    timeout_s: float = 45.0,
) -> PlaythroughResult:
    """Complete a game via Discover -> Reset -> Clean Replay until ``>= 80%`` cert unlocks."""
    profile = GAME_PROFILES.get(game_id or "", GameProfile(game_id=game_id or "", mechanic="generic"))
    if profile.optional_override_fn is not None:
        if profile.optional_override_fn(scope):
            snap = read_game_snapshot(scope)
            if snap.certificate_visible:
                return PlaythroughResult(
                    game_id=game_id or "unknown",
                    passed=True,
                    failed_under_80=False,
                    final_snapshot=snap,
                    actions_taken=0,
                    replayed_clean=False,
                    winning_trace=[],
                )

    snap1, winning_trace, actions1 = _run_discovery_loop(
        scope,
        game_id=game_id,
        max_actions=max_actions,
        timeout_s=timeout_s,
    )
    if snap1.certificate_visible:
        return PlaythroughResult(
            game_id=game_id or "unknown",
            passed=True,
            failed_under_80=False,
            final_snapshot=snap1,
            actions_taken=actions1,
            replayed_clean=False,
            winning_trace=winning_trace,
        )

    # Run 2: Reset via Opnieuw and replay winning_trace cleanly with zero exploratory mistakes
    reset_btn = scope.locator('[data-wp-role="reset-btn"]').first
    if not reset_btn.is_visible():
        reset_btn = scope.locator('button:has-text("Opnieuw")').first
    reset_btn.click(timeout=3000)

    after_reset = read_game_snapshot(scope)
    if after_reset.mistakes != 0 or after_reset.progress_done != 0:
        raise AssertionError(
            f"Opnieuw reset did not clear state before clean replay: {after_reset}"
        )

    replay_actions = 0
    for act in winning_trace:
        if read_game_snapshot(scope).completed:
            break
        _execute_recorded_action(scope, act)
        replay_actions += 1

    snap2 = read_game_snapshot(scope)
    if not snap2.completed:
        snap2, extra_trace, extra_actions = _run_discovery_loop(
            scope,
            game_id=game_id,
            max_actions=max(30, max_actions // 2),
            timeout_s=max(15.0, timeout_s / 2.0),
        )
        winning_trace = winning_trace + extra_trace
        replay_actions += extra_actions

    if not snap2.certificate_visible:
        raise AssertionError(
            f"Clean replay for game={game_id!r} did not unlock certificate (>= 80%): {snap2}"
        )

    return PlaythroughResult(
        game_id=game_id or "unknown",
        passed=True,
        failed_under_80=False,
        final_snapshot=snap2,
        actions_taken=actions1 + replay_actions,
        replayed_clean=True,
        winning_trace=winning_trace,
    )


def play_game_to_fail(
    scope: Scope,
    game_id: str | None = None,
    *,
    max_actions: int = 140,
    timeout_s: float = 45.0,
) -> PlaythroughResult:
    """Incur enough realistic mistakes for ``< 80%``, finish steps, and verify retry panel."""
    initial = read_game_snapshot(scope)
    needed_mistakes = compute_min_mistakes_to_fail(max(initial.progress_total, 5))

    mistake_actions = 0
    guard = 0
    while read_game_snapshot(scope).mistakes < needed_mistakes and guard < needed_mistakes + 6:
        guard += 1
        trigger_realistic_mistake(scope, game_id=game_id)
        mistake_actions += 1

    if read_game_snapshot(scope).mistakes < needed_mistakes:
        raise AssertionError(
            f"Could not reach {needed_mistakes} mistakes for <80% test (got {read_game_snapshot(scope).mistakes})"
        )

    final_snap, trace, finish_actions = _run_discovery_loop(
        scope,
        game_id=game_id,
        max_actions=max_actions,
        timeout_s=timeout_s,
    )
    if not final_snap.completed or not final_snap.retry_visible or final_snap.certificate_visible:
        raise AssertionError(
            f"Expected <80% retry panel without certificate for game={game_id!r}, got {final_snap}"
        )

    return PlaythroughResult(
        game_id=game_id or "unknown",
        passed=False,
        failed_under_80=True,
        final_snapshot=final_snap,
        actions_taken=mistake_actions + finish_actions,
        replayed_clean=False,
        winning_trace=trace,
    )
