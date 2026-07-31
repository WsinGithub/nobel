# 方法迁移局部图谱试点

状态：`analysis-only`  
核验日期：2026-07-29  
事实基础：当前仓库的 `config/topic-taxonomy.json`、目标奖项的 canonical
`prize.json`，以及各奖项 `sources/` 下已有的 NobelPrize.org 官方快照。

本试点只验证一个产品问题：把获奖工作按“方法如何被扩展到新问题”局部展开，
是否比主题标签列表更有助于用户辨认好问题、方法瓶颈和证据边界。它不是正式
知识图谱，不定义新 schema，也不把分析结论回写规范数据。

## 结论

建议先实现 **光谱与共振 → NMR → MRI**。这条路线既有清楚的技术问题变化
（测量核磁矩 → 高分辨 NMR → 空间编码与快速重建），也有 1952 和 2003 年
官方材料对前序工作的明确回溯。用户可以由此看到一种有科研品味的提问方式：
同一物理现象在什么条件下，能从“测到信号”变成“解析分子”，再变成“定位
人体组织”。

另外两条路线值得进入后续 UI，但必须显示为**方法中心的分支**，不能显示成
单向传承链：

- 衍射路线的奖项都能由官方材料确认其方法用途，但除 1914 → 1915 外，缺少
  逐奖项的直接历史传承证据。它更适合回答“同一测量原理如何跨越晶体、分子、
  蛋白质和核糖体的复杂度”，不适合回答“谁直接导致了谁”。
- 显微路线混合了超显微、电子显微、扫描隧道、超分辨荧光和冷冻电镜等物理
  原理不同的技术。它很适合展示“观察对象和样品约束如何改变方法”，但一个
  连续箭头会把不同技术谱系错误压平。

## 边的语义

`pilot-data.json` 只使用三种边：

| 类型 | 含义 | 默认 UI |
| --- | --- | --- |
| `curated-semantic` | 官方材料支持当前关系文本；若是跨奖项综合，会明确声明不主张师承或因果 | 可显示，附证据入口 |
| `statistical-co-occurrence` | canonical `display.tags` 的相同标签形成的统计关联 | 默认隐藏；节点展开时以“记录关联”显示，无箭头 |
| `editorial-hypothesis` | 有研究价值但当前官方材料不足的假设 | 主图不显示；仅进入“待核验问题” |

两个约束比边的数量更重要：

1. `curated-semantic` 也不自动等于因果。数据中的 `support_mode` 区分官方直接
   回溯、单奖项方法应用，以及跨两份官方记录的非因果综合。
2. 共同标签、相邻年份或奖项共现，均不得生成 `led to`、`inspired`、
   `enabled` 等传承表述。

## 三条路线审查

### 1. 光谱与共振 → NMR → MRI

默认节点：1944 物理学奖（Rabi）、1952 物理学奖（Bloch、Purcell）、
1991 化学奖（Ernst）、2003 生理学或医学奖（Lauterbur、Mansfield）。

选择节点后再展开：

- 2002 化学奖（Wüthrich 的溶液中生物大分子 NMR 结构）；
- 1966 物理学奖（Kastler 的原子 Hertzian resonance），只作为共享
  `magnetic-resonance` 标签的非因果边界案例。

用户价值：

- 能比较三个关键方法瓶颈：弱信号测量、复杂谱解析、空间定位与成像速度。
- 能看到“方法迁移”并非换标签，而是增加新的可观测量和计算步骤。
- 2003 官方新闻稿明确回溯 1952 年发现，并区分结构研究与医学成像，证据链
  对普通用户也容易审查。

可能误导：

- NMR 化学谱学与 MRI 共享物理现象，但 Ernst 的二维 NMR 是否直接构成 MRI
  的必要前提，当前材料没有证明。
- 1966 年原子共振与 NMR 同属更宽的 resonance 主题，不应被画进核磁到 MRI
  的主链。

缺失证据：若要建立 1991 → 2003 的直接技术传承，需要 MRI 官方科学背景或
诺奖演讲中对 Fourier/多维 NMR 方法的明确引用；当前只保留为 hypothesis。

UI 判断：**进入，优先级 1**。

### 2. 衍射与结构分析 → 分子/蛋白质结构 → 生物功能

默认节点：1914 物理学奖（Laue）、1915 物理学奖（Braggs）、1936 化学奖
（Debye）、1962 化学奖（Perutz、Kendrew）、2009 化学奖（核糖体结构与
功能）。

选择节点后再展开：

- 1962 生理学或医学奖：DNA 的分子结构与信息转移；
- 1964 化学奖：重要生化物质的 X 射线结构；
- 1972 生理学或医学奖：抗体结构与功能，但 canonical 记录说明其主要使用
  化学拆分方法，不能当作衍射方法的直接下游。

用户价值：

- 可把好问题从“能不能看到结构”推进到“复杂度增加时，缺失的相位、结晶、
  计算量和功能解释分别成为何种瓶颈”。
- 1914 → 1915 的官方材料明确写出 Laue 的发现启发 Braggs，并说明从衍射
  现象到实用结构分析的转换。
- 2009 奖项把 X 射线晶体学、原子结构、蛋白质合成机制和抗生素问题放在同一
  官方证据块中，能展示结构为何有用。

可能误导：

- 按年份串联 Debye、Perutz/Kendrew、抗体和核糖体，会暗示不存在于当前
  官方材料中的直接师承。
- “蛋白质结构 → 生物功能”不是一种单一方法；1972 抗体奖尤其是反例。

缺失证据：除 1914 → 1915 外，尚未核验到官方材料对相邻奖项的直接历史连接。
因此主图使用方法概念到奖项的扇出边，不使用逐奖项箭头。

UI 判断：**进入，优先级 2；只允许分支/里程碑视图**。

### 3. 显微技术 → 材料表面 / 细胞结构 / 分子结构

默认节点：1974 生理学或医学奖（电子显微与细胞组织）、1986 物理学奖
（电子显微镜与扫描隧道显微镜）、2017 化学奖（冷冻电镜的生物分子高分辨
结构）。

选择节点后再展开：

- 1925 化学奖：超显微镜观察胶体颗粒；
- 1982 化学奖：晶体学电子显微与核酸-蛋白质复合体；
- 2014 化学奖：活细胞内分子尺度的超分辨荧光显微。

用户价值：

- 三个分支分别暴露不同的研究约束：表面探针的稳定性、细胞内结构与功能的
  对应、含水生物分子在真空和电子束下的保存与重建。
- 1974 的应用奖早于 1986 对电子显微镜发明的奖励，能直接提醒用户：
  **获奖年份是认可时间，不是知识转移时间**。
- 1986 同一奖项内的电子显微镜和扫描隧道显微镜已经说明“显微技术”只是
  产品入口，不是单一技术谱系。

可能误导：

- STM 的隧穿电流表面成像、透射电子显微、荧光定位和 cryo-EM 不应被画成
  同一连续升级线。
- 2017 与 1982 共享 `structural-biology` 标签，只能证明记录关联，不能
  单独证明 Klug 的工作直接导致现代单颗粒 cryo-EM。

缺失证据：需要在 2017 官方科学背景或演讲中核验对 1982 工作的明确历史
引用，才能把 1982 → 2017 从 hypothesis 升为 curated-semantic。

UI 判断：**条件进入，优先级 3；按对象/约束分三支**。

### 4. 激光光源 → 精密测量 → 原子 / 生物操控

1964 → 1981 和 1981 → 2005 都有后序 Nobel 官方材料直接回溯前序奖项；
1997 激光冷却与 2018 光镊 / CPA 作为应用分支连接到方法概念，不主张连续
师承。这条路线适合比较“制造相干光”“把光变成频率标尺”与“让光产生可控
作用”三类不同问题。

UI 判断：**进入，优先级 4；保留测量主脊梁与操控分支**。

