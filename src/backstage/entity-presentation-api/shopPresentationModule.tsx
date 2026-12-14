import { ApiBlueprint, createFrontendModule } from '@backstage/frontend-plugin-api';
import { DefaultEntityPresentationApi } from '@backstage/plugin-catalog';
import { catalogApiRef, entityPresentationApiRef } from '@backstage/plugin-catalog-react';
import { RiBox3Line, RiTeamLine } from '@remixicon/react';
import { shopRenderer } from './shopRenderer';

// The components that show an icon pass `fontSize="inherit"`. These icons take a size.
const ComponentIcon = () => <RiBox3Line size="1em" />;
const GroupIcon = () => <RiTeamLine size="1em" />;

/**
 * Replaces the entity presentation API of the catalog plugin. It is still the default
 * implementation, which loads the entities and keeps them for a while. The module only
 * gives it another renderer and other icons.
 */
export const shopPresentationModule = createFrontendModule({
  pluginId: 'catalog',
  extensions: [
    ApiBlueprint.make({
      name: 'entity-presentation',
      params: (defineParams) =>
        defineParams({
          api: entityPresentationApiRef,
          deps: { catalogApi: catalogApiRef },
          factory: ({ catalogApi }) =>
            DefaultEntityPresentationApi.create({
              catalogApi,
              renderer: shopRenderer,
              kindIcons: { component: ComponentIcon, group: GroupIcon },
            }),
        }),
    }),
  ],
});
