#!/usr/bin/env python3
"""LibreMart thin description registry — JSON only, no media bytes."""

from __future__ import annotations

import json
import re
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

HOST = "127.0.0.1"
PORT = 8787
DATA_PATH = Path(__file__).resolve().parent / "data" / "listings.json"
FORBIDDEN_KEYS = {"images", "imagedata", "photos", "media", "base64"}
DATA_IMAGE_RE = re.compile(r"data:image/", re.I)

_lock = threading.Lock()


def _ensure_store() -> list:
    DATA_PATH.parent.mkdir(parents=True, exist_ok=True)
    if not DATA_PATH.exists():
        DATA_PATH.write_text("[]\n", encoding="utf-8")
    return json.loads(DATA_PATH.read_text(encoding="utf-8"))


def _save(listings: list) -> None:
    DATA_PATH.parent.mkdir(parents=True, exist_ok=True)
    DATA_PATH.write_text(json.dumps(listings, indent=2) + "\n", encoding="utf-8")


def reject_media(payload: dict) -> str | None:
    for key in payload:
        if key.lower() in FORBIDDEN_KEYS:
            return f"forbidden media field: {key}"
    blob = json.dumps(payload)
    if DATA_IMAGE_RE.search(blob):
        return "forbidden data:image payload"
    hashes = payload.get("imageHashes")
    if hashes is not None:
        if not isinstance(hashes, list):
            return "imageHashes must be a list of sha256 hex strings"
        for h in hashes:
            if not isinstance(h, str) or not re.fullmatch(r"[a-f0-9]{64}", h):
                return "invalid image hash"
    return None


class Handler(BaseHTTPRequestHandler):
    def _cors(self) -> None:
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def _json(self, code: int, body: dict | list) -> None:
        raw = json.dumps(body).encode("utf-8")
        self.send_response(code)
        self._cors()
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def _read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length) if length else b"{}"
        return json.loads(raw.decode("utf-8"))

    def do_OPTIONS(self) -> None:  # noqa: N802
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self) -> None:  # noqa: N802
        path = urlparse(self.path).path
        if path == "/health":
            return self._json(200, {"ok": True, "service": "libremart-registry"})
        if path == "/listings":
            with _lock:
                listings = _ensure_store()
            return self._json(200, {"listings": listings})
        if path.startswith("/listings/"):
            listing_id = path.rsplit("/", 1)[-1]
            with _lock:
                listings = _ensure_store()
            for item in listings:
                if item.get("id") == listing_id:
                    return self._json(200, item)
            return self._json(404, {"error": "not found"})
        return self._json(404, {"error": "not found"})

    def do_POST(self) -> None:  # noqa: N802
        path = urlparse(self.path).path
        if path != "/listings":
            return self._json(404, {"error": "not found"})
        try:
            listing = self._read_json()
        except json.JSONDecodeError:
            return self._json(400, {"error": "invalid json"})
        err = reject_media(listing)
        if err:
            return self._json(400, {"error": err})
        if not listing.get("id") or not listing.get("title"):
            return self._json(400, {"error": "id and title required"})
        with _lock:
            listings = _ensure_store()
            listings = [x for x in listings if x.get("id") != listing["id"]]
            listings.insert(0, listing)
            _save(listings)
        return self._json(201, {"listing": listing})

    def do_DELETE(self) -> None:  # noqa: N802
        path = urlparse(self.path).path
        if not path.startswith("/listings/"):
            return self._json(404, {"error": "not found"})
        listing_id = path.rsplit("/", 1)[-1]
        with _lock:
            listings = _ensure_store()
            next_listings = [x for x in listings if x.get("id") != listing_id]
            _save(next_listings)
        return self._json(200, {"deleted": listing_id})

    def log_message(self, fmt: str, *args) -> None:
        print(f"[registry] {self.address_string()} {fmt % args}")


def main() -> None:
    _ensure_store()
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"LibreMart registry on http://{HOST}:{PORT} (descriptions only)")
    server.serve_forever()


if __name__ == "__main__":
    main()