### 5. DNA 测序 / PCR → 古基因组 / 基因编辑

2022 官方科学背景直接点名 1993 PCR 奖，并说明 PCR 革新痕量古 DNA 分析，
同时把污染控制确立为新的核心瓶颈。1980 → 1993 只作为跨来源方法综合；
2020 CRISPR 是改写 DNA 的并行分支，`1993 → 2020` 仍保持 hypothesis。

UI 判断：**进入，优先级 5；主脊梁止于古基因组，基因编辑单独分支**。

第二批候选的逐边审查见
[`expansion-review-2026-07-30.md`](expansion-review-2026-07-30.md)。

### 6. 光电效应 → CCD → 加速宇宙

2009 官方材料明确说明 CCD 使用爱因斯坦获 1921 年奖的光电效应；2011
官方材料又明确称 2009 年获奖的 CCD 对远方超新星观测至关重要。两段关系
都是直接官方回溯，但 CCD 仍只是超新星宇宙学所需观测、标定与分析链的一环。

UI 判断：**进入，优先级 6；按物理效应—传感器—科学观测表达**。

### 7. 干涉测量 / 间接证据 → LIGO 直接探测

2017 官方材料直接把 1993 双脉冲星结果称为间接证据，并与 LIGO 直接观测
对照。1907 Michelson 节点只表示干涉精密测量这一共享仪器原理；由于 2017
材料没有直接回溯 1907 奖项，该边保持无箭头的应用/归属关系。

UI 判断：**带限制进入，优先级 7；严格区分共享原理与直接历史桥接**。

### 8. 合成氨工艺 → 表面反应机理

2007 官方材料直接回顾 Haber 因合成氨工艺获 1918 年奖，并将 Ertl 的贡献
概括为解释该工艺如何工作。路线重点是从可用工业过程转向吸附、解离、速率
限制步骤和表面覆盖度，而不是把两奖压缩成单一人员传承。

UI 判断：**进入，优先级 8；突出“能工作 → 为什么工作”的问题迁移**。

第三批候选的逐边审查与质谱暂缓理由见
[`expansion-review-2026-07-30-batch-3.md`](expansion-review-2026-07-30-batch-3.md)。

### 9. 质谱：小分子 → 同位素 / 碳簇 → 生物大分子

2002 官方材料明确称 1934 氘发现与 1996 富勒烯发现直接依赖质谱分析，并把
Thomson 的早期小分子分析与大分子软解吸方法放入同一历史叙述。图谱将其画成
方法支撑多个发现的扇出；1906 节点明确提示其获奖贡献不是质谱。

UI 判断：**以扇出进入，优先级 9；直接跨奖项桥接保持 0**。

### 10. 碳骨架构建工具箱

2010 官方材料把 Grignard、Diels–Alder、Wittig、metathesis 与钯交叉偶联
列为获得 Nobel 认可的碳—碳键方法家族。只有 Grignard 与钯偶联被明确比较
高反应性、副产物、温和条件与精度；其余边保持并行工具关系。

UI 判断：**以并行工具箱进入，优先级 10；不画成五代升级线**。

第四批的节点侧面处理与逐边审查见
[`expansion-review-2026-07-30-batch-4.md`](expansion-review-2026-07-30-batch-4.md)。

### 11. BCS / Josephson 结 / 宏观理论 → 超导量子电路

2025 官方材料分别明确链接 1972 BCS 理论、1973 Josephson 结和 2003
Leggett 的宏观量子理论，并解释三者如何进入获奖的超导电路实验。图谱采用
三条基础汇入一个实验节点的收束结构；1973 与 2003 只显示相关获奖侧面，
不把同年其他获奖贡献错误并入。

UI 判断：**以收束结构进入，优先级 11；三条直接官方跨奖项桥接**。

第五批的逐边审查，以及不对称催化和超分子化学候选的暂缓理由见
[`expansion-review-2026-07-30-batch-5.md`](expansion-review-2026-07-30-batch-5.md)。

### 12. 选择性催化：过渡金属 / 进化酶 / 有机小分子

2001、2018、2021 三项官方材料共同支持三类催化工具的定性比较。路线重点是
选择性、稳定性、搜索方式、规模化与环境代价的权衡，不是按获奖年排列升级
顺序。2001 → 2021 只用虚线表示从金属约束到有机催化方案的阅读方向；其余
跨奖项关系均无箭头，直接桥接数保持 0。

UI 判断：**以三角方案空间进入，优先级 12；突出权衡而非传承**。

第六批的节点侧面、逐边证据和误导边界见
[`expansion-review-2026-07-30-batch-6.md`](expansion-review-2026-07-30-batch-6.md)。

### 13. 中微子：看见 → 计数亏缺 → 身份振荡

2015 官方材料直接链接 1958 Cherenkov 效应、1995 Reines 中微子探测奖与
2002 Davis 奖，并解释 Super-K、SNO 如何用方向、行程和味道分量的差分测量
把长期“少计数”转化为中微子振荡与非零质量。2002 年奖在本地拆成 Davis
放射化学计数与 Koshiba 水 Cherenkov 两个侧面；Koshiba → 2015 只使用跨来源
虚线，不冒充直接奖项回溯。

UI 判断：**以异常—判别测量—新物理的收束结构进入，优先级 13**。

第七批的直接桥接语义、侧面节点与排除项见
[`expansion-review-2026-07-30-batch-7.md`](expansion-review-2026-07-30-batch-7.md)。

### 14. Click chemistry → 活细胞内的生物正交反应

2022 同一项化学奖拆成 click chemistry 与 bioorthogonal chemistry 两个侧面。
官方材料直接说明 Bertozzi 把 click 带入活体，并把铜毒性写成需要无铜反应
的新约束。2001 Sharpless 节点只用无箭头公开“同一获奖者、不同获奖贡献”，
不把手性氧化奖误写成 click chemistry 前身。

UI 判断：**同奖项拆双侧面进入，优先级 14；同奖项直接方法桥接 1**。

第八批的同奖项边、铜毒性约束和 2001 边界见
[`expansion-review-2026-07-30-batch-8.md`](expansion-review-2026-07-30-batch-8.md)。

### 15. 离子通道：膜电流 → 单通道 → 原子结构

2003 年化学奖官方材料直接回溯 Hodgkin–Huxley 的 1963 年奖与 Neher–Sakmann 的 1991 年奖：前者确立神经膜的离子功能，后者以皮安级单通道记录定位通道功能区域，MacKinnon 再以原子结构解释钾通道的选择性滤器与门控。`1963 → 1991` 只表示从整体电流到单分子事件的跨来源问题迁移，不冒充一份官方材料直接确认的奖项传承。

UI 判断：**以分辨率阶梯进入，优先级 15；两条实线回溯，一条保守虚线**。

第九批的获奖人侧面、直接桥接与证据边界见
[`expansion-review-2026-07-30-batch-9.md`](expansion-review-2026-07-30-batch-9.md)。

### 16. 蛋白质：看见结构 → 预测折叠 → 反向设计

2024 官方材料直接把 Perutz、Kendrew 的 1962 年 X 射线蛋白结构称为当年工作的基础，并从 Anfinsen 1972 年“序列包含构象信息”的发现推出结构预测问题。AlphaFold2 表示 `sequence → structure`，Baker 的 Rosetta / de novo 设计表示 `desired structure → sequence`；两项 2024 侧面是互补正逆问题，不画成单向历史接力。

UI 判断：**以正问题 / 逆问题配对进入，优先级 16；两条直接回溯，预测与设计无箭头并列**。

第十批的 2024 双侧面、实验验收边界，以及半导体候选的暂缓理由见
[`expansion-review-2026-07-30-batch-10.md`](expansion-review-2026-07-30-batch-10.md)。

### 17. 离子梯度：神经信号、主动泵与 ATP 合成

