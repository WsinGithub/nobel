"""Validate canonical prize records and their local official-source snapshots."""

from __future__ import annotations

import html
import json
import re
from datetime import datetime
from fractions import Fraction
from pathlib import Path
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]
PRIZE_ROOT = ROOT / "prizes"
SCHEMA_PATH = ROOT / "schemas" / "v0.4.1" / "prize.schema.json"
ROLE_TAG_PATH = ROOT / "config" / "role-tags.json"
COUNTRY_CODE_PATH = ROOT / "config" / "country-codes.json"
FORBIDDEN_LOCATION_KEYS = {"place", "city", "state"}
KNOWN_SOURCE_PRIORITIES = {
    "summary": "P0",
    "laureate-facts": "P0",
    "lecture-slides": "P0",
}


def load_country_codes() -> tuple[frozenset[str], dict[str, str]]:
    with COUNTRY_CODE_PATH.open(encoding="utf-8") as handle:
        document = json.load(handle)
    alpha2 = document.get("alpha2")
    aliases = document.get("nobel_labels")
    if not isinstance(alpha2, list) or not isinstance(aliases, dict):
        raise TypeError(f"{COUNTRY_CODE_PATH.relative_to(ROOT)} is malformed")
    if (
        len(alpha2) != len(set(alpha2))
        or any(
            not isinstance(code, str)
            or re.fullmatch(r"[A-Z]{2}", code) is None
            for code in alpha2
        )
    ):
        raise ValueError(
            f"{COUNTRY_CODE_PATH.relative_to(ROOT)} has invalid alpha-2 codes"
        )
    known_codes = frozenset(alpha2)
    invalid_aliases = {
        name: code
        for name, code in aliases.items()
        if not isinstance(name, str)
        or not name
        or not isinstance(code, str)
        or code not in known_codes
    }
    if invalid_aliases:
        raise ValueError(
            f"{COUNTRY_CODE_PATH.relative_to(ROOT)} has invalid aliases: "
            f"{invalid_aliases}"
        )
    return known_codes, dict(aliases)


ISO_ALPHA2_CODES, COUNTRY_CODES = load_country_codes()


class SchemaValidationError(ValueError):
    """Raised when a record does not conform to the repository JSON Schema."""


class UnsupportedSchemaError(SchemaValidationError):
    """Raised when the dependency-free validator sees an unknown schema feature."""


def load_json(path: Path) -> dict:
    with path.open("r", encoding="utf-8") as handle:
        value = json.load(handle)
    if not isinstance(value, dict):
        raise TypeError(f"{path.relative_to(ROOT)} must contain a JSON object")
    return value


def resolve_local_ref(root_schema: dict, reference: str) -> dict:
    if not reference.startswith("#/"):
        raise UnsupportedSchemaError(
            f"unsupported non-local schema reference {reference}"
        )
    value: object = root_schema
    for raw_part in reference[2:].split("/"):
        part = raw_part.replace("~1", "/").replace("~0", "~")
        if not isinstance(value, dict) or part not in value:
            raise UnsupportedSchemaError(f"unresolved schema reference {reference}")
        value = value[part]
    if not isinstance(value, dict):
        raise UnsupportedSchemaError(
            f"schema reference {reference} is not an object"
        )
    return value


def schema_type_matches(value: object, expected: str) -> bool:
    checks = {
        "object": lambda item: isinstance(item, dict),
        "array": lambda item: isinstance(item, list),
        "string": lambda item: isinstance(item, str),
        "integer": lambda item: isinstance(item, int) and not isinstance(item, bool),
        "number": lambda item: (
            isinstance(item, (int, float)) and not isinstance(item, bool)
        ),
        "boolean": lambda item: isinstance(item, bool),
        "null": lambda item: item is None,
    }
    if expected not in checks:
        raise UnsupportedSchemaError(f"unsupported schema type {expected}")
    return checks[expected](value)


