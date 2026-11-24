import pg from "pg";

const { Pool } = pg;

const sslMode = process.env.DB_SSLMODE || process.env.PGSSLMODE;

const pool = new Pool({
  host: process.env.DB_HOST || process.env.PGHOST || "localhost",
  port: Number(process.env.DB_PORT || process.env.PGPORT) || 5432,
  database: process.env.DB_NAME || process.env.PGDATABASE || "menswear",
  user: process.env.DB_USER || process.env.PGUSER || "postgres",
  password: process.env.DB_PASSWORD || process.env.PGPASSWORD,
  ssl: sslMode === "require" ? { rejectUnauthorized: true } : undefined,
});

pool.on("error", (err) => {
  console.error("Unexpected database error:", err.message);
});

export default pool;

