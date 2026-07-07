import request from 'supertest';
import app from '../../app';
import { testPrisma, clearDatabase, disconnectPrisma } from '../../../tests/helpers/prisma';
import { createTodoInput } from '../../../tests/fixtures/todos';

describe('Todo Routes (Integration)', () => {
  // Limpiar la base de datos antes de cada test
  beforeEach(async () => {
    await clearDatabase();
  });

  // Desconectar Prisma al finalizar todos los tests
  afterAll(async () => {
    await clearDatabase();
    await disconnectPrisma();
  });

  describe('GET /api/todos', () => {
    it('debe retornar un array vacío cuando no hay tareas', async () => {
      const response = await request(app)
        .get('/api/todos')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual([]);
    });

    it('debe retornar todas las tareas', async () => {
      // Crear tareas de prueba directamente en la DB
      await testPrisma.todo.createMany({
        data: [
          { title: 'Tarea 1', description: 'Descripción 1' },
          { title: 'Tarea 2', completed: true },
        ],
      });

      const response = await request(app)
        .get('/api/todos')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
    });

    it('debe filtrar por status=pending', async () => {
      await testPrisma.todo.createMany({
        data: [
          { title: 'Pendiente', completed: false },
          { title: 'Completada', completed: true },
        ],
      });

      const response = await request(app)
        .get('/api/todos?status=pending')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].title).toBe('Pendiente');
    });

    it('debe filtrar por status=completed', async () => {
      await testPrisma.todo.createMany({
        data: [
          { title: 'Pendiente', completed: false },
          { title: 'Completada', completed: true },
        ],
      });

      const response = await request(app)
        .get('/api/todos?status=completed')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].title).toBe('Completada');
    });

    it('debe buscar por título con search', async () => {
      await testPrisma.todo.createMany({
        data: [
          { title: 'Comprar leche' },
          { title: 'Llamar al doctor' },
          { title: 'Comprar pan' },
        ],
      });

      const response = await request(app)
        .get('/api/todos?search=Comprar')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
    });

    it('debe ordenar por createdAt_asc', async () => {
      const todo1 = await testPrisma.todo.create({
        data: { title: 'Primera' },
      });
      // Pequeña espera para asegurar diferente timestamp
      await new Promise((r) => setTimeout(r, 10));
      const todo2 = await testPrisma.todo.create({
        data: { title: 'Segunda' },
      });

      const response = await request(app)
        .get('/api/todos?orderBy=createdAt_asc')
        .expect(200);

      expect(response.body.data[0].id).toBe(todo1.id);
      expect(response.body.data[1].id).toBe(todo2.id);
    });

    it('debe retornar 400 para status inválido', async () => {
      const response = await request(app)
        .get('/api/todos?status=invalid')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('debe retornar resultado paginado con page y limit', async () => {
      // Crear 5 tareas
      await testPrisma.todo.createMany({
        data: [
          { title: 'Tarea 1' },
          { title: 'Tarea 2' },
          { title: 'Tarea 3' },
          { title: 'Tarea 4' },
          { title: 'Tarea 5' },
        ],
      });

      const response = await request(app)
        .get('/api/todos?page=1&limit=2')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.pagination).toBeDefined();
      expect(response.body.pagination.total).toBe(5);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(2);
      expect(response.body.pagination.totalPages).toBe(3);
      expect(response.body.pagination.hasNext).toBe(true);
      expect(response.body.pagination.hasPrev).toBe(false);
    });

    it('debe retornar segunda página correctamente', async () => {
      await testPrisma.todo.createMany({
        data: [
          { title: 'Tarea 1' },
          { title: 'Tarea 2' },
          { title: 'Tarea 3' },
          { title: 'Tarea 4' },
          { title: 'Tarea 5' },
        ],
      });

      const response = await request(app)
        .get('/api/todos?page=2&limit=2')
        .expect(200);

      expect(response.body.data).toHaveLength(2);
      expect(response.body.pagination.page).toBe(2);
      expect(response.body.pagination.hasNext).toBe(true);
      expect(response.body.pagination.hasPrev).toBe(true);
    });

    it('debe retornar 400 para page inválido', async () => {
      const response = await request(app)
        .get('/api/todos?page=0')
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('debe retornar 400 para limit mayor a 100', async () => {
      const response = await request(app)
        .get('/api/todos?limit=101')
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/todos/:id', () => {
    it('debe retornar una tarea por ID', async () => {
      const todo = await testPrisma.todo.create({
        data: { title: 'Test', description: 'Descripción' },
      });

      const response = await request(app)
        .get(`/api/todos/${todo.id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(todo.id);
      expect(response.body.data.title).toBe('Test');
    });

    it('debe retornar 404 para ID inexistente', async () => {
      const response = await request(app)
        .get('/api/todos/id-inexistente')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Tarea no encontrada');
    });
  });

  describe('POST /api/todos', () => {
    it('debe crear una tarea con título y descripción', async () => {
      const response = await request(app)
        .post('/api/todos')
        .send(createTodoInput)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(createTodoInput.title);
      expect(response.body.data.description).toBe(createTodoInput.description);
      expect(response.body.data.completed).toBe(false);
      expect(response.body.data.id).toBeDefined();
    });

    it('debe crear una tarea solo con título', async () => {
      const response = await request(app)
        .post('/api/todos')
        .send({ title: 'Solo título' })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Solo título');
      expect(response.body.data.description).toBeNull();
    });

    it('debe retornar 400 si falta el título', async () => {
      const response = await request(app)
        .post('/api/todos')
        .send({ description: 'Sin título' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('debe retornar 400 si el título está vacío', async () => {
      const response = await request(app)
        .post('/api/todos')
        .send({ title: '' })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('debe retornar 400 si el título excede 200 caracteres', async () => {
      const response = await request(app)
        .post('/api/todos')
        .send({ title: 'a'.repeat(201) })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PATCH /api/todos/:id', () => {
    it('debe actualizar el título de una tarea', async () => {
      const todo = await testPrisma.todo.create({
        data: { title: 'Original' },
      });

      const response = await request(app)
        .patch(`/api/todos/${todo.id}`)
        .send({ title: 'Actualizado' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Actualizado');
    });

    it('debe marcar una tarea como completada', async () => {
      const todo = await testPrisma.todo.create({
        data: { title: 'Pendiente' },
      });

      const response = await request(app)
        .patch(`/api/todos/${todo.id}`)
        .send({ completed: true })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.completed).toBe(true);
    });

    it('debe retornar 404 para ID inexistente', async () => {
      const response = await request(app)
        .patch('/api/todos/id-inexistente')
        .send({ title: 'Test' })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Tarea no encontrada');
    });

    it('debe retornar 400 si completed no es boolean', async () => {
      const todo = await testPrisma.todo.create({
        data: { title: 'Test' },
      });

      const response = await request(app)
        .patch(`/api/todos/${todo.id}`)
        .send({ completed: 'yes' })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/todos/:id', () => {
    it('debe eliminar una tarea y retornar 204', async () => {
      const todo = await testPrisma.todo.create({
        data: { title: 'A eliminar' },
      });

      const response = await request(app)
        .delete(`/api/todos/${todo.id}`)
        .expect(204);

      // 204 no debe tener body
      expect(response.body).toEqual({});

      // Verificar que fue eliminada
      const deleted = await testPrisma.todo.findUnique({
        where: { id: todo.id },
      });
      expect(deleted).toBeNull();
    });

    it('debe retornar 404 para ID inexistente', async () => {
      const response = await request(app)
        .delete('/api/todos/id-inexistente')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Tarea no encontrada');
    });
  });

  describe('GET /health', () => {
    it('debe retornar status ok', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body.status).toBe('ok');
      expect(response.body.timestamp).toBeDefined();
    });
  });
});
