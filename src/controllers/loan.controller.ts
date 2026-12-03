import { NextFunction, Request, Response } from 'express';
import { servicioPrestamos } from '../container';
import { CrearPrestamoDTO } from '../dtos/loan.dto';
import { ErrorDeDominio } from '../errors/domain.error';

export class ControladorPrestamos {
  public static crearPrestamo = async (
    solicitud: Request<Record<string, string>, unknown, CrearPrestamoDTO>,
    respuesta: Response,
    siguiente: NextFunction
  ): Promise<void> => {
    try {
      const prestamo = await servicioPrestamos.crearPrestamo(solicitud.body);
      respuesta.status(201).json({ success: true, data: prestamo });
    } catch (error) {
      siguiente(error);
    }
  };

  public static consultarPrestamosPorFiltro = async (
    solicitud: Request,
    respuesta: Response,
    siguiente: NextFunction
  ): Promise<void> => {
    try {
      const { roomId } = solicitud.query;
      if (roomId !== undefined && typeof roomId !== 'string') {
        throw new ErrorDeDominio(
          'VALIDATION_ERROR',
          'El filtro roomId debe ser un texto.'
        );
      }

      const prestamos = await servicioPrestamos.consultarPrestamos({ roomId });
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
        Number(solicitud.params.id)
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
      const prestamo = await servicioPrestamos.aceptarPrestamo(
        Number(solicitud.params.id)
      );
      respuesta.status(200).json({ success: true, data: prestamo });
    } catch (error) {
      siguiente(error);
    }
  };
}
