import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { filesPlugin } from './filesPlugin';

const features = [filesPlugin];

export default function DialogApiApp() {
  return <EmbeddedBackstageApp title="Dialog API app" features={features} />;
}
