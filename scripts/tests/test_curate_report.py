from __future__ import annotations

from pathlib import Path
import sys
import tempfile
import unittest


SCRIPTS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SCRIPTS))

import curate_report  # noqa: E402


def sample_report(*, difference_count: int = 0) -> dict:
    return {
        "prize_id": "physics/2025",
        "target": {"exists": True},
        "canonical": {"readable": True},
        "git_changes": {"target": [], "outside_target": [{"path": "docs/x"}]},
        "snapshot_changes": {
            "new": [],
            "modified_existing": [],
            "deleted_existing": [],
        },
        "p0_proposal": {"complete": True, "summary": {"statement": "exact"}},
        "canonical_differences": {
            "difference_count": difference_count,
            "matched_fields": 3,
            "fields": [
                {"path": "summary.statement", "status": "match"},
                {
                    "path": "laureates[x].work.official_text",
                    "status": "different",
                },
            ],
        },
        "validation": {"valid": True, "errors": []},
        "lecture_asset_candidates": [
            {
                "status": "indexed",
                "slide_likelihood": "high",
                "path": "slides.pdf",
            }
        ],
        "p1_coverage": {"available": True},
        "handoff_summary": {
            "status": "review-required",
            "outside_target_change_count": 1,
            "p0": {
                "proposal_complete": True,
                "matched_fields": 3,
                "canonical_differences": difference_count,
            },
            "lecture_assets": {
                "pdf_ppt_candidates": 1,
                "unindexed_high_likelihood": 0,
                "pages_without_candidates": [],
            },
            "attention": ["changes outside the target require separate review"],
        },
    }


class CompactReportTests(unittest.TestCase):
    def test_clean_target_omits_verbatim_payloads(self) -> None:
        compact = curate_report.compact_report(sample_report())
        self.assertFalse(compact["details_included"])
        self.assertNotIn("p0_proposal", compact)
        self.assertEqual(compact["scope"]["outside_target_change_count"], 1)

    def test_actionable_difference_includes_only_nonmatching_fields(self) -> None:
        compact = curate_report.compact_report(
            sample_report(difference_count=1)
        )
        self.assertTrue(compact["details_included"])
        self.assertEqual(
            compact["canonical_differences"]["fields"],
            [
                {
                    "path": "laureates[x].work.official_text",
                    "status": "different",
                }
            ],
        )

    def test_unavailable_git_baseline_blocks_immutable_source_claim(self) -> None:
        handoff = curate_report.build_handoff_summary(
            {
                "baseline": "unavailable",
                "new": [],
                "modified_existing": [],
                "deleted_existing": [],
            },
            {"outside_target": []},
            {"complete": True},
            {"difference_count": 0, "matched_fields": 0},
            {"valid": True},
            [],
            {"pages_without_pdf_ppt_candidates": []},
            {"available": False},
        )
        self.assertEqual(handoff["status"], "blocked")
        self.assertIn(
            "source snapshot baseline is unavailable",
            handoff["attention"][0],
        )


class OfficialPageParserTests(unittest.TestCase):
    def test_extracts_identity_and_unique_facts_links(self) -> None:
        html = """
        <meta property="og:url"
              content="http://www.nobelprize.org/prizes/physics/2000/summary">
        <a href="https://www.nobelprize.org/prizes/physics/2000/a/facts/">A</a>
        <a href="https://www.nobelprize.org/prizes/physics/2000/a/facts/">A</a>
        <a href="https://www.nobelprize.org/prizes/physics/1999/b/facts/">B</a>
        """
        with tempfile.TemporaryDirectory() as temporary:
            path = Path(temporary) / "summary.html"
            path.write_text(html, encoding="utf-8")
            parsed = curate_report.parse_official_page(path)
        self.assertEqual(
            parsed.official_url,
            "https://www.nobelprize.org/prizes/physics/2000/summary/",
        )
        self.assertEqual(
            parsed.facts_urls,
            [
                "https://www.nobelprize.org/prizes/physics/2000/a/facts/"
            ],
        )

    def test_does_not_guess_affiliation_organization_boundaries(self) -> None:
        self.assertEqual(
            curate_report.parse_affiliations(
                "University of California, Berkeley, CA, USA"
            ),
            [],
        )

    def test_missing_facts_snapshot_is_reported(self) -> None:
        expected = [
            "https://www.nobelprize.org/prizes/physics/2000/a/facts/",
            "https://www.nobelprize.org/prizes/physics/2000/b/facts/",
        ]
        issue = curate_report.facts_inventory_ambiguity(
            expected,
            expected[:1],
        )
        self.assertIsNotNone(issue)
        self.assertIn("/b/facts/", issue)


if __name__ == "__main__":
    unittest.main()
