import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Limpiar datos existentes
  await prisma.todo.deleteMany();

  // Crear 15 tareas de ejemplo
  const todos = [
    {
      title: 'Revisar el diseño del dashboard',
      description: 'Verificar que los componentes del dashboard estén alineados con el mockup de Figma y hacer ajustes necesarios.',
      completed: true,
    },
    {
      title: 'Implementar autenticación JWT',
      description: 'Agregar endpoints de login y registro con tokens JWT. Incluir refresh tokens.',
      completed: false,
    },
    {
      title: 'Escribir documentación de la API',
      description: 'Documentar todos los endpoints usando Swagger/OpenAPI. Incluir ejemplos de request y response.',
      completed: false,
    },
    {
      title: 'Configurar CI/CD en GitHub Actions',
      description: 'Crear workflow para ejecutar tests, lint y deploy automático a staging.',
      completed: true,
    },
    {
      title: 'Optimizar consultas de base de datos',
      description: 'Revisar queries lentas usando EXPLAIN y agregar índices donde sea necesario.',
      completed: false,
    },
    {
      title: 'Migrar a TypeScript 5.0',
      description: 'Actualizar el proyecto a la última versión de TypeScript y resolver errores de tipos.',
      completed: true,
    },
    {
      title: 'Implementar tests unitarios',
      description: 'Escribir tests para los servicios principales usando Jest. Cobertura mínima del 80%.',
      completed: false,
    },
    {
      title: 'Crear componente de notificaciones',
      description: 'Diseñar e implementar sistema de toast notifications con diferentes niveles de severidad.',
      completed: false,
    },
    {
      title: 'Refactorizar módulo de usuarios',
      description: 'Separar lógica de negocio en servicios y mejorar validaciones de entrada.',
      completed: true,
    },
    {
      title: 'Agregar paginación a listados',
      description: 'Implementar paginación del lado del servidor con cursor-based pagination.',
      completed: false,
    },
    {
      title: 'Configurar variables de entorno',
      description: 'Crear archivos .env.example y documentar todas las variables necesarias para desarrollo.',
      completed: true,
    },
    {
      title: 'Implementar modo oscuro',
      description: 'Agregar soporte para tema oscuro usando CSS variables y persistir preferencia.',
      completed: true,
    },
    {
      title: 'Auditar dependencias de seguridad',
      description: 'Ejecutar npm audit y actualizar paquetes con vulnerabilidades conocidas.',
      completed: false,
    },
    {
      title: 'Crear hooks personalizados',
      description: 'Extraer lógica reutilizable en custom hooks: useDebounce, useLocalStorage, useFetch.',
      completed: false,
    },
    {
      title: 'Optimizar bundle size',
      description: 'Analizar bundle con webpack-bundle-analyzer y aplicar code splitting donde sea necesario.',
      completed: false,
    },
  ];

  for (const todo of todos) {
    await prisma.todo.create({ data: todo });
  }

  console.log('Seed completado: 15 tareas creadas');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
