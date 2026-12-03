import { prisma } from './db/prisma';
import { RepositorioUsuariosPrisma } from './repositories/prisma-user.repository';
import { ServicioAutenticacion } from './services/auth.service';

const repositorioUsuarios = new RepositorioUsuariosPrisma(prisma);
export const servicioAutenticacion = new ServicioAutenticacion(repositorioUsuarios);
