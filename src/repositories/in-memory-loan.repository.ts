import { CrearPrestamoDTO } from '../dtos/loan.dto';
import {
  EstadoPrestamo,
  FiltrosPrestamo,
  Prestamo,
  RepositorioPrestamos
} from './loan.repository';

// Guarda los préstamos en un Map mientras el servidor esté encendido.
// Al reiniciar el servidor se pierden.
export class RepositorioPrestamosEnMemoria implements RepositorioPrestamos {
  private readonly prestamos = new Map<number, Prestamo>();
  private siguienteId = 1;

  public async crear(datos: CrearPrestamoDTO): Promise<Prestamo> {
    const prestamo: Prestamo = {
      ...datos,
      id: this.siguienteId++,
      estado: 'PENDIENTE_APROBACION',
      fechaCreacion: new Date().toISOString(),
      fechaAceptacion: null
    };
    this.prestamos.set(prestamo.id, prestamo);
    return { ...prestamo };
  }

  public async buscarTodos(filtros: FiltrosPrestamo = {}): Promise<Prestamo[]> {
    const ambienteBuscado = filtros.roomId?.toLowerCase();
    return Array.from(this.prestamos.values())
      .filter(
        (prestamo) =>
          !ambienteBuscado || prestamo.roomId.toLowerCase() === ambienteBuscado
      )
      .map((prestamo) => ({ ...prestamo }));
  }

  public async buscarPorId(id: number): Promise<Prestamo | null> {
    const prestamo = this.prestamos.get(id);
    return prestamo ? { ...prestamo } : null;
  }

  public async cambiarEstado(
    id: number,
    estadoEsperado: EstadoPrestamo,
    estadoNuevo: EstadoPrestamo
  ): Promise<Prestamo | null> {
    const prestamo = this.prestamos.get(id);
    if (!prestamo || prestamo.estado !== estadoEsperado) {
      return null;
    }

    const prestamoActualizado: Prestamo = {
      ...prestamo,
      estado: estadoNuevo,
      fechaAceptacion:
        estadoNuevo === 'APROBADO_Y_FIRMADO'
          ? new Date().toISOString()
          : prestamo.fechaAceptacion
    };
    this.prestamos.set(id, prestamoActualizado);
    return { ...prestamoActualizado };
  }
}
