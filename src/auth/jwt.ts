import jsonwebtoken from 'jsonwebtoken';
import { esRolDeUsuario } from './roles';
import { UsuarioAutenticado } from './authenticated-user';

// Un token web de JSON (JSON Web Token) es un texto firmado que la API entrega
// después de comprobar la contraseña. La firma permite detectar si alguien lo cambió.
// OJO: el contenido del token se puede leer, por eso nunca lleva contraseñas.
const EMISOR = 'controllabs-api';
const AUDIENCIA = 'controllabs-client';
const DURACION_DEL_TOKEN_EN_SEGUNDOS = 900; // 15 minutos

const obtenerSecreto = (): string => {
  const secreto = process.env.JWT_SECRET;
  if (!secreto || Buffer.byteLength(secreto, 'utf8') < 32) {
    throw new Error('JWT_SECRET debe estar configurado con al menos 32 caracteres.');
  }
  return secreto;
};

export const crearTokenDeAcceso = (usuario: UsuarioAutenticado): string =>
  jsonwebtoken.sign({ email: usuario.email, rol: usuario.rol }, obtenerSecreto(), {
    algorithm: 'HS256', // nombre técnico del algoritmo de firma
    audience: AUDIENCIA,
    expiresIn: DURACION_DEL_TOKEN_EN_SEGUNDOS,
    issuer: EMISOR,
    subject: usuario.id
  });

// Si el token es falso, está alterado o venció, jsonwebtoken.verify lanza un error.
export const verificarTokenDeAcceso = (token: string): UsuarioAutenticado | null => {
  const contenido = jsonwebtoken.verify(token, obtenerSecreto(), {
    algorithms: ['HS256'],
    audience: AUDIENCIA,
    issuer: EMISOR
  });

  if (
    typeof contenido === 'string' ||
    typeof contenido.sub !== 'string' ||
    typeof contenido.email !== 'string' ||
    !esRolDeUsuario(contenido.rol)
  ) {
    return null;
  }

  return { id: contenido.sub, email: contenido.email, rol: contenido.rol };
};

export { DURACION_DEL_TOKEN_EN_SEGUNDOS };
