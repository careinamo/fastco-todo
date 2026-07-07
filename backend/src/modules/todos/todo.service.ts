import { Todo } from '@prisma/client';
import { TodoRepository } from './todo.repository';
import { CreateTodoInput, UpdateTodoInput, TodoFilters, PaginatedResult, PaginationMeta } from './todo.types';
import { AppError } from '../../utils/AppError';

export class TodoService {
  constructor(private readonly repository: TodoRepository) {}

  async getAll(filters: TodoFilters): Promise<Todo[] | PaginatedResult<Todo>> {
    const { page, limit } = filters;
    
    // Si no hay paginación, devolver array simple (retrocompatible)
    if (!page && !limit) {
      return this.repository.findAll(filters);
    }

    // Si solo hay limit sin page, asumir page 1
    const currentPage = page || 1;
    const currentLimit = limit || 10;
    
    const filtersWithPagination = { ...filters, page: currentPage, limit: currentLimit };

    // Ejecutar ambas queries en paralelo
    const [data, total] = await Promise.all([
      this.repository.findAll(filtersWithPagination),
      this.repository.count(filters),
    ]);

    const totalPages = Math.ceil(total / currentLimit);

    const pagination: PaginationMeta = {
      total,
      page: currentPage,
      limit: currentLimit,
      totalPages,
      hasNext: currentPage < totalPages,
      hasPrev: currentPage > 1,
    };

    return { data, pagination };
  }

  async getById(id: string): Promise<Todo> {
    const todo = await this.repository.findById(id);
    
    if (!todo) {
      throw new AppError('Tarea no encontrada', 404);
    }
    
    return todo;
  }

  async create(data: CreateTodoInput): Promise<Todo> {
    return this.repository.create(data);
  }

  async update(id: string, data: UpdateTodoInput): Promise<Todo> {
    // Primero verificar que existe
    const existing = await this.repository.findById(id);
    
    if (!existing) {
      throw new AppError('Tarea no encontrada', 404);
    }
    
    const updated = await this.repository.update(id, data);
    
    if (!updated) {
      throw new AppError('Error al actualizar la tarea', 500);
    }
    
    return updated;
  }

  async remove(id: string): Promise<void> {
    // Primero verificar que existe
    const existing = await this.repository.findById(id);
    
    if (!existing) {
      throw new AppError('Tarea no encontrada', 404);
    }
    
    const deleted = await this.repository.delete(id);
    
    if (!deleted) {
      throw new AppError('Error al eliminar la tarea', 500);
    }
  }
}
