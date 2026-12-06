import { expect, test, type Page } from '@playwright/test';
import { hydrated } from './helpers';

// The posts about Backstage UI render components without a Backstage app around them, see
// `src/backstage/ui/UiExample.astro`. Every example is a file in `src/backstage/ui/examples`.

const example = (page: Page, name: string) => page.locator(`[data-backstage-ui="${name}"]`);

async function openPost(page: Page, post: string) {
  await page.goto(`/blog/${post}/`);
  await hydrated(page);
}

test.describe('examples of Backstage UI', () => {
  test('follow the theme of the blog', async ({ page }) => {
    await openPost(page, 'backstage-ui-layout');
    const text = example(page, 'Text');

    await expect(text).toHaveAttribute('data-theme-mode', 'light');
    await expect(text).toHaveCSS('background-color', 'rgb(245, 245, 245)');

    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(text).toHaveAttribute('data-theme-mode', 'dark');
    await expect(text).toHaveCSS('background-color', 'rgb(51, 51, 51)');
    // Menus and dialogs are rendered in the body, it has the theme too.
    await expect(page.locator('body')).toHaveAttribute('data-theme-mode', 'dark');
  });

  test('do not change the page around them', async ({ page }) => {
    await openPost(page, 'backstage-ui-layout');

    await expect(page.locator('article > p').nth(1)).toHaveCSS('font-family', /^"Inter Variable"/);
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    // An example has the fonts of Backstage UI.
    await expect(example(page, 'Text')).not.toHaveCSS('font-family', /^"Inter Variable"/);
  });

  test('show the source of every example', async ({ page }) => {
    await openPost(page, 'backstage-ui-layout');

    await expect(page.locator('[data-backstage-ui]')).toHaveCount(8);
    await expect(page.locator('pre.astro-code')).toHaveCount(8);
    await expect(page.locator('pre.astro-code').first()).toContainText(
      "import { Flex, Text } from '@backstage/ui';",
    );
  });
});

test.describe('layout, text and cards', () => {
  test.beforeEach(async ({ page }) => {
    await openPost(page, 'backstage-ui-layout');
  });

  test('Text renders the element of `as`', async ({ page }) => {
    const text = example(page, 'Text');
    await expect(text.getByRole('heading', { level: 3 })).toHaveText('A title');
    await expect(text.getByText('A text that is too long')).toHaveCSS('text-overflow', 'ellipsis');
  });

  test('Flex has a row for the desktop and a column for a phone', async ({ page }) => {
    const row = example(page, 'Flex').getByText('A column on a phone').locator('../..');
    await expect(row).toHaveCSS('flex-direction', 'row');

    await page.setViewportSize({ width: 400, height: 800 });
    await expect(row).toHaveCSS('flex-direction', 'column');
  });

  test('Card counts the presses', async ({ page }) => {
    const card = example(page, 'Card');
    await expect(card.getByRole('button', { name: 'Count a press' })).toBeAttached();
    // The button is behind the content of the card. A reader clicks the card.
    await card.getByText('A card to press').click();
    await card.getByText('A card to press').click();
    await expect(card.getByText('Pressed 2 times.')).toBeVisible();
  });

  test('Link opens another site in a new tab', async ({ page }) => {
    const link = example(page, 'Link').getByRole('link', { name: /in a new tab/ });
    await expect(link).toHaveAttribute('href', 'https://backstage.io/docs');
    await expect(link).toHaveAttribute('target', '_blank');
  });

  test('Avatar shows the initials without a picture', async ({ page }) => {
    await expect(example(page, 'Avatar').getByText('GH')).toBeVisible();
  });

  test('Skeleton gives way to the content', async ({ page }) => {
    const skeleton = example(page, 'Skeleton');
    await expect(skeleton.getByText('Shop frontend')).toHaveCount(0);

    await skeleton.getByRole('button', { name: 'Finish loading' }).click();
    await expect(skeleton.getByText('Shop frontend')).toBeVisible();
    await expect(skeleton.getByRole('button', { name: 'Load again' })).toBeVisible();
  });
});

