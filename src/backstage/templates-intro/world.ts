import { stringifyEntityRef } from '@backstage/catalog-model';
import type { MutableCatalog } from '../catalog/MutableCatalog';
import { parseCatalog } from '../portal/parseCatalog';
import { validateEntity } from '../portal/validateEntity';
import type { BrowserAction } from '../scaffolder/InMemoryScaffolderApi';
import { renderTemplate } from '../scaffolder/renderTemplate';

export interface Repository {
  /** The owner and the name, like `example/orders`. */
  slug: string;
  description: string;
  /** The files of the repository, by their path. */
  files: { path: string; content: string }[];
}

/**
 * The code hosting of a post: the repositories that templates have made. It has nothing at
 * the start, and it is gone when the post is closed.
 */
export class Repositories {
  #repositories: Repository[] = [];
  #listeners = new Set<() => void>();

  getAll = (): Repository[] => this.#repositories;

  subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  find(slug: string): Repository | undefined {
    return this.#repositories.find((repository) => repository.slug === slug);
  }

  create(repository: Repository) {
    if (this.find(repository.slug)) {
      throw new Error(`The repository ${repository.slug} already exists`);
    }
    this.#repositories = [...this.#repositories, repository];
    this.#listeners.forEach((listener) => listener());
  }
}

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

/**
 * The actions of the templates in a post. They have the names and the inputs of actions of
 * the scaffolder backend, and do in the browser what those do on servers.
 *
 * @param skeleton - the files that `fetch:template` copies, by their path
 */
export function browserActions(options: {
  skeleton: { [path: string]: string };
  repositories: Repositories;
  catalog: MutableCatalog;
}): { [id: string]: BrowserAction } {
  const { skeleton, repositories, catalog } = options;
  return {
    // Copies the files of the skeleton, and fills in the values.
    'fetch:template': ({ input, workspace, log }) => {
      for (const [path, content] of Object.entries(skeleton)) {
        workspace.set(path, text(renderTemplate(content, { values: input.values ?? {} })));
      }
      // The log of the scaffolder makes a link of everything that looks like an address, and
      // `README.md` does. So the log has no names of files.
      log(`Wrote ${workspace.size} files from ${text(input.url)}`);
    },

    'debug:log': ({ input, log }) => {
      log(text(input.message));
    },

    // Makes a repository with the files of the task.
    'publish:github': ({ input, workspace, log }) => {
      const url = new URL(`https://${text(input.repoUrl)}`);
      const slug = `${url.searchParams.get('owner')}/${url.searchParams.get('repo')}`;
      repositories.create({
        slug,
        description: text(input.description),
        files: [...workspace].map(([path, content]) => ({ path, content })),
      });
      log(`Created the repository ${slug} with ${workspace.size} files`);
      const remoteUrl = `https://${url.host}/${slug}`;
      return { remoteUrl, repoContentsUrl: `${remoteUrl}/blob/main` };
    },

    // Tells the catalog to read a file of a repository.
    'catalog:register': async ({ input, log }) => {
      const catalogInfoUrl = text(input.repoContentsUrl) + text(input.catalogInfoPath);
      const [, slug, path] = /^https:\/\/[^/]+\/([^/]+\/[^/]+)\/blob\/main\/(.+)$/.exec(
        catalogInfoUrl,
      ) ?? [undefined, '', ''];
      const file = repositories.find(slug)?.files.find((candidate) => candidate.path === path);
      if (!file) {
        throw new Error(`There is no file at ${catalogInfoUrl}`);
      }
      const entities = parseCatalog(file.content);
      for (const entity of entities) {
        await validateEntity(entity);
      }
      catalog.register(entities);
      const entityRef = stringifyEntityRef(entities[0]);
      // No address in the log: the log makes a link of it, and this one leads nowhere.
      log(`Registered ${entityRef} from ${path} of ${slug}`);
      return { entityRef, catalogInfoUrl };
    },
  };
}
