import { useApi } from '@backstage/frontend-plugin-api';
import type { LogEvent, ScaffolderTask } from '@backstage/plugin-scaffolder-common';
import { scaffolderApiRef } from '@backstage/plugin-scaffolder-react';
import { Flex, Link, Text } from '@backstage/ui';
import { useEffect, useState } from 'react';

/** Shows one task: what `getTask` returns for it, and the events of `streamLogs`. */
export function TaskView({ taskId }: { taskId: string }) {
  const scaffolderApi = useApi(scaffolderApiRef);
  const [task, setTask] = useState<ScaffolderTask>();
  const [events, setEvents] = useState<LogEvent[]>([]);

  useEffect(() => {
    // The task as it is now: its status, and its spec with the steps and the parameters.
    scaffolderApi.getTask(taskId).then(setTask);
  }, [scaffolderApi, taskId]);

  useEffect(() => {
    // The events of the task, one call for each: the ones so far, then the new ones.
    const subscription = scaffolderApi.streamLogs({ taskId }).subscribe({
      next: (event) => setEvents((earlier) => [...earlier, event]),
    });
    return () => subscription.unsubscribe();
  }, [scaffolderApi, taskId]);

  // The last event of a task has the type `completion`, and the output of the template.
  const completion = events.find((event) => event.type === 'completion');
  const output = (completion?.body as { output?: ScaffolderTask['spec']['output'] })?.output;
  const links = (output?.links ?? []) as { title?: string; url?: string }[];

  return (
    <Flex direction="column" gap="2">
      <Text as="h2" variant="body-large" weight="bold">
        getTask and streamLogs
      </Text>
      <Text as="p" role="status" aria-label="Task">
        {task ? `${task.id}: ${task.status}, ${task.spec.steps.length} steps` : 'Loading…'}
      </Text>
      <Flex direction="column" gap="1" role="list" aria-label="Log">
        {events.map((event) => (
          <Text key={event.id} as="p" role="listitem">
            <code>
              {event.id} {event.type} {event.body.stepId ?? ''} {event.body.message}
            </code>
          </Text>
        ))}
      </Flex>
      {links.map((link) => (
        <Text key={link.url} as="p">
          Output: <Link href={link.url}>{link.title}</Link>
        </Text>
      ))}
    </Flex>
  );
}
