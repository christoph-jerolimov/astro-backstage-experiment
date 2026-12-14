import type { Entity } from '@backstage/catalog-model';
import { KubernetesProxyClient } from '@backstage/plugin-kubernetes-react';
import { describe, expect, it } from 'vitest';
import { CRASHING_POD } from '../kubernetes-intro/clusterData';
import { kubernetesEntities } from '../kubernetes-intro/kubernetesCatalog';
import { MemoryClusters } from './memoryClusters';
import { listPods } from './pods';

const entity = kubernetesEntities.find((one) => one.metadata.name === 'shop-api') as Entity;
const production = { clusterName: 'production', namespace: 'shop', containerName: 'shop-api' };
const staging = { ...production, clusterName: 'staging' };

/** The client of the Kubernetes plugin, on top of the clusters in memory. */
function setup() {
  const kubernetesApi = new MemoryClusters();
  const proxyApi = new KubernetesProxyClient({ kubernetesApi });
  const podNames = async () =>
    listPods(await kubernetesApi.getObjectsByEntity({ entity })).map((pod) => pod.podName);
  return { proxyApi, podNames };
}

describe('KubernetesProxyClient with the clusters in memory', () => {
  it('reads the logs and the events of a pod', async () => {
    const { proxyApi, podNames } = setup();
    expect(await podNames()).toEqual([
      'shop-api-7c9d8b6f5-k2xqv',
      'shop-api-7c9d8b6f5-p8w4n',
      'shop-api-7c9d8b6f5-zt6hd',
      'shop-api-7c9d8b6f5-b5m2c',
      'shop-api-7c9d8b6f5-h9r7s',
      CRASHING_POD,
    ]);

    const logs = await proxyApi.getPodLogs({ ...staging, podName: CRASHING_POD });
    expect(logs.text).toContain('Error: the setting PAYMENTS_URL is missing');

    const events = await proxyApi.getEventsByInvolvedObjectName({
      ...staging,
      involvedObjectName: CRASHING_POD,
    });
    expect(events.map((event) => `${event.type} ${event.reason} ${event.count}`)).toEqual([
      'Normal Pulled 1',
      'Warning BackOff 6',
    ]);
  });

  it('deletes a pod, the deployment starts it again with a new name', async () => {
    const { proxyApi, podNames } = setup();
    const podName = 'shop-api-7c9d8b6f5-p8w4n';

    const deleted = await proxyApi.deletePod({ ...production, podName });
    expect(JSON.parse(deleted.text)).toMatchObject({ kind: 'Status', reason: 'Success' });
    expect((await podNames()).slice(0, 3)).toEqual([
      'shop-api-7c9d8b6f5-k2xqv',
      'shop-api-7c9d8b6f5-new01',
      'shop-api-7c9d8b6f5-zt6hd',
    ]);

    const events = await proxyApi.getEventsByInvolvedObjectName({
      ...production,
      involvedObjectName: 'shop-api-7c9d8b6f5-new01',
    });
    expect(events[0].message).toBe('Successfully assigned shop/shop-api-7c9d8b6f5-new01 to node-1');

    // The second pod gets the next number.
    await proxyApi.deletePod({ ...production, podName: 'shop-api-7c9d8b6f5-new01' });
    expect(await podNames()).toContain('shop-api-7c9d8b6f5-new02');
    expect(await podNames()).not.toContain('shop-api-7c9d8b6f5-new01');
  });

  it('rejects for a pod that the cluster does not have', async () => {
    const { proxyApi } = setup();
    const podName = 'shop-api-7c9d8b6f5-p8w4n';
    await proxyApi.deletePod({ ...production, podName });

    await expect(proxyApi.getPodLogs({ ...production, podName })).rejects.toThrow(
      'Proxy request failed with 404 Not Found, {"kind":"Status","code":404,"reason":"NotFound"',
    );
    await expect(proxyApi.deletePod({ ...staging, podName })).rejects.toThrow(
      'Proxy request failed with 404 Not Found',
    );
    // Events are a search, a pod that is gone has none.
    await expect(
      proxyApi.getEventsByInvolvedObjectName({ ...production, involvedObjectName: podName }),
    ).resolves.toEqual([]);
  });
});
