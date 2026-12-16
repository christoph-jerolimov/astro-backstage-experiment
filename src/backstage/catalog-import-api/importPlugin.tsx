import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { catalogImportApiRef, type AnalyzeResult } from '@backstage/plugin-catalog-import';
import { Box, Button, Flex, Select, Text } from '@backstage/ui';
import { RiGitPullRequestLine } from '@remixicon/react';
import { useState } from 'react';
import { examples } from '../import-intro/importExamples';
import { describeAnalysis, fileContentOf } from './importSteps';

/** The addresses of the select: the examples of the code host, and one that it does not have. */
const addresses = [...examples.map((example) => example.url), 'https://git.example.com/nothing'];

interface PullRequestDraft {
  title: string;
  body: string;
  fileContent: string;
}

/** Calls the three methods of the catalog import API, one step after the other. */
function ImportApiPage() {
  const importApi = useApi(catalogImportApiRef);
  const [url, setUrl] = useState(addresses[0]);
  const [analysis, setAnalysis] = useState<AnalyzeResult>();
  const [draft, setDraft] = useState<PullRequestDraft>();
  const [opened, setOpened] = useState<{ link: string; location: string }>();
  const [error, setError] = useState<string>();

  /** Runs a step, and shows what the API throws. */
  const step = (run: () => Promise<void>) => async () => {
    setError(undefined);
    try {
      await run();
    } catch (thrown) {
      setError(String(thrown));
    }
  };

  const analyze = step(async () => {
    setAnalysis(undefined);
    setDraft(undefined);
    setOpened(undefined);
    setAnalysis(await importApi.analyzeUrl(url));
  });

  const prepare = step(async () => {
    if (analysis?.type !== 'repository') {
      return;
    }
    // The method is optional. An API without it has no pull requests.
    const texts = await importApi.preparePullRequest?.();
    if (!texts) {
      throw new Error('This catalog import API does not open pull requests.');
    }
    setDraft({ ...texts, fileContent: fileContentOf(analysis.generatedEntities, 'team-backend') });
  });

  const submit = step(async () => {
    if (analysis?.type !== 'repository' || !draft) {
      return;
    }
    setOpened(await importApi.submitPullRequest({ repositoryUrl: analysis.url, ...draft }));
  });

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex gap="3" align="end">
          <Select
            label="Address"
            size="small"
            options={addresses.map((value) => ({ value, label: value }))}
            value={url}
            onChange={(value) => setUrl(String(value))}
          />
          <Button size="small" variant="primary" onPress={analyze}>
            Analyze
          </Button>
        </Flex>
        {analysis && (
          <Flex direction="column" gap="2">
            <Text as="p" role="status" aria-label="Analysis">
              {describeAnalysis(analysis)}
            </Text>
            <pre aria-label="Result of analyzeUrl" style={{ margin: 0, overflowX: 'auto' }}>
              {JSON.stringify(analysis, null, 2)}
            </pre>
          </Flex>
        )}
        {analysis?.type === 'repository' && !draft && (
          <Flex>
            <Button size="small" onPress={prepare}>
              Prepare pull request
            </Button>
          </Flex>
        )}
        {draft && (
          <Flex direction="column" gap="2">
            <Text as="p" role="status" aria-label="Pull request">
              {draft.title}
            </Text>
            <pre aria-label="File of the pull request" style={{ margin: 0, overflowX: 'auto' }}>
              {draft.fileContent}
            </pre>
            {!opened && (
              <Flex>
                <Button size="small" onPress={submit}>
                  Open pull request
                </Button>
              </Flex>
            )}
          </Flex>
        )}
        {opened && (
          <Text as="p" role="status" aria-label="Opened pull request">
            Opened {opened.link}. After the merge, the file is at {opened.location}.
          </Text>
        )}
        {error && (
          <Text as="p" color="danger" role="alert">
            {error}
          </Text>
        )}
      </Flex>
    </Box>
  );
}

const importApiPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Import API',
    icon: <RiGitPullRequestLine />,
    routeRef: createRouteRef(),
    loader: async () => <ImportApiPage />,
  },
});

export const importApiPlugin = createFrontendPlugin({
  pluginId: 'import-api',
  extensions: [importApiPage],
});
