import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  compileArticleContent,
  writeArticleContent,
} from "./article-compiler.mjs";

const scriptRoot = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptRoot, "..", "..");
const destination = path.join(repoRoot, "web", "app", "data", "articles.json");
const checkOnly = process.argv.includes("--check");

const compiled = checkOnly
  ? compileArticleContent(repoRoot)
  : writeArticleContent(repoRoot, destination);

process.stdout.write(
  `[Nobel] article-content articles=${compiled.articles.length} sources=${Object.keys(compiled.sources).length} datasets=${Object.keys(compiled.datasets).length} figures=${Object.keys(compiled.figures).length}\n`,
);
