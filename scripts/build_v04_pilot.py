"""Build the v0.4 pilot records from immutable NobelPrize.org snapshots."""

from __future__ import annotations

import html
import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PRIZE_ROOT = ROOT / "prizes"


CASES = [
    {
        "category": "chemistry",
        "year": 1912,
        "title": "The Nobel Prize in Chemistry 1912",
        "summary": (
            "summary_2026-07-22.html",
            "https://www.nobelprize.org/prizes/chemistry/1912/summary/",
        ),
        "laureates": [
            {
                "id": "paul-sabatier",
                "file": "sabatier-facts_2026-07-22.html",
                "url": "https://www.nobelprize.org/prizes/chemistry/1912/sabatier/facts/",
                "born": ("1854-11-05", "FR"),
                "died": ("1941-08-14", "FR"),
                "affiliations": [("Toulouse University", "FR")],
            },
            {
                "id": "victor-grignard",
                "file": "grignard-facts_2026-07-22.html",
                "url": "https://www.nobelprize.org/prizes/chemistry/1912/grignard/facts/",
                "born": ("1871-05-06", "FR"),
                "died": ("1935-12-13", "FR"),
                "affiliations": [("Nancy University", "FR")],
            },
        ],
        "extra_sources": [],
    },
    {
        "category": "chemistry",
        "year": 2007,
        "title": "The Nobel Prize in Chemistry 2007",
        "summary": (
            "summary_2026-07-22.html",
            "https://www.nobelprize.org/prizes/chemistry/2007/summary/",
        ),
        "laureates": [
            {
                "id": "gerhard-ertl",
                "file": "ertl-facts_2026-07-22.html",
                "url": "https://www.nobelprize.org/prizes/chemistry/2007/ertl/facts/",
                "born": ("1936-10-10", "DE"),
                "affiliations": [
                    ("Fritz-Haber-Institut der Max-Planck-Gesellschaft", "DE")
                ],
            }
        ],
        "extra_sources": [
            (
                "press-release",
                "press-release",
                "P1",
                "html",
                "https://www.nobelprize.org/prizes/chemistry/2007/press-release/",
                "press-release_2026-07-22.html",
            ),
            (
                "popular-information",
                "popular-information",
                "P1",
                "html",
                "https://www.nobelprize.org/prizes/chemistry/2007/popular-information/",
                "popular-information_2026-07-22.html",
            ),
            (
                "scientific-background",
                "scientific-background",
                "P1",
                "pdf",
                "https://www.nobelprize.org/uploads/2018/06/advanced-chemistryprize2007-1.pdf",
                "advanced-information_2026-07-22.pdf",
            ),
        ],
    },
    {
        "category": "chemistry",
        "year": 2024,
        "title": "The Nobel Prize in Chemistry 2024",
        "summary": (
            "chemistry-2024-summary_2026-07-22.html",
            "https://www.nobelprize.org/prizes/chemistry/2024/summary/",
        ),
        "laureates": [
            {
                "id": "david-baker",
                "file": "david-baker-facts_2026-07-22.html",
                "url": "https://www.nobelprize.org/prizes/chemistry/2024/baker/facts/",
                "born": ("1962", "US"),
                "affiliations": [
                    ("University of Washington", "US"),
                    ("Howard Hughes Medical Institute", "US"),
                ],
            },
            {
                "id": "demis-hassabis",
                "file": "demis-hassabis-facts_2026-07-22.html",
                "url": "https://www.nobelprize.org/prizes/chemistry/2024/hassabis/facts/",
                "born": ("1976-07-27", "GB"),
                "affiliations": [("Google DeepMind", "GB")],
            },
            {
                "id": "john-jumper",
                "file": "john-jumper-facts_2026-07-22.html",
                "url": "https://www.nobelprize.org/prizes/chemistry/2024/jumper/facts/",
                "born": ("1985", "US"),
                "affiliations": [("Google DeepMind", "GB")],
            },
        ],
        "extra_sources": [
            (
                "press-release",
                "press-release",
                "P1",
                "html",
                "https://www.nobelprize.org/prizes/chemistry/2024/press-release/",
                "press-release_2026-07-22.html",
            ),
            (
                "popular-information",
                "popular-information",
                "P1",
                "html",
                "https://www.nobelprize.org/prizes/chemistry/2024/popular-information/",
                "popular-information_2026-07-22.html",
            ),
            (
                "scientific-background",
                "scientific-background",
                "P1",
                "pdf",
                "https://www.nobelprize.org/uploads/2024/10/advanced-chemistryprize2024.pdf",
                "advanced-chemistryprize2024_2026-07-22.pdf",
            ),
            {
                "id": "david-baker-nobel-lecture",
                "title": "De Novo Protein Design",
                "kind": "nobel-lecture",
                "priority": "P1",
                "laureate_ids": ["david-baker"],
                "representations": [
                    {
                        "format": "html",
                        "language": "en",
                        "url": "https://www.nobelprize.org/prizes/chemistry/2024/baker/lecture/",
                        "path": "sources/baker-nobel-lecture-page_2026-07-23.html",
                    },
                    {
                        "format": "pdf",
                        "language": "en",
                        "url": "https://www.nobelprize.org/uploads/2024/12/baker-lecture.pdf",
                        "path": "sources/baker-nobel-lecture_2026-07-23.pdf",
                    },
                ],
            },
            {
                "id": "demis-hassabis-nobel-lecture",
                "title": "Accelerating scientific discovery with AI",
                "kind": "nobel-lecture",
                "priority": "P1",
                "laureate_ids": ["demis-hassabis"],
                "representations": [
                    {
                        "format": "html",
                        "language": "en",
                        "url": "https://www.nobelprize.org/prizes/chemistry/2024/hassabis/lecture/",
                        "path": "sources/hassabis-nobel-lecture-page_2026-07-23.html",
                    },
                    {
                        "format": "pdf",
                        "language": "en",
                        "url": "https://www.nobelprize.org/uploads/2024/12/hassabis-lecture.pdf",
                        "path": "sources/hassabis-nobel-lecture_2026-07-23.pdf",
                    },
                ],
            },
            {
                "id": "john-jumper-nobel-lecture",
                "title": "Building chemical and biological intuition into protein structure prediction",
                "kind": "nobel-lecture",
                "priority": "P1",
                "laureate_ids": ["john-jumper"],
                "representations": [
                    {
                        "format": "html",
                        "language": "en",
                        "url": "https://www.nobelprize.org/prizes/chemistry/2024/jumper/lecture/",
                        "path": "sources/jumper-nobel-lecture-page_2026-07-23.html",
                    },
                    {
                        "format": "pdf",
                        "language": "en",
                        "url": "https://www.nobelprize.org/uploads/2024/12/jumper-lecture.pdf",
                        "path": "sources/jumper-nobel-lecture_2026-07-23.pdf",
                    },
                ],
            },
        ],
        "contributions": [
            {
                "title": "Computational protein design",
                "laureate_ids": ["david-baker"],
            },
            {
                "title": "Protein structure prediction",
                "laureate_ids": ["demis-hassabis", "john-jumper"],
            },
        ],
    },
    {
        "category": "chemistry",
        "year": 2025,
        "title": "The Nobel Prize in Chemistry 2025",
        "summary": (
            "summary_2026-07-23.html",
            "https://www.nobelprize.org/prizes/chemistry/2025/summary/",
        ),
        "laureates": [
            {
                "id": "susumu-kitagawa",
                "file": "kitagawa-facts_2026-07-23.html",
                "url": "https://www.nobelprize.org/prizes/chemistry/2025/kitagawa/facts/",
                "born": ("1951-07-04", "JP"),
                "affiliations": [("Kyoto University", "JP")],
            },
            {
                "id": "richard-robson",
                "file": "robson-facts_2026-07-23.html",
                "url": "https://www.nobelprize.org/prizes/chemistry/2025/robson/facts/",
                "born": ("1937-06-04", "GB"),
                "affiliations": [("University of Melbourne", "AU")],
            },
            {
                "id": "omar-m-yaghi",
                "file": "yaghi-facts_2026-07-23.html",
                "url": "https://www.nobelprize.org/prizes/chemistry/2025/yaghi/facts/",
                "born": ("1965-02-09", "JO"),
                "affiliations": [("University of California, Berkeley", "US")],
            },
        ],
        "extra_sources": [
            (
                "press-release",
                "press-release",
                "P1",
                "html",
                "https://www.nobelprize.org/prizes/chemistry/2025/press-release/",
                "press-release_2026-07-23.html",
            )
        ],
    },
    {
        "category": "medicine",
        "year": 1984,
        "title": "The Nobel Prize in Physiology or Medicine 1984",
        "summary": (
            "summary_2026-07-23.html",
            "https://www.nobelprize.org/prizes/medicine/1984/summary/",
        ),
        "laureates": [
            {
                "id": "niels-jerne",
                "file": "jerne-facts_2026-07-23.html",
                "url": "https://www.nobelprize.org/prizes/medicine/1984/jerne/facts/",
                "born": ("1911-12-23", "GB"),
                "died": ("1994-10-07", "FR"),
                "affiliations": [("Basel Institute for Immunology", "CH")],
            },
            {
                "id": "georges-kohler",
                "file": "kohler-facts_2026-07-23.html",
                "url": "https://www.nobelprize.org/prizes/medicine/1984/kohler/facts/",
                "born": ("1946-04-17", "DE"),
                "died": ("1995-03-01", "DE"),
                "affiliations": [("Basel Institute for Immunology", "CH")],
            },
            {
                "id": "cesar-milstein",
                "file": "milstein-facts_2026-07-23.html",
                "url": "https://www.nobelprize.org/prizes/medicine/1984/milstein/facts/",
                "born": ("1927-10-08", "AR"),
                "died": ("2002-03-24", "GB"),
                "affiliations": [
                    ("MRC Laboratory of Molecular Biology", "GB")
                ],
            },
        ],
        "extra_sources": [
            (
                "press-release",
                "press-release",
                "P1",
                "html",
                "https://www.nobelprize.org/prizes/medicine/1984/press-release/",
                "press-release_2026-07-23.html",
            )
        ],
        "contributions": [
            {
                "title": "Theories of immune-system specificity and regulation",
                "laureate_ids": ["niels-jerne"],
            },
            {
                "title": "Principle for producing monoclonal antibodies",
                "laureate_ids": ["georges-kohler", "cesar-milstein"],
            },
        ],
    },
    {
        "category": "physics",
        "year": 1921,
        "title": "The Nobel Prize in Physics 1921",
        "summary": (
            "summary_2026-07-23.html",
            "https://www.nobelprize.org/prizes/physics/1921/summary/",
        ),
        "summary_notes": [
            {
                "text": "Albert Einstein received his Nobel Prize one year later, in 1922.",
                "sources": ["summary"],
            }
        ],
        "laureates": [
            {
                "id": "albert-einstein",
                "file": "einstein-facts_2026-07-23.html",
                "url": "https://www.nobelprize.org/prizes/physics/1921/einstein/facts/",
                "born": ("1879-03-14", "DE"),
                "died": ("1955-04-18", "US"),
                "affiliations": [
                    (
                        "Kaiser-Wilhelm-Institut (now Max-Planck-Institut) für Physik",
                        "DE",
                    )
                ],
            }
        ],
        "extra_sources": [],
    },
]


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
        raise ValueError(f"summary statement not found in {path}")
    return html.unescape(match.group(1))


