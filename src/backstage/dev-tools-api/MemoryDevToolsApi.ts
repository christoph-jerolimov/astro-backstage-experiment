import type { TaskApiTasksResponse } from '@backstage/plugin-devtools-common/alpha';
import * as data from './backendData';
import type { DevToolsApi } from './devToolsApi';

/**
 * A DevTools API without a backend. The client of the plugin asks the DevTools backend, and
 * the scheduler of every backend plugin. This one answers from memory.
 */
export class MemoryDevToolsApi implements DevToolsApi {
  // A copy, tasks change when they are triggered.
  private readonly tasks: typeof data.scheduledTasks = JSON.parse(
    JSON.stringify(data.scheduledTasks),
  );

  /** The clock of the backend. A fixed time by default, so that every run looks the same. */
  constructor(private readonly now = () => new Date('2026-12-01T10:02:00.000Z')) {}

  async getInfo() {
    return data.info;
  }

  async getConfig() {
    return data.config;
  }

  async getExternalDependencies() {
    return data.externalDependencies;
  }

  async getScheduledTasksByPlugin(plugin: string) {
    const scheduledTasks = this.tasks[plugin];
    // The real client asks the backend plugin, and fails when there is none.
    if (!scheduledTasks) throw new Error(`No backend plugin '${plugin}'`);
    // New objects: a consumer must not see later changes without asking again.
    return { scheduledTasks: scheduledTasks.map((task) => ({ ...task })) };
  }

  async triggerScheduledTask(plugin: string, taskId: string) {
    const task = this.find(plugin, taskId);
    if (task.taskState?.status === 'running') {
      throw new Error(`Task ${taskId} is currently running`);
    }
    const { lastRunError, lastRunEndedAt } = task.taskState ?? {};
    task.taskState = {
      status: 'running',
      startedAt: this.now().toISOString(),
      lastRunError,
      lastRunEndedAt,
    };
    task.workerState = { status: 'running' };
    return {};
  }

  async cancelScheduledTask(plugin: string, taskId: string) {
    const task = this.find(plugin, taskId);
    if (task.taskState?.status !== 'running') {
      throw new Error(`Task ${taskId} is not running`);
    }
    task.taskState = { status: 'idle', lastRunEndedAt: this.now().toISOString() };
    task.workerState = { status: 'idle' };
  }

  private find(plugin: string, taskId: string): TaskApiTasksResponse {
    const task = this.tasks[plugin]?.find((candidate) => candidate.taskId === taskId);
    if (!task) throw new Error(`Task ${taskId} not found`);
    return task;
  }
}
