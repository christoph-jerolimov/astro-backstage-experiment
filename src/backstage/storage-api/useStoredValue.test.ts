import { mockApis } from '@backstage/frontend-test-utils';
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useStoredValue } from './useStoredValue';

describe('useStoredValue', () => {
  it('has the value of the storage, and follows its changes', async () => {
    // An object in the data is a bucket, its keys are the keys of the bucket.
    const storageApi = mockApis.storage({ data: { reader: { name: 'Ada' } } });
    const bucket = storageApi.forBucket('reader');

    const { result } = renderHook(() => useStoredValue<string>(bucket, 'name'));
    expect(result.current).toEqual({ key: 'name', presence: 'present', value: 'Ada' });

    // Another place of the app asks for the bucket again, and changes the value.
    await act(() => storageApi.forBucket('reader').set('name', 'Grace'));
    expect(result.current.value).toBe('Grace');

    await act(() => bucket.remove('name'));
    expect(result.current).toEqual({ key: 'name', presence: 'absent', value: undefined });
  });

  it('keeps the keys of two buckets apart', async () => {
    const storageApi = mockApis.storage();
    const { result } = renderHook(() => useStoredValue(storageApi.forBucket('reader'), 'name'));

    await act(() => storageApi.forBucket('writer').set('name', 'Linus'));
    await act(() => storageApi.forBucket('reader').forBucket('stats').set('name', 'Ken'));
    expect(result.current.presence).toBe('absent');
  });
});