1997 官方材料直接回溯 Hodgkin 的 1963 年奖与 Mitchell 的 1978 年奖：前者把神经兴奋后的梯度恢复变成待解释问题，后者把 H⁺ 梯度定义为 ATP 合成的能量来源。1997 同奖两侧分别是 `ATP → gradient` 的 Na⁺/K⁺ 泵与 `gradient → ATP` 的旋转合成酶，使用无箭头关系表达能量方向对偶。

UI 判断：**以能量方向对偶进入，优先级 17；两条直接回溯，同奖双侧面并列**。

第十一批的离子梯度双重角色、获奖人侧面与定量边界见
[`expansion-review-2026-07-30-batch-11.md`](expansion-review-2026-07-30-batch-11.md)。

### 18. 冷却与俘获：多原子凝聚 / 单粒子量子控制

2001 官方材料直接称 BEC 决定性使用了 1997 年获奖的中性原子冷却与俘获方法；2012 Wineland 侧面把离子冷到运动基态并用激光脉冲操控，Haroche 侧面则把光子困在腔中并以原子探测。2012 没有直接回溯 1997 Nobel，因此只保留一条官方实线，其余用虚线或无箭头表达尺度与对象分叉。

UI 判断：**以尺度与控制对象分叉进入，优先级 18；一条实线、一个虚线、两个无箭头对照**。

第十二批的中性原子/离子边界、集合态/单粒子对照与来源强度见
[`expansion-review-2026-07-30-batch-12.md`](expansion-review-2026-07-30-batch-12.md)。

### 19. 遗传信息：DNA 模型 → 转录机器 → 翻译机器

2009 化学奖官方材料明确把 1962 DNA 双螺旋、2006 RNA polymerase 与 2009 ribosome 称为 Nobel 三部曲，分别回答信息载体、转录与翻译的原子机制。同一材料还直接点名 2009 物理学奖 CCD 用于记录 X 射线衍射点阵；该边作为工具支撑接入，不冒充遗传信息流步骤。

UI 判断：**以官方结构三部曲进入，优先级 19；三条历史实线加一条跨领域工具实线**。

第十三批的官方三部曲、CCD 反链与中心法则边界见
[`expansion-review-2026-07-30-batch-13.md`](expansion-review-2026-07-30-batch-13.md)。

### 20. 细胞物流：分泌路径 → 货物地址 → 对接与定时释放

1999 官方材料直接回溯 Palade 的 1974 年奖，并称 Blobel 的信号假说建立在 Palade 实验室研究细胞结构与新生蛋白运输的传统上。2013 同一奖项再把囊泡运输拆成 Schekman 的路线基因、Rothman 的特异对接融合与 Südhof 的 Ca²⁺ 定时触发。2013 材料没有直接回溯 1999 Nobel，因此“地址标签”到“囊泡机器”的两条关系保持无箭头综合。

UI 判断：**以四类物流约束与同奖扇出进入，优先级 20；一条跨奖项历史实线、两条同奖直接桥、两条无箭头跨来源综合**。

第十四批的获奖人侧面、同奖直接桥与跨奖项证据边界见
[`expansion-review-2026-07-30-batch-14.md`](expansion-review-2026-07-30-batch-14.md)。

### 21. 细胞清理：溶酶体 / 泛素标签 / 自噬回收

2016 官方科学背景直接回溯 de Duve 的 lysosome 发现与 1974 年 Nobel，并说明他在 1963 年创造 autophagy 一词；Ohsumi 把长期停留在形态描述的现象转成可遗传筛选的 ATG 机器。2004 泛素—proteasome 只作为另一套清除策略进入：它以分子标签选择蛋白，而 autophagy 以双膜隔离更大货物。两者没有官方直接奖项传承，保持无箭头对照。

UI 判断：**以清除策略与对象尺度对照进入，优先级 21；一条 1974 → 2016 历史实线，两条无箭头系统对照**。

第十五批的获奖人侧面、降解尺度与实线边界见
[`expansion-review-2026-07-30-batch-15.md`](expansion-review-2026-07-30-batch-15.md)。

### 22. 氧感知：呼吸酶 / 颈动脉反射 / HIF–VHL 开关

2019 官方材料直接回溯 1931 Warburg 的细胞呼吸酶学与 1938 Heymans 的 carotid-body 呼吸反射，并直接点名 2004 化学奖的 ubiquitin–proteasome 是正常氧下清除 HIF-1α 的执行工具。三条实线汇入 HIF–VHL，但分别回答氧怎样被使用、机体怎样快速感知和细胞怎样改变基因表达，不能压成一个线性传承。

UI 判断：**以三层氧问题与蛋白降解工具汇入进入，优先级 22；三条官方跨奖项实线汇入一个 HIF–VHL 节点**。

第十六批的尺度分层、proteasome 反链与 HIF 最小闭环见
[`expansion-review-2026-07-30-batch-16.md`](expansion-review-2026-07-30-batch-16.md)。

### 23. 小 RNA 调控：C. elegans / RNAi / microRNA

2024 官方材料直接说明 Ambros 与 Ruvkun 曾在 2002 获奖者 Horvitz 的实验室
研究 C. elegans 发育时间突变体，并直接点名 2006 RNAi Nobel；2006 官方材料
也把 microRNA 作为天然小 RNA 调控实例。三项工作共享模型或细胞机器，但
microRNA、RNAi 的发现年份与获奖年份交错，因此所有跨奖项关系均无箭头。

UI 判断：**以模型系统、强制扰动和内源网络调控的三角进入，优先级 23；六条
有来源关系全部无箭头，直接跨奖项方向性桥接保持 0**。

第十七批的模型共享、人员环境与机制关联边界见
[`expansion-review-2026-07-30-batch-17.md`](expansion-review-2026-07-30-batch-17.md)。

### 24. Toll 发育突变体 → 免疫传感 → 修饰 mRNA

2011 官方科学背景直接回溯 1995 Nobel：用于胚胎发育筛选的 Toll 突变体被
重新用于追问感染如何启动先天免疫。2023 官方科学背景又直接点名 Steinman
的 2011 树突细胞奖，并说明 Karikó / Weissman 利用树突细胞研究 mRNA 疫苗，
同时用核苷修饰避开 TLR3/7/8 引发的无谓炎症。`2011 TLR → 2023` 只使用
跨来源虚线，因为 2023 材料没有直接回溯 Beutler / Hoffmann Nobel。

UI 判断：**以发育材料迁移、先天传感、抗原呈递和工程解耦进入，优先级 24；
两条直接跨奖项实线、一条同奖机制实线、一条跨来源虚线**。

第十八批的双目标优化、TLR 侧面与非 Nobel 技术栈边界见
[`expansion-review-2026-07-30-batch-18.md`](expansion-review-2026-07-30-batch-18.md)。

### 25. 单克隆抗体：可重复探针 → 免疫检查点治疗

2018 官方科学背景直接回溯 1984 monoclonal-antibody Nobel，并明确称该技术
既为识别 T-cell 表面分子铺路，也对 2018 获奖的新治疗至关重要。图谱把 1984
Köhler / Milstein 侧面扇出到 anti-CTLA-4 与 anti-PD-1：抗体从标准化探针
迁移成占据 receptor、解除免疫刹车的药物。两个 checkpoint 是互补通路，不画
成升级线。

UI 判断：**以“探针 → blocker”的方法扇出进入，优先级 25；两条官方直接跨奖项
实线，CTLA-4 与 PD-1 无箭头并列**。

第十九批的 1984 侧面、治疗载体与免疫毒性边界见
[`expansion-review-2026-07-30-batch-19.md`](expansion-review-2026-07-30-batch-19.md)。

### 26. 感觉编码：神经纤维 → 单通道 → 温度 / 触觉受体

