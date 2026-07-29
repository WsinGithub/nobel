"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArticleExperience,
  type ArticleContent,
} from "./ArticleExperience";
import {
  MethodMigrationExplorer,
  type MethodMigrationPilot,
} from "./MethodMigrationExplorer";

type LifeEvent = {
  date: string;
  country?: string;
};

type Affiliation = {
  organization: string;
  country?: string;
};

type Laureate = {
  id: string;
  name: string;
  share: string;
  motivation: string;
  born?: LifeEvent;
  died?: LifeEvent;
  approx_award_age: number | null;
  affiliations: Affiliation[];
  work: string;
  role?: {
    summary: string;
    tags: string[];
  } | null;
};

type DisplayFigure = {
  src: string;
  source_id: string;
  alt: string;
  caption?: string | null;
  credit: string;
};

type ConceptTag = {
  id: string;
  label: string;
  label_en: string;
  axis: "domain" | "method" | "application";
  role: "primary" | "supporting";
};

type PrizeDisplay = {
  label: string;
  one_liner: string;
  tags: ConceptTag[];
  figure?: DisplayFigure;
};

type StoryNote = {
  text: string;
  sources: string[];
};

type Contribution = {
  id?: string;
  title: string;
  laureate_ids: string[];
  story?: {
    question: StoryNote;
    advance: StoryNote;
    significance: StoryNote;
    validation?: StoryNote[];
  };
  tags?: string[];
};

type Representation = {
  format: string;
  language: string;
  url: string;
};

type Source = {
  id: string;
  title: string | null;
  kind: string;
  laureate_ids: string[];
  representations: Representation[];
};

type Prize = {
  id: string;
  category: string;
  category_label: string;
  year: number;
  title: string;
  display: PrizeDisplay;
  search_keywords: string[];
  statement: string;
  motivations: string[];
  laureates: Laureate[];
  contributions: Contribution[];
  sources: Source[];
  slide_count: number;
  slides: Source[];
};

type Ranking = {
  name?: string;
  code?: string;
  laureate_affiliations: number;
  prize_count: number;
};

type AgeRank = {
  prize_id: string;
  category: string;
  year: number;
  laureate: string;
  age: number;
};

type ClusterAxis = {
  id: string;
  label: string;
  description: string;
};

type ClusterRelated = {
  id: string;
  label: string;
  axis: string;
  shared_prize_count: number;
  relation: "co-occurrence";
};

type Cluster = {
  id: string;
  label: string;
  label_en: string;
  axis: "domain" | "method" | "application";
  description: string;
  fallback: boolean;
  prize_ids: string[];
  prize_count: number;
  prize_titles: string[];
  related: ClusterRelated[];
};

export type Catalog = {
  methodology: {
    institution_count: string;
    country_count: string;
    age: string;
    clusters: string;
  };
  stats: {
    prizes: number;
    laureates: number;
    sources: number;
    p0_slides: number;
    year_min: number;
    year_max: number;
  };
  categories: { id: string; label: string }[];
  prizes: Prize[];
  rankings: {
    institutions: Ranking[];
    countries: Ranking[];
    youngest: AgeRank[];
    oldest: AgeRank[];
    age_method: string;
  };
  clusters: Cluster[];
  cluster_axes: ClusterAxis[];
};

type View = "browse" | "articles" | "insights" | "clusters" | "methods";

type AtlasRoute = {
  view: View;
  selectedId: string;
  selectedCluster: string;
  selectedMethodRoute: string;
  selectedMethodNode: string;
  selectedMethodEdge: string | null;
  selectedArticle: string | null;
  articleAnchor: string | null;
};

const atlasHistoryKey = "nobelAtlas";

const viewLabels: { id: View; label: string; index: string }[] = [
  { id: "browse", label: "浏览奖项", index: "01" },
  { id: "articles", label: "专题文章", index: "02" },
  { id: "insights", label: "统计洞察", index: "03" },
  { id: "clusters", label: "主题索引", index: "04" },
  { id: "methods", label: "方法迁移", index: "05" },
];

function isView(value: string | null): value is View {
  return viewLabels.some((item) => item.id === value);
}

function atlasUrl(route: AtlasRoute) {
  const url = new URL(window.location.href);
  url.searchParams.set("view", route.view);
  url.searchParams.delete("prize");
  url.searchParams.delete("concept");
  url.searchParams.delete("route");
  url.searchParams.delete("node");
  url.searchParams.delete("edge");
  url.searchParams.delete("article");
  url.hash = "";

  if (route.view === "browse") {
    url.searchParams.set("prize", route.selectedId);
  } else if (route.view === "clusters") {
    url.searchParams.set("concept", route.selectedCluster);
  } else if (route.view === "methods") {
    url.searchParams.set("route", route.selectedMethodRoute);
    url.searchParams.set("node", route.selectedMethodNode);
    if (route.selectedMethodEdge) {
      url.searchParams.set("edge", route.selectedMethodEdge);
    }
  } else if (route.view === "articles" && route.selectedArticle) {
    url.searchParams.set("article", route.selectedArticle);
    if (route.articleAnchor) {
      url.hash = route.articleAnchor;
    }
  }

  return `${url.pathname}${url.search}${url.hash}`;
}

