# 方法迁移局部图谱扩展审查（第 48 批）

日期：2026-07-31
候选路线：神经信号——silver stain → independent neuron / synapse →
chemical transfer → transmitter lifecycle → intracellular transduction →
synaptic memory

## 审查结论

**进入 UI。**

这条路线训练的是把一个过于宽泛的“神经如何传递信息”连续改写成五类可检验问题：

1. 神经系统的结构单位是连续网还是独立细胞；
2. 信号如何跨越细胞边界；
3. transmitter 以什么单位释放、在哪里储存、怎样终止；
4. extracellular message 如何变成 intracellular state；
5. 一次短暂信号怎样转成短期或长期的 synaptic change。

路线跨越 1906、1936、1970 与 2000 四项生理学或医学奖，但没有把获奖年份当成
发现顺序或个人传承。

## Canonical 奖项核验

| 奖项 | canonical motivation | 路线内侧面 |
| --- | --- | --- |
| 1906 生理学或医学奖 | `in recognition of their work on the structure of the nervous system` | silver stain、independent neuron、synapse |
| 1936 生理学或医学奖 | `for their discoveries relating to chemical transmission of nerve impulses` | two-heart fluid transfer、acetylcholine |
| 1970 生理学或医学奖 | `for their discoveries concerning the humoral transmitters in the nerve terminals and the mechanism for their storage, release and inactivation` | quantal release、vesicle storage、reuptake |
| 2000 生理学或医学奖 | `for their discoveries concerning signal transduction in the nervous system` | dopamine depletion–rescue、phosphorylation、synaptic memory |

Canonical records：

- [`prizes/medicine/1906/prize.json`](../../prizes/medicine/1906/prize.json)
- [`prizes/medicine/1936/prize.json`](../../prizes/medicine/1936/prize.json)
- [`prizes/medicine/1970/prize.json`](../../prizes/medicine/1970/prize.json)
- [`prizes/medicine/2000/prize.json`](../../prizes/medicine/2000/prize.json)

## 官方证据核验

### 1. Silver stain → independent neuron / synapse

- Golgi Facts 说明 silver nitrate staining 在 1870s 使 nerve cells 可被观察。
- Cajal Facts 直接说明 Cajal 从 1887 年使用 Golgi 方法，随后证明每个 nerve
  cell 是 independent entity，synapse 在细胞间传递 nerve impulse。
- 这是同一奖项内部的官方直接 method-to-inference bridge。它也保留一个重要
  反例：Golgi 自己仍主张 continuous network；工具不会自动决定解释。

### 2. Two-heart transfer → chemical messenger

- 1936 Facts 与 speed read 说明 Loewi 刺激第一只 frog heart 的 vagus nerve，
  收集释放 fluid，再把它加到第二只未受刺激心脏。
- 第二只心脏出现相同变化，使 chemical messenger 成为可转移、可重复的机制证据。
- Dale 的 acetylcholine 工作补充 messenger identity 与生理作用。

### 3. Quantal release / storage / reuptake

- Katz 通过 nerve–muscle junction 的微小 electrical changes 推断 acetylcholine
  以 defined amounts / quanta 释放。
- von Euler 识别 noradrenaline，并显示它在 nerve fibres 的 vesicles 中形成与储存。
- Axelrod 显示大量 noradrenaline 在信号后返回 storage sites，并找到抑制
  reuptake 的药物。
- 三部分是同一 transmitter lifecycle 的互补切面，不画成三位获奖者的线性接力。

### 4. Dopamine depletion–rescue

- 2000 官方材料说明 reserpine 清空 nerve dopamine 后动物失去运动能力；
  L-DOPA 恢复 dopamine 与 movement。
- 该 perturbation–rescue 设计把 transmitter presence、specific brain regions
  与 function 连接起来，并支撑 Parkinson treatment logic。

### 5. Receptor → phosphorylation → memory

- Greengard 的官方材料把 receptor、second messenger、protein kinase、
  reversible phosphorylation、ion channel 与 cell excitability 连成一条胞内链。
- Kandel 选择 Aplysia 以减少 mammalian nervous-system complexity，定位到
  specific synapse。
- 2000 press release 明确说明 short-term memory 使用 Greengard 所阐明的
  phosphorylation mechanism；long-term memory 进一步进入 nucleus、需要新
  protein synthesis，并改变 synapse structure。

本地证据：

