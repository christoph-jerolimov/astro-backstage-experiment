import { ErrorApiForwarder } from '@backstage/core-app-api';
import type {
  ErrorApi,
  ErrorApiError,
  ErrorApiErrorContext,
  ToastApi,
} from '@backstage/frontend-plugin-api';

export interface ToastErrorApiOptions {
  toastApi: ToastApi;
  /** The title of every toast. The message of the error is the line below it. */
  title: string;
  /** The names of errors that are no news for the user, like the one of a cancelled request. */
  quietNames: string[];
}

/**
 * An error API that decides how the app shows an error: as a toast with a title that a
 * user understands. Everybody who listens still gets every error.
 */
export class ToastErrorApi implements ErrorApi {
  readonly #options: ToastErrorApiOptions;
  // Keeps the listeners of `error$()`, the default error API uses the same class.
  readonly #forwarder = new ErrorApiForwarder();

  constructor(options: ToastErrorApiOptions) {
    this.#options = options;
  }

  post(error: ErrorApiError, context?: ErrorApiErrorContext) {
    const quiet = this.#options.quietNames.includes(error.name);
    if (!context?.hidden && !quiet) {
      this.#options.toastApi.post({
        title: this.#options.title,
        description: error.message,
        status: 'danger',
      });
    }
    // A listener can't see who decided not to show the error: quiet errors are hidden ones.
    this.#forwarder.post(error, quiet ? { ...context, hidden: true } : context);
  }

  error$() {
    return this.#forwarder.error$();
  }
}
