import type { Entity } from '@backstage/catalog-model';
import { describe, expect, it } from 'vitest';
import { clusterObjects, CRASHING_POD } from '../kubernetes-intro/clusterData';
import { FakeKubernetesApi } from '../kubernetes-intro/fakeKubernetesApi';
import { kubernetesEntities } from '../kubernetes-intro/kubernetesCatalog';
import { summarizeObjects } from './summarizeObjects';

const find = (name: string) =>
  kubernetesEntities.find((entity) => entity.metadata.name === name) as Entity;

describe('summarizeObjects', () => {
  it('counts the objects of every cluster and lists the pods', () => {
    const [production, staging] = summarizeObjects(clusterObjects('crashing'));

    expect(production).toEqual({
      name: 'Production',
      objects: [
        '1 deployments',
        '1 replicasets',
        '3 pods',
        '1 services',
        '1 horizontalpodautoscalers',
      ],
      pods: [
        expect.objectContaining({ name: 'shop-api-7c9d8b6f5-k2xqv', state: 'Running' }),
        expect.objectContaining({ name: 'shop-api-7c9d8b6f5-p8w4n', state: 'Running' }),
        expect.objectContaining({ name: 'shop-api-7c9d8b6f5-zt6hd', state: 'Running' }),
      ],
      errors: [],
    });
    expect(staging.objects).toContain('3 pods');
    expect(staging.pods.at(-1)).toEqual({
      name: CRASHING_POD,
      image: 'registry.example.com/shop-api:1.9.0',
      state: 'CrashLoopBackOff',
    });
  });

  it('keeps the error of a cluster that does not answer', () => {
    const [production, staging] = summarizeObjects(clusterObjects('unreachable'));

    expect(production.errors).toEqual([]);
    expect(staging.objects).toEqual([]);
    expect(staging.errors).toEqual([
      'FETCH_ERROR: request to https://staging.k8s.example.com/api/v1/pods failed: timeout',
    ]);
  });

  it('has no cluster for an entity without objects', async () => {
    const api = new FakeKubernetesApi(() => 'healthy');

    const withObjects = await api.getObjectsByEntity({ entity: find('shop-api') });
    const without = await api.getObjectsByEntity({ entity: find('shop-frontend') });

    expect(summarizeObjects(withObjects)).toHaveLength(2);
    expect(summarizeObjects(without)).toEqual([]);
  });
});
