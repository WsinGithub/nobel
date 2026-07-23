# v0.4 数据模型

## Canonical unit

每个实际获奖奖项使用一个目录：

```text
prizes/<category>/<year>/
├── prize.json
└── sources/
```

`prize.json` 内嵌奖项 Summary、获奖者 Facts、来源目录和可选贡献分析。Source 快照与奖项放在一起，但不是独立实体。

## P0：官网事实

- `summary.statement`：Summary 的完整官方授奖陈述。
- `laureates[].motivation`：每位获奖者 Facts 页面的完整授奖理由。
- `laureates[].share`：个人奖金份额。
- `laureates[].work.official_text`：Facts 页面的完整 Work。
- `born`、`died`、`affiliations_at_award`：只保留日期、组织和国家。

Summary statement 与个人 motivation 允许重复，因为它们分别保存奖项级和人物级的官方表达。

若 Facts 只提供出生年份而不提供地点（例如 John M. Martinis），保存 `born.date` 并省略 `born.country`；不得从国籍或其他传记资料推断。

## P1：科学解释

`contributions[]` 是可选的分析层。最小 contribution 只需要自然语言标题和获奖者引用；只有发生交叉引用时才增加机械 ID。

可选 `story` 包含：

- `question`
- `advance`
- `significance`
- `validation[]`

每条解释必须引用 `sources[]` 中的来源。

## Sources

一个逻辑来源可以有多个 `representations[]`。有 `path` 表示已保存本地快照；没有 `path` 表示 link-only。

来源 `kind` 使用开放字符串，以容纳不同时代的 `press-release`、`speed-read`、`presentation-speech` 等栏目。

Nobel lecture 的网页正文和同内容 PDF 可以作为一个 `nobel-lecture` 来源的不同 representations；官方演讲标题可写入可选的 `source.title`。Lecture slides 是不同的内容形态，应另建一个 `lecture-slides` 来源；即使两者都是 PDF，也不要合并。二者都可通过 `laureate_ids` 关联获奖者，无需增加 lecture 实体。

历史覆盖核查（例如“2003 年是否存在 slides”）属于 `analysis/` 中的派生清单。只有实际确认存在的资料才进入该奖项的 `sources[]`。

## Derived views

组织实体、地点实体、年度未颁奖索引、timeline、comparison profile、SQLite 和 Logseq 页面均在确有需求时从 canonical records 派生。
