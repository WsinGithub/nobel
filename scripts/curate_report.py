"""Build a read-only, prize-scoped curation report.

The report deliberately performs no network access and writes no files.  It
reuses the canonical validator's official HTML extractors so that a proposed
P0 value and repository validation cannot silently disagree about parsing.
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
import unicodedata
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit


# Importing the validator must not create scripts/__pycache__; read-only means
# read-only even in a fresh checkout.
sys.dont_write_bytecode = True

import validate as canonical_validate


ROOT = Path(__file__).resolve().parents[1]
PRIZE_ID_PATTERN = re.compile(
    r"^(physics|chemistry|medicine|economic-sciences)/([0-9]{4})$"
)
DATED_STEM_PATTERN = re.compile(r"_(?:19|20)[0-9]{2}-[0-9]{2}-[0-9]{2}$")
ASSET_FORMATS = {".pdf": "pdf", ".ppt": "ppt", ".pptx": "pptx"}
MISSING = object()


def normalize_official_url(value: str) -> str:
    """Normalize an official Nobel page URL for stable comparisons."""

    parsed = urlsplit(value.strip())
    host = (parsed.hostname or "").lower()
    if parsed.scheme not in {"http", "https"} or not (
        host == "nobelprize.org" or host.endswith(".nobelprize.org")
    ):
        raise ValueError(f"not an official NobelPrize.org URL: {value!r}")
    path = re.sub(r"/+", "/", parsed.path)
    if not path.endswith("/"):
        path += "/"
    return f"https://www.nobelprize.org{path}"


class OfficialPageParser(HTMLParser):
    """Collect official page identity and linked laureate Facts pages."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.official_url: str | None = None
        self.facts_urls: list[str] = []

    def handle_starttag(
        self,
        tag: str,
        attrs: list[tuple[str, str | None]],
    ) -> None:
        attributes = {key.lower(): value for key, value in attrs}
        if tag.lower() == "meta" and attributes.get("property") == "og:url":
            content = attributes.get("content")
            if content:
                self.official_url = normalize_official_url(content)
        if tag.lower() != "a":
            return
        href = attributes.get("href")
        if not href:
            return
        try:
            normalized = normalize_official_url(href)
        except ValueError:
            return
        if normalized.endswith("/facts/") and normalized not in self.facts_urls:
            self.facts_urls.append(normalized)


def parse_official_page(path: Path) -> OfficialPageParser:
    parser = OfficialPageParser()
    parser.feed(path.read_text(encoding="utf-8"))
    if parser.official_url is None:
        raise ValueError("official page has no valid og:url metadata")
    if parser.official_url.endswith("/summary/"):
        prize_prefix = parser.official_url[: -len("summary/")]
        parser.facts_urls = [
            url
            for url in parser.facts_urls
            if url.startswith(prize_prefix)
            and url[len(prize_prefix) :].count("/") == 2
        ]
    return parser


def relative_path(path: Path) -> str:
    """Return a stable repository-relative POSIX path."""

    return path.resolve().relative_to(ROOT.resolve()).as_posix()


def validate_prize_id(value: str) -> tuple[str, int]:
    match = PRIZE_ID_PATTERN.fullmatch(value)
    if not match:
        raise ValueError(
            "prize id must be category/year, where category is physics, "
            "chemistry, medicine, or economic-sciences"
        )
    year = int(match.group(2))
    if not 1901 <= year <= 2200:
        raise ValueError("prize year must be between 1901 and 2200")
    return match.group(1), year


def slugify(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value)
    ascii_value = normalized.encode("ascii", "ignore").decode("ascii")
    slug = re.sub(r"[^a-z0-9]+", "-", ascii_value.lower()).strip("-")
    return slug or "unknown"


def logical_snapshot_stem(path: Path) -> str:
    return DATED_STEM_PATTERN.sub("", path.stem)


def canonical_html_sources(record: dict | None, kind: str) -> list[dict]:
    if record is None:
        return []
    result = []
    for source in record.get("sources", []):
        if source.get("kind") != kind:
            continue
        for representation in source.get("representations", []):
            if (
                representation.get("format") == "html"
                and representation.get("language") == "en"
                and isinstance(representation.get("path"), str)
            ):
                result.append(
                    {
                        "source_id": source.get("id"),
                        "laureate_ids": source.get("laureate_ids", []),
                        "path": representation["path"],
                        "url": representation.get("url"),
                    }
                )
    return result


