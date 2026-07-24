# scripts

```powershell
python scripts/build_v04_pilot.py
python scripts/build_web_data.py
python scripts/validate.py
```

## Unified local workflow

Run from the repository root:

```powershell
.\scripts\nobel.cmd local-start
.\scripts\nobel.cmd local-status
.\scripts\nobel.cmd local-stop
.\scripts\nobel.cmd dev
.\scripts\nobel.cmd data
.\scripts\nobel.cmd check
.\scripts\nobel.cmd prepare
```

- `local-start` starts or reuses a background hot-reload server and returns its
  URL after it is ready.
- `local-status` reports whether the local site is available.
- `local-stop` stops a server previously started by `local-start`.
- `dev` regenerates the current catalog and runs the server in the foreground;
  press Ctrl+C to stop it.
- `data` regenerates the Web catalog and reader-facing prize assets.
- `check` validates canonical records, regenerates derived data, builds once,
  and tests the rendered HTML.
- `prepare` also writes the reusable Sites archive to
  `artifacts/nobel-site-prepared.tar.gz`.

The script deliberately does not stage, commit, push, or deploy changes.
The `.cmd` entry point bypasses the restrictive PowerShell execution policy for
this repository script; no machine-wide policy change is required.

- `build_v04_pilot.py` 从不可修改的 NobelPrize.org 快照确定性生成九份 v0.4.1 pilot records。
- `build_web_data.py` 从 canonical JSON 和主题词表生成 Web Wiki 使用的只读 catalog、排行和聚类视图。
- `validate.py` 无第三方依赖地执行仓库使用的 JSON Schema Draft 2020-12 子集，并检查目录与 ID、份额合计、source 引用、优先级边界和本地文件签名。
- 对 P0，它会把完整姓名、出生、逝世、获奖时机构、motivation、share 和完整 Work 逐项与 Facts 快照核对；对 lecture，它会核对页面标题以及 page/slides 的一对一关系。

构建脚本只用于当前 pilot；日后批量导入前应先把案例配置改为独立采集清单。
