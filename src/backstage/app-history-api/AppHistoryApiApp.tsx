import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { roomsPlugin } from './roomsPlugin';

const features = [roomsPlugin];

export default function AppHistoryApiApp() {
  return <EmbeddedBackstageApp title="App history API app" features={features} />;
}
