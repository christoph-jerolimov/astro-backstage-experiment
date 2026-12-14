import type { DefaultEntityPresentationApiRenderer } from '@backstage/plugin-catalog';

/**
 * How the shop shows its entities: components with their type, teams without the word
 * "Team", and the description in place of the ref in the tooltip.
 */
export const shopRenderer: DefaultEntityPresentationApiRenderer = {
  // The API loads the entity of a ref from the catalog, and renders again with it.
  async: true,
  render: ({ entityRef, entity, loading }) => {
    if (!entity) {
      // Only the ref is known: the entity is on its way, or the catalog doesn't have it.
      const name = entityRef.slice(entityRef.indexOf('/') + 1);
      return { snapshot: { primaryTitle: loading ? `${name} …` : `${name} (unknown)` } };
    }
    const title = entity.metadata.title ?? entity.metadata.name;
    const type = entity.spec?.type;
    return {
      snapshot: {
        primaryTitle:
          entity.kind === 'Group' ? title.replace(/^Team /, '') : `${title} (${String(type)})`,
        secondaryTitle: entity.metadata.description,
      },
    };
  },
};
