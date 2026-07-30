"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";

type PilotEvidence = {
  source_id: string;
  url?: string;
  supports?: string;
};

type PilotNode = {
  id: string;
  type: "method-concept" | "prize";
  label_zh?: string;
  label?: string;
  category?: string;
  year?: number;
  laureates?: string[];
  official_motivations?: string[];
  contribution_zh?: string;
  canonical_record?: string;
  evidence?: PilotEvidence[];
};

type PilotEdgeEvidence = {
  record: string;
  source_id: string;
};

type PilotEdge = {
  id: string;
  route_id: string;
  kind:
    | "curated-semantic"
    | "statistical-co-occurrence"
    | "editorial-hypothesis";
  source: string;
  target: string;
  claim_zh?: string;
  causal_warning_zh?: string;
  default_visible: boolean;
  evidence?: PilotEdgeEvidence[];
  metric?: {
    shared_tags?: string[];
  };
};

type PilotRoute = {
  id: string;
  title_zh: string;
  canonical_topic: {
    id: string;
    label: string;
    label_zh: string;
  };
  default_visible_node_ids: string[];
  node_ids: string[];
  edge_ids: string[];
  evidence_coverage: {
    representative_prizes_verified: number;
    representative_prizes_total: number;
    official_source_references: number;
    curated_edges_sourced: number;
    curated_edges_total: number;
    direct_cross_prize_bridges: number;
  };
};

export type MethodMigrationPilot = {
  routes: PilotRoute[];
  nodes: PilotNode[];
  edges: PilotEdge[];
};

type MethodMigrationExplorerProps = {
  data: MethodMigrationPilot;
  onOpenPrize: (id: string) => void;
  onSelectEdge: (id: string | null) => void;
  onSelectNode: (id: string) => void;
  onSelectRoute: (id: string) => void;
  selectedEdgeId: string | null;
  selectedNodeId: string;
  selectedRouteId: string;
};

type EdgePresentation =
  | "direct-official-bridge"
  | "curated-direction"
  | "curated-association";

type EdgeGeometry = {
  arrow: boolean;
  className: string;
  d: string;
  id: string;
  label: string;
};

type LayoutPosition = {
  x: number;
  y: number;
};

type DragState = {
  id: string;
  moved: boolean;
  offsetX: number;
  offsetY: number;
  pointerId: number;
  startX: number;
  startY: number;
};

type RouterPoint = {
  x: number;
  y: number;
};

type RouterRect = {
  bottom: number;
  left: number;
  right: number;
  top: number;
};

const CURVE_CLEARANCE = 12;
const CURVE_SAMPLE_COUNT = 28;
const CONCEPT_NODE_HEIGHT = 142;
const CONCEPT_NODE_WIDTH = 148;
const PRIZE_NODE_HEIGHT = 132;
const PRIZE_NODE_WIDTH = 184;

const edgePresentationById: Record<string, EdgePresentation> = {
  "r1-e1": "curated-association",
  "r1-e2": "direct-official-bridge",
  "r1-e3": "curated-direction",
  "r1-e4": "curated-direction",
  "r1-e5": "direct-official-bridge",
  "r2-e1": "curated-association",
  "r2-e2": "direct-official-bridge",
  "r2-e3": "curated-association",
  "r2-e4": "curated-association",
  "r2-e5": "curated-association",
  "r2-e6": "curated-association",
  "r2-e7": "curated-association",
  "r3-e1": "curated-association",
  "r3-e2": "curated-association",
  "r3-e3": "curated-association",
  "r3-e4": "curated-association",
  "r3-e5": "curated-association",
  "r3-e6": "curated-association",
  "r3-e7": "curated-direction",
  "r3-e8": "direct-official-bridge",
  "r4-e1": "curated-association",
  "r4-e2": "direct-official-bridge",
  "r4-e3": "direct-official-bridge",
  "r4-e4": "curated-association",
  "r4-e5": "curated-association",
  "r5-e1": "curated-association",
  "r5-e2": "curated-direction",
  "r5-e3": "direct-official-bridge",
  "r5-e4": "curated-association",
  "r5-e5": "curated-association",
  "r6-e1": "curated-association",
  "r6-e2": "direct-official-bridge",
  "r6-e3": "direct-official-bridge",
  "r7-e1": "curated-association",
  "r7-e2": "curated-association",
  "r7-e3": "curated-association",
  "r7-e4": "direct-official-bridge",
  "r8-e1": "curated-association",
  "r8-e2": "curated-association",
  "r8-e3": "direct-official-bridge",
  "r9-e1": "curated-association",
  "r9-e2": "curated-association",
  "r9-e3": "curated-association",
  "r9-e4": "curated-association",
  "r9-e5": "curated-direction",
  "r10-e1": "curated-association",
  "r10-e2": "curated-direction",
  "r10-e3": "curated-association",
  "r10-e4": "curated-association",
  "r10-e5": "curated-association",
  "r11-e1": "curated-association",
  "r11-e2": "direct-official-bridge",
  "r11-e3": "direct-official-bridge",
  "r11-e4": "direct-official-bridge",
  "r12-e1": "curated-association",
  "r12-e2": "curated-association",
  "r12-e3": "curated-association",
  "r12-e4": "curated-direction",
  "r12-e5": "curated-association",
  "r12-e6": "curated-association",
  "r13-e1": "curated-association",
  "r13-e2": "curated-association",
  "r13-e3": "curated-association",
  "r13-e4": "curated-association",
  "r13-e5": "curated-association",
  "r13-e6": "direct-official-bridge",
  "r13-e7": "direct-official-bridge",
  "r13-e8": "direct-official-bridge",
  "r13-e9": "curated-direction",
  "r14-e1": "curated-association",
  "r14-e2": "curated-association",
  "r14-e3": "direct-official-bridge",
  "r14-e4": "curated-association",
  "r15-e1": "curated-association",
  "r15-e2": "curated-association",
  "r15-e3": "curated-association",
  "r15-e4": "curated-direction",
  "r15-e5": "direct-official-bridge",
  "r15-e6": "direct-official-bridge",
  "r16-e1": "curated-association",
  "r16-e2": "curated-association",
  "r16-e3": "direct-official-bridge",
  "r16-e4": "direct-official-bridge",
  "r16-e5": "curated-association",
  "r16-e6": "curated-association",
  "r16-e7": "curated-association",
  "r17-e1": "curated-association",
  "r17-e2": "curated-association",
  "r17-e3": "curated-association",
  "r17-e4": "curated-association",
  "r17-e5": "direct-official-bridge",
  "r17-e6": "direct-official-bridge",
  "r17-e7": "curated-association",
  "r18-e1": "curated-association",
  "r18-e2": "curated-association",
  "r18-e3": "curated-association",
  "r18-e4": "curated-association",
  "r18-e5": "direct-official-bridge",
  "r18-e6": "curated-direction",
  "r18-e7": "curated-association",
  "r18-e8": "curated-association",
  "r19-e1": "curated-association",
  "r19-e2": "curated-association",
  "r19-e3": "curated-association",
  "r19-e4": "direct-official-bridge",
  "r19-e5": "direct-official-bridge",
  "r19-e6": "direct-official-bridge",
  "r19-e7": "direct-official-bridge",
  "r20-e1": "curated-association",
  "r20-e2": "curated-association",
  "r20-e3": "curated-association",
  "r20-e4": "curated-association",
  "r20-e5": "curated-association",
  "r20-e6": "direct-official-bridge",
  "r20-e7": "curated-association",
  "r20-e8": "curated-association",
  "r20-e9": "direct-official-bridge",
  "r20-e10": "direct-official-bridge",
  "r21-e1": "curated-association",
  "r21-e2": "curated-association",
  "r21-e3": "curated-association",
  "r21-e4": "direct-official-bridge",
  "r21-e5": "curated-association",
  "r21-e6": "curated-association",
  "r22-e1": "curated-association",
  "r22-e2": "curated-association",
  "r22-e3": "curated-association",
  "r22-e4": "direct-official-bridge",
  "r22-e5": "direct-official-bridge",
  "r22-e6": "direct-official-bridge",
  "r23-e1": "curated-association",
  "r23-e2": "curated-association",
  "r23-e3": "curated-association",
  "r23-e4": "curated-association",
  "r23-e5": "curated-association",
  "r23-e6": "curated-association",
};

const edgePresentationMeta = {
  "direct-official-bridge": {
    arrow: true,
    className: "direct",
    label: "官方直接桥接",
    note: "一份官方材料明确回顾并连接两端。",
  },
  "curated-direction": {
    arrow: true,
    className: "synthesis",
    label: "经审校的方向性综合",
    note: "箭头是阅读方向，不表示个人影响或必然传承。",
  },
  "curated-association": {
    arrow: false,
    className: "association",
    label: "方法应用 / 归属",
    note: "两端属于同一方法路径，不主张直接传承。",
  },
} satisfies Record<
  EdgePresentation,
  { arrow: boolean; className: string; label: string; note: string }
