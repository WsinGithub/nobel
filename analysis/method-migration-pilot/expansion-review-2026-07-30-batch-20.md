# 方法迁移扩展审查：第二十批

日期：2026-07-30

本批审查：

> 感觉编码：神经纤维 → 单通道 → 温度 / 触觉受体

## 判断

**进入 UI，但必须把两种桥接强度分开。**

2021 官方科学背景直接回溯 1944 Nobel，并说明 Erlanger、Gasser 对不同感觉
神经纤维的区分，使触觉、温度和本体感觉可与不同纤维模态相连；材料随即把
遗留问题写成：究竟什么分子受体把温度与触觉转成动作电位。

同一来源明确记载 TRPV1 的热诱导膜电流由 patch-clamp 直接测量，也明确记载
PIEZO 筛选以压迫细胞膜并用 patch-clamp 记录机械诱导电流。但它没有点名
Neher、Sakmann 或 1991 Nobel，因此：

- `1944 → 2021` 是官方直接的跨奖项问题桥；
- `1991 → 2021` 是由两端官方材料支持的方法综合，不是官方 Nobel 回溯。

## 逐边审查

### `topic:neuroscience — medicine-1944-sensory-fibres`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：1944 summary、2021 scientific background
- 结论：不同直径、速度、阈值和不应期的感觉纤维对应不同感觉模态。

### `topic:neuroscience — medicine-1991`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：1991 press release
- 结论：patch-clamp 把总体膜电流缩小为单个离子通道的皮安级开关。

### `topic:neuroscience — medicine-2021-trpv1`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：2021 scientific background
- 结论：辣椒素功能筛选与热诱导电流读出定位 TRPV1。

### `topic:neuroscience — medicine-2021-piezo`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：2021 scientific background
- 结论：候选基因逐一沉默，以机械刺激电流是否消失定位 PIEZO。

### `medicine-1944-sensory-fibres → medicine-2021-trpv1`

- 类型：`curated-semantic`
- 展示：实线箭头
- 证据：1944 summary、2021 scientific background
- 结论：2021 材料直接点名 1944 Nobel，并把温度模态从纤维分类推进为受体
  分子身份问题。

### `medicine-1944-sensory-fibres → medicine-2021-piezo`

- 类型：`curated-semantic`
- 展示：实线箭头
- 证据：1944 summary、2021 scientific background
- 结论：2021 材料直接点名 1944 Nobel，并把触觉与本体感觉推进为机械受体
  分子身份问题。

### `medicine-1991 ⇢ medicine-2021-trpv1`

- 类型：`curated-semantic`
- 展示：虚线箭头
- 证据：1991 press release、2021 scientific background
- 结论：2021 材料明确说 patch-clamp 直接测到 TRPV1 的热诱导膜电流，但没有
  回溯 1991 Nobel；箭头只表示方法的阅读方向。

### `medicine-1991 ⇢ medicine-2021-piezo`

- 类型：`curated-semantic`
- 展示：虚线箭头
- 证据：1991 press release、2021 scientific background
- 结论：PIEZO 筛选把 patch-clamp 电流从“描述一个通道”改成候选基因筛选的
  判定函数；同样不升级为官方直接桥。

### `medicine-2021-trpv1 — medicine-2021-piezo`

- 类型：`curated-semantic`
- 展示：无箭头
- 证据：2021 press release、scientific background
- 结论：两侧回答不同物理刺激的分子转导，属于同奖互补，不是先后升级。

## 用户价值

- 显示“测到电流”和“知道是哪一个基因/受体”是两个不同问题。
- 展示方法迁移的具体操作：patch-clamp 从通道表征工具变成细胞筛选读出。
- 把感觉研究的尺度变化显式化：纤维类型 → 单通道电流 → 受体分子身份。
- 对比两种筛选逻辑：TRPV1 是获得响应，PIEZO 是沉默候选后失去响应。

## 可能误导

- 1944 工作没有发现温度或触觉受体；它建立的是感觉纤维差异与传导原则。
- 1991 Nobel 不等于发明了 2021 的功能筛选；官方来源只支持 patch-clamp
  作为关键电流读出。
- TRPV1 不代表全部温度感觉，PIEZO2 也不代表全部机械感觉。
- 2021 两项发现包含细胞系、cDNA library、RNA interference、异源表达和
  动物/人类遗传学等技术栈，不能把成果压缩成“patch-clamp 单独发现受体”。

## 缺失证据

- 当前没有找到 2021 Nobel 官方材料直接点名 Neher、Sakmann 或 1991 Nobel。
- 若要把 1932 neuron function 或 1906 nervous-system structure 加入主图，
  需证明新增节点能产生不同的科研问题，而不是只增加历史长度。
- 非 Nobel 的基因筛选、RNAi、细胞系与行为验证应留在详情证据中；目前不另建
  公共节点。

## UI 结论

- 进入 UI，优先级 26。
- 1944 扇出到 TRPV1 与 PIEZO 两条官方直接实线。
- 1991 扇出两条审校综合虚线。
- TRPV1 与 PIEZO 无箭头并列，卡片突出刺激、读出和受体，不堆砌完整技术栈。
