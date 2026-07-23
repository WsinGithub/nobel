# scripts

```powershell
python scripts/build_v04_pilot.py
python scripts/validate.py
```

- `build_v04_pilot.py` 从不可修改的 NobelPrize.org 快照确定性生成九份 v0.4 pilot records。
- `validate.py` 检查目录与 ID、份额合计、source 引用、本地路径、国家代码，以及 Summary、motivation、share 和完整 Work 是否与官方快照一致。

构建脚本只用于当前 pilot；日后批量导入前应先把案例配置改为独立采集清单。
