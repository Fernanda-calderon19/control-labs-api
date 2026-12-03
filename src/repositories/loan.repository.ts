import { DatosCrearPrestamo } from '../dtos/loan.dto';

export type EstadoPrestamo = 'PENDIENTE_APROBACION' | 'APROBADO_Y_FIRMADO';

// El identificador es texto porque en PostgreSQL es un número muy grande (BIGINT)
// que JavaScript no puede guardar completo como número sin perder precisión.
export interface Prestamo extends DatosCrearPrestamo {
  id: string;
  estado: EstadoPrestamo;
  fechaCreacion: string;
  fechaAceptacion: string | null;
}

export interface FiltrosPrestamo {
  roomId?: string;
  instructorId?: string; // solo los préstamos asignados a este instructor
  guardaId?: string; // solo los préstamos creados por este guarda
}

// Contrato que cumple cualquier forma de guardar préstamos.
export interface RepositorioPrestamos {
  crear(datos: DatosCrearPrestamo): Promise<Prestamo>;
  buscarTodos(filtros?: FiltrosPrestamo): Promise<Prestamo[]>;
  buscarPorId(id: string): Promise<Prestamo | null>;
  esInstructorActivo(id: string): Promise<boolean>;
  cambiarEstado(
    id: string,
    estadoEsperado: EstadoPrestamo,
    estadoNuevo: EstadoPrestamo
  ): Promise<Prestamo | null>;
}
