import { coreApis } from '@backstage/frontend-plugin-api';
import { mockApis, renderInTestApp } from '@backstage/frontend-test-utils';
import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LunchPage } from './LunchPage';

describe('LunchPage', () => {
  it('formats the price for the selected language', async () => {
    // An app language API in memory, with the languages of the test.
    const appLanguageApi = mockApis.appLanguage({
      availableLanguages: ['en', 'de'],
      defaultLanguage: 'de',
    });
    renderInTestApp(<LunchPage />, { apis: [[coreApis.appLanguage, appLanguageApi]] });

    // German has the comma, and the currency after the number.
    expect(await screen.findByText(/4,50\s€/)).toBeTruthy();

    fireEvent.click(screen.getByRole('radio', { name: 'Englisch' }));
    expect(await screen.findByText(/€4\.50/)).toBeTruthy();
    expect(appLanguageApi.getLanguage()).toEqual({ language: 'en' });
  });
});
