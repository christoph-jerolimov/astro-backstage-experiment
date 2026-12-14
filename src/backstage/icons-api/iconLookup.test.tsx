import { mockApis } from '@backstage/frontend-test-utils';
import { describe, expect, it } from 'vitest';
import { findIcon, searchIconKeys } from './iconLookup';

const web = <svg aria-label="web" />;
const docs = <svg aria-label="docs" />;

// The mock has the icons that a test gives it, and no others.
const iconsApi = mockApis.icons({ icons: { web, docs, 'kind:API': docs, nothing: null } });

describe('findIcon', () => {
  it('returns the icon of the first key that has one', () => {
    expect(findIcon(iconsApi, 'web', 'docs')).toEqual({ key: 'web', icon: web });
    expect(findIcon(iconsApi, 'pager', 'docs')).toEqual({ key: 'docs', icon: docs });
    expect(findIcon(iconsApi, undefined, 'docs')).toEqual({ key: 'docs', icon: docs });
    expect(findIcon(iconsApi, 'pager')).toBeUndefined();
    expect(findIcon(iconsApi)).toBeUndefined();
  });

  it('takes a key as it is written, and null as an icon', () => {
    expect(findIcon(iconsApi, 'Web')).toBeUndefined();
    expect(findIcon(iconsApi, 'nothing', 'docs')).toEqual({ key: 'nothing', icon: null });
  });
});

describe('searchIconKeys', () => {
  it('finds the keys with a text, in any case, and sorts them', () => {
    expect(searchIconKeys(iconsApi, '')).toEqual(['docs', 'kind:API', 'nothing', 'web']);
    expect(searchIconKeys(iconsApi, ' kind:api ')).toEqual(['kind:API']);
    expect(searchIconKeys(iconsApi, 'o')).toEqual(['docs', 'nothing']);
    expect(searchIconKeys(iconsApi, 'pager')).toEqual([]);
  });
});
