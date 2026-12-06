import { useEffect, useState, type ComponentType } from 'react';
import { installBackstageUiStyles, UI_EXAMPLE_ATTRIBUTE } from '../embedded/backstageUiStyles';

// Every file in `examples` is one example. Its default export is the component to show.
const examples = import.meta.glob<{ default: ComponentType }>('./examples/*.tsx', {
  eager: true,
});

function blogThemeMode() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

/**
 * The theme of Backstage UI is the attribute `data-theme-mode`. An app sets it on the `body`,
 * and so does this hook: menus and dialogs are rendered there, outside of the example. It
 * follows the theme of the blog, which is a class on the `html` element.
 */
function useBlogThemeMode() {
  const [mode, setMode] = useState(blogThemeMode);
  useEffect(() => {
    const update = () => {
      setMode(blogThemeMode());
      document.body.setAttribute('data-theme-mode', blogThemeMode());
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return mode;
}

export interface UiExampleViewProps {
  /** The name of a file in `examples`, without its extension. */
  name: string;
}

/**
 * Renders one example with components of Backstage UI, without a Backstage app around it.
 *
 * The components only need the stylesheet of Backstage UI and a theme. It only runs in the
 * browser, in Astro it needs the `client:only="react"` directive.
 */
export default function UiExampleView({ name }: UiExampleViewProps) {
  const mode = useBlogThemeMode();
  useEffect(() => installBackstageUiStyles(), []);

  const Example = examples[`./examples/${name}.tsx`]?.default;
  if (!Example) {
    throw new Error(`No example ${name} in src/backstage/ui/examples`);
  }
  return (
    <div
      {...{ [UI_EXAMPLE_ATTRIBUTE]: name }}
      data-theme-mode={mode}
      style={{ isolation: 'isolate', padding: 24 }}
    >
      <Example />
    </div>
  );
}
