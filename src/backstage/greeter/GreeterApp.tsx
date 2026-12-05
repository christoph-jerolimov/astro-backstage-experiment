import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { greeterPlugin } from './greeterPlugin';

const features = [greeterPlugin];

export default function GreeterApp() {
  return <EmbeddedBackstageApp title="Greeter app" features={features} />;
}
