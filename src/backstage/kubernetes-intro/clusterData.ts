import type { ObjectsByEntityResponse } from '@backstage/plugin-kubernetes-common';

/** What the clusters of this post do. */
export type ClusterState = 'healthy' | 'crashing' | 'unreachable';

/** The label that the Kubernetes backend searches for: the value of the annotation. */
export const KUBERNETES_ID = 'shop-api';

const NAMESPACE = 'shop';
const HOUR = 60 * 60 * 1000;

type Json = { [key: string]: unknown };

const ago = (hours: number) => new Date(Date.now() - hours * HOUR).toISOString();

const labels = { app: 'shop-api', 'backstage.io/kubernetes-id': KUBERNETES_ID };

function deployment(replicas: number, image: string, hours: number): Json {
  return {
    apiVersion: 'apps/v1',
    kind: 'Deployment',
    metadata: {
      name: 'shop-api',
      namespace: NAMESPACE,
      uid: 'deployment-shop-api',
      labels,
      creationTimestamp: ago(hours),
    },
    spec: {
      replicas,
      selector: { matchLabels: { app: 'shop-api' } },
      strategy: { type: 'RollingUpdate', rollingUpdate: { maxSurge: 1, maxUnavailable: 0 } },
      minReadySeconds: 0,
      progressDeadlineSeconds: 600,
      template: {
        metadata: { labels },
        spec: { containers: [container(image)] },
      },
    },
    status: {
      replicas,
      readyReplicas: replicas,
      availableReplicas: replicas,
      updatedReplicas: replicas,
      conditions: [
        {
          type: 'Available',
          status: 'True',
          reason: 'MinimumReplicasAvailable',
          lastTransitionTime: ago(hours),
        },
      ],
    },
  };
}

function container(image: string): Json {
  return {
    name: 'shop-api',
    image,
    ports: [{ containerPort: 8080, protocol: 'TCP' }],
    readinessProbe: { httpGet: { path: '/health', port: 8080 }, periodSeconds: 10 },
    resources: {
      requests: { cpu: '250m', memory: '256Mi' },
      limits: { cpu: '500m', memory: '512Mi' },
    },
  };
}

function replicaSet(hash: string, replicas: number, hours: number): Json {
  return {
    apiVersion: 'apps/v1',
    kind: 'ReplicaSet',
    metadata: {
      name: `shop-api-${hash}`,
      namespace: NAMESPACE,
      uid: `replicaset-${hash}`,
      labels,
      creationTimestamp: ago(hours),
      ownerReferences: [
        {
          apiVersion: 'apps/v1',
          kind: 'Deployment',
          name: 'shop-api',
          uid: 'deployment-shop-api',
          controller: true,
        },
      ],
    },
    spec: { replicas, selector: { matchLabels: { app: 'shop-api' } } },
    status: { replicas, readyReplicas: replicas },
  };
}

type PodOptions = {
  hash: string;
  id: string;
  image: string;
  hours: number;
  ip: string;
  crashing?: boolean;
};

function pod({ hash, id, image, hours, ip, crashing }: PodOptions): Json {
  const running = {
    name: 'shop-api',
    image,
    ready: true,
    started: true,
    restartCount: 0,
    state: { running: { startedAt: ago(hours) } },
  };
  // A container that ends after its start, again and again. Kubernetes waits longer
  // before every new try: this is the "crash loop back-off".
  const waiting = {
    name: 'shop-api',
    image,
    ready: false,
    started: false,
    restartCount: 6,
    state: {
      waiting: {
        reason: 'CrashLoopBackOff',
        message: 'back-off 5m0s restarting failed container=shop-api',
      },
    },
    lastState: {
      terminated: {
        reason: 'Error',
        exitCode: 1,
        startedAt: ago(0.1),
        finishedAt: ago(0.1),
      },
    },
  };
  return {
    apiVersion: 'v1',
    kind: 'Pod',
    metadata: {
      name: `shop-api-${hash}-${id}`,
      namespace: NAMESPACE,
      uid: `pod-${hash}-${id}`,
      labels,
      creationTimestamp: ago(hours),
      ownerReferences: [
        {
          apiVersion: 'apps/v1',
          kind: 'ReplicaSet',
          name: `shop-api-${hash}`,
          uid: `replicaset-${hash}`,
          controller: true,
        },
      ],
    },
    spec: { containers: [container(image)], nodeName: 'node-1' },
    status: {
      phase: 'Running',
      podIP: ip,
      startTime: ago(hours),
      conditions: [
        { type: 'Ready', status: crashing ? 'False' : 'True', lastTransitionTime: ago(hours) },
      ],
      containerStatuses: [crashing ? waiting : running],
    },
  };
}

