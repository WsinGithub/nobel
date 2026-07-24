"""Build the v0.4.1 pilot records from immutable NobelPrize.org snapshots."""

from __future__ import annotations

import html
import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PRIZE_ROOT = ROOT / "prizes"


def stored_representation(
    source_format: str,
    url: str,
    filename: str,
    language: str = "en",
) -> dict:
    return {
        "format": source_format,
        "language": language,
        "url": url,
        "path": f"sources/{filename}",
    }


def document_source(
    source_id: str,
    kind: str,
    page_url: str,
    page_filename: str,
    pdf_url: str,
    pdf_filename: str,
    title: str | None = None,
) -> dict:
    result = {
        "id": source_id,
        "kind": kind,
        "priority": "P1",
        "representations": [
            stored_representation("html", page_url, page_filename),
            stored_representation("pdf", pdf_url, pdf_filename),
        ],
    }
    if title:
        result["title"] = title
    return result


def figure_source(
    source_id: str,
    title: str,
    url: str,
    filename: str,
) -> dict:
    return {
        "id": source_id,
        "title": title,
        "kind": "figure",
        "priority": "P1",
        "representations": [
            stored_representation("jpg", url, filename),
        ],
    }


def lecture_sources(
    category: str,
    year: int,
    slug: str,
    laureate_id: str,
    title: str,
    slides_url: str | None = None,
    slides_filename: str | None = None,
    page_filename: str | None = None,
) -> list[dict]:
    result = [
        {
            "id": f"{laureate_id}-nobel-lecture",
            "title": title,
            "kind": "nobel-lecture",
            "priority": "P1",
            "laureate_ids": [laureate_id],
            "representations": [
                stored_representation(
                    "html",
                    f"https://www.nobelprize.org/prizes/{category}/{year}/{slug}/lecture/",
                    (
                        page_filename
                        or f"{slug}-nobel-lecture-page_2026-07-23.html"
                    ),
                )
            ],
        }
    ]
    if slides_url and slides_filename:
        result.append(
            {
                "id": f"{laureate_id}-lecture-slides",
                "title": title,
                "kind": "lecture-slides",
                "priority": "P0",
                "laureate_ids": [laureate_id],
                "representations": [
                    stored_representation("pdf", slides_url, slides_filename)
                ],
            }
        )
    return result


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
            *lecture_sources(
                "chemistry",
                2024,
                "baker",
                "david-baker",
                "De Novo Protein Design",
                "https://www.nobelprize.org/uploads/2024/12/baker-lecture.pdf",
                "baker-lecture-slides_2026-07-23.pdf",
            ),
            *lecture_sources(
                "chemistry",
                2024,
                "hassabis",
                "demis-hassabis",
                "Accelerating scientific discovery with AI",
                "https://www.nobelprize.org/uploads/2024/12/hassabis-lecture.pdf",
                "hassabis-lecture-slides_2026-07-23.pdf",
            ),
            *lecture_sources(
                "chemistry",
                2024,
                "jumper",
                "john-jumper",
                "Building chemical and biological intuition into protein structure prediction",
                "https://www.nobelprize.org/uploads/2024/12/jumper-lecture.pdf",
                "jumper-lecture-slides_2026-07-23.pdf",
            ),
        ],
        "contributions": [
            {
                "title": "Computational protein design",
                "laureate_ids": ["david-baker"],
                "story": {
                    "question": {
                        "text": (
                            "Can researchers design amino-acid sequences that "
                            "fold into entirely new, functional proteins?"
                        ),
                        "sources": ["popular-information"],
                    },
                    "advance": {
                        "text": (
                            "Baker developed computational methods for protein "
                            "design and demonstrated them by creating proteins "
                            "unlike any found in nature."
                        ),
                        "sources": [
                            "popular-information",
                            "scientific-background",
                        ],
                    },
                    "significance": {
                        "text": (
                            "Designed proteins can be tailored for medicines, "
                            "vaccines, materials and sensors."
                        ),
                        "sources": ["press-release", "popular-information"],
                    },
                },
            },
            {
                "title": "Protein structure prediction",
                "laureate_ids": ["demis-hassabis", "john-jumper"],
                "story": {
                    "question": {
                        "text": (
                            "Can a protein's three-dimensional structure be "
                            "predicted reliably from its amino-acid sequence?"
                        ),
                        "sources": ["popular-information"],
                    },
                    "advance": {
                        "text": (
                            "Hassabis and Jumper developed AlphaFold2, an AI "
                            "model that predicts protein structures with high "
                            "accuracy."
                        ),
                        "sources": [
                            "popular-information",
                            "scientific-background",
                        ],
                    },
                    "significance": {
                        "text": (
                            "AlphaFold2 made structural predictions available "
                            "for virtually all known proteins and accelerated "
                            "research across biology and chemistry."
                        ),
                        "sources": ["press-release", "popular-information"],
                    },
                },
            },
        ],
    },
    {
        "category": "physics",
        "year": 2025,
        "title": "The Nobel Prize in Physics 2025",
        "summary": (
            "summary_2026-07-23.html",
            "https://www.nobelprize.org/prizes/physics/2025/summary/",
        ),
        "laureates": [
            {
                "id": "john-clarke",
                "file": "clarke-facts_2026-07-23.html",
                "url": "https://www.nobelprize.org/prizes/physics/2025/clarke/facts/",
                "born": ("1942", "GB"),
                "affiliations": [
                    ("University of California, Berkeley", "US"),
                ],
            },
            {
                "id": "michel-devoret",
                "file": "devoret-facts_2026-07-23.html",
                "url": "https://www.nobelprize.org/prizes/physics/2025/devoret/facts/",
                "born": ("1953", "FR"),
                "affiliations": [
                    ("Yale University", "US"),
                    ("University of California, Santa Barbara", "US"),
                    ("Google Quantum AI", "US"),
                ],
            },
            {
                "id": "john-martinis",
                "file": "martinis-facts_2026-07-23.html",
                "url": "https://www.nobelprize.org/prizes/physics/2025/martinis/facts/",
                "born": ("1958", None),
                "affiliations": [
                    ("University of California, Santa Barbara", "US"),
                    ("Qolab", "US"),
                ],
            },
        ],
        "extra_sources": [
            document_source(
                "press-release",
                "press-release",
                "https://www.nobelprize.org/prizes/physics/2025/press-release/",
                "press-release_2026-07-23.html",
                "https://www.nobelprize.org/uploads/2025/12/press-physicsprize2025-3.pdf",
                "press-release_2026-07-23.pdf",
            ),
            document_source(
                "popular-information",
                "popular-information",
                "https://www.nobelprize.org/prizes/physics/2025/popular-information/",
                "popular-information_2026-07-23.html",
                "https://www.nobelprize.org/uploads/2025/12/popular-physicsprize2025-4.pdf",
                "popular-information_2026-07-23.pdf",
                "Quantum properties on a human scale",
            ),
            figure_source(
                "popular-information-superconducting-circuit",
                "The superconducting electrical circuit experiment",
                (
                    "https://www.nobelprize.org/uploads/2025/10/"
                    "popular-physicsprize2025-figure6-1024x351.jpg"
                ),
                (
                    "popular-information-superconducting-circuit_"
                    "2026-07-24.jpg"
                ),
            ),
            document_source(
                "scientific-background",
                "scientific-background",
                "https://www.nobelprize.org/prizes/physics/2025/advanced-information/",
                "advanced-information-page_2026-07-23.html",
                "https://www.nobelprize.org/uploads/2025/10/advanced-physicsprize2025.pdf",
                "scientific-background_2026-07-23.pdf",
                "Scientific background to the Nobel Prize in Physics 2025",
            ),
            *lecture_sources(
                "physics",
                2025,
                "clarke",
                "john-clarke",
                "From SLUGs to macroscopic quantum phenomena",
                "https://www.nobelprize.org/uploads/2025/12/lecture-clarke.pdf",
                "clarke-lecture-slides_2026-07-23.pdf",
            ),
            *lecture_sources(
                "physics",
                2025,
                "devoret",
                "michel-devoret",
                "From macroscopic quantum phenomena to artificial atoms",
            ),
            *lecture_sources(
                "physics",
                2025,
                "martinis",
                "john-martinis",
                "Prehistoric Superconducting Qubits",
                "https://www.nobelprize.org/uploads/2025/12/lecture-martinis.pdf",
                "martinis-lecture-slides_2026-07-23.pdf",
            ),
        ],
        "contributions": [
            {
                "title": "Macroscopic quantum tunnelling and energy quantisation in superconducting circuits",
                "laureate_ids": [
                    "john-clarke",
                    "michel-devoret",
                    "john-martinis",
                ],
                "story": {
                    "question": {
                        "text": "Can a system large enough to be held in the hand exhibit quantum tunnelling and discrete energy levels?",
                        "sources": ["popular-information"],
                    },
                    "advance": {
                        "text": "The laureates built and measured a superconducting electrical circuit that displayed macroscopic quantum tunnelling and quantised energy absorption and emission.",
                        "sources": [
                            "popular-information",
                            "scientific-background",
                        ],
                    },
                    "significance": {
                        "text": "The experiments demonstrated quantum mechanics at a macroscopic circuit scale and created opportunities for quantum computing, sensing and cryptography.",
                        "sources": ["press-release", "popular-information"],
                    },
                },
            }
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
            document_source(
                "press-release",
                "press-release",
                "https://www.nobelprize.org/prizes/chemistry/2025/press-release/",
                "press-release_2026-07-23.html",
                "https://www.nobelprize.org/uploads/2025/10/press-chemistryprize2025.pdf",
                "press-release_2026-07-23.pdf",
            ),
            document_source(
                "popular-information",
                "popular-information",
                "https://www.nobelprize.org/prizes/chemistry/2025/popular-information/",
                "popular-information_2026-07-23.html",
                "https://www.nobelprize.org/uploads/2025/11/popular-chemistryprize2025-2.pdf",
                "popular-information_2026-07-23.pdf",
                "They have created new rooms for chemistry",
            ),
            document_source(
                "scientific-background",
                "scientific-background",
                "https://www.nobelprize.org/prizes/chemistry/2025/advanced-information/",
                "advanced-information-page_2026-07-23.html",
                "https://www.nobelprize.org/uploads/2025/10/advanced-chemistryprize2025-1.pdf",
                "scientific-background_2026-07-23.pdf",
                "Metal–organic frameworks",
            ),
            *lecture_sources(
                "chemistry",
                2025,
                "kitagawa",
                "susumu-kitagawa",
                "The Usefulness of the Useless — How MOFs Transformed the Concept of Porous Matter",
            ),
            *lecture_sources(
                "chemistry",
                2025,
                "robson",
                "richard-robson",
                "Design and Construction of Targeted Extended Structures using Pre-Organized Building Blocks",
                "https://www.nobelprize.org/uploads/2025/12/lecture-robson.pdf",
                "robson-lecture-slides_2026-07-23.pdf",
            ),
            *lecture_sources(
                "chemistry",
                2025,
                "yaghi",
                "omar-m-yaghi",
                "Metal-Organic Frameworks – From Molecules to Society",
                "https://www.nobelprize.org/uploads/2025/12/lecture-yaghi.pdf",
                "yaghi-lecture-slides_2026-07-23.pdf",
            )
        ],
        "contributions": [
            {
                "title": "Development of metal–organic frameworks",
                "laureate_ids": [
                    "susumu-kitagawa",
                    "richard-robson",
                    "omar-m-yaghi",
                ],
                "story": {
                    "question": {
                        "text": "Can molecular building blocks be linked into designed, stable architectures with large and tunable internal cavities?",
                        "sources": ["popular-information"],
                    },
                    "advance": {
                        "text": "Robson pioneered open framework structures, while Kitagawa and Yaghi developed flexible and stable metal–organic frameworks whose properties can be tuned through their building blocks.",
                        "sources": [
                            "popular-information",
                            "scientific-background",
                        ],
                    },
                    "significance": {
                        "text": "MOFs enable selective capture, storage, separation and catalysis, with applications including water harvesting, carbon dioxide capture and hydrogen storage.",
                        "sources": ["press-release", "popular-information"],
                    },
                },
            }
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
        "category": "medicine",
        "year": 2025,
        "title": "The Nobel Prize in Physiology or Medicine 2025",
        "summary": (
            "summary_2026-07-23.html",
            "https://www.nobelprize.org/prizes/medicine/2025/summary/",
        ),
        "laureates": [
            {
                "id": "mary-brunkow",
                "file": "brunkow-facts_2026-07-23.html",
                "url": "https://www.nobelprize.org/prizes/medicine/2025/brunkow/facts/",
                "born": ("1961-04-23", "US"),
                "affiliations": [
                    ("Institute for Systems Biology", "US"),
                ],
            },
            {
                "id": "fred-ramsdell",
                "file": "ramsdell-facts_2026-07-23.html",
                "url": "https://www.nobelprize.org/prizes/medicine/2025/ramsdell/facts/",
                "born": ("1960-12-04", "US"),
                "affiliations": [
                    ("Sonoma Biotherapeutics", "US"),
                ],
            },
            {
                "id": "shimon-sakaguchi",
                "file": "sakaguchi-facts_2026-07-23.html",
                "url": "https://www.nobelprize.org/prizes/medicine/2025/sakaguchi/facts/",
                "born": ("1951-01-19", "JP"),
                "affiliations": [
                    ("The University of Osaka", "JP"),
                ],
            },
        ],
        "extra_sources": [
            document_source(
                "press-release",
                "press-release",
                "https://www.nobelprize.org/prizes/medicine/2025/press-release/",
                "press-release_2026-07-23.html",
                "https://www.nobelprize.org/uploads/2025/10/press-medicineprize2025.pdf",
                "press-release_2026-07-23.pdf",
            ),
            document_source(
                "popular-information",
                "popular-information",
                "https://www.nobelprize.org/prizes/medicine/2025/popular-information/",
                "popular-information_2026-07-23.html",
                "https://www.nobelprize.org/uploads/2025/10/popular-medicineprize2025-2.pdf",
                "popular-information_2026-07-23.pdf",
                "They understood how the immune system is kept in check",
            ),
            figure_source(
                "popular-information-regulatory-t-cells",
                "How regulatory T cells protect us",
                "https://www.nobelprize.org/images/175983-large-2x.jpg",
                (
                    "popular-information-regulatory-t-cells_"
                    "2026-07-24.jpg"
                ),
            ),
            document_source(
                "scientific-background",
                "scientific-background",
                "https://www.nobelprize.org/prizes/medicine/2025/advanced-information/",
                "advanced-information-page_2026-07-23.html",
                "https://www.nobelprize.org/uploads/2025/12/advanced-medicineprize2025-2.pdf",
                "scientific-background_2026-07-23.pdf",
                "Immune tolerance: The identification of regulatory T cells and FOXP3",
            ),
            *lecture_sources(
                "medicine",
                2025,
                "brunkow",
                "mary-brunkow",
                "FoxP3/Scurfin: A Key Driver of Peripheral Immune Tolerance",
                "https://www.nobelprize.org/uploads/2026/04/brunkow-lecture-slides.pdf",
                "brunkow-lecture-slides_2026-07-23.pdf",
            ),
            *lecture_sources(
                "medicine",
                2025,
                "ramsdell",
                "fred-ramsdell",
                "From the Manhattan Project to Autoimmune therapy",
                "https://www.nobelprize.org/uploads/2026/04/ramsdell-lecture-slides.pdf",
                "ramsdell-lecture-slides_2026-07-23.pdf",
            ),
            *lecture_sources(
                "medicine",
                2025,
                "sakaguchi",
                "shimon-sakaguchi",
                "Regulatory T cells for Immune Tolerance: Discovery and Clinical Prospects",
                "https://www.nobelprize.org/uploads/2026/05/sakaguchi-lecture-slides.pdf",
                "sakaguchi-lecture-slides_2026-07-23.pdf",
            ),
        ],
        "contributions": [
            {
                "title": "Discovery of regulatory T cells",
                "laureate_ids": ["shimon-sakaguchi"],
                "story": {
                    "question": {
                        "text": "What prevents self-reactive immune cells that escape elimination in the thymus from attacking the body?",
                        "sources": ["popular-information"],
                    },
                    "advance": {
                        "text": "Sakaguchi identified a distinct class of regulatory T cells that restrains harmful immune reactions outside the thymus.",
                        "sources": [
                            "popular-information",
                            "scientific-background",
                        ],
                    },
                    "significance": {
                        "text": "The discovery established peripheral immune tolerance as a fundamental control system and opened a new field of immunology.",
                        "sources": ["press-release", "popular-information"],
                    },
                },
            },
            {
                "title": "Identification of FOXP3 as a key regulator of immune tolerance",
                "laureate_ids": ["mary-brunkow", "fred-ramsdell"],
                "story": {
                    "question": {
                        "text": "Which genetic mechanism gives regulatory T cells their identity and immune-suppressing function?",
                        "sources": ["popular-information"],
                    },
                    "advance": {
                        "text": "Brunkow and Ramsdell traced the scurfy mouse disorder to mutations in Foxp3, linking this transcription factor to regulatory T-cell function and human autoimmune disease.",
                        "sources": [
                            "popular-information",
                            "scientific-background",
                        ],
                    },
                    "significance": {
                        "text": "The result connected a molecular mechanism to peripheral tolerance and supports therapeutic strategies for autoimmunity, cancer and transplantation.",
                        "sources": ["press-release", "popular-information"],
                    },
                },
            },
        ],
    },
    {
        "category": "economic-sciences",
        "year": 2025,
        "title": "The Sveriges Riksbank Prize in Economic Sciences in Memory of Alfred Nobel 2025",
        "summary": (
            "summary_2026-07-23.html",
            "https://www.nobelprize.org/prizes/economic-sciences/2025/summary/",
        ),
        "laureates": [
            {
                "id": "joel-mokyr",
                "file": "mokyr-facts_2026-07-23.html",
                "url": "https://www.nobelprize.org/prizes/economic-sciences/2025/mokyr/facts/",
                "born": ("1946-07-26", "NL"),
                "affiliations": [
                    ("Northwestern University", "US"),
                    (
                        "Eitan Berglas School of Economics, Tel Aviv University",
                        "IL",
                    ),
                ],
            },
            {
                "id": "philippe-aghion",
                "file": "aghion-facts_2026-07-23.html",
                "url": "https://www.nobelprize.org/prizes/economic-sciences/2025/aghion/facts/",
                "born": ("1956-08-17", "FR"),
                "affiliations": [
                    ("Collège de France", "FR"),
                    ("INSEAD", "FR"),
                    ("London School of Economics and Political Science", "GB"),
                ],
            },
            {
                "id": "peter-howitt",
                "file": "howitt-facts_2026-07-23.html",
                "url": "https://www.nobelprize.org/prizes/economic-sciences/2025/howitt/facts/",
                "born": ("1946-05-31", "CA"),
                "affiliations": [
                    ("Brown University", "US"),
                ],
            },
        ],
        "extra_sources": [
            document_source(
                "press-release",
                "press-release",
                "https://www.nobelprize.org/prizes/economic-sciences/2025/press-release/",
                "press-release_2026-07-23.html",
                "https://www.nobelprize.org/uploads/2025/10/press-economicsciences2025-1.pdf",
                "press-release_2026-07-23.pdf",
            ),
            document_source(
                "popular-information",
                "popular-information",
                "https://www.nobelprize.org/prizes/economic-sciences/2025/popular-information/",
                "popular-information_2026-07-23.html",
                "https://www.nobelprize.org/uploads/2025/10/popular-economicsciences2025-3.pdf",
                "popular-information_2026-07-23.pdf",
                "From stagnation to sustained growth",
            ),
            document_source(
                "scientific-background",
                "scientific-background",
                "https://www.nobelprize.org/prizes/economic-sciences/2025/advanced-information/",
                "advanced-information-page_2026-07-23.html",
                "https://www.nobelprize.org/uploads/2025/10/advanced-economicsciencesprize2025-1.pdf",
                "scientific-background_2026-07-23.pdf",
                "Scientific background to the Prize in Economic Sciences 2025",
            ),
            *lecture_sources(
                "economic-sciences",
                2025,
                "mokyr",
                "joel-mokyr",
                "The Past and Future of Innovation: Can Progress be sustained?",
                "https://www.nobelprize.org/uploads/2026/04/mokyr-lecture-slides.pdf",
                "mokyr-lecture-slides_2026-07-23.pdf",
            ),
            *lecture_sources(
                "economic-sciences",
                2025,
                "aghion",
                "philippe-aghion",
                "The Economics of Creative Destruction",
                "https://www.nobelprize.org/uploads/2025/12/lecture-aghion.pdf",
                "aghion-lecture-slides_2026-07-23.pdf",
            ),
            *lecture_sources(
                "economic-sciences",
                2025,
                "howitt",
                "peter-howitt",
                "Creative Destruction and Economic Growth",
            ),
        ],
        "contributions": [
            {
                "title": "Prerequisites for sustained growth through technological progress",
                "laureate_ids": ["joel-mokyr"],
                "story": {
                    "question": {
                        "text": "Why did technological advances begin to generate sustained economic growth after centuries in which stagnation was the norm?",
                        "sources": ["press-release", "popular-information"],
                    },
                    "advance": {
                        "text": "Using historical evidence, Mokyr identified prerequisites that allowed technological knowledge and practical innovation to become a self-sustaining process.",
                        "sources": [
                            "press-release",
                            "scientific-background",
                        ],
                    },
                    "significance": {
                        "text": "The work explains the historical transition from episodic improvements to sustained growth and why the conditions supporting progress cannot be taken for granted.",
                        "sources": ["press-release", "popular-information"],
                    },
                },
            },
            {
                "title": "Theory of sustained growth through creative destruction",
                "laureate_ids": ["philippe-aghion", "peter-howitt"],
                "story": {
                    "question": {
                        "text": "How can recurring innovation, together with the displacement of older technologies and firms, generate long-run economic growth?",
                        "sources": ["popular-information"],
                    },
                    "advance": {
                        "text": "Aghion and Howitt formalised creative destruction in a model where innovations replace earlier products and production methods while driving continued growth.",
                        "sources": [
                            "popular-information",
                            "scientific-background",
                        ],
                    },
                    "significance": {
                        "text": "Their framework makes innovation-driven growth analysable and clarifies how policy, competition and institutions can either support or obstruct continued progress.",
                        "sources": ["press-release", "popular-information"],
                    },
                },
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

CASES += [
    {
        "category": "physics",
        "year": 2024,
        "title": "The Nobel Prize in Physics 2024",
        "summary": (
            "summary_2026-07-24.html",
            "https://www.nobelprize.org/prizes/physics/2024/summary/",
        ),
        "laureates": [
            {
                "id": "john-j-hopfield",
                "file": "hopfield-facts_2026-07-24.html",
                "url": (
                    "https://www.nobelprize.org/prizes/physics/2024/"
                    "hopfield/facts/"
                ),
                "born": ("1933-07-15", "US"),
                "affiliations": [("Princeton University", "US")],
            },
            {
                "id": "geoffrey-hinton",
                "file": "hinton-facts_2026-07-24.html",
                "url": (
                    "https://www.nobelprize.org/prizes/physics/2024/"
                    "hinton/facts/"
                ),
                "born": ("1947-12-06", "GB"),
                "affiliations": [("University of Toronto", "CA")],
            },
        ],
        "extra_sources": [
            document_source(
                "press-release",
                "press-release",
                "https://www.nobelprize.org/prizes/physics/2024/press-release/",
                "press-release_2026-07-24.html",
                (
                    "https://www.nobelprize.org/uploads/2024/11/"
                    "press-physicsprize2024-2.pdf"
                ),
                "press-release_2026-07-24.pdf",
            ),
            document_source(
                "popular-information",
                "popular-information",
                (
                    "https://www.nobelprize.org/prizes/physics/2024/"
                    "popular-information/"
                ),
                "popular-information_2026-07-24.html",
                (
                    "https://www.nobelprize.org/uploads/2024/11/"
                    "popular-physicsprize2024-3.pdf"
                ),
                "popular-information_2026-07-24.pdf",
                "They used physics to find patterns in information",
            ),
            document_source(
                "scientific-background",
                "scientific-background",
                (
                    "https://www.nobelprize.org/prizes/physics/2024/"
                    "advanced-information/"
                ),
                "advanced-information-page_2026-07-24.html",
                (
                    "https://www.nobelprize.org/uploads/2024/11/"
                    "advanced-physicsprize2024-3.pdf"
                ),
                "scientific-background_2026-07-24.pdf",
                (
                    "Foundational discoveries and inventions that enable "
                    "machine learning with artificial neural networks"
                ),
            ),
            *lecture_sources(
                "physics",
                2024,
                "hopfield",
                "john-j-hopfield",
                "Physics is a point of view",
                (
                    "https://www.nobelprize.org/uploads/2025/01/"
                    "hopfield-lecture.pdf"
                ),
                "hopfield-lecture-slides_2026-07-24.pdf",
                page_filename="hopfield-nobel-lecture-page_2026-07-24.html",
            ),
            *lecture_sources(
                "physics",
                2024,
                "hinton",
                "geoffrey-hinton",
                "Boltzmann Machines",
                (
                    "https://www.nobelprize.org/uploads/2024/12/"
                    "hinton-lecture-1.pdf"
                ),
                "hinton-lecture-slides_2026-07-24.pdf",
                page_filename="hinton-nobel-lecture-page_2026-07-24.html",
            ),
        ],
        "contributions": [
            {
                "title": (
                    "Physics-inspired foundations for artificial neural "
                    "networks"
                ),
                "laureate_ids": [
                    "john-j-hopfield",
                    "geoffrey-hinton",
                ],
                "story": {
                    "question": {
                        "text": (
                            "How can a network of simple units store patterns "
                            "and learn characteristic features from data?"
                        ),
                        "sources": ["popular-information"],
                    },
                    "advance": {
                        "text": (
                            "Hopfield created an associative-memory network "
                            "with a physics-inspired energy landscape, while "
                            "Hinton developed the Boltzmann machine to learn "
                            "statistical properties of data."
                        ),
                        "sources": [
                            "popular-information",
                            "scientific-background",
                        ],
                    },
                    "significance": {
                        "text": (
                            "Their work supplied foundational methods for "
                            "modern machine learning with artificial neural "
                            "networks."
                        ),
                        "sources": ["press-release", "popular-information"],
                    },
                },
            }
        ],
    },
    {
        "category": "medicine",
        "year": 2024,
        "title": "The Nobel Prize in Physiology or Medicine 2024",
        "summary": (
            "summary_2026-07-24.html",
            "https://www.nobelprize.org/prizes/medicine/2024/summary/",
        ),
        "laureates": [
            {
                "id": "victor-ambros",
                "file": "ambros-facts_2026-07-24.html",
                "url": (
                    "https://www.nobelprize.org/prizes/medicine/2024/"
                    "ambros/facts/"
                ),
                "born": ("1953-12-01", "US"),
                "affiliations": [("UMass Chan Medical School", "US")],
            },
            {
                "id": "gary-ruvkun",
                "file": "ruvkun-facts_2026-07-24.html",
                "url": (
                    "https://www.nobelprize.org/prizes/medicine/2024/"
                    "ruvkun/facts/"
                ),
                "born": ("1952", "US"),
                "affiliations": [
                    ("Massachusetts General Hospital", "US"),
                    ("Harvard Medical School", "US"),
                ],
            },
        ],
        "extra_sources": [
            document_source(
                "press-release",
                "press-release",
                (
                    "https://www.nobelprize.org/prizes/medicine/2024/"
                    "press-release/"
                ),
                "press-release_2026-07-24.html",
                (
                    "https://www.nobelprize.org/uploads/2024/11/"
                    "press-medicineprize2024.pdf"
                ),
                "press-release_2026-07-24.pdf",
                (
                    "The discovery of microRNA and its role in "
                    "post-transcriptional gene regulation"
                ),
            ),
            document_source(
                "scientific-background",
                "scientific-background",
                (
                    "https://www.nobelprize.org/prizes/medicine/2024/"
                    "advanced-information/"
                ),
                "advanced-information-page_2026-07-24.html",
                (
                    "https://www.nobelprize.org/uploads/2024/10/"
                    "advanced-medicineprize2024-2.pdf"
                ),
                "scientific-background_2026-07-24.pdf",
                (
                    "The discovery of microRNA and its role in "
                    "post-transcriptional gene regulation"
                ),
            ),
            *lecture_sources(
                "medicine",
                2024,
                "ambros",
                "victor-ambros",
                "A marvelous unfolding story of microRNAs",
                (
                    "https://www.nobelprize.org/uploads/2024/12/"
                    "ambros-lecture.pdf"
                ),
                "ambros-lecture-slides_2026-07-24.pdf",
                page_filename="ambros-nobel-lecture-page_2026-07-24.html",
            ),
            *lecture_sources(
                "medicine",
                2024,
                "ruvkun",
                "gary-ruvkun",
                (
                    "A vast and ancient hidden world of microRNAs across "
                    "the eukaryotes"
                ),
                page_filename="ruvkun-nobel-lecture-page_2026-07-24.html",
            ),
        ],
        "contributions": [
            {
                "title": (
                    "Discovery of microRNA-mediated gene regulation"
                ),
                "laureate_ids": ["victor-ambros", "gary-ruvkun"],
                "story": {
                    "question": {
                        "text": (
                            "How do cells with the same genome produce "
                            "different proteins at the right time and place?"
                        ),
                        "sources": ["press-release"],
                    },
                    "advance": {
                        "text": (
                            "Ambros and Ruvkun discovered microRNA and showed "
                            "that these tiny non-coding RNAs regulate gene "
                            "activity by binding to messenger RNA."
                        ),
                        "sources": [
                            "press-release",
                            "scientific-background",
                        ],
                    },
                    "significance": {
                        "text": (
                            "The discovery revealed a previously unknown and "
                            "widely conserved layer of gene regulation that "
                            "is fundamental to development and physiology."
                        ),
                        "sources": [
                            "press-release",
                            "scientific-background",
                        ],
                    },
                },
            }
        ],
    },
    {
        "category": "economic-sciences",
        "year": 2024,
        "title": (
            "The Sveriges Riksbank Prize in Economic Sciences in Memory of "
            "Alfred Nobel 2024"
        ),
        "summary": (
            "summary_2026-07-24.html",
            (
                "https://www.nobelprize.org/prizes/economic-sciences/2024/"
                "summary/"
            ),
        ),
        "laureates": [
            {
                "id": "daron-acemoglu",
                "file": "acemoglu-facts_2026-07-24.html",
                "url": (
                    "https://www.nobelprize.org/prizes/economic-sciences/"
                    "2024/acemoglu/facts/"
                ),
                "born": ("1967-09-03", "TR"),
                "affiliations": [
                    ("Massachusetts Institute of Technology (MIT)", "US")
                ],
            },
            {
                "id": "simon-henry-roberts-johnson",
                "file": "johnson-facts_2026-07-24.html",
                "url": (
                    "https://www.nobelprize.org/prizes/economic-sciences/"
                    "2024/johnson/facts/"
                ),
                "born": ("1963", "GB"),
                "affiliations": [
                    ("Massachusetts Institute of Technology (MIT)", "US")
                ],
            },
            {
                "id": "james-a-robinson",
                "file": "robinson-facts_2026-07-24.html",
                "url": (
                    "https://www.nobelprize.org/prizes/economic-sciences/"
                    "2024/robinson/facts/"
                ),
                "born": ("1960", None),
                "affiliations": [("University of Chicago", "US")],
            },
        ],
        "extra_sources": [
            document_source(
                "press-release",
                "press-release",
                (
                    "https://www.nobelprize.org/prizes/economic-sciences/"
                    "2024/press-release/"
                ),
                "press-release_2026-07-24.html",
                (
                    "https://www.nobelprize.org/uploads/2024/10/"
                    "press-economicsciencesprize2024.pdf"
                ),
                "press-release_2026-07-24.pdf",
            ),
            document_source(
                "popular-information",
                "popular-information",
                (
                    "https://www.nobelprize.org/prizes/economic-sciences/"
                    "2024/popular-information/"
                ),
                "popular-information_2026-07-24.html",
                (
                    "https://www.nobelprize.org/uploads/2024/10/"
                    "popular-economicsciencesprize2024.pdf"
                ),
                "popular-information_2026-07-24.pdf",
                (
                    "They provided an explanation for why some countries "
                    "are rich and others poor"
                ),
            ),
            document_source(
                "scientific-background",
                "scientific-background",
                (
                    "https://www.nobelprize.org/prizes/economic-sciences/"
                    "2024/advanced-information/"
                ),
                "advanced-information-page_2026-07-24.html",
                (
                    "https://www.nobelprize.org/uploads/2024/10/"
                    "advanced-economicsciencesprize2024.pdf"
                ),
                "scientific-background_2026-07-24.pdf",
                (
                    "Institutions and prosperity: Understanding the "
                    "driving forces behind economic differences"
                ),
            ),
            *lecture_sources(
                "economic-sciences",
                2024,
                "acemoglu",
                "daron-acemoglu",
                "Institutions, Technology and Prosperity",
                (
                    "https://www.nobelprize.org/uploads/2025/01/"
                    "acemoglu-lecture.pdf"
                ),
                "acemoglu-lecture-slides_2026-07-24.pdf",
                page_filename="acemoglu-nobel-lecture-page_2026-07-24.html",
            ),
            *lecture_sources(
                "economic-sciences",
                2024,
                "johnson",
                "simon-henry-roberts-johnson",
                (
                    "Disease Environments, the Mortality of Europeans, and "
                    "the Creation of Institutions in the Colonial Era"
                ),
                (
                    "https://www.nobelprize.org/uploads/2024/12/"
                    "johnson-lecture.pdf"
                ),
                "johnson-lecture-slides_2026-07-24.pdf",
                page_filename="johnson-nobel-lecture-page_2026-07-24.html",
            ),
            *lecture_sources(
                "economic-sciences",
                2024,
                "robinson",
                "james-a-robinson",
                "Paths towards the Periphery",
                (
                    "https://www.nobelprize.org/uploads/2024/12/"
                    "robinson-lecture.pdf"
                ),
                "robinson-lecture-slides_2026-07-24.pdf",
                page_filename="robinson-nobel-lecture-page_2026-07-24.html",
            ),
        ],
        "contributions": [
            {
                "title": (
                    "How institutions shape long-run national prosperity"
                ),
                "laureate_ids": [
                    "daron-acemoglu",
                    "simon-henry-roberts-johnson",
                    "james-a-robinson",
                ],
                "story": {
                    "question": {
                        "text": (
                            "Why do large and persistent differences in "
                            "prosperity remain between nations?"
                        ),
                        "sources": ["popular-information"],
                    },
                    "advance": {
                        "text": (
                            "The laureates used the historical formation of "
                            "colonial institutions to establish a causal link "
                            "between institutions and prosperity, and built "
                            "theories of why institutions persist or change."
                        ),
                        "sources": [
                            "popular-information",
                            "scientific-background",
                        ],
                    },
                    "significance": {
                        "text": (
                            "Their work explains why inclusive institutions "
                            "support broad prosperity while extractive "
                            "institutions can lock countries into persistent "
                            "inequality and low growth."
                        ),
                        "sources": ["press-release", "popular-information"],
                    },
                },
            }
        ],
    },
]

DISPLAY_PROFILES = {
    "chemistry/1912": {
        "label": "Grignard Reagents · Catalytic Hydrogenation",
        "one_liner": (
            "Two foundational methods for constructing and transforming "
            "organic molecules."
        ),
        "tags": ["organic-chemistry", "synthesis", "catalysis"],
        "sources": [
            "summary",
            "paul-sabatier-facts",
            "victor-grignard-facts",
        ],
    },
    "chemistry/2007": {
        "label": "Surface Chemistry",
        "one_liner": (
            "How chemical reactions proceed on solid surfaces, from catalysts "
            "to atmospheric chemistry."
        ),
        "tags": ["surface-science", "catalysis"],
        "sources": [
            "summary",
            "popular-information",
            "scientific-background",
        ],
    },
    "chemistry/2024": {
        "label": "Protein Design · Structure Prediction",
        "one_liner": (
            "Designing new proteins and predicting three-dimensional structure "
            "from amino-acid sequences."
        ),
        "tags": ["protein-science", "artificial-intelligence"],
        "sources": ["summary", "popular-information"],
        "figure": {
            "path": "sources/popular-information-overview_2026-07-24.jpg",
            "source_id": "popular-information",
            "alt": (
                "Children assemble protein-like structures while a small "
                "robot observes, representing protein design and AI-based "
                "structure prediction."
            ),
            "caption": (
                "Computational tools can both design new proteins and predict "
                "how amino-acid sequences fold."
            ),
            "credit": (
                "© Johan Jarnestad/The Royal Swedish Academy of Sciences"
            ),
        },
    },
    "chemistry/2025": {
        "label": "Metal–Organic Frameworks (MOFs)",
        "one_liner": (
            "Designable porous crystals that capture, store and separate "
            "molecules."
        ),
        "tags": ["materials-science", "porous-materials", "catalysis"],
        "sources": ["summary", "popular-information", "scientific-background"],
        "figure": {
            "path": "sources/popular-information-overview_2026-07-23.jpg",
            "source_id": "popular-information",
            "alt": (
                "An illustrated house represents the molecular-scale rooms "
                "inside a metal–organic framework."
            ),
            "caption": (
                "MOFs create molecular-scale rooms that can host selected "
                "substances."
            ),
            "credit": (
                "© Johan Jarnestad/The Royal Swedish Academy of Sciences"
            ),
        },
    },
    "medicine/1984": {
        "label": "Immune-System Theory · Monoclonal Antibodies",
        "one_liner": (
            "Conceptual models of immune regulation and a method for producing "
            "specific antibodies."
        ),
        "tags": ["immunology", "antibodies", "biotechnology"],
        "sources": ["summary", "press-release"],
    },
    "medicine/2024": {
        "label": "microRNA · Gene Regulation",
        "one_liner": (
            "Tiny non-coding RNAs that regulate gene activity after "
            "transcription."
        ),
        "tags": ["genetics", "gene-regulation", "microrna"],
        "sources": ["summary", "press-release", "scientific-background"],
        "figure": {
            "path": (
                "sources/press-release-microrna-overview_2026-07-24.jpg"
            ),
            "source_id": "press-release",
            "alt": (
                "A microRNA binds messenger RNA and blocks protein production, "
                "affecting development, physiology and disease."
            ),
            "caption": (
                "microRNAs add a conserved regulatory layer between messenger "
                "RNA and protein production."
            ),
            "credit": (
                "© The Nobel Committee for Physiology or Medicine. "
                "Illustration: Mattias Karlén"
            ),
        },
    },
    "medicine/2025": {
        "label": "Peripheral Immune Tolerance",
        "one_liner": (
            "How regulatory T cells prevent the immune system from attacking "
            "the body."
        ),
        "tags": ["immunology", "regulatory-t-cells", "immune-tolerance"],
        "sources": ["summary", "popular-information", "scientific-background"],
        "figure": {
            "path": (
                "sources/popular-information-carrier_2026-07-24.jpg"
            ),
            "source_id": "popular-information",
            "alt": (
                "An illustrated FOXP3 observer pilots a TREG patrol craft "
                "among cells, depicting regulatory T cells as the immune "
                "system's security guards."
            ),
            "caption": (
                "Regulatory T cells act as the immune system's security "
                "guards, with FOXP3 central to their development."
            ),
            "credit": (
                "© The Nobel Committee for Physiology or Medicine. "
                "Illustration: Mattias Karlén"
            ),
        },
    },
    "physics/1921": {
        "label": "Photoelectric Effect",
        "one_liner": (
            "The law linking light energy to electron emission, a cornerstone "
            "of quantum physics."
        ),
        "tags": ["quantum-physics", "light", "electrons"],
        "sources": ["summary", "albert-einstein-facts"],
    },
    "physics/2024": {
        "label": "Artificial Neural Networks",
        "one_liner": (
            "Hopfield networks and Boltzmann machines that laid foundations "
            "for modern machine learning."
        ),
        "tags": [
            "machine-learning",
            "neural-networks",
            "statistical-physics",
        ],
        "sources": ["summary", "popular-information", "scientific-background"],
        "figure": {
            "path": "sources/popular-information-overview_2026-07-24.jpg",
            "source_id": "popular-information",
            "alt": (
                "A person balances on interconnected nodes of an artificial "
                "neural network."
            ),
            "caption": (
                "Physics-inspired network models made it possible to store "
                "patterns and learn features from data."
            ),
            "credit": (
                "© Johan Jarnestad/The Royal Swedish Academy of Sciences"
            ),
        },
    },
    "physics/2025": {
        "label": "Macroscopic Quantum Tunnelling",
        "one_liner": (
            "Quantum tunnelling and quantised energy revealed in a "
            "superconducting electric circuit."
        ),
        "tags": ["quantum-physics", "superconducting-circuits"],
        "sources": ["summary", "popular-information", "scientific-background"],
        "figure": {
            "path": (
                "sources/popular-information-overview_2026-07-24.jpg"
            ),
            "source_id": "popular-information",
            "alt": (
                "A stylised superconducting circuit links an atomic quantum "
                "symbol to a macroscopic object crossing a barrier."
            ),
            "caption": (
                "A superconducting circuit brings quantum tunnelling and "
                "quantised energy to a human-scale system."
            ),
            "credit": (
                "© Johan Jarnestad/The Royal Swedish Academy of Sciences"
            ),
        },
    },
    "economic-sciences/2024": {
        "label": "Institutions · Prosperity",
        "one_liner": (
            "How inclusive and extractive institutions create persistent "
            "differences in national prosperity."
        ),
        "tags": [
            "institutions",
            "economic-development",
            "political-economy",
        ],
        "sources": ["summary", "popular-information", "scientific-background"],
        "figure": {
            "path": "sources/popular-information-overview_2026-07-24.jpg",
            "source_id": "popular-information",
            "alt": (
                "A mirrored institutional building depicts inclusive and "
                "extractive political and economic systems."
            ),
            "caption": (
                "Institutional structures can distribute power broadly or "
                "concentrate it, shaping long-run prosperity."
            ),
            "credit": (
                "© Johan Jarnestad/The Royal Swedish Academy of Sciences"
            ),
        },
    },
    "economic-sciences/2025": {
        "label": "Innovation-Driven Economic Growth",
        "one_liner": (
            "How technological progress and creative destruction sustain "
            "long-run growth."
        ),
        "tags": ["innovation", "technological-progress", "economic-growth"],
        "sources": ["summary", "popular-information", "scientific-background"],
        "figure": {
            "path": (
                "sources/popular-information-creative-destruction_"
                "2026-07-24.jpg"
            ),
            "source_id": "popular-information",
            "alt": (
                "People carry successive innovation blocks upward while older "
                "blocks and participants are displaced."
            ),
            "caption": (
                "Successive innovations create growth while displacing older "
                "products and firms."
            ),
            "credit": (
                "© Johan Jarnestad/The Royal Swedish Academy of Sciences"
            ),
        },
    },
}

ROLE_PROFILES = {
    "chemistry/1912": {
        "paul-sabatier": {
            "summary": (
                "Developed metal-catalysed hydrogenation into a general method "
                "for transforming organic compounds."
            ),
            "tags": [
                "empirical",
                "engineering",
            ],
            "sources": [
                "paul-sabatier-facts",
            ],
        },
        "victor-grignard": {
            "summary": (
                "Discovered the Grignard reagent and developed it into a "
                "general method for forming carbon–carbon bonds."
            ),
            "tags": [
                "empirical",
                "engineering",
            ],
            "sources": [
                "victor-grignard-facts",
            ],
        },
    },
    "physics/1921": {
        "albert-einstein": {
            "summary": (
                "Explained the photoelectric effect with quantised light and "
                "formulated its frequency–energy law."
            ),
            "tags": [
                "conceptual",
            ],
            "sources": [
                "summary",
                "albert-einstein-facts",
            ],
        },
    },
    "medicine/1984": {
        "niels-jerne": {
            "summary": (
                "Formulated selection, self-recognition and network theories "
                "explaining immune-system specificity and control."
            ),
            "tags": [
                "conceptual",
            ],
            "sources": [
                "niels-jerne-facts",
                "press-release",
            ],
        },
        "georges-kohler": {
            "summary": (
                "Co-developed a cell-fusion method for reproducibly producing "
                "monoclonal antibodies."
            ),
            "tags": [
                "empirical",
                "engineering",
            ],
            "sources": [
                "georges-kohler-facts",
                "press-release",
            ],
        },
        "cesar-milstein": {
            "summary": (
                "Co-developed a cell-fusion method for reproducibly producing "
                "monoclonal antibodies."
            ),
            "tags": [
                "empirical",
                "engineering",
            ],
            "sources": [
                "cesar-milstein-facts",
                "press-release",
            ],
        },
    },
    "chemistry/2007": {
        "gerhard-ertl": {
            "summary": (
                "Developed precise surface-science methods and used them to "
                "map catalytic reactions at the molecular level."
            ),
            "tags": [
                "empirical",
                "engineering",
            ],
            "sources": [
                "gerhard-ertl-facts",
                "popular-information",
                "scientific-background",
            ],
        },
    },
    "chemistry/2024": {
        "david-baker": {
            "summary": (
                "Developed computational methods that design entirely new "
                "proteins from amino-acid building blocks."
            ),
            "tags": [
                "conceptual",
                "engineering",
            ],
            "sources": [
                "david-baker-facts",
                "popular-information",
                "scientific-background",
                "david-baker-nobel-lecture",
                "david-baker-lecture-slides",
            ],
        },
        "demis-hassabis": {
            "summary": (
                "Co-created AlphaFold2, using AI to make accurate protein-"
                "structure prediction broadly usable."
            ),
            "tags": [
                "conceptual",
                "engineering",
            ],
            "sources": [
                "demis-hassabis-facts",
                "popular-information",
                "scientific-background",
                "demis-hassabis-nobel-lecture",
                "demis-hassabis-lecture-slides",
            ],
        },
        "john-jumper": {
            "summary": (
                "Co-developed AlphaFold2 into a highly accurate model for "
                "predicting protein structures at unprecedented scale."
            ),
            "tags": [
                "conceptual",
                "engineering",
            ],
            "sources": [
                "john-jumper-facts",
                "popular-information",
                "scientific-background",
                "john-jumper-nobel-lecture",
                "john-jumper-lecture-slides",
            ],
        },
    },
    "physics/2024": {
        "john-j-hopfield": {
            "summary": (
                "Created an associative-memory network that stores and "
                "reconstructs patterns through a physics-inspired energy "
                "landscape."
            ),
            "tags": [
                "conceptual",
            ],
            "sources": [
                "john-j-hopfield-facts",
                "popular-information",
                "scientific-background",
                "john-j-hopfield-nobel-lecture",
                "john-j-hopfield-lecture-slides",
            ],
        },
        "geoffrey-hinton": {
            "summary": (
                "Developed the Boltzmann machine, enabling neural networks "
                "to learn characteristic features from data."
            ),
            "tags": [
                "conceptual",
                "engineering",
            ],
            "sources": [
                "geoffrey-hinton-facts",
                "popular-information",
                "scientific-background",
                "geoffrey-hinton-nobel-lecture",
                "geoffrey-hinton-lecture-slides",
            ],
        },
    },
    "medicine/2024": {
        "victor-ambros": {
            "summary": (
                "Discovered that lin-4 encodes a tiny regulatory RNA and "
                "helped reveal how it suppresses a target messenger RNA."
            ),
            "tags": [
                "empirical",
            ],
            "sources": [
                "victor-ambros-facts",
                "press-release",
                "scientific-background",
                "victor-ambros-nobel-lecture",
                "victor-ambros-lecture-slides",
            ],
        },
        "gary-ruvkun": {
            "summary": (
                "Identified microRNA target regulation and helped show that "
                "this mechanism is conserved across multicellular organisms."
            ),
            "tags": [
                "empirical",
            ],
            "sources": [
                "gary-ruvkun-facts",
                "press-release",
                "scientific-background",
                "gary-ruvkun-nobel-lecture",
            ],
        },
    },
    "economic-sciences/2024": {
        "daron-acemoglu": {
            "summary": (
                "Co-developed empirical evidence linking institutions to "
                "prosperity and theories explaining institutional persistence "
                "and change."
            ),
            "tags": [
                "conceptual",
                "empirical",
            ],
            "sources": [
                "daron-acemoglu-facts",
                "popular-information",
                "scientific-background",
                "daron-acemoglu-nobel-lecture",
                "daron-acemoglu-lecture-slides",
            ],
        },
        "simon-henry-roberts-johnson": {
            "summary": (
                "Co-developed the historical empirical strategy showing how "
                "colonial institutions caused persistent prosperity gaps."
            ),
            "tags": [
                "empirical",
            ],
            "sources": [
                "simon-henry-roberts-johnson-facts",
                "popular-information",
                "scientific-background",
                "simon-henry-roberts-johnson-nobel-lecture",
                "simon-henry-roberts-johnson-lecture-slides",
            ],
        },
        "james-a-robinson": {
            "summary": (
                "Co-developed evidence and models explaining why inclusive "
                "or extractive institutions persist and change."
            ),
            "tags": [
                "conceptual",
                "empirical",
            ],
            "sources": [
                "james-a-robinson-facts",
                "popular-information",
                "scientific-background",
                "james-a-robinson-nobel-lecture",
                "james-a-robinson-lecture-slides",
            ],
        },
    },
    "chemistry/2025": {
        "richard-robson": {
            "summary": (
                "Proposed and demonstrated rationally designed open molecular "
                "frameworks."
            ),
            "tags": [
                "conceptual",
                "empirical",
            ],
            "sources": [
                "richard-robson-facts",
                "popular-information",
                "scientific-background",
            ],
        },
        "susumu-kitagawa": {
            "summary": (
                "Demonstrated stable gas adsorption and developed flexible "
                "MOFs."
            ),
            "tags": [
                "empirical",
                "engineering",
            ],
            "sources": [
                "susumu-kitagawa-facts",
                "popular-information",
                "scientific-background",
            ],
        },
        "omar-m-yaghi": {
            "summary": (
                "Established stable, highly porous frameworks and systematic "
                "structural variation."
            ),
            "tags": [
                "conceptual",
                "engineering",
            ],
            "sources": [
                "omar-m-yaghi-facts",
                "popular-information",
                "scientific-background",
            ],
        },
    },
    "medicine/2025": {
        "mary-brunkow": {
            "summary": (
                "Co-identified Foxp3 in scurfy mice and helped prove that its "
                "mutation causes autoimmune disease."
            ),
            "tags": [
                "empirical",
            ],
            "sources": [
                "mary-brunkow-facts",
                "popular-information",
                "scientific-background",
            ],
        },
        "fred-ramsdell": {
            "summary": (
                "Co-identified Foxp3 and linked its mutations in mice and "
                "humans to severe autoimmune disease."
            ),
            "tags": [
                "empirical",
            ],
            "sources": [
                "fred-ramsdell-facts",
                "popular-information",
                "scientific-background",
            ],
        },
        "shimon-sakaguchi": {
            "summary": (
                "Discovered regulatory T cells and showed that Foxp3 controls "
                "their development."
            ),
            "tags": [
                "empirical",
            ],
            "sources": [
                "shimon-sakaguchi-facts",
                "popular-information",
                "scientific-background",
            ],
        },
    },
    "physics/2025": {
        "john-clarke": {
            "summary": (
                "Led the Berkeley superconducting-circuit program that "
                "established macroscopic quantum behaviour."
            ),
            "tags": [
                "empirical",
                "engineering",
            ],
            "sources": [
                "john-clarke-facts",
                "popular-information",
                "scientific-background",
                "john-clarke-nobel-lecture",
                "john-clarke-lecture-slides",
            ],
        },
        "michel-devoret": {
            "summary": (
                "Co-developed the low-noise Josephson-junction experiments "
                "that exposed macroscopic quantum effects."
            ),
            "tags": [
                "empirical",
                "engineering",
            ],
            "sources": [
                "michel-devoret-facts",
                "popular-information",
                "scientific-background",
                "michel-devoret-nobel-lecture",
            ],
        },
        "john-martinis": {
            "summary": (
                "Co-executed the decisive circuit measurements and later "
                "extended quantised circuits toward superconducting qubits."
            ),
            "tags": [
                "empirical",
                "engineering",
            ],
            "sources": [
                "john-martinis-facts",
                "popular-information",
                "scientific-background",
                "john-martinis-nobel-lecture",
                "john-martinis-lecture-slides",
            ],
        },
    },
    "economic-sciences/2025": {
        "joel-mokyr": {
            "summary": (
                "Used economic history to identify the knowledge and social "
                "conditions that make technological growth self-sustaining."
            ),
            "tags": [
                "conceptual",
                "empirical",
            ],
            "sources": [
                "joel-mokyr-facts",
                "popular-information",
                "scientific-background",
            ],
        },
        "philippe-aghion": {
            "summary": (
                "Jointly built a general-equilibrium model linking creative "
                "destruction, firm-level innovation and long-run growth."
            ),
            "tags": [
                "conceptual",
            ],
            "sources": [
                "philippe-aghion-facts",
                "popular-information",
                "scientific-background",
            ],
        },
        "peter-howitt": {
            "summary": (
                "Jointly built a general-equilibrium model linking creative "
                "destruction, firm-level innovation and long-run growth."
            ),
            "tags": [
                "conceptual",
            ],
            "sources": [
                "peter-howitt-facts",
                "popular-information",
                "scientific-background",
            ],
        },
    },
}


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
    prize_id = f"{case['category']}/{case['year']}"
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
        born = {"date": config["born"][0]}
        if len(config["born"]) > 1 and config["born"][1]:
            born["country"] = config["born"][1]
        laureate = {
            "id": config["id"],
            "name": facts["name"],
            "share": facts["share"],
            "motivation": facts["motivation"],
            "born": born,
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
        role_profile = ROLE_PROFILES.get(prize_id, {}).get(config["id"])
        if role_profile:
            laureate["role"] = role_profile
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
        "schema": "nobel-prize/0.4.1",
        "id": prize_id,
        "category": case["category"],
        "year": case["year"],
        "title": case["title"],
        "summary": summary,
        "laureates": laureates,
        "sources": sources,
    }
    if prize_id in DISPLAY_PROFILES:
        result["display"] = DISPLAY_PROFILES[prize_id]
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
