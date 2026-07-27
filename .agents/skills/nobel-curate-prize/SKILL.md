---
name: nobel-curate-prize
description: Research, add, repair, or enrich Nobel prize dossiers in the nobel repository from official NobelPrize.org materials. Use for one prize or a coordinated parallel batch when creating prize directories, completing Summary, Facts, Work, or available lecture slides, adding display, contribution, or laureate-role metadata, or checking prizes before repository validation.
---

# Nobel Curate Prize

Curate one prize at a time. `prize.json` is canonical; saved official files are
immutable evidence; generated Web data is derived.

## Extract P0 first

After saving the official Summary and every laureate Facts page locally, run:

`.\scripts\nobel.cmd curate-report <category/year>`

The deterministic report extracts exact P0, checks that the Summary's complete
laureate list has matching local Facts snapshots, and compares the proposal
with an existing canonical record. Use the proposal directly instead of asking
an LLM to rediscover or transcribe those fields. Let the LLM normalize only
genuinely ambiguous structure, such as separating an institution name from the
location text embedded in an affiliation line.

Use this acquisition order:

1. Save Summary and all Facts snapshots.
2. Run the target report and write exact P0.
3. Save press release, popular information, scientific background,
   presentation speech, laureate lecture pages, and linked official files when
   available.
4. Add P1 and the overview figure.
5. Run the target report again.

Try the repository's deterministic download path once. If NobelPrize.org
returns 403, switch immediately to the in-app browser for that official page;
do not spend repeated attempts on equivalent download commands.

## Research and enrich

- Use NobelPrize.org as the authoritative source.
- Save each newly acquired official file under the prize's `sources/` folder
  with a snapshot date. Never overwrite or delete an earlier snapshot.
- Keep HTML/PDF variants of the same material under one logical source.
- Copy exact Summary/Facts wording and relationships from the target report;
  do not paraphrase P0.
- Treat lecture materials as high-value presentation references. Preserve them
  in this order:

  1. Slides or PPT files as `lecture-slides`.
  2. Lecture PDFs, handouts, and transcripts as documents, including valuable
     early document-form lectures.
  3. Video as a link when it is the only format.

  Classify every asset by its inspected format, not its link label. Do not add
  placeholders.
- Add P1 only after P0: compact display label/one-liner/tags, distinct laureate
  role summaries, and useful comparison contributions with source references.
- Derive optional `contributions` from the official press release, popular
  information, or scientific background structure. Follow official headings
  and explicit groupings instead of inventing one record per laureate or a new
  editorial decomposition. One contribution may reference several laureates
  when the official account groups their work.
- Use contribution modes `conceptual`, `empirical`, and `engineering` as
  non-exclusive descriptors.
- Invoke `$nobel-select-overview-image` for the reader-facing overview figure.
  Prefer one official figure that explains the whole prize. Inspect the leading
  semantic candidate first and compare more candidates only when it is
  ambiguous.

Read the schema or research-priority documentation only when the target report
does not settle an unfamiliar field. Edit only the intended prize plus
deterministic derived outputs; preserve unrelated user changes.

## Parallel batches

When several prizes are curated concurrently, keep directory ownership
exclusive. Each worker may edit only its assigned prize directory and must not
run Git or corpus-wide commands. Complete the target report and target-scoped
review, then hand the prize directory back to the coordinating task. The
coordinator normalizes P1 terminology and performs all corpus-wide validation,
derived-data generation, deployment, and Git work.

Keep the current task as the long-lived coordinator and create fresh,
short-lived workers by default. Give each worker one exact prize directory and
the same target-scoped constraints above. Fill available worker slots, queue
the remaining prizes, and assign the next prize when a completion event frees a
slot. Prefer event-driven waiting over heartbeat polling. Reuse an old worker
only when it retains unique unfinished files or research state.

After every worker hands off, the coordinator checks the changed-path scope and
target report. After the complete batch hands off, resolve shared schema or
script gaps once and run the corpus-wide gate once. Do not let workers commit,
publish, or modify shared files.

For a long chronological research run, use one year as the checkpoint:

- Dispatch at most one worker per awarded category, with no more than four
  workers active. Economic Sciences begins in 1969; before then, normally use
  only Physics, Chemistry, and Medicine. Do not create placeholder dossiers for
  a category in a year when no prize was awarded.
- After every worker for the year is accepted, run `audit`, commit only that
  year's prize directories plus any coordinator-owned deterministic fix, and
  push the commit before starting the next year.
- Do not run `check`, regenerate Web data, or deploy Sites for each
  content-only yearly checkpoint. Run one release preflight and deployment only
  at the requested phase boundary.

The overview-image workflow may use the ignored
`tmp/overview-images/<category>-<year>/` directory. The worker must remove that
temporary directory before handoff; this is the only allowed target-external
write.

In a shared worktree, `curate-report` may return `review-required` solely
because other workers have changes outside the target. Accept the target when
`p0.proposal_complete` is true, `canonical_differences` is zero, and
`validation.valid` is true; report the outside-target warning without trying
to repair or inspect another worker's files.

Use this compact worker prompt:

```text
Use $nobel-curate-prize for <category/year> in the shared Nobel repository.
Own only prizes/<category>/<year>/** plus its ignored overview-image temp
directory, which you must clean before handoff. Do not run Git, corpus-wide
commands, Web builds, or deployment, and do not modify shared files. Complete
official P0, official-source-grounded P1, all useful lecture materials with
slides/PPT searched first, and a visually reviewed official overview figure.
Finish with the target curate-report and report coverage, changed paths,
unavailable assets, and blockers.
```

## Finish

For standalone curation, run `.\scripts\nobel.cmd audit` after the target edit.
This is the normal fast curation gate. In a parallel batch, leave this
corpus-wide gate to the coordinating task.

Run `.\scripts\nobel.cmd check` once before a release/handoff, or when code,
schema, or the derived-data pipeline changed. Do not repeat the full Web build
after every content-only edit.

Review the target diff and confirm that no earlier snapshot was replaced.
Report added evidence, exact P0 coverage, synthesized P1 fields, and genuinely
unavailable official assets. Do not commit, push, or publish unless requested.
