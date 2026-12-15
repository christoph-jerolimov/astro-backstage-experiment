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

/** What an action gets: its input, a place for the files of the task, and the log. */
export interface ActionContext {
  input: JsonObject;
  /** The files of the task, by their path. All steps of a task share them. */
  workspace: Map<string, string>;
  /** Writes a line to the log of the step. An error in the log does not fail the step. */
  log: (message: string, level?: 'info' | 'error') => void;
}

/** An action that does something in the browser. What it returns is the output of its step. */
export type BrowserAction = (
  context: ActionContext,
) => JsonObject | void | Promise<JsonObject | void>;

/**
 * Stands in for the scaffolder backend. It knows the templates of an app, and it "runs" a
 * template right away. A step with an action that the API has runs it. Every other step
 * does nothing, and the log has the input that it would have got. The output of the task is
 * the output of the template.
 */
export class InMemoryScaffolderApi implements ScaffolderApi {
  private readonly runs = new Map<string, Run>();

  constructor(
    private readonly templates: TemplateEntity[],
    private readonly identityApi: IdentityApi,
    private readonly actions: { [id: string]: BrowserAction } = {},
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
    const workspace = new Map<string, string>();
    const outputs: JsonObject = {};
    context.steps = outputs;
    let failed = false;
    for (const step of steps) {
      // A step with a condition that is not true is left out.
      if (step.if !== undefined && !renderTemplate(step.if, context)) {
        log(`Skipping step ${step.name}`, step.id, 'skipped');
        continue;
      }
      log(`Beginning step ${step.name}`, step.id, 'processing');
      const input = renderTemplate(step.input ?? {}, context) as JsonObject;
      const action = this.actions[step.action];
      if (!action) {
        log(`info: ${step.action} would run with ${JSON.stringify(input)}`, step.id);
      } else {
        try {
          const output = await action({
            input,
            workspace,
            log: (message, level = 'info') => log(`${level}: ${message}`, step.id),
          });
          outputs[step.id] = { output: output ?? {} };
        } catch (error) {
          // As in the backend, a step that fails ends the task.
          log(`error: ${error instanceof Error ? error.message : error}`, step.id, 'failed');
          failed = true;
          break;
        }
      }
      log(`Finished step ${step.name}`, step.id, 'completed');
    }
    const status = failed ? 'failed' : 'completed';
    const output = failed
      ? {}
      : (renderTemplate(spec.output ?? {}, context) as { [name: string]: JsonValue });
    events.push({
      type: 'completion',
      id: events.length + 1,
      taskId,
      createdAt,
      body: {
        message: `Run completed with status: ${status}`,
        status,
        output: output as ScaffolderTaskOutput,
      } as LogEvent['body'],
    });

    this.runs.set(taskId, {
      events,
      task: {
        id: taskId,
        status,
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
