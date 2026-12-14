import type { ToastApi, ToastApiMessage } from '@backstage/frontend-plugin-api';

export const statuses = ['success', 'info', 'neutral', 'warning', 'danger'] as const;

export type Status = (typeof statuses)[number];

/** What the form of the page has. */
export interface ToastForm {
  title: string;
  description: string;
  status: Status;
  /** Seconds until the toast goes away, `0` for a toast that stays. */
  seconds: number;
  withLink: boolean;
}

/** Makes the message for the toast API from the values of the form. */
export function toMessage(form: ToastForm): ToastApiMessage {
  return {
    title: form.title,
    // Without a description the toast has one line.
    ...(form.description && { description: form.description }),
    status: form.status,
    // The timeout is in milliseconds. A toast without one stays until the user closes it.
    ...(form.seconds > 0 && { timeout: form.seconds * 1000 }),
    ...(form.withLink && {
      links: [{ label: 'The documentation', href: 'https://backstage.io/docs' }],
    }),
  };
}

/**
 * Posts a toast for an upload that runs, and returns a function for its end: it takes the
 * first toast away and posts the result.
 */
export function startUpload(toastApi: ToastApi, file: string): () => void {
  // No timeout: the toast stays as long as the upload runs.
  const uploading = toastApi.post({ title: `Uploading ${file}`, status: 'info' });
  return () => {
    // The answer of `post` closes this toast, and only this one.
    uploading.close();
    toastApi.post({ title: `${file} is uploaded`, timeout: 5000 });
  };
}
