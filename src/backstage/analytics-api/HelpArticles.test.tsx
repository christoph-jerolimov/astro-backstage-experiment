import { coreApis } from '@backstage/frontend-plugin-api';
import { mockApis, renderInTestApp } from '@backstage/frontend-test-utils';
import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HelpArticles } from './HelpArticles';

describe('HelpArticles', () => {
  it('captures a rating with the article in the context', async () => {
    // A fake of the analytics API that keeps the events it gets.
    const analyticsApi = mockApis.analytics();
    renderInTestApp(<HelpArticles />, { apis: [[coreApis.analytics, analyticsApi]] });

    const article = await screen.findByRole('group', { name: 'Sign in with GitHub' });
    fireEvent.click(within(article).getByRole('button', { name: 'Helpful' }));

    // The test app captures a `navigate` event too, so the test looks for its own event.
    expect(analyticsApi.getEvents()).toContainEqual({
      action: 'rate',
      subject: 'Sign in with GitHub',
      value: 1,
      attributes: { helpful: true },
      // The extension that the test app renders the element in has the ID `test`.
      context: { pluginId: 'test', extensionId: 'test', section: 'guides', article: 'sign-in' },
    });
  });
});
