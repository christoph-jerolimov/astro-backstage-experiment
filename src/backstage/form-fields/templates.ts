import type { TemplateEntity } from '../scaffolder/templateEntity';

/** What a real catalog reads from a `template.yaml` file. */
export const templates: TemplateEntity[] = [
  {
    apiVersion: 'scaffolder.backstage.io/v1beta3',
    kind: 'Template',
    metadata: {
      namespace: 'default',
      name: 'new-service',
      title: 'New service',
      description: 'A service with a repository and a pipeline.',
      tags: ['java'],
    },
    spec: {
      type: 'service',
      owner: 'group:default/team-backend',
      parameters: [
        {
          title: 'About the service',
          required: ['name'],
          properties: {
            name: {
              title: 'Name',
              type: 'string',
              description: 'The name of the service and of its repository',
              // The name of the form field that renders this property, and options for it.
              'ui:field': 'ServiceName',
              'ui:options': { prefix: 'shop-' },
            },
            description: { title: 'Description', type: 'string' },
          },
        },
      ],
      steps: [
        {
          id: 'repository',
          name: 'Create the repository',
          action: 'publish:github',
          input: { repoUrl: 'github.com?owner=example&repo=${{ parameters.name }}' },
        },
      ],
      output: {
        links: [{ title: 'Repository', url: 'https://github.com/example/${{ parameters.name }}' }],
      },
    },
  },
];
