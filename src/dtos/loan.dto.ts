// Datos que usa el servicio por dentro. El guardaId lo pone el servidor desde el token.
export interface DatosCrearPrestamo {
  roomId: string;
  instructorId: string;
  guardaId: string;
  numeroPc: number;
}

// Cuerpo que envía el guarda en la petición: NO incluye guardaId,
// porque el guarda es quien inició sesión y no se debe confiar en lo que escriba el cliente.
export interface DatosSolicitudPrestamo {
  roomId: string;
  instructorId: string;
  numeroPc: number;
}
