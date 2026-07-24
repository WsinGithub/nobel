---
name: nobel-publish
description: Preview, validate and package, or publish the Nobel Research Atlas through the repository's deterministic commands and Codex Sites. Use whenever the user invokes $nobel-publish or asks to run, preview, prepare, deploy, redeploy, or publish the Nobel site.
---

# Nobel Publish

## Select the mode

Honor an explicit mode without asking again. Otherwise ask the user to choose:

1. **Local preview** — start or reuse hot reload; no Git, archive, or Sites.
2. **Prepare only** — validate, build, test, and create a production archive;
   no Git push or Sites deployment.
3. **Production publish** — commit and push the exact validated source, then
   save and deploy that version with Sites.

Use local preview as the recommended choice when the intent is ambiguous.

## Local preview

Run exactly:

`.\scripts\nobel.cmd local-start`

Return the printed URL, normally `http://localhost:3000/`. The command handles
data generation, health checks, server reuse, startup, and readiness.

After canonical data changes, use `.\scripts\nobel.cmd data`. Use
`local-status` or `local-stop` only for an explicit lifecycle request. Do not
commit, package, push, or call Sites in this mode. Open a browser only when the
user asks to see the preview.

## Prepare only

Run exactly:

`.\scripts\nobel.cmd prepare`

Return the printed archive path. Do not stage, commit, push, save a Sites
version, or deploy.

## Production publish

1. Run `.\scripts\nobel.cmd check`.
2. Inspect Git status and the relevant diff. Stage only intended canonical,
   generated, code, and documentation changes.
3. Commit and push the requested branch to its normal remote.
4. Confirm the worktree is clean and record the pushed `HEAD` SHA.
5. Run `.\scripts\nobel.cmd prepare`. If it changes tracked files, stop:
   inspect, commit, push, and prepare again so the archive corresponds to the
   pushed clean commit.
6. Read `web/.openai/hosting.json` and reuse its exact opaque `project_id`.
7. Follow the repository-applicable Sites building and hosting skills. Push the
   exact source state, save a version with the recorded commit SHA, and upload
   the existing `artifacts/nobel-site-prepared.tar.gz`.
8. Deploy only that saved version. Poll a non-terminal deployment until it
   succeeds or fails, then return the confirmed production URL.

The user's explicit production-publish request authorizes the production
deployment. Keep credentials out of files, remotes, command output, and Git
configuration.

## Reuse completed work

Reuse a successful check or prepared archive only when no relevant source,
generated file, dependency, or commit changed afterward. Do not duplicate
builds, screenshots, or packaging without a reason.
