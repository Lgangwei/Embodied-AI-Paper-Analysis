"""Check the standalone HTML without rebuilding the full snapshot in every test."""
import base64
import gzip
import json
from pathlib import Path
import re
import shutil
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import build_offline


class OfflineTests(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        shutil.copy(ROOT / "index.html", self.root)
        shutil.copytree(ROOT / "assets", self.root / "assets")
        (self.root / "data").mkdir()
        for name in build_offline.FILES:
            record = {"file": name, "title": "论文 </script><script>alert(42)</script>"}
            (self.root / name).write_text(json.dumps(record, ensure_ascii=False), encoding="utf-8")

    def test_catalog_bytes_are_inert_and_round_trip(self):
        html = build_offline.bundle(self.root)
        self.assertNotIn("alert(42)", html)
        self.assertEqual(html, build_offline.bundle(self.root))
        self.assertIn("window.readCatalogFile", html)
        self.assertNotIn("window.fetch =", html)
        for name in build_offline.FILES:
            match = re.search(r'id="offline-' + re.escape(name) + r'">([^<]+)</script>', html)
            self.assertIsNotNone(match)
            data = gzip.decompress(base64.b64decode(match[1], validate=True))
            self.assertEqual(data, (self.root / name).read_bytes())

    def test_local_dependencies_are_embedded_in_original_order(self):
        html = build_offline.bundle(self.root)
        original = (self.root / "index.html").read_text(encoding="utf-8")
        paths = re.findall(r'(?:src|href)="(assets/[^"]+)"', original)
        encoded = re.findall(r'(?:src|href)="data:[^"]+;base64,([^"]+)"', html)
        self.assertEqual([base64.b64decode(value) for value in encoded],
                         [(self.root / path).read_bytes() for path in paths])
        self.assertIn('href="#research-workbench"', html)
        self.assertIn("tree/main/papers/focus/dexterous-retargeting-contact", html)
        for url in re.findall(r'(?:src|href)="([^"]+)"', html):
            self.assertTrue(url.startswith(("https://", "data:", "mailto:", "#", "?")), url[:120])