2021 官方科学背景直接回溯 1944 单根感觉神经纤维奖，并把其后仍未解决的
问题表述为温度与触觉受体的分子身份。它还明确说明：TRPV1 的热诱导电流由
patch-clamp 直接测量，PIEZO 筛选也以机械刺激后的 patch-clamp 电流为读出。
但材料没有点名 Neher、Sakmann 或 1991 Nobel，因此 `1991 → 2021` 只使用
跨来源虚线，不能冒充官方奖项回溯。

UI 判断：**以“模态 → 单通道读出 → 分子转导器”的尺度迁移进入，优先级 26；
两条 1944 跨奖项实线、两条 1991 方法综合虚线，TRPV1 与 PIEZO 无箭头并列**。

第二十批的感觉模态、patch-clamp 证据边界与功能筛选对照见
[`expansion-review-2026-07-30-batch-20.md`](expansion-review-2026-07-30-batch-20.md)。

### 27. 荧光标签：可见 → 可开关 → 稀疏定位

2014 官方通俗材料明确称 Moerner 的单分子显微建立在此前获得 Nobel 的 GFP
发现之上，并直接回指 2008 获奖者 Tsien。2014 官方颁奖词进一步说明：可开关
GFP 给了 Betzig 实现稀疏定位的分子开关——每次只点亮少数分子，逐个定位后
叠加成 PALM 图像。Hell 的 STED 是并行策略：它在空间上关闭焦点周围荧光，
而不是在时间上分批点亮。

UI 判断：**以标签状态和分离策略进入，优先级 27；两条 2008 跨奖项实线、
一条 2014 同奖组件实线，PALM 与 STED 无箭头对照**。

第二十一批的 GFP 直接回溯、时空分离策略与活细胞标签边界见
[`expansion-review-2026-07-30-batch-21.md`](expansion-review-2026-07-30-batch-21.md)。

### 28. 输血肝炎：已知抗原 → 剩余病例 → 病毒序列 → 因果证明

2020 官方科学背景直接回溯 Blumberg 因 HBV 与首代疫苗获得 1976 Nobel，
并说明 HBV 筛查只能消除约 20% 的输血后肝炎；剩余病例由此成为 non-A,
non-B hepatitis。Alter 把它定义为可传染的临床实体，Houghton 从约百万个
克隆中找到 HCV 序列，Rice 再以工程化完整 RNA 单独重建持续感染和肝炎。

UI 判断：**以残差生成新问题、分子身份与因果充分性进入，优先级 28；一条
1976 跨奖项实线，两条 2020 同奖问题推进实线**。

第二十二批的排除法、培养缺口、序列相关与因果证明边界见
[`expansion-review-2026-07-30-batch-22.md`](expansion-review-2026-07-30-batch-22.md)。

### 29. 病原因果：组织观察 → 延长培养 → 自体感染

2005 官方资料把 Warren 的组织观察、Marshall 的延长培养与感染病因连接起来；
Marshall 的 Nobel Lecture 还明确以 Koch's postulates 组织自体感染实验。
但材料没有直接回溯 1905 Nobel，因此 Koch 的纯培养与因果判据只以跨来源
虚线接入，2005 内部两步使用同奖实线。

UI 判断：**以“相关形态 → 可操纵对象 → 宿主挑战”进入，优先级 29；两条
Koch 虚线、两条 2005 同奖实线，直接跨奖项桥为 0**。

第二十三批的 PDF lecture 证据、培养时间与因果判据边界见
[`expansion-review-2026-07-30-batch-23.md`](expansion-review-2026-07-30-batch-23.md)。

### 30. 细胞信号：第二信使 → G 蛋白中继 → GPCR 激活结构

1994 新闻稿直接从 Sutherland 的 1971 first/second messenger 框架出发，把
尚未解释的膜内转换拆成 receptor、GTP transducer 与 amplifier；2012 科学
背景又同时直接点名 1971 cAMP 和 1994 G proteins，并把此前隐藏的受体家族
与激动剂–GPCR–G protein 激活结构接入同一链条。

UI 判断：**以“输出先可见、中继后分离、输入最后结构化”进入，优先级 30；
四条跨奖项官方直接桥接，一条 2012 同奖结构推进实线**。

第二十四批的输入、中继、输出分层及 GPCR 泛化边界见
[`expansion-review-2026-07-30-batch-24.md`](expansion-review-2026-07-30-batch-24.md)。

### 31. 细胞命运：核移植 → ES 参照态 → 四因子重编程

2012 新闻稿先把 Gurdon 的核移植结果转成后续问题：能否不依赖卵细胞、在
完整成熟细胞中逆转命运；随后又直接点名 Evans 的 2007 Nobel，说明小鼠
ES cells 提供了 pluripotent 参照态和候选基因来源。Yamanaka 将候选压缩为
四因子，把 fibroblasts 直接转成 iPS cells。

UI 判断：**以“复杂环境重置 → 可维持参照态 → 定义因子配方”进入，优先级
31；一条 2007 跨奖实线、一条 2012 同奖问题推进实线，并保留 2007 基因靶向
奖的完整边界**。

第二十五批的 ES-cell 组件边界、pluripotency 与 delivery 风险见
[`expansion-review-2026-07-30-batch-25.md`](expansion-review-2026-07-30-batch-25.md)。

### 32. 免疫耐受：胚胎期获得 → Treg 巡逻 → FOXP3 身份开关

2025 科学背景明确回溯 Burnet 与 Medawar 因 acquired immunological
tolerance 获得 1960 Nobel；新问题是 central tolerance 之后为何仍会有自体
反应。Sakaguchi 找到主动抑制的 Treg，Brunkow–Ramsdell 从 scurfy / IPEX
找到 Foxp3，随后 Foxp3 与 Treg 身份合流成 peripheral tolerance 机制。

UI 判断：**以“发育期设定 → 外周主动抑制 → 遗传身份”进入，优先级 32；
一条 1960 跨奖实线、两条 2025 同奖机制合流实线，Treg 与 Foxp3 的独立发现
先保持无箭头**。

第二十六批的 central / peripheral tolerance 分层及治疗方向风险见
[`expansion-review-2026-07-30-batch-26.md`](expansion-review-2026-07-30-batch-26.md)。

### 33. 计算化学：量子精度 → 经典尺度 → QM/MM 多尺度边界

2013 科学背景直接回溯 Kohn 与 Pople 因 quantum chemistry 获得 1998 Nobel，
并把计算瓶颈说清：量子模型能处理电子与反应，却难以覆盖整个蛋白质；经典
molecular mechanics 能扩展到大系统，却不能单独描述断键成键。Karplus、
Levitt 与 Warshel 的多尺度模型不是挑一个平均精度，而是把反应核心与环境
放进不同的计算表示。

UI 判断：**以“电子精度 → 系统尺度 → 空间分区”进入，优先级 33；一条
1998→2013 跨奖实线、一条 2013 同奖方法合流实线，量子与经典模型本身保持
无箭头互补关系**。

第二十七批的模型边界、计算预算与验证风险见
[`expansion-review-2026-07-30-batch-27.md`](expansion-review-2026-07-30-batch-27.md)。

### 34. 基因组稳定：诱变现象 → 损伤分类 → 三条 DNA 修复路径

2015 科学背景直接点名 Muller 因 X-ray mutagenesis 获得 1946 Nobel，并从
辐射可造成 mutation / cell death 推进到 UV lesions 与 repair。主图只把这条
官方历史接到 nucleotide excision repair；Lindahl、Sancar、Modrich 的三条
机制则按错误来源并列：内源化学衰变、外源 bulky lesions、复制 mismatch。

UI 判断：**以“先观察诱变 → 再分类故障 → 最后匹配修复机器”进入，优先级
34；一条 1946→2015 跨奖实线，三条 2015 机制之间保持无箭头互补关系**。

第二十八批的辐射类型、故障分类与修复边界见
[`expansion-review-2026-07-30-batch-28.md`](expansion-review-2026-07-30-batch-28.md)。

### 35. 半导体限域：二维 quantum wells → 0D quantum dots → 可重复合成

