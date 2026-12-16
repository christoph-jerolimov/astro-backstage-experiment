import { useApi } from '@backstage/frontend-plugin-api';
import type {
  Action,
  ScaffolderTask,
  TemplateParameterSchema,
} from '@backstage/plugin-scaffolder-common';
import { scaffolderApiRef } from '@backstage/plugin-scaffolder-react';
import { Box, Button, Flex, Text, TextField } from '@backstage/ui';
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { formFields } from './formFields';
import { TaskView } from './TaskView';
import { TEMPLATE_REF } from './template';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Flex direction="column" gap="2">
      <Text as="h2" variant="body-large" weight="bold">
        {title}
      </Text>
      {children}
    </Flex>
  );
}

/** Runs a template with the scaffolder API, without a component of the scaffolder plugin. */
export function RunnerPage() {
  const scaffolderApi = useApi(scaffolderApiRef);
  const [schema, setSchema] = useState<TemplateParameterSchema>();
  const [values, setValues] = useState<{ [name: string]: string }>({});
  const [taskId, setTaskId] = useState<string>();
  const [tasks, setTasks] = useState<ScaffolderTask[]>([]);
  const [actions, setActions] = useState<Action[]>([]);

  // The tasks of the user. `all` asks for the tasks of everybody.
  const loadTasks = useCallback(
    () =>
      scaffolderApi
        .listTasks({ filterByOwnership: 'owned' })
        .then((response) => setTasks(response.tasks)),
    [scaffolderApi],
  );

  useEffect(() => {
    // The form of a template: its title, and a JSON schema for every step.
    scaffolderApi.getTemplateParameterSchema(TEMPLATE_REF).then((parameterSchema) => {
      setSchema(parameterSchema);
      setValues(
        Object.fromEntries(formFields(parameterSchema).map((f) => [f.name, f.defaultValue])),
      );
    });
    // The actions that the steps of a template can use.
    scaffolderApi.listActions().then(setActions);
    loadTasks();
  }, [scaffolderApi, loadTasks]);

  const run = async (event: FormEvent) => {
    event.preventDefault();
    // Creates a task. The answer comes right away, the backend runs the task after it.
    const response = await scaffolderApi.scaffold({ templateRef: TEMPLATE_REF, values });
    setTaskId(response.taskId);
    await loadTasks();
  };

  return (
    <Box p="4">
      <Flex direction="column" gap="5">
        {schema && (
          <Section title={`getTemplateParameterSchema: ${schema.title}`}>
            <form onSubmit={run}>
              <Flex gap="3" align="end">
                {formFields(schema).map((field) => (
                  <TextField
                    key={field.name}
                    label={field.title}
                    size="small"
                    isRequired={field.required}
                    value={values[field.name] ?? ''}
                    onChange={(value) => setValues({ ...values, [field.name]: value })}
                  />
                ))}
                <Button type="submit" size="small" variant="primary">
                  Run the template
                </Button>
              </Flex>
            </form>
          </Section>
        )}
        {/* The key starts the view again for another task. */}
        {taskId && <TaskView key={taskId} taskId={taskId} />}
        <Section title="listTasks">
          {tasks.length === 0 && <Text as="p">No task yet.</Text>}
          <Flex direction="column" gap="1" role="list" aria-label="Tasks">
            {tasks.map((task) => (
              <Text key={task.id} as="p" role="listitem">
                {task.id}: {task.status}, {task.spec.templateInfo?.entityRef} with{' '}
                <code>{JSON.stringify(task.spec.parameters)}</code>
              </Text>
            ))}
          </Flex>
        </Section>
        <Section title="listActions">
          <Flex direction="column" gap="1" role="list" aria-label="Actions">
            {actions.map((action) => (
              <Text key={action.id} as="p" role="listitem">
                <code>{action.id}</code>: {action.description}
              </Text>
            ))}
          </Flex>
        </Section>
      </Flex>
    </Box>
  );
}
