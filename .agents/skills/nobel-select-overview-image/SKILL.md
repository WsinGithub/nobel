---
name: nobel-select-overview-image
description: Select, verify, preserve, and wire a reader-facing overview image within the nobel repository using its official NobelPrize.org snapshots, prize schema, generator, and validation workflow. Use only in this repository when adding or replacing a prize-level hero or "at a glance" image, reviewing overview-image consistency, or handling a displaced official figure.
---

# Nobel Overview Image

Choose an official image that communicates the whole awarded breakthrough at a glance. Treat document order as a useful heuristic, not an automatic verdict.

## Find the candidate

1. Start from `prizes/<category>/<year>/sources/popular-information_*.html`.
2. Enumerate article figures from the repository root:

   `python .agents/skills/nobel-select-overview-image/scripts/list_popular_images.py <popular-information.html>`

3. Skip committee or academy logos, portraits, navigation graphics, video thumbnails, promotional cards, tracking pixels, and responsive duplicates.
4. Inspect the first remaining editorial image. Nobel pages often place a prize-wide cover illustration beside the introduction before numbered mechanism figures.
5. Accept it only when it:
   - represents the whole prize rather than one laureate or one late-stage mechanism;
   - remains intelligible at card or 4:3 overview size;
   - complements `display.label` and `display.one_liner`;
   - has an official URL and complete copyright credit.
6. If it fails, inspect later figures and choose the earliest image that passes. Prefer a prize overview over apparatus detail, a single experiment, or a downstream application.
7. Download the selected file as a dated immutable snapshot and inspect it visually before editing data.

## Apply the repository model

1. Update the prize entry in `scripts/build_v04_pilot.py`; do not hand-maintain generated `prize.json`.
2. Store the selected asset under `display.figure` with:
   - `path`
   - parent `source_id`, normally `popular-information`
   - descriptive `alt`
   - one-sentence reader caption
   - complete official `credit`
3. Do not duplicate the active display path as a source representation. Repository validation indexes it through `display.figure`.
4. Never delete a displaced official image from `sources/`. Index it with `figure_source(...)` as a P1 `kind: figure` source.
5. Keep `kind: figure` maintenance records out of the reader-facing Research sources list.

## Heuristic boundaries

- The raw first `<figure>` is often a logo. Use the first meaningful editorial figure.
- A cover image may be unnumbered; do not require `Figure 1`.
- Prefer an embedded Popular information figure over an Open Graph image.
- Treat the first meaningful image as a candidate, not proof.
- For prizes with separate awarded branches, reject an image that depicts only one branch unless no broader official image exists.

## Validate

1. Regenerate canonical records:

   `python scripts/build_v04_pilot.py`

2. Run repository validation:

   `python scripts/validate.py`

3. Regenerate Web data:

   `python scripts/build_web_data.py`

4. Run the repository check before publishing:

   `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\nobel.ps1 check`

Keep archive state, local paths, and P0/P1 maintenance labels out of the reader-facing page.
