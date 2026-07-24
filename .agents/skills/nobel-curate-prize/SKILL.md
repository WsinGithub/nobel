---
name: nobel-curate-prize
description: Research, add, repair, or enrich one Nobel prize dossier in the nobel repository from official NobelPrize.org materials. Use in this repository when creating a prize directory, completing Summary, Facts, Work, or available lecture slides, adding display, contribution, or laureate-role metadata, or checking one prize before repository validation.
---

# Nobel Curate Prize

Curate one prize from official evidence while keeping `prize.json` canonical,
source snapshots immutable, and reader-facing synthesis separate from exact
official text.

## Establish the record

1. Read `AGENTS.md`, `schemas/v0.4.1/prize.schema.json`, and
   `docs/research-priorities.md`.
2. Inspect `git status`, then work only in `prizes/<category>/<year>/` and
   expected derived outputs. Preserve unrelated user changes.
3. Inspect the target directory before downloading or editing anything. If an
   audited `prize.json` already exists, enrich it in place and review a
   target-scoped diff; never regenerate or replace it wholesale.
4. Use NobelPrize.org as the authoritative source. Preserve each first
   downloaded file as a dated, immutable snapshot under the prize's `sources/`
   directory. Never overwrite an existing snapshot. If the same official page
   has changed, stop and record the versioning issue in `analysis/` instead of
   creating an ambiguous second representation.
5. Model one logical source with multiple representations when HTML and PDF
   carry the same material. Do not create an entity for every file.

## Complete P0 first

Preserve the following official wording without paraphrasing:

- the complete Summary statement;
- every laureate's name, share, and motivation;
- every laureate Facts page's complete Work text;
- birth, death, and award-time affiliation country only when the official
  page states them;
- official lecture-slide PDFs when available.

Treat lecture slides as availability-based P0: save them when the official site
provides them, but do not create placeholders or fail an older prize when none
exist. Associate each slide source with its laureate through `laureate_ids`.
Every slide source must have a matching `nobel-lecture` HTML source for the same
laureate, and both sources must use the official lecture title.

Run `.\scripts\nobel.cmd audit` after P0 and before adding P1 synthesis.

## Add P1 synthesis

Only after P0 is complete:

1. Write a concise noun-phrase `display.label`, a one-sentence
   `display.one_liner`, and a small set of useful topic tags.
2. Summarize each laureate's distinct contribution in `role.summary`.
3. Tag contribution mode with one or more of:
   - `conceptual` for concepts, theory, mechanisms, or models;
   - `empirical` for experiments, observations, measurement, or causal
     evidence;
   - `engineering` for control, precision, stability, scale, or reusable
     implementation.
4. Add only the contribution stories that materially improve comparison. Keep
   `question`, `advance`, and `significance` compact.
5. Attach block-level source references to every synthesized display, role,
   and contribution claim.
6. Invoke `$nobel-select-overview-image` when selecting or replacing the
   reader-facing overview figure.

Role tags are multi-value and descriptive, not an exclusive taxonomy. Do not
force a fixed maximum when the official evidence supports multiple modes.

## Edit the canonical record

Edit `prize.json` directly. Never rebuild or replace other audited prize
records while curating one prize.

Keep URLs, local paths, and source priority inside the canonical/source layer.
Keep negative availability checks and acquisition notes in `analysis/`, not in
`prize.json`. Do not expose either kind of maintenance metadata as
reader-facing prose.

## Validate and hand off

Run from the repository root:

1. `.\scripts\nobel.cmd audit`
2. `.\scripts\nobel.cmd check`

Fix failures before handoff. Report:

- which official snapshots were added;
- which P0 text was preserved exactly;
- which P1 fields were synthesized and from what evidence;
- which official assets were unavailable.

Review the final target-scoped diff. Confirm that no pre-existing snapshot was
replaced and that only the intended prize plus deterministic derived outputs
changed.

Do not commit, push, or publish unless the user requests it separately.
