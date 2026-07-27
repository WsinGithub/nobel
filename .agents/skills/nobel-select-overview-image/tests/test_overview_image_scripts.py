from __future__ import annotations

import copy
import io
import json
import sys
import tempfile
import unittest
from contextlib import redirect_stdout
from datetime import date
from pathlib import Path


SCRIPT_DIR = Path(__file__).resolve().parents[1] / "scripts"
sys.path.insert(0, str(SCRIPT_DIR))

import apply_overview_image as apply_image  # noqa: E402
import list_popular_images as list_images  # noqa: E402


POPULAR_HTML = """<!doctype html>
<article class="prize-content">
  <figure class="wp-block-image">
    <img src="https://www.nobelprize.org/images/academy-logo.jpg"
         alt="Logo The Royal Swedish Academy of Sciences" width="400" height="200">
  </figure>
  <figure class="wp-block-image">
    <picture>
      <source srcset="
        https://www.nobelprize.org/uploads/2026/hero-320x160.jpg 320w,
        https://www.nobelprize.org/uploads/2026/hero-1600x800.jpg 1600w">
      <img src="https://www.nobelprize.org/uploads/2026/hero-640x320.jpg"
           alt="A complete scientific overview" width="640" height="320">
    </picture>
    <figcaption>
      The whole awarded discovery.
      <span class="image-credits">© Artist/Nobel Prize Outreach</span>
    </figcaption>
  </figure>
  <figure class="related-post">
    <img src="https://www.nobelprize.org/uploads/2026/hero-800x400.jpg"
         alt="Duplicate rendition">
  </figure>
  <figure>
    <img src="https://images.example.test/not-official.jpg" alt="External image">
    <figcaption>External candidate</figcaption>
  </figure>
</article>
"""

PRESS_HTML = """<!doctype html>
<article>
  <figure>
    <img src="https://www.nobelprize.org/uploads/2026/press-diagram.png"
         alt="Press diagram" width="900" height="600">
    <figcaption>Press diagram. <span class="image-credits">© Nobel</span></figcaption>
  </figure>
</article>
"""

ILLUSTRATED_HTML = """<!doctype html>
<article>
  <p>
    <img src="https://www.nobelprize.org/uploads/2026/illustrated-overview.jpg"
         alt="Illustrated overview" width="1200" height="700">
  </p>
</article>
"""


