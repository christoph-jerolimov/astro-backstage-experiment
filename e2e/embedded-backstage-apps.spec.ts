import { expect, test, type Page } from '@playwright/test';

const POST = '/blog/backstage-apps/';

function apps(page: Page) {
  const todo = page.locator('[data-backstage-app="Todo app"]');
  return {
    greeter: page.locator('[data-backstage-app="Greeter app"]'),
    todo,
    todos: todo.getByRole('list', { name: 'Todos' }).getByRole('listitem'),
  };
}

/** The styles of the blog that a Backstage app could change. */
async function blogStyles(page: Page) {
  return page.evaluate(() => {
    const read = (selector: string) => {
      const style = getComputedStyle(document.querySelector(selector)!);
      return [
        style.fontFamily,
        style.fontSize,
        style.fontWeight,
        style.lineHeight,
        style.color,
        style.backgroundColor,
        style.margin,
        style.textDecorationLine,
      ].join(' | ');
    };
    return {
      html: read('html'),
      body: read('body'),
      headerLink: read('header a'),
      title: read('article h1'),
      footer: read('footer'),
    };
  });
}

test.describe('post with two backstage apps that have their own plugins', () => {
  test('renders both apps between the text of the post', async ({ page }) => {
    await page.goto(POST);
    const { greeter, todo, todos } = apps(page);

    await expect(greeter.getByText('Greeter app')).toBeVisible();
    await expect(greeter.getByRole('status')).toHaveText('Hello, stranger!');
    await expect(todo.getByText('Todo app')).toBeVisible();
    await expect(todos).toHaveText(['Write a blog post', 'Embed a Backstage app']);

    // Every app lists the pages of its own plugin.
    await expect(
      greeter.getByRole('navigation', { name: 'App navigation' }).getByRole('link'),
    ).toHaveText(['Greeter', 'About']);
    await expect(
      todo.getByRole('navigation', { name: 'App navigation' }).getByRole('link'),
    ).toHaveText(['Todos', 'Summary']);

    // The apps are inline, the post continues after the last one.
    const lastParagraph = page.locator('article > p').last();
    const todoBox = (await todo.boundingBox())!;
    const paragraphBox = (await lastParagraph.boundingBox())!;
    expect(paragraphBox.y).toBeGreaterThan(todoBox.y + todoBox.height);
  });

  test('greeter page uses the utility api of its plugin', async ({ page }) => {
    await page.goto(POST);
    const { greeter } = apps(page);

    await greeter.getByLabel('Your name').fill('Ada');
    await expect(greeter.getByRole('status')).toHaveText('Hello, Ada!');
  });

  test('todos survive the navigation between the pages of the app', async ({ page }) => {
    await page.goto(POST);
    const { todo, todos } = apps(page);

    await todo.getByText('Write a blog post').click();
    await todo.getByLabel('New todo').fill('Merge the pull request');
    await todo.getByRole('button', { name: 'Add' }).click();
    await expect(todos).toHaveCount(3);

    await todo
      .getByRole('navigation', { name: 'App navigation' })
      .getByRole('link', { name: 'Summary' })
      .click();
    await expect(todo.getByRole('status')).toHaveText('1 of 3 todos are done.');

    await todo
      .getByRole('navigation', { name: 'App navigation' })
      .getByRole('link', { name: 'Todos' })
      .click();
    await expect(todo.getByRole('checkbox', { name: 'Write a blog post' })).toBeChecked();
    await expect(todo.getByRole('checkbox', { name: 'Merge the pull request' })).not.toBeChecked();
  });

  test('apps navigate independently and leave the url of the post alone', async ({ page }) => {
    await page.goto(POST);
    const { greeter, todo, todos } = apps(page);
    const historyLength = await page.evaluate(() => window.history.length);

    await greeter
      .getByRole('navigation', { name: 'App navigation' })
      .getByRole('link', { name: 'About' })
      .click();
    await expect(greeter.getByText('This page is rendered by the app at /about.')).toBeVisible();
    await expect(greeter.getByRole('link', { name: 'About' }).first()).toHaveAttribute(
      'aria-current',
      'page',
    );

    // The other app is still on its first page.
    await expect(todos).toHaveCount(2);
    await expect(todo.getByRole('link', { name: 'Todos' }).first()).toHaveAttribute(
      'aria-current',
      'page',
    );

    await todo
      .getByRole('navigation', { name: 'App navigation' })
      .getByRole('link', { name: 'Summary' })
      .click();
    await expect(todo.getByRole('status')).toHaveText('0 of 2 todos are done.');
    await expect(greeter.getByText('This page is rendered by the app at /about.')).toBeVisible();

    await expect(page).toHaveURL(new RegExp(`${POST}$`));
    await expect(page).toHaveTitle('Two tiny Backstage apps: independent, embedded in one post');
    expect(await page.evaluate(() => window.history.length)).toBe(historyLength);
  });

  test('apps do not change the styles of the blog', async ({ page }) => {
    await page.goto('/blog/hello-world/');
    const expected = await blogStyles(page);

    await page.goto(POST);
    await expect(apps(page).todos).toHaveCount(2);
    expect(await blogStyles(page)).toEqual(expected);
  });

  test('other posts do not load backstage', async ({ page }) => {
    const scripts: string[] = [];
    page.on('request', (request) => {
      if (request.resourceType() === 'script') {
        scripts.push(new URL(request.url()).pathname);
      }
    });

    await page.goto('/blog/interactive-counter/');
    await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
    await page.waitForLoadState('networkidle');

    expect(scripts.filter((script) => /Backstage|GreeterApp|TodoApp/i.test(script))).toEqual([]);
    await expect(page.locator('#backstage-ui-styles')).toHaveCount(0);
    await expect(page.locator('body')).not.toHaveAttribute('data-theme-mode');
  });
});
