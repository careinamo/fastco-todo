import { TodoService } from './todo.service';
import { TodoRepository } from './todo.repository';
import { AppError } from '../../utils/AppError';
import {
  mockTodo,
  mockTodos,
  createTodoInput,
  updateTodoInput,
} from '../../../tests/fixtures/todos';

// Mock del repositorio
const mockRepository = {
  findAll: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  count: jest.fn(),
};

describe('TodoService', () => {
  let service: TodoService;

  beforeEach(() => {
    // Limpiar todos los mocks antes de cada test
    jest.clearAllMocks();
    // Crear nueva instancia del servicio con el mock del repositorio
    service = new TodoService(mockRepository as unknown as TodoRepository);
  });

  describe('getAll', () => {
    it('debe retornar todas las tareas', async () => {
      mockRepository.findAll.mockResolvedValue(mockTodos);

      const result = await service.getAll({});

      expect(result).toEqual(mockTodos);
      expect(mockRepository.findAll).toHaveBeenCalledWith({});
      expect(mockRepository.findAll).toHaveBeenCalledTimes(1);
    });

    it('debe pasar los filtros al repositorio', async () => {
      const filters = { status: 'pending' as const, search: 'test' };
      mockRepository.findAll.mockResolvedValue([mockTodo]);

      const result = await service.getAll(filters);

      expect(result).toEqual([mockTodo]);
      expect(mockRepository.findAll).toHaveBeenCalledWith(filters);
    });

    it('debe retornar array vacío si no hay tareas', async () => {
      mockRepository.findAll.mockResolvedValue([]);

      const result = await service.getAll({});

      expect(result).toEqual([]);
    });

    it('debe retornar resultado paginado cuando se pasa page y limit', async () => {
      mockRepository.findAll.mockResolvedValue(mockTodos.slice(0, 2));
      mockRepository.count.mockResolvedValue(5);

      const result = await service.getAll({ page: 1, limit: 2 });

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('pagination');
      expect((result as { pagination: { total: number } }).pagination.total).toBe(5);
      expect((result as { pagination: { page: number } }).pagination.page).toBe(1);
      expect((result as { pagination: { limit: number } }).pagination.limit).toBe(2);
      expect((result as { pagination: { totalPages: number } }).pagination.totalPages).toBe(3);
      expect((result as { pagination: { hasNext: boolean } }).pagination.hasNext).toBe(true);
      expect((result as { pagination: { hasPrev: boolean } }).pagination.hasPrev).toBe(false);
    });

    it('debe calcular hasNext y hasPrev correctamente', async () => {
      mockRepository.findAll.mockResolvedValue([mockTodo]);
      mockRepository.count.mockResolvedValue(10);

      const result = await service.getAll({ page: 2, limit: 3 });

      const pagination = (result as { pagination: { hasNext: boolean; hasPrev: boolean } }).pagination;
      expect(pagination.hasNext).toBe(true); // page 2 of 4
      expect(pagination.hasPrev).toBe(true);
    });

    it('debe asumir page 1 cuando solo se pasa limit', async () => {
      mockRepository.findAll.mockResolvedValue([mockTodo]);
      mockRepository.count.mockResolvedValue(5);

      const result = await service.getAll({ limit: 2 });

      expect((result as { pagination: { page: number } }).pagination.page).toBe(1);
    });
  });

  describe('getById', () => {
    it('debe retornar una tarea cuando existe', async () => {
      mockRepository.findById.mockResolvedValue(mockTodo);

      const result = await service.getById(mockTodo.id);

      expect(result).toEqual(mockTodo);
      expect(mockRepository.findById).toHaveBeenCalledWith(mockTodo.id);
    });

    it('debe lanzar AppError 404 cuando la tarea no existe', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(service.getById('id-inexistente')).rejects.toThrow(AppError);
      await expect(service.getById('id-inexistente')).rejects.toMatchObject({
        statusCode: 404,
        message: 'Tarea no encontrada',
      });
    });
  });

  describe('create', () => {
    it('debe crear una tarea correctamente', async () => {
      mockRepository.create.mockResolvedValue(mockTodo);

      const result = await service.create(createTodoInput);

      expect(result).toEqual(mockTodo);
      expect(mockRepository.create).toHaveBeenCalledWith(createTodoInput);
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
    });

    it('debe crear una tarea sin descripción', async () => {
      const inputWithoutDesc = { title: 'Solo título' };
      const expectedTodo = { ...mockTodo, description: null };
      mockRepository.create.mockResolvedValue(expectedTodo);

      const result = await service.create(inputWithoutDesc);

      expect(result.description).toBeNull();
      expect(mockRepository.create).toHaveBeenCalledWith(inputWithoutDesc);
    });
  });

  describe('update', () => {
    it('debe actualizar una tarea existente', async () => {
      const updatedTodo = { ...mockTodo, ...updateTodoInput };
      mockRepository.findById.mockResolvedValue(mockTodo);
      mockRepository.update.mockResolvedValue(updatedTodo);

      const result = await service.update(mockTodo.id, updateTodoInput);

      expect(result).toEqual(updatedTodo);
      expect(mockRepository.findById).toHaveBeenCalledWith(mockTodo.id);
      expect(mockRepository.update).toHaveBeenCalledWith(mockTodo.id, updateTodoInput);
    });

    it('debe lanzar AppError 404 cuando la tarea no existe', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(
        service.update('id-inexistente', updateTodoInput)
      ).rejects.toThrow(AppError);
      
      await expect(
        service.update('id-inexistente', updateTodoInput)
      ).rejects.toMatchObject({
        statusCode: 404,
        message: 'Tarea no encontrada',
      });

      // No debe llamar a update si no existe
      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    it('debe lanzar AppError 500 si el update falla', async () => {
      mockRepository.findById.mockResolvedValue(mockTodo);
      mockRepository.update.mockResolvedValue(null);

      await expect(
        service.update(mockTodo.id, updateTodoInput)
      ).rejects.toMatchObject({
        statusCode: 500,
        message: 'Error al actualizar la tarea',
      });
    });

    it('debe permitir actualización parcial', async () => {
      const partialUpdate = { completed: true };
      const updatedTodo = { ...mockTodo, completed: true };
      mockRepository.findById.mockResolvedValue(mockTodo);
      mockRepository.update.mockResolvedValue(updatedTodo);

      const result = await service.update(mockTodo.id, partialUpdate);

      expect(result.completed).toBe(true);
      expect(mockRepository.update).toHaveBeenCalledWith(mockTodo.id, partialUpdate);
    });
  });

  describe('remove', () => {
    it('debe eliminar una tarea existente', async () => {
      mockRepository.findById.mockResolvedValue(mockTodo);
      mockRepository.delete.mockResolvedValue(mockTodo);

      await expect(service.remove(mockTodo.id)).resolves.toBeUndefined();

      expect(mockRepository.findById).toHaveBeenCalledWith(mockTodo.id);
      expect(mockRepository.delete).toHaveBeenCalledWith(mockTodo.id);
    });

    it('debe lanzar AppError 404 cuando la tarea no existe', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(service.remove('id-inexistente')).rejects.toThrow(AppError);
      await expect(service.remove('id-inexistente')).rejects.toMatchObject({
        statusCode: 404,
        message: 'Tarea no encontrada',
      });

      // No debe llamar a delete si no existe
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });

    it('debe lanzar AppError 500 si el delete falla', async () => {
      mockRepository.findById.mockResolvedValue(mockTodo);
      mockRepository.delete.mockResolvedValue(null);

      await expect(service.remove(mockTodo.id)).rejects.toMatchObject({
        statusCode: 500,
        message: 'Error al eliminar la tarea',
      });
    });
  });
});
