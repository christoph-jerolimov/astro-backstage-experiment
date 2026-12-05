import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { teamIconsModule } from './teamIconsModule';
import { teamsPlugin } from './teamsPlugin';

const features = [teamsPlugin, teamIconsModule];

export default function IconsApp() {
  return <EmbeddedBackstageApp title="Icons app" features={features} />;
}