- [`1906 Golgi Facts`](../../prizes/medicine/1906/sources/camillo-golgi-facts-official-indexed-browser-text_2026-07-29.html)
- [`1906 Cajal Facts`](../../prizes/medicine/1906/sources/santiago-ramon-y-cajal-facts-official-indexed-browser-text_2026-07-29.html)
- [`1906 speed read`](../../prizes/medicine/1906/sources/medicine-1906-speed-read-official-indexed-browser-text_2026-07-29.html)
- [`1936 Loewi Facts`](../../prizes/medicine/1936/sources/loewi-facts_2026-07-28.html)
- [`1936 speed read`](../../prizes/medicine/1936/sources/medicine-1936-speed-read_2026-07-28.html)
- [`1936 ceremony speech`](../../prizes/medicine/1936/sources/medicine-1936-ceremony-speech_2026-07-28.html)
- [`1970 press release`](../../prizes/medicine/1970/sources/press-release_2026-07-27.html)
- [`1970 speed read`](../../prizes/medicine/1970/sources/speed-read_2026-07-27.html)
- [`1970 Katz Facts`](../../prizes/medicine/1970/sources/katz-facts_2026-07-27.html)
- [`1970 Euler Facts`](../../prizes/medicine/1970/sources/euler-facts_2026-07-27.html)
- [`1970 Axelrod Facts`](../../prizes/medicine/1970/sources/axelrod-facts_2026-07-27.html)
- [`2000 press release`](../../prizes/medicine/2000/sources/press-release_2026-07-27.html)
- [`2000 ceremony speech`](../../prizes/medicine/2000/sources/ceremony-speech_2026-07-27.html)
- [`2000 Kandel Facts`](../../prizes/medicine/2000/sources/kandel-facts_2026-07-27.html)

## 公开关系审查

| 关系 | 类型 | UI | 依据 |
| --- | --- | --- | --- |
| 神经科学 — 八个奖项侧面 | curated-semantic | 无箭头 | 方法 / 问题归属 |
| silver stain → independent neuron / synapse | curated-semantic | 实线 | 1906 Cajal Facts 直接写明方法使用与结构结论 |
| independent neuron / synapse → frog-heart transfer | curated-semantic | 虚线 | 跨奖项 question progression；无官方历史桥 |
| frog-heart transfer → quantal release | curated-semantic | 虚线 | 从 messenger existence 到 release mechanism；无官方历史桥 |
| quantal release — storage / reuptake | curated-semantic | 无箭头 | 1970 同奖互补机制 |
| storage / reuptake — dopamine rescue | curated-semantic | 无箭头 | transmitter-availability control 的跨奖方法比较 |
| dopamine rescue → phosphorylation | curated-semantic | 实线 | 2000 同奖官方 signal-to-transduction 叙述 |
| phosphorylation → synaptic memory | curated-semantic | 实线 | 2000 press release 明确连接 Greengard 与 Kandel mechanism |

`direct_cross_prize_bridges = 0`。未加入 `statistical-co-occurrence`；未公开
`editorial-hypothesis`。

## 用户价值

- 先确认观察工具究竟改变了什么可判别单位。
- 把“边界存在”与“怎样跨越边界”拆成不同实验。
- 用 transfer、depletion–rescue 与 channel readout 区分相关性和机制。
- 把 transmitter identity、release unit、storage、clearance 与 intracellular
  response 分开，不用“neurotransmission”一词掩盖多层未知。
- 通过 Aplysia 看到 model-system choice 如何让 memory 成为 cellular question。
- 区分短期功能变化与需要 protein synthesis 的长期结构变化。

## 可能误导

- Golgi stain 既支持了 Cajal 的 neuron doctrine，也曾被 Golgi 解读为 continuous
  network；图像本身不自动决定理论。
- Frog-heart experiment 研究 nerve-to-organ chemical transfer，不能独自代表
  所有 central synapses。
- Acetylcholine、noradrenaline 与 dopamine 不可被画成单一 transmitter 的升级线。
- Quantal release、vesicle storage 与 reuptake 来自不同实验问题与获奖者，
  不应按卡片位置读成个人因果顺序。
- Aplysia 的机制提供可迁移原则，不等于所有 human memory 已被一个 pathway
  完整解释。
- 1906 → 1936 → 1970 的箭头是问题尺度的编辑阅读方向，不是官方记载的传承。

## 缺失证据与边界

- 未纳入 action potential、ionic mechanism 或 patch clamp，避免与已有 route 15、
  route 17 与 route 26 重复。
- 未展开 electrical synapse、neuropeptide、glia、network coding、memory
  consolidation 或 systems neuroscience。
- 本地官方材料没有把 1936 明确回溯到 1906 Nobel，也没有把 1970 明确回溯到
  1936 Nobel，因此两条跨奖边保持虚线。
- 1970 与 2000 只通过 transmitter-availability control 作无箭头比较，不主张
  Axelrod / von Euler 工作直接产生 Carlsson 的 depletion–rescue programme。

## UI 最小表达

默认显示 9 个节点、15 条公开关系：

```text
神经科学
  ├─ Silver stain → Neuron doctrine ⇢ Two-heart transfer ⇢ Quantal release
  │                                                        — Store / reuptake
  └─ Deplete / rescue → Receptor / phosphorylation → Synaptic memory

Store / reuptake — Deplete / rescue
（无箭头：transmitter availability 的方法比较）
```

白板保持两条柔性带，不要求严格等距。卡片只保留 role、核心机制名称与一个
discriminating observable；“年份 · 奖项”固定在卡片内容末尾。点击卡片仅更新
右侧节点详情，明确点击“打开诺奖卡片”才跳转。
