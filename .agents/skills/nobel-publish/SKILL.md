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

1. Run `prepare` once.
2. Inspect Git status/diff, stage only intended changes, then commit and push
   the requested branch. Preserve unrelated user changes.
3. If relevant source or generated files changed after `prepare`, run it once
   more; creating the commit alone does not invalidate the archive.
4. Follow the applicable Sites building and hosting skills. Read the exact
   `project_id` from `web/.openai/hosting.json`, push the committed source
   state, save a version with the full pushed commit SHA and the prepared
   archive, and deploy only that saved version.
5. Poll a non-terminal deployment and return only a confirmed production URL.

Never stop the local preview for a build, kill unrelated Node processes, or
delete Vite temporary directories. If a stage fails, fix that cause before one
intentional retry. Do not change site access controls unless explicitly asked.
