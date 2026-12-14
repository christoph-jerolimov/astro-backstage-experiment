import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { loginRequestsModule } from './loginRequestsModule';
import { officePlugin } from './officePlugin';

const features = [officePlugin, loginRequestsModule];

/** Without the dialog of the `app` plugin, the element of the module is the only one that answers. */
const extensions = [{ 'app-root-element:app/oauth-request-dialog': false }];

export default function OAuthRequestApiApp() {
  return (
    <EmbeddedBackstageApp
      title="OAuth request API app"
      features={features}
      extensions={extensions}
    />
  );
}
