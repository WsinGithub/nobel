# 专题文章内容与构建契约

状态：实现契约  
核验日期：2026-07-29

本文定义 Nobel Atlas 专题文章的作者语法、稳定标识和确定性构建边界。目标是让
Markdown 与少量结构化 YAML 成为可审查的内容源；生产构建不调用 LLM，也不从自然
语言猜测实体、证据类型或交互结构。

文章与奖项之间的链接规则见 [`content-linking.md`](./content-linking.md)。方法迁移
图谱的科学关系规则见
[`analysis/method-migration-pilot/interaction-contract.md`](../analysis/method-migration-pilot/interaction-contract.md)。

## 构建边界

```text
Markdown + YAML + canonical prize records
                    ↓
          确定性解析、校验与派生
                    ↓
   article AST / source index / backlinks / datasets
                    ↓
              reader-facing Web
```

LLM 不参与 `content-check`、`content-build`、`check` 或生产部署。可选的
`content-audit` 只能生成编辑建议，例如未链接提及、证据边界或预测缺项；它不得直接
修改内容，也不得成为公开页面的事实来源。

## 文章元数据

每种语言是一份独立 Markdown 文档，通过 `translation_key` 归为同一文章：

```yaml
---
id: measurement-changes-science.zh-CN
translation_key: measurement-changes-science
locale: zh-CN
slug: measurement-changes-science
title: 当活性位开始留下时间坐标
summary: 测量技术如何改变科学问题，以及催化研究中下一个可证伪对象。
tags:
  - characterization
  - catalysis
  - operando
  - x-ray
status: draft
order: 10
---
```

规则：

- `id` 在全站唯一且发布后不可变。
- `translation_key` 在不同语言版本间相同。
- `(translation_key, locale)` 组合唯一。
- `slug` 是该语言的公开路径片段；修改已发布 slug 时必须提供重定向。
- `title` 与 `summary` 属于当前语言，不使用语言对象混装多个译文。
- `tags` 只接受标签注册表中的稳定 ID。
- `status` 第一阶段只接受 `draft` 或 `published`。
- `order` 是文章集合的编辑顺序，不由浏览量或链接次数生成。
- 阅读时间、字数、目录、更新时间和反向引用均由脚本派生。

## 标签

标签借鉴 Logseq `tags::` 的轻量聚合体验，但统一写在 frontmatter 中。标签 ID
使用小写拉丁字母、数字和连字符，不直接使用读者可见文字。多语显示名称由全局标签
注册表提供。

标签只用于文章发现和集合页，不自动升级为：

- Nobel 规范化概念；
- 方法迁移图谱边；
- 奖项之间的语义或统计关系。

## 稳定位置

所有 H2 章节必须带稳定 ID；需要进入导航、分享或恢复阅读位置的 H3/H4 也必须带
稳定 ID：

```md
## 四、X 射线生态 ^xray-ecosystem

### 同步辐射：它不是一种表征 ^synchrotron-capability
```

包含正式奖项 wikilink 的段落必须在段尾带稳定 block ID：

```md
Laue 的发现启发了 [[prize:physics/1915|Bragg 父子的结构分析]]。 ^xray-bragg-structure
```

构建后 `^stable-id` 不显示。ID 必须以小写拉丁字母开头，只含小写字母、数字和
连字符，并在文章内唯一。标题或正文润色不得随意更改已发布 ID。

## 内部链接与嵌入

统一使用带命名空间的双链式标识：

```md
[[prize:physics/1915|Bragg 父子的结构分析]]

[[dataset:xray-signal-comparison]]

[[figure:xray-observable-map]]
```

- `prize:` 是行内链接，目标必须是 canonical `<category>/<year>`。
- `dataset:` 与 `figure:` 必须独立成段，表示结构化内容嵌入。
- dataset、figure 与 source ID 均在全站唯一。
- 第一阶段不解释 `concept:`、`route:`、`person:` 或 `institution:`。
- 未知命名空间、缺失目标或位置不合法时构建失败。

普通外部导航或延伸阅读继续使用标准 Markdown 链接：

```md
[SSRL 历史页面](https://www6.slac.stanford.edu/ssrlturns50)
```

公式统一采用标准 Markdown 数学分隔符：行内公式使用 `$...$`，独立公式使用
`$$...$$`。不要使用 `\(...\)` 或 `\[...\]`，以免 Markdown 解析器把反斜杠当作
转义符。

## 证据引用与来源

支持具体论断的证据使用稳定引用 ID，并紧跟所支持的句子：

