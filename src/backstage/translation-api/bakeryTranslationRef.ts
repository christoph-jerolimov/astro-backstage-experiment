import { createTranslationRef } from '@backstage/frontend-plugin-api';

/** The messages of the page, in English. The keys of the groups are joined with a dot. */
export const bakeryTranslationRef = createTranslationRef({
  id: 'bakery',
  messages: {
    page: {
      title: 'Bakery',
      // A value: the code passes `name`.
      greeting: 'Good morning, {{name}}!',
      language: 'Language',
    },
    basket: {
      // A plural: the code asks for `basket.rolls` with a `count`, the language picks one.
      rolls_one: '{{count}} roll in the basket',
      rolls_other: '{{count}} rolls in the basket',
      // A format: the number is written the way the language writes money.
      total: 'That is {{total, currency(EUR)}}.',
      // A message in a message.
      empty: 'Nothing yet. $t(basket.hint)',
      hint: 'Press the plus.',
      // The code passes a React element as `link`.
      terms: 'Baked this morning, see {{link}}.',
      termsLink: 'our promise',
      add: 'One more',
      remove: 'One less',
    },
  },
  // The plugin brings a language of its own. Its messages are loaded when a user needs them.
  translations: {
    de: () => import('./bakeryMessages.de'),
  },
});

/** The messages of the receipt. No component uses them, only the code of `receipt.ts`. */
export const receiptTranslationRef = createTranslationRef({
  id: 'bakery-receipt',
  messages: {
    line_one: 'Receipt: {{count}} roll, paid.',
    line_other: 'Receipt: {{count}} rolls, paid.',
  },
  translations: {
    de: () => import('./receiptMessages.de'),
  },
});
