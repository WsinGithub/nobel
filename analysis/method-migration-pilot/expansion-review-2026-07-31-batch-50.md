# 方法迁移局部图谱扩展审查（第 50 批）

日期：2026-07-31  
进入路线：神经网络——spin coupling → energy landscape → associative recall →
Boltzmann probability → hidden features  
暂缓候选：radioactive tracer → competitive binding → radioimmunoassay

## 审查结论

**神经网络路线进入 UI；radioimmunoassay 路线暂缓。**

2024 物理学奖的官方材料完整支持一条适合训练科研品味的方法链：

1. 先把 many-body spin system 映射为 weighted node network；
2. 再用 objective / energy landscape 定义什么是稳定记忆；
3. 用 incomplete / noisy input 的恢复能力验收 basin，而不是只看训练集；
4. 将 deterministic descent 改写成 energy-based probability distribution；
5. 通过 visible / hidden nodes 表达 observed 与 latent structure；
6. 用 examples 改变状态概率，而不是手写分类规则；
7. 以 unseen recognition 与 new-pattern generation 检查学到的结构。

## Canonical 奖项核验

| 奖项 | canonical motivation | 路线内侧面 |
| --- | --- | --- |
| 2024 物理学奖 | `for foundational discoveries and inventions that enable machine learning with artificial neural networks` | Hopfield associative memory、energy landscape、Boltzmann machine、visible / hidden units、example-based learning |

Canonical record：

- [`prizes/physics/2024/prize.json`](../../prizes/physics/2024/prize.json)

## 官方证据核验

### 1. Spin system → weighted network

- Hopfield Facts 说明他从 many small parts 怎样形成整体行为的物理模型获得启发。
- Popular Information 明确把 nodes / connections 与 neighbouring atomic spins
  的 interaction 对应起来。
- 该映射提供可计算语言，不支持把 artificial node 当成 biological neuron。

### 2. Energy function → memory basin

- Press Release 说明 connections 被训练，使 saved images 成为 low-energy states。
- Popular Information 用 peaks / valleys 描述 energy landscape：输入落入最近 valley
  后停下。
- 研究对象由“存储一个地址”变为“塑造 state space 的稳定结构”。

### 3. Incomplete cue → associative recall

- Network 逐个更新 nodes，只接受降低 energy 的变化。
- Distorted、incomplete、noisy 或 partially erased input 可恢复最接近的 stored
  pattern。
- 因此可用 basin size、错误恢复与 interference，而不只是训练集复现，评价记忆。

### 4. Hopfield foundation → Boltzmann probability

- Press Release 直接说 Hinton used the Hopfield network as the foundation for the
  Boltzmann machine。
- Popular Information 又说 Hinton 与 Terrence Sejnowski started from the Hopfield
  network and expanded it。
- Boltzmann equation 把 energy 转成 joint state probability；随机状态变化成为
  sampling / learning 机制。

### 5. Visible / hidden nodes

- Visible nodes 接收输入；hidden layer 不直接承载 observed data。
- 两类 nodes 的 values 与 connections 都贡献 network energy。
- 这支持“latent state 参与解释 observed regularity”，但不证明 hidden units
  自动对应真实世界概念。

### 6. Examples → probability training

- Training 更新 connection values，使 examples 成为 machine 运行时更可能出现的
  states。
- 重复出现的 pattern 获得更高 probability，并影响 new similar patterns 的输出。
- 这与 symbolic instruction 不同，但仍由 model structure、objective 与 data
  boundary 共同限定。

### 7. Recognition / generation

- Trained machine 可在未见 data 中识别 familiar traits、区分 dissimilar material。
- 它也可创建与 training examples 同类的新 pattern；官方材料称其为 early
  generative model。
- Popular Information 同时指出 original form inefficient and slow，避免用后来的
  deep-learning 成功反向掩盖原方法的计算限制。

本地证据：

- [`Hopfield Facts`](../../prizes/physics/2024/sources/hopfield-facts_2026-07-24.html)
- [`Hinton Facts`](../../prizes/physics/2024/sources/hinton-facts_2026-07-24.html)
- [`Press Release`](../../prizes/physics/2024/sources/press-release_2026-07-24.html)
- [`Popular Information`](../../prizes/physics/2024/sources/popular-information_2026-07-24.html)
- [`Scientific Background`](../../prizes/physics/2024/sources/scientific-background_2026-07-24.pdf)

