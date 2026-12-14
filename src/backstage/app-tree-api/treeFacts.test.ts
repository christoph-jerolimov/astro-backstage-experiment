import type { AppNode, AppTree } from '@backstage/frontend-plugin-api';
import { describe, expect, it } from 'vitest';
import { nodeFacts, pluginNodes, summarizeTree } from './treeFacts';

interface FakeNode {
  id: string;
  pluginId: string;
  /** The ID of the parent and the name of its input. */
  attachTo?: [string, string];
  disabled?: boolean;
  /** The IDs of the data that the instance has put out. Without it, there is no instance. */
  outputs?: string[];
}

/** Builds a tree the way the app does: every node is attached to an input of its parent. */
function fakeTree(fakes: FakeNode[]): AppTree {
  const nodes = new Map<string, AppNode>();
  const orphans: AppNode[] = [];
  for (const fake of fakes) {
    const [parentId, input] = fake.attachTo ?? ['none', 'none'];
    nodes.set(fake.id, {
      spec: {
        id: fake.id,
        attachTo: { id: parentId, input },
        disabled: fake.disabled ?? false,
        plugin: { pluginId: fake.pluginId },
      },
      edges: { attachments: new Map() },
      instance: fake.outputs && {
        getDataRefs: () => fake.outputs!.map((id) => ({ id })),
        getData: () => undefined,
      },
    } as unknown as AppNode);
  }
  for (const node of nodes.values()) {
    const { id, input } = node.spec.attachTo;
    const parent = nodes.get(id);
    if (parent) {
      const attachments = parent.edges.attachments as Map<string, AppNode[]>;
      attachments.set(input, [...(attachments.get(input) ?? []), node]);
    } else if (node.spec.id !== 'root') {
      orphans.push(node);
    }
  }
  return { root: nodes.get('root')!, nodes, orphans };
}

const tree = fakeTree([
  { id: 'root', pluginId: 'app', outputs: ['core.reactElement'] },
  {
    id: 'page:notes',
    pluginId: 'notes',
    attachTo: ['root', 'routes'],
    outputs: ['core.routing.path'],
  },
  { id: 'sub-page:notes/a', pluginId: 'notes', attachTo: ['page:notes', 'pages'], outputs: [] },
  { id: 'page:notes/trash', pluginId: 'notes', attachTo: ['root', 'routes'], disabled: true },
  { id: 'sub-page:notes/b', pluginId: 'notes', attachTo: ['page:notes/trash', 'pages'] },
  { id: 'card:notes', pluginId: 'notes', attachTo: ['missing', 'cards'] },
]);

describe('treeFacts', () => {
  it('counts the extensions by their state', () => {
    expect(summarizeTree(tree)).toEqual({
      total: 6,
      active: 3,
      disabled: 1,
      orphans: ['card:notes'],
      plugins: ['app', 'notes'],
    });
  });

  it('describes a node with its parent, its state and its output', () => {
    expect(nodeFacts(tree.root)).toEqual({
      id: 'root',
      attachTo: 'none · none',
      state: 'active',
      outputs: ['core.reactElement'],
      children: 2,
    });
  });

  it('tells a disabled extension from one that the app did not get to', () => {
    const states = pluginNodes(tree, 'notes').map((node) => `${node.id}: ${node.state}`);
    expect(states).toEqual([
      'page:notes: active',
      'sub-page:notes/a: active',
      'page:notes/trash: disabled',
      // The child of a disabled extension, and the extension without a parent.
      'sub-page:notes/b: inactive',
      'card:notes: inactive',
    ]);
  });
});
