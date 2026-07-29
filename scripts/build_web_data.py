"""Build the Web App read model from canonical prize records."""

from __future__ import annotations

import filecmp
import json
import shutil
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PRIZE_ROOT = ROOT / "prizes"
TAXONOMY_PATH = ROOT / "config" / "topic-taxonomy.json"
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


def display_view(record: dict, concept_tags: list[dict]) -> dict:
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
        "tags": concept_tags,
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


def prize_view(
    record: dict,
    concept_assignments: list[dict],
    concepts_by_id: dict[str, dict],
) -> dict:
    motivations = unique(
        laureate["motivation"] for laureate in record["laureates"]
    )
    sources = [source_view(source) for source in record["sources"]]
    slides = [source for source in sources if source["kind"] == "lecture-slides"]
    matched_concepts = [
        concepts_by_id[assignment["concept_id"]]
        for assignment in concept_assignments
    ]
    domain_concepts = sorted(
        (
            concept
            for concept in matched_concepts
            if concept["axis"] == "domain"
        ),
        key=lambda concept: (
            concept.get("fallback", False),
            -concept.get("priority", 0),
            concept["id"],
        ),
    )
    method_concepts = sorted(
        (
            concept
            for concept in matched_concepts
            if concept["axis"] == "method"
        ),
        key=lambda concept: (-concept.get("priority", 0), concept["id"]),
    )
    application_concepts = sorted(
        (
            concept
            for concept in matched_concepts
            if concept["axis"] == "application"
        ),
        key=lambda concept: (-concept.get("priority", 0), concept["id"]),
    )
    card_concepts = []
    if domain_concepts:
        card_concepts.append(("primary", domain_concepts[0]))
    if method_concepts:
        card_concepts.append(("supporting", method_concepts[0]))
    if application_concepts:
        card_concepts.append(("supporting", application_concepts[0]))
    concept_tags = [
        {
            "id": concept["id"],
            "label": concept["label_zh"],
            "label_en": concept["label"],
            "axis": concept["axis"],
            "role": role,
        }
        for role, concept in card_concepts
    ]
    return {
        "id": record["id"],
        "category": record["category"],
        "category_label": CATEGORY_LABELS[record["category"]],
        "year": record["year"],
        "title": record["title"],
        "display": display_view(record, concept_tags),
        "search_keywords": record.get("display", {}).get("tags", []),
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


def tag_contains_term(tag: str, term: str) -> bool:
    """Match a complete hyphen-delimited term inside a raw display tag."""
    tag_value = f"-{tag.casefold()}-"
    term_value = f"-{term.casefold().strip('-')}-"
    return term_value in tag_value


def concept_evidence(record: dict, concept: dict) -> list[dict]:
    categories = concept.get("categories")
    if categories and record["category"] not in categories:
        return []
    if concept.get("fallback"):
        return [{"kind": "category", "value": record["category"]}]

    raw_tags = record.get("display", {}).get("tags", [])
    rules = concept.get("match", {})
    exact_tags = {tag.casefold() for tag in rules.get("tags", [])}
    terms = [term.casefold() for term in rules.get("terms", [])]
    evidence = []
    for raw_tag in raw_tags:
        normalized = raw_tag.casefold()
        if normalized in exact_tags:
            evidence.append({"kind": "tag", "value": raw_tag})
            continue
        for term in terms:
            if tag_contains_term(normalized, term):
                evidence.append(
                    {
                        "kind": "term",
                        "value": raw_tag,
                        "term": term,
                    }
                )
                break
    return evidence


def assign_concepts(records: list[dict], taxonomy: dict) -> dict[str, list[dict]]:
    assignments: dict[str, list[dict]] = {}
    for record in records:
        prize_assignments = []
        for concept in taxonomy["concepts"]:
            evidence = concept_evidence(record, concept)
            if evidence:
                prize_assignments.append(
                    {
                        "concept_id": concept["id"],
                        "evidence": evidence,
                    }
                )
        assignments[record["id"]] = prize_assignments
    return assignments


def build_clusters(
    prize_views: list[dict],
    taxonomy: dict,
    assignments: dict[str, list[dict]],
) -> list[dict]:
    title_by_id = {
        prize["id"]: prize["display"]["label"] for prize in prize_views
    }
    prize_ids_by_concept: dict[str, list[str]] = {
        concept["id"]: [] for concept in taxonomy["concepts"]
    }
    for prize_id, prize_assignments in assignments.items():
        for assignment in prize_assignments:
            prize_ids_by_concept[assignment["concept_id"]].append(prize_id)

    non_fallback_ids = {
        concept["id"]
        for concept in taxonomy["concepts"]
        if not concept.get("fallback")
    }
    co_occurrence: dict[tuple[str, str], int] = {}
    for prize_assignments in assignments.values():
        concept_ids = sorted(
            {
                assignment["concept_id"]
                for assignment in prize_assignments
                if assignment["concept_id"] in non_fallback_ids
            }
        )
        for index, source_id in enumerate(concept_ids):
            for target_id in concept_ids[index + 1 :]:
                pair = (source_id, target_id)
                co_occurrence[pair] = co_occurrence.get(pair, 0) + 1

    concepts_by_id = {
        concept["id"]: concept for concept in taxonomy["concepts"]
    }
    clusters = []
    for concept in taxonomy["concepts"]:
        prize_ids = prize_ids_by_concept[concept["id"]]
        related = []
        if not concept.get("fallback"):
            for (source_id, target_id), shared_count in co_occurrence.items():
                if shared_count < 2 or concept["id"] not in (
                    source_id,
                    target_id,
                ):
                    continue
                related_id = (
                    target_id if source_id == concept["id"] else source_id
                )
                related_concept = concepts_by_id[related_id]
                related.append(
                    {
                        "id": related_id,
                        "label": related_concept["label_zh"],
                        "axis": related_concept["axis"],
                        "shared_prize_count": shared_count,
                        "relation": "co-occurrence",
                    }
                )
        related.sort(
            key=lambda item: (
                -item["shared_prize_count"],
                item["label"],
            )
        )
        clusters.append(
            {
                "id": concept["id"],
                "label": concept["label_zh"],
                "label_en": concept["label"],
                "axis": concept["axis"],
                "description": concept["description"],
                "fallback": concept.get("fallback", False),
                "prize_ids": prize_ids,
                "prize_count": len(prize_ids),
                "prize_titles": [title_by_id[prize_id] for prize_id in prize_ids],
                "related": related[:8],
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
    taxonomy = load_json(TAXONOMY_PATH)
    concepts_by_id = {
        concept["id"]: concept for concept in taxonomy["concepts"]
    }
    concept_assignments = assign_concepts(records, taxonomy)
    prizes = sorted(
        [
            prize_view(
                record,
                concept_assignments[record["id"]],
                concepts_by_id,
            )
            for record in records
        ],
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
                "Raw editorial tags are mapped to a reviewed, coarse-grained "
                "topic taxonomy. Co-occurrence links are derived separately "
                "and do not imply a semantic or causal relationship."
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
        "cluster_axes": taxonomy["axes"],
        "clusters": build_clusters(
            prizes,
            taxonomy,
            concept_assignments,
        ),
    }
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    output = json.dumps(catalog, ensure_ascii=False, indent=2) + "\n"
    if (
        not OUTPUT_PATH.exists()
        or OUTPUT_PATH.read_text(encoding="utf-8") != output
    ):
        temporary_output = OUTPUT_PATH.with_suffix(".json.tmp")
        temporary_output.write_text(output, encoding="utf-8")
        temporary_output.replace(OUTPUT_PATH)
    print(
        f"Wrote {OUTPUT_PATH.relative_to(ROOT)} with "
        f"{len(prizes)} prizes and {len(catalog['clusters'])} concepts."
    )


if __name__ == "__main__":
    main()
