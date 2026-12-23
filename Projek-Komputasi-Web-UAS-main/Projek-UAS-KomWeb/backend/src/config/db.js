import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;
const dbUrl = process.env.DATABASE_URL || "";
const isLocal = dbUrl.includes("localhost") || dbUrl.includes("127.0.0.1");

export const pool = new Pool({
  connectionString: dbUrl,
  ssl: isLocal ? false : { rejectUnauthorized: false },
  max: 15,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 20000,
});

pool.on("error", (err) => {
  console.error("[PostgreSQL Pool Error]", err.message);
});

/**
 * Eksekusi query SQL terparameterisasi ($1, $2, ...)
 */
export async function query(text, params = []) {
  return pool.query(text, params);
}

/**
 * Eksekusi blok transaksi atomik (BEGIN ... COMMIT / ROLLBACK)
 */
export async function withTransaction(callback) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
