import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { labsPlugin, reportsPlugin } from './labsPlugin';
import { memoryFlagsModule } from './memoryFlagsModule';

const features = [labsPlugin, reportsPlugin, memoryFlagsModule];

export default function FeatureFlagsApiApp() {
  return <EmbeddedBackstageApp title="Feature flags API app" features={features} />;
}
