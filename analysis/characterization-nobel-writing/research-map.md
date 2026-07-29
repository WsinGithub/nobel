# 测量技术—诺奖—科学问题证据地图

生成日期：2026-07-29  
项目范围：非均相催化与材料表征；基线为仓库 canonical Nobel 数据、仓库内 Nobel 官方快照，以及联网核验的一手论文、正式综述和国家实验室/大型设施资料。

## 1. 证据标记与核验方法

- **F｜已核验事实**：可直接由仓库 `prizes/<category>/<year>/prize.json` 的官方授奖陈述、Nobel 官方材料或所引原始论文支持。
- **I｜跨奖项综合推断**：由多个已核验事实串成的技术迁移或认识论判断；不是 Nobel 委员会的原话。
- **H｜前瞻性假设**：对 2026 年以后“什么会变得可观测、可证伪”的判断；必须给出失败条件。

核验原则：

1. “直接 Nobel lineage”只指授奖理由明确包含该原理、仪器或方法。
2. “间接/使能谱系”指获奖原理或方法对后续技术构成必要桥梁，但后续技术本身并未因此直接获奖。
3. “应用谱系”指获奖成果依赖某种表征方法，但授奖对象是结构、机制或生物功能，而非仪器本身。
4. 对仓库全部 `prize.json` 检索后，没有发现以 scanning electron microscope/microscopy 为直接授奖理由的记录；因此本文把 **SEM 标为间接谱系**，不与 Ruska 的电子显微镜、Binnig/Rohrer 的 STM 或 2017 cryo-EM 混同。

## 2. 总图：仪器真正增加了哪一种可观测性

