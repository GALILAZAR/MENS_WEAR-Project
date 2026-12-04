import pg from "pg";

const { Pool } = pg;

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL is required. From the backend directory, copy .env.example to .env and set DATABASE_URL.",
  );
}

const sslMode = process.env.DB_SSLMODE;
const pool = new Pool({
  connectionString: databaseUrl,
  ssl: sslMode === "require" ? { rejectUnauthorized: true } : undefined,
});

pool.on("error", (err) => {
  console.error("Unexpected database error:", err.message);
});

export default pool;

