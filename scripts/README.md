# scripts

## Main workflow

Run from the repository root:

```powershell
.\scripts\nobel.cmd audit
.\scripts\nobel.cmd check
```

Use `$nobel-curate-prize` to add or enrich one canonical prize, then run
`audit` and `check`. No whole-corpus writer sits in front of `prize.json`.

## Supporting commands

```powershell
.\scripts\nobel.cmd local-start
.\scripts\nobel.cmd local-status
.\scripts\nobel.cmd local-stop
.\scripts\nobel.cmd dev
.\scripts\nobel.cmd data
.\scripts\nobel.cmd overview-images <official-page.html>
.\scripts\nobel.cmd prepare
```

- `local-start` starts or reuses a background hot-reload server and returns its
  URL after it is ready.
- `local-status` reports whether the local site is available.
- `local-stop` stops a server previously started by `local-start`.
- `dev` regenerates the current catalog and runs the server in the foreground;
  press Ctrl+C to stop it.
- `data` regenerates the Web catalog and reader-facing prize assets.
- `audit` validates canonical records and prints a non-destructive coverage
  report without treating optional P1/P2 material as an error.
- `overview-images` lists editorial figure candidates from a saved official
  HTML snapshot, normally Popular information.
- `check` validates canonical records, regenerates derived data, builds once,
  and tests the rendered HTML.
- `prepare` also writes the reusable Sites archive to
  `artifacts/nobel-site-prepared.tar.gz`.

The command wrapper deliberately does not stage, commit, push, or deploy
changes.
The `.cmd` entry point bypasses the restrictive PowerShell execution policy for
this repository script; no machine-wide policy change is required.

Commands that write generated data, `dist`, or the deployment archive use a
bounded repository lock. A concurrent command waits for up to five seconds,
then reports `BUSY` and exits if the lock remains occupied, instead of running
two production builds against the same output. `prepare` is the single
production preflight command; do not run `check` immediately before it.

Do not stop the local preview or delete `web/node_modules/.vite-temp` for a
production build. Vite owns its timestamped temporary files, and recursive
cleanup can cause Windows `EPERM` races. A prepared archive is written to a
temporary sibling and replaces the prior archive only after verification.

- `build_web_data.py` 从 canonical JSON 和主题词表生成 Web Wiki 使用的只读 catalog、排行和聚类视图。
- `report_coverage.py` 输出奖项级 display、人物角色、总览图、贡献和 lecture 覆盖矩阵。
- `validate.py` 无第三方依赖地执行仓库使用的 JSON Schema Draft 2020-12 子集，并检查目录与 ID、份额合计、source 引用、优先级边界和本地文件签名。
- 对 P0，它会把完整姓名、出生、逝世、获奖时机构、motivation、share 和完整 Work 逐项与 Facts 快照核对；对 lecture，它会核对页面标题以及 page/slides 的一对一关系。
