import { stringifyEntityRef } from '@backstage/catalog-model';
import type { IdentityApi } from '@backstage/frontend-plugin-api';
import type {
  LogEvent,
  ScaffolderApi,
  ScaffolderScaffoldOptions,
  ScaffolderTask,
  ScaffolderTaskOutput,
} from '@backstage/plugin-scaffolder-common';
import type { JsonObject, JsonValue, Observable } from '@backstage/types';
import { renderTemplate } from './renderTemplate';
import type { TemplateEntity } from './templateEntity';

interface Run {
  task: ScaffolderTask;
  events: LogEvent[];
}

const notInThisBlog = () => Promise.reject(new Error('Not available without a backend'));

/**
 * Stands in for the scaffolder backend. It knows the templates of an app, and it "runs" a
 * template right away: no step does anything, the log has the input that every step would
 * have got, and the output of the task is the output of the template.
 */
export class InMemoryScaffolderApi implements ScaffolderApi {
  private readonly runs = new Map<string, Run>();

  constructor(
    private readonly templates: TemplateEntity[],
    private readonly identityApi: IdentityApi,
  ) {}

  private template(templateRef: string): TemplateEntity {
    const template = this.templates.find((entity) => stringifyEntityRef(entity) === templateRef);
    if (!template) throw new Error(`There is no template ${templateRef}`);
    return template;
  }

  async getTemplateParameterSchema(templateRef: string) {
    const { metadata, spec } = this.template(templateRef);
    return {
      title: metadata.title ?? metadata.name,
      description: metadata.description,
      // Every entry of the parameters is a step of the form.
      steps: [spec.parameters ?? []].flat().map((schema) => ({
        title: String(schema.title ?? 'Please enter the following information'),
        description: schema.description as string | undefined,
        schema,
      })),
      formDecorators: spec.formDecorators,
    };
  }

  async scaffold({ templateRef, values, secrets = {} }: ScaffolderScaffoldOptions) {
    const { spec } = this.template(templateRef);
    const { userEntityRef } = await this.identityApi.getBackstageIdentity();
    const taskId = `task-${this.runs.size + 1}`;
    const createdAt = new Date().toISOString();
    const context: JsonObject = {
      parameters: values,
      user: { ref: userEntityRef },
      // The backend never writes a secret to the log.
      secrets: Object.fromEntries(Object.keys(secrets).map((name) => [name, '***'])),
    };

    const events: LogEvent[] = [];
    const log = (message: string, stepId: string, status?: LogEvent['body']['status']) =>
      events.push({
        type: 'log',
        id: events.length + 1,
        taskId,
        createdAt,
        body: { message, stepId, status },
      });
    const steps = spec.steps.map((step, index) => ({
      ...step,
      id: step.id ?? `step-${index + 1}`,
      name: step.name ?? step.action,
    }));
    for (const step of steps) {
      log(`Beginning step ${step.name}`, step.id, 'processing');
      const input = renderTemplate(step.input ?? {}, context);
      log(`info: ${step.action} would run with ${JSON.stringify(input)}`, step.id);
      log(`Finished step ${step.name}`, step.id, 'completed');
    }
    const output = renderTemplate(spec.output ?? {}, context) as { [name: string]: JsonValue };
    events.push({
      type: 'completion',
      id: events.length + 1,
      taskId,
      createdAt,
      body: {
        message: 'Run completed with status: completed',
        status: 'completed',
        output: output as ScaffolderTaskOutput,
      } as LogEvent['body'],
    });

    this.runs.set(taskId, {
      events,
      task: {
        id: taskId,
        status: 'completed',
        createdAt,
        lastHeartbeatAt: createdAt,
        spec: {
          apiVersion: 'scaffolder.backstage.io/v1beta3',
          parameters: values,
          steps,
          output,
          templateInfo: { entityRef: templateRef },
          user: { ref: userEntityRef },
        },
      },
    });
    return { taskId };
  }

  async getTask(taskId: string) {
    const run = this.runs.get(taskId);
    if (!run) throw new Error(`There is no task ${taskId}`);
    return run.task;
  }

  streamLogs({ taskId, after = 0 }: { taskId: string; after?: number }): Observable<LogEvent> {
    const events = this.runs.get(taskId)?.events ?? [];
    return {
      [Symbol.observable]() {
        return this;
      },
      subscribe(observerOrNext?: unknown) {
        const next =
          typeof observerOrNext === 'function'
            ? (observerOrNext as (event: LogEvent) => void)
            : (observerOrNext as { next?: (event: LogEvent) => void })?.next;
        let closed = false;
        // The task is done when it is created, a subscriber gets all of its events at once.
        queueMicrotask(() => {
          for (const event of events) {
            if (!closed && event.id > after) next?.call(observerOrNext, event);
          }
        });
        return {
          unsubscribe: () => {
            closed = true;
          },
          get closed() {
            return closed;
          },
        };
      },
    };
  }

  async listTasks() {
    const tasks = [...this.runs.values()].map((run) => run.task);
    return { tasks, totalTasks: tasks.length };
  }

  async cancelTask() {
    return {};
  }

  async getIntegrationsList() {
    return { integrations: [] };
  }

  async listActions() {
    return [];
  }

  async listTemplatingExtensions() {
    return { filters: {}, globals: { functions: {}, values: {} } };
  }

  async autocomplete() {
    return { results: [] };
  }

  retry = notInThisBlog;
  dryRun = notInThisBlog;
}
