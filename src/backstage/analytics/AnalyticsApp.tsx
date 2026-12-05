import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { eventLogPlugin } from './eventLogPlugin';
import { shopPlugin } from './shopPlugin';

const features = [shopPlugin, eventLogPlugin];

export default function AnalyticsApp() {
  return <EmbeddedBackstageApp title="Analytics app" features={features} />;
}
