import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { pool } from "../src/config/db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbDir = path.resolve(__dirname, "../../database");

async function initDatabase() {
  try {
    const schemaSql = fs.readFileSync(path.join(dbDir, "schema.sql"), "utf-8");
    const seedSql = fs.readFileSync(path.join(dbDir, "seed.sql"), "utf-8");

    console.log("Menjalankan schema.sql...");
    await pool.query(schemaSql);
    console.log("schema.sql berhasil dieksekusi.");

    const cekSeed = await pool.query(
      "SELECT COUNT(*)::int AS total FROM users",
    );
    if (cekSeed.rows[0].total === 0) {
      console.log("Menjalankan seed.sql...");
      await pool.query(seedSql);
      console.log("seed.sql berhasil dieksekusi.");
    } else {
      console.log("Data awal sudah tersedia, melewati seed.sql.");
    }

    console.log("Inisialisasi database ForkaTrack selesai!");
  } catch (error) {
    console.error("Gagal inisialisasi database:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

initDatabase();
