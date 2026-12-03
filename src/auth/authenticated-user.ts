import { RolDeUsuario } from './roles';

// Datos de la persona que inició sesión. Se guardan en solicitud.user.
export interface UsuarioAutenticado {
  id: string;
  email: string;
  rol: RolDeUsuario;
}

// Le dice a TypeScript que la petición de Express ahora puede traer "usuario".
declare global {
  namespace Express {
    interface Request {
      user?: UsuarioAutenticado;
    }
  }
}
