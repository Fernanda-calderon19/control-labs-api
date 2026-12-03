import { PrismaClient } from '@prisma/client';
import { crearUrlDeConexion } from './database-url';

// Se crea UN solo cliente para todo el servidor (no uno por petición).
export const prisma = new PrismaClient({
  datasources: {
    db: {
      url: crearUrlDeConexion()
    }
  }
});
