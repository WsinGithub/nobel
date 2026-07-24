# 信息采集优先级

## P0：官方记录与高价值资产

先保存 Summary 和所有 laureate Facts 页面，并完成：

- 完整 Summary statement
- 姓名与 share
- 每位获奖者的完整 motivation
- 出生、逝世和获奖时机构的国家级字段（仅在官网明确提供时写入）
- 每位获奖者的完整 Work

P0 不要求 contribution。

官方 lecture slides 同样属于 P0 资产：只要官网提供可下载文件，就优先保存 PDF、官方标题和获奖者关联。Slides 是 availability-based P0；官网没有提供时不创建占位记录，也不据此判定该奖项不完整。已发现但尚未下载的链接进入 `analysis/` 待办，不以 link-only slide source 进入 canonical record。

## P1：科学解释

根据该奖项实际存在的官方资料，选择 Press release、Popular information、Scientific background、Speed read、Presentation speech 或 Nobel lecture，整理：

- 带块级来源的 display label、one-liner、主题标签和一张总览图
- 带块级来源的 laureate role summary 与多值角色标签
- contribution
- scientific question
- advance
- significance
- optional validation

来源类型与优先级不强绑定；历史奖项可以把 Presentation speech 提升为 P1。Summary、Facts 和官网实际提供的 lecture slides 固定为 P0；slides 属于 availability-based P0。

Nobel lecture 页面若存在，应作为 P1 快照长期保存；lecture slides 按上面的 P0 规则处理。它们不一定排在快速阅读顺序的最前面，但保存价值高：slides 保留获奖者实际使用的图表和叙事结构，完整 lecture 保留获奖者本人的历史回顾。

采集优先级不等于阅读顺序。快速理解通常先读 Summary、Popular/Press release 和 Presentation speech，再读 slides、Scientific background 和完整 lecture。

## P2：延伸资料

Lecture/颁奖视频、访谈、宴会演说、图片集和完整人物经历默认 link-only，按研究需要再下载或转录。Lecture page 与 lecture slides 是两个逻辑来源，不因出现在同一官网页面而合并。

采集完成度由验证或分析程序动态计算，不写入 canonical `prize.json`。
