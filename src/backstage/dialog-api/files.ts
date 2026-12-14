export interface File {
  name: string;
  /** The kind of the file, from the second step of the dialog for a new file. */
  kind: 'text' | 'table';
}

export const initialFiles: File[] = [
  { name: 'budget', kind: 'table' },
  { name: 'ideas', kind: 'text' },
  { name: 'minutes', kind: 'text' },
];

/** The name as a user means it. An empty name or the name of another file is not allowed. */
export function checkName(files: File[], input: string): { name?: string; problem?: string } {
  const name = input.trim();
  if (!name) return { problem: 'Enter a name.' };
  if (files.some((file) => file.name === name)) return { problem: `${name} exists already.` };
  return { name };
}

export const renameFile = (files: File[], from: string, to: string): File[] =>
  files.map((file) => (file.name === from ? { ...file, name: to } : file));

export const deleteFile = (files: File[], name: string): File[] =>
  files.filter((file) => file.name !== name);
