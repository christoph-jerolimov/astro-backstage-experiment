import {
  ApiBlueprint,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Checkbox, Flex, Text, TextField } from '@backstage/ui';
import { RiBarChartLine, RiCheckboxLine } from '@remixicon/react';
import { useState, useSyncExternalStore, type FormEvent } from 'react';
import { createInMemoryTodoApi, todoApiRef, type Todo } from './todoApi';

function useTodos(): Todo[] {
  const todoApi = useApi(todoApiRef);
  return useSyncExternalStore(todoApi.subscribe, todoApi.getTodos);
}

function TodosPage() {
  const todoApi = useApi(todoApiRef);
  const todos = useTodos();
  const [title, setTitle] = useState('');

  const addTodo = (event: FormEvent) => {
    event.preventDefault();
    todoApi.add(title);
    setTitle('');
  };

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex direction="column" gap="2" role="list" aria-label="Todos">
          {todos.map((todo) => (
            <div key={todo.id} role="listitem">
              <Checkbox isSelected={todo.done} onChange={() => todoApi.toggle(todo.id)}>
                {todo.title}
              </Checkbox>
            </div>
          ))}
        </Flex>
        <form onSubmit={addTodo}>
          <Flex gap="2" align="end">
            <TextField label="New todo" size="small" value={title} onChange={setTitle} />
            <Button type="submit" size="small" variant="primary">
              Add
            </Button>
          </Flex>
        </form>
      </Flex>
    </Box>
  );
}

function SummaryPage() {
  const todos = useTodos();
  const done = todos.filter((todo) => todo.done).length;
  return (
    <Box p="4">
      <Text as="p" variant="title-small" role="status">
        {done} of {todos.length} todos are done.
      </Text>
    </Box>
  );
}

/**
 * The todos live in a utility API, not in the state of a page. They survive the navigation
 * between the pages of the app, and both pages show the same list.
 */
const todoApi = ApiBlueprint.make({
  params: (defineParams) =>
    defineParams({
      api: todoApiRef,
      deps: {},
      factory: () => createInMemoryTodoApi(['Write a blog post', 'Embed a Backstage app']),
    }),
});

const todosPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Todos',
    icon: <RiCheckboxLine />,
    routeRef: createRouteRef(),
    loader: async () => <TodosPage />,
  },
});

const summaryPage = PageBlueprint.make({
  name: 'summary',
  params: {
    path: '/summary',
    title: 'Summary',
    icon: <RiBarChartLine />,
    routeRef: createRouteRef(),
    loader: async () => <SummaryPage />,
  },
});

export const todosPlugin = createFrontendPlugin({
  pluginId: 'todos',
  extensions: [todoApi, todosPage, summaryPage],
});
