// Uso: npm run contrasena:cifrar -- "MiContraseñaTemporal"
// Muestra la contraseña cifrada (hash de bcrypt) para guardarla en la columna password_hash.
// Nunca guardes la contraseña real en la base de datos ni en Git.
const bcrypt = require('bcryptjs');

const password = process.argv[2];
if (!password || Buffer.byteLength(password, 'utf8') > 72) {
  console.error('Escribe una contraseña de 1 a 72 bytes (límite de bcrypt).');
  process.exit(1);
}

bcrypt.hash(password, 12).then(console.log);
