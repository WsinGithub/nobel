---
name: nobel-publish
description: Validate, prepare, and publish the Nobel Research Atlas with its deterministic PowerShell workflow and Codex Sites. Use when the user asks to check, package, publish, deploy, redeploy, or push the Nobel site, especially requests such as "发布 Nobel 站点" or "重新部署公网".
---

# Nobel Publish

Use the repository's single preparation command, then perform only the
credentialed Git and Sites operations that cannot safely live in the script.
Avoid repeating builds, tests, or packaging after preparation succeeds.

## Select the command

- Generate the derived Web catalog only:
  `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\nobel.ps1 data`
- Validate data and test the Web build:
  `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\nobel.ps1 check`
- Prepare a production deployment:
  `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\nobel.ps1 prepare`

Run from the repository root. The `prepare` command validates canonical prize
records, regenerates `catalog.json` and public prize assets, builds once, tests
that build, and writes `artifacts/nobel-site-prepared.tar.gz`.

The build writes temporary project files and may need to run outside the
filesystem sandbox. Request the narrow PowerShell approval when required.

## Publish

1. Run `prepare` once. Stop at the failing stage if it fails; do not rerun the
   entire workflow without first addressing that failure.
2. Inspect `git status` and the relevant diff. Never stage unrelated user
   changes. The script must not perform `git add`, commits, or pushes.
3. Commit only the intended source and generated changes. Push the requested
   branch to its normal remote. Retry once only for a clearly transient network
   failure.
4. Read `web/.openai/hosting.json` and reuse its exact `project_id`.
5. Follow the Sites hosting skill. Push the exact validated commit using the
   short-lived Sites source credential, and use that pushed commit SHA when
   saving the version.
6. Upload the existing
   `artifacts/nobel-site-prepared.tar.gz`; do not rebuild or repackage it.
7. Deploy the saved version using the access-appropriate Sites deployment
   action. Apply the Sites public-deployment approval rule.
8. Poll the returned deployment directly until it succeeds or fails. On
   success, return the production URL.

## Reuse completed work

If `prepare` already succeeded in the current task and no relevant source or
generated file changed afterward, reuse its build and archive. Do not run
`npm test`, a second Web build, browser QA, screenshots, or a second packaging
step.

Keep credentials out of files, remotes, command output, and Git configuration.
