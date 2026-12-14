import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { memoryPermissionModule } from './memoryPermissionModule';
import { reportsPlugin } from './reportsPlugin';

const features = [reportsPlugin, memoryPermissionModule];

export default function PermissionApiApp() {
  return <EmbeddedBackstageApp title="Permission API app" features={features} />;
}
