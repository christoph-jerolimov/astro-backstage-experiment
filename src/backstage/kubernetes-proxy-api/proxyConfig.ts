/** The Kubernetes plugin has a button that deletes a pod. It is off without this config. */
export const proxyConfig = { kubernetes: { frontend: { podDelete: { enabled: true } } } };
