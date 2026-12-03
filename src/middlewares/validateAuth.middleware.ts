import { NextFunction, Request, Response } from 'express';

const sonDatosDeInicioDeSesion = (
  valor: unknown
): valor is { email: string; password: string } => {
  if (typeof valor !== 'object' || valor === null || Array.isArray(valor)) {
    return false;
  }

  const datos = valor as Record<string, unknown>;
  return (
    Object.keys(datos).every((campo) => campo === 'email' || campo === 'password') &&
    typeof datos.email === 'string' &&
    datos.email.length <= 255 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email) &&
    typeof datos.password === 'string' &&
    Buffer.byteLength(datos.password, 'utf8') > 0 &&
    Buffer.byteLength(datos.password, 'utf8') <= 72 // límite de bcrypt
  );
};

export const validarDatosDeInicioDeSesion = (
  solicitud: Request,
  respuesta: Response,
  siguiente: NextFunction
): void => {
  if (!sonDatosDeInicioDeSesion(solicitud.body)) {
    respuesta.status(400).json({
      success: false,
      code: 'VALIDATION_ERROR',
      error: 'Debes enviar un email válido y una contraseña de hasta 72 bytes.'
    });
    return;
  }

  siguiente();
};
