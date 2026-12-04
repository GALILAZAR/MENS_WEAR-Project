import pg from "pg";

const { Pool } = pg;

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL is required. Copy backend/.env.example to backend/.env.",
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

