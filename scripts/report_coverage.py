"""Report canonical Nobel corpus coverage without treating optional fields as errors."""

from __future__ import annotations

import argparse
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PRIZE_ROOT = ROOT / "prizes"


def load_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def build_row(path: Path) -> dict:
    record = load_json(path)
    sources = record["sources"]
    kinds = [source["kind"] for source in sources]
    local_representations = sum(
        "path" in representation
        for source in sources
        for representation in source["representations"]
    )
    laureates = record["laureates"]
    return {
        "id": record["id"],
        "laureates": len(laureates),
        "roles": sum("role" in laureate for laureate in laureates),
        "display": "display" in record,
        "figure": bool(record.get("display", {}).get("figure")),
        "contributions": len(record.get("contributions", [])),
        "popular_information": "popular-information" in kinds,
        "scientific_background": "scientific-background" in kinds,
        "lecture_pages": kinds.count("nobel-lecture"),
        "lecture_slides": kinds.count("lecture-slides"),
        "logical_sources": len(sources),
        "local_representations": local_representations,
    }


def marker(value: bool) -> str:
    return "yes" if value else "-"


def print_markdown(rows: list[dict]) -> None:
    print(
        "| Prize | Laureates | Roles | Display | Figure | Contributions | "
        "Popular | Scientific | Lectures | Slides | Sources | Local files |"
    )
    print(
        "| --- | ---: | ---: | :---: | :---: | ---: | :---: | :---: | "
        "---: | ---: | ---: | ---: |"
    )
    for row in rows:
        print(
            f"| {row['id']} | {row['laureates']} | "
            f"{row['roles']}/{row['laureates']} | {marker(row['display'])} | "
            f"{marker(row['figure'])} | {row['contributions']} | "
            f"{marker(row['popular_information'])} | "
            f"{marker(row['scientific_background'])} | "
            f"{row['lecture_pages']} | {row['lecture_slides']} | "
            f"{row['logical_sources']} | {row['local_representations']} |"
        )

    print()
    print(
        "Totals: "
        f"{len(rows)} prizes; "
        f"{sum(row['laureates'] for row in rows)} laureates; "
        f"{sum(row['roles'] for row in rows)} role profiles; "
        f"{sum(row['figure'] for row in rows)} overview figures; "
        f"{sum(row['contributions'] for row in rows)} contributions; "
        f"{sum(row['lecture_slides'] for row in rows)} lecture slide decks; "
        f"{sum(row['logical_sources'] for row in rows)} logical sources; "
        f"{sum(row['local_representations'] for row in rows)} local representations."
    )
    print(
        "A hyphen denotes optional coverage that is not currently present; it is "
        "not a validation failure."
    )


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--json",
        action="store_true",
        help="Emit machine-readable JSON instead of a Markdown table.",
    )
    args = parser.parse_args()

    paths = sorted(PRIZE_ROOT.glob("*/*/prize.json"))
    if not paths:
        raise SystemExit("No canonical prize records found.")
    rows = [build_row(path) for path in paths]

    if args.json:
        print(json.dumps(rows, ensure_ascii=False, indent=2))
    else:
        print_markdown(rows)


if __name__ == "__main__":
    main()
