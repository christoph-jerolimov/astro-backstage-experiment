import { expect, test } from '@playwright/test';
import { openApp, testPost } from './helpers';

const POST = 'scm-integrations-api';

test.describe('ScmIntegrationRegistry', () => {
  testPost(POST, { ref: 'scmIntegrationsApiRef', id: 'integration.scmintegrations' });

  test('lists the integrations and resolves URLs as their hosts write them', async ({ page }) => {
    const app = await openApp(page, POST, 'SCM integrations app');

    const integrations = app.getByRole('list', { name: 'Integrations' }).getByRole('listitem');
    await expect(integrations).toHaveCount(9);
    await expect(integrations.filter({ hasText: 'github' })).toHaveText([
      'github: ghe.example.com',
      'github: github.com',
    ]);

    const integration = app.getByRole('status', { name: 'Integration' });
    const editUrl = app.getByRole('status', { name: 'Edit URL' });
    const resolvedUrl = app.getByRole('status', { name: 'Resolved URL' });
    const resolve = async (fields: { url?: string; path?: string; line?: string }) => {
      if (fields.url) await app.getByRole('textbox', { name: 'URL of a file' }).fill(fields.url);
      if (fields.path) await app.getByRole('textbox', { name: 'Path' }).fill(fields.path);
      if (fields.line) await app.getByRole('textbox', { name: 'Line' }).fill(fields.line);
      await app.getByRole('button', { name: 'Resolve' }).click();
    };

    await resolve({});
    await expect(integration).toHaveText('byUrl: github (ghe.example.com)');
    await expect(editUrl).toContainText(
      'https://ghe.example.com/acme/shop/edit/main/catalog-info.yaml',
    );
    await expect(resolvedUrl).toContainText(
      'https://ghe.example.com/acme/shop/tree/main/docs/index.md',
    );

    await resolve({ path: '/README.md', line: '12' });
    await expect(resolvedUrl).toContainText(
      'https://ghe.example.com/acme/shop/tree/main/README.md#L12',
    );

    await resolve({ url: 'https://gitlab.example.com/acme/shop/-/blob/main/catalog-info.yaml' });
    await expect(integration).toHaveText('byUrl: gitlab (gitlab.example.com)');
    await expect(editUrl).toContainText(
      'https://gitlab.example.com/acme/shop/-/edit/main/catalog-info.yaml',
    );
    await expect(resolvedUrl).toContainText(
      'https://gitlab.example.com/acme/shop/-/blob/main/README.md#L12',
    );

    const unknown = 'https://git.example.org/acme/shop/blob/main/catalog-info.yaml';
    await resolve({ url: unknown });
    await expect(integration).toHaveText('byUrl: no integration');
    await expect(editUrl).toHaveText(`resolveEditUrl: ${unknown}`);
  });
});
