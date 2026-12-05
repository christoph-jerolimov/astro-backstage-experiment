import { useEffect, useState, type ComponentType } from 'react';
import type { TinyBackstageAppProps } from './backstage/TinyBackstageApp';

interface BackstageAppProps {
  title?: string;
  initialPath?: string;
}

/**
 * Renders a tiny Backstage app inline.
 *
 * Backstage only works in the browser, so the app itself is loaded lazily once this
 * component is mounted. Until then, and during server-side rendering, a placeholder of
 * the same size is shown.
 */
export default function BackstageApp({
  title = 'Tiny Backstage',
  initialPath = '/',
}: BackstageAppProps) {
  const [App, setApp] = useState<ComponentType<TinyBackstageAppProps>>();

  useEffect(() => {
    let active = true;
    import('./backstage/TinyBackstageApp').then((module) => {
      if (active) {
        setApp(() => module.default);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // The outer element keeps the fixed-position parts of the app, like the sidebar, inside
  // of this box. The inner element scrolls the content of the app.
  return (
    <div className="not-prose h-96 overflow-hidden contain-strict" data-backstage-app>
      <div className="h-full overflow-auto">
        {App ? (
          <App title={title} initialPath={initialPath} />
        ) : (
          <p className="flex h-full items-center justify-center text-slate-500 dark:text-slate-400">
            Loading {title}…
          </p>
        )}
      </div>
    </div>
  );
}