2023 科学背景明确把 high-quality semiconductor heterostructures 与 2000
Physics Nobel 连接，再说明 Yekimov 和 Brus 分别以二维 quantum wells 为
参照，在 glass nanocrystals 与 colloids 中识别 0D quantum size effects。
Bawendi 进一步把成核与生长分开，解决尺寸分布、晶体与表面质量造成的实验
噪声，使指定尺寸对应指定光学性质。

UI 判断：**以“二维限域参照 → 两条独立 0D 发现 → 单分散合成”进入，优先级
35；两条 2000→2023 跨奖实线，Yekimov 与 Brus 保持无箭头独立，Brus→
Bawendi 使用同奖方法成熟实线**。

第二十九批的维度、样品异质性与可制造性边界见
[`expansion-review-2026-07-30-batch-29.md`](expansion-review-2026-07-30-batch-29.md)。

### 36. 宇宙微波背景：意外噪声 → 黑体谱 / 微弱斑点 → 物理宇宙学

2006 科学背景直接回溯 Penzias 与 Wilson 的 1978 Nobel，并把 CMB 从单波段
excess signal 推进为两个互补量：FIRAS 的 2.725 K blackbody spectrum 检验
热历史，DMR 的 10^-5 anisotropy 检验结构种子。2019 科学背景再次直接回溯
1978 discovery 与 2006 anisotropy Nobel，说明 Peebles 的理论框架怎样把
CMB traces 转成宇宙组成、几何和结构形成的约束。

UI 判断：**以“存在性 → 谱形 / 空间统计 → 模型推断”进入，优先级 36；四条
跨奖项官方直接桥，blackbody 与 anisotropy 保持同层、无箭头互补**。

第三十批的前景扣除、可观测量分解与模型依赖风险见
[`expansion-review-2026-07-30-batch-30.md`](expansion-review-2026-07-30-batch-30.md)。

### 37. 疟疾因果图：寄生虫身份 → 蚊媒生命周期 → 载体控制 / 血期治疗

Ross 官方 facts 直接回溯 Laveran 在 blood 中识别 Plasmodium，再把问题推进到
mosquito 内 parasite life cycle。2015 科学背景把 1902、1907、1948 Nobel
与 artemisinin 放在同一 malaria history：DDT 针对 vector，artemisinin 针对
red-blood-cell stage；前者的 insect resistance 与生态风险又说明单层控制
不能封闭疾病问题。

UI 判断：**以“pathogen identity → transmission cycle → intervention layer”
进入，优先级 37；三条跨奖项官方实线，一条 DDT→artemisinin 方向性综合
虚线，并明确奖项年份不等于发现顺序**。

第三十一批的发现顺序、传播层与治疗层边界见
[`expansion-review-2026-07-30-batch-31.md`](expansion-review-2026-07-30-batch-31.md)。

### 38. 天然产物发现：土壤菌搜索 → 培养物库 → 感染动物筛选 → Ivermectin

2015 科学背景直接回溯 Waksman 的 1952 Nobel 与 soil Streptomyces search。
Ōmura 用 cultivation and characterization 把数千 strains 压缩到约 50 个
cultures；Campbell 则把这些 bacterial broths 转入 parasite-infected mice，
以 whole-animal phenotype 重新排序。Positive-but-toxic hit 再反馈到 culture
detoxification、active component、semisynthesis、safety 与 human trial。

UI 判断：**以“search space → library → disease assay → clinicalization”进入，
优先级 38；一条 1952→2015 跨奖实线，三条 2015 pipeline handoff 实线**。

第三十二批的筛选器迁移、毒性反馈与角色分工边界见
[`expansion-review-2026-07-30-batch-32.md`](expansion-review-2026-07-30-batch-32.md)。

### 39. 量子纠缠：可检验不等式 → loophole 攻击 → 信息资源

这条路线刻意不构造跨届 Nobel 桥。2022 科学背景展示的是问题形式迁移：
Clauser 把 local realism 与 quantum mechanics 的差异压缩成 CHSH correlation
test；Aspect 让 locality objection 对应 settings switching 与 separation 的
apparatus constraint；Zeilinger 再用 teleportation、swapping 与 multi-photon
states 把 Bell pairs 从检验对象改成操作资源。

UI 判断：**以“解释争议 → 可失败实验 → 反驳条件 → 可组合协议”进入，优先级
39；两条同奖实线，一条 foundational-test / protocol-resource 无箭头对照，
直接跨奖项桥为 0**。

第三十三批的 Bell-test 解释边界、loophole 与 teleportation 误读见
[`expansion-review-2026-07-30-batch-33.md`](expansion-review-2026-07-30-batch-33.md)。

### 40. 黑洞证据：collapse theorem / stellar orbits → 紧致质量推断

2020 同奖并置两类不等价证据。Penrose 以 trapped surfaces 与 global
geometry 证明 black-hole formation 是 general relativity 的 robust prediction；
Genzel/Ghez 团队以长期 infrared stellar orbits 测 enclosed mass 与 volume，
再用 density、orbit shape 与 cluster lifetime 排除 extended dark cluster。

UI 判断：**以“theorem robustness / invisible-mass measurement → alternative
exclusion”进入，优先级 40；stellar orbits→compact mass 使用同奖实线，
Penrose→compact mass 只用解释方向虚线，直接跨奖项桥为 0**。

第三十四批的理论假设、间接观测与 event-horizon 边界见
[`expansion-review-2026-07-30-batch-34.md`](expansion-review-2026-07-30-batch-34.md)。

### 41. 系外行星：ELODIE 管线 → 周期信号 → 活动性排除 → 51 Peg b

2019 官方背景与 Queloz lecture 可以重建一条完整的 indirect-object
discovery chain。ELODIE 先把 fibre-fed echelle、CCD 和 online
cross-correlation 组合成 13 m/s 量级的稳定 survey pipeline；51 Peg 的
4.23-day、59 m/s periodic variation 随后跨多个 cycles 被复测。团队再以
photometry 与 line-profile checks 检查 photospheric activity，最后才把信号
约束为 hot Jupiter。

UI 判断：**以“instrument → repeatable signal → competing explanation →
object inference”进入，优先级 41；四条同奖证据链使用实线，直接跨奖项桥为
0**。

第三十五批的 instrument floor、stellar activity 与 indirect-detection 边界见
[`expansion-review-2026-07-30-batch-35.md`](expansion-review-2026-07-30-batch-35.md)。

### 42. 蓝光 LED：异质结原理 → GaN 晶体 → p 型激活 → InGaN 限域

2014 科学背景把器件失败拆成三个材料层问题：low-temperature buffer layer
先解决 sapphire/GaN mismatch 与 surface quality；electron irradiation 或
annealing 再解离 hydrogen-passivated acceptors，激活 p-GaN；最后以
InGaN/AlGaN heterojunctions 与 quantum wells 限域 carriers、提高 radiative
recombination。该材料还直接点名 2000 heterostructure Nobel，因而保留一条
跨奖项官方桥。

UI 判断：**以“crystal / dopant / interface / confinement → device output”
进入，优先级 42；crystal 与 p-type 是并行约束、无箭头，2000→2014
heterostructure 使用跨奖项实线**。

第三十六批的材料前置条件、并行 failure modes 与白光应用边界见
[`expansion-review-2026-07-30-batch-36.md`](expansion-review-2026-07-30-batch-36.md)。

### 43. 生物钟：period 基因 → 相位差 → PER/TIM 反馈 → DBT 延迟

2017 科学背景明确区分 gene identity 与 dynamic mechanism。period cloning
提供了 molecular entry point，却没有解释 clock；可靠 PER antibodies 随后
显示 period mRNA 与 PER protein 的 24h oscillation 和数小时 phase lag。
Mutant/rescue、nuclear localization 与 timeless binding 把这些相位关系变成
TTFL；doubletime-mediated PER degradation 再提供接近 24h 所需的 delay。

