import { Request, Response } from 'express';
import { TodoService } from './todo.service';
import { CreateTodoDto, UpdateTodoDto, IdParamDto, TodoQueryDto } from './todo.schema';
import { asyncHandler } from '../../utils/asyncHandler';
import { PaginatedResult } from './todo.types';
import { Todo } from '@prisma/client';

// Type guard para verificar si es resultado paginado
function isPaginatedResult<T>(result: T[] | PaginatedResult<T>): result is PaginatedResult<T> {
  return (result as PaginatedResult<T>).pagination !== undefined;
}

export class TodoController {
  constructor(private readonly service: TodoService) {}

  getAll = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const filters = req.query as TodoQueryDto;
    const result = await this.service.getAll(filters);
    
    if (isPaginatedResult<Todo>(result)) {
      res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } else {
      res.status(200).json({
        success: true,
        data: result,
      });
    }
  });

  getById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as IdParamDto;
    const todo = await this.service.getById(id);
    
    res.status(200).json({
      success: true,
      data: todo,
    });
  });

  create = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const data = req.body as CreateTodoDto;
    const todo = await this.service.create(data);
    
    res.status(201).json({
      success: true,
      data: todo,
    });
  });

  update = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as IdParamDto;
    const data = req.body as UpdateTodoDto;
    const todo = await this.service.update(id, data);
    
    res.status(200).json({
      success: true,
      data: todo,
    });
  });

  remove = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params as IdParamDto;
    await this.service.remove(id);
    
    res.status(204).send();
  });
}
