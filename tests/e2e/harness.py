"""Playwright Chromium test harness, manifest constants, and local HTTP server.

Provides:
- Authoritative deliverable manifest for all 14 root HTML deliverables
  (``index.html`` + 13 locked standalone werkproces files).
- Thread-safe ephemeral ``LocalStaticServer`` with a zero-disk virtual
  ``/__canvas_host__`` route supporting both same-origin and cross-origin
  Canvas LMS ``<iframe>`` hosting (including opaque sandboxed iframes).
- Singleton headless Chromium browser manager + per-test isolated
  ``PageSession`` with deterministic CDN stubbing, true offline CDN aborting,
  sandboxed ``localStorage`` ``SecurityError`` injection, ``window.print``
  spying, ``AudioContext`` removal, and strict error collection.
- ``PlaywrightTestCase`` base class with automatic cleanup via ``addCleanup``.
"""

from __future__ import annotations

import atexit
import html as html_lib
import os
import threading
import unittest
from dataclasses import dataclass, field
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, quote, urlencode, urlparse

from playwright.sync_api import Browser, BrowserContext, Page, Playwright, Route, sync_playwright

REPO_ROOT = Path(__file__).resolve().parents[2]
PORTAL_FILENAME = "index.html"
STORAGE_KEY = "wp_kd_timmeren_2022_v1"
PASS_THRESHOLD = 80

BRAND_COLORS: dict[str, str] = {
    "red": "#ED1A3B",
    "dark": "#1B1918",
    "bg": "#F4F5F7",
    "surface": "#FFFFFF",
}

BRAND_RGB: dict[str, str] = {
    "red": "rgb(237, 26, 59)",
    "dark": "rgb(27, 25, 24)",
    "bg": "rgb(244, 245, 247)",
    "surface": "rgb(255, 255, 255)",
}

VIEWPORTS: dict[str, dict[str, int]] = {
    "desktop": {"width": 1280, "height": 800},
    "ipad": {"width": 1024, "height": 768},
    "mobile": {"width": 390, "height": 844},
}

CANVAS_IFRAME_WIDTH = 850
CANVAS_IFRAME_HEIGHT = 760

_LOCAL_URL_PREFIXES = (
    "http://127.0.0.1:",
    "http://localhost:",
    "file://",
    "data:",
    "blob:",
    "about:",
)


@dataclass(frozen=True)
class Deliverable:
    """Authoritative metadata for a single root HTML deliverable."""

    id: str
    py_id: str
    code: str
    kerntaak: str
    level: str
    title: str
    game_title: str
    slug: str
    filename: str
    norms: tuple[str, ...]
    is_exam: bool = False
    is_portal: bool = False


PORTAL_DELIVERABLE = Deliverable(
    id="portal",
    py_id="index",
    code="PORTAL",
    kerntaak="ALL",
    level="Niv. 2 & 3",
    title="KD Timmeren 2022 — Werkprocessen Overzicht",
    game_title="MBO College Westpoort — KD Timmeren 2022",
    slug="index",
    filename=PORTAL_FILENAME,
    norms=("KD 23331",),
    is_exam=False,
    is_portal=True,
)

