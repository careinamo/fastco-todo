import { Request, Response } from 'express';

interface NotFoundResponse {
  success: false;
  error: {
    message: string;
  };
}

export const notFound = (_req: Request, res: Response<NotFoundResponse>): void => {
  res.status(404).json({
    success: false,
    error: {
      message: 'Ruta no encontrada',
    },
  });
};
