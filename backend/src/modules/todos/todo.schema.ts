import { z } from 'zod';

// Schema para crear una tarea
export const createTodoSchema = z.object({
  title: z
    .string()
    .min(1, 'El título es requerido')
    .max(200, 'El título no puede exceder 200 caracteres'),
  description: z
    .string()
    .max(1000, 'La descripción no puede exceder 1000 caracteres')
    .optional(),
});

// Schema para actualizar una tarea
export const updateTodoSchema = z.object({
  title: z
    .string()
    .min(1, 'El título no puede estar vacío')
    .max(200, 'El título no puede exceder 200 caracteres')
    .optional(),
  description: z
    .string()
    .max(1000, 'La descripción no puede exceder 1000 caracteres')
    .optional(),
  completed: z.boolean().optional(),
});

// Schema para el parámetro ID
export const idParamSchema = z.object({
  id: z.string().min(1, 'El ID es requerido'),
});

// Schema para query params de GET /api/todos
export const todoQuerySchema = z.object({
  status: z.enum(['pending', 'completed']).optional(),
  search: z.string().optional(),
  orderBy: z.enum(['createdAt_asc', 'createdAt_desc']).optional(),
  page: z
    .string()
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().int().min(1, 'La página debe ser mayor a 0'))
    .optional(),
  limit: z
    .string()
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().int().min(1).max(100, 'El límite máximo es 100'))
    .optional(),
});

// Tipos inferidos de los schemas
export type CreateTodoDto = z.infer<typeof createTodoSchema>;
export type UpdateTodoDto = z.infer<typeof updateTodoSchema>;
export type IdParamDto = z.infer<typeof idParamSchema>;
export type TodoQueryDto = z.infer<typeof todoQuerySchema>;
