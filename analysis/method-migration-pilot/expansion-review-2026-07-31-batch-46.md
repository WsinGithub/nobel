# 方法迁移局部图谱扩展审查（第 46 批）

日期：2026-07-31
候选路线：Directed evolution——design limit → variant library → selection loop / genotype–phenotype link → antibody medicine

## 审查结论

**进入 UI。**

这条路线训练的不是记住“2018 化学奖用了进化”，而是把实验搜索系统拆成可审查的部件：

1. 先承认哪些 protein-design 组合无法可靠预判；
2. 用遗传变异生成可测试的候选库；
3. 用 application-specific assay 明确定义什么叫“更好”；
4. 让 selected phenotype 与 encoding genotype 保持可取回的绑定；
5. 把命中者重新变异、重选，累积性能；
6. 把实验指标与药物耐受、制造和临床约束区分开。

## Canonical 奖项核验

| 奖项 | canonical motivation | 路线内侧面 |
| --- | --- | --- |
| 2018 化学奖 | `for the directed evolution of enzymes`；`for the phage display of peptides and antibodies` | Arnold：酶的变异—选择循环；Smith：phage 上的 genotype–phenotype linkage；Winter：抗体库、affinity maturation 与药物 |

Canonical record：

- [`prizes/chemistry/2018/prize.json`](../../prizes/chemistry/2018/prize.json)

## 官方证据核验

### 1. Rational design 的边界

- 官方通俗材料先描述 enzyme 结构与功能关系的复杂性，再以第三代 subtilisin
  的十个有益 mutations 无法事先推导为例，解释为什么要把 engineering
  问题改写成实验搜索。
- 这不是否定结构知识，而是承认 exhaustive prediction 在当时的目标上不可行。

### 2. 候选生成不是性能证明

- Arnold 对 subtilisin genes 制造 random mutations，并在 bacteria 中表达
  thousands of variants。
- 变异只扩展 search space；没有后续 functional readout，library size 本身
  不能说明改进。

### 3. Assay 定义 fitness

- 官方材料明确写出在 35% DMF 中测量 casein cleavage，并选择表现最好的
  subtilisin variant。
- 这里的“fit”是由目标溶剂与目标反应共同定义，不是抽象的天然适应度。
- 把本轮最佳 variant 再次变异、重选后，第三代在该条件下达到 original
  enzyme 的 256 倍；该数字仅属于这个示例。

### 4. Smith 的 genotype–phenotype linkage

- Phage surface 显示 peptide / protein，而同一 phage 携带 encoding DNA。
- 因此按 binding phenotype 捕获 particle 时，也能取回、扩增并再次变异
  对应 genotype；这解决了“从大库中选中以后如何知道它是谁”。

### 5. Winter 的抗体库与 affinity maturation

- 官方材料明确说 Winter adopted Smith’s phage-display technique，并把
  antibody binding sites 显示在 phage 上。
- Target 作为 molecular hook，从 millions、随后 billions 级 variants 中
  捕获 binders；第一代命中者再 randomize、建新库并重选 stronger binders。
- 因此 `Smith linkage → Winter antibody panning` 可以使用官方直接桥接，
  但不把共同获奖简化成人物接力。

### 6. 从 selection metric 到 medicine

- 官方材料将该平台追踪到 fully human adalimumab、TNF-α neutralisation 与
  2002 年 rheumatoid-arthritis approval。
- 该节点表示应用兑现，不声称 affinity alone 足以形成药物；human tolerance、
  manufacturing 与 clinical validation 仍是额外约束。

本地证据：

- [`summary_2026-07-26.html`](../../prizes/chemistry/2018/sources/summary_2026-07-26.html)
- [`arnold-facts_2026-07-26.html`](../../prizes/chemistry/2018/sources/arnold-facts_2026-07-26.html)
- [`smith-facts_2026-07-26.html`](../../prizes/chemistry/2018/sources/smith-facts_2026-07-26.html)
- [`winter-facts_2026-07-26.html`](../../prizes/chemistry/2018/sources/winter-facts_2026-07-26.html)
- [`press-release_2026-07-26.html`](../../prizes/chemistry/2018/sources/press-release_2026-07-26.html)
- [`popular-information_2026-07-26.html`](../../prizes/chemistry/2018/sources/popular-information_2026-07-26.html)
- [`scientific-background_2026-07-26.pdf`](../../prizes/chemistry/2018/sources/scientific-background_2026-07-26.pdf)
- [`presentation-speech_2026-07-26.html`](../../prizes/chemistry/2018/sources/presentation-speech_2026-07-26.html)
- [`arnold-lecture_2026-07-26.pdf`](../../prizes/chemistry/2018/sources/arnold-lecture_2026-07-26.pdf)
- [`smith-lecture_2026-07-26.pdf`](../../prizes/chemistry/2018/sources/smith-lecture_2026-07-26.pdf)
- [`smith-lecture-slides_2026-07-26.pdf`](../../prizes/chemistry/2018/sources/smith-lecture-slides_2026-07-26.pdf)
- [`winter-lecture_2026-07-26.pdf`](../../prizes/chemistry/2018/sources/winter-lecture_2026-07-26.pdf)
- [`winter-lecture-slides_2026-07-26.pdf`](../../prizes/chemistry/2018/sources/winter-lecture-slides_2026-07-26.pdf)

