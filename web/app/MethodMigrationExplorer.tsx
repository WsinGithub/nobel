"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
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

const NODE_BUDGET = 8;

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
    "physics-1944": [2, 2, 2],
    "physics-1952": [3, 2, 3],
    "chemistry-1991": [4, 1, 4],
    "chemistry-2002": [5, 1, 5],
    "medicine-2003": [4, 3, 6],
  },
  "diffraction-to-structure-function": {
    "topic:diffraction-structural-analysis": [1, 2, 1],
    "physics-1914": [2, 1, 2],
    "physics-1915": [3, 1, 3],
    "chemistry-1936": [2, 2, 4],
    "chemistry-1962": [3, 2, 5],
    "medicine-1962": [4, 1, 6],
    "chemistry-1964": [4, 3, 7],
    "chemistry-2009": [4, 2, 8],
  },
  "microscopy-three-objects": {
    "topic:microscopy": [1, 2, 1],
    "chemistry-1925": [2, 1, 2],
    "physics-1986": [2, 2, 3],
    "chemistry-1982": [2, 3, 4],
    "medicine-1974": [3, 1, 5],
    "chemistry-2014": [4, 1, 6],
    "chemistry-2017": [3, 3, 7],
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
  const [edgeGeometry, setEdgeGeometry] = useState<EdgeGeometry[]>([]);
  const [canvasSize, setCanvasSize] = useState({ height: 610, width: 900 });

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
  const selectedNode =
    model.nodeById.get(selectedNodeId) ??
    model.nodeById.get(`topic:${route.canonical_topic.id}`)!;
  const oneHopEdges = useMemo(
    () =>
      routeEdges.filter(
        (edge) =>
          edge.source === selectedNode.id || edge.target === selectedNode.id,
      ),
    [routeEdges, selectedNode.id],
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
    const ids = new Set(route.default_visible_node_ids);
    ids.add(selectedNode.id);
    for (const edge of curatedOneHop) {
      ids.add(otherEndpoint(edge, selectedNode.id));
    }
    const routeOrder = new Map(route.node_ids.map((id, index) => [id, index]));
    return [...ids]
      .sort((a, b) => {
        const defaultDifference =
          Number(!route.default_visible_node_ids.includes(a)) -
          Number(!route.default_visible_node_ids.includes(b));
        return (
          defaultDifference ||
          (routeOrder.get(a) ?? 99) - (routeOrder.get(b) ?? 99)
        );
      })
      .slice(0, NODE_BUDGET);
  }, [
    curatedOneHop,
    route.default_visible_node_ids,
    route.node_ids,
    selectedNode.id,
  ]);

  const visibleNodeSet = useMemo(
    () => new Set(visibleNodeIds),
    [visibleNodeIds],
  );
  const graphEdges = useMemo(
    () =>
      routeEdges.filter(
        (edge) =>
          edge.kind === "curated-semantic" &&
          visibleNodeSet.has(edge.source) &&
          visibleNodeSet.has(edge.target) &&
          (edge.default_visible ||
            edge.source === selectedNode.id ||
            edge.target === selectedNode.id),
      ),
    [routeEdges, selectedNode.id, visibleNodeSet],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let frame = 0;

    const draw = () => {
      const surface = canvas.getBoundingClientRect();
      setCanvasSize((current) =>
        current.width === surface.width && current.height === surface.height
          ? current
          : { height: surface.height, width: surface.width },
      );
      const mobile = window.matchMedia("(max-width: 720px)").matches;
      const next = graphEdges
        .map((edge, index) => {
          const source = canvas.querySelector<HTMLElement>(
            `[data-mm-node="${edge.source}"]`,
          );
          const target = canvas.querySelector<HTMLElement>(
            `[data-mm-node="${edge.target}"]`,
          );
          const presentation = presentationFor(edge);
          if (!source || !target || !presentation) return null;

          const sourceBox = source.getBoundingClientRect();
          const targetBox = target.getBoundingClientRect();
          const bend = (index - (graphEdges.length - 1) / 2) * 8;
          let x1: number;
          let y1: number;
          let x2: number;
          let y2: number;
          let d: string;

          if (mobile) {
            x1 = sourceBox.left + sourceBox.width / 2 - surface.left;
            y1 = sourceBox.bottom - surface.top;
            x2 = targetBox.left + targetBox.width / 2 - surface.left;
            y2 = targetBox.top - surface.top;
            const midY = (y1 + y2) / 2 + bend;
            d = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
          } else {
            const leftToRight =
              sourceBox.left + sourceBox.width / 2 <=
              targetBox.left + targetBox.width / 2;
            x1 = (leftToRight ? sourceBox.right : sourceBox.left) - surface.left;
            y1 = sourceBox.top + sourceBox.height / 2 - surface.top;
            x2 = (leftToRight ? targetBox.left : targetBox.right) - surface.left;
            y2 = targetBox.top + targetBox.height / 2 - surface.top;
            const midX = (x1 + x2) / 2;
            d = `M ${x1} ${y1} C ${midX} ${y1 + bend}, ${midX} ${y2 + bend}, ${x2} ${y2}`;
          }

          return {
            arrow: presentation.arrow,
            className: presentation.className,
            d,
            id: edge.id,
            label: presentation.label,
          };
        })
        .filter((item): item is EdgeGeometry => Boolean(item));
      setEdgeGeometry(next);
    };

    const requestDraw = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(draw);
    };
    const observer = new ResizeObserver(requestDraw);
    observer.observe(canvas);
    requestDraw();
    window.addEventListener("resize", requestDraw);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", requestDraw);
    };
  }, [graphEdges]);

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
  const overflowCount = Math.max(
    0,
    new Set([
      ...route.default_visible_node_ids,
      selectedNode.id,
      ...curatedOneHop.map((edge) => otherEndpoint(edge, selectedNode.id)),
    ]).size - NODE_BUDGET,
  );

  const focusNode = (id: string) => {
    onSelectEdge(null);
    onSelectNode(id);
  };

  return (
    <section className="method-migration-view" aria-labelledby="method-migration-title">
      <div className="view-heading method-migration-heading">
        <div>
          <span className="section-kicker">Method migration · evidence first</span>
          <h2 id="method-migration-title">方法如何迁移，问题如何改变</h2>
        </div>
        <p>
          主图显示结构，关系列表负责操作与证据。统计共现不进入主图，待验证假设不公开。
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
              onClick={() => onSelectRoute(item.id)}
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
            </div>
            <span>
              {visibleNodeIds.length}/{NODE_BUDGET}
              {overflowCount > 0 ? ` · 还有 ${overflowCount} 个连接` : ""}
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
                const style = {
                  "--method-column": column,
                  "--method-row": row,
                  "--method-mobile-order": mobileOrder,
                } as CSSProperties;
                const targetPrizeId = prizeId(node);

                return (
                  <article
                    className={`method-node-card${
                      node.id === selectedNode.id ? " selected" : ""
                    }${node.type === "method-concept" ? " concept" : ""}`}
                    data-mm-node={node.id}
                    key={node.id}
                    style={style}
                  >
                    <button
                      aria-label={
                        targetPrizeId
                          ? `${copy.primary}：打开诺奖卡片`
                          : `${copy.primary}：展开关系`
                      }
                      className="method-node-open"
                      onClick={() =>
                        targetPrizeId
                          ? onOpenPrize(targetPrizeId)
                          : focusNode(node.id)
                      }
                      type="button"
                    >
                      <span className="method-node-role">{copy.role}</span>
                      <strong>{copy.primary}</strong>
                      <span className="method-node-secondary">{copy.secondary}</span>
                      <small>{nodeMeta(node)}</small>
                      <span className="method-node-destination">
                        {targetPrizeId ? "打开奖项卡片 →" : "展开方法关系"}
                      </span>
                    </button>
                    {targetPrizeId && (
                      <button
                        aria-label={`展开 ${copy.primary} 的双向一跳关系`}
                        aria-pressed={node.id === selectedNode.id}
                        className="method-node-focus"
                        onClick={() => focusNode(node.id)}
                        title="展开双向一跳关系"
                        type="button"
                      >
                        关系 +
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          </div>

          <footer className="method-graph-caption">
            <p>
              点击卡片进入现有诺奖 dossier；“关系 +”只展开当前路径的一跳，切换焦点不累积。
            </p>
            <button
              onClick={() => focusNode(`topic:${route.canonical_topic.id}`)}
              type="button"
            >
              回到方法概念
            </button>
          </footer>
        </article>

        <aside className="method-relation-panel" aria-labelledby="method-focus-title">
          <header className="method-focus-header">
            <span>{selectedCopy.role}</span>
            <h3 id="method-focus-title">{selectedCopy.primary}</h3>
            <p>{selectedCopy.secondary}</p>
            <small>{nodeMeta(selectedNode)}</small>
          </header>

          <div className="method-focus-note">
            <strong>此处回答什么？</strong>
            <p>{routeCopy[route.id].summary}</p>
          </div>

          <section className="method-relation-section">
            <div className="method-panel-heading">
              <div>
                <span className="section-kicker">One-hop relations</span>
                <h4>双向一跳关系</h4>
              </div>
              <strong>{curatedOneHop.length}</strong>
            </div>

            <div className="method-relation-list">
              {curatedOneHop.length > 0 ? (
                curatedOneHop.map((edge) => {
                  const presentation = presentationFor(edge)!;
                  const sourceCopy = fallbackNodeCopy(model.nodeById.get(edge.source)!);
                  const targetCopy = fallbackNodeCopy(model.nodeById.get(edge.target)!);
                  const peerId = otherEndpoint(edge, selectedNode.id);
                  const expanded = selectedEdgeId === edge.id;
                  return (
                    <article
                      className={`method-relation ${presentation.className}${
                        expanded ? " selected" : ""
                      }`}
                      key={edge.id}
                    >
                      <div className="method-relation-kind">
                        <span>{presentation.label}</span>
                        <small>
                          {edge.source === selectedNode.id ? "出边" : "入边"}
                        </small>
                      </div>
                      <p className="method-relation-direction">
                        <strong>{sourceCopy.primary}</strong>
                        <span>→</span>
                        <strong>{targetCopy.primary}</strong>
                      </p>
                      <p>{edge.claim_zh}</p>
                      <div className="method-relation-actions">
                        <button
                          aria-expanded={expanded}
                          onClick={() => onSelectEdge(expanded ? null : edge.id)}
                          type="button"
                        >
                          {expanded ? "收起证据" : "查看证据"}
                        </button>
                        <button onClick={() => focusNode(peerId)} type="button">
                          聚焦另一端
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
