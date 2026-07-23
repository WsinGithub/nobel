"""Validate v0.4 prize records and their local official-source snapshots."""

from __future__ import annotations

import html
import json
import re
from fractions import Fraction
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PRIZE_ROOT = ROOT / "prizes"
SCHEMA_PATH = ROOT / "schemas" / "v0.4" / "prize.schema.json"
REQUIRED_ROOT_KEYS = {
    "schema",
    "id",
    "category",
    "year",
    "title",
    "summary",
    "laureates",
    "sources",
}
FORBIDDEN_LOCATION_KEYS = {"place", "city", "state"}


def load_json(path: Path) -> dict:
    with path.open("r", encoding="utf-8") as handle:
        value = json.load(handle)
    if not isinstance(value, dict):
        raise TypeError(f"{path.relative_to(ROOT)} must contain a JSON object")
    return value


def clean_html(value: str) -> str:
    value = re.sub(r"<br\s*/?>", "\n", value, flags=re.IGNORECASE)
    value = re.sub(r"<[^>]+>", " ", value)
    return " ".join(html.unescape(value).split())


def extract_summary(path: Path) -> str:
    source = path.read_text(encoding="utf-8")
    match = re.search(
        r'<meta\s+name="twitter:description"\s+content="(.*?)"',
        source,
        re.IGNORECASE | re.DOTALL,
    )
    if not match:
        raise ValueError(f"summary statement not found in {path.relative_to(ROOT)}")
    return html.unescape(match.group(1))


def extract_fact(path: Path, pattern: str, label: str) -> str:
    source = path.read_text(encoding="utf-8")
    match = re.search(pattern, source, re.IGNORECASE | re.DOTALL)
    if not match:
        raise ValueError(f"{label} not found in {path.relative_to(ROOT)}")
    return clean_html(match.group(1))


def extract_lecture_title(path: Path) -> str:
    source = path.read_text(encoding="utf-8")
    match = re.search(
        r'<h2 class="wp-block-heading">(.*?)</h2>',
        source,
        re.IGNORECASE | re.DOTALL,
    )
    if not match:
        raise ValueError(f"lecture title not found in {path.relative_to(ROOT)}")
    return clean_html(match.group(1))


def source_id(reference: str) -> str:
    return reference.split("#", 1)[0]


def iter_note_source_refs(value: object):
    if isinstance(value, dict):
        for key, child in value.items():
            if key == "sources" and isinstance(child, list):
                yield from (item for item in child if isinstance(item, str))
            else:
                yield from iter_note_source_refs(child)
    elif isinstance(value, list):
        for child in value:
            yield from iter_note_source_refs(child)


def iter_keys(value: object):
    if isinstance(value, dict):
        for key, child in value.items():
            yield key
            yield from iter_keys(child)
    elif isinstance(value, list):
        for child in value:
            yield from iter_keys(child)


def local_representation(prize_dir: Path, source: dict, source_format: str) -> Path:
    for representation in source["representations"]:
        if representation["format"] != source_format or "path" not in representation:
            continue
        path = (prize_dir / representation["path"]).resolve()
        try:
            path.relative_to(prize_dir.resolve())
        except ValueError as error:
            raise ValueError(
                f"{source['id']} path escapes its prize directory"
            ) from error
        if not path.is_file():
            raise FileNotFoundError(
                f"{source['id']} points to missing {path.relative_to(ROOT)}"
            )
        return path
    raise ValueError(f"{source['id']} has no local {source_format} representation")