>;

const routeCopy: Record<
  string,
  { index: string; question: string; summary: string }
> = {
  "resonance-nmr-mri": {
    index: "01",
    question: "同一种共振，如何从核磁测量转成谱学工具与医学成像？",
    summary:
      "重点不是奖项年份相邻，而是方法回答的问题从“核具有什么性质”变成“分子是什么结构”与“人体内部在哪里”。",
  },
  "diffraction-to-structure-function": {
    index: "02",
    question: "当衍射成为结构工具，科学问题怎样从晶体走向生命功能？",
    summary:
      "这条路径更像方法扇出。除 1914 → 1915 外，不应把奖项排列读成连续师承。",
  },
  "microscopy-three-objects": {
    index: "03",
    question: "同叫“显微”，面对表面、细胞和分子时还是同一种方法吗？",
    summary:
      "样品条件、信号机制和观察对象共同决定“显微”的含义，获奖年份尤其不能代替发明顺序。",
  },
  "laser-measure-control": {
    index: "04",
    question: "同一束相干光，如何从可用光源变成测量尺，再变成操控原子与活细胞的工具？",
    summary:
      "1964 → 1981 → 2005 有连续的官方回溯；1997 原子冷却与 2018 光镊是从读出走向操控的应用分支，不画成单一师承。",
  },
  "dna-tools-to-ancient-genomes": {
    index: "05",
    question: "当 DNA 从可读、可扩增变成可从古样本恢复、甚至可定点改写时，真正改变的瓶颈是什么？",
    summary:
      "2022 官方材料明确连接 1993 PCR 与古 DNA，同时提醒读者：信号被放大以后，污染也会被放大；CRISPR 是改写分支，而非古基因组的下游。",
  },
  "photoelectric-ccd-cosmology": {
    index: "06",
    question: "一个基础光电规律，怎样变成能从微弱像素中发现宇宙加速的观测器官？",
    summary:
      "这条路线的主角不是年份，而是信号链：光子释放电子，CCD 把电子累积为像素，超新星巡天再从像素变化中测量宇宙尺度。",
  },
  "interferometry-to-gravitational-waves": {
    index: "07",
    question: "当间接证据已经很强，什么样的仪器与噪声控制才足以把理论对象直接变成信号？",
    summary:
      "1993 与 2017 有官方直接回溯；1907 只提示干涉精密测量这一共享原理。LIGO 的关键跃迁来自尺度、稳定性、隔振、材料和协作工程，而非一条简单的奖项传承。",
  },
  "haber-to-surface-chemistry": {
    index: "08",
    question: "一个工业过程已经能工作之后，怎样把“能合成”推进成“知道每一步为什么发生”？",
    summary:
      "1918 给出可用的合成氨工艺，2007 则以洁净表面、真空和多种测量拆解反应步骤。它展示工程成功如何生成更细的机制问题。",
  },
  "mass-spectrometry-fanout": {
    index: "09",
    question: "当一种分析仪器既支撑别人的发现，又因扩大可测对象而成为获奖方法，应该怎样画它的历史？",
    summary:
      "1934 与 1996 是质谱支撑的发现，2002 则奖励把质谱扩展到生物大分子的软解吸方法。Thomson 节点提醒读者：人物被方法史引用，不等于 1906 的获奖贡献就是质谱。",
  },
  "carbon-bond-toolbox": {
    index: "10",
    question: "构建碳骨架没有单一升级线：不同反应分别解决成环、双键定位、重组与选择性问题。",
    summary:
      "2010 官方材料把四项此前 Nobel 方法放进同一个碳—碳键工具箱；只有 Grignard 与钯交叉偶联被进一步比较了反应性、副产物和精度权衡。",
  },
  "superconducting-circuit-quantum": {
    index: "11",
    question: "怎样把只在微观世界显眼的量子规律，装进一个可接线、可调控、可反复测量的芯片电路？",
    summary:
      "BCS 给出集体量子态，Josephson 结提供可工程化的隧穿元件，Leggett 处理宏观自由度的量子动力学；2025 实验把三层基础汇入一个可读出的电路系统。",
  },
  "catalyst-choice-triangle": {
    index: "12",
    question: "面对同一个选择性合成问题，应该设计金属配体、进化一枚酶，还是换成小有机分子？",
    summary:
      "这不是升级线，而是方案空间：金属催化擅长可设计反应性，酶以复杂结构换取环境适应与选择性，有机催化则争取稳定、廉价和易规模化。",
  },
  "neutrino-deficit-to-oscillation": {
    index: "13",
    question: "当探测器长期少数到三分之二，是太阳模型错了、仪器漏了，还是粒子在途中变了身份？",
    summary:
      "关键迁移不是“探测器更大”，而是可区分量改变：从是否出现信号，到来向与行程，再到电子味通量和总通量的差分；异常因此变成中微子有质量的新物理。",
  },
  "click-to-bioorthogonal": {
    index: "14",
    question: "一条反应进入活细胞后，怎样同时足够快、足够选择性，又不扰动细胞自己的化学？",
    summary:
      "铜催化 click 在试管中可靠高效，但铜对生物有毒。Bertozzi 保留叠氮把手与快速选择性，改用环张力驱动无铜反应，把合成方法迁移成活细胞观察工具。",
  },
  "ion-channel-signal-to-structure": {
    index: "15",
    question: "已经知道神经膜上有钠、钾电流后，怎样缩小到一个通道的开关，再解释它为何只放行特定离子？",
    summary:
      "1963 解释整体膜电流，1991 测到一个通道的皮安级开关，2003 以原子结构显示选择性滤器。主线不是奖项接力，而是观察尺度从整体功能推进到单分子动力学与原子机制。",
  },
  "protein-structure-predict-design": {
    index: "16",
    question: "如果序列已经包含折叠信息，为什么结构预测仍难了五十年；反过来能否先指定结构，再找出会折成它的序列？",
    summary:
      "X 射线结构提供真实答案，Anfinsen 定义 sequence → structure 问题，AlphaFold2 解正向预测；Baker 的 Rosetta 则做 structure → sequence 的反向设计并用实验验收。正反问题互补，不是一条人名接力线。",
  },
  "membrane-gradient-energy-conversion": {
    index: "17",
    question: "同一个跨膜离子差，为什么既能携带神经信号，又能作为要花 ATP 维护或反过来制造 ATP 的能量库？",
    summary:
      "Hodgkin 看见兴奋时的离子通量，Skou 找到花 ATP 恢复梯度的泵；Mitchell 说明质子梯度储能，Boyer–Walker 展示分子转子怎样把回流转换成 ATP。同一变量连接信号与能量，但方向相反。",
  },
  "cold-atoms-ensemble-single-control": {
    index: "18",
    question: "把原子冷下来并困住之后，应该让许多原子共同显现量子态，还是隔离一个粒子进行可寻址控制？",
    summary:
      "1997 建立冷却与俘获平台，2001 叠加蒸发冷却得到宏观相干的 BEC；2012 则把控制对象缩到单离子或单光子。集合态与单粒子控制解决不同问题，不是一条精度排行榜。",
  },
  "genetic-information-structure-readout": {
    index: "19",
    question: "双螺旋说明信息怎样保存后，还必须看见哪些分子机器，才能解释 DNA 如何真正变成蛋白质？",
    summary:
      "1962 给出信息载体结构，2006 看见 RNA polymerase 把 DNA 转成 mRNA，2009 看见 ribosome 把 mRNA 翻成蛋白质。CCD 是结构测量的工具支撑，不是中心法则中的第四步。",
  },
  "cellular-logistics-address-dock-release": {
    index: "20",
    question: "知道蛋白会沿细胞内通路运输之后，怎样回答货物去哪、运输囊泡认哪一站，以及何时卸货？",
    summary:
      "Palade 画出分泌路径，Blobel 找到蛋白自身的地址标签；2013 再把囊泡运输拆成路线基因、目的膜对接与 Ca²⁺ 定时触发。地址、载具、站点和时钟是四种不同约束。",
  },
  "cellular-clearance-lysosome-proteasome-autophagy": {
    index: "21",
    question: "同样是清除废物，细胞何时标记一个蛋白，何时包裹一批货物，又把它们送到哪种降解机器？",
    summary:
      "lysosome 提供隔离的降解区室，泛素—proteasome 用分子标签选择单个蛋白，autophagy 用双膜包裹更大的货物并送入 lysosome。它们不是三代垃圾桶，而是不同选择尺度。",
  },
  "oxygen-use-reflex-cellular-switch": {
    index: "22",
    question: "氧既是代谢底物又是环境变量：细胞怎样使用它、机体怎样快速察觉它、基因又怎样按浓度切换？",
    summary:
      "Warburg 解释氧的酶学用途，Heymans 解释 carotid-body 呼吸反射，HIF–VHL 把氧依赖羟化和蛋白降解变成细胞级基因开关。2004 proteasome 是执行工具，不是第四种氧传感器。",
  },
  "small-rna-worm-rnai-microrna": {
    index: "23",
    question:
      "同样让基因沉默，外加双链 RNA 的强触发与内源 microRNA 的细调，为什么是两类实验问题？",
    summary:
      "C. elegans 提供可追踪的发育表型；RNAi 用双链 RNA 强制关闭匹配 mRNA，microRNA 则以内源短 RNA 微调多个目标。官方材料双向关联 2006 与 2024，但发现和获奖年份交错，因此跨奖项关系全部保持无箭头。",
  },
};

