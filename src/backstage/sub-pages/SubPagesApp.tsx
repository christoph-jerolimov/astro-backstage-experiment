import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { billingPlugin } from './billingPlugin';
import { settingsPlugin } from './settingsPlugin';

const features = [settingsPlugin, billingPlugin];

export default function SubPagesApp() {
  return <EmbeddedBackstageApp title="Sub-pages app" features={features} />;
}
