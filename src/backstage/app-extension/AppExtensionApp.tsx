import type { JsonValue } from '@backstage/types';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { nameSignInModule } from '../sign-in/nameSignInModule';
import { profilePlugin } from '../sign-in/profilePlugin';
import { environmentBarModule } from './environmentBarModule';

const features = [profilePlugin, nameSignInModule, environmentBarModule];

const extensions: JsonValue[] = [
  // The other apps of this blog turn the sign-in page off, this one turns it on again.
  { 'sign-in-page:app': true },
  // The config of the `app` extension, with the key that the override added.
  { app: { config: { environment: 'Test' } } },
];

export default function AppExtensionApp() {
  return (
    <EmbeddedBackstageApp title="App extension app" features={features} extensions={extensions} />
  );
}
