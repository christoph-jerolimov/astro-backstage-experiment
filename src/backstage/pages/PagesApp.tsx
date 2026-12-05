import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { servicesPlugin } from './servicesPlugin';

const features = [servicesPlugin];

/** What an `app-config.yaml` would contain: the app moves and renames a page of the plugin. */
const extensions = [
  'page:services',
  { 'page:services/about': { config: { path: '/info', title: 'Info' } } },
];

export default function PagesApp() {
  return <EmbeddedBackstageApp title="Pages app" features={features} extensions={extensions} />;
}
