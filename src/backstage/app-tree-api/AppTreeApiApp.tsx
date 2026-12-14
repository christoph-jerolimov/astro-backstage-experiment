import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { inspectorPlugin } from './inspectorPlugin';
import { notesPlugin } from './notesPlugin';

const features = [inspectorPlugin, notesPlugin];

export default function AppTreeApiApp() {
  return <EmbeddedBackstageApp title="App tree API app" features={features} />;
}
