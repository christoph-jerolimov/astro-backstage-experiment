import type { ClusterAttributes } from '@backstage/plugin-kubernetes-common';
import { clusterObjects } from '../kubernetes-intro/clusterData';

/**
 * The clusters as the Kubernetes backend sends them with the objects of an entity. The
 * fields about the dashboard come from the config of the backend, one cluster for every
 * dashboard app.
 */
export const clusters: ClusterAttributes[] = [
  // Without `dashboardApp` the API takes the formatter with the name `standard`.
  { name: 'on-premises', dashboardUrl: 'https://k8s.example.com/dashboard' },
  {
    name: 'openshift',
    dashboardApp: 'openshift',
    dashboardUrl: 'https://console.openshift.example.com',
  },
  {
    name: 'rancher',
    dashboardApp: 'rancher',
    dashboardUrl: 'https://rancher.example.com/dashboard/c/local',
  },
  {
    name: 'headlamp',
    dashboardApp: 'headlamp',
    dashboardUrl: 'https://headlamp.example.com',
    dashboardParameters: { clusterName: 'edge' },
  },
  // The dashboards of the clouds have one address for all clusters, the parameters say which.
  {
    name: 'google',
    dashboardApp: 'gke',
    dashboardParameters: { projectId: 'shop-prod', region: 'europe-west1', clusterName: 'shop' },
  },
  {
    name: 'azure',
    dashboardApp: 'aks',
    dashboardParameters: { subscriptionId: 'sub-1', resourceGroup: 'shop', clusterName: 'shop' },
  },
  {
    name: 'amazon',
    dashboardApp: 'eks',
    dashboardParameters: { region: 'eu-central-1', clusterName: 'shop' },
  },
  { name: 'office', dashboardApp: 'shopview', dashboardUrl: 'https://shopview.example.com' },
  { name: 'laptop' },
];

type KubernetesObject = { kind?: string; metadata?: { name?: string } };

/** The objects of the Shop API on production: a deployment, a replica set, pods and more. */
export const objects = clusterObjects('healthy')
  .items[0].resources.map((group) => group.resources[0] as KubernetesObject)
  .map((object) => ({ kind: object.kind ?? '', name: object.metadata?.name ?? '', object }));
