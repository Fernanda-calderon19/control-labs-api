import { CrearPrestamoDTO } from '../dtos/loan.dto';

export type EstadoPrestamo = 'PENDIENTE_APROBACION' | 'APROBADO_Y_FIRMADO';

export interface Prestamo extends CrearPrestamoDTO {
  id: number;
  estado: EstadoPrestamo;
  fechaCreacion: string;
  fechaAceptacion: string | null;
}

export interface FiltrosPrestamo {
  roomId?: string;
}

// Contrato que debe cumplir cualquier forma de guardar préstamos
// (memoria ahora, PostgreSQL más adelante).
export interface RepositorioPrestamos {
  crear(datos: CrearPrestamoDTO): Promise<Prestamo>;
  buscarTodos(filtros?: FiltrosPrestamo): Promise<Prestamo[]>;
  buscarPorId(id: number): Promise<Prestamo | null>;
  cambiarEstado(
    id: number,
    estadoEsperado: EstadoPrestamo,
    estadoNuevo: EstadoPrestamo
  ): Promise<Prestamo | null>;
}
