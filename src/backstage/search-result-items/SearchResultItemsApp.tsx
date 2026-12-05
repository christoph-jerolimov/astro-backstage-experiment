import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { searchFeatures } from '../search/searchFeatures';
import { faqResultItemModule } from './faqResultItemModule';

const features = [...searchFeatures, faqResultItemModule];

export default function SearchResultItemsApp() {
  return (
    <EmbeddedBackstageApp title="Search results app" features={features} initialPath="/search" />
  );
}
