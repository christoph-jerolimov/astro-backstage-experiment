import { describe, expect, it } from 'vitest';
import * as data from './backendData';
import { MemoryDevToolsApi } from './MemoryDevToolsApi';

const now = () => new Date('2026-12-01T12:00:00.000Z');

describe('MemoryDevToolsApi', () => {
  it('answers the questions about the backend from memory', async () => {
    const api = new MemoryDevToolsApi(now);

    expect((await api.getInfo()).backstageVersion).toBe('1.52.0');
    expect(await api.getConfig()).toBe(data.config);
    expect((await api.getExternalDependencies()).map((dependency) => dependency.status)).toEqual([
      'Healthy',
      'Unhealthy',
    ]);
    const { scheduledTasks } = await api.getScheduledTasksByPlugin('catalog');
    expect(scheduledTasks.map((task) => task.taskId)).toEqual([
      'refresh-locations',
      'import-users',
    ]);
    await expect(api.getScheduledTasksByPlugin('search')).rejects.toThrow(
      "No backend plugin 'search'",
    );
  });

  it('runs and cancels a task, and keeps the data of other instances as it is', async () => {
    const api = new MemoryDevToolsApi(now);
    const state = async () =>
      (await api.getScheduledTasksByPlugin('catalog')).scheduledTasks[1].taskState;

    await api.triggerScheduledTask('catalog', 'import-users');
    expect(await state()).toEqual({
      status: 'running',
      startedAt: '2026-12-01T12:00:00.000Z',
      lastRunEndedAt: '2026-12-01T10:00:45.000Z',
      lastRunError: 'The LDAP server did not answer',
    });
    await expect(api.triggerScheduledTask('catalog', 'import-users')).rejects.toThrow(
      'Task import-users is currently running',
    );

    await api.cancelScheduledTask('catalog', 'import-users');
    expect(await state()).toEqual({ status: 'idle', lastRunEndedAt: '2026-12-01T12:00:00.000Z' });
    await expect(api.cancelScheduledTask('catalog', 'import-users')).rejects.toThrow(
      'Task import-users is not running',
    );
    await expect(api.triggerScheduledTask('catalog', 'unknown')).rejects.toThrow(
      'Task unknown not found',
    );

    expect(data.scheduledTasks.catalog[1].taskState?.status).toBe('idle');
    const other = await new MemoryDevToolsApi().getScheduledTasksByPlugin('catalog');
    expect(other.scheduledTasks[1].taskState?.lastRunError).toBe('The LDAP server did not answer');
  });
});
