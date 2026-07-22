# nobel repository instructions

## Source of truth

- Treat `sources/` as immutable evidence. Never rewrite or silently replace a source snapshot.
- Treat validated JSON under `data/` as the canonical structured dataset.
- Treat `wiki/`, databases, API payloads, charts, and reports as derived views unless a file explicitly marks a human-only notes section.

## Data rules

- Store one entity per JSON file.
- Validate every canonical JSON file against the matching schema in `schemas/`.
- Use stable, language-independent IDs. Do not change an ID merely because a title, translation, or filename changes.
- Link entities by ID instead of embedding duplicated entity records.
- Preserve missing and uncertain information explicitly; do not guess values to satisfy a schema.
- Keep official facts separate from interpretations. Interpretive statements belong in `claim` records.
- Every material fact or interpretation must reference evidence through `source_id` and, when possible, a page, section, paragraph, DOI, or API record locator.

## LLM-authored content

- New LLM-authored claims default to `verification_status: provisional`.
- Do not mark content `verified` without human review against an appropriate source.
- Do not use an unverified AI summary as the sole evidence for another claim.
- Preserve competing interpretations as separate claims instead of forcing a false consensus.

## Workflow

1. Ingest an immutable source snapshot.
2. Create or update normalized entities.
3. Resolve entity IDs and duplicates before writing links.
4. Validate JSON.
5. Generate or update derived Logseq pages and analysis outputs.
6. Record unresolved questions and provenance.

## Collection priority

- Follow `config/research-priorities.json`.
- Complete P0 before interpretive research.
- Complete P1 before spending time on P2 biographical enrichment.
- Treat `research-ready` as the normal stopping point for a first-pass case study.
- Record genuinely unavailable information in `curation.priority_gaps`; never invent it to raise a completion profile.

Prefer small, reviewable changes. Do not perform a full-corpus import until the schemas have been tested on a representative pilot set.
