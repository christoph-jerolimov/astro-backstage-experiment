import { describe, expect, it, vi } from 'vitest';
import { createInMemoryTodoApi } from './todoApi';

describe('createInMemoryTodoApi', () => {
  it('starts with the initial todos', () => {
    const todoApi = createInMemoryTodoApi(['First', 'Second']);

    expect(todoApi.getTodos()).toEqual([
      { id: 1, title: 'First', done: false },
      { id: 2, title: 'Second', done: false },
    ]);
  });

  it('adds trimmed todos and ignores empty titles', () => {
    const todoApi = createInMemoryTodoApi();

    todoApi.add('  First  ');
    todoApi.add('   ');

    expect(todoApi.getTodos()).toEqual([{ id: 1, title: 'First', done: false }]);
  });

  it('toggles a todo', () => {
    const todoApi = createInMemoryTodoApi(['First', 'Second']);

    todoApi.toggle(2);
    expect(todoApi.getTodos().map((todo) => todo.done)).toEqual([false, true]);

    todoApi.toggle(2);
    expect(todoApi.getTodos().map((todo) => todo.done)).toEqual([false, false]);
  });

  it('returns a new array after a change and notifies the subscribers', () => {
    const todoApi = createInMemoryTodoApi(['First']);
    const before = todoApi.getTodos();
    const listener = vi.fn();
    const unsubscribe = todoApi.subscribe(listener);

    expect(todoApi.getTodos()).toBe(before);
    todoApi.toggle(1);
    expect(todoApi.getTodos()).not.toBe(before);
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    todoApi.add('Second');
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
