#!/usr/bin/env python3
"""Build a review manifest for official Nobel Prize overview-image candidates.

The positional target may be either a saved HTML snapshot (the legacy
interface) or a prize ID such as ``physics/2025``.  Prize IDs are resolved
through the canonical ``prize.json`` so that logical source IDs, rather than
filename guesses, drive the search order.
"""

from __future__ import annotations

import argparse
import hashlib
import html
import json
import re
import sys
from dataclasses import dataclass
from html.parser import HTMLParser
from pathlib import Path
from typing import Any, Iterable
from urllib.parse import urlsplit, urlunsplit


MANIFEST_VERSION = 1
SOURCE_ORDER = (
    "popular-information",
    "illustrated-information",
    "press-release",
    "scientific-background",
    "presentation-speech",
)
OFFICIAL_DOMAIN = "nobelprize.org"
RESPONSIVE_SUFFIX_RE = re.compile(
    r"-(?P<width>\d{2,5})x(?P<height>\d{2,5})(?=\.[a-z0-9]{2,5}$)",
    re.IGNORECASE,
)
SPACE_RE = re.compile(r"\s+")
CREDIT_CLASS_RE = re.compile(
    r"(?:image[-_]?credits?|figcaption__attribution|photo[-_]?credits?|copyright)",
    re.IGNORECASE,
)
CREDIT_TEXT_RE = re.compile(r"(?:©|\bcopyright\b|\bcredits?\s*:)", re.IGNORECASE)
VOID_TAGS = {
    "area",
    "base",
    "br",
    "col",
    "embed",
    "hr",
    "img",
    "input",
    "link",
    "meta",
    "param",
    "source",
    "track",
    "wbr",
}


@dataclass(frozen=True)
class SourceDocument:
    source_id: str
    path: Path
    source_priority: int
    representation_index: int
    canonical_url: str | None = None


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def clean_text(value: str) -> str:
    return SPACE_RE.sub(" ", value.replace("\xa0", " ")).strip()


def repo_relative(path: Path, repo_root: Path) -> str:
    resolved = path.resolve()
    try:
        return resolved.relative_to(repo_root.resolve()).as_posix()
    except ValueError:
        return str(resolved)


def discover_repo_root() -> Path:
    script_path = Path(__file__).resolve()
    for parent in script_path.parents:
        if (parent / "prizes").is_dir() and (parent / ".agents").is_dir():
            return parent
    return Path.cwd()


def is_official_url(url: str) -> bool:
    try:
        parsed = urlsplit(url)
    except ValueError:
        return False
    host = (parsed.hostname or "").rstrip(".").casefold()
    return (
        parsed.scheme.casefold() == "https"
        and (host == OFFICIAL_DOMAIN or host.endswith(f".{OFFICIAL_DOMAIN}"))
    )


def absolute_image_url(value: str) -> str | None:
    value = html.unescape(value.strip())
    if value.startswith("//"):
        value = f"https:{value}"
    elif value.startswith("/"):
        value = f"https://www.nobelprize.org{value}"
    if not value.startswith(("http://", "https://")):
        return None
    try:
        parsed = urlsplit(value)
    except ValueError:
        return None
    return urlunsplit(
        (
            parsed.scheme.casefold(),
            parsed.netloc.casefold(),
            parsed.path,
            parsed.query,
            "",
        )
    )


def responsive_key(url: str) -> str:
    """Return a comparison key that merges WordPress responsive renditions."""

    parsed = urlsplit(url)
    path = RESPONSIVE_SUFFIX_RE.sub("", parsed.path)
    scheme = "https" if (parsed.hostname or "").endswith(OFFICIAL_DOMAIN) else parsed.scheme
    return urlunsplit((scheme.casefold(), parsed.netloc.casefold(), path, "", ""))


def filename_dimensions(url: str) -> tuple[int | None, int | None]:
    match = RESPONSIVE_SUFFIX_RE.search(urlsplit(url).path)
    if not match:
        return None, None
    return int(match.group("width")), int(match.group("height"))


def parse_int(value: str | None) -> int | None:
    try:
        number = int(value or "")
    except ValueError:
        return None
    return number if number >= 0 else None


