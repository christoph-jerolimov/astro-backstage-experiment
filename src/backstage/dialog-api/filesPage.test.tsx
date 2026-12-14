import { coreApis, type DialogApi, type DialogApiDialog } from '@backstage/frontend-plugin-api';
import { renderInTestApp } from '@backstage/frontend-test-utils';
import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FilesPage } from './filesPlugin';

/** A dialog API that shows nothing: every dialog is closed at once, with the given result. */
function answeringDialogApi(answer: unknown): DialogApi & { opened: number } {
  return {
    opened: 0,
    open<TResult>() {
      this.opened += 1;
      return {
        close() {},
        update() {},
        result: async () => answer as TResult,
      } satisfies DialogApiDialog<TResult>;
    },
  };
}

const fileNames = () => screen.getAllByRole('listitem').map((item) => item.textContent);

describe('the files page', () => {
  it('deletes a file when the dialog answers with true', async () => {
    const dialogApi = answeringDialogApi(true);
    renderInTestApp(<FilesPage />, { apis: [[coreApis.dialog, dialogApi]] });

    fireEvent.click(await screen.findByRole('button', { name: 'Delete ideas' }));

    expect(await screen.findByText('The result of the last dialog: true')).toBeTruthy();
    expect(dialogApi.opened).toBe(1);
    expect(fileNames()).toHaveLength(2);
    expect(screen.queryByRole('button', { name: 'Delete ideas' })).toBeNull();
  });

  it('keeps the file when the dialog answers with false', async () => {
    renderInTestApp(<FilesPage />, { apis: [[coreApis.dialog, answeringDialogApi(false)]] });

    fireEvent.click(await screen.findByRole('button', { name: 'Delete ideas' }));

    expect(await screen.findByText('The result of the last dialog: false')).toBeTruthy();
    expect(fileNames()).toHaveLength(3);
  });

  it('renames a file to the name that the dialog answers with', async () => {
    renderInTestApp(<FilesPage />, { apis: [[coreApis.dialog, answeringDialogApi('plans')]] });

    fireEvent.click(await screen.findByRole('button', { name: 'Rename ideas' }));

    expect(await screen.findByRole('button', { name: 'Rename plans' })).toBeTruthy();
  });
});
