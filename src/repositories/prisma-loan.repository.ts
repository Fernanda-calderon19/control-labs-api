import { Prestamo as PrestamoDePrisma, Prisma, PrismaClient } from '@prisma/client';
import { DatosCrearPrestamo } from '../dtos/loan.dto';
import { ErrorDeDominio } from '../errors/domain.error';
import {
  EstadoPrestamo,
  FiltrosPrestamo,
  Prestamo,
  RepositorioPrestamos
} from './loan.repository';

const convertirAEstadoPrestamo = (valor: string): EstadoPrestamo => {
  if (valor === 'PENDIENTE_APROBACION' || valor === 'APROBADO_Y_FIRMADO') {
    return valor;
  }
  throw new Error(`Estado de préstamo no reconocido en la base de datos: ${valor}`);
};

// Guarda los préstamos en PostgreSQL usando Prisma.
// Prisma construye las consultas de forma segura: no se pega texto del usuario dentro del SQL.
export class RepositorioPrestamosPrisma implements RepositorioPrestamos {
  constructor(private readonly baseDeDatos: PrismaClient) {}

  public async crear(datos: DatosCrearPrestamo): Promise<Prestamo> {
    try {
      const prestamo = await this.baseDeDatos.prestamo.create({
        data: {
          roomId: datos.roomId,
          instructorId: datos.instructorId,
          guardaId: datos.guardaId,
          numeroPc: datos.numeroPc
        }
      });
      return this.convertirADominio(prestamo);
    } catch (error) {
      // P2003: una llave foránea no existe (ambiente o usuario inexistente)
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        throw new ErrorDeDominio(
          'VALIDATION_ERROR',
          'El ambiente, el instructor o el guarda indicados no existen.'
        );
      }
      // P2004: se incumplió una restricción de la base de datos
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2004') {
        throw new ErrorDeDominio(
          'VALIDATION_ERROR',
          'Los datos del préstamo incumplen una restricción de la base de datos.'
        );
      }
      throw error;
    }
  }

  public async buscarTodos(filtros: FiltrosPrestamo = {}): Promise<Prestamo[]> {
    const prestamos = await this.baseDeDatos.prestamo.findMany({
      where: {
        ...(filtros.roomId ? { roomId: filtros.roomId } : {}),
        ...(filtros.instructorId ? { instructorId: filtros.instructorId } : {}),
        ...(filtros.guardaId ? { guardaId: filtros.guardaId } : {})
      },
      orderBy: { fechaCreacion: 'desc' }
    });
    return prestamos.map((prestamo: PrestamoDePrisma) => this.convertirADominio(prestamo));
  }

  public async buscarPorId(id: string): Promise<Prestamo | null> {
    const prestamo = await this.baseDeDatos.prestamo.findUnique({
      where: { id: BigInt(id) }
    });
    return prestamo ? this.convertirADominio(prestamo) : null;
  }

  // Cambia el estado solo si todavía tiene el estado esperado, en una sola operación.
  // Así dos personas no pueden aceptar el mismo préstamo al mismo tiempo.
  public async cambiarEstado(
    id: string,
    estadoEsperado: EstadoPrestamo,
    estadoNuevo: EstadoPrestamo
  ): Promise<Prestamo | null> {
    const resultado = await this.baseDeDatos.prestamo.updateMany({
      where: { id: BigInt(id), estado: estadoEsperado },
      data: {
        estado: estadoNuevo,
        fechaAceptacion: estadoNuevo === 'APROBADO_Y_FIRMADO' ? new Date() : null
      }
    });

    return resultado.count === 0 ? null : this.buscarPorId(id);
  }

  // Comprueba que la persona exista, tenga rol de instructor y esté activa
  public async esInstructorActivo(id: string): Promise<boolean> {
    const instructor = await this.baseDeDatos.usuario.findFirst({
      where: { id, rol: 'INSTRUCTOR', activo: true },
      select: { id: true }
    });
    return instructor !== null;
  }

  private convertirADominio(prestamo: PrestamoDePrisma): Prestamo {
    return {
      id: prestamo.id.toString(),
      roomId: prestamo.roomId,
      instructorId: prestamo.instructorId,
      guardaId: prestamo.guardaId,
      numeroPc: prestamo.numeroPc,
      estado: convertirAEstadoPrestamo(prestamo.estado),
      fechaCreacion: prestamo.fechaCreacion.toISOString(),
      fechaAceptacion: prestamo.fechaAceptacion?.toISOString() ?? null
    };
  }
}
