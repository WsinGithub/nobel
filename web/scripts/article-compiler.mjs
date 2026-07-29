import fs from "node:fs";
import path from "node:path";
import { unified } from "unified";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import { parse as parseYaml } from "yaml";

const stableIdPattern = /^[a-z][a-z0-9-]*$/;
const sourceIdPattern = /^[a-z][a-z0-9-]*$/;
const supportedSourceTypes = new Set([
  "nobel-official",
  "facility-official",
  "primary-paper",
  "formal-review",
]);
const supportedStatuses = new Set(["draft", "published"]);
const supportedCallouts = new Set(["verified", "synthesis", "forecast"]);
const supportedConfidence = new Set(["high", "medium", "low"]);
const parser = unified().use(remarkParse).use(remarkGfm).use(remarkMath);

function contractError(message, sourcePath, node) {
  const location = node?.position?.start?.line
    ? `:${node.position.start.line}`
    : "";
  throw new Error(`${path.relative(process.cwd(), sourcePath)}${location}: ${message}`);
}

function readYaml(sourcePath) {
  try {
    return parseYaml(fs.readFileSync(sourcePath, "utf8"));
  } catch (error) {
    throw new Error(
      `${path.relative(process.cwd(), sourcePath)}: invalid YAML: ${error.message}`,
    );
  }
}

function parseFrontmatter(source, sourcePath) {
  if (!source.startsWith("---\n") && !source.startsWith("---\r\n")) {
    contractError("article frontmatter is required", sourcePath);
  }
  const normalized = source.replaceAll("\r\n", "\n");
  const end = normalized.indexOf("\n---\n", 4);
  if (end === -1) {
    contractError("article frontmatter is not closed with ---", sourcePath);
  }
  const metadataSource = normalized.slice(4, end);
  let metadata;
  try {
    metadata = parseYaml(metadataSource);
  } catch (error) {
    contractError(`invalid article frontmatter: ${error.message}`, sourcePath);
  }
  return {
    body: normalized.slice(end + 5),
    metadata,
  };
}

function listArticlePackages(repoRoot) {
  const analysisRoot = path.join(repoRoot, "analysis");
  if (!fs.existsSync(analysisRoot)) return [];
  return fs
    .readdirSync(analysisRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name.endsWith("-writing"))
    .map((entry) => path.join(analysisRoot, entry.name))
    .filter((directory) => fs.existsSync(path.join(directory, "draft.md")))
    .sort((a, b) => a.localeCompare(b));
}

function normalizeRecords(value, collectionKey, sourcePath) {
  const collection =
    value && !Array.isArray(value) && Array.isArray(value[collectionKey])
      ? value[collectionKey]
      : value;
  if (Array.isArray(collection)) return collection;
  if (
    collection &&
    typeof collection === "object" &&
    typeof collection.id === "string"
  ) {
    return [collection];
  }
  if (collection && typeof collection === "object") {
    return Object.entries(collection).map(([id, record]) => ({
      id,
      ...record,
    }));
  }
  contractError(`expected a ${collectionKey} array or mapping`, sourcePath);
}

function loadRegistryFiles(packageRoots, fileName, collectionKey) {
  const records = [];
  for (const packageRoot of packageRoots) {
    const sourcePath = path.join(packageRoot, fileName);
    if (!fs.existsSync(sourcePath)) continue;
    for (const record of normalizeRecords(
      readYaml(sourcePath),
      collectionKey,
      sourcePath,
    )) {
      records.push({ ...record, __sourcePath: sourcePath });
    }
  }
  return records;
}

function loadDatasetFiles(packageRoots) {
  const records = [];
  for (const packageRoot of packageRoots) {
    const datasetRoot = path.join(packageRoot, "datasets");
    if (!fs.existsSync(datasetRoot)) continue;
    for (const entry of fs
      .readdirSync(datasetRoot, { withFileTypes: true })
      .filter(
        (item) =>
          item.isFile() &&
          (item.name.endsWith(".yaml") || item.name.endsWith(".yml")),
      )
      .sort((a, b) => a.name.localeCompare(b.name))) {
      const sourcePath = path.join(datasetRoot, entry.name);
      for (const record of normalizeRecords(
        readYaml(sourcePath),
        "datasets",
        sourcePath,
      )) {
        records.push({ ...record, __sourcePath: sourcePath });
      }
    }
  }
  return records;
}

