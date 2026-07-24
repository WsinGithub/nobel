#!/usr/bin/env python3
"""Apply a reviewed overview-image decision without orphaning an old figure."""

from __future__ import annotations

import argparse
import copy
import json
import os
import re
import sys
import tempfile
import urllib.request
from datetime import date
from pathlib import Path
from typing import Any, Callable

from list_popular_images import (
    MANIFEST_VERSION,
    default_output_dir,
    is_official_url,
    repo_relative,
    sha256_file,
    validate_prize_id,
)


MAX_IMAGE_BYTES = 25 * 1024 * 1024
ALLOWED_DECISION_FIELDS = {"prize_id", "candidate_id", "alt", "caption", "credit"}


def load_object(path: Path, label: str) -> dict[str, Any]:
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise ValueError(f"{label} must be a JSON object: {path}")
    return data


def canonical_prize_path(repo_root: Path, prize_id: str) -> Path:
    category, year = validate_prize_id(prize_id)
    return repo_root / "prizes" / category / year / "prize.json"


def resolve_repo_file(repo_root: Path, value: str, label: str) -> Path:
    candidate = (repo_root / value).resolve()
    try:
        candidate.relative_to(repo_root.resolve())
    except ValueError as exc:
        raise ValueError(f"{label} escapes repository root: {value}") from exc
    return candidate


def validate_text_field(decision: dict[str, Any], field: str) -> str:
    value = decision.get(field)
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"decision field {field!r} must be a non-empty string")
    return value.strip()


def validate_manifest_freshness(manifest: dict[str, Any], repo_root: Path) -> None:
    if manifest.get("manifest_version") != MANIFEST_VERSION:
        raise ValueError(
            f"unsupported manifest version: {manifest.get('manifest_version')!r}"
        )
    documents = manifest.get("documents")
    if not isinstance(documents, list):
        raise ValueError("manifest documents must be an array")
    for document in documents:
        if not isinstance(document, dict):
            raise ValueError("manifest document entries must be objects")
        path_value = document.get("path")
        expected_hash = document.get("sha256")
        if not isinstance(path_value, str) or not isinstance(expected_hash, str):
            raise ValueError("manifest document is missing path or sha256")
        path = resolve_repo_file(repo_root, path_value, "manifest source path")
        if not path.is_file() or sha256_file(path) != expected_hash:
            raise ValueError(
                f"manifest is stale because its source changed or disappeared: {path_value}"
            )


def source_ids(prize: dict[str, Any]) -> set[str]:
    return {
        source["id"]
        for source in prize.get("sources", [])
        if isinstance(source, dict) and isinstance(source.get("id"), str)
    }


def ensure_first_addition(prize: dict[str, Any]) -> None:
    display = prize.get("display")
    if not isinstance(display, dict):
        raise ValueError(
            "automatic apply requires an existing canonical display block"
        )
    if not all(
        (
            isinstance(display.get("label"), str)
            and display["label"].strip(),
            isinstance(display.get("one_liner"), str)
            and display["one_liner"].strip(),
            isinstance(display.get("sources"), list)
            and bool(display["sources"]),
        )
    ):
        raise ValueError(
            "automatic apply requires a complete canonical display block"
        )
    if isinstance(display.get("figure"), dict):
        raise ValueError(
            "automatic apply only supports the first display.figure addition; "
            "replace an existing figure manually so the old official file and "
            "its canonical source treatment can be reviewed in the same edit"
        )


def detect_image_extension(payload: bytes) -> str:
    if payload.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    if payload.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    if len(payload) >= 12 and payload[:4] == b"RIFF" and payload[8:12] == b"WEBP":
        return ".webp"
    raise ValueError("downloaded file is not a supported JPEG, PNG, or WebP")


