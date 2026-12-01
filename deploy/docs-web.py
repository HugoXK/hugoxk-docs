#!/usr/bin/env python3
"""Serve the hugoxk docs sites, one document root per host.

Hosts:
    docs.janus.hugoxk.online     -> site/janus
    docs.latent.hugoxk.online    -> site/latent
    docs.lares.hugoxk.online     -> site/lares
    docs.daythread.hugoxk.online -> site/daythread

Loopback only; the Cloudflare tunnel is the public edge.
"""
from __future__ import annotations

import os
import posixpath
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(os.environ.get("DOCS_ROOT", Path(__file__).resolve().parent.parent / "site"))
PORT = int(os.environ.get("DOCS_PORT", "8820"))
HOST_MAP = {}
for _product in ("janus", "latent", "lares", "daythread"):
    # `docs.<product>` is the canonical GitHub Pages custom domain. The
    # `docs-<product>` alias is kept so the tunnel fallback keeps working until
    # the DNS cutover is fully retired.
    HOST_MAP[f"docs-{_product}.hugoxk.online"] = _product
    HOST_MAP[f"docs.{_product}.hugoxk.online"] = _product
TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".svg": "image/svg+xml",
    ".xml": "application/xml; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".woff2": "font/woff2",
}
SECURITY = {
    "Content-Security-Policy": "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "X-Frame-Options": "DENY",
}


class DocsHandler(BaseHTTPRequestHandler):
    server_version = "hugoxk-docs/1.0"

    def log_message(self, fmt: str, *args) -> None:  # keep the log terse
        sys.stderr.write("%s %s\n" % (self.address_string(), fmt % args))

    def _product(self) -> str | None:
        host = (self.headers.get("Host") or "").split(":")[0].lower()
        return HOST_MAP.get(host)

    def _resolve(self, product: str, path: str) -> Path | None:
        root = ROOT / product
        clean = posixpath.normpath(unquote(path))
        if clean.startswith("..") or clean.startswith("/.."):
            return None
        rel = clean.lstrip("/")
        target = (root / rel).resolve()
        if not target.is_relative_to(root.resolve()):
            return None
        if target.is_dir():
            target = target / "index.html"
        if target.is_file():
            return target
        return None

    def _send(self, product: str, path: str, head: bool) -> None:
        target = self._resolve(product, path)
        if target is None:
            fallback = ROOT / product / "404.html"
            if fallback.is_file():
                body = fallback.read_bytes()
                self.send_response(404)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                for key, value in SECURITY.items():
                    self.send_header(key, value)
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                if not head:
                    self.wfile.write(body)
                return
            self.send_error(404)
            return
        body = target.read_bytes()
        ext = target.suffix.lower()
        ctype = TYPES.get(ext, "application/octet-stream")
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        for key, value in SECURITY.items():
            self.send_header(key, value)
        if "/assets/" in str(target):
            self.send_header("Cache-Control", "public, max-age=31536000, immutable")
        else:
            self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        if not head:
            self.wfile.write(body)

    def do_GET(self) -> None:  # noqa: N802
        product = self._product()
        if not product:
            self.send_error(404, "unknown docs host")
            return
        self._send(product, urlsplit(self.path).path or "/", head=False)

    def do_HEAD(self) -> None:  # noqa: N802
        product = self._product()
        if not product:
            self.send_error(404, "unknown docs host")
            return
        self._send(product, urlsplit(self.path).path or "/", head=True)


def main() -> None:
    server = ThreadingHTTPServer(("127.0.0.1", PORT), DocsHandler)
    sys.stderr.write(f"docs-web on http://127.0.0.1:{PORT} root={ROOT}\n")
    server.serve_forever()


if __name__ == "__main__":
    main()
