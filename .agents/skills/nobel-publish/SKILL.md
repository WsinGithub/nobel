---
name: nobel-publish
description: Preview, validate and package, or publish the Nobel Research Atlas through the repository's deterministic commands and Codex Sites. Use whenever the user invokes $nobel-publish or asks to run, preview, prepare, deploy, redeploy, or publish the Nobel site.
---

# Nobel Publish

Honor an explicit mode. If the request is ambiguous, use local preview unless a
production side effect is clearly requested.

## Local preview

Run exactly one command:

`.\scripts\nobel.cmd local-start`

It projects canonical `prize.json` data into the Web layer, starts or reuses hot
reload, waits for readiness, and prints the local URL. Do not split this into
separate data, validation, build, and start calls. Only diagnose individual
stages if this command fails.

Do not touch Git, package, or Sites in this mode.

## Prepare only

Run:

`.\scripts\nobel.cmd prepare`

This is the single production preflight: canonical validation, fast workflow
tests, derived data, Web build/tests, and archive verification. Return the
archive path. Do not stage, commit, push, save a Sites version, or deploy.

## Production publish

Use the fast path:

1. Run `.\scripts\nobel.cmd prepare` exactly once. Do not separately run audit,
   data generation, tests, lint, or build.
2. Review the Git scope once, commit only intended changes, and push the current
   branch. Do not rerun `prepare` when the commit itself is the only change.
3. Run `.\scripts\nobel.cmd sites-source` exactly once. It returns a synthetic
   commit whose root is the committed `web/` tree and whose history contains
   only Web changes. Read `project_id` from `web/.openai/hosting.json`, push
   this Web-only commit to the Sites source repository, and use this commit SHA
   when saving the version with the prepared archive. Never push the canonical
   repository commit or `prizes/` history to Sites.
4. Deploy the saved version.
5. If the deployment response is non-terminal, perform only the status checks
   required to reach a terminal result. Do not narrate routine polling.
6. Return the production URL. Do not open the site, inspect rendered content,
   take screenshots, or perform browser QA unless the user explicitly requests
   it.

If a Sites source push times out or returns an ambiguous server error, compare
the remote branch SHA with the intended Web-only commit once before retrying.
Normal Sites source pushes must be fast-forward updates. Do not force-push
unless the user explicitly requests a source-history migration.

If the canonical repository push times out, compare the remote branch SHA with
the intended commit before retrying; a large evidence upload may finish after
the local command times out.

## Background publishing

When the user wants to keep the main task free, run the entire production
publish flow in one dedicated background Codex task. Do not reuse an unrelated
task and do not split only the polling step into a subagent; the task that
obtains the Sites credential should retain the version and deployment state
until it reports the final URL.

Never stop the local preview for a build, kill unrelated Node processes, or
delete Vite temporary directories. If a stage fails, fix that cause before one
intentional retry. Do not change site access controls unless explicitly asked.
In the managed desktop sandbox, a `PermissionError` writing deterministic
outputs under `web/app/data/` or `web/public/prize-assets/` is a permission
boundary, not a content failure: rerun the whole `prepare` command once with
the required elevation instead of copying or renaming individual outputs.
