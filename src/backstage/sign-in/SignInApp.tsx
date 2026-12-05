import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { nameSignInModule } from './nameSignInModule';
import { profilePlugin } from './profilePlugin';

const features = [profilePlugin, nameSignInModule];

/** The other apps of this blog turn the sign-in page off, this one turns it on again. */
const extensions = [{ 'sign-in-page:app': true }];

export default function SignInApp() {
  return <EmbeddedBackstageApp title="Sign-in app" features={features} extensions={extensions} />;
}