def srcset_items(value: str) -> Iterable[tuple[str, str]]:
    # Nobel's saved pages use ordinary URL srcsets (no data URLs containing
    # commas), so a conservative split is preferable to an HTML/CSS guesser.
    for item in value.split(","):
        parts = item.strip().split()
        if parts:
            yield parts[0], parts[1] if len(parts) > 1 else ""


def image_variants(tag: str, attributes: dict[str, str]) -> list[dict[str, Any]]:
    variants: list[dict[str, Any]] = []
    intrinsic_width = parse_int(attributes.get("width"))
    intrinsic_height = parse_int(attributes.get("height"))

    def add(raw_url: str, descriptor: str, attribute: str) -> None:
        url = absolute_image_url(raw_url)
        if not url:
            return
        width_hint = intrinsic_width
        height_hint = intrinsic_height
        density_hint: float | None = None
        if descriptor.endswith("w"):
            width_hint = parse_int(descriptor[:-1]) or width_hint
        elif descriptor.endswith("x"):
            try:
                density_hint = float(descriptor[:-1])
            except ValueError:
                density_hint = None
            if density_hint and intrinsic_width:
                width_hint = round(intrinsic_width * density_hint)
        filename_width, filename_height = filename_dimensions(url)
        width_hint = width_hint or filename_width
        height_hint = height_hint or filename_height
        variants.append(
            {
                "url": url,
                "width_hint": width_hint,
                "height_hint": height_hint,
                "density_hint": density_hint,
                "attribute": attribute,
                "tag": tag,
                "alt": clean_text(attributes.get("alt", "")) if tag == "img" else "",
            }
        )

    for name in ("src", "data-src"):
        if attributes.get(name):
            add(attributes[name], "", name)
    for name in ("srcset", "data-srcset"):
        for raw_url, descriptor in srcset_items(attributes.get(name, "")):
            add(raw_url, descriptor, name)
    return variants


def variant_score(variant: dict[str, Any]) -> tuple[int, int, int, int]:
    """Prefer an original upload, then the strongest available size hint."""

    url = variant["url"]
    original_upload = int(RESPONSIVE_SUFFIX_RE.search(urlsplit(url).path) is None)
    width = variant.get("width_hint") or 0
    height = variant.get("height_hint") or 0
    srcset = int("srcset" in variant.get("attribute", ""))
    return original_upload, width * max(height, 1), width, srcset


def choose_variant(variants: list[dict[str, Any]]) -> dict[str, Any]:
    return max(variants, key=variant_score)


