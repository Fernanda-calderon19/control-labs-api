import { RepositorioPrestamosEnMemoria } from './repositories/in-memory-loan.repository';
import { ServicioPrestamos } from './services/loan.service';

// Aquí se crean las piezas y se conectan entre sí.
// Para pasar a PostgreSQL solo cambia el repositorio de esta línea.
const repositorioPrestamos = new RepositorioPrestamosEnMemoria();

export const servicioPrestamos = new ServicioPrestamos(repositorioPrestamos);
