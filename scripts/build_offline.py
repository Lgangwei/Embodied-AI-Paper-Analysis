#!/usr/bin/env python3
"""Package the current catalog and workbench in a portable HTML file.

Run python3 scripts/build_offline.py [--output /path/to/Papers.html].
Open in a browser with DecompressionStream support. External resources such
as PDFs and GitHub articles still require an internet connection.
"""
from __future__ import annotations

import argparse
import base64
import gzip
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
FILES = ("data/papers.json", "data/arxiv_recent.json", "data/catalog_status.json")
REPO = "Lgangwei/Embodied-AI-Paper-Analysis"
EXTERNAL = {
    "dexterous-retargeting-contact.html": (
        f"https://github.com/{REPO}/tree/main/papers/focus/dexterous-retargeting-contact"
    ),
    **{name: f"https://raw.githubusercontent.com/{REPO}/main/{name}" for name in FILES},
}
MIME = {".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml"}
RESOURCE = re.compile(r'\b(src|href)="(assets/[\w.-]+|data/[\w.-]+|dexterous-retargeting-contact\.html)"')

# Inline data is inert base64, never interpolated into executable JavaScript.
# The app consumes each response once, in order, to limit peak memory usage.
LOADER = """<script>
window.readCatalogFile = async function (url) {
  const node = document.getElementById("offline-" + url);
  if (!node) throw new Error("Missing catalog file: " + url);
  if (typeof DecompressionStream === "undefined") {
    throw new Error("Open in a browser with gzip support. 请使用支持 DecompressionStream 的浏览器。");
  }
  return {
    ok: true, status: 200,
    async json() {
      let bytes;
      if (Uint8Array.fromBase64) {
        bytes = Uint8Array.fromBase64(node.textContent);
      } else {
        const binary = atob(node.textContent);
        bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      }
      node.remove();
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
      return new Response(stream).json();
    }
  };
};
</script>"""


def encode(data: bytes) -> str:
    return base64.b64encode(data).decode("ascii")


def bundle(root: Path) -> str:
    """Use the same ordered, deferred scripts as index.html, without file:// requests."""
    def resource(match: re.Match) -> str:
        attr, path = match.groups()
        if path in EXTERNAL:
            url = EXTERNAL[path]
        else:
            asset = root / path
            url = f"data:{MIME[asset.suffix]};charset=utf-8;base64,{encode(asset.read_bytes())}"
        return f'{attr}="{url}"'

    page = (root / "index.html").read_text(encoding="utf-8")
    if page.count("</body>") != 1 or "readCatalogFile" not in (root / "assets/app.js").read_text(encoding="utf-8"):
        raise ValueError("The workbench must include a body and support readCatalogFile")
    page = RESOURCE.sub(resource, page)
    chunks = []
    for name in FILES:
        payload = gzip.compress((root / name).read_bytes(), compresslevel=6, mtime=0)
        chunks.append(f'<script type="application/octet-stream" id="offline-{name}">{encode(payload)}</script>')
    return page.replace("</body>", "\n".join([*chunks, LOADER, "</body>"]))


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "dist/Embodied-AI-Papers.html")
    args = parser.parse_args()
    output = args.output.expanduser().resolve()
    if output.suffix.lower() != ".html" or output in ROOT.glob("*.html"):
        parser.error("Choose a separate .html file outside the source entry points.")
    content = bundle(ROOT)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(content, encoding="utf-8")
    print(f"{output} ({output.stat().st_size / 1024**2:.1f} MiB)")


if __name__ == "__main__":
    main()
