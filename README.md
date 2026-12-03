# nobel

`nobel` 是一个面向诺贝尔自然科学奖与经济学奖的长期研究资料库。它以诺奖官网的 Summary 和 laureate Facts 为官方骨架，再逐步补充可追溯的科学贡献分析。

## 当前范围

- 物理学
- 化学
- 生理学或医学
- 经济学奖（类别代码 `economic-sciences`）

## 数据原则

1. 一个实际获奖奖项对应一个目录和一个 `prize.json`。
2. Summary、Facts 和官网实际提供的 lecture slides 属于 P0；slides 不存在时不创建占位。
3. Contribution、科学问题、突破、意义和验证属于 P1。
4. 原始网页和 PDF 是不可修改的证据快照。
5. 官网明确提供的国家使用 ISO 3166-1 alpha-2；缺失值不从国籍或常识推断，机构暂时保留为字符串。
6. Logseq、数据库、Web API 和可视化都是可重新生成的派生视图。

## 目录

```text
prizes/<category>/<year>/
├── prize.json                 canonical structured data
└── sources/                   immutable source snapshots

schemas/v0.4.1/               JSON Schema
config/                       P0/P1/P2 collection policy
scripts/                      deterministic validation and derived-data commands
wiki/                         planned Logseq-compatible derived pages
analysis/                     derived databases, statistics, and reports
web/                          derived interactive Wiki
docs/                         data-model documentation
```

## Web Wiki

```powershell
.\scripts\nobel.cmd local-start
```

Web app 当前提供奖项浏览、横向比较、机构/国家排行、近似获奖年龄排行，以及
基于 `config/topic-taxonomy.json` 规范概念的研究领域、方法技术和问题应用索引。原始
`display.tags` 保留为可审计的编辑关键词，前端只展示由规范映射生成的概念标签。未来的
SQLite/PostgreSQL 查询层仍从 canonical JSON 重建，不取代原始数据。

## 验证

```powershell
.\scripts\nobel.cmd audit
.\scripts\nobel.cmd check
```

新增或完善奖项时，主流程固定为：

```text
$nobel-curate-prize → curate-report → edit → audit
```

`prize.json` 直接作为唯一 canonical record；仓库不保留会批量重写现有奖项的整库生成器。
`check` 是发布/交付前或代码、schema、构建管线变化后的完整门禁，不在每次内容小改后重复运行。

当前 v0.4.1 pilot 覆盖十六个跨年代、跨结构案例：1912、2007、2023、2024、2025 化学奖；1984、2023、2024、2025 医学奖；1921、2023、2024、2025 物理奖；以及 2023、2024、2025 经济学奖。验证器会同时执行 JSON Schema、跨引用检查、角色标签词表检查和官网快照一致性检查。

## Repo-local skills

- `$nobel-curate-prize`：研究并完善单个奖项的 P0/P1 资料。
- `$nobel-select-overview-image`：从官网材料选择、保存并接入总览图。
- `$nobel-publish`：本地预览、仅准备生产包或发布；GitHub 保存完整
  canonical 历史，Sites 源码分支只接收经过校验的 `web/` 子树历史。

这些 skill 位于 `.agents/skills/`，只服务本仓库，不安装为全局 skill。

## 许可

- 代码（脚本、schema、配置、skills、Web app）：MIT，见 [`LICENSE`](LICENSE)。
- 整理的数据和文字（`prize.json` 的编辑字段、`analysis/`、`docs/`、`wiki/`）：CC BY 4.0。
- 官网快照、幻灯片、图片和逐字引用的官方文本：版权属于原权利方，不在上述许可范围内。

完整说明见 [`LICENSING.md`](LICENSING.md)。本仓库与诺贝尔基金会无隶属关系。
