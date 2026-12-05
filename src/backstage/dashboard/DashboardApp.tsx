import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { dashboardPlugin } from './dashboardPlugin';
import { deploymentsPlugin, onCallPlugin } from './widgetPlugins';

const features = [dashboardPlugin, deploymentsPlugin, onCallPlugin];

export default function DashboardApp() {
  return <EmbeddedBackstageApp title="Dashboard app" features={features} />;
}
