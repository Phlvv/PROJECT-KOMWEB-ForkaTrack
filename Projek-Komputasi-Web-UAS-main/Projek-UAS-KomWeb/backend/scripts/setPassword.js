// backend/scripts/setPassword.js
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import pg from 'pg';

const [email, password] = process.argv.slice(2);
if (!email || !password || password.length < 8) {
  console.log('Pakai: node scripts/setPassword.js EMAIL PASSWORD_BARU (min. 8 karakter)');
  process.exit(1);
}
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: false } });
const hash = await bcrypt.hash(password, 10);
const r = await pool.query('UPDATE users SET password_hash=$1 WHERE email=$2 RETURNING email', [hash, email.toLowerCase()]);
console.log(r.rowCount ? `Password ${r.rows[0].email} diganti.` : 'Email tidak ditemukan.');
await pool.end();