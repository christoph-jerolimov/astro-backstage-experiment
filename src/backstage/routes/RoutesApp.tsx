import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { projectsPlugin } from './projectsPlugin';

const features = [projectsPlugin];

export default function RoutesApp() {
  return <EmbeddedBackstageApp title="Routes app" features={features} initialPath="/projects" />;
}
