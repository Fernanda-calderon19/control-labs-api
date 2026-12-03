import { PrismaClient } from '@prisma/client';
import { esRolDeUsuario } from '../auth/roles';
import { RepositorioUsuarios, UsuarioConCredenciales } from './user.repository';

export class RepositorioUsuariosPrisma implements RepositorioUsuarios {
  constructor(private readonly baseDeDatos: PrismaClient) {}

  public async buscarPorEmail(email: string): Promise<UsuarioConCredenciales | null> {
    const usuario = await this.baseDeDatos.usuario.findUnique({ where: { email } });
    if (!usuario) {
      return null;
    }
    if (!esRolDeUsuario(usuario.rol)) {
      throw new Error(`Rol de usuario no reconocido en la base de datos: ${usuario.rol}`);
    }
    return {
      id: usuario.id,
      email: usuario.email,
      nombre: usuario.nombre,
      rol: usuario.rol,
      activo: usuario.activo,
      passwordHash: usuario.passwordHash
    };
  }
}