def download_image(url: str, timeout: int = 30) -> tuple[bytes, str]:
    if not is_official_url(url):
        raise ValueError(f"refusing non-official image URL: {url}")
    request = urllib.request.Request(
        url,
        headers={"User-Agent": "nobel-overview-image-review/1.0"},
    )
    with urllib.request.urlopen(request, timeout=timeout) as response:
        final_url = response.geturl()
        if not is_official_url(final_url):
            raise ValueError(f"official image redirected outside NobelPrize.org: {final_url}")
        payload = response.read(MAX_IMAGE_BYTES + 1)
    if len(payload) > MAX_IMAGE_BYTES:
        raise ValueError(f"image exceeds {MAX_IMAGE_BYTES} bytes")
    return payload, final_url


def exclusive_write(path: Path, payload: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    descriptor: int | None = None
    created = False
    try:
        descriptor = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o644)
        created = True
        with os.fdopen(descriptor, "wb") as stream:
            descriptor = None
            stream.write(payload)
            stream.flush()
            os.fsync(stream.fileno())
    except BaseException:
        if descriptor is not None:
            os.close(descriptor)
        if created and path.exists():
            path.unlink()
        raise


def atomic_write_json(path: Path, data: dict[str, Any]) -> None:
    content = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    descriptor, temporary_name = tempfile.mkstemp(
        dir=path.parent, prefix=f".{path.name}.", suffix=".tmp"
    )
    temporary = Path(temporary_name)
    try:
        with os.fdopen(descriptor, "w", encoding="utf-8", newline="\n") as stream:
            stream.write(content)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(temporary, path)
    finally:
        if temporary.exists():
            temporary.unlink()


def asset_filename(candidate: dict[str, Any], snapshot_date: date, extension: str) -> str:
    source_slug = re.sub(r"[^a-z0-9]+", "-", candidate["source_id"].casefold()).strip("-")
    candidate_slug = re.sub(
        r"[^a-z0-9]+", "-", candidate["candidate_id"].casefold()
    ).strip("-")
    return (
        f"{source_slug}-overview-{candidate_slug}_{snapshot_date.isoformat()}{extension}"
    )


Downloader = Callable[[str], tuple[bytes, str]]