def local_html_candidates(
    prize_dir: Path,
    record: dict | None,
    kind: str,
) -> list[dict]:
    sources_dir = prize_dir / "sources"
    canonical = canonical_html_sources(record, kind)
    canonical_by_path = {item["path"]: item for item in canonical}
    expected_stems = {
        logical_snapshot_stem(Path(item["path"])): item for item in canonical
    }

    paths: set[Path] = set()
    for item in canonical:
        paths.add(prize_dir / item["path"])
    if sources_dir.is_dir():
        for path in sources_dir.glob("*.html"):
            lower_name = path.name.lower()
            if kind == "summary" and "summary" in lower_name:
                paths.add(path)
            elif kind == "laureate-facts" and "facts" in lower_name:
                paths.add(path)

    candidates = []
    for path in sorted(paths):
        try:
            repo_path = relative_path(path)
            prize_path = path.resolve().relative_to(prize_dir.resolve()).as_posix()
        except ValueError:
            continue
        canonical_item = canonical_by_path.get(prize_path)
        matched_item = canonical_item or expected_stems.get(logical_snapshot_stem(path))
        candidates.append(
            {
                "path_object": path,
                "path": repo_path,
                "prize_path": prize_path,
                "logical_stem": logical_snapshot_stem(path),
                "canonical_reference": canonical_item is not None,
                "source_id": (
                    matched_item.get("source_id") if matched_item else None
                ),
                "laureate_ids": (
                    matched_item.get("laureate_ids", []) if matched_item else []
                ),
            }
        )
    return candidates


def select_candidate(
    candidates: list[dict],
    new_snapshot_paths: set[str],
    label: str,
) -> tuple[dict | None, list[str]]:
    successful = [item for item in candidates if "extracted" in item]
    new = [item for item in successful if item["path"] in new_snapshot_paths]
    canonical = [item for item in successful if item["canonical_reference"]]
    if len(new) == 1:
        new[0]["selection"] = "unique-new-snapshot"
        return new[0], []
    if len(new) > 1:
        return None, [
            f"{label} has multiple new extractable snapshots: "
            + ", ".join(item["path"] for item in new)
        ]
    if len(canonical) == 1:
        canonical[0]["selection"] = "canonical-reference"
        return canonical[0], []
    if len(successful) == 1:
        successful[0]["selection"] = "only-extractable-snapshot"
        return successful[0], []
    if not successful:
        return None, [f"{label} has no extractable local snapshot"]
    return None, [
        f"{label} has ambiguous extractable snapshots: "
        + ", ".join(item["path"] for item in successful)
    ]


def facts_inventory_ambiguity(
    expected_urls: list[str],
    selected_urls: list[str],
) -> str | None:
    if not expected_urls:
        return "Summary exposes no laureate Facts links"
    if set(selected_urls) == set(expected_urls):
        return None
    missing = sorted(set(expected_urls) - set(selected_urls))
    extra = sorted(set(selected_urls) - set(expected_urls))
    details = []
    if missing:
        details.append("missing " + ", ".join(missing))
    if extra:
        details.append("unexpected " + ", ".join(extra))
    return (
        "local Facts snapshots do not match the Summary laureate list: "
        + "; ".join(details)
    )


def parse_affiliations(
    official_text: str | None,
    canonical_laureate: dict | None = None,
) -> list[dict]:
    if official_text is None:
        return []
    if canonical_laureate is not None:
        try:
            canonical_validate.validate_affiliations(
                canonical_laureate,
                official_text,
            )
            return [
                dict(affiliation)
                for affiliation in canonical_laureate.get(
                    "affiliations_at_award",
                    [],
                )
            ]
        except (KeyError, TypeError, ValueError):
            pass
    # Facts HTML combines institution, city/state, and country in one text
    # node. Without an already validated canonical value there is no reliable
    # boundary, so expose the official text as evidence rather than guessing.
    return []


