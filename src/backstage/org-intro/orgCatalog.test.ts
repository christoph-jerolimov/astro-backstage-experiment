import { describe, expect, it } from 'vitest';
import { choices } from './OrgIntroApp';
import { groupsBelow, membersOf, orgEntities, ownedBy } from './orgCatalog';

const engineering = 'group:default/engineering';
const backend = 'group:default/team-backend';
const web = 'group:default/team-web';

describe('the catalog of the organization', () => {
  it('has three groups and five people', () => {
    const names = (kind: string) =>
      orgEntities.filter((entity) => entity.kind === kind).map((entity) => entity.metadata.name);

    expect(names('Group')).toEqual(['engineering', 'team-web', 'team-backend']);
    expect(names('User')).toEqual(['margaret', 'ada', 'alan', 'grace', 'linus']);
  });

  it('has no relation to an entity that is not there', () => {
    const refs = new Set(
      orgEntities.map((entity) => `${entity.kind.toLowerCase()}:default/${entity.metadata.name}`),
    );
    const dangling = orgEntities.flatMap((entity) =>
      (entity.relations ?? []).filter((relation) => !refs.has(relation.targetRef)),
    );

    expect(dangling).toEqual([]);
  });

  it('makes the tree of the groups from parent and children', () => {
    expect(groupsBelow(engineering)).toEqual([engineering, web, backend]);
    expect(groupsBelow(backend)).toEqual([backend]);
  });

  it('counts the members of a group directly, or with the groups below', () => {
    expect(membersOf(engineering)).toEqual(['Margaret']);
    expect(membersOf(engineering, true)).toEqual(['Margaret', 'Ada', 'Alan', 'Grace', 'Linus']);
    expect(membersOf(backend)).toEqual(['Grace', 'Linus']);
    expect(membersOf(backend, true)).toEqual(['Grace', 'Linus']);
  });

  it('counts what a group owns directly, or with the groups below', () => {
    expect(ownedBy(engineering)).toEqual([]);
    expect(ownedBy(web)).toEqual(['Shop frontend']);
    expect(ownedBy(backend)).toEqual([
      'Shop API',
      'Orders API',
      'Invoice worker',
      'Shop',
      'Orders database',
    ]);
    expect(ownedBy(engineering, true)).toEqual([...ownedBy(web), ...ownedBy(backend)]);
  });
});

describe('the configs of the org plugin', () => {
  it('needs no config for the cards as they are installed', () => {
    expect(choices[0].extensions).toEqual([]);
  });

  it('only configures cards of the org plugin', () => {
    const ids = choices.flatMap((choice) =>
      choice.extensions.flatMap((entry) => Object.keys(entry as object)),
    );

    expect([...new Set(ids)]).toEqual([
      'entity-card:org/members-list',
      'entity-card:org/ownership',
    ]);
  });
});
