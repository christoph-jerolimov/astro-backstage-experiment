import type { FrontendFeature } from '@backstage/frontend-plugin-api';
import type { JsonValue } from '@backstage/types';
import { useMemo, useState } from 'react';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { servicesPlugin } from '../pages/servicesPlugin';
import { settingsSignInModule } from '../settings-intro/settingsSignIn';
import { headerLayoutModule } from './headerLayoutModule';
import { profilePlugin } from './profilePlugin';
import { searchPlugin } from './searchPlugin';

/** The other apps of this blog turn the sign-in page off, this one has a user. */
const signInPage: JsonValue = { 'sign-in-page:app': true };

export interface HeaderAppProps {
  title?: string;
  /** More entries for `app.extensions`. Keep the array stable between renders. */
  extensions?: JsonValue[];
}

export default function HeaderApp({ title = 'Header app', extensions }: HeaderAppProps) {
  const [signedOut, setSignedOut] = useState(false);

  const features = useMemo<FrontendFeature[]>(
    () => [
      servicesPlugin,
      searchPlugin,
      profilePlugin,
      // The module with the layout comes after the one that every app of this blog has. Of
      // two modules that have an extension with the same ID, the app uses the later one.
      headerLayoutModule,
      // Signs Grace in when the app starts. A sign-out starts the app again, as a real app
      // loads its start page again, and then the sign-in page waits for a click.
      settingsSignInModule({
        signedOut,
        onSignIn: () => setSignedOut(false),
        onSignOut: () => setSignedOut(true),
      }),
    ],
    [signedOut],
  );
  const allExtensions = useMemo(() => [signInPage, ...(extensions ?? [])], [extensions]);

  return (
    <EmbeddedBackstageApp
      key={String(signedOut)}
      title={title}
      features={features}
      extensions={allExtensions}
    />
  );
}
