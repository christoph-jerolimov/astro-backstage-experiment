import { ApiBlueprint, createFrontendModule } from '@backstage/frontend-plugin-api';
import {
  apiDocsConfigRef,
  defaultDefinitionWidgets,
  type ApiDefinitionWidget,
} from '@backstage/plugin-api-docs';
import { EventsDefinitionWidget } from './EventsDefinitionWidget';

/** The widget for APIs with `spec.type: events`. */
export const eventsWidget: ApiDefinitionWidget = {
  type: 'events',
  // The name of the type, for the tab of the definition and the column of the list of APIs.
  title: 'Events',
  // The language of the tab "Raw". Without it, the type of the API is the language.
  rawLanguage: 'yaml',
  component: (definition) => <EventsDefinitionWidget definition={definition} />,
};

/**
 * Replaces the config API of the API docs plugin. The extension of the plugin has the name
 * `config`, this one needs the same name to take its place.
 */
export const apiDocsConfigModule = createFrontendModule({
  pluginId: 'api-docs',
  extensions: [
    ApiBlueprint.make({
      name: 'config',
      params: (defineParams) =>
        defineParams({
          api: apiDocsConfigRef,
          deps: {},
          factory: () => {
            // The widgets of the plugin stay, the new one is next to them.
            const widgets = [...defaultDefinitionWidgets(), eventsWidget];
            return {
              getApiDefinitionWidget: (apiEntity) =>
                widgets.find((widget) => widget.type === apiEntity.spec.type),
            };
          },
        }),
    }),
  ],
});
