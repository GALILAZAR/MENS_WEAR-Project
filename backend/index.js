import "dotenv/config";
import express from "express";
import cors from "cors";
import { fileURLToPath } from "node:url";

import pool from "./config/db.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import authRoutes from "./routes/authRoutes.js";

const app = express();

const configuredOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: configuredOrigins.length > 0 ? configuredOrigins : undefined,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(requestLogger);

app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 4000;

export async function startServer() {
  try {
    await pool.query("SELECT 1");
    const server = app.listen(PORT, () => {
      console.log(`API server listening on http://localhost:${PORT}`);
    });

    return server;
  } catch (err) {
    console.error("Database connection failed:", err.message);
    throw err;
  }
}

export { app };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  startServer().catch(() => process.exit(1));
}
