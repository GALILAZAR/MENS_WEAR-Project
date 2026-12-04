import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";

const JWT_SECRET =
  process.env.JWT_SECRET || "menswear-development-secret-change-in-production";
const SALT_ROUNDS = 10;

// Helper to extract client IP and User-Agent
function getClientMeta(req) {
  const forwarded = req.headers["x-forwarded-for"];
  const ip = forwarded
    ? forwarded.split(",")[0].trim()
    : req.socket?.remoteAddress || req.ip || "unknown";

  const userAgent = req.headers["user-agent"] || "unknown";
  return { ip, userAgent };
}

// ── POST /api/auth/register ───────────────────────────────────────────────────
export async function register(req, res, next) {
  const { name, email, password } = req.body;
  const { ip, userAgent } = getClientMeta(req);

  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email and password are required." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Invalid email address." });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters." });
  }

  const normalizedEmail = email.toLowerCase().trim();

  try {
    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [normalizedEmail]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }

    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, last_login_at, last_login_ip)
       VALUES ($1, $2, $3, now(), $4)
       RETURNING id, name, email, created_at, last_login_at, last_login_ip`,
      [name.trim(), normalizedEmail, password_hash, ip]
    );
    const user = result.rows[0];

    // Log the initial registration & login event in user_login_details
    await pool.query(
      `INSERT INTO user_login_details (user_id, email, ip_address, user_agent, status)
       VALUES ($1, $2, $3, $4, 'REGISTER')`,
      [user.id, user.email, ip, userAgent]
    );

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });

    res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        last_login_at: user.last_login_at,
      },
    });
  } catch (err) {
    next(err);
  }
}

// ── POST /api/auth/login ──────────────────────────────────────────────────────
export async function login(req, res, next) {
  const { email, password } = req.body;
  const { ip, userAgent } = getClientMeta(req);

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const normalizedEmail = email.toLowerCase().trim();

  try {
    const result = await pool.query(
      "SELECT id, name, email, password_hash FROM users WHERE email = $1",
      [normalizedEmail]
    );

    // 1. Account not found
    if (result.rows.length === 0) {
      // Record failed attempt in user_login_details
      await pool.query(
        `INSERT INTO user_login_details (user_id, email, ip_address, user_agent, status)
         VALUES (NULL, $1, $2, $3, 'FAILED_USER_NOT_FOUND')`,
        [normalizedEmail, ip, userAgent]
      );
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const user = result.rows[0];
    const match = await bcrypt.compare(password, user.password_hash);

    // 2. Wrong password
    if (!match) {
      // Record failed attempt in user_login_details
      await pool.query(
        `INSERT INTO user_login_details (user_id, email, ip_address, user_agent, status)
         VALUES ($1, $2, $3, $4, 'FAILED_INVALID_PASSWORD')`,
        [user.id, user.email, ip, userAgent]
      );
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // 3. Successful login
    // Update users table with latest login info
    const updateResult = await pool.query(
      `UPDATE users
       SET last_login_at = now(), last_login_ip = $1
       WHERE id = $2
       RETURNING last_login_at, last_login_ip`,
      [ip, user.id]
    );
    const updated = updateResult.rows[0];

    // Record successful login in user_login_details table
    await pool.query(
      `INSERT INTO user_login_details (user_id, email, ip_address, user_agent, status)
       VALUES ($1, $2, $3, $4, 'SUCCESS')`,
      [user.id, user.email, ip, userAgent]
    );

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        last_login_at: updated?.last_login_at || new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
}

// ── GET /api/auth/me ─────────────────────────────────────────────────────────
export async function getMe(req, res, next) {
  try {
    const result = await pool.query(
      "SELECT id, name, email, created_at, last_login_at, last_login_ip FROM users WHERE id = $1",
      [req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
}

// ── GET /api/auth/login-history ──────────────────────────────────────────────
export async function getLoginHistory(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT id, email, ip_address, user_agent, status, login_at
       FROM user_login_details
       WHERE user_id = $1
       ORDER BY login_at DESC
       LIMIT 50`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}