def extract_fact(path: Path, pattern: str, label: str) -> str:
    source = path.read_text(encoding="utf-8")
    match = re.search(pattern, source, re.IGNORECASE | re.DOTALL)
    if not match:
        raise ValueError(f"{label} not found in {path}")
    return clean_html(match.group(1))


def extract_facts(path: Path) -> dict[str, str]:
    return {
        "name": extract_fact(
            path,
            r'<div class="content">\s*<p>\s*(.*?)<br>',
            "name",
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


def source_record(
    source_id: str,
    kind: str,
    priority: str,
    source_format: str,
    url: str,
    filename: str,
    laureate_ids: list[str] | None = None,
) -> dict:
    result = {
        "id": source_id,
        "kind": kind,
        "priority": priority,
    }
    if laureate_ids:
        result["laureate_ids"] = laureate_ids
    result["representations"] = [
        {
            "format": source_format,
            "language": "en",
            "url": url,
            "path": f"sources/{filename}",
        }
    ]
    return result


def build_case(case: dict) -> dict:
    prize_dir = PRIZE_ROOT / case["category"] / str(case["year"])
    source_dir = prize_dir / "sources"
    summary_file, summary_url = case["summary"]
    summary = {
        "statement": extract_summary(source_dir / summary_file),
        "source_id": "summary",
    }
    if case.get("summary_notes"):
        summary["notes"] = case["summary_notes"]

    sources = [
        source_record(
            "summary",
            "summary",
            "P0",
            "html",
            summary_url,
            summary_file,
        )
    ]
    laureates = []
    for config in case["laureates"]:
        facts = extract_facts(source_dir / config["file"])
        laureate = {
            "id": config["id"],
            "name": facts["name"],
            "share": facts["share"],
            "motivation": facts["motivation"],
            "born": {
                "date": config["born"][0],
                "country": config["born"][1],
            },
        }
        if config.get("died"):
            laureate["died"] = {
                "date": config["died"][0],
                "country": config["died"][1],
            }
        laureate["affiliations_at_award"] = [
            {"organization": name, "country": country}
            for name, country in config["affiliations"]
        ]
        laureate["work"] = {"official_text": facts["work"]}
        laureate["facts_source_id"] = f"{config['id']}-facts"
        laureates.append(laureate)
        sources.append(
            source_record(
                f"{config['id']}-facts",
                "laureate-facts",
                "P0",
                "html",
                config["url"],
                config["file"],
                [config["id"]],
            )
        )

    for values in case["extra_sources"]:
        if isinstance(values, dict):
            sources.append(values)
        else:
            sources.append(source_record(*values))

    result = {
        "schema": "nobel-prize/0.4",
        "id": f"{case['category']}/{case['year']}",
        "category": case["category"],
        "year": case["year"],
        "title": case["title"],
        "summary": summary,
        "laureates": laureates,
        "sources": sources,
    }
    if case.get("contributions"):
        result["contributions"] = case["contributions"]
    return result


def main() -> None:
    for case in CASES:
        record = build_case(case)
        path = PRIZE_ROOT / case["category"] / str(case["year"]) / "prize.json"
        path.write_text(
            json.dumps(record, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        print(f"Wrote {path.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
