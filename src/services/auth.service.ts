import bcrypt from 'bcryptjs';
import { DURACION_DEL_TOKEN_EN_SEGUNDOS, crearTokenDeAcceso } from '../auth/jwt';
import { UsuarioAutenticado } from '../auth/authenticated-user';
import { ErrorDeDominio } from '../errors/domain.error';
import { RepositorioUsuarios } from '../repositories/user.repository';

export class ServicioAutenticacion {
  constructor(private readonly repositorioUsuarios: RepositorioUsuarios) {}

  public async iniciarSesion(
    email: string,
    password: string
  ): Promise<{ accessToken: string; expiresIn: number; usuario: UsuarioAutenticado }> {
    const usuario = await this.repositorioUsuarios.buscarPorEmail(email.trim().toLowerCase());

    // bcrypt compara la contraseña escrita con la contraseña cifrada guardada.
    // La contraseña original nunca se guarda ni se puede recuperar.
    const contrasenaCoincide =
      usuario?.passwordHash !== null &&
      usuario?.passwordHash !== undefined &&
      (await bcrypt.compare(password, usuario.passwordHash));

    // Siempre el mismo mensaje, para no revelar si el email existe o no
    if (!usuario || !usuario.activo || !contrasenaCoincide) {
      throw new ErrorDeDominio('UNAUTHORIZED', 'Correo o contraseña incorrectos.');
    }

    const usuarioAutenticado: UsuarioAutenticado = {
      id: usuario.id,
      email: usuario.email,
      rol: usuario.rol
    };

    return {
      accessToken: crearTokenDeAcceso(usuarioAutenticado),
      expiresIn: DURACION_DEL_TOKEN_EN_SEGUNDOS,
      usuario: usuarioAutenticado
    };
  }
}