test.describe('buttons and form fields', () => {
  test.beforeEach(async ({ page }) => {
    await openPost(page, 'backstage-ui-forms');
  });

  test('Button counts presses and shows that it is pending', async ({ page }) => {
    const button = example(page, 'Button');
    await button.getByRole('button', { name: 'Primary' }).click();
    await button.getByRole('button', { name: 'Tertiary' }).click();
    await expect(button.getByRole('status')).toHaveText('Pressed 2 times');

    await expect(button.getByRole('button', { name: 'Disabled' })).toBeDisabled();

    const save = button.locator('button', { hasText: 'Save' });
    await save.click();
    await expect(save).toHaveAttribute('data-ispending', 'true');
    await expect(save).not.toHaveAttribute('data-ispending', 'true');
  });

  test('ButtonIcon has a name, and ButtonLink is a link', async ({ page }) => {
    const buttons = example(page, 'ButtonIcon');
    await expect(buttons.getByRole('button', { name: 'Refresh' })).toBeVisible();
    await expect(buttons.getByRole('button', { name: 'Settings' })).toBeVisible();
    await expect(buttons.getByRole('link', { name: 'The docs of Backstage UI' })).toHaveAttribute(
      'href',
      'https://ui.backstage.io',
    );
  });

  test('ToggleButton stays pressed, and a group has one selection', async ({ page }) => {
    const toggle = example(page, 'ToggleButton');
    await toggle.getByRole('button', { name: 'Star' }).click();
    await expect(toggle.getByText('Starred', { exact: true })).toBeVisible();
    await expect(toggle.getByRole('button', { name: 'Star' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await toggle.getByRole('radio', { name: 'Grid' }).click();
    await expect(toggle.getByText('The view is grid')).toBeVisible();
    await expect(toggle.getByRole('radio', { name: 'List' })).not.toBeChecked();
  });

  test('TextField validates its value, and NumberField counts', async ({ page }) => {
    const fields = example(page, 'TextField');
    const name = fields.getByRole('textbox', { name: /Name/ });
    await expect(fields.getByText('Lowercase letters, digits and dashes.')).toBeVisible();

    await name.fill('Shop Frontend');
    await name.blur();
    await expect(fields.getByText('Only a-z, 0-9 and dashes.')).toBeVisible();
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await expect(fields.getByRole('status')).toHaveText('The name has 13 characters.');

    await name.fill('shop');
    await name.blur();
    await expect(fields.getByText('Only a-z, 0-9 and dashes.')).toHaveCount(0);

    const replicas = fields.getByRole('textbox', { name: 'Replicas' });
    await fields.getByRole('button', { name: /Increase/ }).click();
    await expect(replicas).toHaveValue('3');
  });

  test('SearchField filters the list', async ({ page }) => {
    const search = example(page, 'SearchField');
    const items = search.getByRole('list', { name: 'Components' }).getByRole('listitem');
    await expect(items).toHaveCount(4);

    await search.getByRole('searchbox').fill('shop');
    await expect(items).toHaveText(['shop-frontend', 'shop-api']);

    await search.getByRole('searchbox').fill('nothing');
    await expect(search.getByText('No component for this search.')).toBeVisible();
  });

  test('Select has one value or many', async ({ page }) => {
    const select = example(page, 'Select');
    await select.getByRole('button', { name: /Lifecycle/ }).click();
    // The options are rendered outside of the example.
    await expect(page.getByRole('option')).toHaveText(['Experimental', 'Production', 'Deprecated']);
    await page.getByRole('option', { name: 'Deprecated' }).click();
    await expect(select.getByRole('status')).toHaveText('The lifecycle is deprecated.');

    await select.getByRole('button', { name: /Tags/ }).click();
    await page.getByPlaceholder('Search tags').fill('g');
    await expect(page.getByRole('option')).toHaveText(['Go']);
    await page.getByRole('option', { name: 'Go' }).click();
    await page.keyboard.press('Escape');
    await expect(select.getByText('The tags are react, go.')).toBeVisible();
  });

  test('Checkbox, Radio and Switch change the value of their group', async ({ page }) => {
    const choices = example(page, 'Choices');
    await expect(choices.getByRole('status')).toHaveText(
      'Kinds: component. Owner: mine. Orphans: hidden.',
    );

    // The inputs are behind their drawings. A reader clicks the label.
    await choices.getByText('API', { exact: true }).click();
    await choices.getByText('All', { exact: true }).click();
    await choices.getByText('Show orphans').click();
    await expect(choices.getByRole('status')).toHaveText(
      'Kinds: component, api. Owner: all. Orphans: shown.',
    );
    await expect(choices.getByRole('checkbox', { name: 'API' })).toBeChecked();
    await expect(choices.getByRole('radio', { name: 'All' })).toBeChecked();
    await expect(choices.getByRole('switch', { name: 'Show orphans' })).toBeChecked();
  });

  test('Slider moves with the keyboard', async ({ page }) => {
    const slider = example(page, 'Slider');
    await expect(slider.getByRole('slider')).toHaveCount(3);

    await slider.getByRole('slider').first().focus();
    await page.keyboard.press('ArrowRight');
    await slider.getByRole('slider').nth(1).focus();
    await page.keyboard.press('ArrowRight');
    // The sliders have a status of their own for their values.
    await expect(slider.getByRole('status').last()).toHaveText(
      '3 replicas, an alert between 25 and 60 percent.',
    );
  });

  test('DatePicker takes a date from its calendar', async ({ page }) => {
    const picker = example(page, 'DatePicker');
    await expect(picker.getByRole('status')).toHaveText('The release is on 2026-12-24.');

    await picker.getByRole('button').click();
    await page.getByRole('button', { name: /December 31, 2026/ }).click();
    await expect(picker.getByRole('status')).toHaveText('The release is on 2026-12-31.');
  });
});

test.describe('tables, tabs, menus and dialogs', () => {
  test.beforeEach(async ({ page }) => {
    await openPost(page, 'backstage-ui-data');
  });

  test('Table sorts, turns pages, searches and selects', async ({ page }) => {
    const table = example(page, 'Table');
    const names = table.getByRole('rowheader');
    await expect(names).toHaveText(['invoice-worker', 'legacy-cart', 'search-indexer']);
    await expect(table.getByText('1 - 3 of 5')).toBeVisible();

    await table.getByRole('columnheader', { name: 'Owner' }).click();
    await expect(names).toHaveText(['shop-api', 'invoice-worker', 'search-indexer']);

    await table.getByRole('button', { name: /next/i }).click();
    await expect(names).toHaveText(['shop-frontend', 'legacy-cart']);
    await expect(table.getByText('4 - 5 of 5')).toBeVisible();

    await table.getByRole('searchbox').fill('shop');
    await expect(names).toHaveText(['shop-api', 'shop-frontend']);

    await table
      .getByRole('row', { name: /shop-api/ })
      .getByRole('checkbox')
      .click({ force: true });
    await expect(table.getByText('Selected rows: 1')).toBeVisible();

    await table.getByRole('searchbox').fill('nothing');
    await expect(table.getByText('No component for this search.')).toBeVisible();
  });

  test('Tabs show the panel of the selected tab', async ({ page }) => {
    const tabs = example(page, 'Tabs');
    await expect(tabs.getByRole('tabpanel')).toHaveText('The website of the shop.');

    await tabs.getByRole('tab', { name: 'Docs' }).click();
    await expect(tabs.getByRole('tabpanel')).toHaveText('How to run the shop on your machine.');
    await expect(tabs.getByRole('tab', { name: 'Docs' })).toHaveAttribute('aria-selected', 'true');
  });

  test('TagGroup removes tags', async ({ page }) => {
    const group = example(page, 'TagGroup');
    const tags = group.getByRole('grid', { name: 'Tags of the component' }).getByRole('row');
    await expect(tags).toHaveText(['react', 'typescript', 'java', 'go']);

    await tags.first().getByRole('button', { name: 'Remove' }).click();
    await expect(tags).toHaveText(['typescript', 'java', 'go']);

    await group.getByRole('button', { name: 'Add all tags again' }).click();
    await expect(tags).toHaveCount(4);
    // A tag with an address is a row that navigates, not an `a` element.
    await expect(group.getByRole('row', { name: 'go, a link' })).toHaveAttribute(
      'data-href',
      'https://go.dev',
    );
  });

  test('List has a menu in a row', async ({ page }) => {
    const list = example(page, 'List');
    await expect(list.getByRole('row')).toHaveCount(3);

    await list.getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('menuitem', { name: 'Copy the address' }).click();
    await expect(list.getByRole('status')).toHaveText('The last action was: Copy the address.');
  });

  test('Accordion opens one panel of a group at a time', async ({ page }) => {
    const accordion = example(page, 'Accordion');
    await expect(accordion.getByText('shop-api and invoice-worker.')).toBeVisible();

    await accordion.getByRole('button', { name: /Dependents/ }).click();
    await expect(accordion.getByText('No component depends on the shop.')).toBeVisible();
    await expect(accordion.getByText('shop-api and invoice-worker.')).toBeHidden();
  });

  test('Alert has an action', async ({ page }) => {
    const alert = example(page, 'Alert');
    await expect(alert.getByText('The catalog did not answer.')).toBeVisible();

    await alert.getByRole('button', { name: 'Try again' }).click();
    await expect(alert.getByText('Still no answer from the catalog.')).toBeVisible();
  });

  test('Dialog asks before the component is deleted', async ({ page }) => {
    const example_ = example(page, 'Dialog');
    const dialog = page.getByRole('dialog', { name: 'Delete shop-frontend?' });

    await example_.getByRole('button', { name: 'Delete the component' }).click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toBeHidden();
    await expect(example_.getByRole('status')).toHaveText('The component exists.');

    await example_.getByRole('button', { name: 'Delete the component' }).click();
    await dialog.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(dialog).toBeHidden();
    await expect(example_.getByRole('status')).toHaveText('The component is deleted.');
    await expect(example_.getByRole('button', { name: 'Delete the component' })).toBeDisabled();
  });

  test('Menu reports the chosen item', async ({ page }) => {
    const menu = example(page, 'Menu');
    await menu.getByRole('button', { name: 'Actions' }).click();
    await expect(page.getByRole('menuitem')).toHaveText(['Edit', 'Copy the entity ref', 'Delete']);

    await page.getByRole('menuitem', { name: 'Copy the entity ref' }).click();
    await expect(menu.getByRole('status')).toHaveText('The last action was: copy.');
    await expect(page.getByRole('menu')).toHaveCount(0);
  });

  test('Tooltip opens for the pointer', async ({ page }) => {
    const tooltip = example(page, 'Tooltip');
    // A tooltip opens for a pointer that moves onto the button.
    await tooltip.getByRole('button', { name: 'Who owns this?' }).hover();
    await tooltip.getByRole('button', { name: 'Refresh' }).hover();
    await expect(page.getByRole('tooltip')).toHaveText('Load the entity again');
  });

  test('Popover opens with a press and closes with Escape', async ({ page }) => {
    const tooltip = example(page, 'Tooltip');
    await tooltip.getByRole('button', { name: 'Who owns this?' }).click();
    await expect(page.getByRole('dialog').getByText('Team Web')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('a dialog has the theme of the blog', async ({ page }) => {
    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await example(page, 'Dialog').getByRole('button', { name: 'Delete the component' }).click();

    const dialog = page.getByRole('dialog', { name: 'Delete shop-frontend?' });
    await expect(dialog).toBeVisible();
    // White text of the dark theme, on a dark background.
    await expect(dialog.getByText('The component leaves the catalog.')).toHaveCSS(
      'color',
      'rgb(255, 255, 255)',
    );
  });
});
