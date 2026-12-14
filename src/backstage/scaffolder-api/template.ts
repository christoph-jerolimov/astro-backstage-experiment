import type { TemplateEntity } from '../scaffolder/templateEntity';

/** The entity ref of the template, the way the scaffolder API names a template. */
export const TEMPLATE_REF = 'template:default/new-service';

/** What a real catalog reads from a `template.yaml` file. */
export const template: TemplateEntity = {
  apiVersion: 'scaffolder.backstage.io/v1beta3',
  kind: 'Template',
  metadata: {
    namespace: 'default',
    name: 'new-service',
    title: 'New service',
    description: 'A service with a repository.',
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
          owner: { title: 'Owner', type: 'string', default: 'team-backend' },
        },
      },
    ],
    steps: [
      {
        id: 'reserve',
        name: 'Reserve the name',
        action: 'shop:reserve-name',
        input: { name: '${{ parameters.name }}' },
      },
      {
        id: 'hello',
        name: 'Say hello',
        action: 'debug:log',
        input: { message: 'Hello ${{ parameters.name }} of ${{ parameters.owner }}' },
      },
      {
        id: 'publish',
        name: 'Create the repository',
        action: 'publish:github',
        input: { repoUrl: 'github.com?owner=example&repo=${{ parameters.name }}' },
      },
    ],
    output: {
      links: [{ title: 'Repository', url: 'https://github.com/example/${{ parameters.name }}' }],
    },
  },
};
