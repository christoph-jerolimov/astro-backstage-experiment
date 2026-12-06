import { Tab, TabList, TabPanel, Tabs, Text } from '@backstage/ui';

export default function TabsExample() {
  return (
    <Tabs>
      <TabList>
        <Tab id="overview">Overview</Tab>
        <Tab id="docs">Docs</Tab>
        <Tab id="api">API</Tab>
      </TabList>
      {/* A panel belongs to the tab with the same `id`. */}
      <TabPanel id="overview">
        <Text as="p">The website of the shop.</Text>
      </TabPanel>
      <TabPanel id="docs">
        <Text as="p">How to run the shop on your machine.</Text>
      </TabPanel>
      <TabPanel id="api">
        <Text as="p">The shop uses the API of the cart.</Text>
      </TabPanel>
    </Tabs>
  );
}
