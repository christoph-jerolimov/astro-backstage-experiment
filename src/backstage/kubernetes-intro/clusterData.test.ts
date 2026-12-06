import type { Entity } from '@backstage/catalog-model';
import { detectErrors, groupResponses } from '@backstage/plugin-kubernetes-common';
import { describe, expect, it } from 'vitest';
import { clusterObjects, CRASHING_POD } from './clusterData';
import { FakeKubernetesApi } from './fakeKubernetesApi';
import { kubernetesEntities } from './kubernetesCatalog';

const find = (name: string) =>
  kubernetesEntities.find((entity) => entity.metadata.name === name) as Entity;

/** The errors that the plugin finds in the objects of a cluster. */
const errorsOf = (state: Parameters<typeof clusterObjects>[0], cluster: string) =>
  detectErrors(clusterObjects(state)).get(cluster) ?? [];

describe('the clusters of the Kubernetes post', () => {
  it('have pods that belong to the deployment, through a replica set', () => {
    const [production, staging] = clusterObjects('healthy').items;

    for (const [cluster, pods] of [
      [production, 3],
      [staging, 2],
    ] as const) {
      const grouped = groupResponses(cluster.resources);
      expect(grouped.deployments).toHaveLength(1);
      expect(grouped.pods).toHaveLength(pods);

      const replicaSets = grouped.replicaSets.map((replicaSet) => replicaSet.metadata?.uid);
      for (const pod of grouped.pods) {
        expect(replicaSets).toContain(pod.metadata?.ownerReferences?.[0].uid);
      }
      for (const replicaSet of grouped.replicaSets) {
        expect(replicaSet.metadata?.ownerReferences?.[0].uid).toBe(
          grouped.deployments[0].metadata?.uid,
        );
      }
    }
  });

  it('have the label of the entity on every object', () => {
    for (const cluster of clusterObjects('crashing').items) {
      for (const { resources } of cluster.resources) {
        for (const object of resources as { metadata?: { labels?: Record<string, string> } }[]) {
          expect(object.metadata?.labels?.['backstage.io/kubernetes-id']).toBe('shop-api');
        }
      }
    }
  });

  it('have no errors when all pods run', () => {
    expect(errorsOf('healthy', 'production')).toEqual([]);
    expect(errorsOf('healthy', 'staging')).toEqual([]);
  });

  it('have a crash loop on staging when the release crashes', () => {
    expect(errorsOf('crashing', 'production')).toEqual([]);

    const errors = errorsOf('crashing', 'staging');
    expect(errors.map((error) => error.type).sort()).toEqual([
      'container-waiting',
      'containers-restarting',
    ]);
    for (const error of errors) {
      expect(error.sourceRef).toMatchObject({ kind: 'Pod', name: CRASHING_POD });
    }
    // The fix that the plugin proposes for a crash loop is a look at the logs.
    const waiting = errors.find((error) => error.type === 'container-waiting');
    expect(waiting?.proposedFix).toMatchObject({ errorType: 'CrashLoopBackOff', type: 'logs' });
  });

  it('have an error of the cluster, and no objects, when staging does not answer', () => {
    const [production, staging] = clusterObjects('unreachable').items;

    expect(production.errors).toEqual([]);
    expect(staging.errors).toHaveLength(1);
    expect(staging.resources).toEqual([]);
  });
});

describe('the fake Kubernetes API', () => {
  const api = new FakeKubernetesApi(() => 'crashing');

  it('answers with the clusters for the entity with the annotation', async () => {
    const answer = await api.getObjectsByEntity({ entity: find('shop-api') });

    expect(answer.items.map((item) => item.cluster.name)).toEqual(['production', 'staging']);
  });

  it('answers with nothing for an entity without the annotation', async () => {
    expect(find('shop-frontend').metadata.annotations).toBeUndefined();
    expect(await api.getObjectsByEntity({ entity: find('shop-frontend') })).toEqual({ items: [] });
  });

  it('answers the requests for logs and events of a pod', async () => {
    const logs = await api.proxy({
      clusterName: 'staging',
      path: `/api/v1/namespaces/shop/pods/${CRASHING_POD}/log?container=shop-api`,
    });
    expect(await logs.text()).toContain('the setting PAYMENTS_URL is missing');

    const events = await api.proxy({
      clusterName: 'staging',
      path: `/api/v1/namespaces/shop/events?fieldSelector=involvedObject.name=${CRASHING_POD}`,
    });
    const { items } = await events.json();
    expect(items.map((event: { reason: string }) => event.reason)).toEqual(['Pulled', 'BackOff']);

    const other = await api.proxy({ clusterName: 'staging', path: '/api/v1/nodes' });
    expect(other.status).toBe(404);
  });
});

describe('the catalog of the Kubernetes post', () => {
  it('has no relation to an entity that is not there', () => {
    const refs = new Set(
      kubernetesEntities.map(
        (entity) => `${entity.kind.toLowerCase()}:default/${entity.metadata.name}`,
      ),
    );
    for (const entity of kubernetesEntities) {
      for (const relation of entity.relations ?? []) {
        expect(refs).toContain(relation.targetRef);
      }
    }
  });
});
