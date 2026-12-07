import { expect, test } from '@playwright/test';

const postUrl = '/blog/inline-backstage-apps/';

test.describe('post with two inline backstage apps', () => {
  test('renders both apps between the text of the post', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    page.on('console', (message) => {
      // The blog has no favicon, the browser logs the failed request as an error.
      const isFavicon = message.location().url.endsWith('/favicon.ico');
      if (message.type() === 'error' && !isFavicon) errors.push(message.text());
    });

    await page.goto(postUrl);

    const apps = page.locator('[data-backstage-app]');
    await expect(apps).toHaveCount(2);
    await expect(apps.nth(0).getByText('Welcome to First app!')).toBeVisible();
    // The apps are only loaded once they are scrolled into view.
    await apps.nth(1).scrollIntoViewIfNeeded();
    await expect(apps.nth(1).getByText('orders-api')).toBeVisible();

    // The text of the post is still there, before, between and after the apps.
    await expect(page.getByText('usually owns the whole page')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'A second app' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'How it works' })).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('apps navigate independently and leave the browser url alone', async ({ page }) => {
    await page.goto(postUrl);

    const first = page.locator('[data-backstage-app]').nth(0);
    const second = page.locator('[data-backstage-app]').nth(1);
    await expect(first.getByText('Welcome to First app!')).toBeVisible();
    await second.scrollIntoViewIfNeeded();
    await expect(second.getByText('orders-api')).toBeVisible();

    // Navigate the first app with the button on its home page.
    await first.getByRole('link', { name: 'Browse components' }).click();
    await expect(first.getByText('design-system')).toBeVisible();
    await expect(first.getByText('Welcome to First app!')).toBeHidden();

    // Navigate the second app with its sidebar.
    await second.getByRole('link', { name: 'Home' }).first().click();
    await expect(second.getByText('Welcome to Second app!')).toBeVisible();
    await expect(second.getByText('It is currently at /.')).toBeVisible();

    // The first app did not follow the second one.
    await expect(first.getByText('design-system')).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`${postUrl}$`));
  });

  test('the sidebar stays inside of the box of its app', async ({ page }) => {
    await page.goto(postUrl);

    for (const app of await page.locator('[data-backstage-app]').all()) {
      await app.scrollIntoViewIfNeeded();
      const sidebarLink = app.getByRole('link', { name: 'Components' }).first();
      await expect(sidebarLink).toBeVisible();

      const box = (await app.boundingBox())!;
      const link = (await sidebarLink.boundingBox())!;
      expect(link.x).toBeGreaterThanOrEqual(box.x);
      expect(link.y).toBeGreaterThanOrEqual(box.y);
      expect(link.y + link.height).toBeLessThanOrEqual(box.y + box.height);
    }
  });

  test('the apps do not change the styles of the blog', async ({ page }) => {
    const pageStyles = () =>
      page.evaluate(() => {
        const style = (selector: string) => {
          const { fontFamily, fontSize, color, backgroundColor } = getComputedStyle(
            document.querySelector(selector)!,
          );
          return { fontFamily, fontSize, color, backgroundColor };
        };
        return { html: style('html'), body: style('body'), header: style('header a') };
      });

    await page.goto('/blog/hello-world/');
    const expected = await pageStyles();

    await page.goto(postUrl);
    await expect(page.getByText('Welcome to First app!')).toBeVisible();
    expect(await pageStyles()).toEqual(expected);
  });

  test('going back in the browser leaves the post', async ({ page }) => {
    await page.goto('/blog/');
    await page.getByRole('link', { name: /Two Backstage apps/ }).click();

    const first = page.locator('[data-backstage-app]').nth(0);
    await first.getByRole('link', { name: 'Browse components' }).click();
    await expect(first.getByText('design-system')).toBeVisible();

    await page.goBack();
    await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible();
  });
});
