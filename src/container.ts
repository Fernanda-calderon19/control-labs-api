import { prisma } from './db/prisma';
import { RepositorioPrestamosPrisma } from './repositories/prisma-loan.repository';
import { ServicioPrestamos } from './services/loan.service';

// Aquí se conectan las piezas. El servicio recibe el repositorio que guarda en PostgreSQL.
const repositorioPrestamos = new RepositorioPrestamosPrisma(prisma);

export const servicioPrestamos = new ServicioPrestamos(repositorioPrestamos);
