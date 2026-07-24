from __future__ import annotations

from pathlib import Path
import sys
import tempfile
import unittest


SCRIPTS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SCRIPTS))

import validate  # noqa: E402


class CountryMappingTests(unittest.TestCase):
    def test_2022_country_names_are_mapped(self) -> None:
        self.assertEqual(validate.COUNTRY_CODES["Austria"], "AT")
        self.assertEqual(validate.COUNTRY_CODES["Denmark"], "DK")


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


if __name__ == "__main__":
    unittest.main()