const nodeCopy: Record<
  string,
  { primary: string; role: string; secondary: string }
> = {
  "topic:spectroscopy-resonance": {
    primary: "光谱与共振",
    role: "方法概念",
    secondary: "Spectroscopy & Resonance",
  },
  "physics-1944": {
    primary: "核共振测量",
    role: "基础测量",
    secondary: "记录原子核的磁性质",
  },
  "physics-1952": {
    primary: "NMR",
    role: "通用方法",
    secondary: "核磁共振",
  },
  "physics-1966": {
    primary: "光学泵浦",
    role: "边界案例",
    secondary: "原子共振，不是 NMR 下游",
  },
  "chemistry-1991": {
    primary: "高分辨 NMR",
    role: "谱学方法",
    secondary: "Fourier、脉冲与多维谱",
  },
  "chemistry-2002": {
    primary: "蛋白质 NMR",
    role: "结构解析",
    secondary: "溶液中的三维结构",
  },
  "medicine-2003": {
    primary: "MRI",
    role: "医学应用",
    secondary: "磁共振成像",
  },
  "topic:diffraction-structural-analysis": {
    primary: "衍射与结构分析",
    role: "方法概念",
    secondary: "Diffraction & Structural Analysis",
  },
  "physics-1914": {
    primary: "X 射线衍射",
    role: "现象发现",
    secondary: "晶体对 X 射线的衍射",
  },
  "physics-1915": {
    primary: "晶体结构分析",
    role: "分析工具",
    secondary: "由衍射计算原子位置",
  },
  "chemistry-1936": {
    primary: "分子结构",
    role: "对象扩展",
    secondary: "气相分子的结构解析",
  },
  "chemistry-1962": {
    primary: "蛋白质晶体学",
    role: "生命结构",
    secondary: "复杂蛋白质的三维结构",
  },
  "medicine-1962": {
    primary: "DNA 结构",
    role: "信息结构",
    secondary: "结构与遗传信息转移",
  },
  "chemistry-1964": {
    primary: "复杂生化结构",
    role: "对象扩展",
    secondary: "青霉素与维生素 B12",
  },
  "medicine-1972": {
    primary: "抗体结构—功能",
    role: "待核验边界",
    secondary: "不公开为衍射下游",
  },
  "chemistry-2009": {
    primary: "核糖体结构",
    role: "结构解释功能",
    secondary: "蛋白质合成与抗生素",
  },
  "topic:microscopy": {
    primary: "显微技术",
    role: "方法概念",
    secondary: "Microscopy",
  },
  "chemistry-1925": {
    primary: "超显微镜",
    role: "颗粒观察",
    secondary: "普通显微镜以下的胶体颗粒",
  },
  "medicine-1974": {
    primary: "细胞超微结构",
    role: "细胞结构",
    secondary: "细胞器的结构与功能",
  },
  "chemistry-1982": {
    primary: "晶体学电子显微",
    role: "分子结构",
    secondary: "显微、衍射与重建",
  },
  "physics-1986": {
    primary: "电子显微 / STM",
    role: "仪器平台",
    secondary: "电子显微镜与扫描隧道显微镜",
  },
  "chemistry-2014": {
    primary: "超分辨荧光",
    role: "活细胞观察",
    secondary: "突破光学衍射极限",
  },
  "chemistry-2017": {
    primary: "冷冻电镜",
    role: "分子结构",
    secondary: "Cryo-EM",
  },
  "chemistry-2008": {
    primary: "GFP 荧光标记",
    role: "活细胞标记",
    secondary: "让细胞内蛋白可见",
  },
  "topic:precision-measurement": {
    primary: "精密测量",
    role: "方法概念",
    secondary: "Precision Measurement",
  },
  "physics-1964": {
    primary: "Maser / Laser",
    role: "可控光源",
    secondary: "相干微波与光",
  },
  "physics-1981": {
    primary: "激光光谱",
    role: "精密读出",
    secondary: "去多普勒与非线性光学",
  },
  "physics-1997": {
    primary: "激光冷却",
    role: "原子操控",
    secondary: "减速并囚禁原子",
  },
  "physics-2005": {
    primary: "光学频率梳",
    role: "精密标尺",
    secondary: "把光频率变成可数刻度",
  },
  "physics-2018": {
    primary: "光镊 / CPA",
    role: "操控与强场",
    secondary: "生命材料与超短脉冲",
  },
  "topic:molecular-genetic-tools": {
    primary: "分子与遗传工具",
    role: "方法概念",
    secondary: "Molecular & Genetic Tools",
  },
  "chemistry-1980": {
    primary: "DNA 测序",
    role: "读写基础",
    secondary: "碱基序列与重组 DNA",
  },
  "chemistry-1993": {
    primary: "PCR / 定点突变",
    role: "分子工具",
    secondary: "痕量扩增与定点改写",
  },
  "medicine-2022": {
    primary: "古基因组",
    role: "痕量样本",
    secondary: "污染控制与高通量测序",
  },
  "chemistry-2020": {
    primary: "CRISPR–Cas9",
    role: "基因编辑",
    secondary: "可编程遗传剪刀",
  },
  "topic:imaging": {
    primary: "成像技术",
    role: "方法概念",
    secondary: "Imaging",
  },
  "physics-1921": {
    primary: "光电效应",
    role: "物理机制",
    secondary: "光子能量转为电子信号",
  },
  "physics-2009": {
    primary: "CCD",
    role: "数字传感",
    secondary: "光学图像转为像素",
  },
  "physics-2011": {
    primary: "加速宇宙",
    role: "微弱观测",
    secondary: "远方 Ia 型超新星",
  },
  "topic:instrumentation-detection": {
    primary: "仪器与探测",
    role: "方法概念",
    secondary: "Instrumentation & Detection",
  },
  "physics-1907": {
    primary: "光学干涉仪",
    role: "精密测量",
    secondary: "把光程差变成条纹",
  },
  "physics-1993": {
    primary: "双脉冲星",
    role: "间接证据",
    secondary: "轨道衰减检验引力波",
  },
  "physics-2017": {
    primary: "LIGO",
    role: "直接探测",
    secondary: "激光干涉测量时空伸缩",
  },
  "topic:catalysis": {
    primary: "催化",
    role: "方法概念",
    secondary: "Catalysis",
  },
  "chemistry-1918": {
    primary: "合成氨",
    role: "工业工艺",
    secondary: "氮与氢在铁表面反应",
  },
  "chemistry-2007": {
    primary: "表面反应机理",
    role: "机制解析",
    secondary: "逐步解释催化过程",
  },
  "physics-1906": {
    primary: "J. J. Thomson",
    role: "历史边界",
    secondary: "1912 小分子分析；获奖非质谱",
  },
  "chemistry-1934": {
    primary: "氘",
    role: "质谱支撑的发现",
    secondary: "以质量差识别同位素",
  },
  "chemistry-1996": {
    primary: "富勒烯 C60",
    role: "质谱支撑的发现",
    secondary: "从碳簇信号发现碳笼",
  },
  "chemistry-2002-ms": {
    primary: "大分子质谱",
    role: "对象扩展",
    secondary: "ESI / 软激光解吸",
  },
  "topic:synthesis": {
    primary: "合成方法",
    role: "方法概念",
    secondary: "Synthesis",
  },
  "chemistry-1912": {
    primary: "Grignard",
    role: "高反应性偶联",
    secondary: "镁活化碳原子",
  },
  "chemistry-1950": {
    primary: "Diels–Alder",
    role: "六元环构建",
    secondary: "二烯与亲二烯体成环",
  },
  "chemistry-1979": {
    primary: "Wittig",
    role: "双键定位",
    secondary: "羰基转为碳—碳双键",
  },
  "chemistry-2005": {
    primary: "Metathesis",
    role: "双键重组",
    secondary: "交换烯烃配对",
  },
  "chemistry-2010": {
    primary: "钯交叉偶联",
    role: "温和精确",
    secondary: "Heck / Negishi / Suzuki",
  },
  "topic:quantum-physics": {
    primary: "超导量子电路",
    role: "方法概念",
    secondary: "Quantum circuits",
  },
  "physics-1972": {
    primary: "BCS / Cooper 对",
    role: "集体量子态",
    secondary: "超导的微观机制",
  },
  "physics-1973-josephson": {
    primary: "Josephson 结",
    role: "可工程元件",
    secondary: "隧穿超电流",
  },
  "physics-2003-leggett": {
    primary: "宏观量子理论",
    role: "理论桥梁",
    secondary: "Leggett / MQT",
  },
  "physics-2025": {
    primary: "量子电路实验",
    role: "芯片验证",
    secondary: "隧穿与离散能级",
  },
  "chemistry-2001": {
    primary: "手性金属催化",
    role: "金属 / 配体",
    secondary: "氢化与氧化",
  },
  "chemistry-2018-enzymes": {
    primary: "定向进化酶",
    role: "变异 / 筛选",
    secondary: "目标条件下优化",
  },
  "chemistry-2021": {
    primary: "有机催化",
    role: "小分子平台",
    secondary: "稳定、廉价、少重金属",
  },
  "physics-1958": {
    primary: "Cherenkov 光",
    role: "读出效应",
    secondary: "用光斑反推事件",
  },
  "physics-1995-reines": {
    primary: "首次探测",
    role: "存在性验证",
    secondary: "Reines / 反应堆",
  },
  "physics-2002-davis": {
    primary: "太阳少了",
    role: "放射化学计数",
    secondary: "Homestake / 长期亏缺",
  },
  "physics-2002-koshiba": {
    primary: "看见来向",
    role: "水 Cherenkov",
    secondary: "Kamiokande → Super-K",
  },
  "physics-2015": {
    primary: "振荡 / 质量",
    role: "异常解释",
    secondary: "Super-K + SNO",
  },
  "chemistry-2022-click": {
    primary: "Click chemistry",
    role: "模块拼接",
    secondary: "快、可靠、少副产物",
  },
  "chemistry-2022-bioorthogonal": {
    primary: "生物正交",
    role: "活细胞反应",
    secondary: "无铜、不扰动细胞",
  },
  "topic:cell-biology": {
    primary: "离子通道",
    role: "方法概念",
    secondary: "Ion channels",
  },
  "medicine-1963-hodgkin-huxley": {
    primary: "Na⁺ / K⁺ 膜电流",
    role: "整体功能",
    secondary: "动作电位",
  },
  "medicine-1991": {
    primary: "单通道记录",
    role: "Patch clamp",
    secondary: "pA 电流 / 开关",
  },
  "chemistry-2003-mackinnon": {
    primary: "选择性滤器",
    role: "原子结构",
    secondary: "K⁺ 通过，Na⁺ 被拒",
  },
  "topic:computation-ai": {
    primary: "蛋白质计算",
    role: "方法概念",
    secondary: "Computation & AI",
  },
  "chemistry-1972-anfinsen": {
    primary: "序列决定折叠",
    role: "问题定义",
    secondary: "sequence → structure",
  },
  "chemistry-2024-prediction": {
    primary: "AlphaFold2",
    role: "结构预测",
    secondary: "sequence → structure",
  },
  "chemistry-2024-design": {
    primary: "Rosetta / de novo",
    role: "反向设计",
    secondary: "structure → sequence",
  },
  "topic:biochemistry-molecular-biology": {
    primary: "膜能量转换",
    role: "方法概念",
    secondary: "Ion gradients & ATP",
  },
  "medicine-1963-hodgkin": {
    primary: "Na⁺ / K⁺ 通量",
    role: "神经信号",
    secondary: "兴奋后梯度待恢复",
  },
  "chemistry-1978": {
    primary: "化学渗透势",
    role: "能量理论",
    secondary: "H⁺ gradient → ATP",
  },
  "chemistry-1997-skou": {
    primary: "Na⁺/K⁺-ATPase",
    role: "主动泵",
    secondary: "ATP → gradient",
  },
  "chemistry-1997-atp-synthase": {
    primary: "F₀F₁-ATP synthase",
    role: "旋转合成",
    secondary: "gradient → ATP",
  },
  "physics-2001": {
    primary: "BEC / 原子激光",
    role: "集体现象",
    secondary: "many atoms / one wave",
  },
  "physics-2012-wineland": {
    primary: "单离子控制",
    role: "物质量子比特",
    secondary: "trap ion / laser pulses",
  },
  "physics-2012-haroche": {
    primary: "单光子控制",
    role: "腔量子电动力学",
    secondary: "trap photon / probe atoms",
  },
  "chemistry-2006": {
    primary: "RNA polymerase II",
    role: "转录机器",
    secondary: "DNA → mRNA",
  },
  "medicine-1974-palade": {
    primary: "分泌通路",
    role: "结构地图",
    secondary: "ER → Golgi → vesicle",
  },
  "medicine-1999": {
    primary: "蛋白地址标签",
    role: "货物定位",
    secondary: "signal sequence",
  },
  "medicine-2013-schekman": {
    primary: "运输基因",
    role: "路线控制",
    secondary: "SEC genes",
  },
  "medicine-2013-rothman": {
    primary: "对接与融合",
    role: "目的地匹配",
    secondary: "zipper-like pairing",
  },
  "medicine-2013-sudhof": {
    primary: "Ca²⁺ 定时释放",
    role: "触发控制",
    secondary: "release on command",
  },
  "medicine-1974-duve": {
    primary: "溶酶体",
    role: "降解区室",
    secondary: "acid hydrolases",
  },
  "chemistry-2004": {
    primary: "泛素标签",
    role: "选择性清除",
    secondary: "E1 / E2 / E3 → proteasome",
  },
  "medicine-2016": {
    primary: "自噬",
    role: "批量回收",
    secondary: "autophagosome → lysosome",
  },
  "topic:physiology-metabolism": {
    primary: "生理与代谢",
    role: "方法概念",
    secondary: "Physiology & Metabolism",
  },
  "medicine-1931": {
    primary: "呼吸酶",
    role: "氧的利用",
    secondary: "O₂ consumption",
  },
  "medicine-1938": {
    primary: "颈动脉体",
    role: "全身反射",
    secondary: "blood O₂ → breathing",
  },
  "medicine-2019": {
    primary: "HIF–VHL",
    role: "细胞氧开关",
    secondary: "hydroxylation → degradation",
  },
  "topic:genetics-genomics": {
    primary: "遗传学与基因组学",
    role: "方法概念",
    secondary: "Genetics & Genomics",
  },
  "medicine-2002": {
    primary: "C. elegans 发育",
    role: "模型系统",
    secondary: "cell lineage / timing",
  },
  "medicine-2006": {
    primary: "RNAi",
    role: "触发式沉默",
    secondary: "dsRNA → mRNA loss",
  },
  "medicine-2024": {
    primary: "microRNA",
    role: "内源网络微调",
    secondary: "one-to-many regulation",
  },
};

