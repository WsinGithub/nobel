---
name: nobel-publish
description: Run the Nobel Research Atlas in local hot-reload mode or publish a validated production version through Codex Sites. Use whenever the user invokes $nobel-publish or asks to preview, run, package, deploy, redeploy, or publish the Nobel site. Ask whether to use local rapid preview or remote production publish when the user has not already selected a mode.
---

# Nobel Publish

## Select the mode

If the user explicitly says local or remote, proceed without asking again.
Otherwise ask the user to choose:

1. **Local rapid preview (recommended for debugging)** - start or reuse a local
   hot-reload server; do not commit, push, package, or contact Sites.
2. **Remote production publish** - validate, package, synchronize source, save
   an immutable Sites version, and deploy it publicly.

Use `request_user_input` when available, with local preview as the recommended
choice. Otherwise ask one concise plain-text question.

## Local rapid preview

Run exactly one deterministic command from the repository root:

`.\scripts\nobel.cmd local-start`

Treat its output as authoritative and immediately return the printed URL,
normally `http://localhost:3000/`. The script checks health, reuses an existing
server, generates data when needed, starts a background hot-reload server, and
waits for readiness.

Do not inspect ports or processes separately. Do not initialize a browser, read
Sites skills, run production checks, package, modify Git, push, or call Sites
tools. Open the in-app browser only when the user explicitly asks to open or
show the preview.

After canonical prize or taxonomy data changes, run:

`.\scripts\nobel.cmd data`

Useful explicit lifecycle commands are:

- `.\scripts\nobel.cmd local-status`
- `.\scripts\nobel.cmd local-stop`

## Remote production publish

1. Run once from the repository root:

   `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\nobel.ps1 prepare`

   Stop at the failing stage if it fails; address the failure before retrying.
2. Inspect `git status` and the relevant diff. Never stage unrelated user
   changes. The script must not perform `git add`, commits, or pushes.
3. Commit only intended source and generated changes. Push the requested branch
   to its normal remote. Retry once only for a clearly transient network error.
4. Read `web/.openai/hosting.json` and reuse its exact `project_id`.
5. Follow the Sites hosting skill. Push the exact validated commit with a
   short-lived Sites source credential and use that pushed commit SHA when
   saving the version.
6. Upload the existing `artifacts/nobel-site-prepared.tar.gz`; do not rebuild or
   repackage it.
7. Treat the user's explicit selection of **Remote production publish** as
   authorization for the public production deployment. Deploy the saved version
   with the access-appropriate Sites action.
8. Poll the returned deployment directly until it succeeds or fails. On
   success, return the production URL.

## Reuse completed work

If `prepare` already succeeded in the current task and no relevant source or
generated file changed afterward, reuse its build and archive. Do not run
`npm test`, a second build, browser QA, screenshots, or a second packaging
step.

Keep credentials out of files, remotes, command output, and Git configuration.