class FigureParser(HTMLParser):
    """Collect figures and retain enough context for conservative filtering."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.stack: list[tuple[str, str, bool]] = []
        self.article_depth = 0
        self.figure_depth = 0
        self.caption_depth = 0
        self.credit_depth = 0
        self.figure: dict[str, Any] | None = None
        self.figures: list[dict[str, Any]] = []

    def handle_starttag(self, tag: str, attrs) -> None:
        tag = tag.casefold()
        attributes = {str(key).casefold(): value or "" for key, value in attrs}
        classes = clean_text(attributes.get("class", ""))
        is_credit = bool(CREDIT_CLASS_RE.search(classes))

        if tag == "article":
            self.article_depth += 1

        if tag == "figure" and self.figure is None:
            ancestor_classes = " ".join(
                item[1] for item in self.stack if item[1]
            )
            self.figure = {
                "figure_class": classes,
                "ancestor_classes": clean_text(ancestor_classes),
                "inside_article": self.article_depth > 0,
                "variants": [],
                "caption_parts": [],
                "credit_parts": [],
            }
            self.figure_depth = 1
        elif self.figure is not None and tag == "figure":
            self.figure_depth += 1

        if self.figure is not None:
            if tag == "figcaption":
                self.caption_depth += 1
            if is_credit and tag not in VOID_TAGS:
                self.credit_depth += 1
            if tag in {"img", "source"}:
                self.figure["variants"].extend(image_variants(tag, attributes))
        elif tag == "img" and self.article_depth > 0:
            # Older Nobel "Illustrated Presentation" pages often place
            # content images directly in the article without <figure>.
            # Treat each such image as a reviewable figure candidate while
            # retaining ancestor classes for the usual conservative filters.
            self.figures.append(
                {
                    "figure_class": classes,
                    "ancestor_classes": clean_text(
                        " ".join(item[1] for item in self.stack if item[1])
                    ),
                    "inside_article": True,
                    "variants": image_variants(tag, attributes),
                    "caption_parts": [],
                    "credit_parts": [],
                }
            )

        if tag not in VOID_TAGS:
            self.stack.append((tag, classes, is_credit))

    def handle_startendtag(self, tag: str, attrs) -> None:
        self.handle_starttag(tag, attrs)
        self.handle_endtag(tag)

    def handle_data(self, data: str) -> None:
        if self.figure is None:
            return
        text = clean_text(data)
        if not text:
            return
        if self.caption_depth:
            self.figure["caption_parts"].append(text)
        if self.credit_depth:
            self.figure["credit_parts"].append(text)

    def handle_endtag(self, tag: str) -> None:
        tag = tag.casefold()
        if self.figure is not None:
            if tag == "figcaption" and self.caption_depth:
                self.caption_depth -= 1
            if tag == "figure":
                self.figure_depth -= 1
                if self.figure_depth == 0:
                    self.figures.append(self.figure)
                    self.figure = None
                    self.caption_depth = 0
                    self.credit_depth = 0

        matching_index = next(
            (
                index
                for index in range(len(self.stack) - 1, -1, -1)
                if self.stack[index][0] == tag
            ),
            None,
        )
        if matching_index is not None:
            removed = self.stack[matching_index:]
            del self.stack[matching_index:]
            for _, _, was_credit in removed:
                if was_credit and self.credit_depth:
                    self.credit_depth -= 1
        if tag == "article" and self.article_depth:
            self.article_depth -= 1


def split_caption_credit(figure: dict[str, Any]) -> tuple[str, str]:
    caption = clean_text(" ".join(figure["caption_parts"]))
    credit = clean_text(" ".join(figure["credit_parts"]))
    if credit:
        caption = clean_text(caption.replace(credit, "", 1)).strip(" \t\r\n—–-|")
        return caption, credit
    match = CREDIT_TEXT_RE.search(caption)
    if match:
        return (
            caption[: match.start()].strip(" \t\r\n—–-|"),
            caption[match.start() :].strip(),
        )
    return caption, ""


def rejection_and_flags(
    figure: dict[str, Any],
    chosen: dict[str, Any] | None,
    *,
    image_group_count: int,
    alt: str,
    caption: str,
    credit: str,
) -> tuple[list[str], list[str]]:
    reasons: list[str] = []
    flags: list[str] = []
    url = chosen["url"] if chosen else ""
    path = urlsplit(url).path if url else ""
    context = clean_text(
        " ".join(
            (
                figure.get("figure_class", ""),
                figure.get("ancestor_classes", ""),
                alt,
                caption,
                path,
            )
        )
    ).casefold()

    if not chosen:
        reasons.append("no_usable_http_image")
    elif not is_official_url(url):
        reasons.append("not_official_nobel_https_url")
    if urlsplit(url).path.casefold().endswith(".svg"):
        reasons.append("vector_or_logo_asset")
    if re.search(r"\b(?:logotype|logo|institution[-_ ]?mark)\b", context):
        reasons.append("logo_or_institution_mark")
    if re.search(r"\b(?:tracking[-_ ]?pixel|beacon|spacer)\b", context):
        reasons.append("tracking_or_placeholder_image")
    if chosen and (chosen.get("width_hint") or 99) <= 2:
        reasons.append("tracking_or_placeholder_image")
    if re.search(r"\b(?:video[-_ ]?thumbnail|youtube|vimeo)\b", context):
        reasons.append("video_thumbnail")
    if re.search(r"\b(?:portrait|headshot)\b", context):
        reasons.append("portrait")
    if re.search(
        r"\b(?:navigation|navbar|site-footer|site-header|related-posts?|promo(?:tional)?|teaser|carousel)\b",
        context,
    ):
        reasons.append("navigation_or_promotional_graphic")

    if not figure.get("inside_article"):
        flags.append("outside_article")
    if not alt:
        flags.append("missing_alt")
    elif alt.casefold() in {"image", "illustration", "photo", "photograph"}:
        flags.append("generic_alt")
    if not caption:
        flags.append("missing_caption")
    if not credit:
        flags.append("missing_credit")
    if image_group_count > 1:
        flags.append("multiple_images_in_figure")
    if re.search(r"\b(?:photo(?:graph)? of|pictured|laureate)\b", context):
        flags.append("possible_portrait")

    return list(dict.fromkeys(reasons)), list(dict.fromkeys(flags))


def candidates_from_figure(
    figure: dict[str, Any],
    document: SourceDocument,
    document_index: int,
    figure_index: int,
    source_path: str,
) -> list[dict[str, Any]]:
    caption, credit = split_caption_credit(figure)
    grouped: dict[str, list[dict[str, Any]]] = {}
    for variant in figure["variants"]:
        grouped.setdefault(responsive_key(variant["url"]), []).append(variant)
    if not grouped:
        grouped[""] = []

    output: list[dict[str, Any]] = []
    for image_index, (key, variants) in enumerate(grouped.items(), start=1):
        chosen = choose_variant(variants) if variants else None
        alt = next((item["alt"] for item in variants if item.get("alt")), "")
        reasons, flags = rejection_and_flags(
            figure,
            chosen,
            image_group_count=len(grouped),
            alt=alt,
            caption=caption,
            credit=credit,
        )
        identity = key or f"{source_path}:{figure_index}:{image_index}"
        candidate_id = f"image-{hashlib.sha256(identity.encode('utf-8')).hexdigest()[:12]}"
        order_hint = (
            f"{document.source_priority + 1:02d}."
            f"{document.representation_index + 1:02d}."
            f"{figure_index:03d}."
            f"{image_index:02d}"
        )
        occurrence = {
            "source_id": document.source_id,
            "source_path": source_path,
            "document_index": document_index,
            "figure_index": figure_index,
            "image_index": image_index,
            "inside_article": bool(figure.get("inside_article")),
        }
        output.append(
            {
                "candidate_id": candidate_id,
                "source_id": document.source_id,
                "source_path": source_path,
                "order_hint": order_hint,
                "url": chosen["url"] if chosen else None,
                "normalized_url": key or None,
                "width_hint": chosen.get("width_hint") if chosen else None,
                "height_hint": chosen.get("height_hint") if chosen else None,
                "alt": alt,
                "caption": caption,
                "credit": credit,
                "figure_class": figure.get("figure_class", ""),
                "hard_reject": bool(reasons),
                "rejection_reasons": reasons,
                "flags": flags,
                "variant_count": len(variants),
                "occurrences": [occurrence],
                "_chosen_variant": chosen,
            }
        )
    return output


def merge_candidates(candidates: list[dict[str, Any]]) -> list[dict[str, Any]]:
    merged: dict[str, dict[str, Any]] = {}
    for candidate in candidates:
        key = candidate["normalized_url"] or candidate["candidate_id"]
        existing = merged.get(key)
        if existing is None:
            merged[key] = candidate
            continue

        existing["occurrences"].extend(candidate["occurrences"])
        existing["variant_count"] += candidate["variant_count"]
        existing.setdefault("flags", []).append("duplicate_occurrences")

        old_variant = existing.get("_chosen_variant")
        new_variant = candidate.get("_chosen_variant")
        if new_variant and (not old_variant or variant_score(new_variant) > variant_score(old_variant)):
            existing["url"] = candidate["url"]
            existing["width_hint"] = candidate["width_hint"]
            existing["height_hint"] = candidate["height_hint"]
            existing["_chosen_variant"] = new_variant

        # A content occurrence should not be rejected merely because the same
        # asset also appears in a promotional card elsewhere on the page.
        if existing["hard_reject"] and not candidate["hard_reject"]:
            kept_occurrences = existing["occurrences"]
            kept_variant = existing.get("_chosen_variant")
            replacement = candidate
            replacement["occurrences"] = kept_occurrences
            replacement["variant_count"] = existing["variant_count"]
            replacement["_chosen_variant"] = kept_variant
            replacement["url"] = existing["url"]
            replacement["width_hint"] = existing["width_hint"]
            replacement["height_hint"] = existing["height_hint"]
            replacement["flags"].append("duplicate_occurrences")
            merged[key] = replacement
        else:
            for field in ("alt", "caption", "credit"):
                if not existing.get(field) and candidate.get(field):
                    existing[field] = candidate[field]

    output = sorted(merged.values(), key=lambda item: item["order_hint"])
    for candidate in output:
        candidate["flags"] = list(dict.fromkeys(candidate["flags"]))
        candidate.pop("_chosen_variant", None)
    return output


def parse_document(
    document: SourceDocument,
    document_index: int,
    repo_root: Path,
) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    parser = FigureParser()
    parser.feed(document.path.read_text(encoding="utf-8"))
    source_path = repo_relative(document.path, repo_root)
    candidates: list[dict[str, Any]] = []
    for figure_index, figure in enumerate(parser.figures, start=1):
        candidates.extend(
            candidates_from_figure(
                figure,
                document,
                document_index,
                figure_index,
                source_path,
            )
        )
    description = {
        "source_id": document.source_id,
        "path": source_path,
        "sha256": sha256_file(document.path),
        "source_priority": document.source_priority + 1,
        "representation_index": document.representation_index + 1,
        "canonical_url": document.canonical_url,
        "figure_count": len(parser.figures),
    }
    return description, candidates


def safe_local_representation(prize_dir: Path, value: str) -> Path:
    candidate = (prize_dir / value).resolve()
    try:
        candidate.relative_to(prize_dir.resolve())
    except ValueError as exc:
        raise ValueError(f"source representation escapes prize directory: {value}") from exc
    return candidate


def load_prize(prize_dir: Path) -> tuple[Path, dict[str, Any]]:
    prize_path = prize_dir / "prize.json"
    if not prize_path.is_file():
        raise FileNotFoundError(f"canonical prize record not found: {prize_path}")
    data = json.loads(prize_path.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise ValueError(f"canonical prize record must be an object: {prize_path}")
    return prize_path, data


def validate_prize_id(value: str) -> tuple[str, str]:
    normalized = value.replace("\\", "/").strip("/")
    parts = normalized.split("/")
    if len(parts) != 2 or not re.fullmatch(r"[a-z][a-z-]*", parts[0]):
        raise ValueError(f"invalid prize ID: {value}")
    if not re.fullmatch(r"\d{4}", parts[1]):
        raise ValueError(f"invalid prize ID: {value}")
    return parts[0], parts[1]


def documents_for_prize(
    prize_id: str,
    repo_root: Path,
) -> tuple[Path, dict[str, Any], list[SourceDocument]]:
    category, year = validate_prize_id(prize_id)
    prize_dir = repo_root / "prizes" / category / year
    prize_path, prize = load_prize(prize_dir)
    canonical_id = prize.get("id")
    if canonical_id and canonical_id != f"{category}/{year}":
        raise ValueError(
            f"requested prize ID {category}/{year} does not match canonical ID {canonical_id}"
        )

    documents: list[SourceDocument] = []
    sources = prize.get("sources", [])
    if not isinstance(sources, list):
        raise ValueError(f"sources must be an array: {prize_path}")
    for source_priority, desired_id in enumerate(SOURCE_ORDER):
        matches = [
            source
            for source in sources
            if isinstance(source, dict)
            and (source.get("id") == desired_id or source.get("kind") == desired_id)
        ]
        for source in matches:
            source_id = str(source.get("id") or desired_id)
            representations = source.get("representations", [])
            if not isinstance(representations, list):
                continue
            for representation_index, representation in enumerate(representations):
                if not isinstance(representation, dict):
                    continue
                if str(representation.get("format", "")).casefold() != "html":
                    continue
                path_value = representation.get("path")
                if not isinstance(path_value, str) or not path_value:
                    continue
                local_path = safe_local_representation(prize_dir, path_value)
                if local_path.is_file():
                    documents.append(
                        SourceDocument(
                            source_id=source_id,
                            path=local_path,
                            source_priority=source_priority,
                            representation_index=representation_index,
                            canonical_url=representation.get("url"),
                        )
                    )
    return prize_path, prize, documents


def infer_legacy_context(
    html_path: Path,
    repo_root: Path,
) -> tuple[str | None, Path | None, dict[str, Any] | None, str]:
    resolved = html_path.resolve()
    for parent in resolved.parents:
        prize_path = parent / "prize.json"
        if prize_path.is_file():
            _, prize = load_prize(parent)
            relative = resolved.relative_to(parent).as_posix()
            for source in prize.get("sources", []):
                if not isinstance(source, dict):
                    continue
                for representation in source.get("representations", []):
                    if (
                        isinstance(representation, dict)
                        and representation.get("path") == relative
                    ):
                        return (
                            prize.get("id"),
                            prize_path,
                            prize,
                            str(source.get("id") or source.get("kind") or "html-snapshot"),
                        )
            return prize.get("id"), prize_path, prize, "html-snapshot"
    return None, None, None, "html-snapshot"


def build_manifest(target: str | Path, repo_root: Path) -> dict[str, Any]:
    repo_root = repo_root.resolve()
    target_text = str(target)
    target_path = Path(target_text)
    if not target_path.is_absolute():
        target_path = repo_root / target_path

    prize_path: Path | None
    prize: dict[str, Any] | None
    if target_path.is_file():
        prize_id, prize_path, prize, source_id = infer_legacy_context(
            target_path, repo_root
        )
        source_priority = (
            SOURCE_ORDER.index(source_id) if source_id in SOURCE_ORDER else len(SOURCE_ORDER)
        )
        documents = [
            SourceDocument(
                source_id=source_id,
                path=target_path.resolve(),
                source_priority=source_priority,
                representation_index=0,
            )
        ]
        target_kind = "html-snapshot"
    else:
        category, year = validate_prize_id(target_text)
        prize_id = f"{category}/{year}"
        prize_path, prize, documents = documents_for_prize(prize_id, repo_root)
        target_kind = "prize"

    document_descriptions: list[dict[str, Any]] = []
    candidates: list[dict[str, Any]] = []
    for document_index, document in enumerate(documents, start=1):
        description, found = parse_document(document, document_index, repo_root)
        document_descriptions.append(description)
        candidates.extend(found)

    manifest: dict[str, Any] = {
        "manifest_version": MANIFEST_VERSION,
        "target_kind": target_kind,
        "prize_id": prize_id,
        "prize_path": repo_relative(prize_path, repo_root) if prize_path else None,
        "prize_sha256": sha256_file(prize_path) if prize_path else None,
        "source_order": list(SOURCE_ORDER),
        "documents": document_descriptions,
        "candidates": merge_candidates(candidates),
    }
    return manifest


def write_review_file(path: Path, content: str) -> None:
    """Write disposable, ignored review output under the workflow mutex."""

    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8", newline="\n")


def write_manifest(path: Path, manifest: dict[str, Any]) -> None:
    write_review_file(
        path,
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
    )


def write_contact_sheet(path: Path, manifest: dict[str, Any]) -> None:
    cards: list[str] = []
    for candidate in manifest["candidates"]:
        classes = " rejected" if candidate["hard_reject"] else ""
        raw_url = candidate.get("url") or ""
        url = html.escape(raw_url)
        preview_url = url if is_official_url(raw_url) else ""
        image = (
            f'<img src="{preview_url}" alt="" loading="lazy">'
            if preview_url
            else '<div class="missing">No usable image URL</div>'
        )
        labels = []
        if candidate["hard_reject"]:
            labels.append(
                "Hard reject: " + ", ".join(candidate["rejection_reasons"])
            )
        if candidate["flags"]:
            labels.append("Review: " + ", ".join(candidate["flags"]))
        cards.append(
            f"""
