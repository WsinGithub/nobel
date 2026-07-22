# scripts

这里将保存确定性的导入、校验和转换工具。优先让脚本完成格式转换、校验和重复性计算，把需要语义判断的工作保留为可审查的研究步骤。

当前工具：

```powershell
python scripts/validate_schemas.py
python scripts/validate_data.py
```

该命令不依赖第三方包即可检查所有 Schema 的 JSON 语法、重复 `$id`、跨文件 `$ref`，以及 P0/P1/P2 配置中的实体和完成状态。如果环境中安装了 `jsonschema`，还会自动执行 Draft 2020-12 元 Schema 检查。

`validate_data.py` 检查规范化数据的 JSON 语法、实体 ID 唯一性、必填顶层字段、跨文件引用、双向链接，以及每个已颁发奖项的份额之和是否为 1。
