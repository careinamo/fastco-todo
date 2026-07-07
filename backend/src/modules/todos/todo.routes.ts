import { Router } from 'express';
import { prisma } from '../../db/prisma';
import { TodoRepository } from './todo.repository';
import { TodoService } from './todo.service';
import { TodoController } from './todo.controller';
import { validate } from '../../middlewares/validate';
import {
  createTodoSchema,
  updateTodoSchema,
  idParamSchema,
  todoQuerySchema,
} from './todo.schema';

const router = Router();

// Inyección de dependencias manual
const repository = new TodoRepository(prisma);
const service = new TodoService(repository);
const controller = new TodoController(service);

/**
 * @openapi
 * /api/todos:
 *   get:
 *     summary: Lista todas las tareas
 *     description: Retorna un listado de todas las tareas con soporte para filtros, búsqueda, ordenamiento y paginación
 *     tags:
 *       - Todos
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, completed]
 *         description: Filtrar por estado (pending = no completadas, completed = completadas)
 *         example: pending
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Buscar por título (búsqueda parcial)
 *         example: documentación
 *       - in: query
 *         name: orderBy
 *         schema:
 *           type: string
 *           enum: [createdAt_asc, createdAt_desc]
 *           default: createdAt_desc
 *         description: Ordenar por fecha de creación
 *         example: createdAt_desc
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Número de página (inicia en 1). Si se omite, retorna todos los resultados sin paginación
 *         example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         description: Cantidad de resultados por página (máximo 100). Requiere page para activar paginación
 *         example: 10
 *     responses:
 *       200:
 *         description: Lista de tareas obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - type: object
 *                   description: Respuesta sin paginación
 *                   properties:
 *                     success:
 *                       type: boolean
 *                       example: true
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/TodoResponse'
 *                 - type: object
 *                   description: Respuesta con paginación
 *                   properties:
 *                     success:
 *                       type: boolean
 *                       example: true
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/TodoResponse'
 *                     pagination:
 *                       $ref: '#/components/schemas/PaginationMeta'
 *             examples:
 *               sinPaginacion:
 *                 summary: Sin paginación
 *                 value:
 *                   success: true
 *                   data:
 *                     - id: "clxyz123abc"
 *                       title: "Comprar leche"
 *                       description: "Ir al supermercado"
 *                       completed: false
 *                       createdAt: "2026-07-07T10:00:00.000Z"
 *                       updatedAt: "2026-07-07T10:00:00.000Z"
 *               conPaginacion:
 *                 summary: Con paginación (page=1&limit=10)
 *                 value:
 *                   success: true
 *                   data:
 *                     - id: "clxyz123abc"
 *                       title: "Comprar leche"
 *                       description: "Ir al supermercado"
 *                       completed: false
 *                       createdAt: "2026-07-07T10:00:00.000Z"
 *                       updatedAt: "2026-07-07T10:00:00.000Z"
 *                   pagination:
 *                     total: 25
 *                     page: 1
 *                     limit: 10
 *                     totalPages: 3
 *                     hasNext: true
 *                     hasPrev: false
 *       400:
 *         description: Parámetros de query inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/', validate(todoQuerySchema, 'query'), controller.getAll);

/**
 * @openapi
 * /api/todos/{id}:
 *   get:
 *     summary: Obtiene una tarea por ID
 *     description: Retorna una tarea específica según su ID
 *     tags:
 *       - Todos
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único de la tarea
 *         example: clxyz123abc
 *     responses:
 *       200:
 *         description: Tarea encontrada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/TodoResponse'
 *             example:
 *               success: true
 *               data:
 *                 id: "clxyz123abc"
 *                 title: "Comprar leche"
 *                 description: "Ir al supermercado"
 *                 completed: false
 *                 createdAt: "2026-07-07T10:00:00.000Z"
 *                 updatedAt: "2026-07-07T10:00:00.000Z"
 *       404:
 *         description: Tarea no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               error:
 *                 message: "Tarea no encontrada"
 */
router.get('/:id', validate(idParamSchema, 'params'), controller.getById);

/**
 * @openapi
 * /api/todos:
 *   post:
 *     summary: Crea una nueva tarea
 *     description: Crea una nueva tarea con título obligatorio y descripción opcional
 *     tags:
 *       - Todos
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateTodoInput'
 *           example:
 *             title: "Escribir documentación"
 *             description: "Documentar todos los endpoints de la API"
 *     responses:
 *       201:
 *         description: Tarea creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/TodoResponse'
 *             example:
 *               success: true
 *               data:
 *                 id: "clxyz456def"
 *                 title: "Escribir documentación"
 *                 description: "Documentar todos los endpoints de la API"
 *                 completed: false
 *                 createdAt: "2026-07-07T12:00:00.000Z"
 *                 updatedAt: "2026-07-07T12:00:00.000Z"
 *       400:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               error:
 *                 message: "Error de validación"
 *                 details:
 *                   - path: ["title"]
 *                     message: "El título es requerido"
 */
router.post('/', validate(createTodoSchema, 'body'), controller.create);

/**
 * @openapi
 * /api/todos/{id}:
 *   patch:
 *     summary: Actualiza parcialmente una tarea
 *     description: Actualiza uno o más campos de una tarea existente
 *     tags:
 *       - Todos
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único de la tarea
 *         example: clxyz123abc
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateTodoInput'
 *           example:
 *             title: "Título actualizado"
 *             completed: true
 *     responses:
 *       200:
 *         description: Tarea actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/TodoResponse'
 *             example:
 *               success: true
 *               data:
 *                 id: "clxyz123abc"
 *                 title: "Título actualizado"
 *                 description: "Descripción original"
 *                 completed: true
 *                 createdAt: "2026-07-07T10:00:00.000Z"
 *                 updatedAt: "2026-07-07T14:00:00.000Z"
 *       400:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Tarea no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               error:
 *                 message: "Tarea no encontrada"
 */
router.patch(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateTodoSchema, 'body'),
  controller.update
);

/**
 * @openapi
 * /api/todos/{id}:
 *   delete:
 *     summary: Elimina una tarea
 *     description: Elimina permanentemente una tarea por su ID
 *     tags:
 *       - Todos
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único de la tarea
 *         example: clxyz123abc
 *     responses:
 *       204:
 *         description: Tarea eliminada exitosamente (sin contenido)
 *       404:
 *         description: Tarea no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               error:
 *                 message: "Tarea no encontrada"
 */
router.delete('/:id', validate(idParamSchema, 'params'), controller.remove);

export default router;
