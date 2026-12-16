import type {
  ClusterLinksFormatter,
  ClusterLinksFormatterOptions,
} from '@backstage/plugin-kubernetes-react';

/**
 * A formatter for clusters of Amazon. The link leads to the cluster in the console of AWS,
 * for every kind of object. The formatter of Backstage with this name throws an error.
 */
export class EksConsoleLinksFormatter implements ClusterLinksFormatter {
  async formatClusterLink({ dashboardParameters }: ClusterLinksFormatterOptions): Promise<URL> {
    const { region, clusterName } = dashboardParameters ?? {};
    if (typeof region !== 'string' || typeof clusterName !== 'string') {
      throw new Error('EKS dashboard requires "region" and "clusterName" in dashboardParameters');
    }
    const url = new URL(`https://${region}.console.aws.amazon.com/eks/home`);
    url.searchParams.set('region', region);
    url.hash = `/clusters/${encodeURIComponent(clusterName)}`;
    return url;
  }
}

/** A formatter for Shopview, a dashboard that only the company of this post has. */
export class ShopviewLinksFormatter implements ClusterLinksFormatter {
  async formatClusterLink(options: ClusterLinksFormatterOptions): Promise<URL> {
    // The API passes the address as a URL, and only when the cluster has one.
    if (!options.dashboardUrl) {
      throw new Error('Shopview requires a dashboardUrl option');
    }
    const { name, namespace } = options.object.metadata ?? {};
    const path = [options.kind.toLowerCase(), namespace, name].map(encodeURIComponent).join('/');
    return new URL(path, `${options.dashboardUrl.href.replace(/\/$/, '')}/`);
  }
}
