import { describe, expect, it } from 'vitest';
import { pages } from '../techdocs/docs';
import { InMemoryDocsStorage } from './InMemoryDocsStorage';

const shopApi = { kind: 'component', namespace: 'default', name: 'shop-api' };
const other = { kind: 'component', namespace: 'default', name: 'invoice-worker' };

const createStorage = () =>
  new InMemoryDocsStorage({
    entityRef: 'component:default/shop-api',
    pages,
    apiOrigin: 'https://backstage.example.com/api/techdocs',
    filesUrl: 'https://backstage.example.com/techdocs/',
    stepDuration: 0,
  });

describe('InMemoryDocsStorage', () => {
  it('has no pages before the first sync, and builds them once', async () => {
    const storage = createStorage();
    const log: string[] = [];

    await expect(storage.getEntityDocs(shopApi, '')).rejects.toThrow('Page not found.');
    await expect(storage.syncEntityDocs(shopApi, (line) => log.push(line))).resolves.toBe(
      'updated',
    );
    expect(log).toEqual([
      'Step 1 of 3: preparing the files of component:default/shop-api',
      'Step 2 of 3: generating 2 pages',
      'Step 3 of 3: publishing',
    ]);

    await expect(storage.syncEntityDocs(shopApi, (line) => log.push(line))).resolves.toBe('cached');
    expect(log).toHaveLength(3);
  });

  it('runs one build for two callers at the same time', async () => {
    const storage = createStorage();
    const log: string[] = [];
    const handler = (line: string) => log.push(line);

    const results = await Promise.all([
      storage.syncEntityDocs(shopApi, handler),
      storage.syncEntityDocs(shopApi, handler),
    ]);

    expect(results).toEqual(['updated', 'updated']);
    expect(log).toHaveLength(3);
  });

  it('returns the HTML of a page, with or without a slash at the end of the path', async () => {
    const storage = createStorage();
    await storage.syncEntityDocs(shopApi);

    expect(await storage.getEntityDocs(shopApi, '')).toContain('<h1 id="shop-api">Shop API</h1>');
    expect(await storage.getEntityDocs(shopApi, 'deploy/')).toContain('>Deployments</h1>');
    expect(await storage.getEntityDocs(shopApi, 'deploy')).toContain(
      'href="/docs/default/component/shop-api/deploy/"',
    );
    await expect(storage.getEntityDocs(shopApi, 'missing')).rejects.toThrow('Page not found.');
  });

  it('knows one entity only', async () => {
    const storage = createStorage();
    await storage.syncEntityDocs(shopApi);

    await expect(storage.syncEntityDocs(other)).rejects.toThrow(
      'There is no documentation for component:default/invoice-worker',
    );
    await expect(storage.getEntityDocs(other, '')).rejects.toThrow('Page not found.');
  });

  it('has the URLs of the backend and of the files of a page', async () => {
    const storage = createStorage();

    expect(await storage.getApiOrigin()).toBe('https://backstage.example.com/api/techdocs');
    expect(await storage.getStorageUrl()).toBe(
      'https://backstage.example.com/api/techdocs/static/docs',
    );
    expect(await storage.getBuilder()).toBe('local');
    // A page in a folder links its files with `../`.
    expect(await storage.getBaseUrl('assets/main.css', shopApi, '')).toBe(
      'https://backstage.example.com/techdocs/assets/main.css',
    );
    for (const path of ['deploy', 'deploy/']) {
      expect(await storage.getBaseUrl('../assets/main.css', shopApi, path)).toBe(
        'https://backstage.example.com/techdocs/assets/main.css',
      );
    }
  });
});
