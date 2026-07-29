from __future__ import annotations

from pathlib import Path
import sys
import tempfile
import unittest


SCRIPTS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SCRIPTS))

import validate  # noqa: E402


class CountryMappingTests(unittest.TestCase):
    def test_country_reference_is_complete_and_current(self) -> None:
        self.assertEqual(len(validate.ISO_ALPHA2_CODES), 249)
        self.assertIn("IT", validate.ISO_ALPHA2_CODES)
        self.assertIn("LB", validate.ISO_ALPHA2_CODES)
        self.assertNotIn("XK", validate.ISO_ALPHA2_CODES)

    def test_known_nobel_country_names_are_mapped(self) -> None:
        self.assertEqual(validate.COUNTRY_CODES["Austria"], "AT")
        self.assertEqual(validate.COUNTRY_CODES["Azerbaijan"], "AZ")
        self.assertEqual(validate.COUNTRY_CODES["Brazil"], "BR")
        self.assertEqual(validate.COUNTRY_CODES["Croatia"], "HR")
        self.assertEqual(validate.COUNTRY_CODES["Denmark"], "DK")
        self.assertEqual(validate.COUNTRY_CODES["Italy"], "IT")
        self.assertEqual(validate.COUNTRY_CODES["Jamaica"], "JM")
        self.assertEqual(validate.COUNTRY_CODES["Lebanon"], "LB")
        self.assertEqual(validate.COUNTRY_CODES["Portugal"], "PT")

    def test_parenthetical_sovereign_country_is_normalized(self) -> None:
        self.assertEqual(
            validate.normalize_official_country_name(
                "Faroe Islands (Denmark)"
            ),
            "Denmark",
        )

    def test_every_saved_facts_snapshot_has_mapped_countries(self) -> None:
        facts_paths = sorted(
            validate.PRIZE_ROOT.glob("*/*/sources/*facts*.html")
        )
        self.assertGreater(len(facts_paths), 0)
        for path in facts_paths:
            with self.subTest(path=path.relative_to(validate.ROOT)):
                snapshot = validate.extract_facts_snapshot(path)
                record = validate.load_json(path.parents[1] / "prize.json")
                laureate = next(
                    (
                        candidate
                        for candidate in record["laureates"]
                        if candidate["name"] == snapshot["name"]
                    ),
                    None,
                )
                self.assertIsNotNone(laureate)
                validate.validate_affiliations(
                    laureate,
                    snapshot["affiliations"],
                )

    def test_locationless_collaboration_affiliation_is_valid(self) -> None:
        validate.validate_affiliations(
            {
                "id": "sample-laureate",
                "affiliations_at_award": [
                    {"organization": "LIGO/VIRGO Collaboration"},
                    {"organization": "Example University", "country": "US"},
                ],
            },
            "LIGO/VIRGO Collaboration, ; Example University, City, USA",
        )

    def test_affiliation_ending_in_a_city_does_not_infer_a_country(self) -> None:
        validate.validate_affiliations(
            {
                "id": "sample-laureate",
                "affiliations_at_award": [
                    {
                        "organization": (
                            "Example Institute, Field Station, Altenberg"
                        )
                    },
                    {"organization": "Example University", "country": "AT"},
                ],
            },
            (
                "Example Institute, Field Station, Altenberg; "
                "Example University, Vienna, Austria"
            ),
        )

    def test_life_event_omits_unavailable_country(self) -> None:
        with tempfile.TemporaryDirectory() as temp_dir:
            path = Path(temp_dir) / "facts.html"
            path.write_text(
                '<p class="dead-date">Died: 23 September 2018, Hong Kong, N/A</p>',
                encoding="utf-8",
            )
            self.assertEqual(
                validate.parse_life_event(path, "dead-date", "Died"),
                {"date": "2018-09-23"},
            )


class LectureTitleTests(unittest.TestCase):
    def extract(self, source: str) -> str:
        with tempfile.TemporaryDirectory() as temp_dir:
            path = Path(temp_dir) / "lecture.html"
            path.write_text(source, encoding="utf-8")
            return validate.extract_lecture_title(path)

    def test_extracts_legacy_heading(self) -> None:
        title = self.extract(
            '<h2 class="wp-block-heading">Legacy &amp; Lecture</h2>'
        )
        self.assertEqual(title, "Legacy & Lecture")

    def test_extracts_current_heading_after_laureate_navigation(self) -> None:
        title = self.extract(
            """
            <h2>Unrelated heading</h2>
            <select class="aside-navigation" name="Go to laureate page">
              <option>Summary</option>
            </select>
            <h2>Current lecture title</h2>
            """
        )
        self.assertEqual(title, "Current lecture title")

    def test_extracts_legacy_video_title(self) -> None:
        title = self.extract(
            '<div class="qbank-video-title">Incomplete Contracts and Control</div>'
        )
        self.assertEqual(title, "Incomplete Contracts and Control")


if __name__ == "__main__":
    unittest.main()
