import type { Entity } from '@backstage/catalog-model';
import { describe, expect, it } from 'vitest';
import { parseCatalog } from './parseCatalog';
import { catalogFiles } from './portalCatalog';
import { validateEntity } from './validateEntity';

const [component] = parseCatalog(`
apiVersion: backstage.io/v1alpha1
kind: Component
metadata:
  name: shop
spec:
  type: website
  lifecycle: production
  owner: team-web
`);

describe('validateEntity', () => {
  it.each(Object.entries(catalogFiles))('accepts the entities of %s', async (_name, text) => {
    for (const entity of parseCatalog(text)) {
      await expect(validateEntity(entity)).resolves.toBeUndefined();
    }
  });

  it('wants the fields of the kind', async () => {
    const entity = { ...component, spec: { lifecycle: 'production', owner: 'team-web' } };

    await expect(validateEntity(entity)).rejects.toThrow(
      "Component shop: /spec must have required property 'type'",
    );
  });

  it('wants tags in the format of the catalog', async () => {
    const entity = { ...component, metadata: { ...component.metadata, tags: ['Not OK'] } };

    await expect(validateEntity(entity)).rejects.toThrow(
      /^Component shop: "tags.0" is not valid; expected .* but found "Not OK"\.$/,
    );
  });

  it('wants no fields that the catalog does not know', async () => {
    const entity = { ...component, owner: 'team-web' } as Entity;

    await expect(validateEntity(entity)).rejects.toThrow('Component shop: Unknown field owner');
  });

  it('wants a kind that the catalog knows', async () => {
    await expect(validateEntity({ ...component, kind: 'Service' })).rejects.toThrow(
      'Service shop: the catalog has no kind Service with backstage.io/v1alpha1',
    );
  });
});
