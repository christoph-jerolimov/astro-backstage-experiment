import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { imperialTripsModule, tripsPlugin } from './tripsPlugin';

const features = [tripsPlugin, imperialTripsModule];

export default function ImperialTripsApp() {
  return <EmbeddedBackstageApp title="Trips app with a module" features={features} />;
}