const routeLayout: Record<string, Record<string, [number, number, number]>> = {
  "resonance-nmr-mri": {
    "topic:spectroscopy-resonance": [1, 2, 1],
    "physics-1944": [2, 1, 2],
    "physics-1952": [3, 2, 3],
    "physics-1966": [3, 3, 4],
    "chemistry-1991": [4, 1, 5],
    "chemistry-2002": [5, 2, 6],
    "medicine-2003": [4.2, 3, 7],
  },
  "diffraction-to-structure-function": {
    "topic:diffraction-structural-analysis": [1, 2, 1],
    "physics-1914": [3.55, 1, 2],
    "physics-1915": [4.85, 1, 3],
    "chemistry-1936": [2.25, 2, 4],
    "chemistry-1962": [2.25, 1, 5],
    "medicine-1962": [3.55, 2, 6],
    "chemistry-1964": [2.25, 3, 7],
    "chemistry-2009": [3.55, 3, 8],
  },
  "microscopy-three-objects": {
    "topic:microscopy": [1, 2, 1],
    "chemistry-1925": [1, 1, 2],
    "physics-1986": [3, 1, 3],
    "medicine-1974": [5, 1, 4],
    "chemistry-2008": [3, 2, 5],
    "chemistry-2014": [5, 2, 6],
    "chemistry-1982": [2, 3, 7],
    "chemistry-2017": [5, 3, 8],
  },
  "laser-measure-control": {
    "topic:precision-measurement": [1, 2, 1],
    "physics-1964": [1, 1, 2],
    "physics-1981": [3, 1, 3],
    "physics-2005": [5, 1, 4],
    "physics-1997": [3, 3, 5],
    "physics-2018": [5, 3, 6],
  },
  "dna-tools-to-ancient-genomes": {
    "topic:molecular-genetic-tools": [1, 2, 1],
    "chemistry-1980": [2.2, 1, 2],
    "chemistry-1993": [3.55, 1, 3],
    "medicine-2022": [4.9, 1, 4],
    "chemistry-2020": [3.55, 3, 5],
  },
  "photoelectric-ccd-cosmology": {
    "topic:imaging": [1, 2, 1],
    "physics-1921": [1.6, 1, 2],
    "physics-2009": [3.2, 1, 3],
    "physics-2011": [4.8, 1, 4],
  },
  "interferometry-to-gravitational-waves": {
    "topic:instrumentation-detection": [1, 2, 1],
    "physics-1907": [1.6, 1, 2],
    "physics-1993": [3.2, 2.7, 3],
    "physics-2017": [4.8, 1, 4],
  },
  "haber-to-surface-chemistry": {
    "topic:catalysis": [1, 2, 1],
    "chemistry-1918": [2.4, 1, 2],
    "chemistry-2007": [4.6, 1, 3],
  },
  "mass-spectrometry-fanout": {
    "topic:instrumentation-detection": [1, 2, 1],
    "physics-1906": [1.5, 1, 2],
    "chemistry-1934": [3.5, 1, 3],
    "chemistry-1996": [2.2, 3, 4],
    "chemistry-2002-ms": [4.4, 3, 5],
  },
  "carbon-bond-toolbox": {
    "topic:synthesis": [1, 2, 1],
    "chemistry-1912": [1.6, 1, 2],
    "chemistry-1950": [3.8, 1, 3],
    "chemistry-1979": [1.6, 3, 4],
    "chemistry-2005": [3.8, 3, 5],
    "chemistry-2010": [3.2, 2, 6],
  },
  "superconducting-circuit-quantum": {
    "topic:quantum-physics": [1, 2, 1],
    "physics-1972": [1.5, 1, 2],
    "physics-1973-josephson": [3.3, 1, 3],
    "physics-2003-leggett": [3.3, 3, 4],
    "physics-2025": [4.8, 2, 5],
  },
  "catalyst-choice-triangle": {
    "topic:catalysis": [1, 2, 1],
    "chemistry-2001": [1.7, 1, 2],
    "chemistry-2018-enzymes": [3.3, 3, 3],
    "chemistry-2021": [4.8, 1.5, 4],
  },
  "neutrino-deficit-to-oscillation": {
    "topic:instrumentation-detection": [1, 2, 1],
    "physics-1958": [1.4, 1, 2],
    "physics-1995-reines": [2.8, 1, 3],
    "physics-2002-davis": [2.2, 3, 4],
    "physics-2002-koshiba": [3.8, 3, 5],
    "physics-2015": [4.8, 1.8, 6],
  },
  "click-to-bioorthogonal": {
    "topic:synthesis": [1, 2, 1],
    "chemistry-2001": [1.6, 1, 2],
    "chemistry-2022-click": [3.2, 1, 3],
    "chemistry-2022-bioorthogonal": [4.8, 2.5, 4],
  },
  "ion-channel-signal-to-structure": {
    "topic:cell-biology": [1, 2, 1],
    "medicine-1963-hodgkin-huxley": [1.6, 1, 2],
    "medicine-1991": [3.2, 1, 3],
    "chemistry-2003-mackinnon": [4.8, 2, 4],
  },
  "protein-structure-predict-design": {
    "topic:computation-ai": [1, 2, 1],
    "chemistry-1962": [1.5, 1, 2],
    "chemistry-1972-anfinsen": [1.7, 3, 3],
    "chemistry-2024-prediction": [3.4, 1, 4],
    "chemistry-2024-design": [4.8, 2.5, 5],
  },
  "membrane-gradient-energy-conversion": {
    "topic:biochemistry-molecular-biology": [1, 2, 1],
    "medicine-1963-hodgkin": [1.5, 1, 2],
    "chemistry-1978": [1.7, 3, 3],
    "chemistry-1997-skou": [3.5, 1, 4],
    "chemistry-1997-atp-synthase": [4.8, 2.5, 5],
  },
  "cold-atoms-ensemble-single-control": {
    "topic:quantum-physics": [1, 2, 1],
    "physics-1997": [1.5, 1, 2],
    "physics-2001": [3.2, 1, 3],
    "physics-2012-wineland": [4.8, 1.2, 4],
    "physics-2012-haroche": [4.8, 3, 5],
  },
  "genetic-information-structure-readout": {
    "topic:biochemistry-molecular-biology": [1, 2, 1],
    "medicine-1962": [1.5, 1, 2],
    "chemistry-2006": [3.2, 1, 3],
    "chemistry-2009": [4.8, 2, 4],
    "physics-2009": [3.2, 3, 5],
  },
  "cellular-logistics-address-dock-release": {
    "topic:cell-biology": [1, 2, 1],
    "medicine-1974-palade": [1.4, 1, 2],
    "medicine-1999": [2.8, 1, 3],
    "medicine-2013-schekman": [4.5, 0.8, 4],
    "medicine-2013-rothman": [4.8, 2, 5],
    "medicine-2013-sudhof": [4.5, 3.2, 6],
  },
  "cellular-clearance-lysosome-proteasome-autophagy": {
    "topic:cell-biology": [1, 2, 1],
    "medicine-1974-duve": [1.6, 1, 2],
    "chemistry-2004": [3.2, 1, 3],
    "medicine-2016": [4.8, 2.2, 4],
  },
  "oxygen-use-reflex-cellular-switch": {
    "topic:physiology-metabolism": [1, 2, 1],
    "medicine-1931": [1.5, 1, 2],
    "medicine-1938": [3.2, 1, 3],
    "chemistry-2004": [3.2, 3, 4],
    "medicine-2019": [4.8, 2, 5],
  },
  "small-rna-worm-rnai-microrna": {
    "topic:genetics-genomics": [1, 2, 1],
    "medicine-2002": [1.6, 1, 2],
    "medicine-2006": [3.2, 3, 3],
    "medicine-2024": [4.8, 1.5, 4],
  },
};

