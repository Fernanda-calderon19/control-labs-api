export type CodigoErrorDeDominio =
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'CONFLICT';

// Error propio de las reglas de negocio. No conoce Express ni códigos HTTP:
// el manejador global decide qué estado HTTP corresponde a cada código.
export class ErrorDeDominio extends Error {
  constructor(
    public readonly codigo: CodigoErrorDeDominio,
    mensaje: string
  ) {
    super(mensaje);
    this.name = 'ErrorDeDominio';
  }
}
