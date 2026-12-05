import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { buildsPlugin, cancelBuildsModule } from './buildsPlugin';

const features = [buildsPlugin, cancelBuildsModule];

export default function HeaderActionsApp() {
  return <EmbeddedBackstageApp title="Header actions app" features={features} />;
}
