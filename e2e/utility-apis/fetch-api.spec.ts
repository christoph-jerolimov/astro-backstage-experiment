import { expect, test, type Locator } from '@playwright/test';
import { openApp, testPost } from './helpers';

const POST = 'fetch-api';
const TITLE = 'Fetch API app';

test.describe('FetchApi', () => {
  testPost(POST, { ref: 'coreApis.fetch', id: 'core.fetch' });

  async function fetchUrl(app: Locator, url: string) {
    await app.getByRole('textbox', { name: 'URL' }).fill(url);
    await app.getByRole('button', { name: 'Fetch' }).click();
  }

  test('resolves plugin URLs and adds the token to requests to the backend', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);
    const origin = new URL(page.url()).origin;
    const got = app.getByRole('status', { name: 'What the network got' });

    await app.getByRole('button', { name: 'Fetch' }).click();
    await expect(got).toContainText(`GET ${origin}/api/echo/hello?name=ada`);
    await expect(got).toContainText('Authorization: Bearer token-of-ada');
    await expect(got).toContainText('The answer has the status 200 OK.');

    // The config has an endpoint for the reports plugin, on another host.
    await fetchUrl(app, 'plugin://reports/list');
    await expect(got).toContainText('GET https://reports.example.com/api/reports/list');
    await expect(got).toContainText('Authorization: Bearer token-of-ada');

    await fetchUrl(app, `${origin}/api/echo/direct`);
    await expect(got).toContainText(`GET ${origin}/api/echo/direct`);
    await expect(got).toContainText('Authorization: Bearer token-of-ada');

    await fetchUrl(app, 'https://example.com/data.json');
    await expect(got).toContainText('GET https://example.com/data.json');
    await expect(got).toContainText('It had no Authorization header.');

    await fetchUrl(app, 'plugin://echo/missing');
    await expect(got).toContainText('The answer has the status 404 Not Found.');
    await expect(app.getByRole('alert')).toHaveCount(0);
  });

  test('adds no header for a guest', async ({ page }) => {
    await openApp(page, POST, TITLE);
    await page
      .getByRole('group', { name: 'Viewer' })
      .getByRole('button', { name: 'Guest' })
      .click();
    const app = page.locator(`[data-backstage-app="${TITLE}"]`);
    await expect(app.getByRole('heading', { level: 1, name: 'Requests' })).toBeVisible();

    await app.getByRole('button', { name: 'Fetch' }).click();
    const got = app.getByRole('status', { name: 'What the network got' });
    await expect(got).toContainText('/api/echo/hello?name=ada');
    await expect(got).toContainText('It had no Authorization header.');
  });

  test('sends no request to the network', async ({ page }) => {
    const requests: string[] = [];
    const app = await openApp(page, POST, TITLE);
    page.on('request', (request) => requests.push(request.url()));

    await fetchUrl(app, 'https://example.com/data.json');
    await expect(app.getByRole('status', { name: 'What the network got' })).toContainText(
      'example.com',
    );
    await app.getByRole('button', { name: 'Fetch' }).click();
    expect(requests).toEqual([]);
  });
});
