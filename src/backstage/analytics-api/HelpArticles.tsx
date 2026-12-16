import { AnalyticsContext, coreApis, useAnalytics, useApi } from '@backstage/frontend-plugin-api';
import { Button, Card, CardBody, Flex, Text } from '@backstage/ui';
import { RiThumbDownLine, RiThumbUpLine } from '@remixicon/react';

const articles = [
  { id: 'install', title: 'Install the app' },
  { id: 'sign-in', title: 'Sign in with GitHub' },
];

function RateButtons({ title }: { title: string }) {
  // The tracker of the place where the hook is called: it knows the plugin, the extension
  // and the attributes of all `AnalyticsContext` components around this component.
  const analytics = useAnalytics();

  const rate = (helpful: boolean) => {
    // An action, a subject, and optional: a number to sum up, and more attributes.
    analytics.captureEvent('rate', title, {
      value: helpful ? 1 : 0,
      attributes: { helpful },
    });
  };

  return (
    <Flex gap="2" role="group" aria-label={title}>
      <Button
        size="small"
        variant="secondary"
        iconStart={<RiThumbUpLine />}
        onPress={() => rate(true)}
      >
        Helpful
      </Button>
      <Button
        size="small"
        variant="secondary"
        iconStart={<RiThumbDownLine />}
        onPress={() => rate(false)}
      >
        Not helpful
      </Button>
    </Flex>
  );
}

/** Captures an event without the hook, the way code outside of a component has to. */
function RawEventButton() {
  const analyticsApi = useApi(coreApis.analytics);

  const capture = () => {
    // The API takes the complete event. Nobody adds a context, the caller writes it.
    analyticsApi.captureEvent({
      action: 'ping',
      subject: 'raw event',
      context: { pluginId: 'help', extensionId: 'page:help' },
    });
  };

  return (
    <Button size="small" variant="tertiary" onPress={capture}>
      Capture a raw event
    </Button>
  );
}

export function HelpArticles() {
  return (
    // An attribute for the events of everything inside, also of components from other packages.
    <AnalyticsContext attributes={{ section: 'guides' }}>
      <Flex direction="column" gap="3" align="start">
        {articles.map((article) => (
          <Card key={article.id}>
            <CardBody>
              {/* Contexts add up: the events of an article have `section` and `article`. */}
              <AnalyticsContext attributes={{ article: article.id }}>
                <Flex gap="4" align="center" justify="between">
                  <Text weight="bold">{article.title}</Text>
                  <RateButtons title={article.title} />
                </Flex>
              </AnalyticsContext>
            </CardBody>
          </Card>
        ))}
        <RawEventButton />
      </Flex>
    </AnalyticsContext>
  );
}