def extract_p0_proposal(
    prize_dir: Path,
    record: dict | None,
    new_snapshot_paths: set[str],
) -> dict:
    issues: list[dict] = []
    ambiguities: list[str] = []

    summary_candidates = local_html_candidates(prize_dir, record, "summary")
    for candidate in summary_candidates:
        path = candidate["path_object"]
        if not path.is_file():
            candidate["error"] = "snapshot is missing"
            issues.append(
                {
                    "kind": "summary",
                    "path": candidate["path"],
                    "error": candidate["error"],
                }
            )
            continue
        try:
            candidate["extracted"] = canonical_validate.extract_summary(path)
            page = parse_official_page(path)
            candidate["official_url"] = page.official_url
            candidate["facts_urls"] = page.facts_urls
        except (OSError, UnicodeError, ValueError) as error:
            candidate["error"] = str(error)
            issues.append(
                {
                    "kind": "summary",
                    "path": candidate["path"],
                    "error": str(error),
                }
            )
    selected_summary, summary_ambiguities = select_candidate(
        summary_candidates,
        new_snapshot_paths,
        "Summary",
    )
    ambiguities.extend(summary_ambiguities)

    facts_candidates = local_html_candidates(
        prize_dir,
        record,
        "laureate-facts",
    )
    facts_groups: dict[str, list[dict]] = {}
    for candidate in facts_candidates:
        path = candidate["path_object"]
        if not path.is_file():
            candidate["error"] = "snapshot is missing"
            issues.append(
                {
                    "kind": "laureate-facts",
                    "path": candidate["path"],
                    "error": candidate["error"],
                }
            )
        else:
            try:
                candidate["extracted"] = canonical_validate.extract_facts_snapshot(
                    path
                )
                candidate["official_url"] = parse_official_page(path).official_url
            except (OSError, UnicodeError, ValueError) as error:
                candidate["error"] = str(error)
                issues.append(
                    {
                        "kind": "laureate-facts",
                        "path": candidate["path"],
                        "error": str(error),
                    }
                )
        group_key = candidate.get("source_id") or candidate["logical_stem"]
        facts_groups.setdefault(group_key, []).append(candidate)

    selected_facts = []
    for group_key, group in sorted(facts_groups.items()):
        selected, group_ambiguities = select_candidate(
            group,
            new_snapshot_paths,
            f"Facts group {group_key}",
        )
        ambiguities.extend(group_ambiguities)
        if selected is not None:
            selected_facts.append(selected)

    canonical_order = {
        laureate.get("id"): index
        for index, laureate in enumerate((record or {}).get("laureates", []))
    }
    expected_facts_urls = (
        selected_summary.get("facts_urls", []) if selected_summary else []
    )
    facts_url_order = {
        url: index for index, url in enumerate(expected_facts_urls)
    }
    selected_facts.sort(
        key=lambda item: (
            canonical_order.get(
                item.get("laureate_ids", [None])[0]
                if item.get("laureate_ids")
                else None,
                facts_url_order.get(
                    item.get("official_url"),
                    len(canonical_order) + len(facts_url_order),
                ),
            ),
            item["path"],
        )
    )

    proposal_summary = None
    evidence_summary = None
    if selected_summary is not None:
        summary_source_id = selected_summary.get("source_id") or "summary"
        proposal_summary = {
            "statement": selected_summary["extracted"],
            "source_id": summary_source_id,
        }
        evidence_summary = {
            "path": selected_summary["path"],
            "prize_path": selected_summary["prize_path"],
            "source_id": summary_source_id,
            "url": selected_summary["official_url"],
            "selection": selected_summary["selection"],
        }

    proposal_laureates = []
    laureate_evidence = []
    normalization_required = []
    canonical_laureates = {
        laureate.get("id"): laureate
        for laureate in (record or {}).get("laureates", [])
        if isinstance(laureate, dict)
    }
    for candidate in selected_facts:
        snapshot = candidate["extracted"]
        known_laureate_id = (
            candidate["laureate_ids"][0] if candidate["laureate_ids"] else None
        )
        laureate_id = known_laureate_id or slugify(snapshot["name"])
        facts_source_id = candidate.get("source_id")
        if not facts_source_id:
            logical = slugify(candidate["logical_stem"])
            facts_source_id = (
                logical if logical.endswith("-facts") else f"{logical}-facts"
            )
        proposal = {
            "id": laureate_id,
            "name": snapshot["name"],
            "share": snapshot["share"],
            "motivation": snapshot["motivation"],
        }
        if snapshot["born"] is not None:
            proposal["born"] = snapshot["born"]
        if snapshot["died"] is not None:
            proposal["died"] = snapshot["died"]
        canonical_laureate = canonical_laureates.get(laureate_id)
        affiliations = parse_affiliations(
            snapshot["affiliations"],
            canonical_laureate,
        )
        if affiliations:
            proposal["affiliations_at_award"] = affiliations
        elif snapshot["affiliations"] is not None and canonical_laureate is None:
            normalization_required.append(
                {
                    "path": (
                        f"laureates[{laureate_id}].affiliations_at_award"
                    ),
                    "reason": (
                        "Facts HTML does not separate institution from "
                        "city/state text"
                    ),
                    "official_text": snapshot["affiliations"],
                }
            )
        proposal["work"] = {"official_text": snapshot["work"]}
        proposal["facts_source_id"] = facts_source_id
        proposal_laureates.append(proposal)
        laureate_evidence.append(
            {
                "laureate_id": laureate_id,
                "source_id": facts_source_id,
                "path": candidate["path"],
                "prize_path": candidate["prize_path"],
                "url": candidate["official_url"],
                "selection": candidate["selection"],
                "affiliations_official_text": snapshot["affiliations"],
            }
        )

    selected_facts_urls = [
        candidate["official_url"]
        for candidate in selected_facts
        if candidate.get("official_url")
    ]
    if selected_summary is not None:
        inventory_ambiguity = facts_inventory_ambiguity(
            expected_facts_urls,
            selected_facts_urls,
        )
        if inventory_ambiguity:
            ambiguities.append(inventory_ambiguity)

    summary_view = [
        {
            key: value
            for key, value in candidate.items()
            if key
            in {
                "path",
                "canonical_reference",
                "source_id",
                "selection",
                "error",
            }
        }
        for candidate in summary_candidates
    ]
    facts_view = [
        {
            key: value
            for key, value in candidate.items()
            if key
            in {
                "path",
                "canonical_reference",
                "source_id",
                "laureate_ids",
                "selection",
                "error",
            }
        }
        for candidate in facts_candidates
    ]
    expected_laureates = len((record or {}).get("laureates", []))
    complete = (
        proposal_summary is not None
        and bool(proposal_laureates)
        and not ambiguities
        and (
            expected_laureates == 0
            or len(proposal_laureates) == expected_laureates
        )
    )
    return {
        "complete": complete,
        "summary": proposal_summary,
        "laureates": proposal_laureates,
        "evidence": {
            "summary": evidence_summary,
            "laureates": laureate_evidence,
            "expected_facts_urls": expected_facts_urls,
            "selected_facts_urls": selected_facts_urls,
        },
        "candidates": {
            "summary": summary_view,
            "facts": facts_view,
        },
        "extraction_issues": issues,
        "ambiguities": ambiguities,
        "normalization_required": normalization_required,
    }