def write_json(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


def make_repo(
    root: Path,
    *,
    existing_figure: bool = False,
    reference_existing_figure: bool = False,
) -> tuple[Path, Path]:
    prize_dir = root / "prizes" / "physics" / "2025"
    sources_dir = prize_dir / "sources"
    sources_dir.mkdir(parents=True)
    popular_path = sources_dir / "popular-information_2026-07-24.html"
    press_path = sources_dir / "press-release_2026-07-24.html"
    popular_path.write_text(POPULAR_HTML, encoding="utf-8")
    press_path.write_text(PRESS_HTML, encoding="utf-8")

    sources = [
        {
            "id": "press-release",
            "kind": "press-release",
            "representations": [
                {
                    "format": "html",
                    "url": "https://www.nobelprize.org/prizes/physics/2025/press-release/",
                    "path": "sources/press-release_2026-07-24.html",
                }
            ],
        },
        {
            "id": "popular-information",
            "kind": "popular-information",
            "representations": [
                {
                    "format": "html",
                    "url": "https://www.nobelprize.org/prizes/physics/2025/popular-information/",
                    "path": "sources/popular-information_2026-07-24.html",
                }
            ],
        },
    ]
    display: dict = {
        "label": "Test prize",
        "one_liner": "A test.",
        "sources": ["popular-information"],
    }
    if existing_figure:
        old_path = sources_dir / "old-overview_2026-07-23.jpg"
        old_path.write_bytes(b"\xff\xd8\xffold")
        display["figure"] = {
            "path": "sources/old-overview_2026-07-23.jpg",
            "source_id": "popular-information",
            "alt": "Old",
            "caption": "Old",
            "credit": "© Old",
        }
        if reference_existing_figure:
            sources.append(
                {
                    "id": "old-overview",
                    "kind": "figure",
                    "representations": [
                        {
                            "format": "jpg",
                            "url": "https://www.nobelprize.org/uploads/2026/old.jpg",
                            "path": "sources/old-overview_2026-07-23.jpg",
                        }
                    ],
                }
            )
    prize = {
        "id": "physics/2025",
        "year": 2025,
        "category": "physics",
        "sources": sources,
        "display": display,
    }
    prize_path = prize_dir / "prize.json"
    write_json(prize_path, prize)
    return prize_path, popular_path


def non_figure_content(prize: dict) -> dict:
    result = copy.deepcopy(prize)
    display = result.get("display")
    if isinstance(display, dict):
        display.pop("figure", None)
    return result


class ManifestTests(unittest.TestCase):
    def test_prize_manifest_includes_illustrated_information(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            prize_path, _ = make_repo(root)
            prize = json.loads(prize_path.read_text(encoding="utf-8"))
            illustrated_path = (
                prize_path.parent
                / "sources"
                / "illustrated-information_2026-07-24.html"
            )
            illustrated_path.write_text(ILLUSTRATED_HTML, encoding="utf-8")
            prize["sources"].append(
                {
                    "id": "illustrated-information",
                    "kind": "illustrated-information",
                    "representations": [
                        {
                            "format": "html",
                            "url": (
                                "https://www.nobelprize.org/prizes/physics/2025/"
                                "illustrated-information/"
                            ),
                            "path": (
                                "sources/"
                                "illustrated-information_2026-07-24.html"
                            ),
                        }
                    ],
                }
            )
            write_json(prize_path, prize)

            manifest = list_images.build_manifest("physics/2025", root)

            self.assertEqual(
                [document["source_id"] for document in manifest["documents"]],
                [
                    "popular-information",
                    "illustrated-information",
                    "press-release",
                ],
            )
            illustrated = next(
                item
                for item in manifest["candidates"]
                if item["source_id"] == "illustrated-information"
            )
            self.assertEqual(
                illustrated["url"],
                "https://www.nobelprize.org/uploads/2026/illustrated-overview.jpg",
            )
            self.assertFalse(illustrated["hard_reject"])

    def test_prize_manifest_orders_sources_selects_largest_and_deduplicates(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            _, popular_path = make_repo(root)

            first = list_images.build_manifest("physics/2025", root)
            second = list_images.build_manifest("physics/2025", root)

            self.assertEqual(first, second)
            self.assertEqual(first["target_kind"], "prize")
            self.assertEqual(
                [document["source_id"] for document in first["documents"]],
                ["popular-information", "press-release"],
            )
            hero = next(
                item
                for item in first["candidates"]
                if item["normalized_url"].endswith("/hero.jpg")
            )
            self.assertEqual(
                hero["url"],
                "https://www.nobelprize.org/uploads/2026/hero-1600x800.jpg",
            )
            self.assertEqual(hero["source_id"], "popular-information")
            self.assertEqual(hero["order_hint"], "01.01.002.01")
            self.assertEqual(hero["caption"], "The whole awarded discovery.")
            self.assertEqual(hero["credit"], "© Artist/Nobel Prize Outreach")
            self.assertEqual(len(hero["occurrences"]), 2)
            self.assertIn("duplicate_occurrences", hero["flags"])
            self.assertFalse(hero["hard_reject"])

            logo = next(
                item for item in first["candidates"] if "logo" in (item["url"] or "")
            )
            self.assertTrue(logo["hard_reject"])
            self.assertIn("logo_or_institution_mark", logo["rejection_reasons"])
            external = next(
                item
                for item in first["candidates"]
                if "example.test" in (item["url"] or "")
            )
            self.assertTrue(external["hard_reject"])
            self.assertIn(
                "not_official_nobel_https_url", external["rejection_reasons"]
            )
            self.assertNotIn("recommended_by_order", json.dumps(first))

            legacy = list_images.build_manifest(popular_path, root)
            self.assertEqual(legacy["target_kind"], "html-snapshot")
            self.assertEqual(legacy["prize_id"], "physics/2025")
            self.assertTrue(
                all(
                    item["source_id"] == "popular-information"
                    for item in legacy["candidates"]
                )
            )

    def test_cli_accepts_prize_id_and_contact_sheet_has_no_recommendation(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            make_repo(root)
            stdout = io.StringIO()
            with redirect_stdout(stdout):
                status = list_images.main(
                    [
                        "physics/2025",
                        "--repo-root",
                        str(root),
                        "--no-default-files",
                    ]
                )
            self.assertEqual(status, 0)
            output = json.loads(stdout.getvalue())
            self.assertEqual(output["prize_id"], "physics/2025")
            self.assertEqual(output["reviewable_count"], 2)
            self.assertNotIn("documents", output)

            manifest = list_images.build_manifest("physics/2025", root)
            contact_sheet = root / "sheet.html"
            list_images.write_contact_sheet(contact_sheet, manifest)
            content = contact_sheet.read_text(encoding="utf-8")
            self.assertIn("No candidate is automatically recommended", content)
            self.assertNotIn("recommended_by_order", content)


class ApplyTests(unittest.TestCase):
    def selected_candidate(self, manifest: dict) -> dict:
        return next(
            item
            for item in manifest["candidates"]
            if item["normalized_url"].endswith("/hero.jpg")
        )

    def decision_path(
        self, root: Path, candidate: dict, *, credit: str | None = None
    ) -> Path:
        decision = {
            "prize_id": "physics/2025",
            "candidate_id": candidate["candidate_id"],
            "alt": "A reviewed overview of the whole discovery.",
            "caption": "The whole discovery in one diagram.",
        }
        if credit is not None:
            decision["credit"] = credit
        path = root / "decision.json"
        write_json(path, decision)
        return path

    def test_first_figure_is_saved_by_magic_bytes_and_only_figure_changes(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            prize_path, _ = make_repo(root)
            before = json.loads(prize_path.read_text(encoding="utf-8"))
            manifest = list_images.build_manifest("physics/2025", root)
            candidate = self.selected_candidate(manifest)
            manifest_path = root / "manifest.json"
            write_json(manifest_path, manifest)
            decision_path = self.decision_path(root, candidate)

            result = apply_image.apply_decision(
                decision_path,
                manifest_path,
                root,
                downloader=lambda url: (
                    b"\x89PNG\r\n\x1a\npayload",
                    url,
                ),
                snapshot_date=date(2026, 7, 24),
            )

            self.assertEqual(result["extension"], ".png")
            self.assertRegex(
                result["path"],
                r"^sources/popular-information-overview-image-[a-f0-9]+_2026-07-24\.png$",
            )
            self.assertEqual(
                (prize_path.parent / result["path"]).read_bytes(),
                b"\x89PNG\r\n\x1a\npayload",
            )
            after = json.loads(prize_path.read_text(encoding="utf-8"))
            self.assertEqual(non_figure_content(before), non_figure_content(after))
            self.assertEqual(
                after["display"]["figure"],
                {
                    "path": result["path"],
                    "source_id": "popular-information",
                    "alt": "A reviewed overview of the whole discovery.",
                    "caption": "The whole discovery in one diagram.",
                    "credit": "© Artist/Nobel Prize Outreach",
                },
            )

    def test_existing_figure_is_rejected_before_download(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            prize_path, _ = make_repo(root, existing_figure=True)
            before_bytes = prize_path.read_bytes()
            manifest = list_images.build_manifest("physics/2025", root)
            candidate = self.selected_candidate(manifest)
            manifest_path = root / "manifest.json"
            write_json(manifest_path, manifest)
            decision_path = self.decision_path(root, candidate)
            downloads: list[str] = []

            with self.assertRaisesRegex(ValueError, "first display.figure addition"):
                apply_image.apply_decision(
                    decision_path,
                    manifest_path,
                    root,
                    downloader=lambda url: (
                        downloads.append(url) or b"\xff\xd8\xffpayload",
                        url,
                    ),
                    snapshot_date=date(2026, 7, 24),
                )

            self.assertEqual(downloads, [])
            self.assertEqual(prize_path.read_bytes(), before_bytes)
            self.assertTrue(
                (
                    prize_path.parent
                    / "sources"
                    / "old-overview_2026-07-23.jpg"
                ).is_file()
            )

    def test_missing_display_is_rejected_before_download(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            prize_path, _ = make_repo(root)
            prize = json.loads(prize_path.read_text(encoding="utf-8"))
            del prize["display"]
            write_json(prize_path, prize)
            manifest = list_images.build_manifest("physics/2025", root)
            candidate = self.selected_candidate(manifest)
            manifest_path = root / "manifest.json"
            write_json(manifest_path, manifest)
            decision_path = self.decision_path(root, candidate)

            with self.assertRaisesRegex(
                ValueError,
                "existing canonical display block",
            ):
                apply_image.apply_decision(
                    decision_path,
                    manifest_path,
                    root,
                    downloader=lambda url: self.fail("download should not run"),
                )

    def test_existing_figure_is_rejected_even_when_it_is_already_indexed(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            prize_path, _ = make_repo(
                root,
                existing_figure=True,
                reference_existing_figure=True,
            )
            manifest = list_images.build_manifest("physics/2025", root)
            candidate = self.selected_candidate(manifest)
            manifest_path = root / "manifest.json"
            write_json(manifest_path, manifest)
            decision_path = self.decision_path(root, candidate)

            before = prize_path.read_bytes()
            with self.assertRaisesRegex(ValueError, "first display.figure addition"):
                apply_image.apply_decision(
                    decision_path,
                    manifest_path,
                    root,
                    downloader=lambda url: self.fail("download should not run"),
                    snapshot_date=date(2026, 7, 24),
                )
            self.assertEqual(prize_path.read_bytes(), before)

    def test_stale_manifest_and_existing_snapshot_fail_without_deleting_files(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            _, popular_path = make_repo(root)
            manifest = list_images.build_manifest("physics/2025", root)
            candidate = self.selected_candidate(manifest)
            manifest_path = root / "manifest.json"
            write_json(manifest_path, manifest)
            decision_path = self.decision_path(root, candidate)
            popular_path.write_text(POPULAR_HTML + "\n<!-- changed -->", encoding="utf-8")

            with self.assertRaisesRegex(ValueError, "manifest is stale"):
                apply_image.apply_decision(
                    decision_path,
                    manifest_path,
                    root,
                    downloader=lambda url: self.fail("download should not run"),
                )

            existing = root / "already-there.jpg"
            existing.write_bytes(b"keep")
            with self.assertRaises(FileExistsError):
                apply_image.exclusive_write(existing, b"replace")
            self.assertEqual(existing.read_bytes(), b"keep")

    def test_missing_manifest_credit_requires_explicit_decision_credit(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            make_repo(root)
            manifest = list_images.build_manifest("physics/2025", root)
            candidate = self.selected_candidate(manifest)
            candidate["credit"] = ""
            candidate["flags"].append("missing_credit")
            manifest_path = root / "manifest.json"
            write_json(manifest_path, manifest)
            decision_path = self.decision_path(root, candidate)

            with self.assertRaisesRegex(ValueError, "provide decision field 'credit'"):
                apply_image.apply_decision(
                    decision_path,
                    manifest_path,
                    root,
                    downloader=lambda url: self.fail("download should not run"),
                )

            decision_path = self.decision_path(
                root, candidate, credit="© Explicit official credit"
            )
            with self.assertRaisesRegex(ValueError, "supported JPEG, PNG, or WebP"):
                apply_image.apply_decision(
                    decision_path,
                    manifest_path,
                    root,
                    downloader=lambda url: (b"GIF89apayload", url),
                    snapshot_date=date(2026, 7, 24),
                )


if __name__ == "__main__":
    unittest.main()