function indexUnique(records, label) {
  const result = new Map();
  for (const record of records) {
    if (
      !record.id ||
      typeof record.id !== "string" ||
      !sourceIdPattern.test(record.id)
    ) {
      contractError(
        `${label} id must match ${sourceIdPattern}`,
        record.__sourcePath,
      );
    }
    if (result.has(record.id)) {
      contractError(
        `duplicate ${label} id "${record.id}"`,
        record.__sourcePath,
      );
    }
    result.set(record.id, record);
  }
  return result;
}

function loadPrizeIds(repoRoot) {
  const result = new Set();
  const prizesRoot = path.join(repoRoot, "prizes");
  for (const category of fs
    .readdirSync(prizesRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())) {
    const categoryRoot = path.join(prizesRoot, category.name);
    for (const year of fs
      .readdirSync(categoryRoot, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())) {
      if (fs.existsSync(path.join(categoryRoot, year.name, "prize.json"))) {
        result.add(`${category.name}/${year.name}`);
      }
    }
  }
  return result;
}

function validateSource(record) {
  const sourcePath = record.__sourcePath;
  for (const field of ["type", "title", "url"]) {
    if (!record[field] || typeof record[field] !== "string") {
      contractError(`source "${record.id}" requires ${field}`, sourcePath);
    }
  }
  if (!supportedSourceTypes.has(record.type)) {
    contractError(
      `source "${record.id}" has unsupported type "${record.type}"`,
      sourcePath,
    );
  }
  let parsedUrl;
  try {
    parsedUrl = new URL(record.url);
  } catch {
    contractError(`source "${record.id}" has an invalid URL`, sourcePath);
  }
  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    contractError(`source "${record.id}" URL must use http or https`, sourcePath);
  }
  if (
    record.year !== undefined &&
    (!Number.isInteger(record.year) ||
      record.year < 1600 ||
      record.year > 2200)
  ) {
    contractError(`source "${record.id}" has an invalid year`, sourcePath);
  }
}

function validateDataset(record, sourceIds) {
  const sourcePath = record.__sourcePath;
  if (!record.schema || typeof record.schema !== "string") {
    contractError(`dataset "${record.id}" requires schema`, sourcePath);
  }
  if (!Array.isArray(record.items) || record.items.length === 0) {
    contractError(`dataset "${record.id}" requires non-empty items`, sourcePath);
  }
  const itemIds = new Set();
  for (const item of record.items) {
    if (!item?.id || typeof item.id !== "string" || !stableIdPattern.test(item.id)) {
      contractError(`dataset "${record.id}" has an invalid item id`, sourcePath);
    }
    if (itemIds.has(item.id)) {
      contractError(
        `dataset "${record.id}" repeats item id "${item.id}"`,
        sourcePath,
      );
    }
    itemIds.add(item.id);
    if (record.schema === "forecast-matrix") {
      for (const field of ["horizon", "bottleneck", "indicator", "failure"]) {
        if (!item[field] || typeof item[field] !== "string") {
          contractError(
            `forecast item "${item.id}" requires ${field}`,
            sourcePath,
          );
        }
      }
      if (!supportedConfidence.has(item.confidence)) {
        contractError(
          `forecast item "${item.id}" has unsupported confidence`,
          sourcePath,
        );
      }
      if (!Array.isArray(item.enablers) || item.enablers.length === 0) {
        contractError(
          `forecast item "${item.id}" requires enablers`,
          sourcePath,
        );
      }
    } else if (record.schema === "xray-signal-comparison") {
      for (const field of [
        "label",
        "signal",
        "observable",
        "depth",
        "spatial_scale",
        "time_scale",
        "environment",
        "common_misread",
      ]) {
        if (!item[field] || typeof item[field] !== "string") {
          contractError(
            `X-ray comparison item "${item.id}" requires ${field}`,
            sourcePath,
          );
        }
      }
      if (!Array.isArray(item.methods) || item.methods.length === 0) {
        contractError(
          `X-ray comparison item "${item.id}" requires methods`,
          sourcePath,
        );
      }
    } else {
      contractError(
        `dataset "${record.id}" has unsupported schema "${record.schema}"`,
        sourcePath,
      );
    }
    for (const sourceId of item.sources ?? []) {
      if (!sourceIds.has(sourceId)) {
        contractError(
          `dataset "${record.id}" references unknown source "${sourceId}"`,
          sourcePath,
        );
      }
    }
  }
}