GAME_DELIVERABLES: tuple[Deliverable, ...] = (
    Deliverable(
        id="b1-k1-w1",
        py_id="b1_k1_w1",
        code="B1-K1-W1",
        kerntaak="B1-K1",
        level="Niv. 2 & 3",
        title="Richt werkplek in",
        game_title="Bouwplaats-Inrichter & NEN 3140 Keuringstafel",
        slug="b1-k1-w1-werkplek-inrichten",
        filename="b1-k1-w1-werkplek-inrichten.html",
        norms=("Arbo", "VCA", "NEN 3140"),
    ),
    Deliverable(
        id="b1-k1-w2",
        py_id="b1_k1_w2",
        code="B1-K1-W2",
        kerntaak="B1-K1",
        level="Niv. 2 & 3",
        title="Zet bouwwerk uit en controleert maatvoering",
        game_title="Uitzetraam, 3-4-5 Haaksheid & Bouwlaser-Lab",
        slug="b1-k1-w2-uitzetten-maatvoering",
        filename="b1-k1-w2-uitzetten-maatvoering.html",
        norms=("Maatvoering", "3-4-5", "1000+P"),
    ),
    Deliverable(
        id="b1-k1-w3",
        py_id="b1_k1_w3",
        code="B1-K1-W3",
        kerntaak="B1-K1",
        level="Niv. 2 & 3",
        title="Verwijdert constructiedelen",
        game_title="Renovatie-Röntgen & Gecontroleerde Demontage",
        slug="b1-k1-w3-constructiedelen-verwijderen",
        filename="b1-k1-w3-constructiedelen-verwijderen.html",
        norms=("Arbo", "VCA", "Constructie"),
    ),
    Deliverable(
        id="b1-k1-w4",
        py_id="b1_k1_w4",
        code="B1-K1-W4",
        kerntaak="B1-K1",
        level="Niv. 2 & 3",
        title="Stelt hulp- en/of ondersteuningsconstructies",
        game_title="Profiel-Stelbank & Betonbekisting Druktest",
        slug="b1-k1-w4-hulpconstructies-stellen",
        filename="b1-k1-w4-hulpconstructies-stellen.html",
        norms=("Arbo", "Bekistingsdruk", "Maattolerantie"),
    ),
    Deliverable(
        id="b1-k1-w5",
        py_id="b1_k1_w5",
        code="B1-K1-W5",
        kerntaak="B1-K1",
        level="Niv. 2 & 3",
        title="Bewerkt bouwmaterialen",
        game_title="Machinale Werkplaats — Afteken-, Zaagtafel- & Verbinding-Simulator",
        slug="b1-k1-w5-bouwmaterialen-bewerken",
        filename="b1-k1-w5-bouwmaterialen-bewerken.html",
        norms=("Arbo", "Machineveiligheid", "FSC"),
    ),
    Deliverable(
        id="b1-k1-w6",
        py_id="b1_k1_w6",
        code="B1-K1-W6",
        kerntaak="B1-K1",
        level="Niv. 2 & 3",
        title="Plaatst prefab elementen (ruwbouw)",
        game_title="Kraan-Hijsregie & Prefab HSB-Montage",
        slug="b1-k1-w6-prefab-elementen-plaatsen",
        filename="b1-k1-w6-prefab-elementen-plaatsen.html",
        norms=("Arbo", "Hijssignalen", "HSB"),
    ),
    Deliverable(
        id="b1-k1-w7",
        py_id="b1_k1_w7",
        code="B1-K1-W7",
        kerntaak="B1-K1",
        level="Niv. 2 & 3",
        title="Monteert producten en onderdelen (afbouw)",
        game_title="Afbouw-Afstelbank: Draai-Kiep, Driepuntssluiting & PKVW",
        slug="b1-k1-w7-producten-monteren",
        filename="b1-k1-w7-producten-monteren.html",
        norms=("PKVW", "SKG", "BBL"),
    ),
    Deliverable(
        id="b1-k1-w8",
        py_id="b1_k1_w8",
        code="B1-K1-W8",
        kerntaak="B1-K1",
        level="Niv. 2 & 3",
        title="Ruimt werkplek op",
        game_title="Circulaire Bouwplaats-Afvalstraat & Gereedschapszorg",
        slug="b1-k1-w8-werkplek-opruimen",
        filename="b1-k1-w8-werkplek-opruimen.html",
        norms=("VGM", "Circulair", "NEN 3140"),
    ),
    Deliverable(
        id="p2-k1-w1",
        py_id="p2_k1_w1",
        code="P2-K1-W1",
        kerntaak="P2-K1",
        level="Niv. 3",
        title="Verdeelt werkzaamheden en begeleidt collega's",
        game_title="Ploeg-Planbord & Vaktechnische Coach",
        slug="p2-k1-w1-werkzaamheden-verdelen",
        filename="p2-k1-w1-werkzaamheden-verdelen.html",
        norms=("Arbo", "VCA", "Begeleiden"),
    ),
    Deliverable(
        id="p2-k1-w2",
        py_id="p2_k1_w2",
        code="P2-K1-W2",
        kerntaak="P2-K1",
        level="Niv. 3",
        title="Bewaakt kwaliteit en controleert op naleving van voorschriften",
        game_title="V&G- & Kwaliteits-Inspectieronde",
        slug="p2-k1-w2-kwaliteit-voorschriften",
        filename="p2-k1-w2-kwaliteit-voorschriften.html",
        norms=("Arbo", "NEN 3140", "NEN 2484", "BBL"),
    ),
    Deliverable(
        id="p2-k1-w3",
        py_id="p2_k1_w3",
        code="P2-K1-W3",
        kerntaak="P2-K1",
        level="Niv. 3",
        title="Overlegt en stemt af met derden",
        game_title="Keten-Afstemming & Meerwerk-Balans",
        slug="p2-k1-w3-overleggen-derden",
        filename="p2-k1-w3-overleggen-derden.html",
        norms=("Ketenintegratie", "Meerwerk", "BBL"),
    ),
    Deliverable(
        id="p2-k1-w4",
        py_id="p2_k1_w4",
        code="P2-K1-W4",
        kerntaak="P2-K1",
        level="Niv. 3",
        title="Bewaakt voortgang",
        game_title="Lean-Bouwplanning & Kritiek-Pad Simulator",
        slug="p2-k1-w4-voortgang-bewaken",
        filename="p2-k1-w4-voortgang-bewaken.html",
        norms=("Lean-planning", "Kritiek pad", "VGM"),
    ),
    Deliverable(
        id="p2-k1-w5",
        py_id="p2_k1_w5",
        code="P2-K1-W5",
        kerntaak="P2-K1",
        level="Niv. 3",
        title="Rapporteert aan leidinggevende",
        game_title="Digitaal Uitvoerders-Dagrapport & V&G-Incidentmelder",
        slug="p2-k1-w5-rapporteren-leidinggevende",
        filename="p2-k1-w5-rapporteren-leidinggevende.html",
        norms=("Arbo", "V&G-melding", "KD"),
        is_exam=True,
    ),
)

