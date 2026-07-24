# v0.4.1 数据模型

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
- `laureates[].name`：Facts 信息卡中的完整姓名；若 Summary 使用简称，简称仍原样保留在 `summary.statement`，不重复增加姓名字段。
- `laureates[].motivation`：每位获奖者 Facts 页面的完整授奖理由。
- `laureates[].share`：个人奖金份额。
- `laureates[].work.official_text`：Facts 页面的完整 Work。
- `born`、`died`、`affiliations_at_award`：只保留日期、组织和国家。

Summary statement 与个人 motivation 允许重复，因为它们分别保存奖项级和人物级的官方表达。

若 Facts 只提供出生年份而不提供地点（例如 John M. Martinis），保存 `born.date` 并省略 `born.country`；机构条目同理，只在官网明确提供国家时写入 `country`。不得从国籍、机构常识或其他传记资料推断。

## P0：高价值资产

官方 lecture slides 也是 P0，但属于 availability-based P0：官网存在时优先下载并保存 PDF；官网未提供时不创建占位 source，也不把该奖项判为 P0 不完整。Slides 必须单独使用 `lecture-slides` source，并通过 `laureate_ids` 关联演讲者。Canonical record 中一旦出现 `lecture-slides` source，就必须已有本地 PDF；尚待下载的线索只放在 `analysis/` 清单中。

## P1：科学解释

`contributions[]` 是可选的分析层。最小 contribution 只需要自然语言标题和获奖者引用；只有发生交叉引用时才增加机械 ID。

可选 `story` 包含：

- `question`
- `advance`
- `significance`
- `validation[]`

每条解释必须引用 `sources[]` 中的来源。

## 快速理解层

`display` 是可选的编辑层，用于浏览界面的短标题、一句话解释、主题标签和总览图；它不替换 `summary.statement` 或个人 motivation。整个块通过 `display.sources` 引用一组官方来源，不为每个短字段重复 evidence 对象。`display.figure` 只是带来源、替代文本和版权署名的展示资产，不建立图片实体。公开使用官网插图时必须保存本地副本并完整显示原始署名。

`laureates[].role` 是可选的编辑块，包含一句话 `summary`、多值 `tags` 和块级 `sources`。角色标签只描述获奖者的贡献模式，采用扁平、可组合的三个标签：

- `conceptual`（概念 · 理论）：提出概念、机制、理论框架、数学或计算模型。
- `empirical`（实验 · 实证）：通过实验、观察、测量或因果识别发现并确立关键事实。
- `engineering`（工程 · 成熟）：解决制备、控制、精度、稳定性、规模化或可复用性。

同一人物可以使用多个标签，通常以一至两个为宜；若同一人确实贯穿概念提出、实证确立和工程成熟，也可以同时使用三类。这里是编辑原则而非 Schema 上限。开创、验证、成熟、应用等时间阶段，以及“独立发现”“共同完成”等历史关系，保留在贡献叙述或未来的 timeline 中，不进入人物标签。

角色词表保存在 `config/role-tags.json`，不写死进 JSON Schema；校验器负责检查标签是否属于当前词表。

## Sources

一个逻辑来源可以有多个 `representations[]`。每个 representation 必须明确 `format`、`language` 和 `url`；有 `path` 表示已保存本地快照，没有 `path` 表示 link-only。同一逻辑来源内，`format + language` 必须唯一。

Representation 表示同一官网资源的不同访问载体，而不承诺字节或排版完全等价。例如 Scientific background 的入口 HTML 与正文 PDF 可以归在同一 source；内容性质不同的 lecture page 与 lecture slides 则必须拆成两个 source。

来源 `kind` 使用开放字符串，以容纳不同时代的 `press-release`、`speed-read`、`presentation-speech` 等栏目。

Nobel lecture 的官方页面使用 `nobel-lecture`，官方演讲标题写入 `source.title`。Lecture slides 是不同的内容形态，应另建一个 `lecture-slides` source；即使官网把 PDF 放在 lecture 页面内，也不要将两者合并。二者都通过单一 `laureate_ids` 关联获奖者，无需增加 lecture 实体。

除固定规则外，P1/P2 不由 `kind` 机械决定：Summary、Facts 和实际存在的 lecture slides 固定为 P0；lecture 页面及其他完整研究资料可保存为 P1，视频或一般延伸链接通常为 P2。

历史覆盖核查（例如“2003 年是否存在 slides”）属于 `analysis/` 中的派生清单。只有实际确认存在的资料才进入该奖项的 `sources[]`。

## Derived views

组织实体、地点实体、年度未颁奖索引、timeline、comparison profile、SQLite 和 Logseq 页面均在确有需求时从 canonical records 派生。

## Validation contract

`scripts/validate.py` 直接执行 v0.4.1 JSON Schema，并额外检查 JSON Schema 无法表达的跨字段约束：目录 ID、奖金份额合计、source/获奖者引用、角色标签词表、P0 唯一性、完整 Facts 字段、lecture/slides 关系、本地文件格式签名和孤立文件。
