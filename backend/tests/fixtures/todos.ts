import { Todo } from '@prisma/client';

export const mockTodo: Todo = {
  id: 'cltest123abc',
  title: 'Tarea de prueba',
  description: 'Descripción de la tarea de prueba',
  completed: false,
  createdAt: new Date('2026-07-07T10:00:00.000Z'),
  updatedAt: new Date('2026-07-07T10:00:00.000Z'),
};

export const mockCompletedTodo: Todo = {
  id: 'cltest456def',
  title: 'Tarea completada',
  description: 'Esta tarea ya fue completada',
  completed: true,
  createdAt: new Date('2026-07-06T08:00:00.000Z'),
  updatedAt: new Date('2026-07-07T12:00:00.000Z'),
};

export const mockTodoWithoutDescription: Todo = {
  id: 'cltest789ghi',
  title: 'Tarea sin descripción',
  description: null,
  completed: false,
  createdAt: new Date('2026-07-05T15:00:00.000Z'),
  updatedAt: new Date('2026-07-05T15:00:00.000Z'),
};

export const mockTodos: Todo[] = [
  mockTodo,
  mockCompletedTodo,
  mockTodoWithoutDescription,
];

export const createTodoInput = {
  title: 'Nueva tarea',
  description: 'Descripción de la nueva tarea',
};

export const createTodoInputWithoutDescription = {
  title: 'Tarea solo con título',
};

export const updateTodoInput = {
  title: 'Título actualizado',
  description: 'Descripción actualizada',
  completed: true,
};

export const partialUpdateInput = {
  completed: true,
};
