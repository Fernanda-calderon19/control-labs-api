import { DatosCrearPrestamo } from '../dtos/loan.dto';
import { ErrorDeDominio } from '../errors/domain.error';
import {
  FiltrosPrestamo,
  Prestamo,
  RepositorioPrestamos
} from '../repositories/loan.repository';

// El servicio coordina los casos de uso y aplica las reglas de quién puede ver o aceptar.
// No conoce Express ni Prisma.
export class ServicioPrestamos {
  constructor(private readonly repositorioPrestamos: RepositorioPrestamos) {}

  public async crearPrestamo(datos: DatosCrearPrestamo): Promise<Prestamo> {
    // El instructor destinatario debe existir, ser instructor y estar activo
    if (!(await this.repositorioPrestamos.esInstructorActivo(datos.instructorId))) {
      throw new ErrorDeDominio(
        'VALIDATION_ERROR',
        'El instructor seleccionado no existe o no está activo.'
      );
    }
    return this.repositorioPrestamos.crear(datos);
  }

  public consultarPrestamos(filtros: FiltrosPrestamo = {}): Promise<Prestamo[]> {
    return this.repositorioPrestamos.buscarTodos(filtros);
  }

  // "propietario" limita quién puede ver el préstamo:
  // el instructor asignado o el guarda que lo creó. El administrador no lleva límite.
  public async consultarPrestamoPorId(
    id: string,
    propietario: Pick<FiltrosPrestamo, 'instructorId' | 'guardaId'> = {}
  ): Promise<Prestamo> {
    const prestamo = await this.repositorioPrestamos.buscarPorId(id);
    if (!prestamo) {
      throw this.errorPrestamoInexistente(id);
    }
    if (
      (propietario.instructorId && prestamo.instructorId !== propietario.instructorId) ||
      (propietario.guardaId && prestamo.guardaId !== propietario.guardaId)
    ) {
      throw new ErrorDeDominio('FORBIDDEN', 'No tienes permiso para consultar este préstamo.');
    }
    return prestamo;
  }

  public async aceptarPrestamo(id: string, instructorId: string): Promise<Prestamo> {
    // Primero se comprueba que el préstamo exista y esté asignado a este instructor
    await this.consultarPrestamoPorId(id, { instructorId });

    const prestamoAceptado = await this.repositorioPrestamos.cambiarEstado(
      id,
      'PENDIENTE_APROBACION',
      'APROBADO_Y_FIRMADO'
    );
    if (prestamoAceptado) {
      return prestamoAceptado;
    }

    // No se pudo cambiar el estado: ya estaba aceptado
    const prestamoActual = await this.repositorioPrestamos.buscarPorId(id);
    if (!prestamoActual) {
      throw this.errorPrestamoInexistente(id);
    }
    throw new ErrorDeDominio(
      'CONFLICT',
      'El préstamo ya fue aceptado y no puede aceptarse nuevamente.'
    );
  }

  private errorPrestamoInexistente(id: string): ErrorDeDominio {
    return new ErrorDeDominio(
      'NOT_FOUND',
      `No existe un préstamo con identificador ${id}.`
    );
  }
}
