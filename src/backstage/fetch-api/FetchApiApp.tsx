import { useState } from 'react';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { fetchConfig } from './fetchConfig';
import { memoryFetchModule } from './memoryFetchModule';
import { requestsPlugin } from './requestsPlugin';
import { signedInModule } from './signedInModule';

const viewers = [
  {
    label: 'Signed in',
    description: 'Ada is signed in. The identity API has her token.',
    features: [requestsPlugin, memoryFetchModule, signedInModule],
    // The other apps of this blog have no sign-in page, this viewer turns it on again.
    extensions: [{ 'sign-in-page:app': true }],
  },
  {
    label: 'Guest',
    description: 'The app has no sign-in page. Everybody is a guest, without a token.',
    features: [requestsPlugin, memoryFetchModule],
    extensions: [],
  },
];

/** The same plugin for a user with a token and for a guest. A choice creates the app again. */
export default function FetchApiApp() {
  const [selected, setSelected] = useState(0);
  const viewer = viewers[selected];

  return (
    <div>
      <ConfigChoices label="Viewer" choices={viewers} selected={selected} onSelect={setSelected} />
      <EmbeddedBackstageApp
        key={viewer.label}
        title="Fetch API app"
        features={viewer.features}
        extensions={viewer.extensions}
        config={fetchConfig}
      />
    </div>
  );
}
