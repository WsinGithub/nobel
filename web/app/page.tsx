import catalog from "./data/catalog.json";
import articleContent from "./data/articles.json";
import methodMigration from "../../analysis/method-migration-pilot/pilot-data.json";
import type { ArticleContent } from "./ArticleExperience";
import { NobelExplorer, type Catalog } from "./NobelExplorer";
import type { MethodMigrationPilot } from "./MethodMigrationExplorer";

export default function Home() {
  return (
    <NobelExplorer
      catalog={catalog as Catalog}
      articleContent={articleContent as ArticleContent}
      methodMigration={methodMigration as MethodMigrationPilot}
    />
  );
}
