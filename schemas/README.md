# schemas

当前 canonical schema 是 JSON Schema Draft 2020-12：

```text
v0.4/prize.schema.json
```

它约束奖项级 `prize.json`，并在同一文件中定义 Summary、laureate Facts、source representations 和可选 contributions。

`source.kind` 是开放字符串，因此 `nobel-lecture`、`lecture-slides` 和未来发现的官网栏目无需修改 schema。HTML 页面、PDF 和其他同内容载体写入 `representations[]`；内容不同的 lecture text 与 slides 分成两个 source。可选的 `source.title` 保存 lecture 等资料的官方标题。

旧的一实体一文件 schema 已由 Git 历史保留，不再参与当前验证。
