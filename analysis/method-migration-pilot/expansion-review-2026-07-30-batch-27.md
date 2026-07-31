# 方法迁移扩展审查：第二十七批

日期：2026-07-30

本批审查：

> 计算化学：量子精度 → 经典尺度 → QM/MM 多尺度边界

## 判断

**进入 UI；2013 科学背景对 1998 quantum chemistry 有官方直接回溯。**

Kohn 的 density-functional theory 与 Pople 的 computational methods 使
quantum chemistry 成为实用工具，但对整个蛋白质逐电子计算仍过于昂贵。
经典 molecular mechanics 用 force field 与原子运动覆盖大系统，却不能独立
描述电子重排和断键成键。Karplus、Levitt 与 Warshel 把小的 reactive core
交给量子模型、周围环境交给经典模型，使“在哪里花计算预算”成为可操作的
建模边界。

## 关系强度

- `topic — quantum / classical / QM/MM`：无箭头归属。
- `1998 quantum chemistry → 2013 QM/MM`：2013 科学背景直接点名 1998
  Nobel，并把量子计算的精度与规模限制接入多尺度模型，实线。
- `2013 molecular mechanics → 2013 QM/MM`：同奖方法合流，实线。
- `quantum chemistry — molecular mechanics`：精度与尺度互补，无箭头。

## 用户价值

- 把“选哪种模型”改写成“系统的哪一部分需要哪种表示”。
- 展示科研品味如何体现在边界选择，而不是盲目追求全系统最高精度。
- 让用户看到算法创新可以来自问题分解：反应核心保留电子自由度，环境保留
  结构、溶剂与动力学影响。
- 为阅读计算论文提供审查问题：边界放在哪里、边界是否移动、结果对模型大小
  与参数是否收敛。

## 可能误导与缺失证据

- Kohn 的 DFT 与 Pople 的计算方法不是一个方法，也不能合并成单一算法。
- 经典 molecular mechanics 并非“不准确”；它在适用尺度内高效，但不能单独
  表示化学反应中的电子变化。
- 2013 Nobel 不是授予所有分子模拟、force field 或 molecular dynamics。
- QM/MM 会引入边界处理、极化、参数化与采样问题；混合模型仍需和实验及更高
  精度计算交叉验证。
- 当前官方桥支持 1998→2013 的方法回溯，不足以把每一种现代 multiscale
  模型都画成这条路线的直接后裔。

## UI 结论

- 进入 UI，优先级 33。
- 一条 1998→2013 跨奖项官方直接桥。
- 一条 2013 同奖方法合流实线，量子与经典模型之间保持无箭头。
- 卡片只保留 `Quantum chemistry`、`Molecular mechanics`、`QM/MM`，完整
  方法差异与验证问题放入右侧证据面板。
