import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { buildDocs } from './buildDocs';
import { docsExtensions, docsFeatures, READER, shopApiFiles } from './docsWorld';

const features = docsFeatures(buildDocs(shopApiFiles));

/** A portal with the documentation of the shop API, built from the Markdown files of the post. */
export default function TechDocsIntroApp() {
  return (
    <EmbeddedBackstageApp
      title="Docs app"
      features={features}
      extensions={docsExtensions}
      initialPath={READER}
    />
  );
}
