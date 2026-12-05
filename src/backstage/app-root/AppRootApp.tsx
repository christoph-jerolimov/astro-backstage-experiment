import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { nameSignInModule } from '../sign-in/nameSignInModule';
import { profilePlugin } from '../sign-in/profilePlugin';
import { sessionModule, supportPlugin } from './sessionModule';

// One extension for every input of `app/root`: the sign-in page, a wrapper, an element, and
// the layout that every app of this blog has.
const features = [profilePlugin, nameSignInModule, sessionModule, supportPlugin];

/** The other apps of this blog turn the sign-in page off, this one turns it on again. */
const extensions = [{ 'sign-in-page:app': true }];

export default function AppRootApp() {
  return <EmbeddedBackstageApp title="App root app" features={features} extensions={extensions} />;
}
