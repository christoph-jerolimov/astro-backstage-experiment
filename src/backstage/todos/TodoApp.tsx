import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { todosPlugin } from './todosPlugin';

const features = [todosPlugin];

export default function TodoApp() {
  return <EmbeddedBackstageApp title="Todo app" features={features} />;
}
