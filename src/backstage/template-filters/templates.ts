import type { TemplateEntity } from '../scaffolder/templateEntity';

function template(
  name: string,
  title: string,
  description: string,
  tags: string[],
): TemplateEntity {
  return {
    apiVersion: 'scaffolder.backstage.io/v1beta3',
    kind: 'Template',
    metadata: { namespace: 'default', name, title, description, tags },
    spec: {
      type: 'service',
      owner: 'group:default/team-backend',
      parameters: [
        {
          title: 'About it',
          required: ['name'],
          properties: { name: { title: 'Name', type: 'string' } },
        },
      ],
      steps: [{ id: 'repository', name: 'Create the repository', action: 'publish:github' }],
    },
  };
}

/** What a real catalog reads from `template.yaml` files. */
export const templates: TemplateEntity[] = [
  template('new-service', 'New service', 'A service with a repository and a pipeline.', ['java']),
  template('new-website', 'New website', 'A website with a preview for every change.', ['react']),
  template('new-worker', 'New worker', 'A worker on the new runtime. Expect changes.', [
    'java',
    'experimental',
  ]),
];
