import { createFrontendPlugin } from '@backstage/frontend-plugin-api';
import { HomePageWidgetBlueprint } from '@backstage/plugin-home-react/alpha';
import { Button, Flex, Text } from '@backstage/ui';
import { createContext, useContext, useState, type ReactNode } from 'react';

function OnCall() {
  return (
    <Flex direction="column" gap="1">
      <Text as="p">Team Web: Mia</Text>
      <Text as="p">Team Backend: Noah</Text>
    </Flex>
  );
}

const hosts = ['Mia', 'Noah', 'Lena', 'Omar'];

// The content and the actions of a widget are two components. A context is their shared state.
const StandupContext = createContext({ host: hosts[0], next: () => {} });

function StandupProvider({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const next = () => setIndex((index + 1) % hosts.length);
  return (
    <StandupContext.Provider value={{ host: hosts[index], next }}>
      {children}
    </StandupContext.Provider>
  );
}

function Standup() {
  const { host } = useContext(StandupContext);
  return <Text as="p">{host} hosts the standup today.</Text>;
}

function StandupActions() {
  const { next } = useContext(StandupContext);
  return (
    <Button variant="secondary" size="small" onClick={next}>
      Pick the next host
    </Button>
  );
}

// The props are the `componentProps` of the extension, and the settings that a user saved.
function Welcome({ greeting, team }: { greeting: string; team?: string }) {
  return (
    <Text as="p">
      {greeting}, {team ?? 'guest'}!
    </Text>
  );
}

export const teamWidgetsPlugin = createFrontendPlugin({
  pluginId: 'team',
  extensions: [
    HomePageWidgetBlueprint.make({
      name: 'on-call',
      params: {
        title: 'On call',
        description: 'Who is on call this week',
        components: async () => ({ Content: OnCall }),
        // The size of a widget that a user adds, and how small it can get.
        layout: {
          width: { defaultColumns: 3, minColumns: 2 },
          height: { defaultRows: 3, minRows: 2 },
        },
      },
    }),
    HomePageWidgetBlueprint.make({
      name: 'standup',
      params: {
        title: 'Standup',
        description: 'The host of the standup',
        components: async () => ({
          Content: Standup,
          Actions: StandupActions,
          ContextProvider: StandupProvider,
        }),
      },
    }),
    HomePageWidgetBlueprint.make({
      name: 'welcome',
      params: {
        // The name of the widget in the config of the home page, the ID of the extension by default.
        name: 'TeamWelcome',
        title: 'Welcome',
        description: 'A greeting with settings',
        components: async () => ({ Content: Welcome }),
        componentProps: { greeting: 'Hello' },
        // A widget with a schema has a form for its settings.
        settings: {
          schema: {
            title: 'Welcome settings',
            type: 'object',
            properties: {
              greeting: {
                title: 'Greeting',
                type: 'string',
                enum: ['Hello', 'Good morning', 'Moin'],
                default: 'Hello',
              },
              team: { title: 'Team', type: 'string' },
            },
          },
        },
      },
    }),
  ],
});