ALL_DELIVERABLES: tuple[Deliverable, ...] = (PORTAL_DELIVERABLE, *GAME_DELIVERABLES)
GAMES_BY_ID: dict[str, Deliverable] = {g.id: g for g in GAME_DELIVERABLES}
GAMES_BY_FILENAME: dict[str, Deliverable] = {g.filename: g for g in GAME_DELIVERABLES}
B1_GAMES: tuple[Deliverable, ...] = tuple(g for g in GAME_DELIVERABLES if g.kerntaak == "B1-K1")
P2_GAMES: tuple[Deliverable, ...] = tuple(g for g in GAME_DELIVERABLES if g.kerntaak == "P2-K1")


def require_deliverable(filename: str, root: Path = REPO_ROOT) -> Path:
    """Assert that a root HTML deliverable exists on disk (never silently skip)."""
    path = Path(root) / filename
    if not path.is_file():
        raise AssertionError(
            f"Missing required deliverable: {path} — run 'node scripts/build.mjs' first."
        )
    return path


class _QuietStaticHandler(SimpleHTTPRequestHandler):
    """Quiet static file handler with no-store headers and virtual Canvas host."""

    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
        return

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        if parsed.path == "/__canvas_host__":
            self._serve_canvas_host(parsed.query)
            return
        super().do_GET()

    def _serve_canvas_host(self, query: str) -> None:
        params = parse_qs(query)
        src = params.get("src", ["/index.html"])[0]
        try:
            width = max(320, min(1600, int(params.get("w", [str(CANVAS_IFRAME_WIDTH)])[0])))
        except ValueError:
            width = CANVAS_IFRAME_WIDTH
        try:
            height = max(320, min(1600, int(params.get("h", [str(CANVAS_IFRAME_HEIGHT)])[0])))
        except ValueError:
            height = CANVAS_IFRAME_HEIGHT
        sandbox = params.get("sandbox", ["0"])[0] in ("1", "true", "yes")

        safe_src = html_lib.escape(src, quote=True)
        sandbox_attr = ' sandbox="allow-scripts allow-forms allow-modals"' if sandbox else ""
        body = f"""<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Canvas LMS Host</title>
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>">
  <style>
    * {{ box-sizing: border-box; }}
    body {{
      margin: 0;
      font-family: system-ui, -apple-system, sans-serif;
      background: #EEF1F4;
      color: #1B1918;
      display: flex;
      min-height: 100vh;
    }}
    aside.canvas-nav {{
      width: 84px;
      flex: 0 0 84px;
      background: #1B1918;
      color: #FFFFFF;
      padding: 16px 8px;
      font-size: 12px;
      text-align: center;
    }}
    main.canvas-main {{
      flex: 1 1 auto;
      padding: 16px;
      display: flex;
      justify-content: center;
      align-items: flex-start;
    }}
    .canvas-column {{
      width: 100%;
      max-width: {width}px;
      background: #FFFFFF;
      border: 1px solid #D1D5DB;
      border-radius: 8px;
      overflow: hidden;
    }}
    iframe#canvas-embed-frame {{
      display: block;
      width: 100%;
      height: {height}px;
      border: 0;
    }}
  </style>
</head>
<body>
  <aside class="canvas-nav" aria-label="Canvas Navigatie">Canvas<br>ELO</aside>
  <main class="canvas-main">
    <div class="canvas-column">
      <iframe id="canvas-embed-frame" src="{safe_src}" width="100%" height="{height}"{sandbox_attr} title="KD Timmeren Opdracht"></iframe>
    </div>
  </main>
</body>
</html>
""".encode("utf-8")

        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