function validateFigure(record, sourceIds, repoRoot) {
  const sourcePath = record.__sourcePath;
  for (const field of ["asset", "credit", "source"]) {
    if (!record[field] || typeof record[field] !== "string") {
      contractError(`figure "${record.id}" requires ${field}`, sourcePath);
    }
  }
  for (const field of ["width", "height"]) {
    if (!Number.isInteger(record[field]) || record[field] <= 0) {
      contractError(`figure "${record.id}" requires positive ${field}`, sourcePath);
    }
  }
  for (const field of ["alt", "caption"]) {
    if (
      !record[field] ||
      typeof record[field] !== "object" ||
      Object.keys(record[field]).length === 0
    ) {
      contractError(
        `figure "${record.id}" requires localized ${field}`,
        sourcePath,
      );
    }
  }
  if (record.source !== "original" && !sourceIds.has(record.source)) {
    contractError(
      `figure "${record.id}" references unknown source "${record.source}"`,
      sourcePath,
    );
  }
  const assetPath = path.resolve(path.dirname(sourcePath), record.asset);
  if (!assetPath.startsWith(repoRoot) || !fs.existsSync(assetPath)) {
    contractError(
      `figure "${record.id}" asset does not exist: ${record.asset}`,
      sourcePath,
    );
  }
}

function plainText(node) {
  if (!node) return "";
  if (typeof node.value === "string") return node.value;
  return (node.children ?? []).map(plainText).join("");
}

function lastTextNode(node) {
  if (!node) return null;
  if (node.type === "text") return node;
  const children = node.children ?? [];
  for (let index = children.length - 1; index >= 0; index -= 1) {
    const found = lastTextNode(children[index]);
    if (found) return found;
  }
  return null;
}

function extractStableId(node, sourcePath) {
  const tail = lastTextNode(node);
  if (!tail) return null;
  const match = tail.value.match(/\s+\^([A-Za-z0-9-]+)\s*$/);
  if (!match) return null;
  const id = match[1];
  if (!stableIdPattern.test(id)) {
    contractError(`invalid stable id "${id}"`, sourcePath, node);
  }
  tail.value = tail.value.slice(0, match.index).trimEnd();
  return id;
}

function splitCustomInline(value, context, node) {
  const result = [];
  const pattern =
    /\[\[prize:([a-z-]+\/\d{4})\|([^\]\n]+)\]\]|\[@([a-z][a-z0-9-]*)\]/g;
  let cursor = 0;
  let match;
  while ((match = pattern.exec(value))) {
    if (match.index > cursor) {
      result.push({ type: "text", value: value.slice(cursor, match.index) });
    }
    if (match[1]) {
      const prizeId = match[1];
      if (!context.prizeIds.has(prizeId)) {
        contractError(`unknown prize target "${prizeId}"`, context.sourcePath, node);
      }
      context.currentPrizeIds.add(prizeId);
      context.currentPrizeMentions.push({
        prizeId,
        sourceOrder: context.currentPrizeMentions.length,
      });
      result.push({
        type: "prizeLink",
        prizeId,
        children: [{ type: "text", value: match[2] }],
      });
    } else {
      const sourceId = match[3];
      if (!context.sourceIds.has(sourceId)) {
        contractError(
          `unknown source citation "${sourceId}"`,
          context.sourcePath,
          node,
        );
      }
      context.currentSourceIds.add(sourceId);
      context.currentSourceMentions.push({
        sourceId,
        sourceOrder: context.currentSourceMentions.length,
      });
      result.push({ type: "citation", sourceId });
    }
    cursor = pattern.lastIndex;
  }
  if (cursor < value.length) {
    result.push({ type: "text", value: value.slice(cursor) });
  }
  const residue = result
    .filter((item) => item.type === "text")
    .map((item) => item.value)
    .join("");
  if (residue.includes("[[") || residue.match(/\[@[^\]]/)) {
    contractError(
      "unsupported or incomplete internal marker",
      context.sourcePath,
      node,
    );
  }
  return result;
}

