import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { useShadowRootElements } from '@backstage/plugin-techdocs-react';
import { AddonBlueprint } from '@backstage/plugin-techdocs-react/alpha';
import { Text } from '@backstage/ui';
import { useEffect } from 'react';

/** Rendered above the page, with what it finds in the page. */
function ReadingTime() {
  // The page of the documentation is in a shadow root, this hook selects elements in it.
  const paragraphs = useShadowRootElements(['article p']);
  const words = paragraphs.flatMap((paragraph) => paragraph.textContent?.split(/\s+/) ?? []);
  if (words.length === 0) return null;
  return (
    <Text role="status" color="secondary">
      {words.length} words, about {Math.ceil(words.length / 200)} min to read
    </Text>
  );
}

/** Renders nothing, and changes the page itself. */
function SectionNumbers() {
  const headings = useShadowRootElements(['article h2']);
  useEffect(() => {
    headings.forEach((heading, index) => {
      // An addon is rendered again and again, a heading gets its number once.
      if (!heading.dataset.numbered) {
        heading.dataset.numbered = 'true';
        heading.prepend(`${index + 1}. `);
      }
    });
  }, [headings]);
  return null;
}

export const readingAddonsModule = createFrontendModule({
  pluginId: 'techdocs',
  extensions: [
    AddonBlueprint.make({
      name: 'reading-time',
      params: { name: 'ReadingTime', location: 'Subheader', component: ReadingTime },
    }),
    AddonBlueprint.make({
      name: 'section-numbers',
      params: { name: 'SectionNumbers', location: 'Content', component: SectionNumbers },
    }),
  ],
});
