import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { bookmarksPlugin } from './bookmarksPlugin';

const features = [bookmarksPlugin];

export default function PluginWrapperApp() {
  return <EmbeddedBackstageApp title="Plugin wrapper app" features={features} />;
}