def validate_json_schema(
    value: object,
    schema: dict,
    root_schema: dict,
    location: str = "$",
) -> None:
    """Validate the Draft 2020-12 subset used by the canonical schema.

    The repository deliberately keeps this dependency-free. Unsupported schema
    keywords fail explicitly when added to the canonical schema.
    """

    supported = {
        "$schema",
        "$id",
        "$defs",
        "$ref",
        "title",
        "type",
        "additionalProperties",
        "required",
        "properties",
        "const",
        "enum",
        "pattern",
        "format",
        "minLength",
        "minimum",
        "maximum",
        "minItems",
        "maxItems",
        "uniqueItems",
        "items",
        "allOf",
        "if",
        "then",
        "else",
    }
    unknown_keywords = set(schema) - supported
    if unknown_keywords:
        raise UnsupportedSchemaError(
            f"{location}: unsupported schema keywords {sorted(unknown_keywords)}"
        )

    if "$ref" in schema:
        validate_json_schema(
            value,
            resolve_local_ref(root_schema, schema["$ref"]),
            root_schema,
            location,
        )

    expected_type = schema.get("type")
    if expected_type is not None and not schema_type_matches(value, expected_type):
        raise SchemaValidationError(
            f"{location}: expected {expected_type}, got {type(value).__name__}"
        )
    if "const" in schema and value != schema["const"]:
        raise SchemaValidationError(
            f"{location}: expected constant {schema['const']!r}, got {value!r}"
        )
    if "enum" in schema and value not in schema["enum"]:
        raise SchemaValidationError(
            f"{location}: {value!r} is not one of {schema['enum']!r}"
        )

    if isinstance(value, dict):
        for key in schema.get("required", []):
            if key not in value:
                raise SchemaValidationError(f"{location}: missing required key {key!r}")
        properties = schema.get("properties", {})
        for key, child in value.items():
            if key in properties:
                validate_json_schema(
                    child,
                    properties[key],
                    root_schema,
                    f"{location}.{key}",
                )
            elif schema.get("additionalProperties") is False:
                raise SchemaValidationError(
                    f"{location}: additional property {key!r} is not allowed"
                )

    if isinstance(value, list):
        if len(value) < schema.get("minItems", 0):
            raise SchemaValidationError(f"{location}: array is too short")
        if "maxItems" in schema and len(value) > schema["maxItems"]:
            raise SchemaValidationError(f"{location}: array is too long")
        if schema.get("uniqueItems"):
            serialized = [
                json.dumps(item, ensure_ascii=False, sort_keys=True) for item in value
            ]
            if len(serialized) != len(set(serialized)):
                raise SchemaValidationError(f"{location}: array items are not unique")
        if "items" in schema:
            for index, child in enumerate(value):
                validate_json_schema(
                    child,
                    schema["items"],
                    root_schema,
                    f"{location}[{index}]",
                )

    if isinstance(value, str):
        if len(value) < schema.get("minLength", 0):
            raise SchemaValidationError(f"{location}: string is too short")
        if "pattern" in schema and not re.search(schema["pattern"], value):
            raise SchemaValidationError(
                f"{location}: {value!r} does not match {schema['pattern']!r}"
            )
        if schema.get("format") == "uri":
            parsed = urlsplit(value)
            if (
                not parsed.scheme
                or any(character.isspace() for character in value)
                or (parsed.scheme in {"http", "https"} and not parsed.netloc)
            ):
                raise SchemaValidationError(f"{location}: {value!r} is not a URI")

    if isinstance(value, (int, float)) and not isinstance(value, bool):
        if "minimum" in schema and value < schema["minimum"]:
            raise SchemaValidationError(f"{location}: value is below minimum")
        if "maximum" in schema and value > schema["maximum"]:
            raise SchemaValidationError(f"{location}: value is above maximum")

    for subschema in schema.get("allOf", []):
        validate_json_schema(value, subschema, root_schema, location)

    if "if" in schema:
        try:
            validate_json_schema(value, schema["if"], root_schema, location)
            condition_matches = True
        except UnsupportedSchemaError:
            raise
        except SchemaValidationError:
            condition_matches = False
        branch = "then" if condition_matches else "else"
        if branch in schema:
            validate_json_schema(value, schema[branch], root_schema, location)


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


