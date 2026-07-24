# schemas

当前 canonical schema 是 JSON Schema Draft 2020-12：

```text
v0.4.1/prize.schema.json
```

它约束奖项级 `prize.json`，并在同一文件中定义 Summary、laureate Facts、source representations 和可选 contributions。Representation 必须带 `format`、`language`、`url`；本地快照再增加 `path`。

`display.sources` 为整个快速理解块提供最小化溯源。获奖者的编辑性角色信息集中在 `laureates[].role`，其中包含一句话 `summary`、一个或多个贡献模式 `tags` 和块级 `sources`；不会为每句话重复建立 evidence 对象。当前词表只有 `conceptual`、`empirical`、`engineering`，保存在 `config/role-tags.json`，不写死在 JSON Schema 中。通常选一至两个标签，但确有依据时允许三类并存。

`source.kind` 是开放字符串，因此 `nobel-lecture`、`lecture-slides` 和未来发现的官网栏目无需修改 schema。不同访问载体写入 `representations[]`；内容性质不同的 lecture page 与 slides 分成两个 source。Lecture 和 slides 必须有官方标题并且只关联一位获奖者。

Schema 固定 Summary、Facts 和实际存在的 lecture slides 为 P0；slides 是 availability-based，不要求每位获奖者必然存在。其他 `kind` 不机械绑定到 P1/P2。国家字段仅在官网明确提供时出现。

旧的一实体一文件 schema 已由 Git 历史保留，不再参与当前验证。