def apply_decision(
    decision_path: Path,
    manifest_path: Path,
    repo_root: Path,
    *,
    downloader: Downloader = download_image,
    snapshot_date: date | None = None,
) -> dict[str, Any]:
    repo_root = repo_root.resolve()
    decision = load_object(decision_path, "decision")
    unexpected = set(decision) - ALLOWED_DECISION_FIELDS
    if unexpected:
        raise ValueError(
            "unsupported decision field(s): " + ", ".join(sorted(unexpected))
        )
    prize_id = validate_text_field(decision, "prize_id")
    candidate_id = validate_text_field(decision, "candidate_id")
    alt = validate_text_field(decision, "alt")
    caption = validate_text_field(decision, "caption")

    manifest = load_object(manifest_path, "manifest")
    if manifest.get("target_kind") != "prize":
        raise ValueError("apply requires a manifest generated from a prize ID")
    if manifest.get("prize_id") != prize_id:
        raise ValueError(
            f"decision prize ID {prize_id} does not match manifest "
            f"{manifest.get('prize_id')}"
        )
    validate_manifest_freshness(manifest, repo_root)

    candidates = manifest.get("candidates")
    if not isinstance(candidates, list):
        raise ValueError("manifest candidates must be an array")
    matches = [
        candidate
        for candidate in candidates
        if isinstance(candidate, dict) and candidate.get("candidate_id") == candidate_id
    ]
    if len(matches) != 1:
        raise ValueError(f"manifest must contain candidate exactly once: {candidate_id}")
    candidate = matches[0]
    if candidate.get("hard_reject"):
        raise ValueError(
            f"refusing hard-rejected candidate {candidate_id}: "
            + ", ".join(candidate.get("rejection_reasons", []))
        )
    url = candidate.get("url")
    if not isinstance(url, str) or not is_official_url(url):
        raise ValueError(f"candidate does not have an official Nobel HTTPS URL: {url!r}")
    source_id = candidate.get("source_id")
    if not isinstance(source_id, str) or not source_id:
        raise ValueError("candidate source_id is missing")

    explicit_credit = decision.get("credit")
    if explicit_credit is not None:
        if not isinstance(explicit_credit, str) or not explicit_credit.strip():
            raise ValueError("decision credit must be a non-empty string when provided")
        credit = explicit_credit.strip()
    else:
        credit_value = candidate.get("credit")
        if (
            not isinstance(credit_value, str)
            or not credit_value.strip()
            or "missing_credit" in candidate.get("flags", [])
        ):
            raise ValueError(
                "candidate has no complete credit; provide decision field 'credit'"
            )
        credit = credit_value.strip()

    prize_path = canonical_prize_path(repo_root, prize_id)
    if not prize_path.is_file():
        raise FileNotFoundError(f"canonical prize record not found: {prize_path}")
    expected_prize_path = manifest.get("prize_path")
    if expected_prize_path != repo_relative(prize_path, repo_root):
        raise ValueError("manifest prize_path does not match the canonical prize record")
    expected_hash = manifest.get("prize_sha256")
    if not isinstance(expected_hash, str) or sha256_file(prize_path) != expected_hash:
        raise ValueError("manifest is stale because prize.json changed")
    prize = load_object(prize_path, "canonical prize record")
    if prize.get("id") not in {None, prize_id}:
        raise ValueError(f"canonical prize ID does not match decision: {prize.get('id')}")
    if source_id not in source_ids(prize):
        raise ValueError(f"candidate source_id is not canonical: {source_id}")

    # This guard intentionally runs before any network or filesystem write.
    ensure_first_addition(prize)

    payload, final_url = downloader(url)
    if not is_official_url(final_url):
        raise ValueError(f"download returned a non-official final URL: {final_url}")
    extension = detect_image_extension(payload)
    snapshot_date = snapshot_date or date.today()
    prize_dir = prize_path.parent
    destination = (
        prize_dir
        / "sources"
        / asset_filename(candidate, snapshot_date, extension)
    )
    relative_destination = destination.relative_to(prize_dir).as_posix()
    if destination.exists():
        raise FileExistsError(f"immutable image snapshot already exists: {destination}")

    updated = copy.deepcopy(prize)
    display = updated["display"]
    display["figure"] = {
        "path": relative_destination,
        "source_id": source_id,
        "alt": alt,
        "caption": caption,
        "credit": credit,
    }

    exclusive_write(destination, payload)
    try:
        atomic_write_json(prize_path, updated)
    except BaseException:
        # Roll back only the new file created by this invocation.  Existing
        # evidence and displaced figures are never deleted.
        destination.unlink(missing_ok=True)
        raise

    return {
        "prize_id": prize_id,
        "candidate_id": candidate_id,
        "path": relative_destination,
        "source_id": source_id,
        "download_url": final_url,
        "bytes": len(payload),
        "extension": extension,
    }


def main(argv: list[str] | None = None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("decision", type=Path, help="reviewed decision JSON")
    parser.add_argument("--repo-root", type=Path, default=Path.cwd())
    parser.add_argument(
        "--manifest",
        type=Path,
        help="candidate manifest (defaults to the prize's tmp manifest)",
    )
    args = parser.parse_args(argv)

    try:
        decision = load_object(args.decision, "decision")
        prize_id = validate_text_field(decision, "prize_id")
        manifest_path = args.manifest or (
            default_output_dir(args.repo_root.resolve(), prize_id) / "manifest.json"
        )
        result = apply_decision(
            args.decision.resolve(),
            manifest_path.resolve(),
            args.repo_root,
        )
    except (OSError, ValueError, json.JSONDecodeError) as exc:
        parser.exit(2, f"error: {exc}\n")

    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
