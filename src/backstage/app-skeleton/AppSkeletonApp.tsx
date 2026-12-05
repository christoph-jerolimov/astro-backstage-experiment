import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { skeletonPlugin } from './skeletonPlugin';

const features = [skeletonPlugin];

export default function AppSkeletonApp() {
  return <EmbeddedBackstageApp title="App skeleton app" features={features} />;
}
