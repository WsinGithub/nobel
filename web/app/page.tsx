import catalog from "./data/catalog.json";
import { NobelExplorer, type Catalog } from "./NobelExplorer";

export default function Home() {
  return <NobelExplorer catalog={catalog as Catalog} />;
}
