import { describe, expect, it, vi } from 'vitest';
import { MemoryStorage } from './MemoryStorage';

describe('MemoryStorage', () => {
  it('keeps a value until it is removed', async () => {
    const storage = new MemoryStorage();
    expect(storage.snapshot('layout')).toEqual({ key: 'layout', presence: 'absent' });

    await storage.set('layout', { columns: 2 });
    expect(storage.snapshot('layout')).toEqual({
      key: 'layout',
      presence: 'present',
      value: { columns: 2 },
    });

    await storage.remove('layout');
    expect(storage.snapshot('layout').presence).toBe('absent');
  });

  it('stores a copy of a value', async () => {
    const storage = new MemoryStorage();
    const value = { widgets: ['toolkit'] };
    await storage.set('layout', value);
    value.widgets.push('clock');

    expect(storage.snapshot('layout').value).toEqual({ widgets: ['toolkit'] });
  });

  it('has buckets with keys of their own, also below another bucket', async () => {
    const storage = new MemoryStorage();
    const home = storage.forBucket('home');
    await storage.set('key', 'root');
    await home.set('key', 'home');
    await home.forBucket('visits').set('key', 'visits');

    expect(storage.snapshot('key').value).toBe('root');
    expect(home.snapshot('key').value).toBe('home');
    // The same bucket again is the same place.
    expect(storage.forBucket('home').forBucket('visits').snapshot('key').value).toBe('visits');
  });

  it('tells the observers of a key about its changes, from every copy of the bucket', async () => {
    const storage = new MemoryStorage();
    const next = vi.fn();
    const other = vi.fn();
    const subscription = storage.forBucket('home').observe$('layout').subscribe(next);
    storage.forBucket('home').observe$('other').subscribe({ next: other });

    await storage.forBucket('home').set('layout', 1);
    await storage.forBucket('home').remove('layout');
    expect(next.mock.calls.map(([snapshot]) => snapshot)).toEqual([
      { key: 'layout', presence: 'present', value: 1 },
      { key: 'layout', presence: 'absent' },
    ]);
    expect(other).not.toHaveBeenCalled();

    subscription.unsubscribe();
    expect(subscription.closed).toBe(true);
    await storage.forBucket('home').set('layout', 2);
    expect(next).toHaveBeenCalledTimes(2);
  });

  it('lists the values of all buckets, and the list only changes with a value', async () => {
    const storage = new MemoryStorage();
    const listener = vi.fn();
    const unsubscribe = storage.subscribe(listener);
    const empty = storage.getEntries();
    expect(empty).toEqual([]);
    expect(storage.getEntries()).toBe(empty);

    await storage.set('theme', 'dark');
    await storage.forBucket('home').forBucket('page').set('layout', [1]);
    expect(storage.getEntries()).toEqual([
      { bucket: '', key: 'theme', value: 'dark' },
      { bucket: 'home/page', key: 'layout', value: [1] },
    ]);
    expect(storage.getEntries()).toBe(storage.getEntries());
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    await storage.set('theme', 'light');
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('removes all values at once, and tells the observers', async () => {
    const storage = new MemoryStorage();
    const next = vi.fn();
    await storage.forBucket('home').set('layout', 1);
    await storage.set('theme', 'dark');
    storage.forBucket('home').observe$('layout').subscribe(next);

    storage.forBucket('home').clear();

    expect(storage.getEntries()).toEqual([]);
    expect(next).toHaveBeenCalledWith({ key: 'layout', presence: 'absent' });
  });

  it('is empty for every new storage', async () => {
    await new MemoryStorage().set('layout', 1);

    expect(new MemoryStorage().snapshot('layout').presence).toBe('absent');
  });
});
