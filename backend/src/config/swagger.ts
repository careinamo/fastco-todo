import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'TODO API',
      version: '1.0.0',
      description: 'API REST para gestión de tareas TODO',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Servidor de desarrollo',
      },
    ],
    components: {
      schemas: {
        TodoResponse: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'ID único de la tarea',
              example: 'clxyz123abc',
            },
            title: {
              type: 'string',
              description: 'Título de la tarea',
              example: 'Comprar leche',
            },
            description: {
              type: 'string',
              nullable: true,
              description: 'Descripción opcional de la tarea',
              example: 'Ir al supermercado y comprar leche deslactosada',
            },
            completed: {
              type: 'boolean',
              description: 'Estado de completitud',
              example: false,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de creación',
              example: '2026-07-07T10:00:00.000Z',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de última actualización',
              example: '2026-07-07T10:00:00.000Z',
            },
          },
          required: ['id', 'title', 'completed', 'createdAt', 'updatedAt'],
        },
        CreateTodoInput: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Título de la tarea (requerido, máx 200 caracteres)',
              example: 'Escribir documentación',
              maxLength: 200,
            },
            description: {
              type: 'string',
              description: 'Descripción opcional (máx 1000 caracteres)',
              example: 'Documentar todos los endpoints de la API',
              maxLength: 1000,
            },
          },
          required: ['title'],
        },
        UpdateTodoInput: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Nuevo título (máx 200 caracteres)',
              example: 'Título actualizado',
              maxLength: 200,
            },
            description: {
              type: 'string',
              description: 'Nueva descripción (máx 1000 caracteres)',
              example: 'Descripción actualizada',
              maxLength: 1000,
            },
            completed: {
              type: 'boolean',
              description: 'Estado de completitud',
              example: true,
            },
          },
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            data: {
              oneOf: [
                { $ref: '#/components/schemas/TodoResponse' },
                {
                  type: 'array',
                  items: { $ref: '#/components/schemas/TodoResponse' },
                },
              ],
            },
          },
          required: ['success', 'data'],
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            error: {
              type: 'object',
              properties: {
                message: {
                  type: 'string',
                  example: 'Error de validación',
                },
                details: {
                  type: 'object',
                  nullable: true,
                  description: 'Detalles adicionales del error',
                },
              },
              required: ['message'],
            },
          },
          required: ['success', 'error'],
        },
        HealthResponse: {
          type: 'object',
          properties: {
            status: {
              type: 'string',
              example: 'ok',
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              example: '2026-07-07T10:00:00.000Z',
            },
          },
          required: ['status', 'timestamp'],
        },
        PaginationMeta: {
          type: 'object',
          description: 'Metadatos de paginación',
          properties: {
            total: {
              type: 'integer',
              description: 'Total de registros',
              example: 25,
            },
            page: {
              type: 'integer',
              description: 'Página actual',
              example: 1,
            },
            limit: {
              type: 'integer',
              description: 'Registros por página',
              example: 10,
            },
            totalPages: {
              type: 'integer',
              description: 'Total de páginas',
              example: 3,
            },
            hasNext: {
              type: 'boolean',
              description: 'Indica si hay página siguiente',
              example: true,
            },
            hasPrev: {
              type: 'boolean',
              description: 'Indica si hay página anterior',
              example: false,
            },
          },
          required: ['total', 'page', 'limit', 'totalPages', 'hasNext', 'hasPrev'],
        },
      },
    },
  },
  apis: ['./src/modules/**/*.routes.ts', './src/app.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
