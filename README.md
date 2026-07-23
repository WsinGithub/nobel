# nobel

`nobel` 是一个面向诺贝尔自然科学奖与经济学奖的长期研究资料库。它以诺奖官网的 Summary 和 laureate Facts 为官方骨架，再逐步补充可追溯的科学贡献分析。

## 当前范围

- 物理学
- 化学
- 生理学或医学
- 经济学奖（类别代码 `economic-sciences`）

## 数据原则

1. 一个实际获奖奖项对应一个目录和一个 `prize.json`。
2. Summary 的完整授奖陈述与 Facts 的完整 Work 属于 P0。
3. Contribution、科学问题、突破、意义和验证属于 P1。
4. 原始网页和 PDF 是不可修改的证据快照。
5. 国家只使用 ISO 3166-1 alpha-2；机构暂时保留为字符串。
6. Logseq、数据库、Web API 和可视化都是可重新生成的派生视图。

## 目录

```text
prizes/<category>/<year>/
├── prize.json                 canonical structured data
└── sources/                   immutable source snapshots

schemas/v0.4/                 JSON Schema
config/                       P0/P1/P2 collection policy
scripts/                      deterministic import and validation
wiki/                         derived Logseq-compatible pages
analysis/                     derived databases, statistics, and reports
docs/                         data-model documentation
```

## 验证

```powershell
python scripts/validate.py
```

当前 v0.4 pilot 覆盖九个跨年代、跨结构案例：1912、2007、2024、2025 化学奖，1984、2025 医学奖，1921、2025 物理奖，以及 2025 经济学奖。
