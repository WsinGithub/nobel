"""Validate normalized Nobel entity files without third-party dependencies."""

from __future__ import annotations

import json
from fractions import Fraction
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "data"
SCHEMA_DIR = ROOT / "schemas"
SCHEMA_VERSION = "0.2.0"

ENTITY_FOLDERS = {
    "claim": "claims",
    "contribution": "contributions",
    "event": "events",
    "institution": "institutions",
    "laureate": "laureates",
    "place": "places",
    "prize": "prizes",
    "source": "sources",
    "work": "works",
}


def load_json(path: Path) -> dict:
    with path.open("r", encoding="utf-8") as handle:
        value = json.load(handle)
    if not isinstance(value, dict):
        raise TypeError(f"{path.relative_to(ROOT)} must contain a JSON object")
    return value


def load_schema(entity_type: str) -> dict:
    return load_json(SCHEMA_DIR / f"{entity_type}.schema.json")


def iter_entity_references(value: object, path: str = "$"):
    if isinstance(value, dict):
        for key, child in value.items():
            child_path = f"{path}.{key}"
            if key in {"external_ids", "record_id"}:
                continue
            if key.endswith("_id") and isinstance(child, str):
                yield child_path, child
            elif key.endswith("_ids") and isinstance(child, list):
                for index, entity_id in enumerate(child):
                    if isinstance(entity_id, str):
                        yield f"{child_path}[{index}]", entity_id
            else:
                yield from iter_entity_references(child, child_path)
    elif isinstance(value, list):
        for index, child in enumerate(value):
            yield from iter_entity_references(child, f"{path}[{index}]")


def require_backlink(
    entities: dict[str, dict],
    target_id: str,
    backlink_field: str,
    expected_id: str,
    context: str,
) -> None:
    target = entities[target_id]
    if expected_id not in target.get(backlink_field, []):
        raise ValueError(
            f"missing backlink: {context} expects {target_id}.{backlink_field} "
            f"to include {expected_id}"
        )


def check_prize(prize: dict, entities: dict[str, dict]) -> int:
    awards = prize["laureate_awards"]
    if prize["award_status"] == "awarded":
        share_total = sum((Fraction(award["share"]) for award in awards), Fraction(0, 1))
        if share_total != 1:
            raise ValueError(f"{prize['id']} laureate shares sum to {share_total}, not 1")

    related_contributions = {
        contribution_id
        for award in awards
        for contribution_id in award["contribution_ids"]
    }
    if related_contributions != set(prize["contribution_ids"]):
        raise ValueError(
            f"{prize['id']} contribution_ids do not match the union of laureate award links"
        )

    backlink_count = 0
    for award in awards:
        require_backlink(
            entities,
            award["laureate_id"],
            "prize_ids",
            prize["id"],
            prize["id"],
        )
        backlink_count += 1
    for contribution_id in prize["contribution_ids"]:
        require_backlink(
            entities,
            contribution_id,
            "prize_ids",
            prize["id"],
            prize["id"],
        )
        backlink_count += 1
    return backlink_count


def check_contribution(contribution: dict, entities: dict[str, dict]) -> int:
    backlink_count = 0
    contribution_id = contribution["id"]

    for work_id in contribution["work_ids"]:
        work_links = entities[work_id]["contribution_links"]
        if contribution_id not in {link["contribution_id"] for link in work_links}:
            raise ValueError(f"{work_id} does not link back to {contribution_id}")
        backlink_count += 1

    for event_id in contribution["event_ids"]:
        require_backlink(
            entities,
            event_id,
            "contribution_ids",
            contribution_id,
            contribution_id,
        )
        backlink_count += 1

    for claim_id in contribution["claim_ids"]:
        if entities[claim_id]["subject_id"] != contribution_id:
            raise ValueError(f"{claim_id}.subject_id does not point back to {contribution_id}")
        backlink_count += 1

    return backlink_count


def main() -> None:
    entities: dict[str, dict] = {}
    entity_paths: dict[str, Path] = {}
    schemas = {entity_type: load_schema(entity_type) for entity_type in ENTITY_FOLDERS}

    for path in sorted(DATA_DIR.glob("**/*.json")):
        entity = load_json(path)
        entity_id = entity.get("id")
        entity_type = entity.get("type")

        if not isinstance(entity_id, str) or not entity_id:
            raise ValueError(f"{path.relative_to(ROOT)} has no valid id")
        if entity_id in entities:
            raise ValueError(
                f"duplicate entity id {entity_id}: "
                f"{entity_paths[entity_id].relative_to(ROOT)} and {path.relative_to(ROOT)}"
            )
        if entity_type not in ENTITY_FOLDERS:
            raise ValueError(f"{path.relative_to(ROOT)} has unknown type {entity_type!r}")
        if path.parent.name != ENTITY_FOLDERS[entity_type]:
            raise ValueError(
                f"{path.relative_to(ROOT)} is in the wrong folder for type {entity_type}"
            )
        if entity.get("schema_version") != SCHEMA_VERSION:
            raise ValueError(f"{entity_id} must use schema_version {SCHEMA_VERSION}")

        schema = schemas[entity_type]
        missing = set(schema["required"]) - set(entity)
        unknown = set(entity) - set(schema["properties"])
        if missing:
            raise ValueError(f"{entity_id} is missing required fields: {sorted(missing)}")
        if schema.get("additionalProperties") is False and unknown:
            raise ValueError(f"{entity_id} has unknown top-level fields: {sorted(unknown)}")

        entities[entity_id] = entity
        entity_paths[entity_id] = path

    reference_count = 0
    for entity_id, entity in entities.items():
        for json_path, reference in iter_entity_references(entity):
            reference_count += 1
            if reference not in entities:
                raise KeyError(f"{entity_id} has unresolved reference {reference} at {json_path}")

    backlink_count = 0
    prize_count = 0
    for entity in entities.values():
        if entity["type"] == "prize":
            prize_count += 1
            backlink_count += check_prize(entity, entities)
        elif entity["type"] == "contribution":
            backlink_count += check_contribution(entity, entities)

    print(
        f"Validated {len(entities)} entity files with {reference_count} local references, "
        f"{backlink_count} backlinks, and {prize_count} prize-share total."
    )


if __name__ == "__main__":
    main()
