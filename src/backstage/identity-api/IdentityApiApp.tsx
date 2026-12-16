import { useMemo, useState } from 'react';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { accountSignInModule } from './accountSignInModule';
import { whoAmIPlugin } from './whoAmIPlugin';

/** The other apps of this blog turn the sign-in page off, this one turns it on again. */
const extensions = [{ 'sign-in-page:app': true }];

/** An app with a sign-in page. A sign-out creates the app again, with a new `key`. */
export default function IdentityApiApp() {
  const [run, setRun] = useState(0);
  const features = useMemo(
    () => [whoAmIPlugin, accountSignInModule({ onSignOut: () => setRun((count) => count + 1) })],
    [],
  );

  return (
    <EmbeddedBackstageApp
      key={run}
      title="Identity API app"
      features={features}
      extensions={extensions}
    />
  );
}
