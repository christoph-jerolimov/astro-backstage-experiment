import { createFrontendModule } from '@backstage/frontend-plugin-api';
import {
  scaffolderTemplateOutputsBlueprint,
  type ScaffolderTemplateOutputsComponent,
} from '@backstage/plugin-scaffolder-react/alpha';
import { Box, Card, CardBody, CardHeader, Flex, Link, Text } from '@backstage/ui';

/** Rendered on the page of a task. The output is there when the task is done. */
const ServiceOutputs: ScaffolderTemplateOutputsComponent = ({ output }) => {
  if (!output) return null;
  // A template can have any values in its output, not only links and texts.
  const nextSteps = (output.nextSteps ?? []) as string[];
  return (
    <Box mb="4">
      <Card>
        <CardHeader>
          <Text as="h3" variant="title-x-small">
            Your service is ready
          </Text>
        </CardHeader>
        <CardBody>
          <Flex direction="column" gap="2">
            {output.links?.map((link) => (
              <Link key={link.url} href={link.url ?? ''}>
                {link.title}
              </Link>
            ))}
            <Text as="p" weight="bold">
              What to do next
            </Text>
            <Flex direction="column" gap="1" role="list" aria-label="Next steps">
              {nextSteps.map((step, index) => (
                <Text key={step} as="p" role="listitem">
                  {index + 1}. {step}
                </Text>
              ))}
            </Flex>
          </Flex>
        </CardBody>
      </Card>
    </Box>
  );
};

export const serviceOutputsModule = createFrontendModule({
  pluginId: 'scaffolder',
  extensions: [
    scaffolderTemplateOutputsBlueprint.make({
      params: {
        component: ServiceOutputs,
        // The tasks of all other templates keep the outputs of the scaffolder plugin.
        templateRefs: ['template:default/new-service'],
      },
    }),
  ],
});
