import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { accountsPlugin } from './accountsPlugin';
import { fakeAuthModule } from './fakeAuthModule';

const features = [accountsPlugin, fakeAuthModule];

export default function AuthProviderApisApp() {
  return <EmbeddedBackstageApp title="Auth provider APIs app" features={features} />;
}