UI 判断：**以“gene → time-series / phase → perturbation-supported feedback →
post-translational delay”进入，优先级 43；四条同奖实线，直接跨奖项桥为
0**。

第三十七批的 gene-identity 限制、相位证据与 oscillator delay 边界见
[`expansion-review-2026-07-30-batch-37.md`](expansion-review-2026-07-30-batch-37.md)。

### 44. 染色体末端：重复序列 → 跨物种保护 → telomerase → RNA 模板

2009 科学背景展示了 model choice 如何决定问题可解。Tetrahymena 的 amplified
linear rDNA 天然富集 chromosome ends，支持 early sequencing；把 end repeats
接到 yeast minichromosome 后，stable maintenance 又把 sequence 相关变成
跨物种 functional transfer。Cell extract + synthetic primer assay 随后捕获
repeat-addition activity，RNA guide-sequence mutation 最终让新生 DNA 按预测
改变。

UI 判断：**以“enriched object → sequence-to-function transfer → biochemical
reconstitution → template mutation”进入，优先级 44；四条同奖实线，直接跨奖项
桥为 0**。

第三十八批的 model-organism 选择、功能转移与 template-mechanism 边界见
[`expansion-review-2026-07-30-batch-38.md`](expansion-review-2026-07-30-batch-38.md)。

### 45. 准晶体：十重衍射 → 取向几何 → twinning 排除 → 非周期有序

2011 科学背景完整保留了 anomaly validation chain：exposure 1725 的 10-fold
pattern 先违反 periodic crystallography；旋转同一 sample 后出现相关 5/3/2-fold
axes，建立 icosahedral geometry；Shechtman 再用熟悉的 twin signatures 与
多取向 pattern 排除 twinning。Discrete diffraction 与 absent translational
periodicity 最终共同支持 quasicrystal，并推动 crystal definition 改为可观测
判据。

UI 判断：**以“anomaly → 3D consistency → competing explanation →
operational definition”进入，优先级 45；四条同奖实线，直接跨奖项桥为 0**。

第三十九批的 anomaly、twinning 与 definition-revision 边界见
[`expansion-review-2026-07-30-batch-39.md`](expansion-review-2026-07-30-batch-39.md)。

### 46. 光电效应：电子能量 → HHG → 阿秒脉冲 → emission delay

2023 科学背景把方法链拆成 bandwidth、pulse generation 与 metrology：
L’Huillier 的 HHG plateau 提供 broad coherent XUV frequencies；Agostini 以
RABBIT 测 250-as pulse train；Krausz 以 few-cycle gating、spectral filtering
和 streaking 得到 isolated pulse。两种 temporal structure 互补。该材料又
明确点名 Einstein 1921 Nobel，并把 photoelectric effect 从 energetics 改写为
emission timing。

UI 判断：**以“frequency bandwidth → measurable waveform → electron clock →
old question reopened”进入，优先级 46；pulse train 与 isolated pulse 无箭头，
1921→2023 question transformation 使用跨奖项实线**。

第四十批的 bandwidth、metrology、pulse-structure 与 photoemission 边界见
[`expansion-review-2026-07-30-batch-40.md`](expansion-review-2026-07-30-batch-40.md)。

### 47. 锂离子电池：intercalation / dendrite / 双电极储锂 / full cell

2019 科学背景把电池突破拆成相互制约的 component / system chain：
Whittingham 的 layered TiS₂ cathode 证明 Li⁺ 可 reversible intercalate，但
metallic-lithium anode 在 cycling 中形成 dendrites、刺穿 separator。Goodenough
以 analogous layered LiCoO₂ 把 cathode potential 提到约 4–5 V；Yoshino 再用
petroleum coke 取代 Li metal，并把 cathode、anode、separator 与 electrolyte
组合和测试为 rocking-chair full cell。

UI 判断：**以“reversible material → cell-level failure → complementary
electrodes → shared operating window”进入，优先级 47；六条同奖方向边均有
2019 官方材料直接支持，直接跨奖项桥为 0**。

第四十一批的 component metric、failure mode、electrochemical window 与
full-cell safety 边界见
[`expansion-review-2026-07-30-batch-41.md`](expansion-review-2026-07-30-batch-41.md)。

### 48. 气候模型：column / vertical signature / GCM / stochastic climate / attribution

2021 官方材料呈现了一条模型层级与归因链。Manabe 先以一维 column 隔离
radiation、convective adjustment、relative humidity 与 CO₂ sensitivity，
并得到 lower-atmosphere warming / upper-atmosphere cooling 的 vertical
signature；随后扩展到求解 global heat、mass、momentum 与 radiation 的
三维 GCM，核心 sensitivity 仍保持接近。Hasselmann 再把 chaotic weather
视为 fast noise、climate 视为 slow response，并用 model-derived patterns、
observations 与 natural variability 做 optimal fingerprint attribution。

UI 判断：**以“controlled simplification → falsifiable pattern → model
hierarchy → time-scale separation → attribution”进入，优先级 48；两条同奖
阅读关系使用经审校虚线，避免把互补贡献误写成个人传承，直接跨奖项桥为 0**。

第四十二批的模型简化、替代解释、timescale 与 attribution 边界见
[`expansion-review-2026-07-30-batch-42.md`](expansion-review-2026-07-30-batch-42.md)。

### 49. Graphene：exfoliation / optical contrast / AFM / Hall bar / quantum transport

2010 官方背景明确把 bottleneck 从“fabricate”改写成 isolate、identify、
characterize 与 verify。Repeated Scotch-tape exfoliation 产生大量 thin flakes；
oxidized-silicon optical contrast 才在标准 microscope 下筛出 few-layer /
monolayer candidates；AFM 提供独立结构确认。随后 Hall-bar patterning、contacts
与 gate 把 flake 变成 device，ambipolar field effect 与 unusual quantum Hall
effect 才验证独特二维电子性质。

UI 判断：**以“sample generation → rare-candidate selection → orthogonal
confirmation → device integration → property validation”进入，优先级 49；
五条同奖步骤边全部由 2010 官方材料直接支持，直接跨奖项桥为 0**。

第四十三批的 bottleneck redefinition、selection / confirmation 与
microscopy-object-to-device 边界见
[`expansion-review-2026-07-30-batch-43.md`](expansion-review-2026-07-30-batch-43.md)。

### 50. Neutrino：solar deficit / zenith baseline / CC–NC split / flux recovery / mass

2015 科学背景直接回溯 Davis 的 2002 Nobel 与持续数十年的 solar-neutrino
deficit。Super-Kamiokande 以 up-going / down-going atmospheric neutrinos
构造几乎同源、不同 travel distance 的 natural baseline，发现 long-path νμ
disappearance。SNO 以 heavy-water charged-current / neutral-current channels
分别测 νe 与 all flavours；νe 偏低而 total flux 与 solar model 相符，缺失量
以 νμ / ντ 恢复。Oscillation 的 L/E dependence 最终要求 non-zero Δm²。

UI 判断：**以“persistent anomaly → natural baseline → channel decomposition →
conserved total → new-physics inference”进入，优先级 50；2002 deficit → SNO
channel design 使用官方跨奖项实线，Super-K / SNO 两类证据之间保持无箭头互补**。

第四十四批的 source-vs-propagation、baseline control、channel sensitivity 与
mass inference 边界见
[`expansion-review-2026-07-30-batch-44.md`](expansion-review-2026-07-30-batch-44.md)。

### 51. Cell cycle：CDC screen / checkpoint / cdc2–CDK1 / cyclin pulse / engine