| 技术族 | 基本可观测量 | 直接 Nobel lineage | 必要的间接/应用谱系 | 第一次能稳定追问的问题 | 典型盲区与伪影 | 下一跨越 |
|---|---|---|---|---|---|---|
| 质谱 | 气相离子的质荷比 \(m/z\)、离子强度、同位素分布、随时间变化的流出信号 | [1922 Chemistry：Aston 的 mass spectrograph 与同位素](https://www.nobelprize.org/prizes/chemistry/1922/summary/)；[2002 Chemistry：Fenn/Tanaka 的软解吸电离](https://www.nobelprize.org/prizes/chemistry/2002/press-release/) | [1934 Chemistry：Urey 的重氢](https://www.nobelprize.org/prizes/chemistry/1934/summary/)；[1943 Chemistry：de Hevesy 的同位素示踪](https://www.nobelprize.org/prizes/chemistry/1943/summary/) | 元素是否由多种同位素组成；大分子能否完整进入气相；催化产物、表面中间体库的周转时间和原子去向是什么 | 电离/碎裂偏好、同量异构体、采样管线与停留时间卷积、真空接口、响应因子、离子信号不等于绝对浓度 | 出口积分 → 反应器内空间产物图；稳态 → 同位素/脉冲瞬态；颗粒群 → 单颗粒产物通量 |
| NMR/MRI | 核自旋共振频率、化学位移、耦合、弛豫、扩散；加梯度后得到空间位置 | [1944 Physics：Rabi 的核磁共振方法](https://www.nobelprize.org/prizes/physics/1944/summary/)；[1952 Physics：Bloch/Purcell](https://www.nobelprize.org/prizes/physics/1952/summary/)；[1991 Chemistry：Ernst 的高分辨与 FT/2D NMR](https://www.nobelprize.org/prizes/chemistry/1991/press-release/)；[2002 Chemistry：Wüthrich 的溶液蛋白三维结构](https://www.nobelprize.org/prizes/chemistry/2002/press-release/)；[2003 Medicine：Lauterbur/Mansfield 的 MRI](https://www.nobelprize.org/prizes/medicine/2003/press-release/) | 固体 MAS、DNP-SENS、超极化和反应器 MRI 均是后续技术演进，不应写成上述奖项的直接对象 | 原本只是“核磁矩”能否变成化学环境、原子连接、三维构象乃至空间反应场；孔道内吸附物和酸位附近中间体是什么 | 灵敏度低、低天然丰度核、固体展宽、顺磁/金属导致位移和弛豫复杂、MAS/低温/DNP 自身可能改变工作态、时间分辨率与真实流动条件冲突 | 溶液 → 固体/界面；低灵敏度 → DNP/超极化；均匀样品 → 反应器内化学选择性成像；准原位 → 连续流 operando |
| Raman | 入射光与非弹性散射光的频移、强度、偏振和时间响应；对应振动/转动及其对称性 | [1930 Physics：Raman 散射与 Raman 效应](https://www.nobelprize.org/prizes/physics/1930/summary/) | [1964 Physics：maser-laser 原理](https://www.nobelprize.org/prizes/physics/1964/summary/)和[1981 Physics：激光光谱](https://www.nobelprize.org/prizes/physics/1981/press-release/)是现代高灵敏 Raman 的使能谱系；共振 Raman、SERS、TERS 和 operando Raman 本身不是直接 Nobel citation | 能否从振动“指纹”辨认键合、相、缺陷、吸附物和反应中结构变化；能否把分子身份定位到纳米热点 | 截面小、荧光、激光加热/光化学、热辐射背景、选择定则、SERS 热点不均与增强基底可能参与反应、峰归属非唯一 | 体相/平均 → SERS/TERS 局域界面；静态 → 相干/时间分辨；in situ → 同步活性/选择性的 operando |
| XRD/Bragg、总散射与相干衍射 | 倒易空间散射强度、Bragg 峰位置/宽度、相分数、晶格参数；总散射/PDF 给出原子对距离；相干衍射反演形貌与位移/应变场 | [1914 Physics：Laue 的晶体 X 射线衍射](https://www.nobelprize.org/prizes/physics/1914/summary/)；[1915 Physics：Bragg 父子的晶体结构分析](https://www.nobelprize.org/prizes/physics/1915/summary/)；[1936 Chemistry：Debye 的气体 X 射线/电子衍射](https://www.nobelprize.org/prizes/chemistry/1936/summary/)；[1985 Chemistry：Hauptman/Karle 的直接法](https://www.nobelprize.org/prizes/chemistry/1985/summary/) | [1962 Chemistry：球状蛋白结构](https://www.nobelprize.org/prizes/chemistry/1962/summary/)、[1964 Chemistry：Hodgkin](https://www.nobelprize.org/prizes/chemistry/1964/summary/)、[1962 Medicine：DNA 结构](https://www.nobelprize.org/prizes/medicine/1962/summary/)、[2009 Chemistry：核糖体](https://www.nobelprize.org/prizes/chemistry/2009/summary/)等是结构科学应用谱系 | 晶体的原子怎样排列；复杂分子的三维结构是什么；相、尺寸、应变和相变如何演化 | 传统粉末 XRD 偏好长程有序和多数相；峰重叠、非晶/小颗粒弱信号、平均化、择优取向；相位问题；反演模型可多解；束流损伤 | 平均晶胞 → 缺陷/局域结构/PDF；粉末平均 → 单颗粒 BCDI/ptychography；静态 → 亚秒和泵浦—探测；稳态同步辐射 → XFEL |
| XAS：XANES/EXAFS | 元素吸收系数随入射能量变化；近边电子跃迁与多重散射、边后光电子干涉 | Barkla 1917 与 Manne Siegbahn 1924 是元素特征 X 射线/内层电子谱的直接历史谱系；**XAS 本身没有单一直接 Nobel citation** | 1971 Sayers/Stern/Lytle 的 EXAFS 傅里叶分析；同步辐射的能量可调、高亮度与快速探测为使能平台 | 无需长程有序，目标元素周围的平均配位、键长、无序与电子环境在工况下怎样变化 | 元素选择性不等于活性位选择性；体相/旁观物种淹没稀有位点；XANES 价态归属和 EXAFS 壳层拟合非唯一；自吸收、束流损伤 | 固定平均 → quick/微区 XAS；单谱拟合 → 调制与联合反演；in situ → 同步产品的 operando |
| TEM/STEM | 电子透射、散射、相位、衍射及能量损失；实空间形貌、晶格、缺陷和局部成分 | [1986 Physics：Ruska 的电子光学和第一台电子显微镜](https://www.nobelprize.org/prizes/physics/1986/summary/)；[1982 Chemistry：Klug 的 crystallographic electron microscopy](https://www.nobelprize.org/prizes/chemistry/1982/summary/)；[2017 Chemistry：cryo-EM](https://www.nobelprize.org/prizes/chemistry/2017/summary/) | [1937 Physics：电子衍射](https://www.nobelprize.org/prizes/physics/1937/summary/)是物理前提；ETEM、液体池、4D-STEM、超快 EM 为后续演进 | 纳米颗粒、界面、位错、孪晶和单原子能否在实空间定位；结构是否在气体、电位或温度刺激下重构 | 薄样/小视场代表性、二维投影、制样损伤、真空/气室与真实反应器差异、电子束加热/电离/还原/迁移、原子“看见”不等于其在周转 | ex situ → environmental/operando；二维 → tomography/4D-STEM；静态 → 超快时域；局部结构 → 同位点产品检测 |
| SEM | 二次电子、背散射电子、X 射线等扫描信号；表面形貌、成分/取向对比和较大视场 | **没有直接 Nobel citation；间接承接电子光学与电子—物质相互作用谱系** | Ruska 1986 是电子显微总谱系；in situ SEM 把表面功函数/吸附层变化转成动态图像，但不是奖项直接对象 | 颗粒群的形貌分布、烧结、裂纹、孔结构和反应前沿怎样在较大视场传播 | 导电镀层和真空可能改样；“三维感”仍是信号对比；相互作用体积限制成分定位；表面污染、充电、束流效应 | 静态形貌 → 受控气氛动态与反应前沿；漂亮图片 → 定量立体学、同区化学与动力学 |
| STM/扫描探针 | 针尖—表面隧穿电流对距离和局域态密度的指数响应；原子级表面图和谱 | [1986 Physics：Binnig/Rohrer 的 STM](https://www.nobelprize.org/prizes/physics/1986/summary/) | AFM、EC-STM、STM-TERS 等是派生技术，不应算作 1986 年的直接授奖对象 | 能否在实空间辨认表面吸附物、台阶、缺陷和局域电子态；单个事件是否在特定位点发生 | 只适合可导电/半导体表面；针尖态与卷积；漂移、振动、扫描速度；电流图不等同几何高度；针尖可能扰动反应 | UHV → 高压/电化学工作环境；形貌 → 光谱/振动化学；单帧 → 可重复事件统计 |
| 电子能谱与表面科学 | 光电子/俄歇电子动能与计数；结合能、价态、功函数和表面化学环境 | [1981 Physics：Kai Siegbahn 的高分辨电子能谱](https://www.nobelprize.org/prizes/physics/1981/siegbahn/facts/)；[2007 Chemistry：Ertl 的固体表面化学](https://www.nobelprize.org/prizes/chemistry/2007/press-release/) | AP/NAP-XPS、PEEM、LEEM、工作态表面光谱为后续扩展；Ertl 的获奖对象是固体表面化学研究与方法论，不是某一台仪器 | 表面有哪些元素和化学态；吸附、解离和速率限制步骤如何由多种互补测量锁定 | 表面敏感却常需真空；充电、差分抽气和气相峰；束流效应；结合能位移可能来自终态、带弯曲或局域电势；模型单晶到工业粉体有材料/压力鸿沟 | UHV → 常压和固—液界面；单晶 → 真实颗粒；谱峰相关 → 与速率、同位素流和位点扰动同时测量 |

## 3. 六条候选链的证据结论

### 3.1 质谱：从“重量线”到“原子去向”

**F** Aston 的奖项把电/磁场中离子束的偏转转成同位素分辨；2002 年的 Fenn/Tanaka 则解决“大分子如何不被入口摧毁并成为气相离子”的问题。两次获奖之间，变的是可送入分析器的对象，而不是质谱只做得更精确。[Nobel 2002 官方说明](https://www.nobelprize.org/prizes/chemistry/2002/popular-information/)明确把软电离描述为让完整蛋白进入质谱的突破。

**I** 对催化而言，真正关键的迁移不是“能测更多分子”，而是从产品身份证变成原子流量计。de Hevesy 1943 年的同位素示踪与 Ertl 2007 年研究中重氢交换的使用，提供了独立的 Nobel 证据桥梁；SSITKA 把进料同位素阶跃后的流出曲线用于估计表面中间体覆盖度和寿命，且在没有显著同位素效应时维持稳态反应条件。[SSITKA 正式综述](https://doi.org/10.1021/cr00035a011)；[Ertl 官方说明](https://www.nobelprize.org/prizes/chemistry/2007/popular-information/)。

**前沿事实**：

- TAP 以亚毫秒脉冲—响应研究气—固反应，把动力学从稳态出口数值推进到可辨认的瞬态响应；但它与工业压力、传热传质之间仍需模型桥接。[Gleaves 等 1988](https://doi.org/10.1080/01614948808078616)。
- Spaci-MS 已可在催化床或单体通道内部给出轴向/径向浓度演化；探针侵入性和传输函数必须校准。[2012 原始论文](https://doi.org/10.1039/C2CY20141K)。
- 2025 年工作已把在线质谱的反应产物检测推到单个 Pd 纳米颗粒量级，但信号恢复依赖深度学习，因而盲测校准和不确定度比“看到一个峰”更重要。[Nature Communications 原始论文](https://www.nature.com/articles/s41467-025-62602-3)。

### 3.2 NMR：同一物理量跨越了物理、化学、结构生物学和医学

**F** 经核验的迁移顺序是：Rabi 1944 的分子束核磁共振前史 → Bloch/Purcell 1952 的凝聚态核磁精密测量 → Ernst 1991 的脉冲 FT 与二维方法 → Wüthrich 2002 的溶液生物大分子三维结构 → Lauterbur/Mansfield 2003 用磁场梯度进行空间编码和快速成像。Nobel 2003 官方材料明确把 1952 年方法作为 MRI 的物理起点，并说明梯度使信号来源位置可解码。

**I** 这条链说明“结构”和“图像”不是两个无关应用：它们都是对自旋信号增加编码维度。Ernst 通过脉冲序列和二维时间变量把重叠频率解开；Lauterbur/Mansfield 通过梯度把频率/相位与位置绑定。面向催化，下一步自然是把核种、化学环境、传质和空间位置同时编码。

**前沿事实**：

- 固态/原位 NMR 已用于催化剂酸位、吸附物和中间体；连续流 MAS 的机械与反应条件兼容性仍是核心障碍，真正 operando 还需同时接 GC/MS。[固态原位 NMR 正式综述](https://doi.org/10.1039/C1CS15009J)。
- DNP-SENS 通过把电子自旋极化转移到表面核种，使天然丰度表面物种至少获得 50 倍信号增强；但外加自由基、浸润溶剂和低温可能改变原始工作界面。[Lesage 等 2010](https://doi.org/10.1021/ja104771z)。
- 反应器 MRI 已实现固定床内转化率和选择性的空间分辨定量；2026 年以中空氧化铝载体改善场均匀性的工作进一步展示了气相 operando NMR/MRI，但这是工程性里程碑，不等于已解决稀有活性位的工作态检测。[2005 原始论文](https://doi.org/10.1039/B501698C)；[2026 原始论文](https://doi.org/10.1016/j.cej.2026.175379)。

### 3.3 Raman：从频移到工作界面的化学身份

**F** 1930 年授奖对象是光散射与 Raman 效应。Nobel 的历史说明将频移归因于分子转动/振动能量变化，并指出 Raman 光谱成为分子结构与动力学的信息源。[Nobel 物理学史专题](https://www.nobelprize.org/nobel_prizes/themes/physics/karlsson/)。

**I** 激光不是 Raman 效应的获奖内容，却把弱散射变成可常规测量的窄带、可聚焦信号；共振 Raman 改变的是选择性，SERS 改变的是界面灵敏度，TERS 改变的是空间尺度，operando Raman 改变的是“结构信号是否与反应性能同一时钟获取”。这四者是相邻演进，不是 1930 年奖项的追授。

**前沿事实**：

- 1974 年粗糙银电极上的异常增强开启 SERS；原作者最初主要归因于表面积，后续才建立电磁/化学增强框架，说明“发现信号”与“解释信号”可以相隔多年。[Fleischmann 等原始论文](https://doi.org/10.1016/0009-2614(74)85388-1)。
- 2000 年 TERS 原始工作以金属尖端近场增强把 Raman 化学信息推进到纳米尺度。[Stöckle 等](https://doi.org/10.1016/S0009-2614(99)01451-7)。
- operando Raman 反应器可以在动力学相关条件下同时测光谱与产品，但激光加热、反应器光学窗口、传热传质和焦点代表性必须纳入校准。[2017 operando-Raman 原始论文](https://doi.org/10.1039/C7RE00092H)。

### 3.4 X 射线生态：衍射、吸收、光电子与相干成像必须分开

#### 3.4.1 直接与相邻 Nobel lineage

| 年份 | 奖项/人物 | 官方授奖边界 | 与本文的关系 |
|---|---|---|---|
| 1901 Physics | Wilhelm Röntgen | 发现后来以其命名的射线 | X 射线总谱系起点；穿透性使内部成为可观察对象 |
| 1914 Physics | Max von Laue | 发现晶体对 X 射线的衍射 | XRD 直接谱系 |
| 1915 Physics | Bragg 父子 | 以 X 射线分析晶体结构 | XRD/晶体结构分析直接谱系 |
| 1917 Physics | Charles Barkla | 发现元素的特征 Röntgen 辐射 | 元素特征 X 射线与内层电子谱的直接谱系 |
| 1921 Physics | Albert Einstein | 发现光电效应定律 | XPS 的物理原理谱系，不等同于 XPS 仪器获奖 |
| 1924 Physics | Manne Siegbahn | X 射线光谱学的发现与研究 | 高精度 X 射线谱直接谱系 |
| 1981 Physics | Kai Siegbahn | 高分辨电子能谱的发展 | 现代 XPS/ESCA 的直接谱系 |

来源：[1901](https://www.nobelprize.org/prizes/physics/1901/summary/)、[1914](https://www.nobelprize.org/prizes/physics/1914/summary/)、[1915](https://www.nobelprize.org/prizes/physics/1915/summary/)、[1917](https://www.nobelprize.org/prizes/physics/1917/summary/)、[1921](https://www.nobelprize.org/prizes/physics/1921/summary/)、[1924](https://www.nobelprize.org/prizes/physics/1924/summary/)、[1981](https://www.nobelprize.org/prizes/physics/1981/press-release/) Nobel 官方材料；对应年份已与仓库 canonical `prize.json` 核对。

**边界说明**：

- 同步辐射是光源与用户设施，不是单一分析方法；未发现一个可与 Bragg 或 Kai Siegbahn 一一对应的直接 Nobel citation。
- XAS/XANES/EXAFS、AP-XPS、PDF、BCDI、ptychography 与 XFEL 均应写为由上述物理与设施能力使能的后续技术，不冒充直接获奖技术。
- Perutz/Kendrew、Hodgkin、Hauptman/Karle、离子通道和核糖体等属于“X 射线方法产生结构—功能成果”的应用谱系；授奖对象并非通用 XRD 仪器。[Nobel 官方现代化学史专题](https://www.nobelprize.org/prizes/themes/the-nobel-prize-in-chemistry-the-development-of-modern-chemistry/)。

#### 3.4.2 技术—可观测量—问题—盲区

| 分支 | 基本可观测量/物理过程 | 新问题 | 典型盲区 | 下一跨越 |
|---|---|---|---|---|
| XRD、SAXS/WAXS | 散射强度随动量转移变化 | 相、晶格、尺度、相变何时变化？ | 长程有序/高含量偏置、峰重叠、相位问题 | 静态 → 时间分辨；平均 → 微束/单颗粒 |
| 总散射/PDF | Bragg + 弥散散射的实空间原子对距离 | 无定形、纳米和短程有序如何变化？ | 有限 \(Q\) 范围、模型非唯一、多相卷积 | 调制激发、亚秒与多模态约束 |
| XANES | 吸收边附近电子跃迁与多重散射 | 目标元素的电子态/局域对称性怎样变化？ | 边位不是单义价态；参照组合非唯一 | quick-XAS、微区与工况同步 |
| EXAFS | 出射光电子与邻原子背散射干涉 | 目标元素周围有谁、距离和平均配位是多少？ | 系综平均；配位数、振幅和无序参数相关 | 稀有位点选择性、时间分辨与联合反演 |
| XPS/AP-XPS | 光电子动能 → 结合能与化学位移 | 最外层元素和电子环境在工况下怎样变化？ | 充电、终态、带弯曲、气相峰、采样深度 | vacuum → gas/liquid/working conditions |
| XRF/吸收与相位成像 | 空间分辨的荧光或透射 | 元素、密度和反应前沿在哪里？ | 深度卷积、分辨率—剂量—视场权衡 | 三维、时间分辨和相关成像 |
| BCDI/ptychography/XPCS | 相干衍射与相位/相关函数反演 | 单颗粒应变、缺陷与动力学怎样演化？ | 相位检索、先验、漂移、束流扰动 | 单颗粒 → 颗粒群分布；静态 → 4D |
| XES/RIXS | 发射光子的能量、动量与偏振 | 占据态、配体—金属相互作用和激发如何变化？ | 截面弱、多体解释与时间代价 | 高效率、时间分辨、真实工况 |

#### 3.4.3 同步辐射带来的能力迁移

**F** 以 SSRP/SSRL 为例，1974 年首轮用户运行已经设置 EXAFS 与 XPS 实验站；设施从粒子物理储存环的寄生辐射，逐步转成专用高亮度用户光源。[SLAC/SSRL 五十年史](https://www6.slac.stanford.edu/ssrlturns50)；[SSRP 官方档案](https://ahro.slac.stanford.edu/history-bits/ssrp)。

**I** 同步辐射的历史意义不是“把 X 射线变强”，而是把**能量、空间、偏振、相干性和时间结构**变成可选择的实验坐标：

- 可调能量使元素吸收边扫描、共振增强和可变深度光电子谱成为系统方法；
- 高亮度支持更小光斑、更快采集和低含量物种，但同时放大剂量与代表性风险；
- 相干性支持 CDI、BCDI、ptychography 与 XPCS；
- 脉冲结构支持 quick-XAS、时间分辨衍射和泵浦—探测。

它由此把“样品的平均结构是什么”改写为“指定元素、指定颗粒或指定界面在某一工况跃迁后如何变化”。现代定量 EXAFS 的关键历史支点是 Sayers、Stern 和 Lytle 1971 年对边后精细结构的傅里叶分析。[原始论文](https://doi.org/10.1103/PhysRevLett.27.1204)。

#### 3.4.4 已核验的催化前沿支点

- 亚秒总散射/PDF 已在 Pt/Al₂O₃ 的 CO 氧化循环中解析高度活跃的表面氧化物；PDF 同时使用 Bragg 与弥散散射，补充传统平均晶体学。[JACS 原始论文](https://doi.org/10.1021/ja2114163)。
- 单颗粒 BCDI 已在 CO 氧化中观察 Pt 纳米晶孪晶界迁移和颗粒重塑，把缺陷从事后 TEM 图变成反应中的三维动力学对象。[Nature Communications 原始论文](https://www.nature.com/articles/s41467-021-25625-0)。
- AP-XPS 已通过差分抽气把固体、液体和固—液界面的表面敏感电子谱推进到最高约 100 Torr；它缩小压力鸿沟，却不自动保证微区代表整个颗粒床。[SSRL 仪器论文](https://doi.org/10.1016/j.cattod.2012.08.005)。
- 2026 年原位 ptychographic nanotomography 已在负载型催化剂体积中追踪颗粒活化、迁移和失活，表明“较大代表体积 + 纳米分辨”正在靠近，但制样、相位反演与时间分辨仍限制工业 operando。[原始论文](https://www.nature.com/articles/s41467-026-73365-w)。
- XFEL 的 “diffraction before destruction” 已由 2011 年飞秒蛋白纳米晶学验证；对催化的价值在于泵浦—探测亚稳态，而非自动等价于真实稳态反应机制。[Chapman 等](https://doi.org/10.1038/nature09750)。

**I** 这棵技术树的共同下一步不是再多做一张谱，而是把 XRD/PDF 的总体守恒、XAS 的元素局域环境、AP-XPS 的表面化学态、相干成像的空间归属与在线 MS/GC 的产品通量放到同一反应池和同一响应模型中。只有候选状态能预测留出的工况或同位素扰动，联合相关才开始接近机制因果。

### 3.5 TEM、SEM 与 STM：图像不是对象本身

**F** 1986 年物理学奖一半给 Ruska 的电子光学与第一台电子显微镜，另一半给 Binnig/Rohrer 的 STM。1982 年 Klug 的结晶学电子显微把衍射、低剂量图像和三维重构联结起来；2017 cryo-EM 则解决水合生物样品在真空、束损和三维重构中的关键障碍。SEM 没有直接 Nobel citation，应写成电子束扫描、探测器和表面成像的间接谱系。

**I** 对做催化的人，TEM 的最大诱惑也是最大危险：一张原子分辨图会让人把“可见”误当作“活性”。图中多数原子未必参与周转；真正活性位可能占比太低、寿命太短，或在电子束和稀薄气氛下才出现。SEM 的大视场更有代表性，却常只提供形貌相关。STM 可把单个表面事件定位到位点，却受导电性、针尖和扫描速度限制。

**前沿事实**：

- operando EM 的严格定义要求在显微镜内同步得到活性/选择性；另一个反应器上“相同条件”的性能数据不足以消除局域温度、气体与几何差异。[Chemical Reviews 正式综述](https://doi.org/10.1021/acs.chemrev.3c00352)。
- 上述综述把束流诱导改变视为所有高能束 operando 实验的常在问题；需要剂量依赖、关束对照、低通量和反应驱动力相对束流驱动力的量化。
- 4D 有两种不同含义：超快电子显微的三维空间 + 时间，以及 4D-STEM 在每个二维扫描点记录二维衍射图。前者追踪飞秒结构动力学，[Zewail 综述](https://doi.org/10.1126/science.1166135)；后者支持应变、取向、电场和 ptychography 反演，[Ophus 综述](https://doi.org/10.1017/S1431927619000497)。正文必须避免混称。

### 3.6 表面科学：从经验配方到可分解的基元步骤

**F** Kai Siegbahn 1981 年的高分辨电子能谱把无能量损失的窄光电子线解析为结合能和化学环境；Ertl 2007 年则因固体表面化学研究获奖。Nobel 官方说明强调，Ertl 不是靠单一仪器，而是用洁净、可定义表面、高真空和多技术互证建立可靠方法，并在氨合成与 CO 氧化中逐步测出吸附、解离、覆盖度、速率和活化能。[1981 官方说明](https://www.nobelprize.org/prizes/physics/1981/press-release/)；[2007 官方说明](https://www.nobelprize.org/prizes/chemistry/2007/press-release/)。

**I** Ertl 谱系给现代 operando 的教训不是“UHV 已过时”，而是**受控模型系统提供可归因性，真实工况提供外推有效性，两者必须闭环**。常压 XPS、环境显微和电化学原位池是在压力/材料鸿沟上前进，但每多加一层真实性，也会增加传热传质、场分布和信号卷积。

**前沿事实**：

- 差分抽气 AP-XPS 已在最高约 100 Torr 的固体、液体和固—液界面上实现表面敏感电子能谱；但“常压”能力并不自动保证催化位点所处局域环境等同于工业颗粒床。[SSRL 仪器论文](https://doi.org/10.1016/j.cattod.2012.08.005)。
- operando 的最低门槛是表征与活性/选择性同步；2024 年 Chemical Reviews 专题再次把这一点作为与 in situ 的区分。[专题导言](https://doi.org/10.1021/acs.chemrev.4c00184)。

## 4. 催化表征的共同瓶颈

| 瓶颈 | 为什么现有数据容易误导 | 最小可证伪要求 |
|---|---|---|
| 动态活性位 | 最高丰度结构通常贡献最大信号，却未必贡献周转；活性结构可能只在反应物化学势下短暂存在 | 在受控扰动下，候选位点占比/状态的响应先于或同步于速率响应，并能预测恢复、滞后和同位素流 |
| 稀有瞬态中间体 | 弱峰可能是真中间体、旁观者、噪声或数据处理残差 | 同位素位移、时间常数、物料衡算和动力学模型同时通过；选择性改变时按预言改变 |
| 缺陷与界面 | 平均 XRD/XAS 掩盖少数位；局部 TEM 又可能不具统计代表性 | 同一批样品跨尺度采样；局部统计能闭合到总体相分数/速率；缺陷扰动产生可重复性能变化 |
| 溶剂/电解质环境 | 局域 pH、电势降、离子特异吸附和气泡改变界面，宏观设定值不是位点真实条件 | 同位点测局域环境；空白电极/同位素/浓度与流动对照；明确参考电位和传质边界 |
| 真实工况重构 | ex situ 卸压、冷却、冲洗会把工作态变成记忆态；原位池本身又可能改变工况 | 可逆切换、时间分辨恢复、池内与标准反应器动力学基准一致；量化温度/浓度场 |
| 多模态时空配准 | 不同仪器看到的可能不是同一颗粒、同一深度、同一时间；简单相关系数会制造机制 | 共用时钟和坐标、测量各自点扩散/传输函数、盲配准、误差传播和留出条件预测 |
| 相关性与因果 | “峰随速率一起升高”也可能由共同的温度、覆盖度或传质变量驱动 | 扰动候选机制而保持混杂量可控；用预先声明的微观动力学预测新条件、同位素瞬态和选择性 |

## 5. 从“相关”升级到“机制因果”的证据阶梯

1. **共现**：结构/光谱信号与活性同向变化。只能提出候选。
2. **时序**：候选状态变化先于产物变化，并考虑仪器和反应器响应函数。
3. **守恒**：同位素、元素、质量、电荷和位点数量闭合。
4. **干预**：选择性毒化、脉冲、同位素阶跃、温度/电位调制或位点工程只改变模型预期的通道。
5. **定量外推**：同一组参数预测未参与拟合的扰动幅度、频率、进料和颗粒尺寸。
6. **正交复现**：至少一种不同物理原理的测量在相同空间/时间尺度上支持同一状态变量。
7. **可失败的机制**：预先写出哪些峰位、寿命、级数、同位素分布或空间传播速度若不出现，就否定该机制。

**I** 真正可能改变催化科学问题的，不会只是分辨率再提高一位小数，而是把这条阶梯在同一对象、同一工况、同一时钟上走完。

## 6. 前沿里程碑的已知支点

这些是预测的“现实起点”，不是未来必然成功的证据。

- 多模态：XAS、XRD、Raman 与在线 MS 已可在同一实验中联用；Brookhaven 记录了水煤气变换催化剂的四模态平台。[BNL 官方项目页](https://www.bnl.gov/chemistry/sdan/xafs-xrd-raman.php)。
- 同颗粒关联：2021 年 correlative operando microscopy 已将局域电化学活性与 X 射线成像关联到同一 OER 催化颗粒。[Nature 原始论文](https://www.nature.com/articles/s41586-021-03454-x)。
- 单颗粒反应量：在线 MS 已逼近单纳米颗粒；光学平台也已把约 1000 个颗粒的单颗粒状态与同一颗粒集合的 QMS 活性关联。[Nature Communications 2025](https://www.nature.com/articles/s41467-025-62602-3)；[Nature Communications 2020](https://www.nature.com/articles/s41467-020-18623-1)。
- 自主闭环：A-Lab 已把计算、文本知识、机器人合成、XRD 解析和主动学习闭环，在 17 天内完成 353 次实验并实现 57 个目标中的 36 个；这证明吞吐闭环可行，但尚未证明复杂催化机制能被自主证伪。[Nature 2023](https://www.nature.com/articles/s41586-023-06734-w)。
- 设施方向：美国 DOE 的 Transformative Experimental Tools 报告把更高时空分辨、原位环境、跨尺度关联、实时计算和自适应实验视为仪器科学方向。[DOE/BES 正式报告](https://science.osti.gov/-/media/bes/pdf/reports/2017/BRNIDTET_rpt_print.pdf)。

## 7. 主要证据缺口

1. **同步辐射/XAS 的 Nobel 边界**：官方记录能核验 Röntgen、Barkla、Manne/Kai Siegbahn 等直接谱系，但不存在“同步辐射或 XAS 未直接获奖”的官方否定清单；因此只能写“未发现单一直接 citation”，不能写成绝对历史命题。
2. **XAS 的稀有位点选择性**：现有 operando XAS 能可靠追踪目标元素的平均工作态，却普遍难证明少数高周转位点没有被体相和旁观物种淹没；需要调制、微区、统计与产品响应共同约束。
3. **SEM 的 Nobel 阴性结论**：仓库 canonical 记录和 Nobel 官方奖项陈述支持“没有直接 citation”的编辑判断，但不存在 Nobel 官方发布的“未获奖技术清单”；因此应表述为“未发现直接对应奖项”，而不是绝对历史命题。
4. **真实工业条件的代表性**：多数 operando 论文使用模型催化剂、微反应器、较低转化或薄样。工况相似不等于热质传递、颗粒成型和时空梯度等价。
5. **同一位点的结构—周转闭环**：已有同颗粒、单颗粒和多模态里程碑，但普遍缺少“原子/位点身份 + 电子/振动状态 + 单次产品形成”全部同位、同时、非侵入测得的证明。
6. **AI 反演的可识别性**：已有出色的图像/谱图恢复与闭环优化，却缺少跨仪器、跨实验室的盲测，尚不能把更漂亮的重构自动等同于唯一物理机制。
7. **20 年尺度预测**：受制于束流损伤、信号通量、工况兼容性和逆问题非唯一性，必须以“失败条件”约束，不能当作技术路线承诺。
