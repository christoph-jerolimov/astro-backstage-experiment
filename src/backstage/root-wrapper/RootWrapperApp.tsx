import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { notesPlugin } from './notesPlugin';
import { readOnlyModeModule } from './readOnlyModeModule';

const features = [notesPlugin, readOnlyModeModule];

export default function RootWrapperApp() {
  return <EmbeddedBackstageApp title="Root wrapper app" features={features} />;
}
