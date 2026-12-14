import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { toastsPlugin } from './toastsPlugin';

const features = [toastsPlugin];

export default function ToastApiApp() {
  return <EmbeddedBackstageApp title="Toast API app" features={features} />;
}
