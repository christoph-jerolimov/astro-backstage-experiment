import type { AppNode, AppTree } from '@backstage/frontend-plugin-api';

/**
 * - `active`: the app called the factory of the extension, the node has an instance.
 * - `disabled`: the extension is turned off, in its definition or in the config.
 * - `inactive`: the extension is on, and the app did not get to it. Its parent is missing,
 *   disabled or inactive.
 */
export type NodeState = 'active' | 'disabled' | 'inactive';

export function nodeState(node: AppNode): NodeState {
  if (node.instance) return 'active';
  return node.spec.disabled ? 'disabled' : 'inactive';
}

export interface TreeSummary {
  total: number;
  active: number;
  disabled: number;
  /** The extensions whose parent is not in the app. */
  orphans: string[];
  /** The IDs of the plugins that the extensions belong to, sorted. */
  plugins: string[];
}

export function summarizeTree(tree: AppTree): TreeSummary {
  const nodes = [...tree.nodes.values()];
  return {
    total: nodes.length,
    active: nodes.filter((node) => nodeState(node) === 'active').length,
    disabled: nodes.filter((node) => nodeState(node) === 'disabled').length,
    orphans: [...tree.orphans].map((node) => node.spec.id),
    plugins: [...new Set(nodes.map((node) => node.spec.plugin.pluginId))].sort(),
  };
}

export interface NodeFacts {
  id: string;
  /** The parent and its input, as the extension asks for it: `app/routes · routes`. */
  attachTo: string;
  state: NodeState;
  /** The IDs of the extension data that the instance has put out. */
  outputs: string[];
  /** How many extensions are attached to the inputs of this one. */
  children: number;
}

export function nodeFacts(node: AppNode): NodeFacts {
  const { id, attachTo } = node.spec;
  return {
    id,
    attachTo: `${attachTo.id} · ${attachTo.input}`,
    state: nodeState(node),
    outputs: [...(node.instance?.getDataRefs() ?? [])].map((ref) => ref.id),
    children: [...node.edges.attachments.values()].reduce((sum, list) => sum + list.length, 0),
  };
}

/** The facts of all extensions of one plugin, in the order of the tree. */
export function pluginNodes(tree: AppTree, pluginId: string): NodeFacts[] {
  return [...tree.nodes.values()]
    .filter((node) => node.spec.plugin.pluginId === pluginId)
    .map(nodeFacts);
}