2001 官方材料把三种模型系统的优势组织成同一机制拼图。Hartwell 在
budding yeast 中筛选 cell-division-cycle arrest mutants，识别超过 100 个
CDC genes，并由 irradiation response 提出 damage checkpoint；Nurse 在远缘
fission yeast 中找到同时控制 G1/S 与 G2/M 的 cdc2，随后确认其在人类中的
对应物 CDK1。Hunt 则在 sea-urchin system 中发现 cyclin 会周期性形成并降解。
相对恒定的 CDK 与周期变化的 cyclin 结合，形成切换 cell-cycle phase 的
engine / gearbox。

UI 判断：**以“可评分的 arrest phenotype → 条件暂停 → 跨物种保守驱动器 /
周期调节器 → 机制闭环”进入，优先级 51；同一奖项内部的直接步骤由官方材料
支持，但不把三位获奖者画成单线个人传承，直接跨奖项桥为 0**。

第四十五批的 model-system choice、perturbation、conservation 与 dynamic
regulation 边界见
[`expansion-review-2026-07-30-batch-45.md`](expansion-review-2026-07-30-batch-45.md)。

### 52. Directed evolution：variant generation / selection / linkage / iteration

2018 官方材料把 enzyme evolution 与 phage display 放在共同的 variation +
selection 框架下。Arnold 先承认 enzyme 的有益 mutation combinations 难以
完全预测，再制造 thousands of random variants，以 35% DMF 中的 casein
cleavage 定义 functional objective，逐轮 remutate / select，第三代 subtilisin
达到原酶 256 倍。Smith 的 phage display 则解决另一种 bottleneck：被选中的
protein phenotype 如何带回其 encoding gene。Winter 把这种 linkage 迁移到
human-antibody libraries，选择 target binders、再变异并重选更高 affinity，
最终导向 adalimumab。

UI 判断：**以“prediction limit → candidate generator → explicit selector →
recoverable genotype → iterative improvement → application validation”进入，
优先级 52；Smith → Winter 有官方直接方法桥，Arnold 与 phage-display 分支
只以无箭头关系表示共享搜索逻辑，直接跨奖项桥为 0**。

第四十六批的 generator / selector、fitness proxy、genotype–phenotype linkage、
iteration 与 translation 边界见
[`expansion-review-2026-07-31-batch-46.md`](expansion-review-2026-07-31-batch-46.md)。

### 53. 因果识别：field randomisation / natural experiment / IV / LATE

2019 官方材料先把 global poverty 拆成 smaller, precise questions，再让 chance
把 schools / communities 分入 intervention 与 comparison groups，使起点平均
可比。它同时强调：一个 internally valid result 仍要追问 behavioural mechanism、
external validity、scale 与 spillovers。2021 官方材料从 unobserved counterfactual
与 correlation confounding 出发，展示 chance event、institutional rule 或 policy
change 如何形成 natural experiment；Card 的 minimum-wage 研究用 neighbouring
labour market 替代单纯 before–after，Angrist / Imbens 则在 assignment 与 actual
participation 不一致时，用 IV 明确识别 behaviour changers 的 LATE。

UI 判断：**以“question decomposition → assignment mechanism → credible
comparison → noncompliance → explicit estimand → transport boundary”进入，
优先级 53；2019 field RCT 与 2021 natural experiment 只画无箭头方法对照，
不虚构跨奖项传承，直接跨奖项桥为 0**。

第四十七批的 counterfactual、comparison group、noncompliance、estimand 与
external-validity 边界见
[`expansion-review-2026-07-31-batch-47.md`](expansion-review-2026-07-31-batch-47.md)。

### 54. 神经信号：cell boundary / chemical transfer / transmitter cycle / memory

1906 官方材料给出一条非常清楚的 method-to-inference bridge：Golgi 的
silver-nitrate stain 使 nerve cells 可见，Cajal 从 1887 年使用该方法并证明
神经元是 independent entities、synapse 是细胞间 impulse transfer 的边界。
1936 的 two-heart fluid transfer 再把“信号怎样跨越边界”变成 chemical
messenger 的可转移实验；1970 将 transmitter 拆成 quantal release、vesicle
storage、reuptake / inactivation。2000 则用 dopamine depletion–rescue 连接
transmitter 与 function，以 receptor-triggered phosphorylation 解释胞内响应，
再由 Aplysia 把 short- / long-term memory 定位到不同层级的 synaptic change。

UI 判断：**以“observation → structural unit → transfer test → release /
lifecycle → intracellular transduction → persistent change”进入，优先级 54；
1906 与 2000 内部有官方直接桥，1906 → 1936 → 1970 只画虚线问题推进，
直接跨奖项桥为 0**。

第四十八批的 observation–interpretation、transfer experiment、transmitter
lifecycle、perturbation–rescue 与 synaptic-memory 边界见
[`expansion-review-2026-07-31-batch-48.md`](expansion-review-2026-07-31-batch-48.md)。

### 55. X 射线成像：shadowgraph / projections / reconstruction / clinical CT

1901 官方材料说明 penetrating X-rays 会被不同材料以不同程度吸收，并可在
photographic plate 上形成 body interior 的 shadowgraph。1979 官方 Facts 直接
从 X-ray discovery 与 interior imaging 写到 CT；press release 则明确指出普通
projection 的 overlapping elements 问题。Cormack 把多方向 measurement 写成
attenuation line integrals，求解 two-dimensional function；Hounsfield 独立设计
multi-angle source–detector apparatus，以 crystal detectors 储存 signals，再由
computer 解 equation system 得到 local attenuation matrix。1972 head scanner
能区分 grey matter、white matter 与 fluid cavities，成为系统级临床验收。

UI 判断：**以“physical contrast → projection limit → sampling geometry /
inverse model → reconstruction matrix → clinical discrimination”进入，优先级
55；1979 官方 Facts 对 X-ray discovery 的回溯构成 1 条直接跨奖方法桥，Cormack
与 Hounsfield 之间保持无箭头 theory / engineering 互补**。

第四十九批的 projection semantics、line-integral inverse problem、acquisition–
reconstruction coupling 与 clinical validation 边界见
[`expansion-review-2026-07-31-batch-49.md`](expansion-review-2026-07-31-batch-49.md)。

### 56. 神经网络：spin energy / associative recall / Boltzmann learning

2024 物理学奖官方材料先把 atomic-spin interaction 映射为 weighted node
network：Hopfield 用 node values 与 connection strengths 定义 equivalent energy，
把 stored patterns 编码成 low-energy basins；distorted / incomplete input 通过逐步
降低 energy 落入最近 basin，成为 associative memory 的行为验收。官方 Press
Release 又明确说明 Hinton used the Hopfield network as the foundation for the
Boltzmann machine；statistical physics 把 energy 改写为 joint-state probability，
visible / hidden nodes 共同参与 network state，training 则调整 connections，使
examples 成为高概率 states，最终以 unseen recognition 与 new-pattern generation
验收学到的结构。

UI 判断：**以“physical analogy → objective landscape → robust recall →
probabilistic sampling → latent state → example-based learning → behavioural
validation”进入，优先级 56；Hopfield → Hinton 有同奖官方直接方法桥，energy
landscape 与 Boltzmann probability 另以无箭头关系提示共享数学语言而非相同
dynamics，直接跨奖项桥为 0**。

第五十批同时记录 radioactive tracer → radioimmunoassay 因 1977 competitive-
binding mechanism 缺本地官方快照而暂缓，详见
[`expansion-review-2026-07-31-batch-50.md`](expansion-review-2026-07-31-batch-50.md)。

## 证据覆盖

