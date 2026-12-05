import visualizerPlugin from '@backstage/plugin-app-visualizer';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { servicesPlugin } from '../pages/servicesPlugin';

// The visualizer is a plugin like any other: installed, it adds a page to the app.
const features = [servicesPlugin, visualizerPlugin];

export default function AppVisualizerApp() {
  return (
    <EmbeddedBackstageApp
      title="App visualizer app"
      features={features}
      initialPath="/visualizer/text"
    />
  );
}
