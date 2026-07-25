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

## Research and enrich

- Use NobelPrize.org as the authoritative source.
- Save each newly acquired official file under the prize's `sources/` folder
  with a snapshot date. Never overwrite or delete an earlier snapshot.
- Keep HTML/PDF variants of the same material under one logical source.
- Copy exact Summary/Facts wording and relationships from the target report;
  do not paraphrase P0.
- Preserve official lecture-slide files when they exist. Do not invent
  placeholders when they do not.
- Add P1 only after P0: compact display label/one-liner/tags, distinct laureate
  role summaries, and useful comparison contributions with source references.
- Use contribution modes `conceptual`, `empirical`, and `engineering` as
  non-exclusive descriptors.
- Invoke `$nobel-select-overview-image` for the reader-facing overview figure.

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

After every worker hands off, the coordinator checks the changed-path scope,
resolves shared schema or script gaps once, and runs the corpus-wide gates.
Do not let workers commit, publish, or modify shared files.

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