class _ReusableThreadingHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


class LocalStaticServer:
    """Thread-safe ephemeral static HTTP server bound to ``127.0.0.1:0``."""

    def __init__(self, root_dir: Path | str = REPO_ROOT) -> None:
        self.root_dir = Path(root_dir).resolve()
        self._server: _ReusableThreadingHTTPServer | None = None
        self._thread: threading.Thread | None = None
        self._lock = threading.Lock()

    def start(self) -> LocalStaticServer:
        with self._lock:
            if self._server is not None:
                return self
            handler = partial(_QuietStaticHandler, directory=str(self.root_dir))
            self._server = _ReusableThreadingHTTPServer(("127.0.0.1", 0), handler)
            self._thread = threading.Thread(
                target=self._server.serve_forever,
                kwargs={"poll_interval": 0.05},
                daemon=True,
                name=f"kd-e2e-http-{self.root_dir.name}",
            )
            self._thread.start()
        return self

    def stop(self) -> None:
        with self._lock:
            server = self._server
            thread = self._thread
            self._server = None
            self._thread = None
        if server is not None:
            try:
                server.shutdown()
            finally:
                server.server_close()
        if thread is not None and thread.is_alive():
            thread.join(timeout=3.0)

    def __enter__(self) -> LocalStaticServer:
        return self.start()

    def __exit__(self, exc_type: Any, exc: Any, tb: Any) -> None:
        self.stop()

    @property
    def port(self) -> int:
        if self._server is None:
            raise RuntimeError("LocalStaticServer has not been started")
        return int(self._server.server_address[1])

    @property
    def base_url(self) -> str:
        return f"http://127.0.0.1:{self.port}"

    def url_for(self, filename: str, query: str | None = None) -> str:
        clean = filename.lstrip("/")
        url = f"{self.base_url}/{clean}"
        if query:
            sep = "&" if "?" in url else "?"
            url = f"{url}{sep}{query.lstrip('?')}"
        return url

    def canvas_host_url(
        self,
        target_src: str,
        *,
        width: int = CANVAS_IFRAME_WIDTH,
        height: int = CANVAS_IFRAME_HEIGHT,
        sandbox: bool = False,
    ) -> str:
        """Build URL for the virtual ``/__canvas_host__`` iframe container.

        ``target_src`` may be a relative path (same-origin iframe) or an
        absolute ``http://127.0.0.1:<other_port>/...`` URL (true cross-origin
        Canvas LMS iframe).
        """
        if not target_src.startswith(("http://", "https://", "/")):
            target_src = "/" + target_src
        qs = urlencode(
            {
                "src": target_src,
                "w": str(width),
                "h": str(height),
                "sandbox": "1" if sandbox else "0",
            },
            quote_via=quote,
        )
        return f"{self.base_url}/__canvas_host__?{qs}"


