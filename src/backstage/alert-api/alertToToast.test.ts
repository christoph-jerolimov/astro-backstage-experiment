import { describe, expect, it } from 'vitest';
import { alertToToast } from './alertToToast';

describe('alertToToast', () => {
  it('turns the message into the title, and keeps three of the severities', () => {
    expect(alertToToast({ message: 'Saved', severity: 'info' })).toEqual({
      title: 'Saved',
      status: 'info',
    });
    expect(alertToToast({ message: 'Saved', severity: 'warning' }).status).toBe('warning');
    expect(alertToToast({ message: 'Saved', severity: 'success' }).status).toBe('success');
  });

  it('renames the severity error, and has the default of the alert API', () => {
    expect(alertToToast({ message: 'Failed', severity: 'error' }).status).toBe('danger');
    expect(alertToToast({ message: 'Saved' }).status).toBe('success');
  });

  it('gives only a transient alert a timeout', () => {
    expect(alertToToast({ message: 'Saved', display: 'transient' }).timeout).toBe(5000);
    expect(alertToToast({ message: 'Saved', display: 'permanent' })).not.toHaveProperty('timeout');
    expect(alertToToast({ message: 'Saved' })).not.toHaveProperty('timeout');
  });
});
