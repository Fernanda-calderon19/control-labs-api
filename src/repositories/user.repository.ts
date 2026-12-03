import { RolDeUsuario } from '../auth/roles';

export interface UsuarioConCredenciales {
  id: string;
  email: string;
  nombre: string;
  rol: RolDeUsuario;
  activo: boolean;
  passwordHash: string | null;
}

export interface RepositorioUsuarios {
  buscarPorEmail(email: string): Promise<UsuarioConCredenciales | null>;
}