def optional_fact(path: Path, pattern: str) -> str | None:
    source = path.read_text(encoding="utf-8")
    match = re.search(pattern, source, re.IGNORECASE | re.DOTALL)
    return clean_html(match.group(1)) if match else None


def parse_official_date(value: str, label: str, path: Path) -> str:
    if re.fullmatch(r"[0-9]{4}", value):
        return value
    try:
        return datetime.strptime(value, "%d %B %Y").date().isoformat()
    except ValueError as error:
        raise ValueError(
            f"unsupported {label} date {value!r} in {path.relative_to(ROOT)}"
        ) from error


def normalize_official_country_name(value: str) -> str:
    if "(now " in value and value.endswith(")"):
        return value.rsplit("(now ", 1)[1][:-1]
    if value.endswith(")") and "(" in value:
        parenthetical_country = value.rsplit("(", 1)[1][:-1]
        if parenthetical_country in COUNTRY_CODES:
            return parenthetical_country
    return value.rstrip(")")


def country_code_for(name: str, context: str) -> str:
    if name not in COUNTRY_CODES:
        raise ValueError(
            f"unmapped official country {name!r} in {context}; "
            f"add its ISO alpha-2 alias to "
            f"{COUNTRY_CODE_PATH.relative_to(ROOT)}"
        )
    return COUNTRY_CODES[name]


def parse_life_event(path: Path, css_class: str, label: str) -> dict | None:
    raw = optional_fact(path, rf'<p class="{css_class}">(.*?)</p>')
    if raw is None:
        return None
    prefix = f"{label}:"
    if not raw.startswith(prefix):
        raise ValueError(f"malformed {label} line in {path.relative_to(ROOT)}")
    parts = [part.strip() for part in raw[len(prefix) :].strip().split(",")]
    result = {"date": parse_official_date(parts[0], label, path)}
    if len(parts) > 1:
        country_name = normalize_official_country_name(parts[-1])
        if country_name != "N/A":
            result["country"] = country_code_for(
                country_name,
                str(path.relative_to(ROOT)),
            )
    return result


def extract_facts_snapshot(path: Path) -> dict:
    return {
        "name": extract_fact(
            path,
            r'<div class="content">\s*<p>\s*(.*?)<br>',
            "name",
        ),
        "born": parse_life_event(path, "born-date", "Born"),
        "died": parse_life_event(path, "dead-date", "Died"),
        "affiliations": optional_fact(
            path,
            r"Affiliation at the time of the award:\s*(.*?)</p>",
        ),
        "motivation": extract_fact(
            path,
            r"Prize motivation:\s*(.*?)</p>",
            "motivation",
        ).strip('“”"'),
        "share": extract_fact(
            path,
            r"Prize share:\s*(.*?)</p>",
            "share",
        ),
        "work": extract_fact(
            path,
            r'<div class="description border-top">\s*<h3>\s*Work\s*</h3>'
            r"\s*<p>\s*(.*?)\s*</p>\s*</div>",
            "Work",
        ),
    }


def extract_lecture_title(path: Path) -> str:
    source = path.read_text(encoding="utf-8")
    patterns = (
        r'<h2 class="wp-block-heading">(.*?)</h2>',
        (
            r'<div\b(?=[^>]*\bclass=["\'][^"\']*'
            r"\bqbank-video-title\b[^\"\']*[\"\'])[^>]*>(.*?)</div>"
        ),
        (
            r'<select\b(?=[^>]*\bname=["\']Go to laureate page["\'])'
            r"[^>]*>.*?</select>.*?<h2\b[^>]*>(.*?)</h2>"
        ),
    )
    for pattern in patterns:
        match = re.search(pattern, source, re.IGNORECASE | re.DOTALL)
        if match:
            return clean_html(match.group(1))
    pre_match = re.search(r"<pre\b[^>]*>(.*?)</pre>", source, re.IGNORECASE | re.DOTALL)
    if pre_match:
        pre_text = html.unescape(re.sub(r"<[^>]+>", " ", pre_match.group(1)))
        lines = [
            clean_html(line)
            for line in pre_text.splitlines()
            if clean_html(line)
        ]
        for index in range(len(lines) - 2, -1, -1):
            if lines[index].casefold() == "nobel prize lecture":
                return lines[index + 1]
    raise ValueError(f"lecture title not found in {path.relative_to(ROOT)}")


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