function atlasRouteFromLocation(
  catalog: Catalog,
  methodMigration: MethodMigrationPilot,
  articleContent: ArticleContent,
  fallback: AtlasRoute,
): AtlasRoute {
  const params = new URLSearchParams(window.location.search);
  const viewParam = params.get("view");
  const prizeParam = params.get("prize");
  const conceptParam = params.get("concept");
  const methodRouteParam = params.get("route");
  const methodNodeParam = params.get("node");
  const methodEdgeParam = params.get("edge");
  const articleParam = params.get("article");
  const selectedId = catalog.prizes.some(
    (prize) => prize.id === prizeParam,
  )
    ? prizeParam!
    : fallback.selectedId;
  const selectedCluster = catalog.clusters.some(
    (cluster) => cluster.id === conceptParam,
  )
    ? conceptParam!
    : fallback.selectedCluster;
  const selectedMethodRoute =
    methodMigration.routes.find((route) => route.id === methodRouteParam)?.id ??
    fallback.selectedMethodRoute;
  const activeMethodRoute =
    methodMigration.routes.find((route) => route.id === selectedMethodRoute) ??
    methodMigration.routes[0];
  const selectedMethodNode = activeMethodRoute.node_ids.includes(methodNodeParam ?? "")
    ? methodNodeParam!
    : `topic:${activeMethodRoute.canonical_topic.id}`;
  const requestedMethodEdge = methodMigration.edges.find(
    (edge) => edge.id === methodEdgeParam,
  );
  const selectedMethodEdge =
    activeMethodRoute.edge_ids.includes(methodEdgeParam ?? "") &&
    requestedMethodEdge?.kind !== "editorial-hypothesis" &&
    (requestedMethodEdge?.source === selectedMethodNode ||
      requestedMethodEdge?.target === selectedMethodNode)
      ? methodEdgeParam
      : null;
  const selectedArticle =
    articleContent.articles.find(
      (article) => article.locale === "zh-CN" && article.slug === articleParam,
    )?.slug ?? null;
  const articleAnchor =
    selectedArticle && window.location.hash.length > 1
      ? decodeURIComponent(window.location.hash.slice(1))
      : null;
  const view = isView(viewParam)
    ? viewParam
    : methodRouteParam
      ? "methods"
      : articleParam
        ? "articles"
      : conceptParam
      ? "clusters"
      : prizeParam
        ? "browse"
        : fallback.view;

  return {
    view,
    selectedId,
    selectedCluster,
    selectedMethodRoute,
    selectedMethodNode,
    selectedMethodEdge,
    selectedArticle,
    articleAnchor,
  };
}

const countryNames: Record<string, string> = {
  AR: "Argentina",
  AU: "Australia",
  CA: "Canada",
  CH: "Switzerland",
  DE: "Germany",
  FR: "France",
  GB: "United Kingdom",
  IL: "Israel",
  JP: "Japan",
  JO: "Jordan",
  NL: "Netherlands",
  US: "United States",
};

const roleTagLabels: Record<string, string> = {
  conceptual: "概念 · 理论",
  empirical: "实验 · 实证",
  engineering: "工程 · 成熟",
};

function roleTagLabel(tag: string) {
  return roleTagLabels[tag] ?? tag.replaceAll("-", " ");
}

function sourceLabel(kind: string) {
  const labels: Record<string, string> = {
    summary: "Official summary",
    "laureate-facts": "Laureate facts",
    "press-release": "Press release",
    "popular-information": "Popular information",
    "scientific-background": "Scientific background",
    "nobel-lecture": "Nobel lecture",
    "lecture-slides": "Lecture slides",
  };
  return labels[kind] ?? kind.replaceAll("-", " ");
}

function firstOfficialUrl(source: Source) {
  return source.representations[0]?.url ?? "#";
}

function laureateNames(prize: Prize, ids: string[]) {
  return ids
    .map((id) => prize.laureates.find((laureate) => laureate.id === id)?.name)
    .filter(Boolean)
    .join(" · ");
}

const prefetchedFigureSources = new Set<string>();
const pendingFigurePreloads = new Map<string, HTMLImageElement>();

function preloadFigure(src?: string) {
  if (
    !src ||
    typeof Image === "undefined" ||
    prefetchedFigureSources.has(src) ||
    pendingFigurePreloads.has(src)
  ) {
    return;
  }

  const image = new Image();
  pendingFigurePreloads.set(src, image);
  image.decoding = "async";
  image.onload = () => {
    pendingFigurePreloads.delete(src);
    prefetchedFigureSources.add(src);
  };
  image.onerror = () => {
    pendingFigurePreloads.delete(src);
  };
  image.src = src;
}

function PrizeCard({
  prize,
  selected,
  onSelect,
  onPreload,
  onOpenConcept,
}: {
  prize: Prize;
  selected: boolean;
  onSelect: () => void;
  onPreload: () => void;
  onOpenConcept: (id: string) => void;
}) {
  return (
    <article className={`prize-card${selected ? " selected" : ""}`}>
      <button
        aria-pressed={selected}
        className="prize-card-select"
        onFocus={onPreload}
        onClick={onSelect}
        onPointerEnter={onPreload}
        type="button"
      >
        <div className="card-meta">
          <span className="year">{prize.year}</span>
          <span>{prize.category_label}</span>
        </div>
        <h3>{prize.display.label}</h3>
        <p>{prize.display.one_liner}</p>
      </button>
      <div className="card-tags" aria-label="奖项主题">
        {prize.display.tags.map((tag) => (
          <button
            className={tag.role === "primary" ? "primary" : ""}
            key={tag.id}
            onClick={() => onOpenConcept(tag.id)}
            title={`${tag.label_en} · 打开主题索引`}
            type="button"
          >
            {tag.label}
          </button>
        ))}
      </div>
    </article>
  );
}

type FigureLoadStatus = "loading" | "ready" | "error";

