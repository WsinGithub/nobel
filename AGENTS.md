# nobel repository instructions

## Source of truth

- Treat every file under `prizes/<category>/<year>/sources/` as immutable evidence.
- Treat `prizes/<category>/<year>/prize.json` as the canonical structured record.
- Treat `wiki/`, databases, APIs, charts, coverage reports, and timelines as derived views.

## P0 official record and assets

- Preserve the Summary statement verbatim.
- Preserve every Facts-page prize motivation, share, and Work verbatim.
- Keep `born`, `died`, and award affiliations at country granularity only.
- Use ISO 3166-1 alpha-2 country codes.
- Keep organizations as strings; do not create institution or place entities yet.
- Do not infer nationality from birthplace.
- Preserve every officially available Nobel lecture slide deck as a local P0 PDF.
- Treat slides as availability-based P0: do not create placeholders when the
  official site does not provide a deck.

## P1 interpretation

- Contributions are optional and nested in `prize.json`.
- A contribution ID is optional until another record needs to reference it.
- Keep question, advance, significance, and optional validation separate from official Work.
- Every interpretive note must cite one or more local source IDs.
- Preserve Nobel lecture pages and other complete research materials as P1
  snapshots when available.

## Reader-facing display

- Keep `display` optional and editorial; it must never replace official Summary,
  motivation, or Work text.
- Use a concise `display.label` and one-line explanation for browsing.
- Cite the editorial display block once through `display.sources`; do not repeat
  field-level evidence objects for its label, one-liner, and tags.
- A display figure must point to a local source asset and retain its source,
  alternative text, and complete copyright credit.
- Laureate `role` is optional and contains a one-line summary, multi-valued
  tags, and block-level source references. Use only tags listed in
  `config/role-tags.json`: `conceptual`, `empirical`, and `engineering`.
  These tags describe contribution mode, not chronology; keep stages,
  collaboration, or independence in narrative text instead.
- Do not expose local-archive state, P0/P1/P2, or other maintainer metadata in
  the reader-facing Web app.

## Sources

- Add a dated snapshot instead of overwriting an existing source file.
- A source may have multiple representations, such as HTML and PDF.
- Keep lecture text and lecture slides as separate sources because they contain different intellectual content.
- A canonical `lecture-slides` source must contain a local PDF snapshot; pending
  or missing decks belong in `analysis/`.
- A representation without `path` is link-only.
- Do not create separate source-entity JSON files.
- Keep negative or incomplete historical coverage checks in `analysis/`, not canonical prize records.

## Parallel prize curation

- Assign exactly one prize directory to each worker.
- Workers may modify only their assigned `prizes/<category>/<year>/`.
- Workers must not run Git operations or corpus-wide build, data, audit, check,
  or deployment commands.
- Do not expose an incomplete `prize.json` to the shared repository.
- Only the coordinating task runs corpus-wide audit, check, Web-data generation,
  deployment, and Git operations.
- Shared schema, config, scripts, skills, and documentation are
  coordinator-owned.

## Workflow

1. Save Summary and Facts snapshots.
2. Run the target `curate-report` and write P0 without paraphrasing official
   text.
3. Add P1 sources, display, roles, and contributions only after P0 passes.
4. Run the target `curate-report` again before handoff.
5. For a standalone prize or after every prize in a coordinated yearly batch
   is accepted, run `.\scripts\nobel.cmd audit` once from the coordinating
   task.
6. Run `.\scripts\nobel.cmd check` only for a release/handoff or after code,
   schema, or derived-pipeline changes.

Prefer small, reviewable prize-level changes. Do not begin a full-corpus import until representative pilots continue to validate.
