import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { nameSignInModule } from '../sign-in/nameSignInModule';
import { startupPlugin } from './startupPlugin';

const features = [startupPlugin, nameSignInModule];

/** The app is finalized after the sign-in. With the sign-in page the reader sees the time before. */
const extensions = [{ 'sign-in-page:app': true }];

export default function AppLifecycleApiApp() {
  return (
    <EmbeddedBackstageApp
      title="App lifecycle API app"
      features={features}
      extensions={extensions}
    />
  );
}
