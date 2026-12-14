import { describe, expect, it } from 'vitest';
import { formatEvent } from './formatEvent';

describe('formatEvent', () => {
  it('has the action, the subject and the value in the summary', () => {
    expect(
      formatEvent({
        action: 'rate',
        subject: 'Install the app',
        value: 0,
        attributes: { helpful: false },
        context: { pluginId: 'help', extensionId: 'page:help', article: 'install' },
      }),
    ).toEqual({
      summary: 'rate Install the app (0)',
      attributes: 'helpful=false',
      context: 'pluginId=help extensionId=page:help article=install',
    });
  });

  it('leaves out what an event does not have', () => {
    expect(
      formatEvent({
        action: 'navigate',
        subject: '/',
        context: { pluginId: 'help', extensionId: 'page:help', section: undefined },
      }),
    ).toEqual({
      summary: 'navigate /',
      attributes: '',
      context: 'pluginId=help extensionId=page:help',
    });
  });
});
