import { defineConfig } from 'prisma/config';
import { crearUrlDeConexion } from './src/db/database-url';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  datasource: {
    url: crearUrlDeConexion()
  }
});
