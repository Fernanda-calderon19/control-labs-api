// Los únicos roles permitidos. Estos textos son los mismos que guarda la base de datos.
// ADMIN significa administrador.
export const ROLES_DE_USUARIO = ['ADMIN', 'GUARDA', 'INSTRUCTOR'] as const;

export type RolDeUsuario = (typeof ROLES_DE_USUARIO)[number];

export const esRolDeUsuario = (valor: unknown): valor is RolDeUsuario =>
  typeof valor === 'string' && ROLES_DE_USUARIO.some((rol) => rol === valor);
