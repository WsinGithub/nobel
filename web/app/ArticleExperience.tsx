"use client";

import {
  Fragment,
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import katex from "katex";

type TextInline = { type: "text"; value: string };
type ContainerInline = {
  type: "strong" | "emphasis" | "delete";
  children: ArticleInline[];
};
type LinkInline = {
  type: "link";
  href: string;
  title: string | null;
  children: ArticleInline[];
};
type PrizeLinkInline = {
  type: "prizeLink";
  prizeId: string;
  children: ArticleInline[];
};
type CitationInline = { type: "citation"; sourceId: string };
type ValueInline = {
  type: "inlineCode" | "inlineMath";
  value: string;
};
type BreakInline = { type: "break" };

export type ArticleInline =
  | TextInline
  | ContainerInline
  | LinkInline
  | PrizeLinkInline
  | CitationInline
  | ValueInline
  | BreakInline;

type ParagraphBlock = {
  type: "paragraph";
  id: string | null;
  children: ArticleInline[];
};
type HeadingBlock = {
  type: "heading";
  depth: number;
  id: string | null;
  children: ArticleInline[];
};
type CalloutBlock = {
  type: "callout";
  kind: "verified" | "synthesis" | "forecast";
  title: string | null;
  blocks: ArticleBlock[];
  confidence: "high" | "medium" | "low" | null;
  indicator: string | null;
  failure: string | null;
  sourceIds: string[];
};
type BlockquoteBlock = { type: "blockquote"; blocks: ArticleBlock[] };
type ListBlock = {
  type: "list";
  ordered: boolean;
  start: number | null;
  items: Array<{
    checked: boolean | null;
    blocks: ArticleBlock[];
  }>;
};
type TableBlock = {
  type: "table";
  align: Array<"left" | "right" | "center" | null>;
  rows: ArticleInline[][][];
};
type CodeBlock = {
  type: "code";
  lang: string | null;
  meta: string | null;
  value: string;
};
type MathBlock = { type: "math"; value: string };
type EmbedBlock = { type: "dataset" | "figure"; id: string };
type ThematicBreakBlock = { type: "thematicBreak" };

export type ArticleBlock =
  | ParagraphBlock
  | HeadingBlock
  | CalloutBlock
  | BlockquoteBlock
  | ListBlock
  | TableBlock
  | CodeBlock
  | MathBlock
  | EmbedBlock
  | ThematicBreakBlock;

export type ArticleRecord = {
  id: string;
  translation_key: string;
  locale: string;
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  status: "draft" | "published";
  order: number;
  route: string;
  reading_minutes: number;
  toc: Array<{ depth: number; id: string; label: string }>;
  blocks: ArticleBlock[];
  prize_ids: string[];
  source_ids: string[];
};

type SourceRecord = {
  id?: string;
  type:
    | "nobel-official"
    | "facility-official"
    | "primary-paper"
    | "formal-review";
  title: string;
  publisher?: string;
  year?: number;
  url: string;
};

type TagRecord = {
  id?: string;
  labels: Record<string, string>;
};

type DatasetRecord = {
  id?: string;
  schema: "forecast-matrix" | "xray-signal-comparison";
  title?: Record<string, string> | string;
  description?: Record<string, string> | string;
  items: Array<Record<string, unknown>>;
};

type FigureRecord = {
  id?: string;
  src?: string;
  asset: string;
  width: number;
  height: number;
  alt: Record<string, string>;
  caption: Record<string, string>;
  credit: string;
  source: string;
};

export type ArticleContent = {
  schema_version: "article-content-v1";
  articles: ArticleRecord[];
  tags: Record<string, TagRecord>;
  sources: Record<string, SourceRecord>;
  datasets: Record<string, DatasetRecord>;
  figures: Record<string, FigureRecord>;
  backlinks_by_prize: Record<
    string,
    Array<{
      article_id: string;
      article_title: string;
      article_slug: string;
      locale: string;
      source_block_id: string;
      source_route: string;
      source_order: number;
    }>
  >;
  citations_by_source: Record<
    string,
    Array<{
      article_id: string;
      article_title: string;
      locale: string;
      source_block_id: string | null;
      source_section_id: string | null;
      source_route: string;
      claim_excerpt: string | null;
      source_order: number;
    }>
  >;
};

type CitationHandlers = {
  activeSourceId: string | null;
  citationNumbers: Map<string, number>;
  onCitationHover: (sourceId: string | null) => void;
  onCitationToggle: (sourceId: string, trigger: HTMLButtonElement) => void;
  onSourceClose: () => void;
  onOpenPrize: (prizeId: string) => void;
};

const sourceTypeLabels: Record<SourceRecord["type"], string> = {
  "nobel-official": "Nobel 官方",
  "facility-official": "设施官方",
  "primary-paper": "原始论文",
  "formal-review": "正式综述",
};

const calloutLabels: Record<CalloutBlock["kind"], string> = {
  verified: "史料",
  synthesis: "综合判断",
  forecast: "可检验预测",
};

const confidenceLabels = {
  high: "高置信",
  medium: "中等置信",
  low: "低置信",
};

function localized(
  value: Record<string, string> | string | undefined,
  locale: string,
) {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value[locale] ?? value["zh-CN"] ?? value.en ?? Object.values(value)[0] ?? "";
}

function tagLabel(tag: TagRecord | undefined, locale: string, fallback: string) {
  return tag?.labels?.[locale] ?? tag?.labels?.["zh-CN"] ?? tag?.labels?.en ?? fallback;
}

function MathExpression({
  display = false,
  value,
}: {
  display?: boolean;
  value: string;
}) {
  const markup = katex.renderToString(value, {
    displayMode: display,
    strict: "warn",
    throwOnError: false,
  });
  const Element = display ? "div" : "span";
  return (
    <Element
      className={display ? "article-math" : "article-inline-math"}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}

function inlineSourceIds(nodes: ArticleInline[]) {
  const result = new Set<string>();
  const visit = (items: ArticleInline[]) => {
    for (const item of items) {
      if (item.type === "citation") result.add(item.sourceId);
      if (
        item.type === "strong" ||
        item.type === "emphasis" ||
        item.type === "delete" ||
        item.type === "link" ||
        item.type === "prizeLink"
      ) {
        visit(item.children);
      }
    }
  };
  visit(nodes);
  return result;
}

function blockSourceIds(block: ArticleBlock) {
  if (block.type === "paragraph" || block.type === "heading") {
    return inlineSourceIds(block.children);
  }
  if (block.type === "callout") {
    return new Set(block.sourceIds);
  }
  return new Set<string>();
}

function ArticleInlines({
  nodes,
  handlers,
}: {
  nodes: ArticleInline[];
  handlers: CitationHandlers;
}) {
  const renderNodes = (items: ArticleInline[]): ReactNode[] =>
    items.map((node, index) => {
      const key = `${node.type}-${index}`;
      if (node.type === "text") return <Fragment key={key}>{node.value}</Fragment>;
      if (node.type === "break") return <br key={key} />;
      if (node.type === "inlineCode") return <code key={key}>{node.value}</code>;
      if (node.type === "inlineMath") {
        return <MathExpression key={key} value={node.value} />;
      }
      if (node.type === "strong") {
        return <strong key={key}>{renderNodes(node.children)}</strong>;
      }
      if (node.type === "emphasis") {
        return <em key={key}>{renderNodes(node.children)}</em>;
      }
      if (node.type === "delete") {
        return <del key={key}>{renderNodes(node.children)}</del>;
      }
      if (node.type === "link") {
        const external = /^https?:\/\//.test(node.href);
        return (
          <a
            href={node.href}
            key={key}
            rel={external ? "noreferrer" : undefined}
            target={external ? "_blank" : undefined}
            title={node.title ?? undefined}
          >
            {renderNodes(node.children)}
            {external && <span className="article-external-mark"> ↗</span>}
          </a>
        );
      }
      if (node.type === "prizeLink") {
        const href = `/?view=browse&prize=${encodeURIComponent(node.prizeId)}`;
        return (
          <a
            className="article-prize-link"
            href={href}
            key={key}
            onClick={(event) => {
              event.preventDefault();
              handlers.onOpenPrize(node.prizeId);
            }}
          >
            {renderNodes(node.children)}
          </a>
        );
      }
      const number = handlers.citationNumbers.get(node.sourceId) ?? 0;
      return (
        <button
          aria-label={`查看来源 ${number}`}
          aria-pressed={handlers.activeSourceId === node.sourceId}
          className="article-citation"
          key={key}
          onBlur={() => handlers.onCitationHover(null)}
          onClick={(event) =>
            handlers.onCitationToggle(node.sourceId, event.currentTarget)
          }
          onFocus={() => handlers.onCitationHover(node.sourceId)}
          onPointerEnter={() => handlers.onCitationHover(node.sourceId)}
          onPointerLeave={() => handlers.onCitationHover(null)}
          type="button"
        >
          {number}
        </button>
      );
    });

  return <>{renderNodes(nodes)}</>;
}

function SourceCard({
  onClose,
  source,
  sourceNumber,
}: {
  onClose?: () => void;
  source: SourceRecord;
  sourceNumber: number;
}) {
  return (
    <article className="article-source-card">
      <header>
        <span className="source-coordinate">S{String(sourceNumber).padStart(2, "0")}</span>
        {onClose && (
          <button aria-label="关闭来源" onClick={onClose} type="button">
            ×
          </button>
        )}
      </header>
      <span className="source-kind">{sourceTypeLabels[source.type]}</span>
      <h3>{source.title}</h3>
      <dl>
        {source.publisher && (
          <div>
            <dt>发布者</dt>
            <dd>{source.publisher}</dd>
          </div>
        )}
        {source.year && (
          <div>
            <dt>
              {source.type === "facility-official" ? "资料年份" : "年份"}
            </dt>
            <dd>{source.year}</dd>
          </div>
        )}
      </dl>
      <a href={source.url} rel="noreferrer" target="_blank">
        阅读原文 <span aria-hidden="true">↗</span>
      </a>
    </article>
  );
}

function DatasetSources({
  content,
  handlers,
  sourceIds,
}: {
  content: ArticleContent;
  handlers: CitationHandlers;
  sourceIds: unknown;
}) {
  const ids = Array.isArray(sourceIds)
    ? sourceIds.filter(
        (sourceId): sourceId is string =>
          typeof sourceId === "string" && Boolean(content.sources[sourceId]),
      )
    : [];
  if (ids.length === 0) return null;
  const inlineSourceId =
    handlers.activeSourceId && ids.includes(handlers.activeSourceId)
      ? handlers.activeSourceId
      : null;
  const inlineSource = inlineSourceId
    ? content.sources[inlineSourceId]
    : null;

  return (
    <>
      <div className="article-dataset-sources">
        <span>数据依据</span>
        {ids.map((sourceId) => {
          const number = handlers.citationNumbers.get(sourceId) ?? 0;
          return (
            <button
              aria-label={`查看数据依据来源 ${number}`}
              aria-pressed={handlers.activeSourceId === sourceId}
              className="article-citation"
              key={sourceId}
              onBlur={() => handlers.onCitationHover(null)}
              onClick={(event) =>
                handlers.onCitationToggle(sourceId, event.currentTarget)
              }
              onFocus={() => handlers.onCitationHover(sourceId)}
              onPointerEnter={() => handlers.onCitationHover(sourceId)}
              onPointerLeave={() => handlers.onCitationHover(null)}
              type="button"
            >
              {number}
            </button>
          );
        })}
      </div>
      {inlineSource && inlineSourceId && (
        <div className="article-inline-source">
          <SourceCard
            onClose={handlers.onSourceClose}
            source={inlineSource}
            sourceNumber={handlers.citationNumbers.get(inlineSourceId) ?? 0}
          />
        </div>
      )}
    </>
  );
}

function XrayDataset({
  content,
  dataset,
  handlers,
  locale,
}: {
  content: ArticleContent;
  dataset: DatasetRecord;
  handlers: CitationHandlers;
  locale: string;
}) {
  const [selectedId, setSelectedId] = useState(String(dataset.items[0]?.id ?? ""));
  const selected =
    dataset.items.find((item) => item.id === selectedId) ?? dataset.items[0];
  if (!selected) return null;
  const fields = [
    ["探测深度", selected.depth],
    ["空间尺度", selected.spatial_scale],
    ["时间尺度", selected.time_scale],
    ["环境兼容性", selected.environment],
  ];
  return (
    <section className="article-dataset xray-dataset" aria-labelledby={`${dataset.id}-title`}>
      <header>
        <span className="section-kicker">X-ray signal atlas</span>
        <h3 id={`${dataset.id}-title`}>
          {localized(dataset.title, locale) || "光子进去以后，测什么出来？"}
        </h3>
        {localized(dataset.description, locale) && (
          <p>{localized(dataset.description, locale)}</p>
        )}
      </header>
      <div className="xray-dataset-tabs" role="group" aria-label="X 射线信号分支">
        {dataset.items.map((item) => (
          <button
            aria-pressed={item.id === selected.id}
            key={String(item.id)}
            onClick={() => setSelectedId(String(item.id))}
            type="button"
          >
            {String(item.label)}
          </button>
        ))}
      </div>
      <div className="xray-dataset-panel" aria-live="polite">
        <div className="xray-dataset-summary">
          <span>直接信号</span>
          <h4>{String(selected.signal)}</h4>
          <p>{String(selected.observable)}</p>
          <div className="article-chip-row">
            {(selected.methods as string[]).map((method) => (
              <span key={method}>{method}</span>
            ))}
          </div>
        </div>
        <dl className="xray-scale-grid">
          {fields.map(([label, value]) => (
            <div key={String(label)}>
              <dt>{String(label)}</dt>
              <dd>{String(value)}</dd>
            </div>
          ))}
        </dl>
        <aside className="xray-misread">
          <span>最常见误读</span>
          <p>{String(selected.common_misread)}</p>
        </aside>
        <DatasetSources
          content={content}
          handlers={handlers}
          sourceIds={selected.sources}
        />
      </div>
    </section>
  );
}

function ForecastDataset({
  content,
  dataset,
  handlers,
  locale,
}: {
  content: ArticleContent;
  dataset: DatasetRecord;
  handlers: CitationHandlers;
  locale: string;
}) {
  return (
    <section className="article-dataset forecast-dataset" aria-labelledby={`${dataset.id}-title`}>
      <header>
        <span className="section-kicker">Falsifiable outlook</span>
        <h3 id={`${dataset.id}-title`}>
          {localized(dataset.title, locale) || "5 / 10 / 20 年可证伪预测"}
        </h3>
        {localized(dataset.description, locale) && (
          <p>{localized(dataset.description, locale)}</p>
        )}
      </header>
      <div className="forecast-grid">
        {dataset.items.map((item) => (
          <article className="forecast-card" key={String(item.id)}>
            <header>
              <span>{String(item.horizon).replace("y", " 年")}</span>
              <strong>
                {confidenceLabels[
                  item.confidence as keyof typeof confidenceLabels
                ] ?? String(item.confidence)}
              </strong>
            </header>
            <h4>{String(item.bottleneck)}</h4>
            <div className="article-chip-row">
              {(item.enablers as string[]).map((enabler) => (
                <span key={enabler}>{enabler}</span>
              ))}
            </div>
            <dl>
              <div>
                <dt>突破指标</dt>
                <dd>{String(item.indicator)}</dd>
              </div>
              <div className="forecast-failure">
                <dt>失败条件</dt>
                <dd>{String(item.failure)}</dd>
              </div>
            </dl>
            <DatasetSources
              content={content}
              handlers={handlers}
              sourceIds={item.sources}
            />
          </article>
        ))}
      </div>
    </section>
  );
}

function ArticleDataset({
  content,
  dataset,
  handlers,
  locale,
}: {
  content: ArticleContent;
  dataset: DatasetRecord;
  handlers: CitationHandlers;
  locale: string;
}) {
  return dataset.schema === "xray-signal-comparison" ? (
    <XrayDataset
      content={content}
      dataset={dataset}
      handlers={handlers}
      locale={locale}
    />
  ) : (
    <ForecastDataset
      content={content}
      dataset={dataset}
      handlers={handlers}
      locale={locale}
    />
  );
}

function ArticleFigure({
  figure,
  locale,
}: {
  figure: FigureRecord;
  locale: string;
}) {
  return (
    <figure className="article-figure">
      {/* Article assets are controlled build outputs with explicit dimensions. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt={localized(figure.alt, locale)}
        height={figure.height}
        loading="lazy"
        src={figure.src ?? figure.asset}
        width={figure.width}
      />
      <figcaption>
        <span>{localized(figure.caption, locale)}</span>
        <small>{figure.credit}</small>
      </figcaption>
    </figure>
  );
}

function ArticleBlocks({
  blocks,
  content,
  handlers,
  locale,
}: {
  blocks: ArticleBlock[];
  content: ArticleContent;
  handlers: CitationHandlers;
  locale: string;
}) {
  const renderBlock = (block: ArticleBlock, index: number): ReactNode => {
    const key =
      block.type === "heading" && block.id
        ? `${block.type}-${block.id}`
        : `${block.type}-${index}`;
    if (block.type === "paragraph") {
      const sourceIds = blockSourceIds(block);
      const inlineSource =
        handlers.activeSourceId && sourceIds.has(handlers.activeSourceId)
          ? content.sources[handlers.activeSourceId]
          : null;
      return (
        <Fragment key={key}>
          <p id={block.id ?? undefined}>
            <ArticleInlines handlers={handlers} nodes={block.children} />
          </p>
          {inlineSource && (
            <div className="article-inline-source">
              <SourceCard
                onClose={handlers.onSourceClose}
                source={inlineSource}
                sourceNumber={
                  handlers.citationNumbers.get(handlers.activeSourceId!) ?? 0
                }
              />
            </div>
          )}
        </Fragment>
      );
    }
    if (block.type === "heading") {
      const children = <ArticleInlines handlers={handlers} nodes={block.children} />;
      const anchor = block.id ? (
        <a aria-label="链接到本节" className="article-heading-anchor" href={`#${block.id}`}>
          §
        </a>
      ) : null;
      if (block.depth === 2) {
        return (
          <h2 id={block.id ?? undefined} key={key}>
            {children}
            {anchor}
          </h2>
        );
      }
      if (block.depth === 3) {
        return (
          <h3 id={block.id ?? undefined} key={key}>
            {children}
            {anchor}
          </h3>
        );
      }
      return (
        <h4 id={block.id ?? undefined} key={key}>
          {children}
          {anchor}
        </h4>
      );
    }
    if (block.type === "callout") {
      return (
        <aside className={`article-callout ${block.kind}`} key={key}>
          <header>
            <span>{calloutLabels[block.kind]}</span>
            {block.kind === "forecast" && block.confidence && (
              <strong>{confidenceLabels[block.confidence]}</strong>
            )}
          </header>
          {block.title && block.title !== calloutLabels[block.kind] && (
            <h4>{block.title}</h4>
          )}
          <ArticleBlocks
            blocks={block.blocks}
            content={content}
            handlers={handlers}
            locale={locale}
          />
          {block.kind === "forecast" && (
            <dl>
              <div>
                <dt>突破指标</dt>
                <dd>{block.indicator}</dd>
              </div>
              <div>
                <dt>失败条件</dt>
                <dd>{block.failure}</dd>
              </div>
            </dl>
          )}
        </aside>
      );
    }
    if (block.type === "blockquote") {
      return (
        <blockquote key={key}>
          <ArticleBlocks
            blocks={block.blocks}
            content={content}
            handlers={handlers}
            locale={locale}
          />
        </blockquote>
      );
    }
    if (block.type === "list") {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List key={key} start={block.ordered ? block.start ?? undefined : undefined}>
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex}>
              <ArticleBlocks
                blocks={item.blocks}
                content={content}
                handlers={handlers}
                locale={locale}
              />
            </li>
          ))}
        </List>
      );
    }
    if (block.type === "table") {
      const [headers = [], ...rows] = block.rows;
      return (
        <div className="article-table-wrap" key={key}>
          <table>
            <thead>
              <tr>
                {headers.map((cell, cellIndex) => (
                  <th key={cellIndex}>
                    <ArticleInlines handlers={handlers} nodes={cell} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex}>
                      <ArticleInlines handlers={handlers} nodes={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="article-table-cards">
            {rows.map((row, rowIndex) => (
              <dl key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <div key={cellIndex}>
                    <dt>
                      <ArticleInlines
                        handlers={handlers}
                        nodes={headers[cellIndex] ?? []}
                      />
                    </dt>
                    <dd>
                      <ArticleInlines handlers={handlers} nodes={cell} />
                    </dd>
                  </div>
                ))}
              </dl>
            ))}
          </div>
        </div>
      );
    }
    if (block.type === "code") {
      return (
        <pre key={key}>
          <code>{block.value}</code>
        </pre>
      );
    }
    if (block.type === "math") {
      return <MathExpression display key={key} value={block.value} />;
    }
    if (block.type === "dataset") {
      const dataset = content.datasets[block.id];
      return dataset ? (
        <ArticleDataset
          content={content}
          dataset={dataset}
          handlers={handlers}
          key={key}
          locale={locale}
        />
      ) : null;
    }
    if (block.type === "figure") {
      const figure = content.figures[block.id];
      return figure ? (
        <ArticleFigure figure={figure} key={key} locale={locale} />
      ) : null;
    }
    return <hr key={key} />;
  };

  return <>{blocks.map(renderBlock)}</>;
}

function ArticleCollection({
  content,
  locale,
  onOpenArticle,
}: {
  content: ArticleContent;
  locale: string;
  onOpenArticle: (slug: string, anchor?: string | null) => void;
}) {
  const [tag, setTag] = useState<string | null>(null);
  const articles = content.articles.filter(
    (article) => article.locale === locale && (!tag || article.tags.includes(tag)),
  );
  const usedTags = [...new Set(
    content.articles
      .filter((article) => article.locale === locale)
      .flatMap((article) => article.tags),
  )];
  return (
    <section
      className="article-collection"
      aria-labelledby="article-collection-title"
      id="article-collection"
    >
      <header className="article-collection-hero">
        <div>
          <span className="eyebrow">Long-form research · evidence in the margin</span>
          <h1 id="article-collection-title">专题文章</h1>
        </div>
        <p>
          沿着一个科学问题连续阅读；需要核验时，来源就在句子旁边。
          奖项、方法与文章互相连接，但不会被摊平成一张关系毛线团。
        </p>
      </header>
      <div className="article-tag-filter" aria-label="按标签筛选专题文章">
        <button
          aria-pressed={tag === null}
          className={tag === null ? "active" : ""}
          onClick={() => setTag(null)}
          type="button"
        >
          全部
        </button>
        {usedTags.map((tagId) => (
          <button
            aria-pressed={tag === tagId}
            className={tag === tagId ? "active" : ""}
            key={tagId}
            onClick={() => setTag(tag === tagId ? null : tagId)}
            type="button"
          >
            {tagLabel(content.tags[tagId], locale, tagId)}
          </button>
        ))}
      </div>
      <div className="article-card-list">
        {articles.map((article, index) => (
          <article className="article-collection-card" key={article.id}>
            <div className="article-card-index">
              Essay {String(index + 1).padStart(2, "0")}
            </div>
            <div>
              <div className="article-card-meta">
                <span>{article.reading_minutes} 分钟阅读</span>
                {article.status === "draft" && <span>修订中</span>}
              </div>
              <h2>{article.title}</h2>
              <p>{article.summary}</p>
              <div className="article-chip-row" aria-label="文章标签">
                {article.tags.map((tagId) => (
                  <span key={tagId}>
                    {tagLabel(content.tags[tagId], locale, tagId)}
                  </span>
                ))}
              </div>
            </div>
            <a
              href={article.route}
              onClick={(event) => {
                event.preventDefault();
                onOpenArticle(article.slug);
              }}
            >
              开始阅读 <span aria-hidden="true">→</span>
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}

function ArticleReader({
  article,
  content,
  onBack,
  onOpenPrize,
}: {
  article: ArticleRecord;
  content: ArticleContent;
  onBack: () => void;
  onOpenPrize: (prizeId: string) => void;
}) {
  const [activeSourceId, setActiveSourceId] = useState<string | null>(null);
  const [hoverSourceId, setHoverSourceId] = useState<string | null>(null);
  const [activeSectionId, setActiveSectionId] = useState(article.toc[0]?.id ?? "");
  const [progress, setProgress] = useState(0);
  const readerRef = useRef<HTMLElement>(null);
  const lastCitationTriggerRef = useRef<HTMLButtonElement | null>(null);
  const citationNumbers = useMemo(
    () => new Map(article.source_ids.map((id, index) => [id, index + 1])),
    [article.source_ids],
  );
  const displayedSourceId = hoverSourceId ?? activeSourceId;
  const displayedSource = displayedSourceId
    ? content.sources[displayedSourceId]
    : null;

  const closeActiveSource = useCallback(() => {
    setActiveSourceId(null);
    window.requestAnimationFrame(() => lastCitationTriggerRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!activeSourceId) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      closeActiveSource();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [activeSourceId, closeActiveSource]);

  useEffect(() => {
    const update = () => {
      const reader = readerRef.current;
      if (!reader) return;
      const start = reader.getBoundingClientRect().top + window.scrollY;
      const distance = Math.max(1, reader.offsetHeight - window.innerHeight);
      setProgress(Math.min(1, Math.max(0, (window.scrollY - start) / distance)));
      const section = [...article.toc]
        .reverse()
        .find((item) => {
          const element = document.getElementById(item.id);
          return element && element.getBoundingClientRect().top <= 150;
        });
      if (section) setActiveSectionId(section.id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [article.toc]);

  const handlers: CitationHandlers = {
    activeSourceId,
    citationNumbers,
    onCitationHover: setHoverSourceId,
    onCitationToggle: (sourceId, trigger) => {
      lastCitationTriggerRef.current = trigger;
      setActiveSourceId((current) => {
        if (current === sourceId) {
          window.requestAnimationFrame(() => trigger.focus());
          return null;
        }
        return sourceId;
      });
    },
    onSourceClose: closeActiveSource,
    onOpenPrize,
  };

  return (
    <section
      className="article-reading-view"
      id="article-reading-view"
      ref={readerRef}
      style={{ "--article-progress": progress } as CSSProperties}
    >
      <div aria-hidden="true" className="article-progress-track">
        <span />
      </div>
      <header className="article-reader-header">
        <button onClick={onBack} type="button">
          ← 返回专题文章
        </button>
        <div className="article-reader-meta">
          <span>{article.reading_minutes} 分钟阅读</span>
          <span>{article.toc.filter((item) => item.depth === 2).length} 个章节</span>
          {article.status === "draft" && <span>修订中</span>}
        </div>
        <h1>{article.title}</h1>
        <p>{article.summary}</p>
        <div className="article-chip-row" aria-label="文章标签">
          {article.tags.map((tagId) => (
            <span key={tagId}>
              {tagLabel(content.tags[tagId], article.locale, tagId)}
            </span>
          ))}
        </div>
      </header>

      <details className="article-mobile-map">
        <summary>阅读地图</summary>
        <nav aria-label="文章章节">
          {article.toc
            .filter((item) => item.depth <= 3)
            .map((item) => (
              <a href={`#${item.id}`} key={item.id}>
                {item.label}
              </a>
            ))}
        </nav>
      </details>

      <div className="article-reading-grid">
        <nav className="article-map" aria-label="文章章节">
          <span className="section-kicker">Reading map</span>
          {article.toc
            .filter((item) => item.depth <= 3)
            .map((item) => (
              <a
                aria-current={activeSectionId === item.id ? "location" : undefined}
                className={`depth-${item.depth}${
                  activeSectionId === item.id ? " active" : ""
                }`}
                href={`#${item.id}`}
                key={item.id}
              >
                {item.label}
              </a>
            ))}
        </nav>

        <article className="article-prose" id="article-reader">
          <ArticleBlocks
            blocks={article.blocks}
            content={content}
            handlers={handlers}
            locale={article.locale}
          />
          <footer className="article-end">
            <span>End of essay</span>
            <button onClick={onBack} type="button">
              返回专题文章
            </button>
          </footer>
        </article>

        <aside className="article-source-rail" aria-label="来源">
          <div>
            <span className="section-kicker">Source coordinate</span>
            {displayedSource && displayedSourceId ? (
              <SourceCard
                onClose={
                  activeSourceId
                    ? closeActiveSource
                    : undefined
                }
                source={displayedSource}
                sourceNumber={citationNumbers.get(displayedSourceId) ?? 0}
              />
            ) : (
              <p>
                选择正文中的来源编号，这里会固定显示材料类型、出处与原文入口。
              </p>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}

export function ArticleExperience({
  content,
  locale = "zh-CN",
  onOpenArticle,
  onOpenPrize,
  selectedArticleSlug,
}: {
  content: ArticleContent;
  locale?: string;
  onOpenArticle: (slug: string | null, anchor?: string | null) => void;
  onOpenPrize: (prizeId: string) => void;
  selectedArticleSlug: string | null;
}) {
  const article = content.articles.find(
    (item) => item.locale === locale && item.slug === selectedArticleSlug,
  );

  if (!article) {
    return (
      <ArticleCollection
        content={content}
        locale={locale}
        onOpenArticle={(slug, anchor) => onOpenArticle(slug, anchor)}
      />
    );
  }

  return (
    <ArticleReader
      article={article}
      content={content}
      key={article.id}
      onBack={() => onOpenArticle(null)}
      onOpenPrize={onOpenPrize}
    />
  );
}