function OverviewFigure({ figure }: { figure: DisplayFigure }) {
  const [status, setStatus] = useState<FigureLoadStatus>("loading");
  const [showLoadingStatus, setShowLoadingStatus] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const image = imageRef.current;
    if (!image?.complete) return;
    setStatus(image.naturalWidth > 0 ? "ready" : "error");
  }, [attempt, figure.src]);

  useEffect(() => {
    if (status !== "loading") return;
    const timer = window.setTimeout(() => setShowLoadingStatus(true), 120);
    return () => window.clearTimeout(timer);
  }, [attempt, status]);

  const retry = () => {
    setStatus("loading");
    setShowLoadingStatus(false);
    setAttempt((current) => current + 1);
  };

  return (
    <figure className="overview-figure">
      <div
        aria-busy={status === "loading"}
        className="overview-media"
        data-state={status}
      >
        {status === "loading" && showLoadingStatus && (
          <div className="overview-media-status" role="status">
            <span aria-hidden="true" className="overview-coordinate-mark" />
            <span>Mapping…</span>
          </div>
        )}
        {status === "error" && (
          <div className="overview-media-error" role="status">
            <span>Image unavailable</span>
            <button
              aria-label="Retry overview image"
              onClick={retry}
              type="button"
            >
              Retry
            </button>
          </div>
        )}
        {/* Derived local assets keep their source aspect ratios. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt={figure.alt}
          className={`overview-image${status === "ready" ? " is-ready" : ""}`}
          decoding="async"
          key={`${figure.src}:${attempt}`}
          onError={() => setStatus("error")}
          onLoad={() => setStatus("ready")}
          ref={imageRef}
          src={figure.src}
        />
      </div>
      <figcaption>
        {figure.caption && <span>{figure.caption}</span>}
        <small>{figure.credit}</small>
      </figcaption>
    </figure>
  );
}

function Dossier({
  prize,
  onOpenConcept,
  onOpenArticle,
  relatedArticles,
}: {
  prize: Prize;
  onOpenConcept: (id: string) => void;
  onOpenArticle: (slug: string, anchor: string) => void;
  relatedArticles: ArticleContent["backlinks_by_prize"][string];
}) {
  const [selectedWorkKey, setSelectedWorkKey] = useState(
    `${prize.id}:${prize.laureates[0]?.id ?? ""}`,
  );
  const activeLaureate =
    prize.laureates.find(
      (laureate) => selectedWorkKey === `${prize.id}:${laureate.id}`,
    ) ?? prize.laureates[0];
  const nonFactSources = prize.sources.filter(
    (source) =>
      source.kind !== "summary" &&
      source.kind !== "laureate-facts" &&
      source.kind !== "lecture-slides" &&
      source.kind !== "figure",
  );

  return (
    <article className="dossier" id="dossier">
      <header className="dossier-header">
        <div className="dossier-meta">
          <span>
            {prize.category_label} · {prize.year}
          </span>
          <span className="p0-chip">
            {prize.slide_count} lecture slide
            {prize.slide_count === 1 ? "" : "s"}
          </span>
        </div>
        <h2 className="dossier-title">{prize.title}</h2>
      </header>

      <section
        className={`visual-abstract${
          prize.display.figure ? " has-figure" : ""
        }`}
      >
        <div className="visual-abstract-copy">
          <span className="section-kicker">At a glance</span>
          <h3>{prize.display.label}</h3>
          <p>{prize.display.one_liner}</p>
          {prize.display.tags.length > 0 && (
            <div className="overview-tags">
              {prize.display.tags.map((tag) => (
                <button
                  className={tag.role === "primary" ? "primary" : ""}
                  key={tag.id}
                  onClick={() => onOpenConcept(tag.id)}
                  title={`${tag.label_en} · 打开主题索引`}
                  type="button"
                >
                  {tag.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {prize.display.figure && (
          <OverviewFigure
            figure={prize.display.figure}
            key={prize.display.figure.src}
          />
        )}
      </section>

      {relatedArticles.length > 0 && (
        <section className="dossier-article-links" aria-labelledby="related-essays-title">
          <span className="section-kicker">Backlinks</span>
          <h3 id="related-essays-title">相关专题文章</h3>
          <div>
            {relatedArticles.map((article) => (
              <a
                href={article.source_route}
                key={article.article_id}
                onClick={(event) => {
                  event.preventDefault();
                  onOpenArticle(article.article_slug, article.source_block_id);
                }}
              >
                <span>{article.article_title}</span>
                <span aria-hidden="true">→</span>
              </a>
            ))}
          </div>
        </section>
      )}

      <section className="dossier-section">
        <div className="section-title-row">
          <h3>Prize motivation</h3>
          <span>Official wording</span>
        </div>
        <div className="motivation-list">
          {prize.motivations.map((motivation) => (
            <div className="motivation" key={motivation}>
              “{motivation}”
            </div>
          ))}
        </div>
      </section>

      <section className="dossier-section">
        <div className="section-title-row">
          <h3>Laureates · Who did what?</h3>
          <span>贡献概览 · {prize.laureates.length} 位获奖者</span>
        </div>
        <div
          className="laureate-grid"
          data-count={Math.min(prize.laureates.length, 3)}
        >
          {prize.laureates.map((laureate) => (
            <button
              aria-label={`阅读 ${laureate.name} 的官方 Work`}
              aria-pressed={activeLaureate?.id === laureate.id}
              className={`laureate-card${
                activeLaureate?.id === laureate.id ? " active" : ""
              }`}
              key={laureate.id}
              onClick={() =>
                setSelectedWorkKey(`${prize.id}:${laureate.id}`)
              }
              type="button"
            >
              <span className="laureate-name">{laureate.name}</span>
              <span className="role-summary">
                {laureate.role?.summary ?? laureate.motivation}
              </span>
              {laureate.role && laureate.role.tags.length > 0 && (
                <span className="role-tags">
                  {laureate.role.tags.map((tag) => (
                    <span key={tag}>{roleTagLabel(tag)}</span>
                  ))}
                </span>
              )}
              <span className="affiliation">
                {laureate.affiliations
                  .map(
                    (affiliation) =>
                      `${affiliation.organization}${
                        affiliation.country
                          ? `, ${countryNames[affiliation.country] ?? affiliation.country}`
                          : ""
                      }`,
                  )
                  .join(" · ")}
              </span>
              <span className="laureate-meta">
                <span>奖金份额 · {laureate.share}</span>
                {laureate.approx_award_age !== null && (
                  <span>获奖时约 {laureate.approx_award_age} 岁</span>
                )}
              </span>
            </button>
          ))}
        </div>
        {activeLaureate && (
          <div className="work-reader">
            <header className="work-reader-header">
              <div>
                <span className="section-kicker">Official Work</span>
                <h4>{activeLaureate.name}</h4>
              </div>
            </header>
            <p>{activeLaureate.work}</p>
          </div>
        )}
      </section>

      {prize.contributions.length > 0 && (
        <section className="dossier-section">
          <div className="section-title-row">
            <h3>Scientific contribution</h3>
            <span>Research synthesis</span>
          </div>
          <div className="contribution-list">
            {prize.contributions.map((contribution) => (
              <article className="contribution-card" key={contribution.title}>
                <h4>{contribution.title}</h4>
                <span>
                  {laureateNames(prize, contribution.laureate_ids) ||
                    "Shared contribution"}
                </span>
                {contribution.story && (
                  <div className="story-grid">
                    <div className="story-block">
                      <span>Question</span>
                      <p>{contribution.story.question.text}</p>
                    </div>
                    <div className="story-block">
                      <span>Advance</span>
                      <p>{contribution.story.advance.text}</p>
                    </div>
                    <div className="story-block">
                      <span>Significance</span>
                      <p>{contribution.story.significance.text}</p>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="dossier-section">
        <div className="section-title-row">
          <h3>Lecture slides</h3>
          <span>Official lecture materials</span>
        </div>
        {prize.slides.length > 0 ? (
          <div className="slides-list">
            {prize.slides.map((slide) => (
              <a
                className="slide-link"
                href={firstOfficialUrl(slide)}
                key={slide.id}
                rel="noreferrer"
                target="_blank"
              >
                <div className="slide-copy">
                  <strong>{slide.title}</strong>
                  <span>{laureateNames(prize, slide.laureate_ids)}</span>
                </div>
                <span className="slide-action">查看 PDF ↗</span>
              </a>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            No separate official lecture slides are currently available.
          </div>
        )}
      </section>

      {nonFactSources.length > 0 && (
        <section className="dossier-section">
          <div className="section-title-row">
            <h3>Research sources</h3>
            <span>{nonFactSources.length} references</span>
          </div>
          <div className="source-list">
            {nonFactSources.map((source) => (
              <a
                className="source-link"
                href={firstOfficialUrl(source)}
                key={source.id}
                rel="noreferrer"
                target="_blank"
              >
                <div>
                  <strong>{source.title ?? sourceLabel(source.kind)}</strong>
                  <div className="source-meta">
                    <span>{sourceLabel(source.kind)}</span>
                    <span>
                      {Array.from(
                        new Set(
                          source.representations.map((representation) =>
                            representation.format.toUpperCase(),
                          ),
                        ),
                      ).join(" · ")}
                    </span>
                  </div>
                </div>
                <span className="source-action">Open ↗</span>
              </a>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

function RankingList({
  items,
  name,
}: {
  items: Ranking[];
  name: (item: Ranking) => string;
}) {
  const max = Math.max(
    1,
    ...items.slice(0, 8).map((item) => item.laureate_affiliations),
  );
  return (
    <div className="ranking-list">
      {items.slice(0, 8).map((item) => (
        <div className="ranking-row" key={name(item)}>
          <strong title={name(item)}>{name(item)}</strong>
          <div className="rank-bar" aria-hidden="true">
            <span
              style={{
                width: `${(item.laureate_affiliations / max) * 100}%`,
              }}
            />
          </div>
          <b>{item.laureate_affiliations}</b>
        </div>
      ))}
    </div>
  );
}

function AgeList({ items }: { items: AgeRank[] }) {
  return (
    <div>
      {items.slice(0, 6).map((item) => (
        <div className="age-row" key={`${item.prize_id}-${item.laureate}`}>
          <strong>
            {item.laureate}
            <small>
              {" "}
              · {item.category} {item.year}
            </small>
          </strong>
          <span>≈{item.age}</span>
        </div>
      ))}
    </div>
  );
}

function InsightsView({ catalog }: { catalog: Catalog }) {
  return (
    <>
      <div className="view-heading">
        <div>
          <span className="section-kicker">Dataset insights</span>
          <h2>从事实记录生成统计</h2>
        </div>
        <p>
          当前只有 {catalog.stats.prizes} 个试点奖项，排行榜用于验证口径，不代表完整诺奖历史。
        </p>
      </div>
      <div className="insight-grid">
        <article className="insight-card">
          <span className="section-kicker">Institutions</span>
          <h3>获奖时机构</h3>
          <p className="insight-note">
            统计 laureate–award affiliation；多重单位分别计数。
          </p>
          <RankingList
            items={catalog.rankings.institutions}
            name={(item) => item.name ?? ""}
          />
        </article>
        <article className="insight-card">
          <span className="section-kicker">Countries</span>
          <h3>获奖时机构国家</h3>
          <p className="insight-note">
            不是国籍，也不是出生国家；仅使用官网获奖时单位。
          </p>
          <RankingList
            items={catalog.rankings.countries}
            name={(item) => countryNames[item.code ?? ""] ?? item.code ?? ""}
          />
        </article>
        <article className="insight-card wide">
          <span className="section-kicker">Age at award</span>
          <h3>最年轻与最年长</h3>
          <p className="insight-note">
            {catalog.rankings.age_method} 暂不宣称精确到授奖日。
          </p>
          <div className="age-columns">
            <div>
              <h4>Youngest in pilot</h4>
              <AgeList items={catalog.rankings.youngest} />
            </div>
            <div>
              <h4>Oldest in pilot</h4>
              <AgeList items={catalog.rankings.oldest} />
            </div>
          </div>
        </article>
      </div>
    </>
  );
}

function ClustersView({
  catalog,
  selectedCluster,
  setSelectedCluster,
  openPrize,
}: {
  catalog: Catalog;
  selectedCluster: string;
  setSelectedCluster: (id: string) => void;
  openPrize: (id: string) => void;
}) {
  const cluster =
    catalog.clusters.find((item) => item.id === selectedCluster) ??
    catalog.clusters[0];
  const activeAxis =
    catalog.cluster_axes.find((item) => item.id === cluster.axis) ??
    catalog.cluster_axes[0];
  const axisClusters = catalog.clusters.filter(
    (item) =>
      item.axis === activeAxis.id &&
      !item.fallback &&
      item.prize_count > 0,
  );
  const prizes = cluster.prize_ids
    .map((id) => catalog.prizes.find((prize) => prize.id === id))
    .filter((prize): prize is Prize => Boolean(prize));

  const selectAxis = (axisId: string) => {
    const next =
      catalog.clusters.find(
        (item) =>
          item.axis === axisId &&
          !item.fallback &&
          item.prize_count > 0,
      ) ?? catalog.clusters.find((item) => item.axis === axisId);
    if (next) setSelectedCluster(next.id);
  };

  const selectRelated = (id: string) => {
    setSelectedCluster(id);
    requestAnimationFrame(() =>
      document
        .getElementById("concept-detail")
        ?.scrollIntoView({ block: "start" }),
    );
  };

  return (
    <>
      <div className="view-heading">
        <div>
          <span className="section-kicker">Research lenses</span>
          <h2>按研究视角探索奖项</h2>
        </div>
        <p>
          原始编辑标签保留用于搜索与审计；这里展示经过规范化的粗粒度概念。
          同一奖项可以同时出现在多个研究视角中。
        </p>
      </div>

      <nav className="cluster-lenses" aria-label="主题研究视角">
        {catalog.cluster_axes.map((axis) => {
          const conceptCount = catalog.clusters.filter(
            (item) =>
              item.axis === axis.id &&
              !item.fallback &&
              item.prize_count > 0,
          ).length;
          return (
            <button
              aria-pressed={axis.id === activeAxis.id}
              className={axis.id === activeAxis.id ? "active" : ""}
              key={axis.id}
              onClick={() => selectAxis(axis.id)}
              type="button"
            >
              <span>{axis.label}</span>
              <small>{conceptCount} 个概念</small>
            </button>
          );
        })}
      </nav>

      <div className="cluster-axis-intro">
        <span>{activeAxis.label}</span>
        <p>{activeAxis.description}</p>
      </div>

      <div className="cluster-grid">
        {axisClusters.map((item) => (
          <button
            aria-pressed={item.id === cluster.id}
            className={`cluster-card${
              item.id === cluster.id ? " active" : ""
            }`}
            key={item.id}
            onClick={() => setSelectedCluster(item.id)}
            type="button"
          >
            <span className="cluster-kind">{item.label_en}</span>
            <h3>{item.label}</h3>
            <p>{item.description}</p>
            <div className="cluster-footer">
              <span>{item.prize_count} 个奖项</span>
              <span>查看 →</span>
            </div>
          </button>
        ))}
      </div>

      <section className="cluster-results" id="concept-detail">
        <header className="cluster-results-header">
          <div>
            <span className="section-kicker">{cluster.label_en}</span>
            <h3>{cluster.label}</h3>
            <p>{cluster.description}</p>
          </div>
          <strong>{cluster.prize_count}</strong>
        </header>

        {cluster.related.length > 0 && (
          <div className="related-track">
            <div className="related-track-label">
              <span>统计关联</span>
              <small>共同出现不代表语义或因果关系</small>
            </div>
            <div className="related-track-items">
              {cluster.related.map((related) => (
                <button
                  key={related.id}
                  onClick={() => selectRelated(related.id)}
                  type="button"
                >
                  <span>{related.label}</span>
                  <small>{related.shared_prize_count} 项共同出现</small>
                </button>
              ))}
            </div>
          </div>
        )}

        {prizes.length > 0 ? (
          <div className="cluster-prizes">
            {prizes.map((prize) => (
              <button
                className="cluster-prize"
                key={prize.id}
                onClick={() => openPrize(prize.id)}
                type="button"
              >
                <span>
                  {prize.year} · {prize.category_label}
                </span>
                <strong>{prize.display.label}</strong>
              </button>
            ))}
          </div>
        ) : (
          <div className="empty-state">当前没有映射到这个概念的奖项。</div>
        )}
      </section>
    </>
  );
}

export function NobelExplorer({
  catalog,
  methodMigration,
  articleContent,
}: {
  catalog: Catalog;
  methodMigration: MethodMigrationPilot;
  articleContent: ArticleContent;
}) {
  const defaultPrizeId =
    catalog.prizes.find((prize) => prize.id === "chemistry/2025")?.id ??
    catalog.prizes[0].id;
  const defaultClusterId =
    catalog.clusters.find(
      (cluster) => !cluster.fallback && cluster.prize_count > 0,
    )?.id ?? catalog.clusters[0].id;
  const defaultMethodRoute = methodMigration.routes[0];
  const defaultMethodRouteId = defaultMethodRoute.id;
  const defaultMethodNodeId = `topic:${defaultMethodRoute.canonical_topic.id}`;

  const [view, setView] = useState<View>("browse");
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("newest");
  const [selectedId, setSelectedId] = useState(defaultPrizeId);
  const [selectedCluster, setSelectedCluster] =
    useState(defaultClusterId);
  const [selectedMethodRoute, setSelectedMethodRoute] =
    useState(defaultMethodRouteId);
  const [selectedMethodNode, setSelectedMethodNode] =
    useState(defaultMethodNodeId);
  const [selectedMethodEdge, setSelectedMethodEdge] = useState<string | null>(
    null,
  );
  const [selectedArticle, setSelectedArticle] = useState<string | null>(null);
  const [articleAnchor, setArticleAnchor] = useState<string | null>(null);
  const routeRef = useRef<AtlasRoute>({
    view: "browse",
    selectedId: defaultPrizeId,
    selectedCluster: defaultClusterId,
    selectedMethodRoute: defaultMethodRouteId,
    selectedMethodNode: defaultMethodNodeId,
    selectedMethodEdge: null,
    selectedArticle: null,
    articleAnchor: null,
  });
  const historyReadyRef = useRef(false);
  const restoringHistoryRef = useRef(false);

  useEffect(() => {
    routeRef.current = {
      view,
      selectedId,
      selectedCluster,
      selectedMethodRoute,
      selectedMethodNode,
      selectedMethodEdge,
      selectedArticle,
      articleAnchor,
    };
  }, [
    articleAnchor,
    selectedArticle,
    selectedCluster,
    selectedId,
    selectedMethodEdge,
    selectedMethodNode,
    selectedMethodRoute,
    view,
  ]);

  useEffect(() => {
    if (view !== "articles" || restoringHistoryRef.current) return;
    let frame: number | undefined;
    let settleTimer: number | undefined;
    let remainingFrames = 8;
    let locationAnchor = "";
    try {
      locationAnchor = window.location.hash
        ? decodeURIComponent(window.location.hash.slice(1))
        : "";
    } catch {
      locationAnchor = "";
    }
    const targetId = selectedArticle
      ? articleAnchor ?? locationAnchor ?? "article-reading-view"
      : "article-collection";
    const alignTarget = () => {
      document
        .getElementById(targetId || "article-reading-view")
        ?.scrollIntoView({ block: "start", behavior: "auto" });
      remainingFrames -= 1;
      if (remainingFrames > 0) {
        frame = window.requestAnimationFrame(alignTarget);
      }
    };
    frame = window.requestAnimationFrame(alignTarget);
    if (selectedArticle && (articleAnchor || locationAnchor)) {
      settleTimer = window.setTimeout(() => {
        document
          .getElementById(targetId)
          ?.scrollIntoView({ block: "start", behavior: "auto" });
      }, 350);
    }
    return () => {
      if (frame !== undefined) window.cancelAnimationFrame(frame);
      if (settleTimer !== undefined) window.clearTimeout(settleTimer);
    };
  }, [articleAnchor, selectedArticle, view]);

  useEffect(() => {
    const originalScrollRestoration = window.history.scrollRestoration;
    let scrollFrame: number | undefined;
    let restoreFrame: number | undefined;
    let settleFrame: number | undefined;

    const historyRecord = (state: unknown) =>
      state && typeof state === "object"
        ? (state as Record<string, unknown>)
        : {};

    const storedScrollY = (state: unknown) => {
      const atlasState = historyRecord(state)[atlasHistoryKey];
      if (!atlasState || typeof atlasState !== "object") return 0;
      const scrollY = (atlasState as Record<string, unknown>).scrollY;
      return typeof scrollY === "number" ? scrollY : 0;
    };

    const applyRoute = (route: AtlasRoute) => {
      routeRef.current = route;
      setView(route.view);
      setSelectedId(route.selectedId);
      setSelectedCluster(route.selectedCluster);
      setSelectedMethodRoute(route.selectedMethodRoute);
      setSelectedMethodNode(route.selectedMethodNode);
      setSelectedMethodEdge(route.selectedMethodEdge);
      setSelectedArticle(route.selectedArticle);
      setArticleAnchor(route.articleAnchor);
    };

    const restoreRoute = (event: PopStateEvent) => {
      restoringHistoryRef.current = true;
      applyRoute(
        atlasRouteFromLocation(
          catalog,
          methodMigration,
          articleContent,
          routeRef.current,
        ),
      );
      const scrollY = storedScrollY(event.state);
      restoreFrame = window.requestAnimationFrame(() => {
        settleFrame = window.requestAnimationFrame(() => {
          window.scrollTo({ top: scrollY, behavior: "auto" });
          restoringHistoryRef.current = false;
        });
      });
    };

    const initial = atlasRouteFromLocation(
      catalog,
      methodMigration,
      articleContent,
      routeRef.current,
    );
    applyRoute(initial);
    window.history.scrollRestoration = "manual";
    window.history.replaceState(
      {
        ...historyRecord(window.history.state),
        [atlasHistoryKey]: { scrollY: window.scrollY },
      },
      "",
      atlasUrl(initial),
    );
    historyReadyRef.current = true;

    const handleScroll = () => {
      if (
        restoringHistoryRef.current ||
        scrollFrame !== undefined
      ) {
        return;
      }
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = undefined;
        window.history.replaceState(
          {
            ...historyRecord(window.history.state),
            [atlasHistoryKey]: { scrollY: window.scrollY },
          },
          "",
        );
      });
    };

    window.addEventListener("popstate", restoreRoute);
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      historyReadyRef.current = false;
      window.history.scrollRestoration = originalScrollRestoration;
      window.removeEventListener("popstate", restoreRoute);
      window.removeEventListener("scroll", handleScroll);
      if (scrollFrame !== undefined) {
        window.cancelAnimationFrame(scrollFrame);
      }
      if (restoreFrame !== undefined) {
        window.cancelAnimationFrame(restoreFrame);
      }
      if (settleFrame !== undefined) {
        window.cancelAnimationFrame(settleFrame);
      }
    };
  }, [
    catalog,
    articleContent,
    defaultClusterId,
    defaultMethodNodeId,
    defaultMethodRouteId,
    defaultPrizeId,
    methodMigration,
  ]);

  useEffect(() => {
    let frame: number | undefined;
    try {
      if (
        window.localStorage.getItem("nobel-atlas:rail-collapsed") === "true"
      ) {
        frame = window.requestAnimationFrame(() => setRailCollapsed(true));
      }
    } catch {
      // Keep the default expanded state when browser storage is unavailable.
    }
    return () => {
      if (frame !== undefined) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, []);

  const toggleRail = () => {
    setRailCollapsed((current) => {
      const next = !current;
      try {
        window.localStorage.setItem(
          "nobel-atlas:rail-collapsed",
          String(next),
        );
      } catch {
        // The layout still works when browser storage is unavailable.
      }
      return next;
    });
  };

  const filteredPrizes = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return catalog.prizes
      .filter(
        (prize) =>
          category === "all" || prize.category === category,
      )
      .filter((prize) => {
        if (!normalized) return true;
        const haystack = [
          prize.title,
          prize.display.label,
          prize.display.one_liner,
          ...prize.display.tags.flatMap((tag) => [
            tag.id,
            tag.label,
            tag.label_en,
          ]),
          ...prize.search_keywords,
          prize.statement,
          ...prize.motivations,
          ...prize.laureates.flatMap((laureate) => [
            laureate.name,
            laureate.motivation,
            laureate.work,
            laureate.role?.summary ?? "",
            ...(laureate.role?.tags ?? []),
            ...laureate.affiliations.flatMap((affiliation) => [
              affiliation.organization,
              affiliation.country ?? "",
            ]),
          ]),
          ...prize.contributions.flatMap((contribution) => [
            contribution.title,
            ...(contribution.tags ?? []),
            contribution.story?.question.text ?? "",
            contribution.story?.advance.text ?? "",
            contribution.story?.significance.text ?? "",
            ...(contribution.story?.validation ?? []).map(
              (note) => note.text,
            ),
          ]),
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(normalized);
      })
      .sort((a, b) =>
        sort === "newest" ? b.year - a.year : a.year - b.year,
      );
  }, [catalog.prizes, category, query, sort]);

  const selectedPrize =
    filteredPrizes.find((prize) => prize.id === selectedId) ??
    filteredPrizes[0] ??
    null;

  const navigate = (updates: Partial<AtlasRoute>) => {
    const nextRoute = { ...routeRef.current, ...updates };
    if (
      nextRoute.view === routeRef.current.view &&
      nextRoute.selectedId === routeRef.current.selectedId &&
      nextRoute.selectedCluster === routeRef.current.selectedCluster &&
      nextRoute.selectedMethodRoute ===
        routeRef.current.selectedMethodRoute &&
      nextRoute.selectedMethodNode === routeRef.current.selectedMethodNode &&
      nextRoute.selectedMethodEdge === routeRef.current.selectedMethodEdge &&
      nextRoute.selectedArticle === routeRef.current.selectedArticle &&
      nextRoute.articleAnchor === routeRef.current.articleAnchor
    ) {
      return;
    }

    if (historyReadyRef.current) {
      const currentState =
        window.history.state && typeof window.history.state === "object"
          ? (window.history.state as Record<string, unknown>)
          : {};
      window.history.replaceState(
        {
          ...currentState,
          [atlasHistoryKey]: { scrollY: window.scrollY },
        },
        "",
      );
      window.history.pushState(
        {
          ...currentState,
          [atlasHistoryKey]: { scrollY: window.scrollY },
        },
        "",
        atlasUrl(nextRoute),
      );
    }

    routeRef.current = nextRoute;
    setView(nextRoute.view);
    setSelectedId(nextRoute.selectedId);
    setSelectedCluster(nextRoute.selectedCluster);
    setSelectedMethodRoute(nextRoute.selectedMethodRoute);
    setSelectedMethodNode(nextRoute.selectedMethodNode);
    setSelectedMethodEdge(nextRoute.selectedMethodEdge);
    setSelectedArticle(nextRoute.selectedArticle);
    setArticleAnchor(nextRoute.articleAnchor);
  };

  const navigateView = (nextView: View) => {
    navigate({
      view: nextView,
      selectedArticle: nextView === "articles" ? null : routeRef.current.selectedArticle,
      articleAnchor: null,
    });
  };

  const changeCategory = (id: string) => {
    setCategory(id);
    navigateView("browse");
  };

  const openPrize = (id: string) => {
    setCategory("all");
    setQuery("");
    navigate({ selectedId: id, view: "browse" });
    requestAnimationFrame(() =>
      document.getElementById("dossier")?.scrollIntoView({ block: "start" }),
    );
  };

  const openConcept = (id: string) => {
    if (!catalog.clusters.some((cluster) => cluster.id === id)) return;
    navigate({ selectedCluster: id, view: "clusters" });
    requestAnimationFrame(() =>
      document
        .getElementById("concept-detail")
        ?.scrollIntoView({ block: "start" }),
    );
  };

  const openArticle = (slug: string | null, anchor: string | null = null) => {
    if (
      slug &&
      !articleContent.articles.some(
        (article) => article.locale === "zh-CN" && article.slug === slug,
      )
    ) {
      return;
    }
    navigate({
      selectedArticle: slug,
      articleAnchor: slug ? anchor : null,
      view: "articles",
    });
  };

  const selectPrize = (id: string) => {
    if (id === selectedId) return;
    navigate({ selectedId: id });
    requestAnimationFrame(() =>
      document.getElementById("dossier")?.scrollIntoView({ block: "start" }),
    );
  };

  const selectCluster = (id: string) => {
    if (!catalog.clusters.some((cluster) => cluster.id === id)) return;
    navigate({ selectedCluster: id, view: "clusters" });
  };

  const selectMethodRoute = (id: string) => {
    const route = methodMigration.routes.find((item) => item.id === id);
    if (!route) return;
    navigate({
      selectedMethodRoute: route.id,
      selectedMethodNode: `topic:${route.canonical_topic.id}`,
      selectedMethodEdge: null,
      view: "methods",
    });
  };

  const selectMethodNode = (id: string) => {
    const route = methodMigration.routes.find(
      (item) => item.id === selectedMethodRoute,
    );
    if (!route?.node_ids.includes(id)) return;
    navigate({ selectedMethodNode: id, selectedMethodEdge: null });
  };

  const selectMethodEdge = (id: string | null) => {
    const route = methodMigration.routes.find(
      (item) => item.id === selectedMethodRoute,
    );
    const edge = id
      ? methodMigration.edges.find((item) => item.id === id)
      : null;
    if (
      id &&
      (!route?.edge_ids.includes(id) ||
        !edge ||
        edge.kind === "editorial-hypothesis" ||
        (edge.source !== selectedMethodNode &&
          edge.target !== selectedMethodNode))
    ) {
      return;
    }
    navigate({ selectedMethodEdge: id });
  };

  const selectedClusterItem =
    catalog.clusters.find((cluster) => cluster.id === selectedCluster) ??
    catalog.clusters[0];
  const selectedClusterAxis =
    catalog.cluster_axes.find(
      (axis) => axis.id === selectedClusterItem.axis,
    ) ?? catalog.cluster_axes[0];
  const selectedMethodRouteItem =
    methodMigration.routes.find((item) => item.id === selectedMethodRoute) ??
    methodMigration.routes[0];
  const selectedArticleItem = articleContent.articles.find(
    (article) => article.locale === "zh-CN" && article.slug === selectedArticle,
  );
  const breadcrumb =
    view === "clusters"
      ? `topics / ${selectedClusterAxis.label} / ${selectedClusterItem.label}`
      : view === "methods"
        ? `methods / ${selectedMethodRouteItem.canonical_topic.label_zh}`
      : view === "articles"
        ? `essays / ${selectedArticleItem?.title ?? "collection"}`
      : view;

  return (
    <div className={`app-shell${railCollapsed ? " rail-collapsed" : ""}`}>
      <a className="skip-link" href="#main-content">
        跳到正文
      </a>
      <aside className="side-rail" id="side-rail-navigation">
        <button
          aria-controls="side-rail-navigation"
          aria-expanded={!railCollapsed}
          aria-label={railCollapsed ? "展开侧栏" : "收起侧栏"}
          className="rail-toggle"
          onClick={toggleRail}
          title={railCollapsed ? "展开侧栏" : "收起侧栏"}
          type="button"
        >
          <span aria-hidden="true">{railCollapsed ? "›" : "‹"}</span>
        </button>

        <div className="brand-mark">
          <div className="brand-medal">N</div>
          <div className="brand-copy">
            <strong>Nobel Atlas</strong>
            <span>Research Wiki</span>
          </div>
        </div>

        <span className="rail-label">Workspace</span>
        <nav className="rail-nav" aria-label="Primary navigation">
          {viewLabels.map((item) => (
            <button
              aria-label={item.label}
              className={`rail-button${view === item.id ? " active" : ""}`}
              key={item.id}
              onClick={() => navigateView(item.id)}
              type="button"
            >
              <span>{item.label}</span>
              <small>{item.index}</small>
            </button>
          ))}
        </nav>

        <span className="rail-label">Disciplines</span>
        <nav className="category-nav" aria-label="Prize categories">
          <button
            className={`category-button${category === "all" ? " active" : ""}`}
            onClick={() => changeCategory("all")}
            type="button"
          >
            All disciplines
          </button>
          {catalog.categories.map((item) => (
            <button
              className={`category-button${
                category === item.id ? " active" : ""
              }`}
              key={item.id}
              onClick={() => changeCategory(item.id)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <p className="rail-note">
          <strong>{catalog.stats.p0_slides} lecture slide decks</strong>
          <br />
          收录官网 Summary、Facts、完整 Work 与可获取的 lecture slides。
        </p>
      </aside>

      <main className="main-canvas" id="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            nobel / <strong>{breadcrumb}</strong>
          </div>
          <div className="snapshot-badge">Official sources indexed</div>
        </header>

        <div className="content">
          {view !== "articles" && <section className="hero">
            <div>
              <span className="eyebrow">
                A prize-centered research knowledge base
              </span>
              <h1>
                <span className="hero-line">Inspired by brilliance.</span>
                <span className="hero-line">
                  <em>Imagine beyond.</em>
                </span>
              </h1>
              <p className="hero-intro">
                以诺奖官网 Summary、Facts 与完整 Work
                为骨架，连接科学问题、关键突破、一手资料与可比较的研究维度。
              </p>
            </div>
            <div className="stat-grid" aria-label="Dataset summary">
              <div className="stat">
                <strong>{catalog.stats.prizes}</strong>
                <span>Pilot prizes</span>
              </div>
              <div className="stat">
                <strong>{catalog.stats.laureates}</strong>
                <span>Laureates</span>
              </div>
              <div className="stat">
                <strong>{catalog.stats.sources}</strong>
                <span>Logical sources</span>
              </div>
              <div className="stat">
                <strong>{catalog.stats.p0_slides}</strong>
                <span>Lecture slide decks</span>
              </div>
            </div>
          </section>}

          <nav className="mobile-tabs" aria-label="Mobile navigation">
            {viewLabels.map((item) => (
              <button
                className={view === item.id ? "active" : ""}
                key={item.id}
                onClick={() => navigateView(item.id)}
                type="button"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {view === "browse" && (
            <>
              <div className="view-heading">
                <div>
                  <span className="section-kicker">Prize dossier</span>
                  <h2>按奖项浏览完整资料</h2>
                </div>
              </div>
              <div className="filter-bar">
                <label className="field">
                  <input
                    aria-label="Search prizes"
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="搜索授奖理由、获奖者、贡献…"
                    type="search"
                    value={query}
                  />
                </label>
                <label className="field">
                  <select
                    aria-label="Filter by category"
                    onChange={(event) => setCategory(event.target.value)}
                    value={category}
                  >
                    <option value="all">All disciplines</option>
                    {catalog.categories.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <select
                    aria-label="Sort prizes"
                    onChange={(event) => setSort(event.target.value)}
                    value={sort}
                  >
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                  </select>
                </label>
              </div>
              <div className="browse-grid">
                <div className="prize-list">
                  {filteredPrizes.length > 0 ? (
                    filteredPrizes.map((prize) => (
                      <PrizeCard
                        key={prize.id}
                        onOpenConcept={openConcept}
                        onPreload={() =>
                          preloadFigure(prize.display.figure?.src)
                        }
                        onSelect={() => selectPrize(prize.id)}
                        prize={prize}
                        selected={selectedPrize?.id === prize.id}
                      />
                    ))
                  ) : (
                    <div className="empty-state">没有匹配的试点奖项。</div>
                  )}
                </div>
                {selectedPrize ? (
                  <Dossier
                    onOpenConcept={openConcept}
                    onOpenArticle={(slug, anchor) =>
                      openArticle(slug, anchor)
                    }
                    prize={selectedPrize}
                    relatedArticles={
                      articleContent.backlinks_by_prize[selectedPrize.id] ?? []
                    }
                  />
                ) : (
                  <div className="empty-state">调整筛选条件以浏览奖项。</div>
                )}
              </div>
            </>
          )}

          {view === "insights" && <InsightsView catalog={catalog} />}

          {view === "clusters" && (
            <ClustersView
              catalog={catalog}
              openPrize={openPrize}
              selectedCluster={selectedCluster}
              setSelectedCluster={selectCluster}
            />
          )}

          {view === "articles" && (
            <ArticleExperience
              content={articleContent}
              onOpenArticle={openArticle}
              onOpenPrize={openPrize}
              selectedArticleSlug={selectedArticle}
            />
          )}

          {view === "methods" && (
            <MethodMigrationExplorer
              data={methodMigration}
              onOpenPrize={openPrize}
              onSelectEdge={selectMethodEdge}
              onSelectNode={selectMethodNode}
              onSelectRoute={selectMethodRoute}
              selectedEdgeId={selectedMethodEdge}
              selectedNodeId={selectedMethodNode}
              selectedRouteId={selectedMethodRoute}
            />
          )}

          <footer className="footer">
            <span>Based on official Nobel Prize materials.</span>
            <span>
              Pilot coverage {catalog.stats.year_min}–{catalog.stats.year_max} ·
              Not a complete historical ranking
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
}
