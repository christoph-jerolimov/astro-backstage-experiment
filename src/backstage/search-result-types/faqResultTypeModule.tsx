import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { SearchFilterResultTypeBlueprint } from '@backstage/plugin-search-react/alpha';
import { RiQuestionLine } from '@remixicon/react';

export const faqResultTypeModule = createFrontendModule({
  pluginId: 'faq',
  extensions: [
    SearchFilterResultTypeBlueprint.make({
      params: {
        // The type of the documents in the search index.
        value: 'faq',
        name: 'FAQ',
        icon: <RiQuestionLine />,
      },
    }),
  ],
});