def nested_value(value: dict, dotted_path: str) -> object:
    current: object = value
    for part in dotted_path.split("."):
        if not isinstance(current, dict) or part not in current:
            return MISSING
        current = current[part]
    return current


def append_field_diff(
    result: list[dict],
    path: str,
    canonical_value: object,
    proposal_value: object,
) -> None:
    if canonical_value is MISSING and proposal_value is MISSING:
        result.append({"path": path, "status": "match"})
    elif canonical_value is MISSING:
        result.append(
            {
                "path": path,
                "status": "missing-in-canonical",
                "proposal": proposal_value,
            }
        )
    elif proposal_value is MISSING:
        result.append(
            {
                "path": path,
                "status": "missing-in-proposal",
                "canonical": canonical_value,
            }
        )
    elif canonical_value == proposal_value:
        result.append({"path": path, "status": "match"})
    else:
        result.append(
            {
                "path": path,
                "status": "different",
                "canonical": canonical_value,
                "proposal": proposal_value,
            }
        )


def build_canonical_diffs(record: dict | None, proposal: dict) -> dict:
    if record is None:
        return {
            "available": False,
            "reason": "canonical record is not readable",
            "fields": [],
            "matched_fields": 0,
            "difference_count": 0,
        }

    fields: list[dict] = []
    proposal_summary = proposal.get("summary") or {}
    append_field_diff(
        fields,
        "summary.statement",
        nested_value(record, "summary.statement"),
        nested_value(proposal_summary, "statement"),
    )
    append_field_diff(
        fields,
        "summary.source_id",
        nested_value(record, "summary.source_id"),
        nested_value(proposal_summary, "source_id"),
    )

    canonical_laureates = {
        laureate.get("id"): laureate
        for laureate in record.get("laureates", [])
        if isinstance(laureate, dict) and isinstance(laureate.get("id"), str)
    }
    proposal_laureates = {
        laureate.get("id"): laureate
        for laureate in proposal.get("laureates", [])
        if isinstance(laureate, dict) and isinstance(laureate.get("id"), str)
    }
    laureate_fields = [
        "name",
        "share",
        "motivation",
        "born",
        "died",
        "affiliations_at_award",
        "work.official_text",
        "facts_source_id",
    ]
    ordered_ids = list(canonical_laureates)
    ordered_ids.extend(
        laureate_id
        for laureate_id in proposal_laureates
        if laureate_id not in canonical_laureates
    )
    for laureate_id in ordered_ids:
        canonical_laureate = canonical_laureates.get(laureate_id, {})
        proposal_laureate = proposal_laureates.get(laureate_id, {})
        for field in laureate_fields:
            append_field_diff(
                fields,
                f"laureates[{laureate_id}].{field}",
                nested_value(canonical_laureate, field),
                nested_value(proposal_laureate, field),
            )

    difference_count = sum(item["status"] != "match" for item in fields)
    return {
        "available": True,
        "fields": fields,
        "matched_fields": len(fields) - difference_count,
        "difference_count": difference_count,
    }


GIT_STATUS_NAMES = {
    " ": "unchanged",
    "M": "modified",
    "T": "type-changed",
    "A": "added",
    "D": "deleted",
    "R": "renamed",
    "C": "copied",
    "U": "unmerged",
    "?": "untracked",
    "!": "ignored",
}


