import {
  coreExtensionData,
  createExtension,
  createExtensionDataRef,
  createExtensionInput,
  createFrontendModule,
  createFrontendPlugin,
  PageBlueprint,
  type ExtensionInput,
  type FrontendFeature,
} from '@backstage/frontend-plugin-api';
import { renderTestApp } from '@backstage/frontend-test-utils';
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { costsPlugin, onCallPlugin, qualityPlugin } from './otherPlugins';
import { servicesPlugin } from './servicesPlugin';
import { ServiceColumnBlueprint, ServiceSummaryBlueprint } from './servicesReact';

afterEach(cleanup);

/** Starts an app with the features, and keeps the errors of the start. */
function renderApp(features: FrontendFeature[], extensions: object[] = []) {
  const errors: { code: string; message: string }[] = [];
  renderTestApp({
    features,
    config: { app: { extensions } },
    initialRouteEntries: ['/services'],
    isExpectedError: (error) => {
      errors.push({ code: error.code, message: error.message });
      return true;
    },
  });
  return errors;
}

const headers = () => screen.getAllByRole('columnheader').map((header) => header.textContent);
const summary = () => screen.getByRole('note', { name: 'Summary' }).textContent;

describe('the extension points of the services page', () => {
  it('works alone: its own columns and its own summary', async () => {
    const errors = renderApp([servicesPlugin]);

    await screen.findByRole('table', { name: 'Services' });
    expect(headers()).toEqual(['Service', 'Owner']);
    expect(summary()).toBe('3 services.');
    expect(errors).toEqual([]);
  });

  it('adds the columns of other plugins after its own, in the order of the app', async () => {
    renderApp(
      [servicesPlugin, qualityPlugin, onCallPlugin],
      [{ 'service-summary:quality': false }],
    );

    await screen.findByRole('table', { name: 'Services' });
    expect(headers()).toEqual(['Service', 'Owner', 'Tests', 'On call']);
    const cells = screen.getAllByRole('row')[2].querySelectorAll('td');
    expect([...cells].map((cell) => cell.textContent)).toEqual([
      'Shop frontend',
      'Team Storefront',
      'Red',
      'Ada Lovelace',
    ]);
  });

  it('shows the summary of a plugin in the place of its own', async () => {
    const errors = renderApp([servicesPlugin, costsPlugin]);

    expect(await screen.findByText('3 services cost 695 € per month.')).toBeTruthy();
    expect(screen.queryByText('3 services.')).toBeNull();
    expect(errors).toEqual([]);
  });

  it('is an error of the app when two plugins bring a summary', () => {
    const errors = renderApp([servicesPlugin, costsPlugin, qualityPlugin]);

    expect(errors.map((error) => `${error.code}: ${error.message}`)).toEqual([
      "EXTENSION_ATTACHMENT_CONFLICT: expected at most one 'summary' input but received multiple: 'service-summary:costs', 'service-summary:quality'",
    ]);
    // The page was not created. The app has no route for it.
    expect(screen.queryByRole('table', { name: 'Services' })).toBeNull();
  });

  it('fails the test of an app with that conflict, when nobody expects the error', () => {
    expect(() => renderTestApp({ features: [servicesPlugin, costsPlugin, qualityPlugin] })).toThrow(
      /Failed to create the test app: expected at most one 'summary' input/,
    );
  });

  it('works again when the config of the app turns one summary off', async () => {
    const errors = renderApp(
      [servicesPlugin, costsPlugin, qualityPlugin],
      [{ 'service-summary:quality': false }],
    );

    expect(await screen.findByText('3 services cost 695 € per month.')).toBeTruthy();
    expect(headers()).toEqual(['Service', 'Owner', 'Cost per month', 'Tests']);
    expect(errors).toEqual([]);
  });

  it('takes the title of a column from the config of the app', async () => {
    renderApp(
      [servicesPlugin, onCallPlugin],
      [{ 'service-column:on-call': { config: { title: 'Who to call' } } }],
    );

    await screen.findByRole('table', { name: 'Services' });
    expect(headers()).toEqual(['Service', 'Owner', 'Who to call']);
  });

  it('does not attach an extension without the data of the input, and reports it', async () => {
    const wrongPlugin = createFrontendPlugin({
      pluginId: 'wrong',
      extensions: [
        // An extension for the right input, but with an element where a column is expected.
        createExtension({
          kind: 'service-column',
          attachTo: { id: 'page:services', input: 'columns' },
          output: [coreExtensionData.reactElement],
          factory: () => [coreExtensionData.reactElement(<b>Not a column</b>)],
        }),
      ],
    });

    const errors = renderApp([servicesPlugin, onCallPlugin, wrongPlugin]);

    await screen.findByRole('table', { name: 'Services' });
    expect(headers()).toEqual(['Service', 'Owner', 'On call']);
    expect(errors.map((error) => `${error.code}: ${error.message}`)).toEqual([
      "EXTENSION_INPUT_DATA_MISSING: extension 'service-column:wrong' could not be attached because its output data ('core.reactElement') does not match what the input 'columns' requires ('services.column')",
    ]);
  });
});

