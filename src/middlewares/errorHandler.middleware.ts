import { Request, Response, NextFunction } from 'express';

export const globalErrorHandler = (
  error: unknown,
  _solicitud: Request,
  respuesta: Response,
  siguiente: NextFunction
): void => {
  if (respuesta.headersSent) {
    siguiente(error);
    return;
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'type' in error &&
    error.type === 'entity.parse.failed'
  ) {
    respuesta.status(400).json({
      success: false,
      error: 'El cuerpo JSON está malformado.'
    });
    return;
  }

  console.error(error);
  respuesta.status(500).json({
    status: 'error',
    message: 'Error interno del servidor en ControlLabs',
    timestamp: new Date().toISOString()
  });
};