function convertInlineChildren(children, context) {
  const result = [];
  for (const node of children ?? []) {
    if (node.type === "text") {
      result.push(...splitCustomInline(node.value, context, node));
    } else if (node.type === "strong" || node.type === "emphasis" || node.type === "delete") {
      result.push({
        type: node.type,
        children: convertInlineChildren(node.children, context),
      });
    } else if (node.type === "inlineCode" || node.type === "inlineMath") {
      result.push({ type: node.type, value: node.value });
    } else if (node.type === "break") {
      result.push({ type: "break" });
    } else if (node.type === "link") {
      if (!/^(?:https?:\/\/|#|\/)/.test(node.url)) {
        contractError(
          `relative Markdown link "${node.url}" is not public; use an absolute site route or external URL`,
          context.sourcePath,
          node,
        );
      }
      result.push({
        type: "link",
        href: node.url,
        title: node.title ?? null,
        children: convertInlineChildren(node.children, context),
      });
    } else if (node.type === "image") {
      contractError(
        "direct Markdown images are not allowed; use [[figure:id]]",
        context.sourcePath,
        node,
      );
    } else {
      contractError(
        `unsupported inline Markdown node "${node.type}"`,
        context.sourcePath,
        node,
      );
    }
  }
  return result;
}

function parseCalloutProperties(text) {
  const properties = {};
  const lines = text.split("\n");
  if (
    lines.length === 0 ||
    lines.some((line) => !/^[a-z][a-z0-9-]*::\s*.+$/.test(line.trim()))
  ) {
    return null;
  }
  for (const line of lines) {
    const match = line.trim().match(/^([a-z][a-z0-9-]*)::\s*(.+)$/);
    properties[match[1]] = match[2].trim();
  }
  return properties;
}

function convertCallout(node, context, convertBlocks) {
  const first = node.children?.[0];
  const firstText = first?.children?.[0];
  if (
    first?.type !== "paragraph" ||
    firstText?.type !== "text" ||
    !firstText.value.startsWith("[!")
  ) {
    return null;
  }
  const match = firstText.value.match(
    /^\[!([a-z-]+)\](?:[ \t]+([^\n]+))?(?:\n|$)/,
  );
  if (!match) {
    contractError("invalid callout header", context.sourcePath, node);
  }
  const kind = match[1];
  if (!supportedCallouts.has(kind)) {
    contractError(`unsupported callout type "${kind}"`, context.sourcePath, node);
  }
  const title = match[2]?.trim() || null;
  firstText.value = firstText.value.slice(match[0].length);

  const propertyNode = node.children.at(-1);
  const propertyText =
    propertyNode?.type === "paragraph" ? plainText(propertyNode) : "";
  const properties = parseCalloutProperties(propertyText);
  const bodyNodes = properties ? node.children.slice(0, -1) : node.children;
  if (bodyNodes[0]?.type === "paragraph" && plainText(bodyNodes[0]).trim() === "") {
    bodyNodes.shift();
  }

  const sourceMentionStart = context.currentSourceMentions.length;
  const blocks = convertBlocks(bodyNodes, context);
  const bodySourceIds = context.currentSourceMentions
    .slice(sourceMentionStart)
    .map((item) => item.sourceId);
  const basisSourceIds = properties?.basis
    ? [...properties.basis.matchAll(/\[@([a-z][a-z0-9-]*)\]/g)].map(
        (item) => item[1],
      )
    : [];
  for (const sourceId of basisSourceIds) {
    if (!context.sourceIds.has(sourceId)) {
      contractError(
        `unknown callout basis source "${sourceId}"`,
        context.sourcePath,
        node,
      );
    }
    context.currentSourceIds.add(sourceId);
    context.currentSourceMentions.push({
      sourceId,
      sourceOrder: context.currentSourceMentions.length,
    });
  }
  const calloutSourceIds = [...new Set([...bodySourceIds, ...basisSourceIds])];

  if (
    (kind === "verified" || kind === "synthesis") &&
    calloutSourceIds.length === 0
  ) {
    contractError(
      `${kind} callout requires at least one source citation`,
      context.sourcePath,
      node,
    );
  }
  if (kind === "forecast") {
    for (const field of ["confidence", "indicator", "failure", "basis"]) {
      if (!properties?.[field]) {
        contractError(
          `forecast callout requires ${field}::`,
          context.sourcePath,
          node,
        );
      }
    }
    if (!supportedConfidence.has(properties.confidence)) {
      contractError(
        `forecast confidence must be high, medium, or low`,
        context.sourcePath,
        node,
      );
    }
    if (basisSourceIds.length === 0) {
      contractError(
        "forecast basis:: requires at least one [@source-id]",
        context.sourcePath,
        node,
      );
    }
  }

  return {
    type: "callout",
    kind,
    title,
    blocks,
    confidence: properties?.confidence ?? null,
    indicator: properties?.indicator ?? null,
    failure: properties?.failure ?? null,
    sourceIds: calloutSourceIds,
  };
}

function convertArticleBody(body, context, metadata) {
  const tree = parser.parse(body);
  const blocks = [];
  const toc = [];
  const stableIds = new Set();
  let currentSectionId = null;
  let sawTitle = false;

  const registerId = (id, node) => {
    if (!id) return;
    if (stableIds.has(id)) {
      contractError(`duplicate stable id "${id}"`, context.sourcePath, node);
    }
    stableIds.add(id);
  };

  const convertBlocks = (nodes, nestedContext = context) => {
    const converted = [];
    for (const node of nodes ?? []) {
      if (node.type === "heading") {
        const id = extractStableId(node, nestedContext.sourcePath);
        const label = plainText(node).trim();
        if (node.depth === 1) {
          if (sawTitle || label !== metadata.title) {
            contractError(
              "the only H1 must match frontmatter title",
              nestedContext.sourcePath,
              node,
            );
          }
          sawTitle = true;
          continue;
        }
        if (node.depth === 2 && !id) {
          contractError("every H2 requires a stable ^id", nestedContext.sourcePath, node);
        }
        registerId(id, node);
        if (id) {
          currentSectionId = id;
          toc.push({ depth: node.depth, id, label });
        }
        converted.push({
          type: "heading",
          depth: node.depth,
          id,
          children: convertInlineChildren(node.children, nestedContext),
        });
      } else if (node.type === "paragraph") {
        const raw = plainText(node).trim();
        const datasetMatch = raw.match(/^\[\[dataset:([a-z][a-z0-9-]*)\]\]$/);
        const figureMatch = raw.match(/^\[\[figure:([a-z][a-z0-9-]*)\]\]$/);
        if (datasetMatch) {
          if (!nestedContext.datasetIds.has(datasetMatch[1])) {
            contractError(
              `unknown dataset "${datasetMatch[1]}"`,
              nestedContext.sourcePath,
              node,
            );
          }
          converted.push({ type: "dataset", id: datasetMatch[1] });
          continue;
        }
        if (figureMatch) {
          if (!nestedContext.figureIds.has(figureMatch[1])) {
            contractError(
              `unknown figure "${figureMatch[1]}"`,
              nestedContext.sourcePath,
              node,
            );
          }
          const figure = nestedContext.figureById.get(figureMatch[1]);
          if (!figure.alt?.[metadata.locale] || !figure.caption?.[metadata.locale]) {
            contractError(
              `figure "${figure.id}" lacks ${metadata.locale} alt or caption`,
              nestedContext.sourcePath,
              node,
            );
          }
          converted.push({ type: "figure", id: figureMatch[1] });
          continue;
        }

        const id = extractStableId(node, nestedContext.sourcePath);
        registerId(id, node);
        const prizeStart = nestedContext.currentPrizeMentions.length;
        const sourceStart = nestedContext.currentSourceMentions.length;
        const children = convertInlineChildren(node.children, nestedContext);
        const newPrizeMentions = nestedContext.currentPrizeMentions.slice(prizeStart);
        const newSourceMentions = nestedContext.currentSourceMentions.slice(sourceStart);
        if (newPrizeMentions.length > 0 && !id) {
          contractError(
            "a paragraph with [[prize:...]] requires a stable ^block-id",
            nestedContext.sourcePath,
            node,
          );
        }
        const excerpt = plainText(node)
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 220);
        for (const mention of newPrizeMentions) {
          mention.blockId = id;
          mention.sectionId = currentSectionId;
          mention.excerpt = excerpt;
        }
        for (const mention of newSourceMentions) {
          mention.blockId = id;
          mention.sectionId = currentSectionId;
          mention.excerpt = excerpt;
        }
        converted.push({ type: "paragraph", id, children });
      } else if (node.type === "blockquote") {
        const callout = convertCallout(node, nestedContext, convertBlocks);
        converted.push(
          callout ?? {
            type: "blockquote",
            blocks: convertBlocks(node.children, nestedContext),
          },
        );
      } else if (node.type === "list") {
        converted.push({
          type: "list",
          ordered: Boolean(node.ordered),
          start: node.start ?? null,
          items: node.children.map((item) => ({
            checked: item.checked ?? null,
            blocks: convertBlocks(item.children, nestedContext),
          })),
        });
      } else if (node.type === "table") {
        converted.push({
          type: "table",
          align: node.align ?? [],
          rows: node.children.map((row) =>
            row.children.map((cell) =>
              convertInlineChildren(cell.children, nestedContext),
            ),
          ),
        });
      } else if (node.type === "code") {
        converted.push({
          type: "code",
          lang: node.lang ?? null,
          meta: node.meta ?? null,
          value: node.value,
        });
      } else if (node.type === "math") {
        converted.push({ type: "math", value: node.value });
      } else if (node.type === "thematicBreak") {
        converted.push({ type: "thematicBreak" });
      } else if (node.type === "html") {
        contractError(
          "raw HTML is not allowed in article Markdown",
          nestedContext.sourcePath,
          node,
        );
      } else {
        contractError(
          `unsupported Markdown block "${node.type}"`,
          nestedContext.sourcePath,
          node,
        );
      }
    }
    return converted;
  };

  blocks.push(...convertBlocks(tree.children, context));
  if (!sawTitle) {
    contractError("article body requires one H1 matching title", context.sourcePath);
  }
  return { blocks, toc };
}