## 公开关系审查

| 关系 | 类型 | UI | 依据 |
| --- | --- | --- | --- |
| 计算与人工智能 — 七个奖项侧面 | curated-semantic | 无箭头 | 方法 / 问题归属 |
| spin-coupled network → energy landscape | curated-semantic | 实线 | 官方 model-to-objective |
| energy landscape → associative recall | curated-semantic | 实线 | 官方 objective-to-behaviour |
| associative recall → Boltzmann probability | curated-semantic | 实线 | 官方明确 method foundation |
| Boltzmann probability → visible / hidden nodes | curated-semantic | 实线 | 官方 architecture |
| visible / hidden nodes → example-probability training | curated-semantic | 实线 | 官方 architecture-to-learning |
| training → recognise / generate | curated-semantic | 实线 | 官方 learning-to-behaviour |
| Hopfield energy — Boltzmann energy | curated-semantic | 无箭头 | 共享数学语言、不同 dynamics |

两位获奖者属于同一 2024 奖项，`direct_cross_prize_bridges = 0`。Hopfield →
Hinton 的方法基础由官方材料直接支持，但不能把共享获奖年当作 discovery date，
也不能扩写为 Hopfield 导致全部 modern AI。

未加入 `statistical-co-occurrence`；未公开 `editorial-hypothesis`。

## 用户价值

- 先定义 landscape / objective，再问 algorithm 会收敛到什么行为。
- 把 robust recall 与 exact lookup 分开，用 corrupted input 暴露 basin geometry。
- 区分 deterministic optimisation 与 probabilistic sampling。
- 把 hidden variables 当作待验证解释，不把 representation 自动等同真实概念。
- 明确 generator、training signal 与 behavioural test 是不同层级。
- 用 unseen recognition / generation 检查泛化，同时记录效率与计算成本。

## 可能误导

- Artificial nodes 受神经系统启发，不等于生物 neurons 的忠实模型。
- Network “energy”是数学 objective，不是代谢能量。
- Hopfield memory、Boltzmann machine 与今日深度网络不是同一个 architecture。
- Hidden node 不保证可解释，也不保证对应单一 causal factor。
- 能生成相似 pattern 不等于理解 data 的真实机制。
- 2024 奖项说明 foundational contribution，不表示 physics 单独发明 machine
  learning。

## 缺失证据与边界

- 不展开 backpropagation、convolution、transformer、GPU scaling 或 large language
  model，因为它们不是本路线的 Nobel 官方直接机制链。
- 2006 pretraining 在 Popular Information 中有回顾，但不是本路线最小机制所必需，
  暂不增加节点。
- 不把 contemporary generative AI 的能力、风险或 scale 倒推到 original
  Boltzmann machine。

## 暂缓候选：radioactive tracer → radioimmunoassay

1943 Hevesy 的本地官方材料充分支持 tracer principle：不可分离的 radioactive
isotope 可作为 faithful companion，并通过 radiation 测量极小量物质。1977 Yalow
的本地 Facts 只明确支持 radioactive iodine tracing insulin 与 small-concentration
measurement；competitive binding、labelled / unlabelled competition 与 standard
curve 仍缺本地官方快照。

因此该候选不进入公开图。待保存 1977 Press Release、Ceremony Speech 或 Nobel
Lecture 的官方本地快照后，再审查是否存在足够直接的方法桥。

## UI 最小表达

默认显示 8 个节点、14 条公开关系：

```text
计算与人工智能
  ├─ Spin-coupled nodes → Energy landscape → Associative recall
  │                                           ↓ official foundation
  └─ Boltzmann probability → Visible / hidden → Example training
                                                   ↓
                                           Recognise / generate

Energy landscape — Boltzmann probability
（无箭头：共享 energy 语言，dynamics 与问题不同）
```

卡片维持固定高度：role 在首行，方法名与 discriminating observable 居中，2024 ·
物理学奖固定沉到卡片末尾。右侧详情解释证据、限制与“energy”两种用法。