def run_git(arguments: list[str]) -> subprocess.CompletedProcess[bytes]:
    return subprocess.run(
        ["git", *arguments],
        cwd=ROOT,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
        timeout=10,
    )


def decode_git_path(value: bytes) -> str:
    return value.decode("utf-8", errors="replace").replace("\\", "/")


def git_status() -> tuple[list[dict], str | None]:
    try:
        result = run_git(
            ["status", "--porcelain=v1", "-z", "--untracked-files=all"]
        )
    except (OSError, subprocess.TimeoutExpired) as error:
        return [], str(error)
    if result.returncode != 0:
        return [], result.stderr.decode("utf-8", errors="replace").strip()

    parts = result.stdout.split(b"\0")
    changes = []
    index = 0
    while index < len(parts):
        raw = parts[index]
        index += 1
        if not raw:
            continue
        if len(raw) < 4:
            continue
        index_code = chr(raw[0])
        worktree_code = chr(raw[1])
        path = decode_git_path(raw[3:])
        change = {
            "path": path,
            "index": GIT_STATUS_NAMES.get(index_code, index_code),
            "worktree": GIT_STATUS_NAMES.get(worktree_code, worktree_code),
            "code": f"{index_code}{worktree_code}",
        }
        if index_code in {"R", "C"} or worktree_code in {"R", "C"}:
            if index < len(parts) and parts[index]:
                change["old_path"] = decode_git_path(parts[index])
                index += 1
        changes.append(change)
    return changes, None


def head_files(pathspec: str) -> tuple[set[str], str]:
    try:
        result = run_git(
            ["ls-tree", "-r", "--name-only", "-z", "HEAD", "--", pathspec]
        )
    except (OSError, subprocess.TimeoutExpired):
        return set(), "unavailable"
    if result.returncode != 0:
        return set(), "empty-or-unavailable"
    return {
        decode_git_path(item) for item in result.stdout.split(b"\0") if item
    }, "HEAD"


def path_in_scope(path: str, scope: str) -> bool:
    return path == scope or path.startswith(f"{scope}/")


def build_git_report(prize_dir: Path) -> tuple[dict, dict]:
    target_path = relative_path(prize_dir)
    source_path = f"{target_path}/sources"
    changes, error = git_status()
    if error:
        unavailable = {
            "available": False,
            "error": error,
            "target": [],
            "outside_target": [],
        }
        return unavailable, {
            "baseline": "unavailable",
            "modified_existing": [],
            "deleted_existing": [],
            "new": [],
        }

    target_changes = []
    outside_changes = []
    for change in changes:
        paths = [change["path"], change.get("old_path", "")]
        if any(path_in_scope(path, target_path) for path in paths if path):
            target_changes.append(change)
        else:
            outside_changes.append(change)

    tracked_at_head, baseline = head_files(source_path)
    modified: set[str] = set()
    deleted: set[str] = set()
    new: set[str] = set()
    for change in target_changes:
        current = change["path"]
        old = change.get("old_path")
        if path_in_scope(current, source_path):
            current_exists = (ROOT / Path(current)).is_file()
            deleted_code = "D" in change["code"]
            if current in tracked_at_head:
                if deleted_code or not current_exists:
                    deleted.add(current)
                else:
                    modified.add(current)
            elif current_exists:
                new.add(current)
        if (
            old
            and old != current
            and path_in_scope(old, source_path)
            and old in tracked_at_head
        ):
            deleted.add(old)

    return {
        "available": True,
        "target": target_changes,
        "outside_target": outside_changes,
    }, {
        "baseline": baseline,
        "modified_existing": sorted(modified),
        "deleted_existing": sorted(deleted),
        "new": sorted(new),
    }


def validate_target(canonical_path: Path) -> dict:
    if not canonical_path.is_file():
        return {
            "attempted": False,
            "valid": None,
            "reason": "canonical record does not exist",
        }
    try:
        schema = canonical_validate.load_json(canonical_validate.SCHEMA_PATH)
        role_tag_config = canonical_validate.load_json(
            canonical_validate.ROLE_TAG_PATH
        )
        role_tags = {
            tag["id"]
            for dimension in role_tag_config["dimensions"]
            for tag in dimension["tags"]
        }
        laureates, contributions, local_files, slide_decks = (
            canonical_validate.validate_record(
                canonical_path,
                schema,
                role_tags,
            )
        )
        return {
            "attempted": True,
            "valid": True,
            "counts": {
                "laureates": laureates,
                "contributions": contributions,
                "local_representations": local_files,
                "lecture_slide_decks": slide_decks,
            },
        }
    except Exception as error:
        return {
            "attempted": True,
            "valid": False,
            "error_type": type(error).__name__,
            "error": str(error),
        }


class LinkParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.links: list[tuple[str, str]] = []
        self._href: str | None = None
        self._text: list[str] = []

    def handle_starttag(
        self,
        tag: str,
        attrs: list[tuple[str, str | None]],
    ) -> None:
        if tag.lower() != "a" or self._href is not None:
            return
        values = dict(attrs)
        href = values.get("href")
        if href:
            self._href = href
            self._text = []

    def handle_data(self, data: str) -> None:
        if self._href is not None:
            self._text.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() == "a" and self._href is not None:
            self.links.append(
                (self._href, " ".join("".join(self._text).split()))
            )
            self._href = None
            self._text = []


def lecture_pages(record: dict | None, prize_dir: Path) -> list[dict]:
    pages = []
    seen_paths: set[str] = set()
    for source in (record or {}).get("sources", []):
        if source.get("kind") != "nobel-lecture":
            continue
        for representation in source.get("representations", []):
            path = representation.get("path")
            if (
                representation.get("format") != "html"
                or not isinstance(path, str)
            ):
                continue
            repo_path = relative_path(prize_dir / path)
            pages.append(
                {
                    "source_id": source.get("id"),
                    "laureate_ids": source.get("laureate_ids", []),
                    "title": source.get("title"),
                    "path": repo_path,
                    "url": representation.get("url"),
                }
            )
            seen_paths.add(repo_path)
    sources_dir = prize_dir / "sources"
    if sources_dir.is_dir():
        for path in sorted(sources_dir.glob("*.html")):
            if "lecture" not in path.name.lower():
                continue
            repo_path = relative_path(path)
            if repo_path in seen_paths:
                continue
            pages.append(
                {
                    "source_id": None,
                    "laureate_ids": [],
                    "title": None,
                    "path": repo_path,
                    "url": None,
                }
            )
    return pages


def scan_lecture_assets(
    record: dict | None,
    prize_dir: Path,
) -> tuple[list[dict], dict]:
    slide_sources_by_url: dict[str, dict] = {}
    for source in (record or {}).get("sources", []):
        if source.get("kind") != "lecture-slides":
            continue
        for representation in source.get("representations", []):
            url = representation.get("url")
            if isinstance(url, str):
                slide_sources_by_url[url] = {
                    "source_id": source.get("id"),
                    "path": representation.get("path"),
                }

    candidates = []
    inspected = []
    without_candidates = []
    seen: set[tuple[str, str]] = set()
    for page in lecture_pages(record, prize_dir):
        path = ROOT / Path(page["path"])
        page_result = {"path": page["path"], "source_id": page["source_id"]}
        if not path.is_file():
            page_result["error"] = "snapshot is missing"
            inspected.append(page_result)
            without_candidates.append(page["path"])
            continue
        try:
            parser = LinkParser()
            parser.feed(path.read_text(encoding="utf-8"))
        except (OSError, UnicodeError, ValueError) as error:
            page_result["error"] = str(error)
            inspected.append(page_result)
            without_candidates.append(page["path"])
            continue

        page_candidates = 0
        for href, link_text in parser.links:
            resolved_url = urljoin(page.get("url") or "", href)
            extension = Path(urlsplit(resolved_url).path).suffix.lower()
            asset_format = ASSET_FORMATS.get(extension)
            text_match = re.search(
                r"\b(pdf|pptx?|powerpoint)\b",
                link_text,
                re.IGNORECASE,
            )
            if asset_format is None and text_match:
                token = text_match.group(1).lower()
                asset_format = "ppt" if token == "powerpoint" else token
            if asset_format not in {"pdf", "ppt", "pptx"}:
                continue
            key = (page["path"], resolved_url)
            if key in seen:
                continue
            seen.add(key)
            indexed = slide_sources_by_url.get(resolved_url)
            indexed_path = indexed.get("path") if indexed else None
            local_exists = (
                bool(indexed_path)
                and (prize_dir / str(indexed_path)).is_file()
            )
            slide_like = bool(
                re.search(
                    r"\b(slides?|presentation|powerpoint)\b",
                    link_text,
                    re.IGNORECASE,
                )
                or asset_format in {"ppt", "pptx"}
            )
            candidates.append(
                {
                    "lecture_source_id": page["source_id"],
                    "laureate_ids": page["laureate_ids"],
                    "lecture_page": page["path"],
                    "url": resolved_url,
                    "format": asset_format,
                    "link_text": link_text,
                    "slide_likelihood": "high" if slide_like else "review",
                    "canonical_slide_source_id": (
                        indexed.get("source_id") if indexed else None
                    ),
                    "canonical_local_path": indexed_path,
                    "local_file_exists": local_exists,
                    "status": (
                        "indexed-local"
                        if indexed and local_exists
                        else "indexed-missing-local"
                        if indexed
                        else "unindexed"
                    ),
                }
            )
            page_candidates += 1
        page_result["candidate_count"] = page_candidates
        inspected.append(page_result)
        if page_candidates == 0:
            without_candidates.append(page["path"])
    return candidates, {
        "pages_inspected": inspected,
        "pages_without_pdf_ppt_candidates": without_candidates,
    }