def local_representation(
    prize_dir: Path,
    source: dict,
    source_format: str,
    language: str = "en",
    required: bool = True,
) -> Path | None:
    matches = [
        representation
        for representation in source["representations"]
        if representation["format"] == source_format
        and representation["language"] == language
        and "path" in representation
    ]
    if not matches:
        if required:
            raise ValueError(
                f"{source['id']} has no local {language} {source_format} representation"
            )
        return None
    if len(matches) > 1:
        raise ValueError(
            f"{source['id']} has ambiguous local {language} {source_format} representations"
        )
    path = (prize_dir / matches[0]["path"]).resolve()
    try:
        path.relative_to(prize_dir.resolve())
    except ValueError as error:
        raise ValueError(f"{source['id']} path escapes its prize directory") from error
    if not path.is_file():
        raise FileNotFoundError(
            f"{source['id']} points to missing {path.relative_to(ROOT)}"
        )
    return path


def validate_local_file(path: Path, source_format: str, source_id_value: str) -> None:
    suffixes = {"html": ".html", "pdf": ".pdf"}
    expected_suffix = suffixes.get(source_format)
    if expected_suffix and path.suffix.lower() != expected_suffix:
        raise ValueError(
            f"{source_id_value} {source_format} path has suffix {path.suffix!r}"
        )
    if source_format == "pdf" and path.read_bytes()[:5] != b"%PDF-":
        raise ValueError(f"{source_id_value} local PDF has no PDF signature")
    if source_format == "html":
        prefix = path.read_text(encoding="utf-8")[:4096].lower()
        if "<html" not in prefix and "<!doctype html" not in prefix:
            raise ValueError(f"{source_id_value} local HTML has no HTML document marker")


def validate_affiliations(laureate: dict, official_text: str | None) -> None:
    stored = laureate.get("affiliations_at_award", [])
    official = (
        [
            item.strip()
            for item in official_text.split(";")
            # Some historical Facts pages provide only a location, rendered
            # as ", City, State, Country", with no institution to index.
            if item.strip() and not item.strip().startswith(",")
        ]
        if official_text is not None
        else []
    )
    if len(stored) != len(official):
        raise ValueError(
            f"{laureate['id']} affiliation count differs from Facts snapshot"
        )
    for index, (affiliation, snapshot) in enumerate(zip(stored, official)):
        organization = affiliation["organization"]
        if not snapshot.startswith(organization):
            raise ValueError(
                f"{laureate['id']} affiliation {index} organization differs "
                "from Facts snapshot"
            )
        remainder = snapshot[len(organization) :]
        if remainder and not remainder.startswith(","):
            raise ValueError(
                f"{laureate['id']} affiliation {index} organization is only "
                "a partial prefix of the official name"
            )
        if not remainder.strip(" ,"):
            if "country" in affiliation:
                raise ValueError(
                    f"{laureate['id']} affiliation {index} has an inferred country"
                )
            continue
        country_name = normalize_official_country_name(
            snapshot.rsplit(",", 1)[-1].strip()
        )
        country_code = country_code_for(
            country_name,
            f"{laureate['id']} affiliation {index}",
        )
        if affiliation.get("country") != country_code:
            raise ValueError(
                f"{laureate['id']} affiliation {index} country differs "
                "from Facts snapshot"
            )


