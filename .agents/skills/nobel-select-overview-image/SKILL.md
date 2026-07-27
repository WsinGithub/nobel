---
name: nobel-select-overview-image
description: Select, verify, preserve, and wire a reader-facing overview image within the nobel repository from official NobelPrize.org materials. Use only in this repository when adding or replacing a prize-level hero or at-a-glance image, reviewing overview-image consistency, or handling a displaced official figure.
---

# Nobel Overview Image

The script handles source discovery, responsive-image deduplication, manifests,
safe download, and the canonical edit. The model makes only the semantic and
editorial choice.

## Review candidates

Run:

`.\scripts\nobel.cmd overview-images <category/year>`

The command searches saved canonical HTML in this order: Popular information,
Illustrated information, Press release, Scientific background, then
Presentation speech. It supports both current `<figure>` markup and the
standalone content images used by older illustrated pages. It writes an ignored
manifest and contact sheet under `tmp/overview-images/` and prints only
reviewable candidates.

Inspect the contact sheet. Page order is a heuristic, not a verdict. Prefer the
earliest official editorial image that:

- explains the whole prize rather than one laureate or a late-stage detail;
- remains legible in the shared overview canvas;
- complements the label and one-liner;
- has an adequate caption and complete official credit.

Reject portraits, logos, navigation/promotional graphics, video thumbnails,
and single-branch images when a broader official image exists.

## Apply the reviewed choice

Create an ignored decision JSON:

```json
{
  "prize_id": "physics/2025",
  "candidate_id": "image-...",
  "alt": "Descriptive accessibility text.",
  "caption": "Compact reader-facing explanation.",
  "credit": "Official credit when the manifest lacks it."
}
```

Then run:

`.\scripts\nobel.cmd overview-image-apply <decision.json>`

The command verifies manifest/source hashes, accepts only official Nobel HTTPS
URLs, validates a JPEG/PNG/WebP binary signature, writes a dated
non-overwriting snapshot, and atomically adds `display.figure`.

Automatic apply is intentionally limited to a prize without an existing
figure. Replacements require a manual, reviewed canonical edit so the displaced
official file is preserved and its source treatment is decided in the same
change.

Visually inspect the result, then run `audit`. Leave the full `check` for the
next release/handoff unless code or schema also changed. Do not publish unless
requested separately.
