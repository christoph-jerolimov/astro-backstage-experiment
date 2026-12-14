import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { counterPlugin } from './counterPlugin';
import { labPlugin } from './labPlugin';

const features = [counterPlugin, labPlugin];

export default function PluginWrapperApiApp() {
  return <EmbeddedBackstageApp title="Plugin wrapper API app" features={features} />;
}
