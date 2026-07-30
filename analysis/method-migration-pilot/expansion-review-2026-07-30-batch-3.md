# 方法迁移局部图谱：第三批候选审查

日期：2026-07-30

事实基础：

- canonical 主题：`config/topic-taxonomy.json`
- canonical 奖项：`prizes/<category>/<year>/prize.json`
- 关系证据：各奖项 `sources/` 内的 Nobel 官方材料

本批公开三条路线。所有实线/虚线关系均逐边列出来源；没有把共享标签、年份邻近或同一人物链接当作科学传承。

## 1. 光电效应 → CCD → 加速宇宙

UI 判断：进入。

用户价值：完整展示“物理效应 → 传感器 → 新观测结论”的信号链。它促使读者追问：基础规律要经过哪些器件、噪声与采样环节，才会改变一个领域能够看到的问题？

公开关系：

1. `topic:imaging — physics-2009`，应用/归属。
   - 2009 奖项中的 Boyle–Smith 部分明确认可 CCD 图像传感器。
   - 证据：`prizes/physics/2009/prize.json#summary`、`#popular-information`。
2. `physics-1921 → physics-2009`，官方直接桥接。
   - 2009 popular information 明确说 CCD 成像利用光电效应，并直接回指爱因斯坦因此获得 1921 年物理学奖。
   - 证据：`prizes/physics/2009/sources/popular-information_2026-07-27.html`。
3. `physics-2009 → physics-2011`，官方直接桥接。
   - 2011 popular information 称 CCD 对远方超新星观测“至关重要”，并直接点名 Boyle、Smith 与 2009 年物理学奖。
   - 证据：`prizes/physics/2011/sources/popular-information_2026-07-27.html`。

可能误导：

- 2011 的宇宙学结论还依赖 Ia 型超新星标准化、望远镜、光谱红移、标定、计算与协作网络；CCD 是关键条件，不是单一充分原因。
- 2009 奖还包含光纤通信部分；本路线只取 CCD 半奖，卡片必须明确这一范围。

覆盖：3/3 个代表奖项，9 个节点级官方来源引用，3/3 条 curated 关系，2 条直接跨奖项回溯。

## 2. 干涉测量 / 间接证据 → LIGO 直接探测

UI 判断：带限制进入。

用户价值：把“理论已有间接支持”与“直接观测仍需何种仪器突破”分开，突出弱信号探测中的尺度、噪声、稳定性和大型协作。

公开关系：

1. `topic:instrumentation-detection — physics-1907`，应用/归属。
   - 1907 授奖理由直接认可 Michelson 的光学精密仪器及计量研究。
2. `topic:instrumentation-detection — physics-2017`，应用/归属。
   - 2017 官方材料把 LIGO 描述为巨型激光干涉仪，并详述隔振、真空、镜面、激光稳定和噪声控制。
3. `physics-1907 — physics-2017`，应用/归属。
   - 两奖官方材料分别支持干涉精密测量与 LIGO 激光干涉测量。
   - 这是一条跨来源的共享原理综合，无箭头；2017 材料没有直接回溯 1907 奖项。
4. `physics-1993 → physics-2017`，官方直接桥接。
   - 2017 popular information 明确把 Hulse–Taylor 结果称为引力波的间接证据，直接点名 1993 年奖，随后与直接观测要求对照。
   - 证据：`prizes/physics/2017/sources/popular-information_2026-07-26.html`；scientific background 亦回顾 1993 结果。

可能误导：

- “Michelson-like interferometer”不等于“2017 Nobel 官方确认 Michelson 奖直接导致 LIGO”。因此 1907—2017 无箭头。
- 2017 页面链接爱因斯坦的 1921 laureate facts，是人物/理论背景链接；1921 获奖贡献是光电效应，不能据此画成 1921→2017 奖项桥接。
- 1993→2017 表示证据形态从间接到直接，不表示 1993 的脉冲星计时方法演化成 LIGO。

覆盖：3/3 个代表奖项，9 个节点级官方来源引用，4/4 条 curated 关系，1 条直接跨奖项回溯。

## 3. 合成氨工艺 → 表面反应机理

UI 判断：进入。

用户价值：这是很紧凑的“能工作 → 为什么工作”案例。它展示工业工艺成功之后，科学问题如何转成吸附、解离、速率限制步骤与表面覆盖度。

公开关系：

1. `topic:catalysis — chemistry-1918`，应用/归属。
2. `topic:catalysis — chemistry-2007`，应用/归属。
3. `chemistry-1918 → chemistry-2007`，官方直接桥接。
   - 2007 popular information 明确回顾 Haber 因 Haber–Bosch 工艺获 1918 年奖，并称 Ertl 的贡献是提供该工艺如何工作的详细知识。
   - 同一材料进一步说明氮分子解离是速率限制步骤，以及多种表面测量为何要联合使用。
   - 证据：`prizes/chemistry/2007/sources/popular-information_2026-07-27.html`。

可能误导：

- 2007 奖覆盖更广的固体表面化学，合成氨只是代表案例；不能把全部贡献缩成 Haber–Bosch 注释。
- “解释机理”不表示 2007 才首次改善工业工艺，也不表示两个奖之间存在单一人员传承。

覆盖：2/2 个代表奖项，6 个节点级官方来源引用，3/3 条 curated 关系，1 条直接跨奖项回溯。

## 暂缓：质谱支撑多个发现

2002 popular information 明确写到：

- J. J. Thomson 在 1912 年报告小分子分析；
- 1934 氘发现与 1996 富勒烯发现直接依赖质谱分析；
- 2002 获奖方法把质谱扩展到生物大分子。

证据：`prizes/chemistry/2002/sources/popular-information_2026-07-27.html`。

暂不进入本批 UI，原因是它天然是“方法支撑多个发现”的扇出，而不是 `1934 → 1996 → 2002` 的时间链。下一轮应先确定：

- 是否以 `spectroscopy-resonance` 还是 `instrumentation-detection` 作为 canonical 入口；
- 如何在卡片上明确 1906 Thomson 奖的获奖贡献并非“发明质谱”；
- 如何把“依赖质谱分析”画成无箭头应用边，而把“小分子 → 大分子”的方法范围扩展单独表达。
