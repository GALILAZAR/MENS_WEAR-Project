import pool from "../config/db.js";

// GET /api/products
export async function getAllProducts(req, res, next) {
  try {
    const productsRes = await pool.query(
      `SELECT id, name, category, colour, description, image, price
       FROM products
       ORDER BY id`
    );

    const variantsRes = await pool.query(
      `SELECT id, product_id, size, stock
       FROM variants
       ORDER BY product_id, id`
    );

    // Group variants under their parent product
    const variantMap = {};
    for (const v of variantsRes.rows) {
      if (!variantMap[v.product_id]) variantMap[v.product_id] = [];
      variantMap[v.product_id].push({ id: v.id, size: v.size, stock: v.stock });
    }

    const products = productsRes.rows.map((p) => ({
      ...p,
      variants: variantMap[p.id] || [],
    }));

    res.json(products);
  } catch (err) {
    next(err);
  }
}

