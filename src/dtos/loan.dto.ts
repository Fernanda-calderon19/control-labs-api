// Datos que llegan en el cuerpo de POST /api/v1/loans
export interface CrearPrestamoDTO {
  roomId: string;
  instructorId: string;
  guardaId: string;
  numeroPc: number;
}
