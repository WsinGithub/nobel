---
name: nobel-select-overview-image
description: Select, verify, preserve, and wire a reader-facing overview image within the nobel repository from official NobelPrize.org materials. Use only in this repository when adding or replacing a prize-level hero or at-a-glance image, reviewing overview-image consistency, or handling a displaced official figure.
---

# Nobel Overview Image

Choose an official image that communicates the whole awarded breakthrough at a
glance. Treat page order as a useful heuristic, never as an automatic verdict.

## Find candidates

1. Start with the saved Popular information HTML. If it has no suitable
   editorial figure, inspect saved Press release, Scientific background, and
   Presentation speech materials in that order.
2. Enumerate HTML candidates from the repository root:

   `.\scripts\nobel.cmd overview-images <saved-html-path>`

3. Reject logos, portraits, navigation graphics, video thumbnails,
   promotional cards, tracking pixels, and responsive duplicates.
4. Inspect the first meaningful editorial image. Accept it only when it:
   - represents the whole prize rather than one laureate or late-stage detail;
   - remains intelligible in the shared overview-media canvas;
   - complements `display.label` and `display.one_liner`;
   - has an official URL and complete copyright credit.
5. If it fails, choose the earliest later candidate that passes. For a
   multi-branch prize, reject a figure depicting only one branch when a broader
   official image exists.
6. Save the selected file as a dated immutable snapshot under the prize's
   `sources/` directory, use an extension matching its actual binary signature
   rather than trusting the URL suffix, and inspect it visually.

Prefer an embedded editorial figure over an Open Graph preview. An unnumbered
cover illustration may be better than Figure 1.

## Update the canonical record

Edit the prize's canonical `prize.json` directly. Set `display.figure` with:

- `path`;
- the parent logical `source_id`;
- descriptive `alt`;
- a compact reader-facing `caption`;
- complete official `credit`.

Do not add the active display file as a duplicate source representation.
Preserve a displaced official image in `sources/`; retain or add a logical
`kind: figure` record only when it belongs in the canonical source inventory.
Do not run the legacy full-corpus builder as a routine image update.

## Validate

Run:

1. `.\scripts\nobel.cmd audit`
2. `.\scripts\nobel.cmd check`

Keep archive state, filesystem paths, source priority, and other maintenance
metadata out of the reader-facing page. Do not publish unless the user requests
it separately.
