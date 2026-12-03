import 'dotenv/config';

// Datos que deben existir en el archivo .env
const variablesObligatorias = [
  'PGHOST',
  'PGPORT',
  'PGDATABASE',
  'PGUSER',
  'PGPASSWORD'
] as const;

const obtenerVariableObligatoria = (nombre: (typeof variablesObligatorias)[number]): string => {
  const valor = process.env[nombre];
  if (valor === undefined) {
    throw new Error(`Falta la variable ${nombre} en el archivo .env.`);
  }
  return valor;
};

// Arma la dirección de conexión a partir de los datos separados del .env.
// Así la contraseña nunca queda escrita completa en un solo texto dentro del archivo.
export const crearUrlDeConexion = (): string => {
  const variablesFaltantes = variablesObligatorias.filter((nombre) => !process.env[nombre]);
  if (variablesFaltantes.length > 0) {
    throw new Error(
      `Faltan variables de PostgreSQL en el archivo .env: ${variablesFaltantes.join(', ')}`
    );
  }

  const puerto = Number(process.env.PGPORT);
  if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65535) {
    throw new Error('PGPORT debe ser un número entero entre 1 y 65535.');
  }

  const direccion = new URL('postgresql://localhost');
  direccion.hostname = obtenerVariableObligatoria('PGHOST');
  direccion.port = String(puerto);
  direccion.username = encodeURIComponent(obtenerVariableObligatoria('PGUSER'));
  direccion.password = encodeURIComponent(obtenerVariableObligatoria('PGPASSWORD'));
  direccion.pathname = `/${encodeURIComponent(obtenerVariableObligatoria('PGDATABASE'))}`;
  direccion.searchParams.set('schema', process.env.PGSCHEMA || 'public');

  if (process.env.PGSSLMODE) {
    direccion.searchParams.set('sslmode', process.env.PGSSLMODE);
  }

  const direccionFinal = direccion.toString();
  process.env.DATABASE_URL = direccionFinal;
  return direccionFinal;
};