const categoryLabels: Record<string, string> = {
  chemistry: "化学奖",
  medicine: "生理学或医学奖",
  physics: "物理学奖",
};

function otherEndpoint(edge: PilotEdge, nodeId: string) {
  return edge.source === nodeId ? edge.target : edge.source;
}

function prizeId(node: PilotNode) {
  return node.type === "prize" && node.category && node.year
    ? `${node.category}/${node.year}`
    : null;
}

function presentationFor(edge: PilotEdge) {
  const id = edgePresentationById[edge.id];
  return id ? { id, ...edgePresentationMeta[id] } : null;
}

function graphPresentationFor(edge: PilotEdge) {
  if (edge.kind === "statistical-co-occurrence") {
    return {
      arrow: false,
      className: "statistical",
      label: "统计关联 · 非因果",
      note: edge.causal_warning_zh ?? "仅表示记录字段共现，不主张因果关系。",
    };
  }
  return presentationFor(edge);
}

function nodeMeta(node: PilotNode) {
  if (node.type === "method-concept") return "方法概念";
  return `${node.year} · ${categoryLabels[node.category ?? ""] ?? node.category}`;
}

function fallbackNodeCopy(node: PilotNode) {
  return {
    primary:
      nodeCopy[node.id]?.primary ??
      node.label_zh ??
      node.laureates?.join(" / ") ??
      node.id,
    role: nodeCopy[node.id]?.role ?? (node.type === "prize" ? "诺奖里程碑" : "方法概念"),
    secondary:
      nodeCopy[node.id]?.secondary ??
      node.label ??
      node.contribution_zh ??
      "",
  };
}

function pointInsideRect(point: RouterPoint, rect: RouterRect) {
  return (
    point.x > rect.left &&
    point.x < rect.right &&
    point.y > rect.top &&
    point.y < rect.bottom
  );
}

function rectCenter(rect: RouterRect): RouterPoint {
  return {
    x: (rect.left + rect.right) / 2,
    y: (rect.top + rect.bottom) / 2,
  };
}

function perimeterPort(
  rect: RouterRect,
  toward: RouterPoint,
  offset: number,
) {
  const center = rectCenter(rect);
  const dx = toward.x - center.x;
  const dy = toward.y - center.y;
  if (dx === 0 && dy === 0) return center;
  const halfWidth = (rect.right - rect.left) / 2;
  const halfHeight = (rect.bottom - rect.top) / 2;
  const scale = 1 / Math.max(Math.abs(dx) / halfWidth, Math.abs(dy) / halfHeight);
  const port = {
    x: center.x + dx * scale,
    y: center.y + dy * scale,
  };

  if (Math.abs(port.x - rect.left) < 0.5 || Math.abs(port.x - rect.right) < 0.5) {
    port.y = Math.max(rect.top + 14, Math.min(rect.bottom - 14, port.y + offset));
  } else {
    port.x = Math.max(rect.left + 14, Math.min(rect.right - 14, port.x + offset));
  }
  return port;
}

function sampleQuadratic(
  start: RouterPoint,
  control: RouterPoint,
  end: RouterPoint,
) {
  return Array.from({ length: CURVE_SAMPLE_COUNT + 1 }, (_, index) => {
    const t = index / CURVE_SAMPLE_COUNT;
    const inverse = 1 - t;
    return {
      x:
        inverse * inverse * start.x +
        2 * inverse * t * control.x +
        t * t * end.x,
      y:
        inverse * inverse * start.y +
        2 * inverse * t * control.y +
        t * t * end.y,
    };
  });
}

