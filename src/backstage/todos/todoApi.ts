import { createApiRef } from '@backstage/frontend-plugin-api';

export interface Todo {
  id: number;
  title: string;
  done: boolean;
}

export interface TodoApi {
  /** Returns the same array until a todo is added or toggled. */
  getTodos(): Todo[];
  add(title: string): void;
  toggle(id: number): void;
  subscribe(listener: () => void): () => void;
}

export const todoApiRef = createApiRef<TodoApi>().with({ id: 'todos', pluginId: 'todos' });

/** Keeps the todos in memory, every app instance has its own list. */
export function createInMemoryTodoApi(initialTitles: string[] = []): TodoApi {
  let nextId = 1;
  let todos: Todo[] = initialTitles.map((title) => ({ id: nextId++, title, done: false }));
  const listeners = new Set<() => void>();

  const update = (next: Todo[]) => {
    todos = next;
    for (const listener of [...listeners]) {
      listener();
    }
  };

  return {
    getTodos: () => todos,
    add(title) {
      const trimmed = title.trim();
      if (trimmed) {
        update([...todos, { id: nextId++, title: trimmed, done: false }]);
      }
    },
    toggle(id) {
      update(todos.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo)));
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
