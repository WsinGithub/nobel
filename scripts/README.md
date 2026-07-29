# Nobel repository commands

Run every command from the repository root through `nobel.cmd`. The wrapper
selects the available Python/Node runtimes and serializes workflows that write
shared outputs.

## Curation

```powershell
# Save official Summary and every laureate Facts HTML snapshot first.
.\scripts\nobel.cmd curate-report chemistry/2025
# Write canonical P0 from the proposal, then add reader-facing P1.
.\scripts\nobel.cmd audit
```

`curate-report` is the deterministic P0 extraction layer. It verifies that
every Summary laureate has a matching local Facts snapshot, emits an exact P0
proposal, and reports HTML drift, immutable-source violations, canonical
differences, lecture assets, and P1 coverage. It never writes canonical data;
the small remaining normalization step stays explicit.

`prize.json` remains the only canonical record. `audit` validates every
canonical record and prints optional coverage. Run `check` once before a
release/handoff, or after code/schema/pipeline changes; it additionally runs
workflow tests, regenerates derived Web data, and builds/tests the site.

For overview figures:

```powershell
.\scripts\nobel.cmd overview-images chemistry/2025
.\scripts\nobel.cmd overview-image-apply tmp/overview-images/chemistry-2025/decision.json
```

The first command creates an ignored candidate manifest and contact sheet. The
second applies an explicitly reviewed decision with non-overwriting and
staleness guards.

## Local Web app

```powershell
.\scripts\nobel.cmd local-start
.\scripts\nobel.cmd local-status
.\scripts\nobel.cmd local-stop
.\scripts\nobel.cmd dev
.\scripts\nobel.cmd data
.\scripts\nobel.cmd content-check
.\scripts\nobel.cmd content-build
```

`local-start` refreshes derived data before starting or reusing the background
server. It is the normal one-command local deployment path; do not run `data`,
`audit`, or `check` first. `dev` runs the same app in the foreground. `data`
rebuilds the catalog, reader-facing prize assets, article AST, source index,
datasets, and backlinks. `content-check` validates article Markdown/YAML
without writing generated data; `content-build` validates and writes only the
article-derived Web data. Neither command calls an LLM.

## Production preparation

```powershell
.\scripts\nobel.cmd prepare
.\scripts\nobel.cmd sites-source
```

`prepare` is the single production preflight. It validates, tests, builds, and
writes `artifacts/nobel-site-prepared.tar.gz`. Archive checks require the
server entry and Sites hosting metadata and reject duplicated nested metadata.

After the prepared Web state is committed, `sites-source` creates and validates
a deterministic synthetic commit rooted at `web/`. Its history contains only
Web changes, matches `HEAD:web` exactly, and rejects canonical prize paths or
PDFs. This commit is pushed to Sites and used as the Sites version
`commit_sha`; the normal repository branch continues to preserve complete
canonical data and local source evidence.

The wrapper never stages, commits, pushes, saves a Sites version, or deploys.
Those side effects remain explicit orchestration steps in `$nobel-publish`.

## Implementation boundaries

- `validate.py`: schema and cross-file/source invariants, including exact P0
  comparison against saved official snapshots.
- `config/country-codes.json`: complete current ISO alpha-2 codes plus the
  exact English country labels observed in Nobel Facts pages.
- `curate_report.py`: read-only target preflight built on the validator.
- `build_web_data.py`: deterministic canonical-to-Web projection.
- `report_coverage.py`: optional display/role/figure/contribution/lecture
  coverage.

Do not add a whole-corpus canonical writer. Saved official source snapshots are
immutable; generated catalog/site files are rebuildable.