<article class="card{classes}">
  <div class="media">{image}</div>
  <h2>{html.escape(candidate["candidate_id"])}</h2>
  <p class="meta">{html.escape(candidate["order_hint"])} · {html.escape(candidate["source_id"])}</p>
  <p>{html.escape(candidate["caption"] or candidate["alt"] or "(no description)")}</p>
  <p class="credit">{html.escape(candidate["credit"] or "(credit missing)")}</p>
  <p class="warning">{html.escape(" | ".join(labels))}</p>
  <p><a href="{url}">{html.escape(candidate.get("url") or "")}</a></p>
</article>"""
        )
    title = f"Overview image candidates — {manifest.get('prize_id') or 'saved HTML'}"
    document = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<style>
body {{ margin: 0; padding: 2rem; background: #f3f1eb; color: #222; font: 15px/1.45 system-ui, sans-serif; }}
h1 {{ margin-top: 0; }}
.grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1rem; }}
.card {{ min-width: 0; padding: 1rem; background: white; border: 2px solid #2d6a4f; border-radius: 8px; }}
.card.rejected {{ border-color: #9b2226; opacity: .72; }}
.media {{ display: grid; place-items: center; min-height: 210px; background: #eee; }}
img {{ display: block; max-width: 100%; max-height: 360px; object-fit: contain; }}
h2 {{ font: 700 1rem/1.2 ui-monospace, monospace; }}
.meta, .credit {{ color: #555; }}
.warning {{ color: #9b2226; font-weight: 650; }}
a {{ overflow-wrap: anywhere; }}
</style>
</head>
<body>
<h1>{html.escape(title)}</h1>
<p>Order is a browsing hint only. No candidate is automatically recommended.</p>
<main class="grid">{''.join(cards)}</main>
</body>
</html>
"""
    write_review_file(path, document)