def validate_shape(record: dict, path: Path) -> None:
    missing = REQUIRED_ROOT_KEYS - set(record)
    if missing:
        raise ValueError(f"{path.relative_to(ROOT)} missing keys: {sorted(missing)}")
    if record["schema"] != "nobel-prize/0.4":
        raise ValueError(f"{path.relative_to(ROOT)} has the wrong schema version")
    if not record["laureates"] or not record["sources"]:
        raise ValueError(f"{path.relative_to(ROOT)} must have laureates and sources")
    forbidden = FORBIDDEN_LOCATION_KEYS.intersection(iter_keys(record))
    if forbidden:
        raise ValueError(
            f"{path.relative_to(ROOT)} contains forbidden location keys: "
            f"{sorted(forbidden)}"
        )
    for key in ("born", "died"):
        for laureate in record["laureates"]:
            country = laureate.get(key, {}).get("country")
            if country is not None and not re.fullmatch(r"[A-Z]{2}", country):
                raise ValueError(f"{laureate['id']}.{key}.country is not ISO alpha-2")
    for laureate in record["laureates"]:
        for affiliation in laureate.get("affiliations_at_award", []):
            if not re.fullmatch(r"[A-Z]{2}", affiliation["country"]):
                raise ValueError(
                    f"{laureate['id']} affiliation country is not ISO alpha-2"
                )


