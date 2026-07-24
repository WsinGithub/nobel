#!/usr/bin/env python3
"""List article figures from a Nobel Popular information HTML snapshot."""

from __future__ import annotations

import argparse
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse


def best_src(attributes: dict[str, str]) -> str | None:
    urls: list[tuple[int, str]] = []
    for key in ("src", "data-src"):
        value = attributes.get(key, "")
        if value.startswith(("http://", "https://")):
            urls.append((0, value))
    for key in ("srcset", "data-srcset"):
        for item in attributes.get(key, "").split(","):
            parts = item.strip().split()
            if not parts:
                continue
            url = parts[0]
            if not url.startswith(("http://", "https://")):
                continue
            width = 0
            if len(parts) > 1 and parts[1].endswith("w"):
                try:
                    width = int(parts[1][:-1])
                except ValueError:
                    pass
            urls.append((width, url))
    if not urls:
        return None
    return max(urls, key=lambda item: item[0])[1]


class FigureParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.article_depth = 0
        self.figure: dict | None = None
        self.figures: list[dict] = []

    def handle_starttag(self, tag: str, attrs) -> None:
        attributes = dict(attrs)
        if tag == "article":
            self.article_depth += 1
        if tag == "figure" and self.article_depth and self.figure is None:
            self.figure = {
                "figure_class": attributes.get("class", ""),
                "images": [],
                "text_parts": [],
            }
            return
        if self.figure is not None and tag in {"img", "source"}:
            url = best_src(attributes)
            if url:
                self.figure["images"].append(
                    {
                        "url": url,
                        "alt": attributes.get("alt", ""),
                    }
                )

    def handle_data(self, data: str) -> None:
        if self.figure is not None and data.strip():
            self.figure["text_parts"].append(data.strip())

    def handle_endtag(self, tag: str) -> None:
        if tag == "figure" and self.figure is not None:
            self.figures.append(self.figure)
            self.figure = None
        if tag == "article" and self.article_depth:
            self.article_depth -= 1


def exclusion_reason(figure: dict) -> str | None:
    image = figure["images"][0] if figure["images"] else {}
    haystack = " ".join(
        [
            image.get("alt", ""),
            figure.get("figure_class", ""),
            " ".join(figure.get("text_parts", [])),
            urlparse(image.get("url", "")).path,
        ]
    ).casefold()
    if not image:
        return "no usable HTTP image"
    if re.search(r"\b(logotype|logo)\b", haystack):
        return "logo or institution mark"
    if image.get("url", "").startswith("data:"):
        return "placeholder image"
    return None


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    parser = argparse.ArgumentParser()
    parser.add_argument("html_path", type=Path)
    args = parser.parse_args()

    document = FigureParser()
    document.feed(args.html_path.read_text(encoding="utf-8"))

    meaningful_rank = 0
    output = []
    for index, figure in enumerate(document.figures, start=1):
        reason = exclusion_reason(figure)
        if reason is None:
            meaningful_rank += 1
        image = figure["images"][0] if figure["images"] else {}
        output.append(
            {
                "document_index": index,
                "meaningful_rank": meaningful_rank if reason is None else None,
                "recommended_by_order": reason is None and meaningful_rank == 1,
                "url": image.get("url"),
                "alt": image.get("alt", ""),
                "figure_class": figure.get("figure_class", ""),
                "caption_or_credit": " ".join(figure.get("text_parts", [])),
                "excluded_reason": reason,
            }
        )

    print(json.dumps(output, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
