import { describe, expect, it } from 'vitest';
import { entities } from '../catalog/entities';
import { toMarkdownRow, toMarkdownRows } from './markdownTable';

describe('markdown export', () => {
  it('writes a row of a table', () => {
    expect(toMarkdownRow(['Title', 'Type'])).toBe('| Title | Type |\n');
  });

  it('writes the values at the paths of the columns', () => {
    const columns = [
      { entityFilterKey: 'metadata.title', title: 'Title' },
      { entityFilterKey: 'spec.lifecycle' },
      { entityFilterKey: 'spec.system' },
    ];

    expect(toMarkdownRows(entities.slice(0, 2), columns)).toBe(
      '| Shop frontend | production |  |\n| Shop API | production |  |\n',
    );
  });

  it('escapes the separator of the cells', () => {
    const entity = { ...entities[0], metadata: { name: 'a', title: 'A | B' } };

    expect(toMarkdownRows([entity], [{ entityFilterKey: 'metadata.title' }])).toBe('| A \\| B |\n');
  });
});
