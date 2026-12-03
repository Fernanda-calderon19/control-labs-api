import { NextFunction, Request, Response } from 'express';
import { CrearPrestamoDTO } from '../dtos/loan.dto';

const esUuid = (valor: unknown): valor is string =>
  typeof valor === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valor);

const camposPermitidos = new Set([
  'roomId',
  'instructorId',
  'guardaId',
  'numeroPc'
]);

const esDatosDePrestamo = (valor: unknown): valor is CrearPrestamoDTO => {
  if (typeof valor !== 'object' || valor === null || Array.isArray(valor)) {
    return false;
  }

  const datos = valor as Record<string, unknown>;

  return (
    Object.keys(datos).every((campo) => camposPermitidos.has(campo)) &&
    esUuid(datos.roomId) &&
    esUuid(datos.instructorId) &&
    esUuid(datos.guardaId) &&
    typeof datos.numeroPc === 'number' &&
    Number.isInteger(datos.numeroPc)
  );
};

export const validarDatosPrestamo = (
  solicitud: Request,
  respuesta: Response,
  siguiente: NextFunction
): void => {
  const cuerpo: unknown = solicitud.body;

  if (!esDatosDePrestamo(cuerpo)) {
    respuesta.status(400).json({
      success: false,
      error: 'Datos del préstamo inválidos.'
    });
    return;
  }

  siguiente();
};
