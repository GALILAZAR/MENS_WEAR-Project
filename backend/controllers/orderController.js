import jwt from "jsonwebtoken";
import pool from "../config/db.js";

const JWT_SECRET =
  process.env.JWT_SECRET || "menswear-development-secret-change-in-production";

// GET /api/orders/mine
export async function getMyOrders(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT o.id, o.customer, o.phone, o.address, o.total, o.created_at,
              COALESCE(
                json_agg(json_build_object(
                  'name', p.name,
                  'colour', p.colour,
                  'size', v.size,
                  'quantity', oi.quantity,
                  'unit_price', oi.unit_price
                )) FILTER (WHERE oi.order_id IS NOT NULL),
                '[]'::json
              ) AS items
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
       LEFT JOIN variants v ON v.id = oi.variant_id
       LEFT JOIN products p ON p.id = v.product_id
       WHERE o.user_id = $1
       GROUP BY o.id
       ORDER BY o.created_at DESC
       LIMIT 50`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
}

// POST /api/orders
export async function createOrder(req, res, next) {
  const { customer, phone, address, items, requestKey } = req.body;

  // Extract optional user ID from Bearer token
  let userId = null;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      const decoded = jwt.verify(authHeader.slice(7), JWT_SECRET);
      userId = decoded?.id || null;
    } catch (_) {}
  }

  // ── Input validation ──────────────────────────────────────────────────────
  if (!customer || !phone || !address || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Missing required fields." });
  }
  if (!/^[6-9][0-9]{9}$/.test(phone)) {
    return res.status(400).json({ error: "Invalid phone number. Must be a 10-digit Indian mobile number." });
  }
  if (!requestKey) {
    return res.status(400).json({ error: "requestKey is required for idempotency." });
  }

  // ── Acquire DB client (handle connection failure gracefully) ─────────────
  let client;
  try {
    client = await pool.connect();
  } catch (err) {
    return next(err);
  }

  try {
    await client.query("BEGIN");

    // ── Idempotency: return same order on duplicate request ───────────────
    const existing = await client.query(
      "SELECT id, total FROM orders WHERE request_key = $1",
      [requestKey]
    );
    if (existing.rows.length > 0) {
      await client.query("COMMIT");
      return res.json(existing.rows[0]);
    }

    // ── Lock variant rows and validate stock ──────────────────────────────
    const variantIds = items.map((i) => i.variantId);
    const variantsRes = await client.query(
      `SELECT v.id, v.stock, p.price
       FROM variants v
       JOIN products p ON p.id = v.product_id
       WHERE v.id = ANY($1::int[])
       FOR UPDATE`,
      [variantIds]
    );

    const variantMap = {};
    for (const v of variantsRes.rows) variantMap[v.id] = v;

    let total = 0;
    for (const item of items) {
      const variant = variantMap[item.variantId];
      if (!variant) {
        await client.query("ROLLBACK");
        return res.status(400).json({ error: `Variant ${item.variantId} not found.` });
      }
      if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 10) {
        await client.query("ROLLBACK");
        return res.status(400).json({ error: "Quantity must be between 1 and 10." });
      }
      if (variant.stock < item.quantity) {
        await client.query("ROLLBACK");
        return res.status(409).json({ error: `Insufficient stock for variant ${item.variantId}.` });
      }
      total += variant.price * item.quantity;
    }

    // ── Insert order ──────────────────────────────────────────────────────
    const payloadHash = JSON.stringify(
      items.map((i) => ({ v: i.variantId, q: i.quantity })).sort((a, b) => a.v - b.v)
    );

    const orderRes = await client.query(
      `INSERT INTO orders (id, request_key, payload_hash, customer, phone, address, total, user_id)
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7)
       RETURNING id, total`,
      [requestKey, payloadHash, customer.trim(), phone.trim(), address.trim(), total, userId]
    );
    const order = orderRes.rows[0];

    // ── Insert line items and deduct stock ────────────────────────────────
    for (const item of items) {
      const { price } = variantMap[item.variantId];
      await client.query(
        `INSERT INTO order_items (order_id, variant_id, quantity, unit_price)
         VALUES ($1, $2, $3, $4)`,
        [order.id, item.variantId, item.quantity, price]
      );
      await client.query(
        "UPDATE variants SET stock = stock - $1 WHERE id = $2",
        [item.quantity, item.variantId]
      );
    }

    await client.query("COMMIT");
    res.status(201).json(order);
  } catch (err) {
    // Attempt rollback — ignore error if connection is already broken
    try { await client.query("ROLLBACK"); } catch (_) {}
    next(err);
  } finally {
    client.release();
  }
}