function relaxedCurveRoute({
  bounds,
  edgeIndex,
  endOffset,
  obstacles,
  previousRoutes,
  source,
  startOffset,
  target,
}: {
  bounds: { height: number; width: number };
  edgeIndex: number;
  endOffset: number;
  obstacles: RouterRect[];
  previousRoutes: RouterPoint[][];
  source: RouterRect;
  startOffset: number;
  target: RouterRect;
}) {
  const sourceCenter = rectCenter(source);
  const targetCenter = rectCenter(target);
  const dx = targetCenter.x - sourceCenter.x;
  const dy = targetCenter.y - sourceCenter.y;
  const length = Math.max(1, Math.hypot(dx, dy));
  const normal = { x: -dy / length, y: dx / length };
  const preferred = (edgeIndex % 2 === 0 ? 1 : -1) * 14;
  const bends = [
    preferred,
    0,
    preferred + 42,
    preferred - 42,
    preferred + 84,
    preferred - 84,
    preferred + 132,
    preferred - 132,
    preferred + 190,
    preferred - 190,
    preferred + 250,
    preferred - 250,
  ];
  let best:
    | { control: RouterPoint; end: RouterPoint; samples: RouterPoint[]; score: number; start: RouterPoint }
    | undefined;

  for (const bend of bends) {
    const control = {
      x: Math.max(
        CURVE_CLEARANCE,
        Math.min(
          bounds.width - CURVE_CLEARANCE,
          (sourceCenter.x + targetCenter.x) / 2 + normal.x * bend,
        ),
      ),
      y: Math.max(
        CURVE_CLEARANCE,
        Math.min(
          bounds.height - CURVE_CLEARANCE,
          (sourceCenter.y + targetCenter.y) / 2 + normal.y * bend,
        ),
      ),
    };
    const start = perimeterPort(source, control, startOffset);
    const end = perimeterPort(target, control, endOffset);
    const samples = sampleQuadratic(start, control, end);
    const obstacleHits = samples.reduce(
      (total, point) =>
        total +
        obstacles.filter((obstacle) => pointInsideRect(point, obstacle)).length,
      0,
    );
    const overlapHits = samples.reduce(
      (total, point) =>
        total +
        previousRoutes.filter((route) =>
          route.some(
            (other) => Math.hypot(point.x - other.x, point.y - other.y) < 10,
          ),
        ).length,
      0,
    );
    const score =
      obstacleHits * 100_000 +
      overlapHits * 140 +
      Math.abs(bend - preferred) * 0.2;

    if (!best || score < best.score) {
      best = { control, end, samples, score, start };
    }
  }

  return {
    d: `M ${best!.start.x} ${best!.start.y} Q ${best!.control.x} ${best!.control.y} ${best!.end.x} ${best!.end.y}`,
    samples: best!.samples,
  };
}

function initialLayout(
  routeId: string,
  nodeIds: string[],
  bounds: { height: number; width: number },
) {
  const horizontalPadding = Math.min(
    Math.max(PRIZE_NODE_WIDTH / 2 + 18, bounds.width * 0.09),
    bounds.width / 3,
  );
  const verticalPadding =
    Math.max(CONCEPT_NODE_HEIGHT, PRIZE_NODE_HEIGHT) / 2 + 26;
  const usableWidth = Math.max(1, bounds.width - horizontalPadding * 2);
  const usableHeight = Math.max(1, bounds.height - verticalPadding * 2);

  return Object.fromEntries(
    nodeIds.map((id, index) => {
      const [column, row] = routeLayout[routeId]?.[id] ?? [
        (index % 5) + 1,
        Math.floor(index / 5) + 1,
      ];
      return [
        id,
        {
          x: horizontalPadding + ((column - 1) / 4) * usableWidth,
          y: verticalPadding + ((row - 1) / 2) * usableHeight,
        },
      ];
    }),
  ) satisfies Record<string, LayoutPosition>;
}