def validate_record(
    path: Path,
    schema: dict,
    allowed_role_tags: set[str],
) -> tuple[int, int, int, int]:
    record = load_json(path)
    try:
        validate_json_schema(record, schema, schema)
    except SchemaValidationError as error:
        raise SchemaValidationError(f"{path.relative_to(ROOT)}: {error}") from error

    prize_dir = path.parent
    category, year = prize_dir.parent.name, prize_dir.name
    expected_id = f"{category}/{year}"
    if record["id"] != expected_id:
        raise ValueError(f"{path.relative_to(ROOT)} id is not {expected_id}")
    if record["category"] != category or record["year"] != int(year):
        raise ValueError(f"{path.relative_to(ROOT)} disagrees with its folder")

    forbidden = FORBIDDEN_LOCATION_KEYS.intersection(iter_keys(record))
    if forbidden:
        raise ValueError(
            f"{path.relative_to(ROOT)} contains forbidden location keys: "
            f"{sorted(forbidden)}"
        )

    source_ids = [source["id"] for source in record["sources"]]
    if len(source_ids) != len(set(source_ids)):
        raise ValueError(f"{expected_id} has duplicate source ids")
    sources = {source["id"]: source for source in record["sources"]}
    laureate_ids = [laureate["id"] for laureate in record["laureates"]]
    if len(laureate_ids) != len(set(laureate_ids)):
        raise ValueError(f"{expected_id} has duplicate laureate ids")
    known_laureates = set(laureate_ids)
    for laureate in record["laureates"]:
        country_fields = []
        for event in ("born", "died"):
            country = laureate.get(event, {}).get("country")
            if country:
                country_fields.append((event, country))
        country_fields.extend(
            ("affiliation", affiliation["country"])
            for affiliation in laureate.get("affiliations_at_award", [])
            if "country" in affiliation
        )
        for field, country in country_fields:
            if country not in ISO_ALPHA2_CODES:
                raise ValueError(
                    f"{laureate['id']} {field} uses unknown ISO alpha-2 "
                    f"country code {country!r}"
                )

    summary_sources = [
        source for source in record["sources"] if source["kind"] == "summary"
    ]
    if len(summary_sources) != 1:
        raise ValueError(f"{expected_id} must have exactly one summary source")

    indexed_local_files: set[Path] = set()
    representation_count = 0
    for source in record["sources"]:
        expected_priority = KNOWN_SOURCE_PRIORITIES.get(source["kind"])
        if expected_priority and source["priority"] != expected_priority:
            raise ValueError(
                f"{expected_id} source {source['id']} must be {expected_priority}"
            )
        if source["priority"] == "P0" and source["kind"] not in KNOWN_SOURCE_PRIORITIES:
            raise ValueError(
                f"{expected_id} source {source['id']} cannot be P0; "
                "P0 is reserved for Summary, Facts, and lecture slides"
            )
        unknown = set(source.get("laureate_ids", [])) - known_laureates
        if unknown:
            raise KeyError(
                f"{expected_id} source {source['id']} has unknown laureates: "
                f"{sorted(unknown)}"
            )
        representation_keys = [
            (item["format"], item["language"]) for item in source["representations"]
        ]
        if len(representation_keys) != len(set(representation_keys)):
            raise ValueError(
                f"{expected_id} source {source['id']} has ambiguous format/language "
                "representations"
            )
        formats = {item["format"] for item in source["representations"]}
        if source["kind"] == "nobel-lecture" and formats != {"html"}:
            raise ValueError(
                f"{expected_id} lecture {source['id']} must only describe its "
                "official HTML page; classify slides or transcripts separately"
            )
        if source["kind"] == "lecture-slides" and formats != {"pdf"}:
            raise ValueError(
                f"{expected_id} slides {source['id']} must use PDF representations"
            )
        if source["kind"] == "lecture-slides":
            local_representation(prize_dir, source, "pdf")
        for representation in source["representations"]:
            if "path" not in representation:
                continue
            local_path = (prize_dir / representation["path"]).resolve()
            try:
                local_path.relative_to(prize_dir.resolve())
            except ValueError as error:
                raise ValueError(
                    f"{source['id']} path escapes its prize directory"
                ) from error
            if not local_path.is_file():
                raise FileNotFoundError(
                    f"{source['id']} points to missing {local_path.relative_to(ROOT)}"
                )
            if local_path in indexed_local_files:
                raise ValueError(
                    f"{expected_id} indexes {local_path.relative_to(ROOT)} more than once"
                )
            validate_local_file(local_path, representation["format"], source["id"])
            indexed_local_files.add(local_path)
            representation_count += 1

    display_figure = record.get("display", {}).get("figure")
    if display_figure:
        figure_source_id = display_figure["source_id"]
        if figure_source_id not in sources:
            raise KeyError(
                f"{expected_id} display figure source {figure_source_id} is unresolved"
            )
        figure_path = (prize_dir / display_figure["path"]).resolve()
        try:
            figure_path.relative_to(prize_dir.resolve())
        except ValueError as error:
            raise ValueError(
                f"{expected_id} display figure path escapes its prize directory"
            ) from error
        if not figure_path.is_file():
            raise FileNotFoundError(
                f"{expected_id} display figure is missing "
                f"{figure_path.relative_to(ROOT)}"
            )
        if figure_path in indexed_local_files:
            raise ValueError(
                f"{expected_id} display figure duplicates an indexed representation"
            )
        signature = figure_path.read_bytes()[:12]
        suffix = figure_path.suffix.lower()
        valid_signature = (
            suffix in {".jpg", ".jpeg"}
            and signature[:2] == b"\xff\xd8"
            or suffix == ".png"
            and signature[:8] == b"\x89PNG\r\n\x1a\n"
            or suffix == ".webp"
            and signature[:4] == b"RIFF"
            and signature[8:12] == b"WEBP"
        )
        if not valid_signature:
            raise ValueError(
                f"{expected_id} display figure has an invalid image signature"
            )
        indexed_local_files.add(figure_path)
        representation_count += 1

    summary_source_id = record["summary"]["source_id"]
    if summary_source_id not in sources:
        raise KeyError(f"{expected_id} summary source is unresolved")
    summary_source = sources[summary_source_id]
    if summary_source is not summary_sources[0]:
        raise ValueError(f"{expected_id} summary references the wrong summary source")
    summary_path = local_representation(prize_dir, summary_source, "html")
    if extract_summary(summary_path) != record["summary"]["statement"]:
        raise ValueError(f"{expected_id} summary statement differs from snapshot")

    total_share = Fraction(0, 1)
    used_facts_sources: set[str] = set()
    for laureate in record["laureates"]:
        total_share += Fraction(laureate["share"])
        facts_source_id = laureate["facts_source_id"]
        if facts_source_id in used_facts_sources:
            raise ValueError(f"{expected_id} reuses Facts source {facts_source_id}")
        used_facts_sources.add(facts_source_id)
        if facts_source_id not in sources:
            raise KeyError(f"{laureate['id']} facts source is unresolved")
        facts_source = sources[facts_source_id]
        if (
            facts_source["kind"] != "laureate-facts"
            or facts_source.get("laureate_ids") != [laureate["id"]]
        ):
            raise ValueError(f"{facts_source_id} is not the matching P0 Facts source")
        facts_path = local_representation(prize_dir, facts_source, "html")
        snapshot = extract_facts_snapshot(facts_path)
        comparisons = {
            "name": laureate["name"],
            "born": laureate.get("born"),
            "died": laureate.get("died"),
            "motivation": laureate["motivation"],
            "share": laureate["share"],
            "work": laureate["work"]["official_text"],
        }
        for field, stored_value in comparisons.items():
            if snapshot[field] != stored_value:
                raise ValueError(
                    f"{laureate['id']} {field} differs from Facts snapshot"
                )
        validate_affiliations(laureate, snapshot["affiliations"])
        role = laureate.get("role")
        if role:
            unknown_role_tags = set(role["tags"]) - allowed_role_tags
            if unknown_role_tags:
                raise ValueError(
                    f"{laureate['id']} uses unknown role tags: "
                    f"{sorted(unknown_role_tags)}"
                )

    facts_source_ids = {
        source["id"]
        for source in record["sources"]
        if source["kind"] == "laureate-facts"
    }
    if facts_source_ids != used_facts_sources:
        raise ValueError(f"{expected_id} has unreferenced or missing Facts sources")
    if total_share != 1:
        raise ValueError(f"{expected_id} laureate shares sum to {total_share}, not 1")

    lecture_titles: dict[str, str] = {}
    lecture_sources_by_laureate: dict[str, str] = {}
    slide_sources_by_laureate: dict[str, str] = {}
    for source in record["sources"]:
        if source["kind"] not in {"nobel-lecture", "lecture-slides"}:
            continue
        laureate_id = source["laureate_ids"][0]
        target = (
            lecture_sources_by_laureate
            if source["kind"] == "nobel-lecture"
            else slide_sources_by_laureate
        )
        if laureate_id in target:
            raise ValueError(
                f"{expected_id} has multiple {source['kind']} sources for {laureate_id}"
            )
        target[laureate_id] = source["id"]
        if source["kind"] == "nobel-lecture":
            lecture_path = local_representation(
                prize_dir,
                source,
                "html",
                required=False,
            )
            if lecture_path and extract_lecture_title(lecture_path) != source["title"]:
                raise ValueError(
                    f"{expected_id} lecture {source['id']} title differs from snapshot"
                )
            lecture_titles[laureate_id] = source["title"]

    for laureate_id, slides_source_id in slide_sources_by_laureate.items():
        slides = sources[slides_source_id]
        if laureate_id not in lecture_titles:
            raise ValueError(
                f"{expected_id} slides {slides_source_id} have no lecture source"
            )
        if slides["title"] != lecture_titles[laureate_id]:
            raise ValueError(
                f"{expected_id} slides {slides_source_id} do not match "
                "the laureate lecture title"
            )

    contribution_ids = [
        contribution["id"]
        for contribution in record.get("contributions", [])
        if "id" in contribution
    ]
    if len(contribution_ids) != len(set(contribution_ids)):
        raise ValueError(f"{expected_id} has duplicate optional contribution ids")
    contribution_titles = [
        contribution["title"] for contribution in record.get("contributions", [])
    ]
    if len(contribution_titles) != len(set(contribution_titles)):
        raise ValueError(f"{expected_id} has duplicate contribution titles")
    for contribution in record.get("contributions", []):
        unknown = set(contribution["laureate_ids"]) - known_laureates
        if unknown:
            raise KeyError(
                f"{expected_id} contribution has unknown laureates: {sorted(unknown)}"
            )

    for reference in iter_note_source_refs(record):
        if source_id(reference) not in sources:
            raise KeyError(f"{expected_id} has unresolved source reference {reference}")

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
        representation_count,
        len(slide_sources_by_laureate),
    )


