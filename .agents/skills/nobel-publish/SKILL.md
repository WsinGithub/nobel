---
name: nobel-publish
description: Preview, validate and package, or publish the Nobel Research Atlas through the repository's deterministic commands and Codex Sites. Use whenever the user invokes $nobel-publish or asks to run, preview, prepare, deploy, redeploy, or publish the Nobel site.
---

# Nobel Publish

## Select the mode

Honor an explicit mode without asking again. Otherwise ask the user to choose:

1. **Local preview** - start or reuse hot reload; no Git, archive, or Sites.
2. **Prepare only** - validate, build, test, and create a production archive;
   no Git push or Sites deployment.
3. **Production publish** - commit and push the exact validated source, then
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

On Windows inside the Codex workspace sandbox, Vite may require the existing
narrow approval for this exact `prepare` command so it can create its
timestamped config file under `web/node_modules/.vite-temp`. Request or reuse
only that command-scoped approval before running it. A user running the command
in a normal terminal does not need this Codex sandbox approval.

## Production publish

1. Run the production preflight:

   `.\scripts\nobel.cmd prepare`

   Treat this command as authoritative for validation, generated data, lint,
   build, tests, and the deployment archive. Do not run `check` first or repeat
   `prepare` when its relevant inputs are unchanged.
2. Inspect Git status and the relevant diff. Stage only intended canonical,
   generated, code, and documentation changes.
3. Commit and push the requested branch to its normal remote.
4. Confirm no uncommitted change affects the prepared source, and record the
   pushed `HEAD` SHA. Preserve unrelated user changes.
5. If source, generated files, or dependencies changed after `prepare`, run it
   once more after resolving those changes. Creating the commit alone does not
   invalidate an archive built from the same file contents.
6. Read `web/.openai/hosting.json` and reuse its exact opaque `project_id`.
7. Follow the repository-applicable Sites building and hosting skills. The
   repository command remains the sole build and package entry point; Sites
   handles pushing the exact source state, saving a version with the recorded
   commit SHA, and deploying the existing
   `artifacts/nobel-site-prepared.tar.gz`, subject to the connector schema.
8. Deploy only that saved version. Poll a non-terminal deployment until it
   succeeds or fails, then return the confirmed production URL.

The user's explicit production-publish request authorizes the production
deployment, but not a separate change to site access controls. Keep credentials
out of files, remotes, command output, and Git configuration.

## Deterministic recovery rules

- Never stop the local preview merely to build or publish. Vite uses unique
  temporary config files, so preview and production build may coexist.
- Never scan for or kill unrelated Node processes.
- Never recursively delete `web/node_modules/.vite-temp`. Vite owns its
  timestamped files; deleting the directory can create Windows `EPERM` races.
- If `prepare` fails after using its normal command-scoped execution mode,
  preserve the original failing stage and error. Do not improvise cache
  deletion, broader permission elevation, or an unchanged retry. After fixing
  the identified cause or changing relevant inputs, run `prepare` once again.
- If another script workflow owns the build lock, report `BUSY` and stop after
  the script's bounded wait. Do not wait indefinitely.

## Reuse completed work

Reuse a successful prepared archive when no relevant source, generated file,
dependency, or commit changed afterward. Do not duplicate builds, screenshots,
or packaging without a reason.
