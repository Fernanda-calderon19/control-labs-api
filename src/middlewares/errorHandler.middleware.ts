import { NextFunction, Request, Response } from 'express';
import { ErrorDeDominio } from '../errors/domain.error';

const estadoHttpPorCodigo: Record<ErrorDeDominio['codigo'], number> = {
  VALIDATION_ERROR: 400,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403
};

// Único lugar donde los errores se convierten en respuestas.
export const globalErrorHandler = (
  error: unknown,
  _solicitud: Request,
  respuesta: Response,
  siguiente: NextFunction
): void => {
  // Si ya se empezó a responder, se deja que Express termine la respuesta
  if (respuesta.headersSent) {
    siguiente(error);
    return;
  }

  // Error de una regla del negocio
  if (error instanceof ErrorDeDominio) {
    respuesta.status(estadoHttpPorCodigo[error.codigo]).json({
      success: false,
      code: error.codigo,
      error: error.message
    });
    return;
  }

  // JSON mal escrito en el cuerpo de la petición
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

  // Cualquier otro error: el detalle queda en la consola y el cliente recibe un mensaje general
  console.error(error);
  respuesta.status(500).json({
    status: 'error',
    message: 'Error interno del servidor en ControlLabs',
    timestamp: new Date().toISOString()
  });
};