## 公开关系审查

| 关系 | 类型 | UI | 依据 |
| --- | --- | --- | --- |
| 分子与遗传工具 — 八个奖项侧面 | curated-semantic | 无箭头 | 方法归属 |
| rational-design limit → random enzyme library | curated-semantic | 实线 | 官方 problem reframing |
| random enzyme library → DMF functional selection | curated-semantic | 实线 | 官方 generate / evaluate 顺序 |
| DMF selection → iterated enzyme evolution | curated-semantic | 实线 | 官方 remutate / select 循环 |
| phage genotype–phenotype link → antibody panning | curated-semantic | 实线 | 官方明确 Smith → Winter 方法采用 |
| antibody panning → affinity maturation | curated-semantic | 实线 | 官方 remutate / reselect |
| affinity maturation → human antibody drug | curated-semantic | 实线 | 官方 adalimumab 应用追踪 |
| enzyme loop — phage linkage | curated-semantic | 无箭头 | 同奖叙事下共享 variation + selection 逻辑 |

`direct_cross_prize_bridges = 0`。未加入 `statistical-co-occurrence`；未公开
`editorial-hypothesis`。

## 用户价值

- 把 candidate generator 与 selector 分开，不把“产生很多候选”误当成发现。
- 把 assay 看成 objective function：它决定系统实际优化了什么，也携带偏差。
- 理解 genotype–phenotype linkage 为什么让命中结果可识别、可复制、可迭代。
- 区分一次筛选与多轮 evolutionary loop；增益来自选中者成为下一轮 parent。
- 认识 library size、readout throughput 与 retrievability 必须同时成立。
- 在 translation 节点补回 selection metric 之外的系统约束。

## 可能误导

- Directed evolution 不是“完全随机”：parent、variation operator、assay 与
  operating environment 都由研究者设计。
- 官方通俗材料把 functional assay 概括为 selection；公开文案不扩大为所有
  screen / selection 技术细节都相同。
- 256 倍只描述 subtilisin / DMF 示例，不是 directed evolution 的普遍收益。
- Smith 最初用 phage display 研究 gene cloning；Winter 才把 linkage 系统化
  用于 antibody selection 与 maturation。
- 同一奖项并不证明 Arnold 影响 Smith，或两条分支存在单一线性发明顺序。
- 高 affinity 不是药物成功的充分条件。

## 缺失证据与边界

- 未展开 error-prone PCR、site-saturation mutagenesis、DNA shuffling、ribosome
  display、yeast display 等后续技术栈。
- 未把 adalimumab 的制造、药代、免疫原性和临床试验压入 2018 Nobel 的
  selection loop。
- 未建立 2018 与其他奖项之间的直接官方历史桥；未来若连接 monoclonal
  antibody 或 protein-design 路线，需要逐边补官方回溯。
- 没有证据支持 Arnold 分支与 Smith / Winter 分支之间的因果传承，因此只保留
  无箭头共享逻辑。

## UI 最小表达

默认显示 9 个节点、15 条公开关系：

```text
分子与遗传工具
  ├─ Rational design stalls → Random enzyme library
  │                              ↓
  │                       DMF activity selection
  │                              ↓
  │                       Mutation–selection loop
  │                              ⋯
  └─ Protein ↔ gene link → Antibody panning
                                ↓
                         Affinity maturation
                                ↓
                         Human antibody drug
```

两条分支使用同层柔性带；共享逻辑使用无箭头关系。卡片保留 role、核心名称与
一个 discriminating observable，获奖年份与奖项固定放在卡片内容末尾。