function service(): Json {
  return {
    apiVersion: 'v1',
    kind: 'Service',
    metadata: {
      name: 'shop-api',
      namespace: NAMESPACE,
      uid: 'service-shop-api',
      labels,
      creationTimestamp: ago(24 * 90),
    },
    spec: {
      type: 'ClusterIP',
      clusterIP: '10.96.12.40',
      selector: { app: 'shop-api' },
      ports: [{ name: 'http', port: 80, targetPort: 8080, protocol: 'TCP' }],
    },
    status: { loadBalancer: {} },
  };
}

function autoscaler(currentCpu: number): Json {
  return {
    apiVersion: 'autoscaling/v2',
    kind: 'HorizontalPodAutoscaler',
    metadata: {
      name: 'shop-api',
      namespace: NAMESPACE,
      uid: 'hpa-shop-api',
      labels,
      creationTimestamp: ago(24 * 90),
    },
    spec: {
      minReplicas: 2,
      maxReplicas: 6,
      scaleTargetRef: { apiVersion: 'apps/v1', kind: 'Deployment', name: 'shop-api' },
      metrics: [
        {
          type: 'Resource',
          resource: { name: 'cpu', target: { type: 'Utilization', averageUtilization: 70 } },
        },
      ],
    },
    status: {
      currentReplicas: 3,
      desiredReplicas: 3,
      currentMetrics: [
        {
          type: 'Resource',
          resource: { name: 'cpu', current: { averageUtilization: currentCpu } },
        },
      ],
    },
  };
}

/** What the metrics server of a cluster says about a pod: the usage now, and the limits. */
function metrics(podObject: Json, cpu: number, memoryMiB: number): Json {
  const MiB = 1024 * 1024;
  const usage = {
    cpu: { currentUsage: cpu, requestTotal: 0.25, limitTotal: 0.5 },
    memory: { currentUsage: memoryMiB * MiB, requestTotal: 256 * MiB, limitTotal: 512 * MiB },
  };
  return {
    pod: podObject,
    ...usage,
    containers: [{ container: 'shop-api', cpuUsage: usage.cpu, memoryUsage: usage.memory }],
  };
}

const STABLE = 'registry.example.com/shop-api:1.8.0';
const NEXT = 'registry.example.com/shop-api:1.9.0';

function production(): Json {
  const pods = [
    pod({ hash: '7c9d8b6f5', id: 'k2xqv', image: STABLE, hours: 72, ip: '10.1.4.17' }),
    pod({ hash: '7c9d8b6f5', id: 'p8w4n', image: STABLE, hours: 72, ip: '10.1.5.22' }),
    pod({ hash: '7c9d8b6f5', id: 'zt6hd', image: STABLE, hours: 71, ip: '10.1.6.9' }),
  ];
  return {
    cluster: { name: 'production', title: 'Production' },
    resources: [
      { type: 'deployments', resources: [deployment(3, STABLE, 72)] },
      { type: 'replicasets', resources: [replicaSet('7c9d8b6f5', 3, 72)] },
      { type: 'pods', resources: pods },
      { type: 'services', resources: [service()] },
      { type: 'horizontalpodautoscalers', resources: [autoscaler(41)] },
    ],
    podMetrics: [
      metrics(pods[0], 0.11, 181),
      metrics(pods[1], 0.1, 174),
      metrics(pods[2], 0.09, 178),
    ],
    errors: [],
  };
}

