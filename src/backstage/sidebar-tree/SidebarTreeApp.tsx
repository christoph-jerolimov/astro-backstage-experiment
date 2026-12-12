import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { sidebarModule } from './sidebarModule';
import { deploymentsPlugin, helpPlugin, shopPlugin } from './sidebarPlugins';

const features = [shopPlugin, deploymentsPlugin, helpPlugin, sidebarModule];

export default function SidebarTreeApp() {
  return <EmbeddedBackstageApp title="Sidebar app" features={features} />;
}