function validateMetadata(metadata, tags, sourcePath) {
  for (const field of [
    "id",
    "translation_key",
    "locale",
    "slug",
    "title",
    "summary",
    "status",
  ]) {
    if (!metadata?.[field] || typeof metadata[field] !== "string") {
      contractError(`frontmatter requires ${field}`, sourcePath);
    }
  }
  if (!/^[a-z][a-z0-9-]*\.[A-Za-z0-9-]+$/.test(metadata.id)) {
    contractError("frontmatter id must end in a locale suffix", sourcePath);
  }
  if (!stableIdPattern.test(metadata.translation_key)) {
    contractError("translation_key must be a stable id", sourcePath);
  }
  if (!stableIdPattern.test(metadata.slug)) {
    contractError("slug must be a stable id", sourcePath);
  }
  if (!supportedStatuses.has(metadata.status)) {
    contractError("status must be draft or published", sourcePath);
  }
  if (!Number.isInteger(metadata.order)) {
    contractError("order must be an integer", sourcePath);
  }
  if (!Array.isArray(metadata.tags) || metadata.tags.length === 0) {
    contractError("tags must be a non-empty array", sourcePath);
  }
  for (const tag of metadata.tags) {
    if (!tags.has(tag)) {
      contractError(`unknown article tag "${tag}"`, sourcePath);
    }
  }
}