def default_output_dir(repo_root: Path, prize_id: str) -> Path:
    return repo_root / "tmp" / "overview-images" / prize_id.replace("/", "-")


def cli_summary(
    manifest: dict[str, Any],
    repo_root: Path,
    manifest_path: Path | None,
    contact_sheet_path: Path | None,
) -> dict[str, Any]:
    reviewable = [
        {
            key: candidate.get(key)
            for key in (
                "candidate_id",
                "source_id",
                "order_hint",
                "url",
                "width_hint",
                "height_hint",
                "alt",
                "caption",
                "credit",
                "flags",
            )
        }
        for candidate in manifest["candidates"]
        if not candidate["hard_reject"]
    ]
    return {
        "prize_id": manifest.get("prize_id"),
        "manifest": (
            repo_relative(manifest_path, repo_root) if manifest_path else None
        ),
        "contact_sheet": (
            repo_relative(contact_sheet_path, repo_root)
            if contact_sheet_path
            else None
        ),
        "candidate_count": len(manifest["candidates"]),
        "reviewable_count": len(reviewable),
        "rejected_count": len(manifest["candidates"]) - len(reviewable),
        "reviewable_candidates": reviewable,
    }


def main(argv: list[str] | None = None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("target", help="saved HTML snapshot path or prize ID")
    parser.add_argument("--repo-root", type=Path, default=discover_repo_root())
    parser.add_argument("--manifest", type=Path, help="manifest output path")
    parser.add_argument("--contact-sheet", type=Path, help="contact-sheet HTML path")
    parser.add_argument(
        "--no-default-files",
        action="store_true",
        help="print JSON only; do not create default tmp files for a prize ID",
    )
    parser.add_argument(
        "--full",
        action="store_true",
        help="print the complete manifest instead of the compact review summary",
    )
    args = parser.parse_args(argv)

    try:
        manifest = build_manifest(args.target, args.repo_root)
        manifest_path = args.manifest
        contact_sheet_path = args.contact_sheet
        if (
            manifest["target_kind"] == "prize"
            and not args.no_default_files
            and manifest["prize_id"]
        ):
            output_dir = default_output_dir(args.repo_root.resolve(), manifest["prize_id"])
            manifest_path = manifest_path or output_dir / "manifest.json"
            contact_sheet_path = contact_sheet_path or output_dir / "contact-sheet.html"
        if manifest_path:
            write_manifest(manifest_path.resolve(), manifest)
        if contact_sheet_path:
            write_contact_sheet(contact_sheet_path.resolve(), manifest)
    except (OSError, ValueError, json.JSONDecodeError) as exc:
        parser.exit(2, f"error: {exc}\n")

    output = (
        manifest
        if args.full
        else cli_summary(
            manifest,
            args.repo_root.resolve(),
            manifest_path.resolve() if manifest_path else None,
            contact_sheet_path.resolve() if contact_sheet_path else None,
        )
    )
    print(json.dumps(output, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
