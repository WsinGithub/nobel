# scripts

这里将保存确定性的导入、校验和转换工具。优先让脚本完成格式转换、校验和重复性计算，把需要语义判断的工作保留为可审查的研究步骤。

当前工具：

```powershell
python scripts/validate_schemas.py
```

该命令不依赖第三方包即可检查所有 Schema 的 JSON 语法、重复 `$id`、跨文件 `$ref`，以及 P0/P1/P2 配置中的实体和完成状态。如果环境中安装了 `jsonschema`，还会自动执行 Draft 2020-12 元 Schema 检查。
