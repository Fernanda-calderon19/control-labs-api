import { NextFunction, Request, Response } from 'express';
import { servicioPrestamos } from '../container';
import { DatosSolicitudPrestamo } from '../dtos/loan.dto';
import { ErrorDeDominio } from '../errors/domain.error';

export class ControladorPrestamos {
  public static crearPrestamo = async (
    solicitud: Request<Record<string, string>, unknown, DatosSolicitudPrestamo>,
    respuesta: Response,
    siguiente: NextFunction
  ): Promise<void> => {
    try {
      if (!solicitud.user) {
        throw new ErrorDeDominio('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
      }
      // El guarda sale del token, nunca del cuerpo de la petición
      const prestamo = await servicioPrestamos.crearPrestamo({
        ...solicitud.body,
        guardaId: solicitud.user.id
      });
      respuesta.status(201).json({ success: true, data: prestamo });
    } catch (error) {
      siguiente(error);
    }
  };

  public static consultarPrestamosPorFiltro = async (
    solicitud: Request<Record<string, string>, unknown, unknown, { roomId?: string }>,
    respuesta: Response,
    siguiente: NextFunction
  ): Promise<void> => {
    try {
      const { roomId } = solicitud.query;
      // El instructor ve solo los que le asignaron; el guarda, solo los que creó;
      // el administrador (sin filtro de persona) ve todos.
      const prestamos = await servicioPrestamos.consultarPrestamos({
        roomId,
        ...(solicitud.user?.rol === 'INSTRUCTOR' ? { instructorId: solicitud.user.id } : {}),
        ...(solicitud.user?.rol === 'GUARDA' ? { guardaId: solicitud.user.id } : {})
      });
      respuesta.status(200).json({ success: true, data: prestamos });
    } catch (error) {
      siguiente(error);
    }
  };

  public static consultarPrestamoPorId = async (
    solicitud: Request<{ id: string }>,
    respuesta: Response,
    siguiente: NextFunction
  ): Promise<void> => {
    try {
      const prestamo = await servicioPrestamos.consultarPrestamoPorId(
        solicitud.params.id,
        solicitud.user?.rol === 'INSTRUCTOR'
          ? { instructorId: solicitud.user.id }
          : solicitud.user?.rol === 'GUARDA'
            ? { guardaId: solicitud.user.id }
            : {}
      );
      respuesta.status(200).json({ success: true, data: prestamo });
    } catch (error) {
      siguiente(error);
    }
  };

  public static aceptarPrestamo = async (
    solicitud: Request<{ id: string }>,
    respuesta: Response,
    siguiente: NextFunction
  ): Promise<void> => {
    try {
      if (!solicitud.user) {
        throw new ErrorDeDominio('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
      }
      const prestamo = await servicioPrestamos.aceptarPrestamo(
        solicitud.params.id,
        solicitud.user.id
      );
      respuesta.status(200).json({ success: true, data: prestamo });
    } catch (error) {
      siguiente(error);
    }
  };
}
