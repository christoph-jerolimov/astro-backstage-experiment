/** A page of the documentation of the shop API. */
export interface DocsPage {
  /** The path of the page in the documentation, empty for the first page. */
  path: string;
  title: string;
  sections: { heading?: string; paragraphs: string[] }[];
}

/** What TechDocs would build from the Markdown files next to the code of the shop API. */
export const pages: DocsPage[] = [
  {
    path: '',
    title: 'Shop API',
    sections: [
      {
        paragraphs: [
          'The shop API has the products, the carts and the orders of the shop. The website of the shop is its only client.',
        ],
      },
      {
        heading: 'Getting started',
        paragraphs: [
          'Clone the repository and start the service with its database. The API then listens on port 8080 and answers with the products of the test catalog.',
          'Every request needs a token. The website gets one when a customer signs in, for local development the service accepts the token of the test customer.',
        ],
      },
      {
        heading: 'Getting help',
        paragraphs: ['Ask team-backend in the channel of the shop backend.'],
      },
    ],
  },
  {
    path: 'deploy',
    title: 'Deployments',
    sections: [
      {
        paragraphs: [
          'Every change on the main branch is deployed to the test environment. A deployment to production starts with a tag.',
        ],
      },
      {
        heading: 'Rollbacks',
        paragraphs: [
          'Deploy the previous tag again. The database migrations are backwards compatible for one release.',
        ],
      },
    ],
  },
];
