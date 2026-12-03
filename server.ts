// Punto de entrada: lee el .env, se conecta a PostgreSQL y recién entonces enciende el servidor.
import 'dotenv/config';
import aplicacion from './src/app';
import { prisma } from './src/db/prisma';

const puerto = Number(process.env.PORT ?? 3000);

const iniciarServidor = async (): Promise<void> => {
  await prisma.$connect();

  const servidor = aplicacion.listen(puerto, () => {
    console.log(`Servidor ControlLabs corriendo en http://localhost:${puerto}`);
  });

  // Al cerrar con Ctrl+C se deja de recibir peticiones y se cierra la conexión
  let cerrando = false;
  const cerrar = (senal: string): void => {
    if (cerrando) return;
    cerrando = true;
    console.info(`Señal ${senal}: cerrando servidor y conexión a PostgreSQL.`);
    servidor.close(() => {
      void prisma.$disconnect();
    });
  };
  process.once('SIGINT', () => cerrar('SIGINT'));
  process.once('SIGTERM', () => cerrar('SIGTERM'));
};

iniciarServidor().catch((error: unknown) => {
  console.error(
    'No se pudo iniciar ControlLabs o conectar con PostgreSQL. Revisa PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD y que el servidor de base de datos esté encendido.',
    error instanceof Error ? error.name : error
  );
  process.exitCode = 1;
  void prisma.$disconnect();
});
