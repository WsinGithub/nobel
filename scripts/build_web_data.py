"""Build the Web App read model from canonical prize records."""

from __future__ import annotations

import filecmp
import json
import shutil
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PRIZE_ROOT = ROOT / "prizes"
CLUSTER_PATH = ROOT / "config" / "topic-clusters.json"
OUTPUT_PATH = ROOT / "web" / "app" / "data" / "catalog.json"
PUBLIC_ASSET_ROOT = ROOT / "web" / "public" / "prize-assets"

CATEGORY_LABELS = {
    "physics": "Physics",
    "chemistry": "Chemistry",
    "medicine": "Physiology or Medicine",
    "economic-sciences": "Economic Sciences",
}


def load_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def unique(values):
    return list(dict.fromkeys(values))


def searchable_text(record: dict) -> str:
    values: list[str] = [
        record["title"],
        record["summary"]["statement"],
    ]
    display = record.get("display", {})
    values.extend(
        [
            display.get("label", ""),
            display.get("one_liner", ""),
            *display.get("tags", []),
        ]
    )
    for laureate in record["laureates"]:
        role = laureate.get("role", {})
        values.extend(
            [
                laureate["name"],
                laureate["motivation"],
                laureate["work"]["official_text"],
                role.get("summary", ""),
                *role.get("tags", []),
            ]
        )
    for contribution in record.get("contributions", []):
        values.append(contribution["title"])
        story = contribution.get("story", {})
        for key in ("question", "advance", "significance"):
            if key in story:
                values.append(story[key]["text"])
        for item in story.get("validation", []):
            values.append(item["text"])
    return "\n".join(values).casefold()


def source_view(source: dict) -> dict:
    return {
        "id": source["id"],
        "title": source.get("title"),
        "kind": source["kind"],
        "laureate_ids": source.get("laureate_ids", []),
        "representations": [
            {
                "format": representation["format"],
                "language": representation["language"],
                "url": representation["url"],
            }
            for representation in source["representations"]
        ],
    }


def display_view(record: dict) -> dict:
    display = record.get(
        "display",
        {
            "label": record["title"],
            "one_liner": record["summary"]["statement"],
        },
    )
    result = {
        "label": display["label"],
        "one_liner": display["one_liner"],
        "tags": display.get("tags", []),
    }
    figure = display.get("figure")
    if figure:
        source_path = (
            PRIZE_ROOT
            / record["category"]
            / str(record["year"])
            / figure["path"]
        )
        public_name = (
            f"{record['category']}-{record['year']}-{source_path.name}"
        )
        PUBLIC_ASSET_ROOT.mkdir(parents=True, exist_ok=True)
        public_path = PUBLIC_ASSET_ROOT / public_name
        if (
            not public_path.exists()
            or not filecmp.cmp(source_path, public_path, shallow=False)
        ):
            shutil.copyfile(source_path, public_path)
        result["figure"] = {
            "src": f"/prize-assets/{public_name}",
            "source_id": figure["source_id"],
            "alt": figure["alt"],
            "caption": figure.get("caption"),
            "credit": figure["credit"],
        }
    return result


def prize_view(record: dict) -> dict:
    motivations = unique(
        laureate["motivation"] for laureate in record["laureates"]
    )
    sources = [source_view(source) for source in record["sources"]]
    slides = [source for source in sources if source["kind"] == "lecture-slides"]
    return {
        "id": record["id"],
        "category": record["category"],
        "category_label": CATEGORY_LABELS[record["category"]],
        "year": record["year"],
        "title": record["title"],
        "display": display_view(record),
        "statement": record["summary"]["statement"],
        "motivations": motivations,
        "laureates": [
            {
                "id": laureate["id"],
                "name": laureate["name"],
                "share": laureate["share"],
                "motivation": laureate["motivation"],
                "born": laureate.get("born"),
                "died": laureate.get("died"),
                "approx_award_age": (
                    record["year"] - int(laureate["born"]["date"][:4])
                    if laureate.get("born")
                    else None
                ),
                "affiliations": laureate.get("affiliations_at_award", []),
                "work": laureate["work"]["official_text"],
                "role": (
                    {
                        "summary": laureate["role"]["summary"],
                        "tags": laureate["role"]["tags"],
                    }
                    if laureate.get("role")
                    else None
                ),
            }
            for laureate in record["laureates"]
        ],
        "contributions": record.get("contributions", []),
        "sources": sources,
        "slide_count": len(slides),
        "slides": slides,
    }


def prune_unused_public_assets(prizes: list[dict]) -> None:
    """Remove obsolete files from the derived, flat public asset directory."""
    if not PUBLIC_ASSET_ROOT.exists():
        return
    expected = {
        Path(prize["display"]["figure"]["src"]).name
        for prize in prizes
        if prize["display"].get("figure")
    }
    expected_parent = (ROOT / "web" / "public").resolve()
    if PUBLIC_ASSET_ROOT.resolve().parent != expected_parent:
        raise RuntimeError("Refusing to prune an unexpected public asset path.")
    for path in PUBLIC_ASSET_ROOT.iterdir():
        if path.is_file() and path.name not in expected:
            path.unlink()


