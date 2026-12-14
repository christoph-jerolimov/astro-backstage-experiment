import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { messagesPlugin } from './messagesPlugin';

const features = [messagesPlugin];

export default function AlertApiApp() {
  return <EmbeddedBackstageApp title="Alert API app" features={features} />;
}
