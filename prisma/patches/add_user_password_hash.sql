-- Para una base de datos que ya existe: agrega la columna donde se guarda la contraseña cifrada.
-- Se puede ejecutar varias veces sin problema.
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "password_hash" TEXT;
