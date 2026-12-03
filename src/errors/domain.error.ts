export type CodigoErrorDeDominio =
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'UNAUTHORIZED' // no sabemos quién eres (401)
  | 'FORBIDDEN'; // sabemos quién eres, pero no puedes hacer esto (403)

// Error propio de las reglas del negocio. No conoce Express ni números HTTP:
// el manejador global decide qué número HTTP corresponde a cada código.
export class ErrorDeDominio extends Error {
  constructor(
    public readonly codigo: CodigoErrorDeDominio,
    mensaje: string
  ) {
    super(mensaje);
    this.name = 'ErrorDeDominio';
  }
}
