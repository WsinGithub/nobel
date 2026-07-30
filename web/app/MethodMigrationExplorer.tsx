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
    "chemistry-2014": [5, 2, 5],
    "chemistry-1982": [2, 3, 6],
    "chemistry-2017": [5, 3, 7],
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
                          <span className="method-node-topline">
                            <span className="method-node-role">{copy.role}</span>
                            <small>{nodeMeta(node)}</small>
                          </span>
                          <strong>{copy.primary}</strong>
                          <span className="method-node-secondary">
                            {copy.secondary}
                          </span>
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
