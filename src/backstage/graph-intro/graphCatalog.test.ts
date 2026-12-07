import { describe, expect, it } from 'vitest';
import { graphEntities, reachable, relationPairs, titlesOf } from './graphCatalog';
import { configOf, questions } from './GraphIntroApp';

const titles = (label: string) => {
  const question = questions.find((candidate) => candidate.label === label)!;
  return titlesOf(graphEntities, reachable(graphEntities, question)).sort();
};

describe('the catalog of the graph', () => {
  it('has two systems, their parts, two teams and three people', () => {
    const count = (kind: string) => graphEntities.filter((entity) => entity.kind === kind).length;

    expect(count('System')).toBe(2);
    expect(count('Component')).toBe(4);
    expect(count('API')).toBe(2);
    expect(count('Resource')).toBe(2);
    expect(count('Group')).toBe(2);
    expect(count('User')).toBe(3);
  });

  it('has every relation in both directions', () => {
    const all = new Set(
      graphEntities.flatMap((entity) =>
        (entity.relations ?? []).map(
          (relation) =>
            `${entity.kind.toLowerCase()}:default/${entity.metadata.name} ${relation.type} ${relation.targetRef}`,
        ),
      ),
    );
    const back = new Map(
      relationPairs.flatMap(([one, other]) => [[one, other] as const, [other, one] as const]),
    );

    expect(all.size).toBeGreaterThan(0);
    for (const relation of all) {
      const [source, type, target] = relation.split(' ');
      expect(back.has(type), type).toBe(true);
      expect(all, relation).toContain(`${target} ${back.get(type)} ${source}`);
    }
  });

  it('connects the two systems with the orders API', () => {
    const payments = graphEntities.find(
      (entity) => entity.kind === 'Component' && entity.metadata.name === 'payments',
    );

    expect(payments?.relations).toContainEqual({
      type: 'consumesApi',
      targetRef: 'api:default/orders-api',
    });
  });
});

describe('the entities that a graph reaches', () => {
  it('has only the start with a depth of 0', () => {
    expect(
      reachable(graphEntities, { rootEntityRefs: ['system:default/shop'], maxDepth: 0 }),
    ).toEqual(['system:default/shop']);
  });

  it('goes one step further with every depth', () => {
    const sizes = [1, 2, 3].map(
      (maxDepth) =>
        reachable(graphEntities, { rootEntityRefs: ['system:default/shop'], maxDepth }).length,
    );

    expect(sizes).toEqual([7, 14, 15]);
  });

  it('reaches every entity without a limit', () => {
    expect(reachable(graphEntities, { rootEntityRefs: ['system:default/shop'] })).toHaveLength(
      graphEntities.length,
    );
  });

  it('follows only the selected relations', () => {
    const refs = reachable(graphEntities, {
      rootEntityRefs: ['component:default/shop-api'],
      selectedRelations: ['dependsOn'],
    });

    expect(refs).toEqual([
      'component:default/shop-api',
      'resource:default/orders-db',
      'component:default/invoice-worker',
    ]);
  });

  it('stops at entities of other kinds', () => {
    const refs = reachable(graphEntities, {
      rootEntityRefs: ['system:default/shop'],
      selectedKinds: ['system', 'component'],
    });

    expect(refs).toEqual([
      'system:default/shop',
      'component:default/shop-frontend',
      'component:default/shop-api',
      'component:default/invoice-worker',
    ]);
  });

  it('ignores a start that is not in the catalog', () => {
    expect(reachable(graphEntities, { rootEntityRefs: ['system:default/nothing'] })).toEqual([]);
  });
});

describe('the questions of the post', () => {
  it('shows the parts of the shop and its owner', () => {
    expect(titles('What is in the shop?')).toEqual([
      'Invoice worker',
      'Orders API',
      'Orders database',
      'Shop',
      'Shop API',
      'Shop frontend',
      'Team Backend',
    ]);
  });

  it('shows what depends on the database', () => {
    expect(titles('What breaks with the database?')).toEqual([
      'Invoice worker',
      'Orders database',
      'Shop API',
    ]);
  });

  it('shows the provider and the consumers of the orders API', () => {
    expect(titles('Who uses the orders API?')).toEqual([
      'Orders API',
      'Payments service',
      'Shop API',
      'Shop frontend',
    ]);
  });

  it('shows what the backend team owns, without its people', () => {
    const owned = titles('What does the backend team own?');

    expect(owned).toHaveLength(10);
    expect(owned).toContain('Payments database');
    expect(owned).not.toContain('Grace');
    expect(owned).not.toContain('Shop frontend');
  });

  it('shows everything for the last question', () => {
    expect(titles('Everything')).toHaveLength(graphEntities.length);
  });

  it('writes only the settings of a question into the config', () => {
    expect(configOf(questions[0])).toEqual({
      rootEntityRefs: ['system:default/shop'],
      maxDepth: 1,
    });
    expect(configOf(questions[1])).toEqual({
      rootEntityRefs: ['resource:default/orders-db'],
      selectedRelations: ['dependsOn', 'dependencyOf'],
    });
  });
});