def validate_record(path: Path) -> tuple[int, int, int]:
    record = load_json(path)
    validate_shape(record, path)
    prize_dir = path.parent
    category, year = prize_dir.parent.name, prize_dir.name
    expected_id = f"{category}/{year}"
    if record["id"] != expected_id:
        raise ValueError(f"{path.relative_to(ROOT)} id is not {expected_id}")
    if record["category"] != category or record["year"] != int(year):
        raise ValueError(f"{path.relative_to(ROOT)} disagrees with its folder")

    source_ids = [source["id"] for source in record["sources"]]
    if len(source_ids) != len(set(source_ids)):
        raise ValueError(f"{expected_id} has duplicate source ids")
    sources = {source["id"]: source for source in record["sources"]}
    laureate_ids = [laureate["id"] for laureate in record["laureates"]]
    if len(laureate_ids) != len(set(laureate_ids)):
        raise ValueError(f"{expected_id} has duplicate laureate ids")
    known_laureates = set(laureate_ids)
    for source in record["sources"]:
        unknown = set(source.get("laureate_ids", [])) - known_laureates
        if unknown:
            raise KeyError(
                f"{expected_id} source {source['id']} has unknown laureates: "
                f"{sorted(unknown)}"
            )

    summary_source_id = record["summary"]["source_id"]
    if summary_source_id not in sources:
        raise KeyError(f"{expected_id} summary source is unresolved")
    summary_source = sources[summary_source_id]
    if summary_source["kind"] != "summary" or summary_source["priority"] != "P0":
        raise ValueError(f"{expected_id} summary source must be P0 summary")
    summary_path = local_representation(prize_dir, summary_source, "html")
    if extract_summary(summary_path) != record["summary"]["statement"]:
        raise ValueError(f"{expected_id} summary statement differs from snapshot")

    total_share = Fraction(0, 1)
    for laureate in record["laureates"]:
        total_share += Fraction(laureate["share"])
        facts_source_id = laureate["facts_source_id"]
        if facts_source_id not in sources:
            raise KeyError(f"{laureate['id']} facts source is unresolved")
        facts_source = sources[facts_source_id]
        if (
            facts_source["kind"] != "laureate-facts"
            or facts_source["priority"] != "P0"
            or laureate["id"] not in facts_source.get("laureate_ids", [])
        ):
            raise ValueError(f"{facts_source_id} is not the matching P0 Facts source")
        facts_path = local_representation(prize_dir, facts_source, "html")
        snapshot_work = extract_fact(
            facts_path,
            r'<div class="description border-top">\s*<h3>\s*Work\s*</h3>'
            r"\s*<p>\s*(.*?)\s*</p>\s*</div>",
            "Work",
        )
        if snapshot_work != laureate["work"]["official_text"]:
            raise ValueError(f"{laureate['id']} Work differs from Facts snapshot")
        snapshot_motivation = extract_fact(
            facts_path,
            r"Prize motivation:\s*(.*?)</p>",
            "motivation",
        ).strip('“”"')
        if snapshot_motivation != laureate["motivation"]:
            raise ValueError(f"{laureate['id']} motivation differs from Facts snapshot")
        snapshot_share = extract_fact(
            facts_path,
            r"Prize share:\s*(.*?)</p>",
            "share",
        )
        if snapshot_share != laureate["share"]:
            raise ValueError(f"{laureate['id']} share differs from Facts snapshot")
    if total_share != 1:
        raise ValueError(f"{expected_id} laureate shares sum to {total_share}, not 1")

    lecture_titles: dict[str, str] = {}
    for source in record["sources"]:
        if source["kind"] != "nobel-lecture":
            continue
        if not source.get("title"):
            raise ValueError(f"{expected_id} lecture {source['id']} has no title")
        lecture_path = local_representation(prize_dir, source, "html")
        if extract_lecture_title(lecture_path) != source["title"]:
            raise ValueError(
                f"{expected_id} lecture {source['id']} title differs from snapshot"
            )
        for laureate_id in source.get("laureate_ids", []):
            lecture_titles[laureate_id] = source["title"]
    for source in record["sources"]:
        if source["kind"] != "lecture-slides":
            continue
        if not source.get("title"):
            raise ValueError(f"{expected_id} slides {source['id']} have no title")
        for laureate_id in source.get("laureate_ids", []):
            if lecture_titles.get(laureate_id) != source["title"]:
                raise ValueError(
                    f"{expected_id} slides {source['id']} do not match the "
                    "laureate lecture title"
                )

    contribution_ids = [
        contribution["id"]
        for contribution in record.get("contributions", [])
        if "id" in contribution
    ]
    if len(contribution_ids) != len(set(contribution_ids)):
        raise ValueError(f"{expected_id} has duplicate optional contribution ids")
    for contribution in record.get("contributions", []):
        unknown = set(contribution["laureate_ids"]) - known_laureates
        if unknown:
            raise KeyError(
                f"{expected_id} contribution has unknown laureates: {sorted(unknown)}"
            )

    for reference in iter_note_source_refs(record):
        if source_id(reference) not in sources:
            raise KeyError(f"{expected_id} has unresolved source reference {reference}")

    indexed_local_files: set[Path] = set()
    for source in record["sources"]:
        for representation in source["representations"]:
            if "path" not in representation:
                continue
            local_representation(prize_dir, source, representation["format"])
            local_path = (prize_dir / representation["path"]).resolve()
            if local_path in indexed_local_files:
                raise ValueError(
                    f"{expected_id} indexes {local_path.relative_to(ROOT)} more than once"
                )
            indexed_local_files.add(local_path)

    sources_dir = prize_dir / "sources"
    snapshot_files = {
        candidate.resolve()
        for candidate in sources_dir.rglob("*")
        if candidate.is_file()
    }
    orphan_files = snapshot_files - indexed_local_files
    if orphan_files:
        names = sorted(str(item.relative_to(prize_dir)) for item in orphan_files)
        raise ValueError(f"{expected_id} has unindexed source files: {names}")

    return (
        len(record["laureates"]),
        len(record.get("contributions", [])),
        len(indexed_local_files),
    )


def main() -> None:
    schema = load_json(SCHEMA_PATH)
    if schema.get("$schema") != "https://json-schema.org/draft/2020-12/schema":
        raise ValueError("v0.4 schema is not Draft 2020-12")

    records = sorted(PRIZE_ROOT.glob("*/*/prize.json"))
    if not records:
        raise ValueError("no prize records found")

    laureates = 0
    contributions = 0
    local_files = 0
    for path in records:
        record_laureates, record_contributions, record_files = validate_record(path)
        laureates += record_laureates
        contributions += record_contributions
        local_files += record_files
    print(
        f"Validated {len(records)} v0.4 prizes, {laureates} laureates, "
        f"{contributions} optional contributions, and {local_files} local source "
        "representations; Summary, motivation, share, and complete Work match "
        "their official snapshots; lecture titles and local source inventory "
        "also match."
    )


if __name__ == "__main__":
    main()