def build_p1_coverage(record: dict | None) -> dict:
    if record is None:
        return {"available": False, "reason": "canonical record is not readable"}
    laureates = record.get("laureates", [])
    sources = record.get("sources", [])
    source_kinds = [source.get("kind") for source in sources]
    display = record.get("display")
    contributions = record.get("contributions", [])
    roles = [
        laureate.get("id")
        for laureate in laureates
        if isinstance(laureate.get("role"), dict)
    ]
    missing_roles = [
        laureate.get("id") for laureate in laureates if "role" not in laureate
    ]
    return {
        "available": True,
        "display": {
            "present": isinstance(display, dict),
            "label": bool((display or {}).get("label")),
            "one_liner": bool((display or {}).get("one_liner")),
            "tags": len((display or {}).get("tags", [])),
            "figure": bool((display or {}).get("figure")),
        },
        "roles": {
            "covered": len(roles),
            "total": len(laureates),
            "covered_laureate_ids": roles,
            "missing_laureate_ids": missing_roles,
        },
        "contributions": {
            "count": len(contributions),
            "with_story": sum(
                isinstance(contribution.get("story"), dict)
                for contribution in contributions
            ),
        },
        "research_sources": {
            "press_release": "press-release" in source_kinds,
            "popular_information": "popular-information" in source_kinds,
            "scientific_background": "scientific-background" in source_kinds,
            "lecture_pages": source_kinds.count("nobel-lecture"),
            "lecture_slides": source_kinds.count("lecture-slides"),
        },
        "logical_sources": len(sources),
        "local_representations": sum(
            "path" in representation
            for source in sources
            for representation in source.get("representations", [])
        ),
    }


def build_handoff_summary(
    snapshot_changes: dict,
    git_changes: dict,
    proposal: dict,
    diffs: dict,
    validation: dict,
    lecture_candidates: list[dict],
    lecture_scan: dict,
    p1_coverage: dict,
) -> dict:
    attention = []
    critical = False
    if snapshot_changes["baseline"] != "HEAD":
        critical = True
        attention.append(
            "source snapshot baseline is unavailable; immutable-file status "
            "cannot be proven"
        )
    if snapshot_changes["modified_existing"]:
        critical = True
        attention.append("pre-existing source snapshots were modified")
    if snapshot_changes["deleted_existing"]:
        critical = True
        attention.append("pre-existing source snapshots were deleted")
    if not proposal["complete"]:
        critical = True
        attention.append("P0 extraction is incomplete or ambiguous")
    if proposal.get("normalization_required"):
        attention.append(
            "affiliation institution/location boundaries require normalization"
        )
    if diffs.get("difference_count"):
        attention.append("canonical P0 fields differ from local evidence")
    if validation.get("valid") is not True:
        critical = True
        attention.append("target validation did not pass")
    if git_changes.get("outside_target"):
        attention.append("changes outside the target require separate review")
    unindexed_assets = [
        candidate
        for candidate in lecture_candidates
        if candidate["status"] == "unindexed"
        and candidate["slide_likelihood"] == "high"
    ]
    if unindexed_assets:
        attention.append("unindexed high-likelihood lecture assets were found")

    p1_present = []
    if p1_coverage.get("available"):
        if p1_coverage["display"]["present"]:
            p1_present.append("display")
        if p1_coverage["roles"]["covered"]:
            p1_present.append("laureate roles")
        if p1_coverage["contributions"]["count"]:
            p1_present.append("contributions")

    if critical:
        status = "blocked"
    elif attention:
        status = "review-required"
    else:
        status = "ready"
    return {
        "status": status,
        "new_official_snapshots": snapshot_changes["new"],
        "preexisting_snapshot_violations": sorted(
            snapshot_changes["modified_existing"]
            + snapshot_changes["deleted_existing"]
        ),
        "p0": {
            "proposal_complete": proposal["complete"],
            "matched_fields": diffs.get("matched_fields", 0),
            "canonical_differences": diffs.get("difference_count", 0),
        },
        "validation": (
            "passed"
            if validation.get("valid") is True
            else "failed"
            if validation.get("valid") is False
            else "not-run"
        ),
        "p1_fields_present": p1_present,
        "lecture_assets": {
            "pdf_ppt_candidates": len(lecture_candidates),
            "unindexed_high_likelihood": len(unindexed_assets),
            "pages_without_candidates": lecture_scan[
                "pages_without_pdf_ppt_candidates"
            ],
        },
        "outside_target_change_count": len(
            git_changes.get("outside_target", [])
        ),
        "attention": attention,
    }


