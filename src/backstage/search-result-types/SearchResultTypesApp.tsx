import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { searchFeatures } from '../search/searchFeatures';
import { faqResultItemModule } from '../search-result-items/faqResultItemModule';
import { faqResultTypeModule } from './faqResultTypeModule';

const features = [...searchFeatures, faqResultItemModule, faqResultTypeModule];

export default function SearchResultTypesApp() {
  return (
    <EmbeddedBackstageApp title="Search types app" features={features} initialPath="/search" />
  );
}
