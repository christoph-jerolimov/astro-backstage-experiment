import type { TranslationApi, TranslationSnapshot } from '@backstage/frontend-plugin-api';
import { mockApis } from '@backstage/frontend-test-utils';
import { describe, expect, it } from 'vitest';
import { receiptNow, receiptWhenReady } from './receipt';

type Messages = { [key: string]: string };

/** A translation API whose messages are not loaded until somebody subscribes. */
function slowTranslationApi(): TranslationApi {
  let ready = false;
  const snapshot = (): TranslationSnapshot<Messages> => ({
    ready,
    t: ((_key: string, options: { count: number }) =>
      ready ? `Quittung: ${options.count}` : `Receipt: ${options.count}`) as never,
  });
  return {
    getTranslation: () => snapshot() as never,
    translation$: () =>
      ({
        subscribe(observer: { next(value: TranslationSnapshot<Messages>): void }) {
          let closed = false;
          Promise.resolve().then(() => {
            ready = true;
            if (!closed) observer.next(snapshot());
          });
          return { unsubscribe: () => (closed = true) };
        },
      }) as never,
  };
}

describe('the receipt', () => {
  it('has the default messages with the mock of the test utils', async () => {
    // The mock has the messages of the translation ref, and is always ready.
    const translationApi = mockApis.translation();

    expect(receiptNow(translationApi, 1)).toEqual({ text: 'Receipt: 1 roll, paid.', ready: true });
    await expect(receiptWhenReady(translationApi, 3)).resolves.toEqual({
      text: 'Receipt: 3 rolls, paid.',
      ready: true,
    });
  });

  it('waits for the messages of the language', async () => {
    const translationApi = slowTranslationApi();

    expect(receiptNow(translationApi, 2)).toEqual({ text: 'Receipt: 2', ready: false });
    await expect(receiptWhenReady(translationApi, 2)).resolves.toEqual({
      text: 'Quittung: 2',
      ready: true,
    });
  });
});
