import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { repositoriesPlugin } from './repositoriesPlugin';
import { scmAuthModule } from './scmAuthModule';

const features = [repositoriesPlugin, scmAuthModule];

export default function ScmAuthApiApp() {
  return <EmbeddedBackstageApp title="SCM auth API app" features={features} />;
}
