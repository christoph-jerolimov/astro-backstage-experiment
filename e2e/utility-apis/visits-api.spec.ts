import { expect, test, type Locator, type Page } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'visits-api';

async function query(page: Page, app: Locator, name: string) {
  await app.getByRole('button', { name: /Query/ }).click();
  await page.getByRole('option', { name, exact: true }).click();
}

test.describe('VisitsApi', () => {
  testPost(POST, { ref: 'visitsApiRef', id: 'homepage.visits' });

  test('lists the visits, and counts the pages that the listener and the form save', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'Visits API app');
    const rows = app.getByRole('row');
    const names = app.getByRole('rowheader');

    // The visits from before, with their fixed times.
    await expect(names).toHaveText(['Testing a service', 'Deploying a service']);
    await expect(rows.nth(1)).toContainText('/guides/testing');
    await expect(rows.nth(1)).toContainText('2026-12-01 09:30');
    await expect(rows.nth(2)).toContainText('2026-11-28 15:45');
    await query(page, app, 'Most visited');
    await expect(names).toHaveText(['Deploying a service', 'Testing a service']);
    await query(page, app, 'The top visit');
    await expect(names).toHaveText(['Deploying a service']);

    // The listener saves a visit for the guide, and for its second step under the same path.
    await navigate(app, 'Deploying');
    await expect(app.getByRole('status')).toContainText('step 1 of 2');
    await app.getByRole('link', { name: 'Go to step 2' }).click();
    await expect(app.getByRole('status')).toContainText('/guides/deploying/step-2');

    await navigate(app, 'Visits');
    await expect(names).toHaveText(['Deploying a service', 'Testing a service']);
    await expect(rows.nth(1).getByRole('gridcell').nth(1)).toHaveText('9');

    // The form calls `save` itself. A page that `canSave` leaves out is not stored.
    await app.getByRole('button', { name: 'Save a visit' }).click();
    await expect(app.getByRole('status')).toHaveText(
      'Saved "Testing a service" at /guides/testing, it has 3 hits.',
    );
    await expect(names).toHaveText(['Testing a service', 'Deploying a service']);
    await app.getByRole('textbox', { name: 'Pathname' }).fill('/home');
    await app.getByRole('button', { name: 'Save a visit' }).click();
    await expect(app.getByRole('status')).toHaveText('The API did not save a visit of /home.');
    await expect(names).toHaveCount(2);

    // The widgets of the home plugin read the same API.
    await navigate(app, 'Home');
    await expect(app.getByText('Most Visited')).toBeVisible();
    await expect(app.getByText('9 times')).toBeVisible();
    await expect(app.getByText('3 times')).toBeVisible();
    await expect(app.getByRole('link', { name: 'Deploying a service' })).toHaveCount(2);

    // Nothing of this is in the storage of the browser.
    const keys = await page.evaluate(() => Object.keys(window.localStorage));
    expect(keys.filter((key) => key.includes('visits'))).toEqual([]);
  });
});
