import { CrearPrestamoDTO } from '../dtos/loan.dto';
import { ErrorDeDominio } from '../errors/domain.error';
import {
  FiltrosPrestamo,
  Prestamo,
  RepositorioPrestamos
} from '../repositories/loan.repository';

const EXPRESION_UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class ServicioPrestamos {
  constructor(private readonly repositorioPrestamos: RepositorioPrestamos) {}

  public async crearPrestamo(datos: CrearPrestamoDTO): Promise<Prestamo> {
    if (!Number.isInteger(datos.numeroPc) || datos.numeroPc <= 0) {
      throw new ErrorDeDominio(
        'VALIDATION_ERROR',
        'El número de PCs debe ser un entero positivo.'
      );
    }

    return this.repositorioPrestamos.crear({
      roomId: datos.roomId.toLowerCase(),
      instructorId: datos.instructorId.toLowerCase(),
      guardaId: datos.guardaId.toLowerCase(),
      numeroPc: datos.numeroPc
    });
  }

  public async consultarPrestamos(
    filtros: FiltrosPrestamo = {}
  ): Promise<Prestamo[]> {
    if (filtros.roomId !== undefined && !this.esUuid(filtros.roomId)) {
      throw new ErrorDeDominio(
        'VALIDATION_ERROR',
        'El filtro roomId debe ser un UUID válido.'
      );
    }

    return this.repositorioPrestamos.buscarTodos({
      roomId: filtros.roomId?.toLowerCase()
    });
  }

  public async consultarPrestamoPorId(id: number): Promise<Prestamo> {
    this.validarIdentificador(id);

    const prestamo = await this.repositorioPrestamos.buscarPorId(id);
    if (!prestamo) {
      throw this.errorPrestamoInexistente(id);
    }
    return prestamo;
  }

  public async aceptarPrestamo(id: number): Promise<Prestamo> {
    this.validarIdentificador(id);

    const prestamoAceptado = await this.repositorioPrestamos.cambiarEstado(
      id,
      'PENDIENTE_APROBACION',
      'APROBADO_Y_FIRMADO'
    );
    if (prestamoAceptado) {
      return prestamoAceptado;
    }

    // No se pudo cambiar el estado: o no existe, o ya estaba aceptado
    const prestamoActual = await this.repositorioPrestamos.buscarPorId(id);
    if (!prestamoActual) {
      throw this.errorPrestamoInexistente(id);
    }
    throw new ErrorDeDominio(
      'CONFLICT',
      'El préstamo ya fue aceptado y no puede aceptarse nuevamente.'
    );
  }

  private validarIdentificador(id: number): void {
    if (!Number.isInteger(id) || id <= 0) {
      throw new ErrorDeDominio(
        'VALIDATION_ERROR',
        'El identificador del préstamo debe ser un entero positivo.'
      );
    }
  }

  private errorPrestamoInexistente(id: number): ErrorDeDominio {
    return new ErrorDeDominio(
      'NOT_FOUND',
      `No existe un préstamo con identificador ${id}.`
    );
  }

  private esUuid(valor: string): boolean {
    return EXPRESION_UUID.test(valor);
  }
}
