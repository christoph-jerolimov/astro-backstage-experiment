import { ConfigReader } from '@backstage/config';
import { createApp } from '@backstage/frontend-defaults';
import type { FrontendFeature } from '@backstage/frontend-plugin-api';
import { useEffect, useState, type JSX } from 'react';
import { EMBEDDED_APP_ATTRIBUTE, installBackstageUiStyles } from './backstageUiStyles';
import { embeddedAppModule } from './embeddedAppModule';

export interface EmbeddedBackstageAppProps {
  /** The title of the app, shown in its header. */
  title: string;
  /** The plugins and modules of the app. Keep the array stable between renders. */
  features: FrontendFeature[];
}

/**
 * Renders a complete Backstage app, built with the new frontend system, into the place where
 * this component is used. Every instance is an app of its own, with its own extension tree,
 * utility APIs and location.
 *
 * The app only runs in the browser, in Astro it needs the `client:only="react"` directive.
 */
export default function EmbeddedBackstageApp({ title, features }: EmbeddedBackstageAppProps) {
  const [root, setRoot] = useState<JSX.Element>();

  useEffect(() => {
    installBackstageUiStyles();
    const app = createApp({
      features: [embeddedAppModule, ...features],
      advanced: {
        // There is no app-config.yaml and no backend, the app gets its config from here.
        configLoader: async () => ({
          config: new ConfigReader({
            app: {
              title,
              baseUrl: window.location.origin,
              // Without a sign-in page everybody is a guest.
              extensions: [{ 'sign-in-page:app': false }],
            },
            backend: { baseUrl: window.location.origin },
          }),
        }),
      },
    });
    setRoot(app.createRoot());
  }, [title, features]);

  // `isolation` keeps the z-indexes that are used in the app from leaking into the page.
  return (
    <div {...{ [EMBEDDED_APP_ATTRIBUTE]: title }} style={{ isolation: 'isolate' }}>
      {root}
    </div>
  );
}