def build_clusters(records: list[dict], prize_views: list[dict]) -> list[dict]:
    taxonomy = load_json(CLUSTER_PATH)["clusters"]
    text_by_id = {record["id"]: searchable_text(record) for record in records}
    title_by_id = {
        prize["id"]: prize["display"]["label"] for prize in prize_views
    }
    clusters = []
    for cluster in taxonomy:
        terms = [term.casefold() for term in cluster["terms"]]
        prize_ids = [
            prize_id
            for prize_id, text in text_by_id.items()
            if any(term in text for term in terms)
        ]
        children = []
        for child in cluster.get("children", []):
            aliases = [alias.casefold() for alias in child["aliases"]]
            child_prize_ids = [
                prize_id
                for prize_id, text in text_by_id.items()
                if any(alias in text for alias in aliases)
            ]
            children.append(
                {
                    **child,
                    "prize_ids": child_prize_ids,
                    "prize_count": len(child_prize_ids),
                }
            )
            prize_ids.extend(child_prize_ids)
        prize_ids = unique(prize_ids)
        clusters.append(
            {
                "id": cluster["id"],
                "label": cluster["label"],
                "kind": cluster["kind"],
                "description": cluster["description"],
                "prize_ids": prize_ids,
                "prize_count": len(prize_ids),
                "prize_titles": [title_by_id[prize_id] for prize_id in prize_ids],
                "children": children,
            }
        )
    return clusters


def build_rankings(prizes: list[dict]) -> dict:
    institution_people: dict[str, set[str]] = {}
    institution_prizes: dict[str, set[str]] = {}
    country_people: dict[str, set[str]] = {}
    country_prizes: dict[str, set[str]] = {}
    ages = []

    for prize in prizes:
        for laureate in prize["laureates"]:
            person_key = f"{prize['id']}::{laureate['id']}"
            if laureate["approx_award_age"] is not None:
                ages.append(
                    {
                        "prize_id": prize["id"],
                        "category": prize["category_label"],
                        "year": prize["year"],
                        "laureate": laureate["name"],
                        "age": laureate["approx_award_age"],
                    }
                )
            for affiliation in laureate["affiliations"]:
                organization = affiliation["organization"]
                institution_people.setdefault(organization, set()).add(person_key)
                institution_prizes.setdefault(organization, set()).add(prize["id"])
                country = affiliation.get("country")
                if country:
                    country_people.setdefault(country, set()).add(person_key)
                    country_prizes.setdefault(country, set()).add(prize["id"])

    institutions = sorted(
        [
            {
                "name": name,
                "laureate_affiliations": len(people),
                "prize_count": len(institution_prizes[name]),
            }
            for name, people in institution_people.items()
        ],
        key=lambda item: (-item["laureate_affiliations"], item["name"]),
    )
    countries = sorted(
        [
            {
                "code": code,
                "laureate_affiliations": len(people),
                "prize_count": len(country_prizes[code]),
            }
            for code, people in country_people.items()
        ],
        key=lambda item: (-item["laureate_affiliations"], item["code"]),
    )
    ages.sort(key=lambda item: (item["age"], item["year"], item["laureate"]))
    return {
        "institutions": institutions,
        "countries": countries,
        "youngest": ages[:8],
        "oldest": list(reversed(ages[-8:])),
        "age_method": "Approximate age = prize year − birth year.",
    }


def main() -> None:
    record_paths = sorted(PRIZE_ROOT.glob("*/*/prize.json"))
    records = [load_json(path) for path in record_paths]
    prizes = sorted(
        [prize_view(record) for record in records],
        key=lambda prize: (-prize["year"], prize["category"]),
    )
    prune_unused_public_assets(prizes)
    sources = [source for prize in prizes for source in prize["sources"]]
    laureates = [laureate for prize in prizes for laureate in prize["laureates"]]
    catalog = {
        "methodology": {
            "institution_count": (
                "Counts laureate–award affiliations. A laureate with multiple "
                "award-time affiliations contributes once to each institution."
            ),
            "country_count": (
                "Counts countries of award-time affiliations, not nationality "
                "or birthplace."
            ),
            "age": "Approximate age uses prize year minus birth year.",
            "clusters": (
                "Controlled vocabulary terms are matched against canonical "
                "Summary, Facts Work, motivations, and contribution text."
            ),
        },
        "stats": {
            "prizes": len(prizes),
            "laureates": len(laureates),
            "sources": len(sources),
            "p0_slides": sum(prize["slide_count"] for prize in prizes),
            "year_min": min(prize["year"] for prize in prizes),
            "year_max": max(prize["year"] for prize in prizes),
        },
        "categories": [
            {"id": category, "label": label}
            for category, label in CATEGORY_LABELS.items()
        ],
        "prizes": prizes,
        "rankings": build_rankings(prizes),
        "clusters": build_clusters(records, prizes),
    }
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    output = json.dumps(catalog, ensure_ascii=False, indent=2) + "\n"
    if (
        not OUTPUT_PATH.exists()
        or OUTPUT_PATH.read_text(encoding="utf-8") != output
    ):
        OUTPUT_PATH.write_text(output, encoding="utf-8")
    print(
        f"Wrote {OUTPUT_PATH.relative_to(ROOT)} with "
        f"{len(prizes)} prizes and {len(catalog['clusters'])} clusters."
    )


if __name__ == "__main__":
    main()