class _SingletonManager:
    """Process-scoped shared Chromium browser and REPO_ROOT static server."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._pw: Playwright | None = None
        self._browser: Browser | None = None
        self._repo_server: LocalStaticServer | None = None

    def get_browser(self) -> Browser:
        with self._lock:
            if self._browser is not None and self._browser.is_connected():
                return self._browser
            if self._pw is None:
                self._pw = sync_playwright().start()
            self._browser = self._pw.chromium.launch(headless=True)
            return self._browser

    def get_repo_server(self) -> LocalStaticServer:
        with self._lock:
            if self._repo_server is None:
                self._repo_server = LocalStaticServer(REPO_ROOT).start()
            return self._repo_server

    def shutdown_all(self) -> None:
        with self._lock:
            server = self._repo_server
            browser = self._browser
            pw = self._pw
            self._repo_server = None
            self._browser = None
            self._pw = None
        if server is not None:
            try:
                server.stop()
            except Exception:
                pass
        if browser is not None:
            try:
                browser.close()
            except Exception:
                pass
        if pw is not None:
            try:
                pw.stop()
            except Exception:
                pass


_MANAGER = _SingletonManager()
atexit.register(_MANAGER.shutdown_all)


def get_browser() -> Browser:
    """Return the shared headless Chromium browser instance."""
    return _MANAGER.get_browser()


def get_repo_server() -> LocalStaticServer:
    """Return the shared ephemeral HTTP server rooted at ``REPO_ROOT``."""
    return _MANAGER.get_repo_server()


def shutdown_all() -> None:
    """Cleanly stop the shared Chromium browser and repository HTTP server."""
    _MANAGER.shutdown_all()


def _is_local_url(url: str) -> bool:
    return url.startswith(_LOCAL_URL_PREFIXES)


def _resolve_viewport(viewport: dict[str, int] | str) -> dict[str, int]:
    if isinstance(viewport, str):
        if viewport not in VIEWPORTS:
            raise ValueError(f"Unknown viewport preset '{viewport}'; expected one of {tuple(VIEWPORTS)}")
        return dict(VIEWPORTS[viewport])
    return {"width": int(viewport["width"]), "height": int(viewport["height"])}


@dataclass
class PageSession:
    """Isolated per-test BrowserContext + Page with structured error telemetry."""

    context: BrowserContext
    page: Page
    network_mode: str
    console_errors: list[str] = field(default_factory=list)
    expected_offline_errors: list[str] = field(default_factory=list)
    page_errors: list[str] = field(default_factory=list)
    local_request_failures: list[dict[str, Any]] = field(default_factory=list)
    external_image_requests: list[str] = field(default_factory=list)
    stubbed_external_urls: list[str] = field(default_factory=list)
    aborted_external_urls: list[str] = field(default_factory=list)
    _closed: bool = False

    def clear_errors(self) -> None:
        self.console_errors.clear()
        self.expected_offline_errors.clear()
        self.page_errors.clear()
        self.local_request_failures.clear()
        self.external_image_requests.clear()

    def assert_no_errors(self, *, allow_external_images: bool = False) -> None:
        problems: list[str] = []
        if self.page_errors:
            problems.append(f"Uncaught page errors ({len(self.page_errors)}): {self.page_errors}")
        if self.console_errors:
            problems.append(f"Console errors ({len(self.console_errors)}): {self.console_errors}")
        if self.local_request_failures:
            problems.append(
                f"Local request failures ({len(self.local_request_failures)}): {self.local_request_failures}"
            )
        if not allow_external_images and self.external_image_requests:
            problems.append(
                f"Forbidden external image requests ({len(self.external_image_requests)}): "
                f"{self.external_image_requests}"
            )
        if problems:
            raise AssertionError("Runtime errors detected:\n- " + "\n- ".join(problems))

    def close(self) -> None:
        if self._closed:
            return
        self._closed = True
        try:
            self.context.close()
        except Exception:
            pass


_BLOCK_LOCAL_STORAGE_JS = """
(() => {
  const deny = () => {
    throw new DOMException('The operation is insecure (simulated Canvas sandbox).', 'SecurityError');
  };
  Object.defineProperty(window, 'localStorage', { configurable: true, get: deny });
})();
"""

_PRINT_SPY_JS = """
(() => {
  window.__wpPrintCalls = 0;
  window.print = () => {
    window.__wpPrintCalls = (window.__wpPrintCalls || 0) + 1;
  };
})();
"""

_BLOCK_AUDIO_CONTEXT_JS = """
(() => {
  try {
    Object.defineProperty(window, 'AudioContext', { configurable: true, writable: true, value: undefined });
    Object.defineProperty(window, 'webkitAudioContext', { configurable: true, writable: true, value: undefined });
  } catch (_) {
    window.AudioContext = undefined;
    window.webkitAudioContext = undefined;
  }
})();
"""


def open_session(
    *,
    viewport: dict[str, int] | str = "desktop",
    has_touch: bool = False,
    network_mode: str | None = None,
    offline: bool = False,
    block_local_storage: bool = False,
    add_print_spy: bool = False,
    block_audio_context: bool = False,
    reduced_motion: str | None = None,
    default_timeout_ms: int = 8000,
) -> PageSession:
    """Create a fresh isolated Playwright ``BrowserContext`` and ``Page``."""
    if offline:
        resolved_mode = "offline"
    elif network_mode is not None:
        resolved_mode = network_mode
    elif os.environ.get("E2E_ALLOW_LIVE_CDN") == "1":
        resolved_mode = "live"
    else:
        resolved_mode = "stub"

    if resolved_mode not in ("stub", "offline", "live"):
        raise ValueError(f"Unsupported network_mode '{resolved_mode}'")

    browser = get_browser()
    ctx_kwargs: dict[str, Any] = {
        "viewport": _resolve_viewport(viewport),
        "has_touch": has_touch,
        "locale": "nl-NL",
    }
    if reduced_motion is not None:
        ctx_kwargs["reduced_motion"] = reduced_motion

    context = browser.new_context(**ctx_kwargs)
    context.set_default_timeout(default_timeout_ms)

    if block_local_storage:
        context.add_init_script(_BLOCK_LOCAL_STORAGE_JS)
    if add_print_spy:
        context.add_init_script(_PRINT_SPY_JS)
    if block_audio_context:
        context.add_init_script(_BLOCK_AUDIO_CONTEXT_JS)

    page = context.new_page()
    page.set_default_timeout(default_timeout_ms)

    session = PageSession(context=context, page=page, network_mode=resolved_mode)

    def _route_handler(route: Route) -> None:
        req = route.request
        url = req.url
        if _is_local_url(url):
            route.continue_()
            return

        if req.resource_type == "image":
            session.external_image_requests.append(url)

        if resolved_mode == "live":
            route.continue_()
            return

        if resolved_mode == "offline":
            session.aborted_external_urls.append(url)
            route.abort("internetdisconnected")
            return

        # Deterministic "stub" mode
        session.stubbed_external_urls.append(url)
        lower_url = url.lower()
        if "cdn.tailwindcss.com" in lower_url:
            route.fulfill(
                status=200,
                content_type="application/javascript; charset=utf-8",
                body="window.tailwind = window.tailwind || {};",
            )
        elif (
            "fonts.googleapis.com" in lower_url
            or req.resource_type == "stylesheet"
            or lower_url.split("?")[0].endswith(".css")
        ):
            route.fulfill(
                status=200,
                content_type="text/css; charset=utf-8",
                body="/* e2e external stylesheet stub */",
            )
        elif "fonts.gstatic.com" in lower_url or req.resource_type == "font":
            route.fulfill(status=200, content_type="font/woff2", body=b"")
        elif req.resource_type == "script":
            route.fulfill(
                status=200,
                content_type="application/javascript; charset=utf-8",
                body="/* e2e external script stub */",
            )
        else:
            route.abort("blockedbyclient")

    context.route("**/*", _route_handler)

    def _on_page_error(err: Any) -> None:
        session.page_errors.append(str(err))

    def _on_console(msg: Any) -> None:
        if msg.type != "error":
            return
        text = str(msg.text)
        loc_url = ""
        try:
            loc = msg.location or {}
            loc_url = str(loc.get("url") or "")
        except Exception:
            loc_url = ""

        if resolved_mode == "offline":
            is_expected_net_abort = (
                "Failed to load resource" in text
                and (
                    (bool(loc_url) and not _is_local_url(loc_url))
                    or (not loc_url and bool(session.aborted_external_urls))
                )
            )
            if is_expected_net_abort:
                session.expected_offline_errors.append(f"{text} ({loc_url})" if loc_url else text)
                return

        session.console_errors.append(f"{text} ({loc_url})" if loc_url else text)

    def _on_request_failed(req: Any) -> None:
        url = str(req.url)
        if _is_local_url(url):
            session.local_request_failures.append(
                {"url": url, "failure": req.failure, "type": "requestfailed"}
            )

    def _on_response(resp: Any) -> None:
        url = str(resp.url)
        if url.startswith(("http://127.0.0.1:", "http://localhost:")) and resp.status >= 400:
            session.local_request_failures.append(
                {"url": url, "status": resp.status, "type": "http_error"}
            )

    page.on("pageerror", _on_page_error)
    page.on("console", _on_console)
    page.on("requestfailed", _on_request_failed)
    page.on("response", _on_response)

    return session


def wait_for_settled_layout(target: Page) -> None:
    """Wait two animation frames so CSS and SVG layout rects have settled."""
    target.evaluate(
        "() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))"
    )


def get_canvas_iframe(page: Page, *, selector: str = "iframe#canvas-embed-frame") -> Any:
    """Return the loaded child ``Frame`` of the Canvas host ``<iframe>`` (never ``main_frame``)."""
    el = page.locator(selector).first.element_handle(timeout=5000)
    if el is None:
        raise AssertionError(f"Canvas iframe element '{selector}' not found")
    frame = el.content_frame()
    if frame is None:
        raise AssertionError(f"Canvas iframe '{selector}' has no content_frame()")
    frame.wait_for_load_state("load")
    frame.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
    return frame


class PlaywrightTestCase(unittest.TestCase):
    """Base ``unittest.TestCase`` providing managed Playwright ``PageSession``s."""

    @property
    def repo_server(self) -> LocalStaticServer:
        return get_repo_server()

    def open_page(self, **kwargs: Any) -> PageSession:
        session = open_session(**kwargs)
        self.addCleanup(session.close)
        return session

    def goto_and_wait(
        self,
        session: PageSession,
        url: str,
        *,
        wait_until: str = "load",
    ) -> None:
        session.page.goto(url, wait_until=wait_until)
        wait_for_settled_layout(session.page)
