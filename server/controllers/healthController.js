import pool from "../config/db.js";

// GET /api/health
export async function healthCheck(req, res) {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: process.env.DB_NAME });
  } catch {
    res.status(503).json({ status: "error", message: "Database unreachable." });
  }
}

