import { PrismaClient, Todo } from '@prisma/client';
import { CreateTodoInput, UpdateTodoInput, TodoFilters } from './todo.types';

export class TodoRepository {
  constructor(private readonly prisma: PrismaClient) {}

  private buildWhereClause(filters: TodoFilters): Record<string, unknown> {
    const { status, search } = filters;
    const where: Record<string, unknown> = {};

    if (status === 'pending') {
      where.completed = false;
    } else if (status === 'completed') {
      where.completed = true;
    }

    if (search) {
      where.title = {
        contains: search,
      };
    }

    return where;
  }

  async findAll(filters: TodoFilters): Promise<Todo[]> {
    const { orderBy = 'createdAt_desc', page, limit } = filters;
    const where = this.buildWhereClause(filters);

    // Construir orderBy
    const [field, direction] = orderBy.split('_') as ['createdAt', 'asc' | 'desc'];

    // Si hay paginación, calcular skip
    const skip = page && limit ? (page - 1) * limit : undefined;
    const take = limit;

    return this.prisma.todo.findMany({
      where,
      orderBy: {
        [field]: direction,
      },
      skip,
      take,
    });
  }

  async count(filters: TodoFilters): Promise<number> {
    const where = this.buildWhereClause(filters);
    return this.prisma.todo.count({ where });
  }

  async findById(id: string): Promise<Todo | null> {
    return this.prisma.todo.findUnique({
      where: { id },
    });
  }

  async create(data: CreateTodoInput): Promise<Todo> {
    return this.prisma.todo.create({
      data: {
        title: data.title,
        description: data.description,
      },
    });
  }

  async update(id: string, data: UpdateTodoInput): Promise<Todo | null> {
    try {
      return await this.prisma.todo.update({
        where: { id },
        data,
      });
    } catch {
      // Si el registro no existe, Prisma lanza un error
      return null;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.prisma.todo.delete({
        where: { id },
      });
      return true;
    } catch {
      return false;
    }
  }
}
