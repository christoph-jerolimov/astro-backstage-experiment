import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { shopConfig } from './shopConfig';
import { shopPlugin } from './shopPlugin';

const features = [shopPlugin];

export default function ConfigApiApp() {
  return <EmbeddedBackstageApp title="Config API app" features={features} config={shopConfig} />;
}
