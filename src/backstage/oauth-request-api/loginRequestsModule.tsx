import { AppRootElementBlueprint, createFrontendModule } from '@backstage/frontend-plugin-api';
import { LoginRequests } from './LoginRequests';

/** An element at the root of the app, like the dialog of the `app` plugin. */
const loginRequests = AppRootElementBlueprint.make({
  name: 'login-requests',
  params: {
    element: <LoginRequests />,
  },
});

export const loginRequestsModule = createFrontendModule({
  pluginId: 'app',
  extensions: [loginRequests],
});
