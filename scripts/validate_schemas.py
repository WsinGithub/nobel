"""Validate nobel JSON Schemas and resolve every local reference."""

from __future__ import annotations

import json
from pathlib import Path
from urllib.parse import urldefrag, urljoin

try:
    from jsonschema import Draft202012Validator
except ModuleNotFoundError:  # Optional deeper validation.
    Draft202012Validator = None


SCHEMA_DIR = Path(__file__).resolve().parents[1] / "schemas"
PRIORITY_CONFIG = Path(__file__).resolve().parents[1] / "config" / "research-priorities.json"


def load_schemas() -> dict[str, dict]:
    schemas: dict[str, dict] = {}
    for path in sorted(SCHEMA_DIR.glob("*.schema.json")):
        with path.open("r", encoding="utf-8") as handle:
            schema = json.load(handle)
        if Draft202012Validator is not None:
            Draft202012Validator.check_schema(schema)
        schema_id = schema.get("$id")
        if not schema_id:
            raise ValueError(f"{path.name} has no $id")
        if schema_id in schemas:
            raise ValueError(f"duplicate $id: {schema_id}")
        schemas[schema_id] = schema
    return schemas


def iter_refs(value: object):
    if isinstance(value, dict):
        for key, child in value.items():
            if key == "$ref" and isinstance(child, str):
                yield child
            else:
                yield from iter_refs(child)
    elif isinstance(value, list):
        for child in value:
            yield from iter_refs(child)


def resolve_pointer(document: object, fragment: str) -> object:
    if not fragment:
        return document
    if not fragment.startswith("/"):
        raise ValueError(f"unsupported JSON pointer fragment: #{fragment}")
    current = document
    for raw_part in fragment[1:].split("/"):
        part = raw_part.replace("~1", "/").replace("~0", "~")
        if not isinstance(current, dict) or part not in current:
            raise KeyError(f"missing JSON pointer component: {part}")
        current = current[part]
    return current


def check_references(schemas: dict[str, dict]) -> int:
    reference_count = 0
    for base_id, schema in schemas.items():
        for reference in iter_refs(schema):
            reference_count += 1
            absolute = urljoin(base_id, reference)
            document_id, fragment = urldefrag(absolute)
            if document_id not in schemas:
                raise KeyError(f"unresolved schema document: {reference} from {base_id}")
            resolve_pointer(schemas[document_id], fragment)
    return reference_count


def check_priority_config(schemas: dict[str, dict]) -> int:
    with PRIORITY_CONFIG.open("r", encoding="utf-8") as handle:
        config = json.load(handle)

    if config.get("schema_version") != "0.2.0":
        raise ValueError("research priority config must use schema_version 0.2.0")

    levels = config.get("levels")
    if not isinstance(levels, list) or [level.get("code") for level in levels] != ["P0", "P1", "P2"]:
        raise ValueError("research priority levels must be ordered P0, P1, P2")

    known_entities = {
        schema_id.rsplit("/", 1)[-1].removesuffix(".schema.json")
        for schema_id in schemas
        if not schema_id.endswith("/common.schema.json")
    }
    expected_profiles = {"P0": "core-complete", "P1": "research-ready", "P2": "enriched"}
    requirement_count = 0
    for level in levels:
        code = level["code"]
        if level.get("completion_profile") != expected_profiles[code]:
            raise ValueError(f"incorrect completion profile for {code}")
        requirements = level.get("requirements")
        if not isinstance(requirements, list) or not requirements:
            raise ValueError(f"{code} must define at least one requirement")
        for requirement in requirements:
            requirement_count += 1
            if requirement.get("entity") not in known_entities:
                raise ValueError(f"unknown priority entity: {requirement.get('entity')}")
            for key in ("path", "scope"):
                if not isinstance(requirement.get(key), str) or not requirement[key]:
                    raise ValueError(f"invalid {key} in {code} requirement")
    return requirement_count


def main() -> None:
    schemas = load_schemas()
    reference_count = check_references(schemas)
    priority_count = check_priority_config(schemas)
    check_level = (
        "including Draft 2020-12 meta-schema checks"
        if Draft202012Validator is not None
        else "using dependency-free syntax and reference checks"
    )
    print(
        f"Validated {len(schemas)} schemas, {reference_count} references, "
        f"and {priority_count} priority requirements, "
        f"{check_level}."
    )


if __name__ == "__main__":
    main()
