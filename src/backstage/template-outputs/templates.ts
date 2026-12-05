import type { TemplateEntity } from '../scaffolder/templateEntity';

function template(name: string, title: string, description: string): TemplateEntity {
  return {
    apiVersion: 'scaffolder.backstage.io/v1beta3',
    kind: 'Template',
    metadata: { namespace: 'default', name, title, description },
    spec: {
      type: 'service',
      owner: 'group:default/team-backend',
      parameters: [
        {
          title: 'About it',
          required: ['name'],
          properties: { name: { title: 'Name', type: 'string', default: 'shop-orders' } },
        },
      ],
      steps: [{ id: 'repository', name: 'Create the repository', action: 'publish:github' }],
      output: {
        links: [
          { title: 'Repository', url: 'https://github.com/example/${{ parameters.name }}' },
          { title: 'Pipeline', url: 'https://ci.example.com/${{ parameters.name }}' },
        ],
        nextSteps: [
          'Clone the repository of ${{ parameters.name }}',
          'Add the service to the on-call schedule',
        ],
      },
    },
  };
}

/** What a real catalog reads from `template.yaml` files. Both templates have the same output. */
export const templates: TemplateEntity[] = [
  template('new-service', 'New service', 'A service with a repository and a pipeline.'),
  template('new-website', 'New website', 'A website with a preview for every change.'),
];
