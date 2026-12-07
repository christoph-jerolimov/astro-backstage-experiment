/** The address of the code host of the company. It is not a real one. */
export const HOST = 'https://git.example.com';

/** The name of the file that the catalog looks for in a repository. */
export const CATALOG_FILE = 'catalog-info.yaml';

export interface PullRequest {
  number: number;
  /** The address of the repository. */
  repository: string;
  title: string;
  /** The content of the file that the pull request adds. */
  fileContent: string;
  merged: boolean;
}

export interface CodeHostState {
  /** The addresses of the files, with their content. */
  files: ReadonlyMap<string, string>;
  pullRequests: readonly PullRequest[];
}

/** The address of a repository of the shop. */
export function repositoryUrl(name: string): string {
  return `${HOST}/shop/${name}`;
}

/** The address of the `catalog-info.yaml` in the root of a repository, on its main branch. */
export function catalogFileUrl(repository: string): string {
  return `${repository}/blob/main/${CATALOG_FILE}`;
}

/**
 * A code host like GitHub, in the browser: repositories with files, and pull requests that
 * add a file when they are merged. The catalog and the import page of the post read from it.
 */
export class CodeHost {
  #repositories: Set<string>;
  #state: CodeHostState;
  #listeners = new Set<() => void>();

  /** The repositories by name, each with the content of its `catalog-info.yaml` if it has one. */
  constructor(repositories: Record<string, string | undefined>) {
    this.#repositories = new Set(Object.keys(repositories).map(repositoryUrl));
    this.#state = {
      files: new Map(
        Object.entries(repositories)
          .filter((entry): entry is [string, string] => entry[1] !== undefined)
          .map(([name, content]) => [catalogFileUrl(repositoryUrl(name)), content]),
      ),
      pullRequests: [],
    };
  }

  readonly subscribe = (listener: () => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  readonly getState = () => this.#state;

  #update(state: CodeHostState) {
    this.#state = state;
    this.#listeners.forEach((listener) => listener());
  }

  /** The content of a file, or `undefined` for an address without a file. */
  read(url: string): string | undefined {
    return this.#state.files.get(url);
  }

  /** The address without a slash at its end, if it is the address of a repository. */
  repositoryOf(url: string): string | undefined {
    const repository = url.replace(/\/+$/, '');
    return this.#repositories.has(repository) ? repository : undefined;
  }

  /** The addresses of the catalog files of a repository. */
  catalogFilesOf(repository: string): string[] {
    return [...this.#state.files.keys()].filter((url) => url.startsWith(`${repository}/`));
  }

  /** True while a pull request that adds this file waits for its merge. */
  isAwaited(url: string): boolean {
    return this.#state.pullRequests.some(
      (pullRequest) => !pullRequest.merged && catalogFileUrl(pullRequest.repository) === url,
    );
  }

  /** Opens a pull request that adds a `catalog-info.yaml` to a repository. */
  openPullRequest(options: { repository: string; title: string; fileContent: string }) {
    const repository = this.repositoryOf(options.repository);
    if (!repository) {
      throw new Error(`There is no repository ${options.repository}`);
    }
    const pullRequest: PullRequest = {
      number: this.#state.pullRequests.length + 1,
      repository,
      title: options.title,
      fileContent: options.fileContent,
      merged: false,
    };
    this.#update({
      ...this.#state,
      pullRequests: [...this.#state.pullRequests, pullRequest],
    });
    return {
      link: `${repository}/pull/${pullRequest.number}`,
      location: catalogFileUrl(repository),
    };
  }

  /** Merges a pull request: its file is in the repository after that. */
  merge(number: number) {
    const pullRequest = this.#state.pullRequests.find(
      (candidate) => candidate.number === number && !candidate.merged,
    );
    if (!pullRequest) {
      throw new Error(`There is no open pull request ${number}`);
    }
    this.#update({
      files: new Map([
        ...this.#state.files,
        [catalogFileUrl(pullRequest.repository), pullRequest.fileContent],
      ]),
      pullRequests: this.#state.pullRequests.map((candidate) =>
        candidate === pullRequest ? { ...candidate, merged: true } : candidate,
      ),
    });
  }
}
