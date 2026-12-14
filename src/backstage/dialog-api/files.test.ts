import { describe, expect, it } from 'vitest';
import { checkName, deleteFile, initialFiles, renameFile } from './files';

describe('files', () => {
  it('accepts a new name without the spaces around it', () => {
    expect(checkName(initialFiles, '  plans ')).toEqual({ name: 'plans' });
  });

  it('refuses an empty name and the name of another file', () => {
    expect(checkName(initialFiles, '   ')).toEqual({ problem: 'Enter a name.' });
    expect(checkName(initialFiles, 'ideas')).toEqual({ problem: 'ideas exists already.' });
  });

  it('renames and deletes one file', () => {
    const renamed = renameFile(initialFiles, 'ideas', 'plans');
    expect(renamed.map((file) => file.name)).toEqual(['budget', 'plans', 'minutes']);
    expect(deleteFile(renamed, 'budget').map((file) => file.name)).toEqual(['plans', 'minutes']);
  });
});
