import { mockApis } from '@backstage/frontend-test-utils';
import { describe, expect, it } from 'vitest';
import { startUpload, toMessage } from './toasts';

describe('toMessage', () => {
  it('leaves out what the form does not have', () => {
    expect(
      toMessage({
        title: 'Saved',
        description: '',
        status: 'success',
        seconds: 0,
        withLink: false,
      }),
    ).toEqual({ title: 'Saved', status: 'success' });
  });

  it('has the timeout in milliseconds, and the link', () => {
    expect(
      toMessage({
        title: 'Not saved',
        description: 'The name is taken.',
        status: 'danger',
        seconds: 5,
        withLink: true,
      }),
    ).toEqual({
      title: 'Not saved',
      description: 'The name is taken.',
      status: 'danger',
      timeout: 5000,
      links: [{ label: 'The documentation', href: 'https://backstage.io/docs' }],
    });
  });
});

describe('startUpload', () => {
  it('replaces the toast of the upload with the result', () => {
    // The mock keeps the toasts that are open. It shows nothing and starts no timers.
    const toastApi = mockApis.toast();

    const finish = startUpload(toastApi, 'report.pdf');
    expect(toastApi.getToasts()).toEqual([{ title: 'Uploading report.pdf', status: 'info' }]);

    finish();
    expect(toastApi.getToasts()).toEqual([{ title: 'report.pdf is uploaded', timeout: 5000 }]);
  });
});
