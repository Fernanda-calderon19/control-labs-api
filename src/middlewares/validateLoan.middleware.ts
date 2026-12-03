import { NextFunction, Request, Response } from 'express';
import { DatosSolicitudPrestamo } from '../dtos/loan.dto';

const esIdentificadorUnico = (valor: unknown): valor is string =>
  typeof valor === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valor);

const camposPermitidos = new Set([
  'roomId',
  'instructorId',
  'numeroPc'
]);

const sonDatosDePrestamo = (valor: unknown): valor is DatosSolicitudPrestamo => {
  if (typeof valor !== 'object' || valor === null || Array.isArray(valor)) {
    return false;
  }

  const datos = valor as Record<string, unknown>;

  return (
    Object.keys(datos).every((campo) => camposPermitidos.has(campo)) &&
    esIdentificadorUnico(datos.roomId) &&
    esIdentificadorUnico(datos.instructorId) &&
    typeof datos.numeroPc === 'number' &&
    Number.isInteger(datos.numeroPc)
  );
};

// Revisa la forma del cuerpo ANTES de llegar al controlador.
// No se acepta guardaId: si el cliente lo envía, la petición se rechaza.
export const validarDatosPrestamo = (
  solicitud: Request,
  respuesta: Response,
  siguiente: NextFunction
): void => {
  const cuerpo: unknown = solicitud.body;

  if (!sonDatosDePrestamo(cuerpo)) {
    respuesta.status(400).json({
      success: false,
      error: 'Datos del préstamo inválidos.'
    });
    return;
  }

  siguiente();
};

// El identificador de la ruta debe ser un entero positivo que quepa en BIGINT.
export const validarIdentificadorDePrestamo = (
  solicitud: Request<{ id: string }>,
  respuesta: Response,
  siguiente: NextFunction
): void => {
  const { id } = solicitud.params;
  const esEnteroPositivoValido =
    /^[1-9]\d*$/.test(id) &&
    id.length <= 19 &&
    BigInt(id) <= 9223372036854775807n;

  if (!esEnteroPositivoValido) {
    respuesta.status(400).json({
      success: false,
      code: 'VALIDATION_ERROR',
      error: 'El identificador del préstamo debe ser un entero positivo.'
    });
    return;
  }

  siguiente();
};

// Si se envía el filtro roomId, debe ser un identificador único válido.
export const validarBusquedaDePrestamos = (
  solicitud: Request,
  respuesta: Response,
  siguiente: NextFunction
): void => {
  const { roomId } = solicitud.query;
  const esValido =
    roomId === undefined || (typeof roomId === 'string' && esIdentificadorUnico(roomId));

  if (!esValido) {
    respuesta.status(400).json({
      success: false,
      code: 'VALIDATION_ERROR',
      error: 'El filtro roomId debe ser un identificador único válido.'
    });
    return;
  }

  siguiente();
};
