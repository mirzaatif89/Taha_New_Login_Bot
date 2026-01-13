"""
Minimal launcher that opens the local login portal inside a native pywebview window.

Usage:
    1. pip install pywebview
    2. python pywebview_app.py
"""
from __future__ import annotations

from pathlib import Path

import webview


class PortalAPI:
    """Trivial API exposed to the frontend to acknowledge pywebview linkage."""

    def portal_ready(self) -> str:
        return "Connected to desktop bridge"


def main() -> None:
    base_dir = Path(__file__).resolve().parent
    html_file = base_dir / "index.html"

    if not html_file.is_file():
        raise FileNotFoundError(f"Could not find {html_file}")

    webview.create_window(
        "Taha Login Portal",
        html_file.resolve().as_uri(),
        width=1280,
        height=780,
        resizable=True,
        js_api=PortalAPI(),
    )
    webview.start()


if __name__ == "__main__":
    main()