def main() -> None:
    schema = load_json(SCHEMA_PATH)
    if schema.get("$schema") != "https://json-schema.org/draft/2020-12/schema":
        raise ValueError("v0.4.1 schema is not Draft 2020-12")
    role_tag_config = load_json(ROLE_TAG_PATH)
    role_tag_ids = [
        tag["id"]
        for dimension in role_tag_config["dimensions"]
        for tag in dimension["tags"]
    ]
    allowed_role_tags = set(role_tag_ids)
    if not allowed_role_tags:
        raise ValueError("role tag vocabulary is empty")
    if len(role_tag_ids) != len(allowed_role_tags):
        raise ValueError("role tag vocabulary contains duplicate ids")
    invalid_role_tag_ids = [
        tag_id
        for tag_id in role_tag_ids
        if not re.fullmatch(r"[a-z][a-z0-9-]*", tag_id)
    ]
    if invalid_role_tag_ids:
        raise ValueError(
            f"role tag vocabulary contains invalid ids: {invalid_role_tag_ids}"
        )

    records = sorted(PRIZE_ROOT.glob("*/*/prize.json"))
    if not records:
        raise ValueError("no prize records found")

    laureates = 0
    contributions = 0
    local_files = 0
    slide_decks = 0
    for path in records:
        (
            record_laureates,
            record_contributions,
            record_files,
            record_slides,
        ) = validate_record(
            path,
            schema,
            allowed_role_tags,
        )
        laureates += record_laureates
        contributions += record_contributions
        local_files += record_files
        slide_decks += record_slides
    print(
        f"Validated {len(records)} v0.4.1 prizes against JSON Schema: "
        f"{laureates} laureates, {contributions} optional contributions, and "
        f"{local_files} local source representations, including {slide_decks} "
        "P0 lecture slide decks. Complete official Summary and Facts fields, "
        "source relationships, priorities, file signatures, lecture titles, "
        "and local source inventory all match."
    )


if __name__ == "__main__":
    main()
