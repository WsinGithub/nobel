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
  "r24-e1": "curated-association",
  "r24-e2": "curated-association",
  "r24-e3": "curated-association",
  "r24-e4": "curated-association",
  "r24-e5": "direct-official-bridge",
  "r24-e6": "direct-official-bridge",
  "r24-e7": "direct-official-bridge",
  "r24-e8": "curated-direction",
  "r25-e1": "curated-association",
  "r25-e2": "curated-association",
  "r25-e3": "curated-association",
  "r25-e4": "direct-official-bridge",
  "r25-e5": "direct-official-bridge",
  "r25-e6": "curated-association",
  "r26-e1": "curated-association",
  "r26-e2": "curated-association",
  "r26-e3": "curated-association",
  "r26-e4": "curated-association",
  "r26-e5": "direct-official-bridge",
  "r26-e6": "direct-official-bridge",
  "r26-e7": "curated-direction",
  "r26-e8": "curated-direction",
  "r26-e9": "curated-association",
  "r27-e1": "curated-association",
  "r27-e2": "curated-association",
  "r27-e3": "curated-association",
  "r27-e4": "curated-association",
  "r27-e5": "direct-official-bridge",
  "r27-e6": "direct-official-bridge",
  "r27-e7": "direct-official-bridge",
  "r27-e8": "curated-association",
  "r28-e1": "curated-association",
  "r28-e2": "curated-association",
  "r28-e3": "curated-association",
  "r28-e4": "curated-association",
  "r28-e5": "direct-official-bridge",
  "r28-e6": "direct-official-bridge",
  "r28-e7": "direct-official-bridge",
  "r29-e1": "curated-association",
  "r29-e2": "curated-association",
  "r29-e3": "curated-association",
  "r29-e4": "curated-association",
  "r29-e5": "curated-direction",
  "r29-e6": "curated-direction",
  "r29-e7": "direct-official-bridge",
  "r29-e8": "direct-official-bridge",
  "r30-e1": "curated-association",
  "r30-e2": "curated-association",
  "r30-e3": "curated-association",
  "r30-e4": "curated-association",
  "r30-e5": "direct-official-bridge",
  "r30-e6": "direct-official-bridge",
  "r30-e7": "direct-official-bridge",
  "r30-e8": "direct-official-bridge",
  "r30-e9": "direct-official-bridge",
  "r31-e1": "curated-association",
  "r31-e2": "curated-association",
  "r31-e3": "curated-association",
  "r31-e4": "direct-official-bridge",
  "r31-e5": "direct-official-bridge",
  "r31-e6": "curated-association",
  "r32-e1": "curated-association",
  "r32-e2": "curated-association",
  "r32-e3": "curated-association",
  "r32-e4": "curated-association",
  "r32-e5": "direct-official-bridge",
  "r32-e6": "curated-association",
  "r32-e7": "direct-official-bridge",
  "r32-e8": "direct-official-bridge",
  "r33-e1": "curated-association",
  "r33-e2": "curated-association",
  "r33-e3": "curated-association",
  "r33-e4": "direct-official-bridge",
  "r33-e5": "direct-official-bridge",
  "r33-e6": "curated-association",
  "r34-e1": "curated-association",
  "r34-e2": "curated-association",
  "r34-e3": "curated-association",
  "r34-e4": "curated-association",
  "r34-e5": "direct-official-bridge",
  "r34-e6": "curated-association",
  "r34-e7": "curated-association",
  "r34-e8": "curated-association",
  "r35-e1": "curated-association",
  "r35-e2": "curated-association",
  "r35-e3": "curated-association",
  "r35-e4": "curated-association",
  "r35-e5": "direct-official-bridge",
  "r35-e6": "direct-official-bridge",
  "r35-e7": "curated-association",
  "r35-e8": "direct-official-bridge",
  "r35-e9": "curated-association",
  "r36-e1": "curated-association",
  "r36-e2": "curated-association",
  "r36-e3": "curated-association",
  "r36-e4": "curated-association",
  "r36-e5": "direct-official-bridge",
  "r36-e6": "direct-official-bridge",
  "r36-e7": "curated-association",
  "r36-e8": "direct-official-bridge",
  "r36-e9": "direct-official-bridge",
  "r37-e1": "curated-association",
  "r37-e2": "curated-association",
  "r37-e3": "curated-association",
  "r37-e4": "curated-association",
  "r37-e5": "direct-official-bridge",
  "r37-e6": "direct-official-bridge",
  "r37-e7": "direct-official-bridge",
  "r37-e8": "curated-direction",
  "r38-e1": "curated-association",
  "r38-e2": "curated-association",
  "r38-e3": "curated-association",
  "r38-e4": "curated-association",
  "r38-e5": "direct-official-bridge",
  "r38-e6": "direct-official-bridge",
  "r38-e7": "direct-official-bridge",
  "r38-e8": "direct-official-bridge",
  "r39-e1": "curated-association",
  "r39-e2": "curated-association",
  "r39-e3": "curated-association",
  "r39-e4": "direct-official-bridge",
  "r39-e5": "direct-official-bridge",
  "r39-e6": "curated-association",
  "r40-e1": "curated-association",
  "r40-e2": "curated-association",
  "r40-e3": "curated-association",
  "r40-e4": "curated-association",
  "r40-e5": "direct-official-bridge",
  "r40-e6": "curated-direction",
  "r41-e1": "curated-association",
  "r41-e2": "curated-association",
  "r41-e3": "curated-association",
  "r41-e4": "curated-association",
  "r41-e5": "direct-official-bridge",
  "r41-e6": "direct-official-bridge",
  "r41-e7": "direct-official-bridge",
  "r41-e8": "direct-official-bridge",
  "r42-e1": "curated-association",
  "r42-e2": "curated-association",
  "r42-e3": "curated-association",
  "r42-e4": "curated-association",
  "r42-e5": "curated-association",
  "r42-e6": "direct-official-bridge",
  "r42-e7": "curated-association",
  "r42-e8": "direct-official-bridge",
  "r42-e9": "direct-official-bridge",
  "r42-e10": "direct-official-bridge",
  "r42-e11": "direct-official-bridge",
  "r43-e1": "curated-association",
  "r43-e2": "curated-association",
  "r43-e3": "curated-association",
  "r43-e4": "curated-association",
  "r43-e5": "direct-official-bridge",
  "r43-e6": "direct-official-bridge",
  "r43-e7": "direct-official-bridge",
  "r43-e8": "direct-official-bridge",
  "r44-e1": "curated-association",
  "r44-e2": "curated-association",
  "r44-e3": "curated-association",
  "r44-e4": "curated-association",
  "r44-e5": "direct-official-bridge",
  "r44-e6": "direct-official-bridge",
  "r44-e7": "direct-official-bridge",
  "r44-e8": "direct-official-bridge",
  "r45-e1": "curated-association",
  "r45-e2": "curated-association",
  "r45-e3": "curated-association",
  "r45-e4": "curated-association",
  "r45-e5": "direct-official-bridge",
  "r45-e6": "direct-official-bridge",
  "r45-e7": "direct-official-bridge",
  "r45-e8": "direct-official-bridge",
  "r46-e1": "curated-association",
  "r46-e2": "curated-association",
  "r46-e3": "curated-association",
  "r46-e4": "curated-association",
  "r46-e5": "curated-association",
  "r46-e6": "direct-official-bridge",
  "r46-e7": "direct-official-bridge",
  "r46-e8": "curated-association",
  "r46-e9": "direct-official-bridge",
  "r46-e10": "direct-official-bridge",
  "r46-e11": "direct-official-bridge",
  "r47-e1": "curated-association",
  "r47-e2": "curated-association",
  "r47-e3": "curated-association",
  "r47-e4": "curated-association",
  "r47-e5": "curated-association",
  "r47-e6": "direct-official-bridge",
  "r47-e7": "direct-official-bridge",
  "r47-e8": "direct-official-bridge",
  "r47-e9": "direct-official-bridge",
  "r47-e10": "direct-official-bridge",
  "r47-e11": "direct-official-bridge",
  "r48-e1": "curated-association",
  "r48-e2": "curated-association",
  "r48-e3": "curated-association",
  "r48-e4": "curated-association",
  "r48-e5": "curated-association",
  "r48-e6": "direct-official-bridge",
  "r48-e7": "direct-official-bridge",
  "r48-e8": "curated-direction",
  "r48-e9": "direct-official-bridge",
  "r48-e10": "curated-direction",
  "r49-e1": "curated-association",
  "r49-e2": "curated-association",
  "r49-e3": "curated-association",
  "r49-e4": "curated-association",
  "r49-e5": "curated-association",
  "r49-e6": "direct-official-bridge",
  "r49-e7": "direct-official-bridge",
  "r49-e8": "direct-official-bridge",
  "r49-e9": "direct-official-bridge",
  "r49-e10": "direct-official-bridge",
  "r50-e1": "curated-association",
  "r50-e2": "curated-association",
  "r50-e3": "curated-association",
  "r50-e4": "curated-association",
  "r50-e5": "curated-association",
  "r50-e6": "direct-official-bridge",
  "r50-e7": "direct-official-bridge",
  "r50-e8": "direct-official-bridge",
  "r50-e9": "direct-official-bridge",
  "r50-e10": "curated-association",
  "r51-e1": "curated-association",
  "r51-e2": "curated-association",
  "r51-e3": "curated-association",
  "r51-e4": "curated-association",
  "r51-e5": "curated-association",
  "r51-e6": "direct-official-bridge",
  "r51-e7": "direct-official-bridge",
  "r51-e8": "direct-official-bridge",
  "r51-e9": "direct-official-bridge",
  "r51-e10": "curated-association",
  "r52-e1": "curated-association",
  "r52-e2": "curated-association",
  "r52-e3": "curated-association",
  "r52-e4": "curated-association",
  "r52-e5": "curated-association",
  "r52-e6": "curated-association",
  "r52-e7": "curated-association",
  "r52-e8": "curated-association",
  "r52-e9": "direct-official-bridge",
  "r52-e10": "direct-official-bridge",
  "r52-e11": "direct-official-bridge",
  "r52-e12": "direct-official-bridge",
  "r52-e13": "direct-official-bridge",
  "r52-e14": "direct-official-bridge",
  "r52-e15": "curated-association",
  "r53-e1": "curated-association",
  "r53-e2": "curated-association",
  "r53-e3": "curated-association",
  "r53-e4": "curated-association",
  "r53-e5": "curated-association",
  "r53-e6": "curated-association",
  "r53-e7": "curated-association",
  "r53-e8": "curated-association",
  "r53-e9": "direct-official-bridge",
  "r53-e10": "direct-official-bridge",
  "r53-e11": "direct-official-bridge",
  "r53-e12": "direct-official-bridge",
  "r53-e13": "direct-official-bridge",
  "r53-e14": "direct-official-bridge",
  "r53-e15": "curated-association",
  "r54-e1": "curated-association",
  "r54-e2": "curated-association",
  "r54-e3": "curated-association",
  "r54-e4": "curated-association",
  "r54-e5": "curated-association",
  "r54-e6": "curated-association",
  "r54-e7": "curated-association",
  "r54-e8": "curated-association",
  "r54-e9": "direct-official-bridge",
  "r54-e10": "curated-direction",
  "r54-e11": "curated-direction",
  "r54-e12": "curated-association",
  "r54-e13": "curated-association",
  "r54-e14": "direct-official-bridge",
  "r54-e15": "direct-official-bridge",
  "r55-e1": "curated-association",
  "r55-e2": "curated-association",
  "r55-e3": "curated-association",
  "r55-e4": "curated-association",
  "r55-e5": "curated-association",
  "r55-e6": "curated-association",
  "r55-e7": "curated-association",
  "r55-e8": "direct-official-bridge",
  "r55-e9": "direct-official-bridge",
  "r55-e10": "direct-official-bridge",
  "r55-e11": "direct-official-bridge",
  "r55-e12": "curated-association",
  "r55-e13": "direct-official-bridge",
  "r55-e14": "direct-official-bridge",
  "r55-e15": "direct-official-bridge",
  "r56-e1": "curated-association",
  "r56-e2": "curated-association",
  "r56-e3": "curated-association",
  "r56-e4": "curated-association",
  "r56-e5": "curated-association",
  "r56-e6": "curated-association",
  "r56-e7": "curated-association",
  "r56-e8": "direct-official-bridge",
  "r56-e9": "direct-official-bridge",
  "r56-e10": "direct-official-bridge",
  "r56-e11": "direct-official-bridge",
  "r56-e12": "direct-official-bridge",
  "r56-e13": "direct-official-bridge",
  "r56-e14": "curated-association",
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
  "toll-dendritic-modified-mrna": {
    index: "24",
    question:
      "当“被免疫系统识别”既是疫苗需要的起点、又是外源 mRNA 的炎症与低表达障碍时，应该保留什么、屏蔽什么？",
    summary:
      "Toll 先由发育突变筛选暴露，后成为先天免疫入口；树突细胞把传感与 T-cell 启动接起来。2023 方法不是关闭免疫，而是用核苷修饰避开无谓的 TLR 炎症，同时保留抗原表达与下游免疫。",
  },
  "monoclonal-antibody-to-checkpoint-therapy": {
    index: "25",
    question:
      "当抗体从识别分子的探针变成直接干预受体的药物，真正改变的是特异性、生产方式，还是治疗逻辑？",
    summary:
      "1984 hybridoma 让同一特异性的抗体可无限复制，先成为识别 T-cell 表面分子的标准探针；2018 anti-CTLA-4 / anti-PD-1 则把抗体变成阻断免疫刹车的治疗载体。两种 checkpoint 互补，不是一条升级线。",
  },
  "single-fibre-patch-clamp-sensory-receptors": {
    index: "26",
    question:
      "已经知道温度与触觉由不同感觉纤维编码后，怎样进一步找到把物理刺激变成电流的分子开关？",
    summary:
      "1944 区分感觉神经纤维的模态与电生理性质，1991 把读出缩小到单个离子通道；2021 再把 patch-clamp 嵌入功能筛选，分别找到热受体 TRPV1 与机械受体 PIEZO。1944 有官方直接回溯，1991 只画跨来源方法综合。",
  },
  "gfp-switchable-label-superresolution": {
    index: "27",
    question:
      "当所有荧光标签同时发光就会糊成一团，应该在空间上压窄亮区，还是在时间上只点亮少数分子？",
    summary:
      "GFP 先让目标蛋白在活细胞中可见；Moerner 把 GFP 变成可开关的单分子灯，Betzig 再以分批激活、定位和叠加实现 PALM。Hell 的 STED 不依赖时间稀疏，而是关闭焦点周围荧光；两种策略回答同一衍射瓶颈。",
  },
  "hepatitis-residual-cases-sequence-causality": {
    index: "28",
    question:
      "当已知病毒筛查只能解释一小部分病例，怎样把“剩下的异常”变成新病原体，并证明它足以致病？",
    summary:
      "HBV 抗原筛查暴露出大量剩余输血后肝炎；Alter 先把残差定义成可传染实体，Houghton 从百万克隆中找到 HCV 序列，Rice 再用工程化完整 RNA 单独重建感染。路线区分临床实体、分子身份与因果充分性。",
  },
  "koch-postulates-to-helicobacter-causality": {
    index: "29",
    question:
      "当组织中总能看到一种细菌，怎样从相关形态推进到可培养对象，再直接挑战它是否造成疾病？",
    summary:
      "Warren 把弯曲细菌与邻近胃炎并置，Marshall 因延长培养时间获得 H. pylori 纯培养，再以自体感染挑战病因。Koch 的纯培养与因果判据只作跨来源虚线，因为 2005 材料没有直接回溯 1905 Nobel。",
  },
  "second-messenger-g-protein-gpcr": {
    index: "30",
    question:
      "知道激素不进入细胞、细胞内却会产生第二信使之后，中间缺失的接收器与分子中继怎样被逐层找到？",
    summary:
      "1971 看见 cAMP 输出但留下膜内转换缺口；1994 把 G protein 识别成受体与 amplifier 之间的 GTP 开关；2012 再从放射性配体和基因找到 GPCR 家族，并以激动剂–受体–G protein 结构闭合输入到中继的机制。三份官方材料形成连续回溯。",
  },
  "nuclear-transfer-es-cell-ips": {
    index: "31",
    question:
      "成熟细胞回不到起点，是遗传信息已经丢失，还是缺少能重置其状态的环境与开关？",
    summary:
      "Gurdon 用卵细胞环境证明成熟细胞核仍保留完整潜能，却留下“能否在完整细胞中逆转”的问题；Evans 的 ES cells 提供 pluripotent 参照态，Yamanaka 再把维持该状态的候选基因压缩成四因子配方。路线比较核移植、参照态与定义因子三种干预。",
  },
  "acquired-to-peripheral-immune-tolerance": {
    index: "32",
    question:
      "如果胸腺已经淘汰识别自身的 T cells，为什么成年机体仍需要另一套免疫耐受系统？",
    summary:
      "1960 证明发育期接触可形成特异性 acquired tolerance；2025 则揭示 central tolerance 并不封闭问题：CD4⁺CD25⁺ Treg 在外周主动压制自身反应，Foxp3 突变暴露耐受失败，二者最终合流成 Foxp3⁺ Treg 机制。",
  },
  "quantum-classical-multiscale-models": {
    index: "33",
    question:
      "复杂酶反应既需要电子级精度又包含成千上万个原子，计算预算应该花在哪一部分？",
    summary:
      "1998 让 quantum chemistry 成为实用工具，但全量电子计算仍随系统规模迅速变贵；经典模型能处理整个大分子，却看不见断键成键。QM/MM 的创新不是折中一个平均精度，而是把 quantum reactive core 嵌入 classical environment。",
  },
  "mutation-damage-classification-dna-repair": {
    index: "34",
    question:
      "知道辐射会增加突变以后，怎样判断错误来自化学衰变、外源损伤还是复制过程，并为它选择不同的修复机器？",
    summary:
      "1946 把 X-ray dose 与可遗传突变连接，却尚未解释损伤怎样被识别。2015 把“DNA repair”拆成三个故障模型：base excision 处理持续发生的内源化学损伤，nucleotide excision 移除 UV 等造成的 bulky lesions，mismatch repair 则更正新复制链上的配对错误。",
  },
  "heterostructure-wells-to-quantum-dots": {
    index: "35",
    question:
      "当材料尺寸接近载流子波长时，怎样证明颜色变化来自量子限域，而不是尺寸分布、表面缺陷或样品不均一？",
    summary:
      "高质量 semiconductor heterostructures 先让二维 quantum wells 的离散能级可被分辨；Yekimov 与 Brus 独立把尺寸效应推进到 0D glass nanocrystals 与自由 colloids。Bawendi 再把 nucleation 和 growth 分开，收窄尺寸分布并提高表面质量，使量子尺寸规律能稳定转成材料功能。",
  },
  "cmb-detection-spectrum-anisotropy-cosmology": {
    index: "36",
    question:
      "同一个 2.7 K 背景信号，怎样从“它存在”逐步升级为对热历史、原初涨落与宇宙组成的独立检验？",
    summary:
      "1978 从无法消除的 7 cm excess signal 识别 CMB；COBE 随后把一个信号拆成两类 observable：FIRAS 的 full blackbody spectrum 检验早期热宇宙，DMR 的 10⁻⁵ anisotropy 提供结构种子。Peebles 的 physical cosmology 再把这些 traces 转成对 matter content、geometry 与 structure formation 的模型约束。",
  },
  "malaria-parasite-vector-control-therapy": {
    index: "37",
    question:
      "当一种传染病同时包含宿主体内寄生虫、蚊媒生命周期和群体传播时，干预应该落在因果图的哪一个节点？",
    summary:
      "Laveran 在红细胞内识别 Plasmodium，Ross 继而在 mosquitoes 中追踪其生命周期；DDT 选择压低 vector，artemisinin 则杀伤 red-blood-cell stage。两条策略作用于不同因果节点，也分别暴露 insect/drug resistance 与生态代价，说明疾病机制决定可提出的干预问题。",
  },
  "soil-microbe-library-animal-screen-ivermectin": {
    index: "38",
    question:
      "天然产物候选几乎无限时，怎样把“找到新菌株、产生新化学物、杀死寄生虫、对宿主安全”拆成可协作又可淘汰的筛选管线？",
    summary:
      "Waksman 把 soil microorganisms 变成治疗化学的搜索空间；Ōmura 以培养与表征把数千 Streptomyces 压缩到约 50 个 cultures。Campbell 改用 parasite-infected mice 重排这些候选，positive-but-toxic hit 又反向驱动去毒和成分解析，最终经 semisynthesis、safety、human trials 成为 ivermectin。",
  },
  "bell-test-loopholes-entanglement-resource": {
    index: "39",
    question:
      "怎样把“量子力学是否完整”这种解释争议改写成一次能失败的实验，并让每种反对意见对应一个可修改的 apparatus constraint？",
    summary:
      "Clauser 把 Bell/CHSH bound 对齐到 photon correlations；Aspect 把 locality objection 变成 settings switching 与 separation 的时间约束。Zeilinger 随后不再只问 correlation 是否违反 bound，而是用 Bell pairs 执行 teleportation、swapping 与 multi-particle protocols，让 entanglement 从检验对象变成信息资源。",
  },
  "black-hole-theorem-orbits-compactness": {
    index: "40",
    question:
      "当目标本身不可见时，数学上的“必然形成”与观测上的“只剩这一解释”分别需要什么证据，又各自没有证明什么？",
    summary:
      "Penrose 用 trapped surfaces 与 global geometry 证明 black-hole formation 不是完美球对称的偶然特例。Genzel/Ghez 团队则把 nearby stars 当 test particles，以完整轨道测 enclosed mass 和 volume，并排除长期稳定的 extended dark cluster。理论与观测共同支持 black-hole interpretation，但轨道本身没有直接看见 horizon 或 singularity。",
  },
  "radial-velocity-signal-validation-exoplanet": {
    index: "41",
    question:
      "当一个周期信号既可能来自新天体，也可能来自仪器或恒星表面活动时，怎样把“看见摆动”升级为“发现行星”？",
    summary:
      "ELODIE 把 fibre-fed echelle、CCD 与 online cross-correlation 组合成稳定 survey pipeline；51 Peg 的 4.23-day Doppler variation 超过仪器精度并可跨多个 cycles 复测。团队再用 photometry 与 line-profile checks 排除 photospheric activity，才把信号约束为 51 Peg b。关键不是一个漂亮周期，而是 measurement、replication、alternative exclusion 与 orbital inference 同时成立。",
  },
  "heterostructure-gan-material-stack-blue-led": {
    index: "42",
    question:
      "一个器件概念早已成立却几十年做不出来时，怎样把“材料不好”拆成可以逐个击破的 crystal、dopant、interface 与 carrier-loss 问题？",
    summary:
      "Akasaki/Amano 和 Nakamura 先以 low-temperature buffer layer 得到可继续堆叠 multilayers 的 device-grade GaN；随后用 electron irradiation 或 annealing 解离 hydrogen-passivated acceptors，激活 p-GaN。2000 heterostructure / quantum-well 原理再被 2014 官方材料直接连接到 InGaN/AlGaN carrier confinement，最终形成高效率 blue LED。突破来自材料栈的每一层都可工作，而不是一个抽象器件草图。",
  },
  "period-phase-feedback-delay-circadian-clock": {
    index: "43",
    question:
      "怎样从“找到了一个影响行为节律的基因”走到一个能解释 24 小时周期、相位差和突变表型的动态机制？",
    summary:
      "period cloning 只给出 molecular entry point，并没有自动解释 clock。PER antibodies 随后显示 period mRNA 与 PER protein 都 oscillate、却相差数小时；mutant/rescue 与 nuclear localization 支持 negative feedback。Young 的 timeless 让 PER/TIM complex 闭合 TTFL，doubletime-mediated degradation 再加入产生 24h timescale 所需的 delay。机制来自 time-series、phase、perturbation 与 localization 的组合。",
  },
  "telomere-sequence-transfer-enzyme-template": {
    index: "44",
    question:
      "当 chromosome ends 难以直接研究时，怎样选一个把目标天然放大的 model organism，并让 sequence、跨物种功能、体外活性和 template mutation 一层层互相约束？",
    summary:
      "Tetrahymena amplified linear rDNA 提供大量天然 ends，使 Blackburn 能读出 tandem repeats；她与 Szostak 再把 repeats 移到 yeast minichromosome，证明跨物种 end protection。Greider/Blackburn 随后用 cell extract、synthetic primer 与 labelled nucleotides 捕获 telomerase activity，最后让 RNA guide-sequence mutation 对应改变新生 DNA，确认 intrinsic RNA template。强机制来自逐层 reconstitution，而不是“端粒和衰老相关”。",
  },
  "forbidden-diffraction-alternative-order-definition": {
    index: "45",
    question:
      "当一个图样违反教科书定理时，怎样判断它是仪器、twinning、偶然取向，还是足以修改基本定义的新型有序态？",
    summary:
      "Shechtman 先在 notebook exposure 1725 记录 10-fold diffraction anomaly；旋转同一 sample 后，相关 5/3/2-fold axes 把单张图升级为 icosahedral geometry。由于 twinning 也可伪造 forbidden symmetry，他用熟悉的 twin signatures 与高质量多取向 pattern 审查替代解释。最终 discrete long-range diffraction 与 absent translational periodicity 共同支持 quasicrystal，并促使 crystal definition 改成 observable criterion。",
  },
  "photoelectric-energy-hhg-attosecond-delay": {
    index: "46",
    question:
      "怎样把原本只能问“电子带走多少能量”的光电效应，改写成“不同电子究竟相差多少阿秒离开”的时间测量？",
    summary:
      "L’Huillier 的 HHG plateau 提供 broad coherent XUV frequencies；Agostini 的 RABBIT 让 pulse train duration 可测，Krausz 的 few-cycle gating 与 streaking 则建立 isolated-pulse clock。两种 temporal structure 互补而非简单升级。2023 官方背景随后明确回溯 Einstein 1921 Nobel，把 photoelectric effect 从 energetics 问题重开为 orbital-resolved emission delay。",
  },
  "intercalation-dendrite-cathode-anode-full-cell": {
    index: "47",
    question:
      "为什么一个可逆储锂材料仍可能做不成可用电池，怎样把 cathode voltage、anode failure、electrolyte compatibility 与 full-cell safety 放进同一设计闭环？",
    summary:
      "Whittingham 的 TiS₂ cathode 证明 layered host 可 reversible intercalate Li⁺，但 metallic-lithium anode 在 cycling 中形成 dendrites、刺穿 separator。Goodenough 以 LiCoO₂ 将 cathode potential 提到约 4–5 V；Yoshino 再用 petroleum coke 取代 Li metal，并把 cathode、anode、separator 与 electrolyte 组合成 rocking-chair cell。真正的突破不是单一材料最大化，而是让全系统在同一 electrochemical window 中可逆、安全地工作。",
  },
  "column-model-gcm-stochastic-fingerprint-attribution": {
    index: "48",
    question:
      "怎样判断一个简化模型不是“过度简化”，而是在隔离机制；又怎样把混沌天气、长期气候与人类影响变成可区分的信号？",
    summary:
      "Manabe 先用一维 column 隔离 radiation、convection、humidity 与 CO₂ response，并得到 lower-warm / upper-cool 的可反驳 vertical signature；随后扩展到三维 GCM，核心 sensitivity 仍保持稳健。Hasselmann 再把 weather 视为 fast noise、climate 视为 slow response，最后以 model-derived fingerprints、observations 与 natural variability 做 detection and attribution。模型品味来自可控简化、层级检验与明确的替代解释。",
  },
  "exfoliation-optical-identification-hall-device-graphene-transport": {
    index: "49",
    question:
      "当目标材料其实一直存在于普通 graphite 中，真正的瓶颈究竟是“制造”，还是在大量碎片中找到、确认并把它变成可测对象？",
    summary:
      "Repeated tape exfoliation 只负责产生越来越薄的 flakes；oxidized-silicon optical contrast 才把 rare candidates 从 debris 中筛出来，AFM 再独立确认 monolayer。随后 patterning、contacts 与 gate 把 flake 变成 Hall device，ambipolar field effect 与 unusual quantum Hall effect 才验证其独特二维电子性质。突破来自重新定义 bottleneck：production、selection、confirmation、device integration 与 property test 是五个不同问题。",
  },
  "solar-deficit-zenith-baseline-channel-split-neutrino-oscillation": {
    index: "50",
    question:
      "当 detector 总是少看见 neutrino，怎样判断是 source model 错了、detector 漏了，还是粒子在传播中真的改变了 identity？",
    summary:
      "Davis / Koshiba 把 solar-neutrino deficit 变成长期可重复异常。Super-K 用 up / down atmospheric neutrinos 构造几乎同源、不同 path length 的 natural baseline，发现 long-path νμ disappearance；SNO 则以 heavy-water CC / NC channels 分别测 νe 与 all flavours，发现 total flux 与 solar model 相符、缺失 νe 以 νμ / ντ 恢复。几何对照与通道守恒共同把 detector deficit 升级为 flavour oscillation，并要求 Δm² ≠ 0。",
  },
  "cdc-screen-checkpoint-cdk-cyclin-cell-cycle-engine": {
    index: "51",
    question:
      "为什么研究同一个 cell cycle 要在 budding yeast、fission yeast 与 sea urchin 之间切换；每个模型究竟让哪一种控制逻辑变得可见？",
    summary:
      "Hartwell 以 budding-yeast arrest mutants 找到 100+ CDC genes，并从 irradiation response 提出 checkpoint；Nurse 在远缘 fission yeast 中找到 cdc2，证明它跨 G1/S、G2/M 工作并保守到 human CDK1；Hunt 在 sea urchin 中发现周期性降解的 cyclin。CDK amount 相对恒定，cyclin level 周期变化，两者结合形成可切换 phase 的 engine / gearbox。",
  },
  "variation-selection-linkage-directed-evolution": {
    index: "52",
    question:
      "当 protein design space 大到无法逐项推导时，怎样设计一个能产生候选、可靠选中、取回编码并累积改进的实验搜索系统？",
    summary:
      "Arnold 把 enzyme engineering 拆成 random variant generation、application-specific selection 与 repeated rounds；Smith 让 displayed protein 与 encoding gene 保持绑定，Winter 再把这种 linkage 用于 human-antibody libraries、affinity maturation 与药物。共同原则是 variation + selection，但 selector、retrievability 与 downstream constraints 决定搜索真正优化了什么。",
  },
  "field-randomization-natural-experiment-iv-late": {
    index: "53",
    question:
      "当社会问题不能总由研究者随机分配时，怎样构造可信 counterfactual；assignment 与实际参与不一致后，结果究竟只对谁成立？",
    summary:
      "2019 field experiments 先把 broad problem 拆成 precise intervention questions，再用 random assignment 建立平均可比 groups；2021 natural experiments 借 chance、rules 或 policy changes 形成 exposure difference，并以 comparison design、IV 与 LATE 限定 causal interpretation。真正的方法品味不在“用了实验”，而在 assignment mechanism、estimand 与 transport boundary 是否写清。",
  },
  "neuron-boundary-chemical-transmission-transmitter-cycle-synaptic-memory": {
    index: "54",
    question:
      "看见神经元彼此分离之后，怎样证明信号跨过细胞边界、追踪 transmitter 的生命周期，再解释一次信号为何能留下记忆？",
    summary:
      "1906 的染色法把 nerve-cell boundary 变成可见结构，1936 用可转移 fluid 证明 chemical messenger，1970 拆解 quantal release、vesicle storage 与 reuptake，2000 再把 transmitter availability、receptor-triggered phosphorylation 与 synaptic plasticity连接起来。跨奖项箭头只表示问题尺度的经审校推进，不主张个人传承。",
  },
  "xray-shadowgraph-projection-reconstruction-clinical-ct": {
    index: "55",
    question:
      "当单张 X-ray shadowgraph 把所有深度压在一起，怎样重新设计采样与计算，恢复一个真正可定位的组织截面？",
    summary:
      "1901 建立 differential penetration 与 photographic shadowgraph；1979 官方材料直接把 X-ray discovery 接到 CT。关键迁移是把“拍一张更清晰的影子”改写为 inverse problem：多角度线积分、source–detector geometry 与 equation solving 共同恢复 local attenuation matrix，再由可区分 brain tissues 的临床结果验收整个系统。",
  },
  "spin-energy-associative-memory-boltzmann-learning": {
    index: "56",
    question:
      "怎样把“记住一个模式”写成可检查的 landscape，再让 network 不靠手写规则、只凭 examples 学到 data 中反复出现的结构？",
    summary:
      "Hopfield 借用 interacting spins，把 stored patterns 变成 low-energy basins，并用 noisy cue 能否回到最近 basin 验收 associative recall。Hinton 从这一 foundation 出发，用 Boltzmann probability、visible / hidden nodes 与 example-based training 学习 state distribution，再以 unseen recognition 和 new-pattern generation 验收；两种 energy 用法相关但 dynamics 不同。",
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
    primary: "量子现象",
    role: "方法概念",
    secondary: "Quantum Physics",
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
    primary: "细胞生物学",
    role: "方法概念",
    secondary: "Cell Biology",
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
  "topic:neuroscience": {
    primary: "感觉编码",
    role: "神经科学",
    secondary: "stimulus → current → impulse",
  },
  "medicine-1944-sensory-fibres": {
    primary: "单根感觉纤维",
    role: "模态编码",
    secondary: "速度 / 阈值 / 不应期",
  },
  "medicine-2021-trpv1": {
    primary: "TRPV1",
    role: "温度转导",
    secondary: "痛热 → 膜电流",
  },
  "medicine-2021-piezo": {
    primary: "PIEZO1 / 2",
    role: "机械转导",
    secondary: "压力 → 触觉 / 本体感觉",
  },
  "chemistry-2014-moerner": {
    primary: "单分子开关",
    role: "亮态 / 暗态",
    secondary: "可光控 GFP",
  },
  "chemistry-2014-betzig": {
    primary: "PALM",
    role: "时间稀疏",
    secondary: "分批点亮 → 定位 → 叠加",
  },
  "chemistry-2014-hell": {
    primary: "STED",
    role: "空间抑制",
    secondary: "关闭焦点周围荧光",
  },
  "topic:infectious-disease": {
    primary: "病原发现",
    role: "因果验证",
    secondary: "signal → isolate → proof",
  },
  "medicine-1976-hbv": {
    primary: "HBV 抗原",
    role: "已知原因",
    secondary: "筛查携带者 / 疫苗",
  },
  "medicine-2020-alter": {
    primary: "non-A, non-B",
    role: "残差定义",
    secondary: "输血队列 / 可传染",
  },
  "medicine-2020-houghton": {
    primary: "HCV 序列",
    role: "分子身份",
    secondary: "百万克隆 → 一个信号",
  },
  "medicine-2020-rice": {
    primary: "可感染 RNA",
    role: "因果证明",
    secondary: "HCV alone → hepatitis",
  },
  "medicine-1905-koch": {
    primary: "纯培养 / 病原学",
    role: "经典判据",
    secondary: "specific microbe → disease",
  },
  "medicine-1907-malaria-parasite": {
    primary: "Plasmodium",
    role: "寄生虫身份",
    secondary: "blood smear / red cells",
  },
  "medicine-1902-mosquito-cycle": {
    primary: "Mosquito cycle",
    role: "传播生命周期",
    secondary: "blood → vector → host",
  },
  "medicine-1948-ddt-vector-control": {
    primary: "DDT vector control",
    role: "载体干预",
    secondary: "mosquito ↓ / resistance ↑",
  },
  "medicine-2015-artemisinin": {
    primary: "Artemisinin",
    role: "血期治疗",
    secondary: "cold extract → parasite kill",
  },
  "topic:medicine-therapeutics": {
    primary: "药物发现管线",
    role: "方法概念",
    secondary: "Medicine & Therapeutics",
  },
  "medicine-1952-soil-screen": {
    primary: "Soil microbe screen",
    role: "搜索空间",
    secondary: "Streptomyces → activity",
  },
  "medicine-2015-omura-culture-library": {
    primary: "Culture library",
    role: "候选压缩",
    secondary: "thousands → ~50 strains",
  },
  "medicine-2015-campbell-animal-screen": {
    primary: "Infected-mouse assay",
    role: "跨域筛选",
    secondary: "broth → parasite phenotype",
  },
  "medicine-2015-ivermectin": {
    primary: "Ivermectin",
    role: "临床化",
    secondary: "lead → safety → humans",
  },
  "physics-2022-clauser": {
    primary: "Bell–CHSH test",
    role: "可证伪边界",
    secondary: "correlation > local bound",
  },
  "physics-2022-aspect": {
    primary: "Fast-setting test",
    role: "Loophole 攻击",
    secondary: "switching / separation",
  },
  "physics-2022-zeilinger": {
    primary: "Entanglement protocols",
    role: "信息资源",
    secondary: "teleport / swap / GHZ",
  },
  "physics-2020-penrose": {
    primary: "Collapse theorem",
    role: "理论稳健性",
    secondary: "trapped surface → singularity",
  },
  "physics-2020-stellar-orbits": {
    primary: "Stellar orbits",
    role: "不可见质量测量",
    secondary: "S2 / astrometry / spectra",
  },
  "physics-2020-compact-object": {
    primary: "Compact mass",
    role: "替代解释排除",
    secondary: "4×10⁶ M☉ / solar-system scale",
  },
  "physics-2019-elodie-pipeline": {
    primary: "ELODIE pipeline",
    role: "稳定测量管线",
    secondary: "fibre / CCD / cross-correlation",
  },
  "physics-2019-periodic-doppler": {
    primary: "4.23-day wobble",
    role: "可重复异常",
    secondary: "59 m/s vs 13 m/s precision",
  },
  "physics-2019-activity-rejection": {
    primary: "Activity checks",
    role: "竞争解释排除",
    secondary: "photometry / line profiles",
  },
  "physics-2019-51-pegasi-b": {
    primary: "51 Peg b",
    role: "间接对象识别",
    secondary: "hot Jupiter / 0.05 AU",
  },
  "physics-2014-gan-crystal": {
    primary: "Device-grade GaN",
    role: "晶体质量",
    secondary: "low-T buffer / sapphire",
  },
  "physics-2014-p-gan-activation": {
    primary: "p-GaN activation",
    role: "缺陷化学",
    secondary: "H–Mg complex → active acceptor",
  },
  "physics-2014-ingan-confinement": {
    primary: "InGaN wells",
    role: "载流子限域",
    secondary: "heterojunction / quantum well",
  },
  "physics-2014-efficient-blue-led": {
    primary: "Efficient blue LED",
    role: "器件输出",
    secondary: "blue → phosphor white light",
  },
  "medicine-2017-period-cloning": {
    primary: "period cloning",
    role: "分子入口",
    secondary: "behavioral locus → gene",
  },
  "medicine-2017-per-phase-lag": {
    primary: "mRNA / PER lag",
    role: "动态相位",
    secondary: "early-night RNA → later protein",
  },
  "medicine-2017-per-tim-feedback": {
    primary: "PER / TIM loop",
    role: "负反馈机制",
    secondary: "bind / enter nucleus / repress",
  },
  "medicine-2017-dbt-delay": {
    primary: "DBT delay",
    role: "周期调谐",
    secondary: "phosphorylate → degrade PER",
  },
  "medicine-2009-tetrahymena-repeat": {
    primary: "End repeats",
    role: "富集对象测序",
    secondary: "Tetrahymena / CCCCAA",
  },
  "medicine-2009-cross-species-protection": {
    primary: "Protection transfer",
    role: "跨物种功能检验",
    secondary: "ciliate ends → yeast mini-Chr",
  },
  "medicine-2009-telomerase-assay": {
    primary: "Telomerase assay",
    role: "体外酶活",
    secondary: "extract / primer / repeat ladder",
  },
  "medicine-2009-rna-template-test": {
    primary: "RNA template",
    role: "机制验证",
    secondary: "mutate guide → alter DNA",
  },
  "chemistry-2011-tenfold-diffraction": {
    primary: "10-fold pattern",
    role: "禁止异常",
    secondary: "exposure 1725 / discrete spots",
  },
  "chemistry-2011-icosahedral-tilt": {
    primary: "Tilt geometry",
    role: "三维一致性",
    secondary: "5 / 3 / 2-fold axes",
  },
  "chemistry-2011-twinning-rejection": {
    primary: "Twin check",
    role: "竞争解释排除",
    secondary: "periodic domains ≠ observed zones",
  },
  "chemistry-2011-aperiodic-order": {
    primary: "Aperiodic order",
    role: "定义修订",
    secondary: "discrete diffraction / no repeat",
  },
  "physics-2023-hhg-plateau": {
    primary: "HHG plateau",
    role: "阿秒频带",
    secondary: "odd harmonics / cutoff",
  },
  "physics-2023-rabbit-train": {
    primary: "RABBIT train",
    role: "脉冲列计量",
    secondary: "sidebands / 250 as",
  },
  "physics-2023-isolated-streaking": {
    primary: "Isolated streaking",
    role: "单脉冲时钟",
    secondary: "XUV + IR → electron energy",
  },
  "physics-2023-photoemission-delay": {
    primary: "Emission delay",
    role: "问题重写",
    secondary: "Ne 2s / 2p / 21 as",
  },
  "chemistry-2019-tis2-intercalation": {
    primary: "TiS₂ intercalation",
    role: "可逆 cathode",
    secondary: "layered host / reversible Li⁺",
  },
  "chemistry-2019-lithium-dendrite": {
    primary: "Li-metal failure",
    role: "失效模式",
    secondary: "dendrite → separator short",
  },
  "chemistry-2019-lco-high-voltage": {
    primary: "LiCoO₂ cathode",
    role: "高电压正极",
    secondary: "oxide chemistry / 4–5 V",
  },
  "chemistry-2019-coke-anode": {
    primary: "Petroleum-coke anode",
    role: "无金属锂负极",
    secondary: "stable insertion / no Li metal",
  },
  "chemistry-2019-rocking-chair-cell": {
    primary: "Rocking-chair cell",
    role: "系统集成",
    secondary: "LiCoO₂ ↔ carbon / safety test",
  },
  "topic:energy-climate": {
    primary: "能源与气候",
    role: "应用问题",
    secondary: "Energy & Climate",
  },
  "physics-2021-column-model": {
    primary: "1D climate column",
    role: "可控简化",
    secondary: "radiation + convection + H₂O",
  },
  "physics-2021-vertical-signature": {
    primary: "Vertical CO₂ signature",
    role: "替代解释",
    secondary: "lower warm / upper cool",
  },
  "physics-2021-gcm-hierarchy": {
    primary: "3D GCM",
    role: "模型层级",
    secondary: "heat + mass + momentum",
  },
  "physics-2021-slow-fast-climate": {
    primary: "Weather → climate",
    role: "时间尺度",
    secondary: "fast noise / slow response",
  },
  "physics-2021-optimal-fingerprint": {
    primary: "Optimal fingerprint",
    role: "归因检验",
    secondary: "natural / human signals",
  },
  "physics-2010-mechanical-exfoliation": {
    primary: "Tape exfoliation",
    role: "极简制样",
    secondary: "10–20 cycles / thin flakes",
  },
  "physics-2010-optical-contrast": {
    primary: "Optical contrast",
    role: "高通量筛选",
    secondary: "Si / SiO₂ interference",
  },
  "physics-2010-afm-monolayer": {
    primary: "AFM confirmation",
    role: "结构确认",
    secondary: "height / monolayer",
  },
  "physics-2010-hall-bar": {
    primary: "Graphene Hall bar",
    role: "器件化",
    secondary: "pattern + contacts + gate",
  },
  "physics-2010-ambipolar-qhe": {
    primary: "Ambipolar / QHE",
    role: "性质验证",
    secondary: "electron ↔ hole / half-integer",
  },
  "physics-2002-solar-neutrino-deficit": {
    primary: "Solar νe deficit",
    role: "持续异常",
    secondary: "Cl capture + solar direction",
  },
  "physics-2015-zenith-baseline": {
    primary: "Up / down νμ",
    role: "自然对照",
    secondary: "10 km ↔ 10,000 km",
  },
  "physics-2015-sno-channel-split": {
    primary: "CC / NC split",
    role: "通道设计",
    secondary: "νe only / all flavours",
  },
  "physics-2015-total-flux-recovery": {
    primary: "Total flux recovered",
    role: "替代解释排除",
    secondary: "νe missing → νμ + ντ",
  },
  "physics-2015-oscillation-mass": {
    primary: "Oscillation → mass",
    role: "新物理推断",
    secondary: "L/E / Δm² ≠ 0",
  },
  "medicine-2005-warren": {
    primary: "弯曲细菌 + 胃炎",
    role: "组织观察",
    secondary: "biopsy / histology",
  },
  "medicine-2005-marshall-culture": {
    primary: "五日培养",
    role: "隔离对象",
    secondary: "48 h 阴性 ≠ 无细菌",
  },
  "medicine-2005-marshall-causality": {
    primary: "自体感染",
    role: "病因挑战",
    secondary: "pure culture → gastritis",
  },
  "medicine-1971-camp": {
    primary: "cAMP",
    role: "第二信使",
    secondary: "hormone → intracellular output",
  },
  "medicine-1994-g-protein": {
    primary: "G protein",
    role: "膜内中继",
    secondary: "GTP timed switch",
  },
  "chemistry-2012-gpcr-family": {
    primary: "GPCR 家族",
    role: "输入受体",
    secondary: "radioligand → gene → 7TM",
  },
  "chemistry-2012-active-complex": {
    primary: "激活复合物",
    role: "结构闭环",
    secondary: "hormone–GPCR–G protein",
  },
  "topic:development-reproduction": {
    primary: "细胞命运",
    role: "发育与生殖",
    secondary: "differentiation ↔ pluripotency",
  },
  "medicine-2012-gurdon": {
    primary: "核移植",
    role: "逆转证据",
    secondary: "adult nucleus → frog egg",
  },
  "medicine-2007-evans": {
    primary: "ES 参照态",
    role: "实验平台",
    secondary: "culture → germline",
  },
  "medicine-2012-yamanaka": {
    primary: "四因子 iPS",
    role: "定义配方",
    secondary: "fibroblast → pluripotency",
  },
  "medicine-1960-tolerance": {
    primary: "获得性耐受",
    role: "发育期设定",
    secondary: "fetal exposure → graft acceptance",
  },
  "medicine-2025-treg": {
    primary: "Regulatory T cells",
    role: "外周巡逻",
    secondary: "CD4⁺CD25⁺ suppression",
  },
  "medicine-2025-foxp3": {
    primary: "FOXP3 突变",
    role: "遗传缺口",
    secondary: "scurfy / IPEX",
  },
  "medicine-2025-foxp3-treg": {
    primary: "FOXP3⁺ Treg",
    role: "机制合流",
    secondary: "gene → cell identity → tolerance",
  },
  "chemistry-2003-mackinnon": {
    primary: "选择性滤器",
    role: "原子结构",
    secondary: "K⁺ 通过，Na⁺ 被拒",
  },
  "topic:computation-ai": {
    primary: "计算建模",
    role: "方法概念",
    secondary: "Computation & AI",
  },
  "chemistry-1998-quantum": {
    primary: "Quantum chemistry",
    role: "电子精度",
    secondary: "DFT / GAUSSIAN",
  },
  "chemistry-2013-classical": {
    primary: "Molecular mechanics",
    role: "系统尺度",
    secondary: "force field / dynamics",
  },
  "chemistry-2013-qmmm": {
    primary: "QM/MM",
    role: "多尺度边界",
    secondary: "reactive core + environment",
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
  "medicine-1946-xray-mutations": {
    primary: "X-ray 诱变",
    role: "可见表型",
    secondary: "dose → heritable mutations",
  },
  "chemistry-2015-base-excision": {
    primary: "Base excision",
    role: "内源损伤",
    secondary: "spontaneous decay → replace base",
  },
  "chemistry-2015-nucleotide-excision": {
    primary: "Nucleotide excision",
    role: "外源损伤",
    secondary: "UV lesion → excise patch",
  },
  "chemistry-2015-mismatch-repair": {
    primary: "Mismatch repair",
    role: "复制错误",
    secondary: "new strand → correct mismatch",
  },
  "topic:materials-science": {
    primary: "材料性质设计",
    role: "方法概念",
    secondary: "Materials Science",
  },
  "physics-2000-heterostructure-wells": {
    primary: "Quantum wells",
    role: "二维限域",
    secondary: "heterostructure / <5 nm",
  },
  "chemistry-2023-yekimov": {
    primary: "Glass quantum dots",
    role: "0D 发现",
    secondary: "size → absorption",
  },
  "chemistry-2023-brus": {
    primary: "Colloidal dots",
    role: "自由颗粒",
    secondary: "solution / exciton model",
  },
  "chemistry-2023-bawendi": {
    primary: "Monodisperse QDs",
    role: "可控合成",
    secondary: "nucleation ≠ growth",
  },
  "topic:astrophysics-cosmology": {
    primary: "天体物理与宇宙学",
    role: "方法概念",
    secondary: "Astrophysics & Cosmology",
  },
  "physics-1978-cmb-discovery": {
    primary: "CMB excess",
    role: "意外信号",
    secondary: "7 cm / noise exclusion",
  },
  "physics-2006-cmb-blackbody": {
    primary: "2.725 K blackbody",
    role: "谱形检验",
    secondary: "FIRAS / full spectrum",
  },
  "physics-2006-cmb-anisotropy": {
    primary: "10⁻⁵ anisotropy",
    role: "空间统计",
    secondary: "DMR / foreground removal",
  },
  "physics-2019-physical-cosmology": {
    primary: "Physical cosmology",
    role: "模型推断",
    secondary: "CMB → matter / geometry",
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
  "topic:immunology": {
    primary: "免疫学",
    role: "方法概念",
    secondary: "Immunology",
  },
  "medicine-1995-developmental-mutants": {
    primary: "Toll 发育突变体",
    role: "发育遗传来源",
    secondary: "dorsoventral patterning",
  },
  "medicine-2011-tlr": {
    primary: "Toll / TLR 传感",
    role: "先天免疫入口",
    secondary: "PAMP → inflammation",
  },
  "medicine-2011-dendritic": {
    primary: "树突细胞",
    role: "免疫桥梁",
    secondary: "sense → present → prime T cells",
  },
  "medicine-2023-mrna": {
    primary: "修饰 mRNA",
    role: "工程解耦",
    secondary: "less inflammation / more protein",
  },
  "medicine-1984-monoclonal": {
    primary: "单克隆抗体",
    role: "可重复试剂",
    secondary: "hybridoma / one specificity",
  },
  "medicine-2018-ctla4": {
    primary: "anti-CTLA-4",
    role: "解除早期刹车",
    secondary: "unleash T-cell response",
  },
  "medicine-2018-pd1": {
    primary: "anti-PD-1",
    role: "解除肿瘤刹车",
    secondary: "durable multi-cancer response",
  },
  "medicine-2001-cdc-screen": {
    primary: "CDC mutant screen",
    role: "前向遗传",
    secondary: ">100 genes / arrest phase",
  },
  "medicine-2001-damage-checkpoint": {
    primary: "DNA-damage checkpoint",
    role: "条件暂停",
    secondary: "damage → repair time",
  },
  "medicine-2001-cdc2-cdk1": {
    primary: "cdc2 / CDK1",
    role: "保守驱动器",
    secondary: "G1/S + G2/M / human",
  },
  "medicine-2001-cyclin-degradation": {
    primary: "Cyclin pulse",
    role: "动态调节",
    secondary: "synthesis ↔ proteolysis",
  },
  "medicine-2001-cyclin-cdk-engine": {
    primary: "Cyclin–CDK engine",
    role: "机制闭环",
    secondary: "constant kinase / oscillating gear",
  },
  "chemistry-2018-rational-enzyme-design-limit": {
    primary: "Rational design stalls",
    role: "问题重写",
    secondary: "10 mutations / not predictable",
  },
  "chemistry-2018-random-enzyme-library": {
    primary: "Random enzyme library",
    role: "候选生成",
    secondary: "gene variants / 1,000s",
  },
  "chemistry-2018-dmf-functional-selection": {
    primary: "DMF activity selection",
    role: "目标函数",
    secondary: "casein / 35% DMF",
  },
  "chemistry-2018-iterated-enzyme-evolution": {
    primary: "Mutation–selection loop",
    role: "迭代增益",
    secondary: "3 generations / 256×",
  },
  "chemistry-2018-phage-genotype-phenotype-link": {
    primary: "Protein ↔ gene link",
    role: "可追溯载体",
    secondary: "displayed peptide / encoded DNA",
  },
  "chemistry-2018-antibody-library-panning": {
    primary: "Antibody panning",
    role: "大库选择",
    secondary: "millions → billions / target",
  },
  "chemistry-2018-affinity-maturation": {
    primary: "Affinity maturation",
    role: "递归选择",
    secondary: "mutate hit → stronger binder",
  },
  "chemistry-2018-human-antibody-drug": {
    primary: "Human antibody drug",
    role: "应用兑现",
    secondary: "adalimumab / TNF-α / 2002",
  },
  "topic:experiments-causal-methods": {
    primary: "实验与因果方法",
    role: "方法概念",
    secondary: "Experiments & Causal Methods",
  },
  "economic-sciences-2019-precise-question": {
    primary: "Precise causal question",
    role: "问题分解",
    secondary: "intervention / outcome / unit",
  },
  "economic-sciences-2019-random-field-assignment": {
    primary: "Field randomisation",
    role: "主动分组",
    secondary: "chance → balanced groups",
  },
  "economic-sciences-2019-mechanism-external-validity": {
    primary: "Will it travel?",
    role: "外推审查",
    secondary: "mechanism / scale / spillover",
  },
  "economic-sciences-2021-correlation-counterfactual": {
    primary: "Correlation ≠ cause",
    role: "识别缺口",
    secondary: "missing counterfactual",
  },
  "economic-sciences-2021-natural-assignment": {
    primary: "Natural assignment",
    role: "外生变化",
    secondary: "chance / rule / policy",
  },
  "economic-sciences-2021-comparison-group": {
    primary: "Credible comparison",
    role: "对照设计",
    secondary: "NJ ↔ eastern PA",
  },
  "economic-sciences-2021-noncompliance-iv": {
    primary: "Offer ≠ uptake",
    role: "IV 识别",
    secondary: "first stage → outcome",
  },
  "economic-sciences-2021-late-estimand": {
    primary: "LATE",
    role: "人群边界",
    secondary: "effect for behaviour changers",
  },
  "medicine-1906-silver-stain": {
    primary: "Silver stain",
    role: "观察工具",
    secondary: "sparse neurons / morphology",
  },
  "medicine-1906-independent-neuron-synapse": {
    primary: "Neuron doctrine",
    role: "结构边界",
    secondary: "independent cell / synapse",
  },
  "medicine-1936-frog-heart-transfer": {
    primary: "Two-heart transfer",
    role: "机制判别",
    secondary: "vagusstoff / second heart",
  },
  "medicine-1970-quantal-release": {
    primary: "Quantal release",
    role: "释放单位",
    secondary: "electrical fluctuation / vesicle",
  },
  "medicine-1970-storage-reuptake": {
    primary: "Store → release → return",
    role: "生命周期",
    secondary: "noradrenaline / reuptake",
  },
  "medicine-2000-dopamine-rescue": {
    primary: "Deplete → rescue",
    role: "功能干预",
    secondary: "reserpine / L-DOPA / movement",
  },
  "medicine-2000-phosphorylation-cascade": {
    primary: "Receptor → phosphate",
    role: "胞内转导",
    secondary: "cAMP / kinase / ion channel",
  },
  "medicine-2000-synaptic-memory": {
    primary: "Synaptic memory",
    role: "持久变化",
    secondary: "Aplysia / short ↔ long",
  },
  "physics-1901-penetrating-xray": {
    primary: "Penetrating X-rays",
    role: "物理对比",
    secondary: "material-dependent attenuation",
  },
  "physics-1901-shadowgraph": {
    primary: "Shadowgraph",
    role: "二维投影",
    secondary: "body → photographic plate",
  },
  "medicine-1979-overlap-problem": {
    primary: "Overlapping anatomy",
    role: "问题重写",
    secondary: "projection collapses depth",
  },
  "medicine-1979-line-integral-reconstruction": {
    primary: "Line-integral model",
    role: "逆问题",
    secondary: "many paths → 2D function",
  },
  "medicine-1979-scanner-detectors": {
    primary: "Source–detector scan",
    role: "采样几何",
    secondary: "angles / crystal detectors",
  },
  "medicine-1979-attenuation-matrix": {
    primary: "Attenuation matrix",
    role: "计算重建",
    secondary: "equations → local values",
  },
  "medicine-1979-brain-to-whole-body": {
    primary: "Brain cross-section",
    role: "临床验收",
    secondary: "grey / white / fluid",
  },
  "physics-2024-spin-coupled-network": {
    primary: "Spin-coupled nodes",
    role: "物理映射",
    secondary: "nodes / weighted connections",
  },
  "physics-2024-energy-landscape-memory": {
    primary: "Energy landscape",
    role: "记忆编码",
    secondary: "stored patterns = low-energy states",
  },
  "physics-2024-noisy-pattern-reconstruction": {
    primary: "Associative recall",
    role: "稳态检索",
    secondary: "noisy cue → nearest basin",
  },
  "physics-2024-boltzmann-probability-network": {
    primary: "Boltzmann machine",
    role: "概率网络",
    secondary: "energy → state probability",
  },
  "physics-2024-visible-hidden-nodes": {
    primary: "Visible / hidden nodes",
    role: "潜变量",
    secondary: "observed data / latent state",
  },
  "physics-2024-example-probability-training": {
    primary: "Example-probability training",
    role: "学习规则",
    secondary: "examples become likely states",
  },
  "physics-2024-recognise-generate": {
    primary: "Recognise / generate",
    role: "行为验收",
    secondary: "unseen traits / new patterns",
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
  "toll-dendritic-modified-mrna": {
    "topic:immunology": [1, 2, 1],
    "medicine-1995-developmental-mutants": [1.4, 1, 2],
    "medicine-2011-tlr": [3, 1, 3],
    "medicine-2011-dendritic": [3, 3, 4],
    "medicine-2023-mrna": [4.8, 2, 5],
  },
  "monoclonal-antibody-to-checkpoint-therapy": {
    "topic:immunology": [1, 2, 1],
    "medicine-1984-monoclonal": [1.7, 1, 2],
    "medicine-2018-ctla4": [4.4, 1, 3],
    "medicine-2018-pd1": [4.4, 3, 4],
  },
  "single-fibre-patch-clamp-sensory-receptors": {
    "topic:neuroscience": [1, 2, 1],
    "medicine-1944-sensory-fibres": [1.5, 1, 2],
    "medicine-1991": [2.9, 3, 3],
    "medicine-2021-trpv1": [4.8, 1, 4],
    "medicine-2021-piezo": [4.8, 3, 5],
  },
  "gfp-switchable-label-superresolution": {
    "topic:microscopy": [1, 2, 1],
    "chemistry-2008": [1.6, 1, 2],
    "chemistry-2014-moerner": [3.1, 1, 3],
    "chemistry-2014-betzig": [4.8, 1.2, 4],
    "chemistry-2014-hell": [4.8, 3.1, 5],
  },
  "hepatitis-residual-cases-sequence-causality": {
    "topic:infectious-disease": [1, 2, 1],
    "medicine-1976-hbv": [1.4, 1, 2],
    "medicine-2020-alter": [2.7, 3, 3],
    "medicine-2020-houghton": [3.5, 1, 4],
    "medicine-2020-rice": [4.8, 2.2, 5],
  },
  "koch-postulates-to-helicobacter-causality": {
    "topic:infectious-disease": [1, 2, 1],
    "medicine-1905-koch": [1.4, 1, 2],
    "medicine-2005-warren": [2.5, 3, 3],
    "medicine-2005-marshall-culture": [3.5, 1, 4],
    "medicine-2005-marshall-causality": [4.8, 2.2, 5],
  },
  "second-messenger-g-protein-gpcr": {
    "topic:physiology-metabolism": [1, 2, 1],
    "medicine-1971-camp": [1.5, 1, 2],
    "medicine-1994-g-protein": [2.8, 3, 3],
    "chemistry-2012-gpcr-family": [3.6, 1, 4],
    "chemistry-2012-active-complex": [4.8, 2.2, 5],
  },
  "nuclear-transfer-es-cell-ips": {
    "topic:development-reproduction": [1, 2, 1],
    "medicine-2012-gurdon": [1.8, 1, 2],
    "medicine-2007-evans": [3.2, 3, 3],
    "medicine-2012-yamanaka": [4.8, 1.7, 4],
  },
  "acquired-to-peripheral-immune-tolerance": {
    "topic:immunology": [1, 2, 1],
    "medicine-1960-tolerance": [1.5, 1, 2],
    "medicine-2025-treg": [3.1, 1, 3],
    "medicine-2025-foxp3": [3.1, 3, 4],
    "medicine-2025-foxp3-treg": [4.8, 2, 5],
  },
  "quantum-classical-multiscale-models": {
    "topic:computation-ai": [1, 2, 1],
    "chemistry-1998-quantum": [1.7, 1, 2],
    "chemistry-2013-classical": [3.2, 3, 3],
    "chemistry-2013-qmmm": [4.8, 1.7, 4],
  },
  "mutation-damage-classification-dna-repair": {
    "topic:genetics-genomics": [1, 2, 1],
    "medicine-1946-xray-mutations": [2.1, 2, 2],
    "chemistry-2015-base-excision": [3.8, 0.8, 3],
    "chemistry-2015-nucleotide-excision": [4.8, 2.1, 4],
    "chemistry-2015-mismatch-repair": [3.8, 3.4, 5],
  },
  "heterostructure-wells-to-quantum-dots": {
    "topic:materials-science": [1, 2, 1],
    "physics-2000-heterostructure-wells": [2.1, 2, 2],
    "chemistry-2023-yekimov": [3.7, 0.8, 3],
    "chemistry-2023-brus": [3.7, 3.2, 4],
    "chemistry-2023-bawendi": [4.9, 2, 5],
  },
  "cmb-detection-spectrum-anisotropy-cosmology": {
    "topic:astrophysics-cosmology": [1, 2, 1],
    "physics-1978-cmb-discovery": [2.1, 2, 2],
    "physics-2006-cmb-blackbody": [3.7, 0.8, 3],
    "physics-2006-cmb-anisotropy": [3.7, 3.2, 4],
    "physics-2019-physical-cosmology": [4.9, 2, 5],
  },
  "malaria-parasite-vector-control-therapy": {
    "topic:infectious-disease": [1, 2.1, 1],
    "medicine-1907-malaria-parasite": [1.9, 0.8, 2],
    "medicine-1902-mosquito-cycle": [3.2, 0.8, 3],
    "medicine-1948-ddt-vector-control": [4.8, 0.8, 4],
    "medicine-2015-artemisinin": [4.8, 3.1, 5],
  },
  "soil-microbe-library-animal-screen-ivermectin": {
    "topic:medicine-therapeutics": [1, 2.2, 1],
    "medicine-1952-soil-screen": [1.7, 0.8, 2],
    "medicine-2015-omura-culture-library": [3, 0.8, 3],
    "medicine-2015-campbell-animal-screen": [4.3, 0.8, 4],
    "medicine-2015-ivermectin": [4.8, 3.1, 5],
  },
  "bell-test-loopholes-entanglement-resource": {
    "topic:quantum-physics": [1, 2, 1],
    "physics-2022-clauser": [2, 0.9, 2],
    "physics-2022-aspect": [3.4, 3, 3],
    "physics-2022-zeilinger": [4.8, 1.5, 4],
  },
  "black-hole-theorem-orbits-compactness": {
    "topic:astrophysics-cosmology": [1, 2, 1],
    "physics-2020-penrose": [2, 0.8, 2],
    "physics-2020-stellar-orbits": [3.3, 3, 3],
    "physics-2020-compact-object": [4.8, 1.7, 4],
  },
  "radial-velocity-signal-validation-exoplanet": {
    "topic:astrophysics-cosmology": [1, 2, 1],
    "physics-2019-elodie-pipeline": [1.8, 0.8, 2],
    "physics-2019-periodic-doppler": [3.1, 0.8, 3],
    "physics-2019-activity-rejection": [3.4, 3, 4],
    "physics-2019-51-pegasi-b": [4.8, 1.7, 5],
  },
  "heterostructure-gan-material-stack-blue-led": {
    "topic:materials-science": [1, 2, 1],
    "physics-2000-heterostructure-wells": [1.9, 0.8, 2],
    "physics-2014-gan-crystal": [2.2, 3.2, 3],
    "physics-2014-p-gan-activation": [3.5, 0.8, 4],
    "physics-2014-ingan-confinement": [3.8, 3.2, 5],
    "physics-2014-efficient-blue-led": [4.9, 1.8, 6],
  },
  "period-phase-feedback-delay-circadian-clock": {
    "topic:physiology-metabolism": [1, 2, 1],
    "medicine-2017-period-cloning": [1.9, 0.8, 2],
    "medicine-2017-per-phase-lag": [3.1, 0.8, 3],
    "medicine-2017-per-tim-feedback": [4.8, 1.7, 4],
    "medicine-2017-dbt-delay": [3.4, 3.1, 5],
  },
  "telomere-sequence-transfer-enzyme-template": {
    "topic:genetics-genomics": [1, 2, 1],
    "medicine-2009-tetrahymena-repeat": [1.9, 0.8, 2],
    "medicine-2009-cross-species-protection": [3.1, 0.8, 3],
    "medicine-2009-telomerase-assay": [3.4, 3.1, 4],
    "medicine-2009-rna-template-test": [4.8, 1.7, 5],
  },
  "forbidden-diffraction-alternative-order-definition": {
    "topic:materials-science": [1, 2, 1],
    "chemistry-2011-tenfold-diffraction": [1.9, 0.8, 2],
    "chemistry-2011-icosahedral-tilt": [3.1, 0.8, 3],
    "chemistry-2011-twinning-rejection": [3.4, 3.1, 4],
    "chemistry-2011-aperiodic-order": [4.8, 1.7, 5],
  },
  "photoelectric-energy-hhg-attosecond-delay": {
    "topic:precision-measurement": [1, 2, 1],
    "physics-1921": [1.9, 0.8, 2],
    "physics-2023-hhg-plateau": [2.2, 3.2, 3],
    "physics-2023-rabbit-train": [3.5, 0.8, 4],
    "physics-2023-isolated-streaking": [3.8, 3.2, 5],
    "physics-2023-photoemission-delay": [4.9, 1.8, 6],
  },
  "intercalation-dendrite-cathode-anode-full-cell": {
    "topic:materials-science": [1, 2, 1],
    "chemistry-2019-tis2-intercalation": [1.9, 0.8, 2],
    "chemistry-2019-lithium-dendrite": [2.2, 3.2, 3],
    "chemistry-2019-lco-high-voltage": [3.5, 0.8, 4],
    "chemistry-2019-coke-anode": [3.8, 3.2, 5],
    "chemistry-2019-rocking-chair-cell": [4.9, 1.8, 6],
  },
  "column-model-gcm-stochastic-fingerprint-attribution": {
    "topic:energy-climate": [1, 2, 1],
    "physics-2021-column-model": [1.9, 0.8, 2],
    "physics-2021-vertical-signature": [2.2, 3.2, 3],
    "physics-2021-gcm-hierarchy": [3.5, 0.8, 4],
    "physics-2021-slow-fast-climate": [3.8, 3.2, 5],
    "physics-2021-optimal-fingerprint": [4.9, 1.8, 6],
  },
  "exfoliation-optical-identification-hall-device-graphene-transport": {
    "topic:materials-science": [1, 2, 1],
    "physics-2010-mechanical-exfoliation": [1.9, 0.8, 2],
    "physics-2010-optical-contrast": [2.2, 3.2, 3],
    "physics-2010-afm-monolayer": [3.5, 0.8, 4],
    "physics-2010-hall-bar": [3.8, 3.2, 5],
    "physics-2010-ambipolar-qhe": [4.9, 1.8, 6],
  },
  "solar-deficit-zenith-baseline-channel-split-neutrino-oscillation": {
    "topic:instrumentation-detection": [1, 2, 1],
    "physics-2002-solar-neutrino-deficit": [1.9, 0.8, 2],
    "physics-2015-zenith-baseline": [2.2, 3.2, 3],
    "physics-2015-sno-channel-split": [3.5, 0.8, 4],
    "physics-2015-total-flux-recovery": [3.8, 3.2, 5],
    "physics-2015-oscillation-mass": [4.9, 1.8, 6],
  },
  "cdc-screen-checkpoint-cdk-cyclin-cell-cycle-engine": {
    "topic:cell-biology": [1, 2, 1],
    "medicine-2001-cdc-screen": [1.9, 0.8, 2],
    "medicine-2001-damage-checkpoint": [2.2, 3.2, 3],
    "medicine-2001-cdc2-cdk1": [3.5, 0.8, 4],
    "medicine-2001-cyclin-degradation": [3.8, 3.2, 5],
    "medicine-2001-cyclin-cdk-engine": [4.9, 1.8, 6],
  },
  "variation-selection-linkage-directed-evolution": {
    "topic:molecular-genetic-tools": [1, 2, 1],
    "chemistry-2018-rational-enzyme-design-limit": [1.7, 0.7, 2],
    "chemistry-2018-random-enzyme-library": [2.8, 0.7, 3],
    "chemistry-2018-dmf-functional-selection": [3.9, 0.7, 4],
    "chemistry-2018-iterated-enzyme-evolution": [4.9, 1.45, 5],
    "chemistry-2018-phage-genotype-phenotype-link": [1.8, 3.3, 6],
    "chemistry-2018-antibody-library-panning": [3, 3.3, 7],
    "chemistry-2018-affinity-maturation": [4.1, 3.3, 8],
    "chemistry-2018-human-antibody-drug": [4.9, 2.45, 9],
  },
  "field-randomization-natural-experiment-iv-late": {
    "topic:experiments-causal-methods": [1, 2, 1],
    "economic-sciences-2019-precise-question": [2, 0.7, 2],
    "economic-sciences-2019-random-field-assignment": [3.4, 0.7, 3],
    "economic-sciences-2019-mechanism-external-validity": [4.8, 0.7, 4],
    "economic-sciences-2021-correlation-counterfactual": [1.8, 3.3, 5],
    "economic-sciences-2021-natural-assignment": [2.8, 3.3, 6],
    "economic-sciences-2021-comparison-group": [3.8, 3.3, 7],
    "economic-sciences-2021-noncompliance-iv": [4.8, 3.3, 8],
    "economic-sciences-2021-late-estimand": [4.8, 2, 9],
  },
  "neuron-boundary-chemical-transmission-transmitter-cycle-synaptic-memory": {
    "topic:neuroscience": [1, 2, 1],
    "medicine-1906-silver-stain": [1.8, 0.7, 2],
    "medicine-1906-independent-neuron-synapse": [3.1, 0.7, 3],
    "medicine-1936-frog-heart-transfer": [4.8, 0.8, 4],
    "medicine-1970-quantal-release": [1.8, 3.3, 5],
    "medicine-1970-storage-reuptake": [3.1, 3.3, 6],
    "medicine-2000-dopamine-rescue": [4.8, 3.3, 7],
    "medicine-2000-phosphorylation-cascade": [3.6, 2, 8],
    "medicine-2000-synaptic-memory": [4.9, 2, 9],
  },
  "xray-shadowgraph-projection-reconstruction-clinical-ct": {
    "topic:instrumentation-detection": [1, 2, 1],
    "physics-1901-penetrating-xray": [1.8, 0.7, 2],
    "physics-1901-shadowgraph": [3.1, 0.7, 3],
    "medicine-1979-overlap-problem": [4.8, 0.7, 4],
    "medicine-1979-line-integral-reconstruction": [2.1, 3.3, 5],
    "medicine-1979-scanner-detectors": [3.4, 3.3, 6],
    "medicine-1979-attenuation-matrix": [4.8, 3.3, 7],
    "medicine-1979-brain-to-whole-body": [4.8, 2, 8],
  },
  "spin-energy-associative-memory-boltzmann-learning": {
    "topic:computation-ai": [1, 2, 1],
    "physics-2024-spin-coupled-network": [1.8, 0.7, 2],
    "physics-2024-energy-landscape-memory": [3.2, 0.7, 3],
    "physics-2024-noisy-pattern-reconstruction": [4.8, 0.7, 4],
    "physics-2024-boltzmann-probability-network": [2, 3.3, 5],
    "physics-2024-visible-hidden-nodes": [3.4, 3.3, 6],
    "physics-2024-example-probability-training": [4.8, 3.3, 7],
    "physics-2024-recognise-generate": [4.8, 2, 8],
  },
};

const categoryLabels: Record<string, string> = {
  chemistry: "化学奖",
  "economic-sciences": "经济学奖",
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