export function MethodMigrationExplorer({
  data,
  onOpenPrize,
  onSelectEdge,
  onSelectNode,
  onSelectRoute,
  selectedEdgeId,
  selectedNodeId,
  selectedRouteId,
}: MethodMigrationExplorerProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef<string | null>(null);
  const [edgeGeometry, setEdgeGeometry] = useState<EdgeGeometry[]>([]);
  const [canvasSize, setCanvasSize] = useState({ height: 680, width: 900 });
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [layoutState, setLayoutState] = useState<{
    key: string;
    positions: Record<string, LayoutPosition>;
  }>({ key: "", positions: {} });
  const [layoutVersion, setLayoutVersion] = useState(0);

  const model = useMemo(() => {
    const routeById = new Map(data.routes.map((route) => [route.id, route]));
    const nodeById = new Map(data.nodes.map((node) => [node.id, node]));
    const edgeById = new Map(data.edges.map((edge) => [edge.id, edge]));
    const officialEvidence = new Map<string, PilotEvidence>();

    for (const node of data.nodes) {
      for (const evidence of node.evidence ?? []) {
        if (node.canonical_record) {
          officialEvidence.set(
            `${node.canonical_record}#${evidence.source_id}`,
            evidence,
          );
        }
      }
    }

    return { edgeById, nodeById, officialEvidence, routeById };
  }, [data]);

  const route = model.routeById.get(selectedRouteId) ?? data.routes[0];
  const routeEdges = useMemo(
    () =>
      route.edge_ids
        .map((id) => model.edgeById.get(id))
        .filter((edge): edge is PilotEdge => Boolean(edge)),
    [model.edgeById, route.edge_ids],
  );
  const publicRouteEdges = useMemo(
    () =>
      routeEdges.filter((edge) => edge.kind !== "editorial-hypothesis"),
    [routeEdges],
  );
  const publicNodeSet = useMemo(
    () =>
      new Set(
        publicRouteEdges.flatMap((edge) => [edge.source, edge.target]),
      ),
    [publicRouteEdges],
  );
  const requestedNode = model.nodeById.get(selectedNodeId);
  const selectedNode =
    (requestedNode && publicNodeSet.has(requestedNode.id)
      ? requestedNode
      : model.nodeById.get(`topic:${route.canonical_topic.id}`))!;
  const oneHopEdges = useMemo(
    () =>
      publicRouteEdges.filter(
        (edge) =>
          edge.source === selectedNode.id || edge.target === selectedNode.id,
      ),
    [publicRouteEdges, selectedNode.id],
  );
  const curatedOneHop = useMemo(
    () => oneHopEdges.filter((edge) => edge.kind === "curated-semantic"),
    [oneHopEdges],
  );
  const statisticalOneHop = useMemo(
    () =>
      oneHopEdges.filter(
        (edge) => edge.kind === "statistical-co-occurrence",
      ),
    [oneHopEdges],
  );

  const visibleNodeIds = useMemo(() => {
    return route.node_ids.filter((id) => publicNodeSet.has(id));
  }, [publicNodeSet, route.node_ids]);

  const visibleNodeSet = useMemo(
    () => new Set(visibleNodeIds),
    [visibleNodeIds],
  );
  const graphEdges = useMemo(
    () =>
      publicRouteEdges.filter(
        (edge) =>
          visibleNodeSet.has(edge.source) &&
          visibleNodeSet.has(edge.target),
      ),
    [publicRouteEdges, visibleNodeSet],
  );
  const layoutKey = `${route.id}:${Math.round(canvasSize.width)}:${Math.round(
    canvasSize.height,
  )}:${layoutVersion}`;
  const basePositions = useMemo(
    () => initialLayout(route.id, visibleNodeIds, canvasSize),
    [canvasSize, route.id, visibleNodeIds],
  );
  const layoutPositions =
    layoutState.key === layoutKey ? layoutState.positions : basePositions;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const measure = () => {
      const surface = canvas.getBoundingClientRect();
      setCanvasSize((current) =>
        current.width === surface.width && current.height === surface.height
          ? current
          : { height: surface.height, width: surface.width },
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(canvas);
    measure();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const frame = window.requestAnimationFrame(() => {
      const surface = canvas.getBoundingClientRect();
      const nodeBoxes = new Map<string, RouterRect>();

      for (const id of visibleNodeIds) {
        const element = canvas.querySelector<HTMLElement>(
          `[data-mm-node="${id}"]`,
        );
        if (!element) continue;
        const box = element.getBoundingClientRect();
        nodeBoxes.set(id, {
          bottom: box.bottom - surface.top,
          left: box.left - surface.left,
          right: box.right - surface.left,
          top: box.top - surface.top,
        });
      }

      const incidentEdges = new Map<string, string[]>();
      for (const edge of graphEdges) {
        incidentEdges.set(edge.source, [
          ...(incidentEdges.get(edge.source) ?? []),
          edge.id,
        ]);
        incidentEdges.set(edge.target, [
          ...(incidentEdges.get(edge.target) ?? []),
          edge.id,
        ]);
      }
      const portOffset = (nodeId: string, edgeId: string) => {
        const edges = incidentEdges.get(nodeId) ?? [];
        return (edges.indexOf(edgeId) - (edges.length - 1) / 2) * 9;
      };
      const previousRoutes: RouterPoint[][] = [];
      const next = graphEdges
        .map((edge, index) => {
          const source = nodeBoxes.get(edge.source);
          const target = nodeBoxes.get(edge.target);
          const presentation = graphPresentationFor(edge);
          if (!source || !target || !presentation) return null;
          const obstacles = [...nodeBoxes.entries()]
            .filter(
              ([nodeId]) => nodeId !== edge.source && nodeId !== edge.target,
            )
            .map(([, rect]) => ({
              bottom: Math.min(
                surface.height,
                rect.bottom + CURVE_CLEARANCE,
              ),
              left: Math.max(0, rect.left - CURVE_CLEARANCE),
              right: Math.min(
                surface.width,
                rect.right + CURVE_CLEARANCE,
              ),
              top: Math.max(0, rect.top - CURVE_CLEARANCE),
            }));
          const route = relaxedCurveRoute({
            bounds: { height: surface.height, width: surface.width },
            edgeIndex: index,
            endOffset: portOffset(edge.target, edge.id),
            obstacles,
            previousRoutes,
            source,
            startOffset: portOffset(edge.source, edge.id),
            target,
          });
          previousRoutes.push(route.samples);

          return {
            arrow: presentation.arrow,
            className: presentation.className,
            d: route.d,
            id: edge.id,
            label: presentation.label,
          };
        })
        .filter((item): item is EdgeGeometry => Boolean(item));
      setEdgeGeometry(next);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [
    canvasSize,
    graphEdges,
    layoutPositions,
    visibleNodeIds,
  ]);

  const selectedEdge = selectedEdgeId
    ? model.edgeById.get(selectedEdgeId)
    : undefined;
  const selectedEdgePresentation =
    selectedEdge?.kind === "curated-semantic"
      ? presentationFor(selectedEdge)
      : null;
  const selectedEdgeEvidence =
    selectedEdge?.evidence?.map((evidence) => ({
      ...evidence,
      official: model.officialEvidence.get(
        `${evidence.record}#${evidence.source_id}`,
      ),
    })) ?? [];
  const selectedCopy = fallbackNodeCopy(selectedNode);
  const selectedPrizeId = prizeId(selectedNode);

  const focusNode = (id: string) => {
    onSelectEdge(null);
    onSelectNode(id);
  };

  const handleNodeClick = (id: string) => {
    if (suppressClickRef.current === id) {
      suppressClickRef.current = null;
      return;
    }
    suppressClickRef.current = null;
    focusNode(id);
  };

  const handlePointerDown = (
    event: ReactPointerEvent<HTMLElement>,
    id: string,
  ) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    suppressClickRef.current = null;
    const position = layoutPositions[id];
    const canvas = canvasRef.current;
    if (!position || !canvas) return;
    const surface = canvas.getBoundingClientRect();
    dragRef.current = {
      id,
      moved: false,
      offsetX: event.clientX - surface.left - position.x,
      offsetY: event.clientY - surface.top - position.y,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    const canvas = canvasRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !canvas) return;

    if (
      !drag.moved &&
      Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 5
    ) {
      return;
    }

    const draggedNode = model.nodeById.get(drag.id);
    if (!draggedNode) return;

    if (!drag.moved) {
      drag.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDraggingNodeId(drag.id);
    }

    event.preventDefault();
    const surface = canvas.getBoundingClientRect();
    const concept = draggedNode.type === "method-concept";
    const halfWidth =
      (concept ? CONCEPT_NODE_WIDTH : PRIZE_NODE_WIDTH) / 2 + 16;
    const halfHeight =
      (concept ? CONCEPT_NODE_HEIGHT : PRIZE_NODE_HEIGHT) / 2 + 16;
    const x = Math.max(
      halfWidth,
      Math.min(
        surface.width - halfWidth,
        event.clientX - surface.left - drag.offsetX,
      ),
    );
    const y = Math.max(
      halfHeight,
      Math.min(
        surface.height - halfHeight,
        event.clientY - surface.top - drag.offsetY,
      ),
    );
    setLayoutState((current) => ({
      key: layoutKey,
      positions: {
        ...(current.key === layoutKey ? current.positions : basePositions),
        [drag.id]: { x, y },
      },
    }));
  };

  const finishPointerInteraction = (
    event: ReactPointerEvent<HTMLElement>,
    suppressClick: boolean,
  ) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current = null;
    if (!drag.moved) return;

    if (suppressClick) {
      suppressClickRef.current = drag.id;
    }
    setDraggingNodeId(null);
  };

  const resetLayout = () => {
    dragRef.current = null;
    setDraggingNodeId(null);
    setLayoutVersion((version) => version + 1);
  };

  const selectRoute = (id: string) => {
    dragRef.current = null;
    setDraggingNodeId(null);
    onSelectRoute(id);
  };

  return (
    <section className="method-migration-view" aria-labelledby="method-migration-title">
      <div className="view-heading method-migration-heading">
        <div>
          <span className="section-kicker">Method migration · evidence first</span>
          <h2 id="method-migration-title">方法如何迁移，问题如何改变</h2>
        </div>
        <p>
          主图显示全部公开结构；统计关联以非因果线型区分，待验证假设不公开。
        </p>
      </div>

      <nav className="method-route-tabs" aria-label="方法迁移路径">
        {data.routes.map((item) => {
          const active = item.id === route.id;
          const copy = routeCopy[item.id];
          return (
            <button
              aria-current={active ? "page" : undefined}
              className={active ? "active" : ""}
              key={item.id}
              onClick={() => selectRoute(item.id)}
              type="button"
            >
              <small>{copy.index}</small>
              <strong>{item.canonical_topic.label_zh}</strong>
              <span>{item.evidence_coverage.direct_cross_prize_bridges} 条直接桥接</span>
            </button>
          );
        })}
      </nav>

      <div className="method-route-intro">
        <div>
          <span className="section-kicker">
            Current route / {routeCopy[route.id].index}
          </span>
          <h3>{route.title_zh}</h3>
          <p>{routeCopy[route.id].question}</p>
        </div>
        <dl aria-label="当前路径证据覆盖">
          <div>
            <dt>代表奖项</dt>
            <dd>
              {route.evidence_coverage.representative_prizes_verified}/
              {route.evidence_coverage.representative_prizes_total}
            </dd>
          </div>
          <div>
            <dt>官方来源</dt>
            <dd>{route.evidence_coverage.official_source_references}</dd>
          </div>
          <div>
            <dt>经审校关系</dt>
            <dd>
              {route.evidence_coverage.curated_edges_sourced}/
              {route.evidence_coverage.curated_edges_total}
            </dd>
          </div>
        </dl>
      </div>

      <div className="method-workspace">
        <article className="method-graph-card">
          <div className="method-graph-tools">
            <div className="method-legend" aria-label="关系线型图例">
              <span><i className="direct" />官方直接桥接</span>
              <span><i className="synthesis" />方向性综合</span>
              <span><i className="association" />应用 / 归属</span>
              <span><i className="statistical" />统计关联 · 非因果</span>
            </div>
            <span>
              {visibleNodeIds.length} 个公开节点 · {graphEdges.length} 条公开关系
            </span>
          </div>

          <div className="method-graph-surface" ref={canvasRef}>
            <svg
              aria-hidden="true"
              className="method-edge-layer"
              viewBox={`0 0 ${canvasSize.width} ${canvasSize.height}`}
            >
              <defs>
                <marker
                  id="method-arrow-direct"
                  markerHeight="8"
                  markerWidth="8"
                  orient="auto"
                  refX="7"
                  refY="4"
                >
                  <path d="M 0 0 L 8 4 L 0 8 z" />
                </marker>
                <marker
                  id="method-arrow-synthesis"
                  markerHeight="8"
                  markerWidth="8"
                  orient="auto"
                  refX="7"
                  refY="4"
                >
                  <path d="M 0 0 L 8 4 L 0 8 z" />
                </marker>
              </defs>
              {edgeGeometry.map((edge) => (
                <g className={`method-edge ${edge.className}`} key={edge.id}>
                  <title>{edge.label}</title>
                  <path
                    d={edge.d}
                    markerEnd={
                      edge.arrow
                        ? `url(#method-arrow-${edge.className})`
                        : undefined
                    }
                  />
                </g>
              ))}
            </svg>

            <div className="method-node-layer">
              {visibleNodeIds.map((id) => {
                const node = model.nodeById.get(id);
                if (!node) return null;
                const copy = fallbackNodeCopy(node);
                const [column, row, mobileOrder] =
                  routeLayout[route.id]?.[node.id] ?? [1, 1, 1];
                const position =
                  layoutPositions[node.id] ?? basePositions[node.id];
                const style = {
                  "--method-column": column,
                  "--method-row": row,
                  "--method-mobile-order": mobileOrder,
                  "--method-x": `${position.x}px`,
                  "--method-y": `${position.y}px`,
                } as CSSProperties;
                return (
                  <article
                    className={`method-node-card${
                      node.id === selectedNode.id ? " selected" : ""
                    }${node.type === "method-concept" ? " concept" : " prize"}${
                      node.id === draggingNodeId ? " dragging" : ""
                    }`}
                    data-mm-node={node.id}
                    key={node.id}
                    onPointerCancel={(event) =>
                      finishPointerInteraction(event, false)
                    }
                    onPointerDown={(event) => handlePointerDown(event, node.id)}
                    onPointerMove={handlePointerMove}
                    onPointerUp={(event) =>
                      finishPointerInteraction(event, true)
                    }
                    style={style}
                  >
                    <button
                      aria-label={`${copy.primary}：查看节点信息`}
                      className="method-node-open"
                      draggable={false}
                      onClick={() => handleNodeClick(node.id)}
                      type="button"
                    >
                      {node.type === "method-concept" ? (
                        <>
                          <span className="method-node-role">{copy.role}</span>
                          <strong>{copy.primary}</strong>
                          <span className="method-node-secondary">
                            {copy.secondary}
                          </span>
                          <small>{nodeMeta(node)}</small>
                          <span className="method-node-destination">
                            查看节点与关系 →
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="method-node-role">{copy.role}</span>
                          <strong>{copy.primary}</strong>
                          <span className="method-node-secondary">
                            {copy.secondary}
                          </span>
                          <small>{nodeMeta(node)}</small>
                        </>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>

          <footer className="method-graph-caption">
            <p>
              点击查看节点；拖动只移动当前卡片，松手停在原位，连接点沿卡片边缘实时重排。
            </p>
            <div>
              <button onClick={resetLayout} type="button">
                重置布局
              </button>
              <button
                onClick={() => focusNode(`topic:${route.canonical_topic.id}`)}
                type="button"
              >
                回到方法概念
              </button>
            </div>
          </footer>
        </article>

        <aside className="method-relation-panel" aria-labelledby="method-focus-title">
          <header className="method-focus-header">
            <span>{selectedCopy.role}</span>
            <h3 id="method-focus-title">{selectedCopy.primary}</h3>
            <p>{selectedCopy.secondary}</p>
            <small>{nodeMeta(selectedNode)}</small>
            {selectedNode.laureates?.length ? (
              <p className="method-focus-laureates">
                {selectedNode.laureates.join(" · ")}
              </p>
            ) : null}
            <div className="method-focus-actions">
              {selectedPrizeId && (
                <button
                  onClick={() => onOpenPrize(selectedPrizeId)}
                  type="button"
                >
                  打开诺奖卡片 →
                </button>
              )}
              {selectedNode.evidence?.[0]?.url && (
                <a
                  href={selectedNode.evidence[0].url}
                  rel="noreferrer"
                  target="_blank"
                >
                  官方来源 ↗
                </a>
              )}
            </div>
          </header>

          <div className="method-focus-note">
            <strong>
              {selectedNode.type === "prize" ? "代表性贡献" : "这条路径在追问什么？"}
            </strong>
            <p>
              {selectedNode.contribution_zh ?? routeCopy[route.id].summary}
            </p>
          </div>

          {selectedNode.official_motivations?.length ? (
            <details className="method-official-motivation">
              <summary>查看官方获奖理由</summary>
              {selectedNode.official_motivations.map((motivation) => (
                <p key={motivation}>{motivation}</p>
              ))}
            </details>
          ) : null}

          <section className="method-relation-section">
            <div className="method-panel-heading">
              <div>
                <span className="section-kicker">Direct connections</span>
                <h4>与当前节点直接相连</h4>
              </div>
              <strong>{curatedOneHop.length}</strong>
            </div>

            <div className="method-relation-list">
              {curatedOneHop.length > 0 ? (
                curatedOneHop.map((edge) => {
                  const presentation = presentationFor(edge)!;
                  const peerId = otherEndpoint(edge, selectedNode.id);
                  const peer = model.nodeById.get(peerId)!;
                  const peerCopy = fallbackNodeCopy(peer);
                  const expanded = selectedEdgeId === edge.id;
                  const selectedIsSource = edge.source === selectedNode.id;
                  const context =
                    presentation.id === "curated-association"
                      ? "同属一个方法应用或归属关系；不主张直接传承。"
                      : selectedIsSource
                        ? "证据阅读方向：从当前节点到这一节点。"
                        : "证据阅读方向：从这一节点到当前节点。";
                  return (
                    <article
                      className={`method-relation ${presentation.className}${
                        expanded ? " selected" : ""
                      }`}
                      key={edge.id}
                    >
                      <div className="method-relation-kind">
                        <span>{presentation.label}</span>
                        <small>{selectedIsSource ? "向后阅读" : "向前追溯"}</small>
                      </div>
                      <button
                        className="method-relation-peer"
                        onClick={() => focusNode(peerId)}
                        type="button"
                      >
                        <strong>{peerCopy.primary}</strong>
                        <span>{peerCopy.secondary}</span>
                        <small>{nodeMeta(peer)}</small>
                      </button>
                      <p>{context}</p>
                      <div className="method-relation-actions">
                        <button
                          aria-expanded={expanded}
                          onClick={() => onSelectEdge(expanded ? null : edge.id)}
                          type="button"
                        >
                          {expanded ? "收起关系依据" : "查看关系依据"}
                        </button>
                        <button onClick={() => focusNode(peerId)} type="button">
                          查看这一节点
                        </button>
                      </div>
                    </article>
                  );
                })
              ) : (
                <p className="method-empty">当前节点没有公开的经审校一跳关系。</p>
              )}
            </div>
          </section>

          {statisticalOneHop.length > 0 && (
            <section className="method-relation-section method-statistical-section">
              <div className="method-panel-heading">
                <div>
                  <span className="section-kicker">Record associations</span>
                  <h4>记录关联（非因果）</h4>
                </div>
              </div>
              {statisticalOneHop.map((edge) => {
                const sourceCopy = fallbackNodeCopy(model.nodeById.get(edge.source)!);
                const targetCopy = fallbackNodeCopy(model.nodeById.get(edge.target)!);
                return (
                  <article className="method-relation statistical" key={edge.id}>
                    <p className="method-relation-direction">
                      <strong>{sourceCopy.primary}</strong>
                      <span>↔</span>
                      <strong>{targetCopy.primary}</strong>
                    </p>
                    <p>{edge.causal_warning_zh}</p>
                    <div className="method-tag-row">
                      {(edge.metric?.shared_tags ?? []).map((tag) => (
                        <code key={tag}>{tag}</code>
                      ))}
                    </div>
                    <div className="method-relation-actions">
                      <button
                        aria-expanded={selectedEdgeId === edge.id}
                        onClick={() =>
                          onSelectEdge(selectedEdgeId === edge.id ? null : edge.id)
                        }
                        type="button"
                      >
                        {selectedEdgeId === edge.id
                          ? "收起记录依据"
                          : "查看记录依据"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>
          )}

          {selectedEdge && selectedEdge.kind !== "editorial-hypothesis" && (
            <section className="method-evidence-sheet" aria-labelledby="method-evidence-title">
              <span className="section-kicker">Evidence</span>
              <h4 id="method-evidence-title">
                {selectedEdgePresentation?.label ?? "记录依据"}
              </h4>
              <p className="method-evidence-claim">
                {selectedEdge.claim_zh ?? selectedEdge.causal_warning_zh}
              </p>
              {selectedEdgePresentation && (
                <p className="method-evidence-caution">
                  {selectedEdgePresentation.note}
                </p>
              )}
              {selectedEdgeEvidence.length > 0 ? (
                <ul>
                  {selectedEdgeEvidence.map((evidence) => (
                    <li key={`${evidence.record}#${evidence.source_id}`}>
                      {evidence.official?.url ? (
                        <a
                          href={evidence.official.url}
                          rel="noreferrer"
                          target="_blank"
                        >
                          {evidence.source_id.replaceAll("-", " ")} ↗
                        </a>
                      ) : (
                        <strong>{evidence.source_id.replaceAll("-", " ")}</strong>
                      )}
                      {evidence.official?.supports && (
                        <p>{evidence.official.supports}</p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : selectedEdge.kind === "statistical-co-occurrence" ? (
                <div className="method-stat-records">
                  {[selectedEdge.source, selectedEdge.target].map((nodeId) => {
                    const node = model.nodeById.get(nodeId);
                    const evidence = node?.evidence?.[0];
                    return evidence?.url ? (
                      <a
                        href={evidence.url}
                        key={nodeId}
                        rel="noreferrer"
                        target="_blank"
                      >
                        打开 {fallbackNodeCopy(node!).primary} 官方记录 ↗
                      </a>
                    ) : null;
                  })}
                </div>
              ) : (
                <p className="method-empty">该统计关联只来自 canonical 字段共现。</p>
              )}
            </section>
          )}
        </aside>
      </div>
    </section>
  );
}
