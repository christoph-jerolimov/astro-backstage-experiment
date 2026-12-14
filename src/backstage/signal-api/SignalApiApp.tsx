import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { channelsPlugin } from './channelsPlugin';
import { memorySignalsModule } from './memorySignalsModule';

// The module comes after the signals plugin: it replaces the signal API of that plugin.
const features = [channelsPlugin, ...memorySignalsModule()];

export default function SignalApiApp() {
  return <EmbeddedBackstageApp title="Signal API app" features={features} />;
}
