import type { TranslationApi } from '@backstage/frontend-plugin-api';
import { receiptTranslationRef } from './bakeryTranslationRef';

export interface Receipt {
  text: string;
  /** If the messages of the language of the user were loaded when the text was made. */
  ready: boolean;
}

/**
 * The receipt with the messages that the API has right now. For a language whose messages
 * are not loaded yet, that is the English text.
 */
export function receiptNow(translationApi: TranslationApi, count: number): Receipt {
  const { t, ready } = translationApi.getTranslation(receiptTranslationRef);
  return { text: t('line', { count }), ready };
}

/** The receipt in the language of the user. Waits for the messages when it has to. */
export function receiptWhenReady(translationApi: TranslationApi, count: number): Promise<Receipt> {
  const now = receiptNow(translationApi, count);
  if (now.ready) {
    return Promise.resolve(now);
  }
  return new Promise((resolve, reject) => {
    // A subscription makes the API load the messages. The observable only has snapshots
    // that are ready.
    const subscription = translationApi.translation$(receiptTranslationRef).subscribe({
      next({ t, ready }) {
        subscription.unsubscribe();
        resolve({ text: t('line', { count }), ready });
      },
      error: reject,
    });
  });
}