function readingMinutes(body) {
  const chinese = (body.match(/[\u3400-\u9fff]/g) ?? []).length;
  const latinWords = (
    body
      .replace(/[\u3400-\u9fff]/g, " ")
      .match(/[A-Za-z0-9]+(?:[-'][A-Za-z0-9]+)*/g) ?? []
  ).length;
  return Math.max(1, Math.ceil(chinese / 420 + latinWords / 220));
}

function publicRecord(record) {
  const result = { ...record };
  delete result.__sourcePath;
  return result;
}

export function compileArticleContent(repoRoot) {
  const packageRoots = listArticlePackages(repoRoot);
  const tagPath = path.join(repoRoot, "config", "article-tags.yaml");
  const tagData = readYaml(tagPath);
  const tagEntries = Object.entries(tagData ?? {}).map(([id, record]) => ({
    id,
    ...record,
  }));
  const tags = indexUnique(
    tagEntries.map((record) => ({ ...record, __sourcePath: tagPath })),
    "tag",
  );

  const sourceRecords = loadRegistryFiles(packageRoots, "sources.yaml", "sources");
  const sourceById = indexUnique(sourceRecords, "source");
  for (const source of sourceById.values()) validateSource(source);

  const datasetRecords = loadDatasetFiles(packageRoots);
  const datasetById = indexUnique(datasetRecords, "dataset");
  for (const dataset of datasetById.values()) {
    validateDataset(dataset, sourceById);
  }

  const figureRecords = loadRegistryFiles(packageRoots, "figures.yaml", "figures");
  const figureById = indexUnique(figureRecords, "figure");
  for (const figure of figureById.values()) {
    validateFigure(figure, sourceById, repoRoot);
  }

  const prizeIds = loadPrizeIds(repoRoot);
  const articles = [];
  const articleIds = new Set();
  const localeRoutes = new Set();
  const backlinksByPrize = {};
  const citationsBySourceId = {};

  for (const packageRoot of packageRoots) {
    const sourcePath = path.join(packageRoot, "draft.md");
    const source = fs.readFileSync(sourcePath, "utf8");
    const { body, metadata } = parseFrontmatter(source, sourcePath);
    validateMetadata(metadata, tags, sourcePath);
    if (articleIds.has(metadata.id)) {
      contractError(`duplicate article id "${metadata.id}"`, sourcePath);
    }
    articleIds.add(metadata.id);
    const routeKey = `${metadata.locale}/${metadata.slug}`;
    if (localeRoutes.has(routeKey)) {
      contractError(`duplicate article route "${routeKey}"`, sourcePath);
    }
    localeRoutes.add(routeKey);

    const context = {
      datasetIds: datasetById,
      figureById,
      figureIds: figureById,
      prizeIds,
      sourceIds: sourceById,
      sourcePath,
      currentPrizeIds: new Set(),
      currentPrizeMentions: [],
      currentSourceIds: new Set(),
      currentSourceMentions: [],
    };
    const { blocks, toc } = convertArticleBody(body, context, metadata);
    const route = `/?view=articles&article=${encodeURIComponent(metadata.slug)}`;
    const article = {
      ...metadata,
      route,
      reading_minutes: readingMinutes(body),
      toc,
      blocks,
      prize_ids: [...context.currentPrizeIds],
      source_ids: [...context.currentSourceIds],
    };
    articles.push(article);

    const firstPrizeMentions = new Map();
    for (const mention of context.currentPrizeMentions) {
      if (!firstPrizeMentions.has(mention.prizeId)) {
        firstPrizeMentions.set(mention.prizeId, mention);
      }
    }
    for (const [prizeId, mention] of firstPrizeMentions) {
      backlinksByPrize[prizeId] ??= [];
      backlinksByPrize[prizeId].push({
        article_id: metadata.id,
        article_title: metadata.title,
        article_slug: metadata.slug,
        locale: metadata.locale,
        source_block_id: mention.blockId,
        source_route: `${route}#${mention.blockId}`,
        source_order: mention.sourceOrder,
      });
    }
    for (const mention of context.currentSourceMentions) {
      citationsBySourceId[mention.sourceId] ??= [];
      citationsBySourceId[mention.sourceId].push({
        article_id: metadata.id,
        article_title: metadata.title,
        locale: metadata.locale,
        source_block_id: mention.blockId ?? null,
        source_section_id: mention.sectionId ?? null,
        source_route: mention.blockId
          ? `${route}#${mention.blockId}`
          : mention.sectionId
            ? `${route}#${mention.sectionId}`
            : route,
        claim_excerpt: mention.excerpt ?? null,
        source_order: mention.sourceOrder,
      });
    }
  }

  articles.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
  for (const entries of Object.values(backlinksByPrize)) {
    entries.sort((a, b) => {
      const articleA = articles.find((article) => article.id === a.article_id);
      const articleB = articles.find((article) => article.id === b.article_id);
      return (
        (articleA?.order ?? 0) - (articleB?.order ?? 0) ||
        a.source_order - b.source_order
      );
    });
  }

  return {
    schema_version: "article-content-v1",
    articles,
    tags: Object.fromEntries(
      [...tags.entries()].map(([id, record]) => [id, publicRecord(record)]),
    ),
    sources: Object.fromEntries(
      [...sourceById.entries()].map(([id, record]) => [id, publicRecord(record)]),
    ),
    datasets: Object.fromEntries(
      [...datasetById.entries()].map(([id, record]) => [id, publicRecord(record)]),
    ),
    figures: Object.fromEntries(
      [...figureById.entries()].map(([id, record]) => [id, publicRecord(record)]),
    ),
    backlinks_by_prize: backlinksByPrize,
    citations_by_source: citationsBySourceId,
  };
}

export function writeArticleContent(repoRoot, destination) {
  const compiled = compileArticleContent(repoRoot);
  const serialized = `${JSON.stringify(compiled, null, 2)}\n`;
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  if (
    fs.existsSync(destination) &&
    fs.readFileSync(destination, "utf8") === serialized
  ) {
    return compiled;
  }

  const temporary = `${destination}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(temporary, serialized);
    fs.renameSync(temporary, destination);
  } finally {
    fs.rmSync(temporary, { force: true });
  }
  return compiled;
}
