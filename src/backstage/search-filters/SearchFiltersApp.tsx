import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { searchFeatures } from '../search/searchFeatures';
import { faqResultItemModule } from '../search-result-items/faqResultItemModule';
import { ownerFilterModule } from './ownerFilterModule';

const features = [...searchFeatures, faqResultItemModule, ownerFilterModule];

export default function SearchFiltersApp() {
  return (
    <EmbeddedBackstageApp title="Search filters app" features={features} initialPath="/search" />
  );
}
