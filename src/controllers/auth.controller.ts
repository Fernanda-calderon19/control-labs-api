import { NextFunction, Request, Response } from 'express';
import { servicioAutenticacion } from '../auth-container';
import { LoginDTO } from '../dtos/auth.dto';
import { ErrorDeDominio } from '../errors/domain.error';

export class ControladorAutenticacion {
  public static iniciarSesion = async (
    solicitud: Request<Record<string, string>, unknown, LoginDTO>,
    respuesta: Response,
    siguiente: NextFunction
  ): Promise<void> => {
    try {
      const resultado = await servicioAutenticacion.iniciarSesion(
        solicitud.body.email,
        solicitud.body.password
      );
      respuesta.status(200).json({ success: true, data: resultado });
    } catch (error) {
      siguiente(error);
    }
  };

  // Devuelve los datos de quien tiene la sesión iniciada
  public static consultarPerfil = (
    solicitud: Request,
    respuesta: Response,
    siguiente: NextFunction
  ): void => {
    if (!solicitud.user) {
      siguiente(new ErrorDeDominio('UNAUTHORIZED', 'Debes iniciar sesión para continuar.'));
      return;
    }
    respuesta.status(200).json({ success: true, data: solicitud.user });
  };
}