def build_report(prize_id: str) -> dict:
    category, year = validate_prize_id(prize_id)
    prize_dir = ROOT / "prizes" / category / str(year)
    canonical_path = prize_dir / "prize.json"
    sources_dir = prize_dir / "sources"

    record = None
    canonical_error = None
    if canonical_path.is_file():
        try:
            record = canonical_validate.load_json(canonical_path)
        except (OSError, UnicodeError, TypeError, ValueError) as error:
            canonical_error = {
                "type": type(error).__name__,
                "message": str(error),
            }

    git_changes, snapshot_changes = build_git_report(prize_dir)
    proposal = extract_p0_proposal(
        prize_dir,
        record,
        set(snapshot_changes["new"]),
    )
    diffs = build_canonical_diffs(record, proposal)
    validation = validate_target(canonical_path)
    lecture_candidates, lecture_scan = scan_lecture_assets(record, prize_dir)
    p1_coverage = build_p1_coverage(record)
    handoff = build_handoff_summary(
        snapshot_changes,
        git_changes,
        proposal,
        diffs,
        validation,
        lecture_candidates,
        lecture_scan,
        p1_coverage,
    )

    snapshot_files = (
        sorted(path for path in sources_dir.rglob("*") if path.is_file())
        if sources_dir.is_dir()
        else []
    )
    canonical_state = {
        "path": relative_path(canonical_path),
        "exists": canonical_path.is_file(),
        "readable": record is not None,
        "record_id": record.get("id") if record else None,
        "schema": record.get("schema") if record else None,
    }
    if canonical_error:
        canonical_state["error"] = canonical_error

    return {
        "report_schema": "nobel-curate-report/1",
        "prize_id": prize_id,
        "target": {
            "path": relative_path(prize_dir),
            "exists": prize_dir.is_dir(),
            "sources_path": relative_path(sources_dir),
            "sources_exists": sources_dir.is_dir(),
            "snapshot_file_count": len(snapshot_files),
        },
        "canonical": canonical_state,
        "git_changes": git_changes,
        "snapshot_changes": snapshot_changes,
        "p0_proposal": proposal,
        "canonical_differences": diffs,
        "validation": validation,
        "lecture_asset_candidates": lecture_candidates,
        "lecture_scan": lecture_scan,
        "p1_coverage": p1_coverage,
        "handoff_summary": handoff,
    }


def compact_report(report: dict) -> dict:
    """Keep routine preflight output small while retaining actionable details."""

    handoff = report["handoff_summary"]
    snapshots = report["snapshot_changes"]
    diffs = report["canonical_differences"]
    validation = report["validation"]
    actionable = (
        not report["canonical"]["readable"]
        or bool(
            snapshots["new"]
            or snapshots["modified_existing"]
            or snapshots["deleted_existing"]
        )
        or not report["p0_proposal"]["complete"]
        or bool(diffs.get("difference_count"))
        or validation.get("valid") is not True
        or bool(handoff["lecture_assets"]["unindexed_high_likelihood"])
    )

    result = {
        "report_schema": "nobel-curate-report-summary/1",
        "prize_id": report["prize_id"],
        "status": handoff["status"],
        "target": report["target"],
        "canonical": report["canonical"],
        "scope": {
            "target_changes": report["git_changes"].get("target", []),
            "outside_target_change_count": handoff[
                "outside_target_change_count"
            ],
        },
        "snapshot_changes": snapshots,
        "p0": handoff["p0"],
        "validation": validation,
        "p1_coverage": report["p1_coverage"],
        "lecture_assets": handoff["lecture_assets"],
        "attention": handoff["attention"],
        "details_included": actionable,
        "full_report_command": (
            f"python -B scripts/curate_report.py {report['prize_id']} --full"
        ),
    }
    if actionable:
        result["p0_proposal"] = report["p0_proposal"]
        result["canonical_differences"] = {
            **diffs,
            "fields": [
                item
                for item in diffs.get("fields", [])
                if item.get("status") != "match"
            ],
        }
        result["lecture_asset_candidates"] = [
            candidate
            for candidate in report["lecture_asset_candidates"]
            if candidate.get("status") == "unindexed"
            or candidate.get("slide_likelihood") == "high"
        ]
    return result


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(
        description=(
            "Emit a read-only, prize-scoped curation report from local files."
        )
    )
    parser.add_argument("prize_id", help="Prize id such as physics/2025")
    parser.add_argument(
        "--full",
        action="store_true",
        help="emit the complete diagnostic report instead of the compact preflight",
    )
    args = parser.parse_args()
    try:
        report = build_report(args.prize_id)
    except ValueError as error:
        parser.error(str(error))
    output = report if args.full else compact_report(report)
    print(json.dumps(output, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
