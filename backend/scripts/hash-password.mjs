/**
 * Uso: node scripts/hash-password.mjs "miContraseña"
 * Copie el hash en la columna contrasena_hash de MySQL.
 */
import bcrypt from 'bcryptjs';

const pwd = process.argv[2];
if (!pwd) {
  console.error('Uso: node scripts/hash-password.mjs "contraseña"');
  process.exit(1);
}
console.log(bcrypt.hashSync(pwd, 10));
