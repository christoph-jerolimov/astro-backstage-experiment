import type { AlertMessage, ToastApiMessage } from '@backstage/frontend-plugin-api';

/** How long the app shows a transient alert, in milliseconds. */
export const TRANSIENT_TIMEOUT = 5000;

/**
 * Turns a message for the alert API into the same message for the toast API. This is also
 * what the app does with an alert before it shows it.
 */
export function alertToToast(alert: AlertMessage): ToastApiMessage {
  return {
    title: alert.message,
    // The toast API has `danger` where the alert API has `error`. Both default to `success`.
    status: alert.severity === 'error' ? 'danger' : (alert.severity ?? 'success'),
    // A toast without a timeout stays, like a permanent alert.
    ...(alert.display === 'transient' && { timeout: TRANSIENT_TIMEOUT }),
  };
}