function staging(state: ClusterState): Json {
  if (state === 'unreachable') {
    return {
      cluster: { name: 'staging', title: 'Staging' },
      resources: [],
      podMetrics: [],
      errors: [
        {
          errorType: 'FETCH_ERROR',
          message: 'request to https://staging.k8s.example.com/api/v1/pods failed: timeout',
        },
      ],
    };
  }
  const stable = [
    pod({ hash: '7c9d8b6f5', id: 'b5m2c', image: STABLE, hours: 30, ip: '10.2.1.14' }),
    pod({ hash: '7c9d8b6f5', id: 'h9r7s', image: STABLE, hours: 30, ip: '10.2.2.31' }),
  ];
  // The new release: Kubernetes starts one pod with the new image, and keeps the old pods
  // until the new one is ready. Here it never gets ready.
  const crashing =
    state === 'crashing'
      ? [
          pod({
            hash: '5f6d7c8b9',
            id: 'x4j8l',
            image: NEXT,
            hours: 0.4,
            ip: '10.2.3.8',
            crashing: true,
          }),
        ]
      : [];
  return {
    cluster: { name: 'staging', title: 'Staging' },
    resources: [
      { type: 'deployments', resources: [deployment(2, crashing.length ? NEXT : STABLE, 30)] },
      {
        type: 'replicasets',
        resources: [
          replicaSet('7c9d8b6f5', 2, 30),
          ...(crashing.length ? [replicaSet('5f6d7c8b9', 1, 0.4)] : []),
        ],
      },
      { type: 'pods', resources: [...stable, ...crashing] },
      { type: 'services', resources: [service()] },
    ],
    podMetrics: [metrics(stable[0], 0.02, 150), metrics(stable[1], 0.02, 147)],
    errors: [],
  };
}

/**
 * The answer of the Kubernetes backend for the Shop API: one item for every cluster, with
 * the objects that have the label of the entity. The backend sends them as JSON.
 */
export function clusterObjects(state: ClusterState): ObjectsByEntityResponse {
  return { items: [production(), staging(state)] } as unknown as ObjectsByEntityResponse;
}

/** The name of the pod of the new release that crashes. */
export const CRASHING_POD = 'shop-api-5f6d7c8b9-x4j8l';

/** What a container wrote before it ended. */
export function podLogs(podName: string): string {
  if (podName === CRASHING_POD) {
    return [
      'Starting shop-api 1.9.0',
      'Reading the configuration',
      'Error: the setting PAYMENTS_URL is missing',
      '    at readConfig (/app/config.js:42:11)',
      '    at main (/app/server.js:8:18)',
      'Exit with code 1',
    ].join('\n');
  }
  return [
    'Starting shop-api 1.8.0',
    'Reading the configuration',
    'Connected to the database orders-db',
    'Listening on port 8080',
    'GET /orders/a-1042 200 12ms',
    'POST /orders 201 48ms',
  ].join('\n');
}

/** What Kubernetes noted about a pod. */
export function podEvents(podName: string): Json[] {
  const event = (type: string, reason: string, message: string, hours: number, count = 1) => ({
    apiVersion: 'v1',
    kind: 'Event',
    metadata: { name: `${podName}.${reason.toLowerCase()}`, namespace: NAMESPACE },
    involvedObject: { kind: 'Pod', name: podName, namespace: NAMESPACE },
    type,
    reason,
    message,
    count,
    firstTimestamp: ago(hours),
    lastTimestamp: ago(hours),
  });
  if (podName === CRASHING_POD) {
    return [
      event('Normal', 'Pulled', `Successfully pulled image "${NEXT}"`, 0.4),
      event('Warning', 'BackOff', 'Back-off restarting failed container shop-api', 0.1, 6),
    ];
  }
  return [
    event('Normal', 'Scheduled', `Successfully assigned ${NAMESPACE}/${podName} to node-1`, 30),
    event('Normal', 'Started', 'Started container shop-api', 30),
  ];
}
