import type { ErrorApiError, ErrorApiErrorContext } from '@backstage/frontend-plugin-api';
import { mockApis } from '@backstage/frontend-test-utils';
import { describe, expect, it } from 'vitest';
import { ToastErrorApi } from './toastErrorApi';

function setup() {
  const toastApi = mockApis.toast();
  const errorApi = new ToastErrorApi({
    toastApi,
    title: 'Something went wrong',
    quietNames: ['AbortError'],
  });
  const heard: { error: ErrorApiError; context?: ErrorApiErrorContext }[] = [];
  const subscription = errorApi.error$().subscribe((posted) => heard.push(posted));
  return { toastApi, errorApi, heard, subscription };
}

const named = (name: string, message: string) => Object.assign(new Error(message), { name });

describe('ToastErrorApi', () => {
  it('shows an error as a toast with a title, and gives it to the listeners', () => {
    const { toastApi, errorApi, heard } = setup();
    const error = new Error('The export failed');

    errorApi.post(error);

    expect(toastApi.getToasts()).toEqual([
      { title: 'Something went wrong', description: 'The export failed', status: 'danger' },
    ]);
    expect(heard).toEqual([{ error, context: undefined }]);
  });

  it('shows no toast for a hidden error, the listeners still get it', () => {
    const { toastApi, errorApi, heard } = setup();

    errorApi.post(new Error('The export failed'), { hidden: true });

    expect(toastApi.getToasts()).toEqual([]);
    expect(heard.map(({ context }) => context)).toEqual([{ hidden: true }]);
  });

  it('hides the errors with a quiet name', () => {
    const { toastApi, errorApi, heard } = setup();

    errorApi.post(named('AbortError', 'The request was cancelled'));

    expect(toastApi.getToasts()).toEqual([]);
    expect(heard.map(({ error, context }) => [error.name, context])).toEqual([
      ['AbortError', { hidden: true }],
    ]);
  });

  it('does not keep errors for a listener that comes later, or that is gone', () => {
    const { errorApi, heard, subscription } = setup();
    errorApi.post(new Error('First'));

    const late: string[] = [];
    errorApi.error$().subscribe(({ error }) => late.push(error.message));
    subscription.unsubscribe();
    errorApi.post(new Error('Second'));

    expect(heard.map(({ error }) => error.message)).toEqual(['First']);
    expect(late).toEqual(['Second']);
  });
});
