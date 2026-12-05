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
            name: { title: 'Name', type: 'string', default: 'shop-orders' },
          },
        },
      ],
      // The decorators that run for this template, and their input.
      formDecorators: [{ id: 'requested-by', input: { parameter: 'requestedBy' } }],
      steps: [
        {
          id: 'repository',
          name: 'Create the repository',
          action: 'publish:github',
          input: {
            repoUrl: 'github.com?owner=example&repo=${{ parameters.name }}',
            description: 'Requested by ${{ parameters.requestedBy }}',
            token: '${{ secrets.USER_TOKEN }}',
          },
        },
      ],
      output: {
        text: [{ title: 'Request', content: 'Requested by ${{ parameters.requestedBy }}' }],
      },
    },
  },
];
