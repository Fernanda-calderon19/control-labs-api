import { NextFunction, Request, Response } from 'express';
import { JsonWebTokenError, NotBeforeError, TokenExpiredError } from 'jsonwebtoken';
import { RolDeUsuario } from '../auth/roles';
import { verificarTokenDeAcceso } from '../auth/jwt';

// AUTENTICAR responde a la pregunta: ¿quién está llamando?
// Lee el encabezado "Authorization: Bearer <token>" y verifica el token.
export const autenticar = (
  solicitud: Request,
  respuesta: Response,
  siguiente: NextFunction
): void => {
  const encabezado = solicitud.header('authorization');
  const coincidencia = /^Bearer\s+([^\s]+)$/i.exec(encabezado ?? '');

  if (!coincidencia) {
    respuesta.status(401).json({ success: false, error: 'Se requiere un token Bearer válido.' });
    return;
  }

  try {
    const usuario = verificarTokenDeAcceso(coincidencia[1]);
    if (!usuario) {
      respuesta.status(401).json({ success: false, error: 'El token no es válido.' });
      return;
    }
    solicitud.user = usuario;
    siguiente();
  } catch (error) {
    if (
      error instanceof JsonWebTokenError ||
      error instanceof TokenExpiredError ||
      error instanceof NotBeforeError
    ) {
      respuesta.status(401).json({ success: false, error: 'El token no es válido o ha expirado.' });
      return;
    }
    siguiente(error);
  }
};

// AUTORIZAR responde a la pregunta: ¿esta persona puede hacer esta acción?
// Compara el rol del usuario con los roles permitidos para la ruta.
export const autorizar = (...rolesPermitidos: RolDeUsuario[]) => (
  solicitud: Request,
  respuesta: Response,
  siguiente: NextFunction
): void => {
  if (!solicitud.user) {
    respuesta.status(401).json({ success: false, error: 'Debes iniciar sesión para continuar.' });
    return;
  }

  if (!rolesPermitidos.includes(solicitud.user.rol)) {
    respuesta.status(403).json({
      success: false,
      error: 'No tienes permiso para realizar esta acción.'
    });
    return;
  }

  siguiente();
};
