import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { tripsPlugin } from './tripsPlugin';

const features = [tripsPlugin];

export default function MetricTripsApp() {
  return <EmbeddedBackstageApp title="Trips app" features={features} />;
}
