# schemas

本目录使用 JSON Schema Draft 2020-12。

- `common.schema.json`：共享的 ID、语言文本、日期、证据和来源信息。
- 其余文件分别约束九类研究实体。

`v0.2` 增加了论文、机构、地点、教育、公民身份和带角色的机构关系。字段采集顺序由 `config/research-priorities.json` 管理。

当前实体 Schema：

- `prize`
- `laureate`
- `contribution`
- `event`
- `work`
- `institution`
- `place`
- `source`
- `claim`