| 路线 | 已核验代表奖项 | 本地官方证据引用 | curated 边 | 直接跨奖项回溯 |
| --- | ---: | ---: | ---: | ---: |
| NMR → MRI | 6/6 | 16 | 5/5 | 2 |
| 衍射 → 结构/功能 | 8/8 | 24 | 7/7 | 1 |
| 显微 → 三类对象 | 7/7 | 21 | 8/8 | 1 |
| 激光 → 测量/操控 | 5/5 | 15 | 5/5 | 2 |
| DNA 工具 → 古基因组/编辑 | 4/4 | 12 | 5/5 | 1 |
| 光电效应 → CCD → 加速宇宙 | 3/3 | 9 | 3/3 | 2 |
| 干涉测量/间接证据 → LIGO | 3/3 | 9 | 4/4 | 1 |
| 合成氨 → 表面反应机理 | 2/2 | 6 | 3/3 | 1 |
| 质谱 → 多类对象 | 4/4 | 12 | 5/5 | 0 |
| 碳骨架构建工具箱 | 5/5 | 15 | 5/5 | 0 |
| BCS / Josephson / 宏观理论 → 量子电路 | 4/4 | 12 | 4/4 | 3 |
| 选择性催化工具三角 | 3/3 | 9 | 6/6 | 0 |
| 中微子探测 → 亏缺 → 振荡 | 4/4 | 15 | 9/9 | 3 |
| Click chemistry → 生物正交 | 2/2 | 9 | 4/4 | 0 |
| 膜电流 → 单通道 → 离子通道结构 | 3/3 | 9 | 6/6 | 2 |
| 蛋白质结构 → 预测 / 设计 | 3/3 | 12 | 7/7 | 2 |
| 离子梯度 → 主动泵 / ATP 合成 | 3/3 | 12 | 7/7 | 2 |
| 冷却/俘获 → BEC / 单粒子控制 | 3/3 | 12 | 8/8 | 1 |
| DNA 结构 → 转录 → 翻译 / CCD 支撑 | 4/4 | 12 | 7/7 | 4 |
| 细胞物流：地址 / 对接 / 定时释放 | 3/3 | 15 | 10/10 | 1 |
| 细胞清理：lysosome / proteasome / autophagy | 3/3 | 9 | 6/6 | 1 |
| 氧利用 / 反射感知 / HIF–VHL 开关 | 4/4 | 11 | 6/6 | 3 |
| C. elegans / RNAi / microRNA | 3/3 | 9 | 6/6 | 0 |
| Toll 发育突变体 / 树突细胞 / 修饰 mRNA | 3/3 | 12 | 8/8 | 2 |
| 单克隆抗体 → CTLA-4 / PD-1 治疗 | 2/2 | 9 | 6/6 | 2 |
| 单根感觉纤维 / patch clamp / TRPV1–PIEZO | 3/3 | 12 | 9/9 | 2 |
| GFP 标签 / 单分子开关 / PALM–STED | 2/2 | 12 | 8/8 | 2 |
| HBV 筛查 / non-A non-B / HCV 序列与因果证明 | 2/2 | 12 | 7/7 | 1 |
| Koch 判据 / H. pylori 观察、培养与自体感染 | 2/2 | 12 | 8/8 | 0 |
| cAMP / G protein / GPCR 激活结构 | 3/3 | 13 | 9/9 | 4 |
| 核移植 / ES 参照态 / 四因子 iPS | 2/2 | 9 | 6/6 | 1 |
| acquired tolerance / Treg / FOXP3 | 2/2 | 14 | 8/8 | 1 |
| quantum chemistry / molecular mechanics / QM/MM | 2/2 | 10 | 6/6 | 1 |
| radiation mutagenesis / BER / NER / MMR | 2/2 | 12 | 8/8 | 1 |
| heterostructure wells / glass and colloidal dots / controlled synthesis | 2/2 | 12 | 9/9 | 2 |
| CMB discovery / blackbody / anisotropy / physical cosmology | 3/3 | 12 | 9/9 | 4 |
| Plasmodium / mosquito cycle / DDT / artemisinin | 4/4 | 12 | 8/8 | 3 |
| soil Streptomyces / culture library / animal screen / ivermectin | 2/2 | 12 | 8/8 | 1 |
| Bell–CHSH / fast-setting test / entanglement protocols | 1/1 | 9 | 6/6 | 0 |
| collapse theorem / stellar orbits / compact mass | 1/1 | 9 | 6/6 | 0 |
| ELODIE / periodic Doppler / activity checks / 51 Peg b | 1/1 | 12 | 8/8 | 0 |
| heterostructure wells / GaN crystal / p-GaN / InGaN blue LED | 2/2 | 15 | 11/11 | 1 |
| period cloning / phase lag / PER–TIM feedback / DBT delay | 1/1 | 12 | 8/8 | 0 |
| Tetrahymena repeats / cross-species protection / telomerase / RNA template | 1/1 | 12 | 8/8 | 0 |
| tenfold diffraction / icosahedral tilt / twin check / aperiodic order | 1/1 | 12 | 8/8 | 0 |
| photoelectric law / HHG / RABBIT / streaking / emission delay | 2/2 | 15 | 11/11 | 1 |
| TiS₂ intercalation / dendrite / LiCoO₂ / coke anode / full cell | 1/1 | 15 | 11/11 | 0 |
| column model / vertical signature / GCM / slow–fast climate / fingerprint | 1/1 | 15 | 10/10 | 0 |
| tape exfoliation / optical contrast / AFM / Hall bar / ambipolar QHE | 1/1 | 15 | 10/10 | 0 |
| solar ν deficit / zenith baseline / CC–NC split / total flux / oscillation | 2/2 | 15 | 10/10 | 1 |
| CDC screen / checkpoint / cdc2–CDK1 / cyclin pulse / cell-cycle engine | 1/1 | 15 | 10/10 | 0 |
| rational-design limit / enzyme variant–selection loop / phage linkage / antibody evolution | 1/1 | 24 | 15/15 | 0 |
| precise question / field randomisation / natural assignment / IV / LATE | 2/2 | 24 | 15/15 | 0 |
| silver stain / neuron boundary / chemical transfer / transmitter cycle / synaptic memory | 4/4 | 24 | 15/15 | 0 |
| X-ray penetration / shadowgraph / projections / attenuation matrix / clinical CT | 2/2 | 21 | 15/15 | 1 |
| spin interaction / energy landscape / associative recall / Boltzmann learning | 1/1 | 18 | 14/14 | 0 |

“curated 边有来源”不等于“跨奖项因果已证明”。衍射和显微路线的大多数
curated 边只是官方材料明确支持“该方法被用于该奖项问题”；直接历史连接数
单独列出，避免用覆盖率掩盖证据强度。

## 当前白板展开模型

打开一条路线时返回：

1. 一个 canonical method concept；
2. 该路线全部可公开的里程碑奖项；
3. 全部 `curated-semantic` 与明确标为非因果的
   `statistical-co-occurrence` 边。

节点与公开关系不再因选择状态隐藏。用户点击节点后，右侧面板显示该节点的
贡献、官方 motivation、source ID、本地快照路径和双向一跳关系；点击明确的
按钮才进入正式诺奖卡片。`editorial-hypothesis` 仍不进入读者主图。

## 下一阶段最小 UI 交互契约

不要求前端采用本试点的数据形状，只需满足以下行为契约：

```text
openRoute(routeId)
  -> methodConcept
  -> milestoneAwards[]
  -> curatedEdges[]

selectNode(routeId, nodeId)
  -> nodeDetail {
       officialMotivations[],
       contributionZh,
       evidence[{ record, sourceId, localPath, supports }],
       relatedAwards[],
       statisticalAssociations[],
       openQuestions[]
     }
```

最低交互要求：

- 路线内全部可公开节点与关系保持可见；
- 拖动只更新当前卡片位置，其他卡片不参与力导向重排；
- 点击卡片只更新节点详情，点击明确按钮才进入正式诺奖卡片；
- 所有奖项年份标注为“获奖年”，不得被箭头方向当作发现顺序；
- curated 边必须能一跳打开证据；统计关联无箭头且明确标“非因果”；
- hypothesis 不进入读者主图；
- 若 relation 文本没有直接历史来源，不使用“导致、启发、奠定、传承”等词。

`pilot-data.json` 是上述契约的可审查实例，不是正式 schema。