```md
1974 年首轮用户设施已经包含 EXAFS 与 XPS 实验站。[@ssrl-fifty-years]
```

来源注册记录至少包含：

```yaml
id: ssrl-fifty-years
type: facility-official
title: SSRL Turns 50
publisher: SLAC
year: 2024
url: https://www6.slac.stanford.edu/ssrlturns50
```

第一阶段来源类型：

- `nobel-official`
- `facility-official`
- `primary-paper`
- `formal-review`

来源 ID 全站唯一；定义文件可以按内容包拆分，构建时合并为全局索引。构建派生
`citationsBySourceId` 与 `citationsByArticleId`。来源反链只表示“本站在哪里使用了
该材料”，不表示来源认可文章结论。

第一版生成来源反链索引，但不建立公开来源档案页。阅读页只显示当前主动打开的
来源；以后文章数量增加时再开放跨文章反查。

## 语义框

普通事实继续自然书写并近文引用。只有关键事实边界、跨来源判断和预测使用稀疏的
教科书式 callout：

```md
> [!verified] 史料
> 1915 年官方材料明确说明……
> [@nobel-physics-1915-speech]
```

```md
> [!synthesis] 综合判断
> X 射线生态的关键变化不是单纯提高亮度……
> [@ssrl-fifty-years] [@exafs-1971]
```

```md
> [!forecast] 可检验预测
> Quick-XAS 将更常与产品瞬态形成共同时间轴。
>
> confidence:: high
> indicator:: 候选局域结构能够预测留出的进料阶跃
> failure:: 换用参照物或拟合区间后结论消失
> basis:: [@exafs-1971] [@nsls2-catalysis]
```

构建规则：

- `[!verified]` 必须包含至少一个有效来源；
- `[!synthesis]` 必须能回溯其事实依据；
- `[!forecast]` 必须包含 `confidence`、`indicator`、`failure` 与 `basis`；
- `confidence` 第一阶段只接受 `high`、`medium`、`low`；
- 原始 callout 与 `property::` 标记不在读者页面显示；
- 读者看到“史料 / 综合判断 / 可检验预测”，不显示 F/I/H 字母；
- 类型通过标签、边框/形状与克制的辅助色共同表达，不只依赖颜色。

## 结构化数据

连续叙事、章节、引用与语义框使用 Markdown。需要在桌面表格、移动卡片、筛选器
或图谱之间转换的数据使用带 `schema` 的 YAML，由 `[[dataset:id]]` 嵌入。

预测矩阵示例：

```yaml
id: characterization-forecast
schema: forecast-matrix
items:
  - id: quantitative-operando
    horizon: 5y
    bottleneck: 不同表征缺少共同时间轴
    enablers:
      - quick-xas
      - online-ms
    indicator: 候选结构能够预测留出的进料阶跃
    failure: 更换反应池后机制解释消失
    confidence: high
    sources:
      - exafs-1971
      - nsls2-catalysis
```

前端不得根据本地化表头或自由文本猜字段语义。每种 dataset schema 必须有明确的
必填字段和校验测试。

## Figure

正文只保存 `[[figure:id]]`。figure 注册记录将图片与说明作为同一个不可拆分单元：

```yaml
id: xray-observable-map
asset: figures/xray-observable-map.webp
width: 1600
height: 1000
alt:
  zh-CN: X 射线入射后按散射、吸收、逸出电子和发射信号分出的测量路径
caption:
  zh-CN: 不同 X 射线方法选择不同出射信号，因此回答不同尺度的问题。
credit: Nobel Atlas
source: original
```

构建时必须校验 asset、宽高、当前语言 alt、caption、credit 与来源。前端输出语义化
`<figure>`、`<img>` 与 `<figcaption>`，并预留尺寸以避免布局跳动。

## 确定性失败与编辑告警

以下情况构建失败：

- frontmatter 缺失、字段无效或 ID 冲突；
- 未知标签；
- 稳定 ID 缺失、重复或格式非法；
- prize/source/dataset/figure 目标不存在；
- callout 缺少必填字段或证据；
- dataset schema 不合格；
- figure 缺少可访问性、尺寸、版权或来源信息；
- 生成的公开路由或 fragment 冲突。

以下情况只产生编辑告警：

- 普通文本可能提及但没有显式链接奖项；
- 一个事实段落可能缺少近文来源；
- callout 过密；
- 章节过长或缺少通俗入口；
- 来源可能不足以支持当前措辞。

编辑告警可以由确定性规则或可选 LLM audit 产生，但不得自动改写作者内容。
