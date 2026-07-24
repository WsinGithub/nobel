# Repository review — 2026-07-24

- Input commit: `ccad2bb7950236d523955ee028b236a2a73f3b87`
- Method: repository-wide inspection of canonical records, schema, validator,
  generators, Web read model, tests, documentation, and repo-local skills;
  coverage recomputed with `.\scripts\nobel.cmd audit`.

## Executive decision

The current `prize.json` model is expressive enough for the next ingestion
round. Do not bump the schema merely to add timelines, database tables, or
reader-side state. Keep:

- one canonical record per prize;
- immutable official snapshots beside that record;
- exact P0 official text separated from sourced P1 synthesis;
- Web, Wiki, search indexes, and future databases as rebuildable read models.

The former whole-corpus pilot writer has been removed. New and existing prizes
are curated directly at prize level, so there is no second data source that can
overwrite audited canonical records.

## Coverage baseline

As of this review:

- 12 canonical prizes across four disciplines and 1912–2025;
- 29 laureates, all with contribution-role profiles;
- 13 optional contribution syntheses;
- 8 reader-facing overview figures;
- 18 locally preserved P0 lecture-slide decks;
- 110 logical sources;
- 130 local source representations plus 8 display figures.

Run `.\scripts\nobel.cmd audit` for the current per-prize matrix. Missing
optional figures, explanatory sources, or slides are displayed as coverage
gaps, not validation failures.

## What is already strong

1. `prize.json` is prize-centred and handles shared prizes, split motivations,
   multiple laureates, multiple affiliations, and multiple source
   representations.
2. P0 Summary, Facts, Work, and available lecture-slide rules are enforceable
   and checked against local official snapshots.
3. P1 display, contribution, and role fields support a useful research-Wiki
   reading layer without altering official wording.
4. The three contribution modes — `conceptual`, `empirical`, and
   `engineering` — are compact, multi-value, and work across current cases.
5. The Web catalog is derived, so presentation and later database changes do
   not need to become canonical-data migrations.
6. Local preview, validation, packaging, and Sites publishing have a single
   repository command surface.

## Risks to resolve before scaling

### P0 — correctness and provenance

- Keep maintenance fields such as source priority and archive state out of the
  browser payload.
- Ensure filtered prize lists never display a dossier outside the active
  result set.
- Make production archives only after committing and pushing the exact
  validated source state.
- Keep lecture slides consistently defined as availability-based P0 in schema
  policy, documentation, validation, and skills.

### P1 — ingestion safety

- Add tests for the Web read-model generator, including the absence of
  maintenance metadata and cleanup of obsolete derived assets.
- Split a lightweight prize index from full per-prize dossier payloads before
  the corpus becomes large.
- Replace substring-only topic matching with explicit match evidence or
  curated prize-to-topic assignments.
- Generate Logseq-compatible Wiki pages from canonical records rather than
  maintaining a second hand-edited truth.

### P2 — later capabilities

- Add research timelines only after a common milestone template works on
  several structurally different prizes.
- Add read-only SQLite or D1 after the corpus or query complexity justifies it;
  keep user notes and other mutable application data separate.

## Next ingestion sequence

### Main intake path

Keep one deliberately small workflow:

```text
official Nobel pages
  → immutable snapshots in sources/
  → exact P0 fields in prize.json
  → audit
  → sourced P1 display, roles, and contributions
  → check
  → derived Web/Wiki/database views
```

Use Git for file history and integrity at the current scale. Do not add more
ingestion metadata or normalization tables until a repeated concrete problem
shows that one is needed.

### Phase 1 — validate the historical source boundary

Curate a small 2003/2004 boundary batch before broad expansion. It should
confirm the transition in lecture-slide availability and expose historical
website differences. This is a collection-pipeline test, not a claim that
every award in those years has identical material.

### Phase 2 — complete the 2023 cohort

Ingest all four in-scope 2023 awards in the same order:

1. exact P0 Summary, all Facts pages, complete Work, and available slides;
2. source inventory and immutable snapshots;
3. concise display label, one-liner, and topic tags;
4. laureate role summaries and contribution modes;
5. overview image and only the contribution stories needed for comparison.

This cohort is a useful stress test because it spans quantum dots, attosecond
physics, mRNA vaccines, and empirical economic history.

### Phase 3 — test historical and method-driven breadth

Add a small deliberate set rather than ingesting chronologically:

- an early industrial chemistry prize such as ammonia synthesis;
- the 1986 physics prize spanning electron microscopy and STM;
- one modern catalysis prize;
- one prize with clearly split motivations or distinct awarded branches.

Use these to validate role modes, technology clustering, sparse historical
sources, and institution/country queries.

### Phase 4 — improve the reader model

1. Build a small browse/search index.
2. Generate one independently loadable dossier per prize with a stable URL.
3. Add explicit cluster evidence and Logseq export.
4. Introduce a derived read-only database around 30–50 curated prizes, or
   sooner only if a concrete query cannot be served cleanly from the static
   index.

## Repo-local skill boundary

Maintain exactly three skills for now:

- `$nobel-curate-prize` — one-prize P0/P1 research, evidence, editing, and
  validation;
- `$nobel-select-overview-image` — the judgement-heavy official overview-image
  workflow;
- `$nobel-publish` — local preview, prepare-only, and exact-commit production
  publishing.

Do not create separate role-tag, timeline, database, or repository-audit skills
until those workflows repeat enough to have a stable procedure.