describe('an internal input', () => {
  it('takes extensions of its own plugin only, modules included', async () => {
    const page = PageBlueprint.makeWithOverrides({
      inputs: {
        columns: createExtensionInput([ServiceColumnBlueprint.dataRefs.column], {
          internal: true,
        }),
      },
      factory(originalFactory, { inputs }) {
        const titles = inputs.columns.map(
          (column) => column.get(ServiceColumnBlueprint.dataRefs.column).title,
        );
        return originalFactory({
          path: '/services',
          title: 'Services',
          loader: async () => <p>Columns: {titles.join(', ')}.</p>,
        });
      },
    });
    const closedPlugin = createFrontendPlugin({ pluginId: 'services', extensions: [page] });
    const moduleOfThePlugin = createFrontendModule({
      pluginId: 'services',
      extensions: [
        ServiceColumnBlueprint.make({
          name: 'region',
          params: { title: 'Region', cell: () => '' },
        }),
      ],
    });

    const errors = renderApp([closedPlugin, onCallPlugin, moduleOfThePlugin]);

    expect(await screen.findByText('Columns: Region.')).toBeTruthy();
    expect(errors.map((error) => error.code)).toEqual(['EXTENSION_INPUT_INTERNAL_IGNORED']);
    expect(errors[0].message).toContain(
      "extension 'service-column:on-call' from plugin 'on-call' attached to input 'columns' on 'page:services' was ignored",
    );
  });
});

describe('errors in the code of an extension', () => {
  it('keeps an error of a summary in the summary, and names its plugin', async () => {
    const brokenPlugin = createFrontendPlugin({
      pluginId: 'broken',
      extensions: [
        ServiceSummaryBlueprint.make({
          params: {
            loader: async () =>
              function BrokenSummary(): never {
                throw new Error('No summary today');
              },
          },
        }),
      ],
    });

    renderApp([servicesPlugin, brokenPlugin]);

    await waitFor(() => expect(summary()).toContain('Error in broken'));
    expect(summary()).toContain('No summary today');
    expect(headers()).toEqual(['Service', 'Owner']);
  });

  it('takes the page away when the function of a column throws, as an error of the page', async () => {
    const brokenPlugin = createFrontendPlugin({
      pluginId: 'broken',
      extensions: [
        ServiceColumnBlueprint.make({
          params: {
            title: 'Broken',
            cell: () => {
              throw new Error('No cell today');
            },
          },
        }),
      ],
    });

    renderApp([servicesPlugin, brokenPlugin]);

    await waitFor(() => expect(document.body.textContent).toContain('Error in services'));
    expect(document.body.textContent).toContain('No cell today');
    expect(screen.queryByRole('table', { name: 'Services' })).toBeNull();
  });
});

describe('changes to an extension point', () => {
  /** A page with one input for columns, that shows the titles of the columns. */
  const pageWith = (name: string, input: ExtensionInput) =>
    createFrontendPlugin({
      pluginId: 'services',
      extensions: [
        PageBlueprint.makeWithOverrides({
          inputs: { [name]: input },
          factory(originalFactory, { inputs }) {
            const titles = (inputs[name] as { get(ref: unknown): { title: string } }[]).map(
              (column) => column.get(ServiceColumnBlueprint.dataRefs.column).title,
            );
            return originalFactory({
              path: '/services',
              title: 'Services',
              loader: async () => <p>Columns: {titles.join(', ') || 'none'}.</p>,
            });
          },
        }),
      ],
    });

  it('is no error when the plugin with the input is not in the app', () => {
    const errors = renderApp([onCallPlugin]);

    expect(errors).toEqual([]);
  });

  it('moves the extensions of an old input to the input that replaces it', async () => {
    const plugin = pageWith(
      'tableColumns',
      createExtensionInput([ServiceColumnBlueprint.dataRefs.column], {
        replaces: [{ id: 'page:services', input: 'columns' }],
      }),
    );

    const errors = renderApp([plugin, onCallPlugin]);

    expect(await screen.findByText('Columns: On call.')).toBeTruthy();
    expect(errors).toEqual([]);
  });

  const hintDataRef = createExtensionDataRef<string>().with({ id: 'services.column-hint' });

  it('still takes the old extensions when new data of the input is optional', async () => {
    const plugin = pageWith(
      'columns',
      createExtensionInput([ServiceColumnBlueprint.dataRefs.column, hintDataRef.optional()]),
    );

    const errors = renderApp([plugin, onCallPlugin]);

    expect(await screen.findByText('Columns: On call.')).toBeTruthy();
    expect(errors).toEqual([]);
  });

  it('loses the old extensions when new data of the input is required', async () => {
    const plugin = pageWith(
      'columns',
      createExtensionInput([ServiceColumnBlueprint.dataRefs.column, hintDataRef]),
    );

    const errors = renderApp([plugin, onCallPlugin]);

    expect(await screen.findByText('Columns: none.')).toBeTruthy();
    expect(errors.map((error) => error.code)).toEqual(['EXTENSION_INPUT_DATA_MISSING']);
  });
});
