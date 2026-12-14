import {
  DEFAULT_FORMATTER_NAME,
  getDefaultFormatters,
  KubernetesClusterLinkFormatter,
} from '@backstage/plugin-kubernetes-react';
import { describe, expect, it } from 'vitest';
import { clusters, objects } from './clusters';
import { EksConsoleLinksFormatter, ShopviewLinksFormatter } from './customFormatters';
import { formatLinks } from './formatLinks';

const googleAuthApi = { getProfile: async () => ({ email: 'ada@example.com' }) };
const defaults = getDefaultFormatters({ googleAuthApi });
const find = (kind: string) => objects.find((object) => object.kind === kind)!;

async function links(formatters: typeof defaults, kind: string) {
  const api = new KubernetesClusterLinkFormatter({
    formatters,
    defaultFormatterName: DEFAULT_FORMATTER_NAME,
  });
  const rows = await formatLinks(api, clusters, find(kind));
  return Object.fromEntries(rows.map((row) => [row.cluster, row.link ?? row.error]));
}

describe('formatLinks', () => {
  it('has the objects of the Shop API', () => {
    expect(objects.map(({ kind, name }) => `${kind} ${name}`)).toEqual([
      'Deployment shop-api',
      'ReplicaSet shop-api-7c9d8b6f5',
      'Pod shop-api-7c9d8b6f5-k2xqv',
      'Service shop-api',
      'HorizontalPodAutoscaler shop-api',
    ]);
  });

  it('makes a link to a deployment with the formatters of Backstage', async () => {
    const result = await links(defaults, 'Deployment');
    const aks = result.azure;
    expect({ ...result, azure: undefined }).toEqual({
      'on-premises': 'https://k8s.example.com/dashboard/#/deployment/shop/shop-api?namespace=shop',
      openshift: 'https://console.openshift.example.com/k8s/ns/shop/deployments/shop-api',
      rancher:
        'https://rancher.example.com/dashboard/c/local/explorer/apps.deployment/shop/shop-api',
      headlamp: 'https://headlamp.example.com/?to=%2Fc%2Fedge%2Fdeployments%2Fshop%2Fshop-api',
      google:
        'https://console.cloud.google.com/kubernetes/deployment/europe-west1/shop/shop/shop-api/overview?project=shop-prod&authuser=ada%40example.com',
      azure: undefined,
      amazon: 'EKS formatter is not yet implemented. Please, contribute!',
      office: "Could not find Kubernetes dashboard app named 'shopview'",
      laptop: undefined,
    });
    expect(aks).toMatch(
      /^https:\/\/portal\.azure\.com\/#blade\/Microsoft_Azure_ContainerService\/AksK8ResourceMenuBlade\/overview-Deployment\/aksClusterId\/%2Fsubscriptions%2Fsub-1%2FresourceGroups%2Fshop%2F/,
    );
  });

  it('falls back to a page of the namespace for a kind that a formatter does not know', async () => {
    const result = await links(defaults, 'ReplicaSet');
    expect(result).toMatchObject({
      'on-premises': 'https://k8s.example.com/dashboard/#/workloads?namespace=shop',
      openshift: 'https://console.openshift.example.com/k8s/cluster/projects/shop',
      rancher: 'https://rancher.example.com/dashboard/c/local/explorer/workload',
      headlamp:
        'https://headlamp.example.com/?to=%2Fc%2Fedge%2Freplicasets%2Fshop%2Fshop-api-7c9d8b6f5',
      google:
        'https://console.cloud.google.com/kubernetes/clusters/details/europe-west1/shop/details?project=shop-prod&authuser=ada%40example.com',
    });
  });

  it('uses the formatters of the app by their name', async () => {
    const result = await links(
      { ...defaults, eks: new EksConsoleLinksFormatter(), shopview: new ShopviewLinksFormatter() },
      'Pod',
    );
    expect(result).toMatchObject({
      'on-premises':
        'https://k8s.example.com/dashboard/#/pod/shop/shop-api-7c9d8b6f5-k2xqv?namespace=shop',
      amazon:
        'https://eu-central-1.console.aws.amazon.com/eks/home?region=eu-central-1#/clusters/shop',
      office: 'https://shopview.example.com/pod/shop/shop-api-7c9d8b6f5-k2xqv',
    });
  });

  it('returns the address of the dashboard for a request without an object', async () => {
    const api = new KubernetesClusterLinkFormatter({
      formatters: defaults,
      defaultFormatterName: DEFAULT_FORMATTER_NAME,
    });
    const dashboardUrl = 'https://k8s.example.com/dashboard';
    await expect(
      api.formatClusterLink({ dashboardUrl, object: undefined, kind: 'Pod' }),
    ).resolves.toBe(dashboardUrl);
  });
});
