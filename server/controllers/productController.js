import pool from "../config/db.js";

// GET /api/products
export async function getAllProducts(req, res, next) {
  try {
    const search = typeof req.query.search === "string"
      ? req.query.search.trim()
      : "";
    const params = search ? [`%${search.replace(/[%_\\]/g, "\\$&")}%`] : [];
    const searchClause = search
      ? ` WHERE (name ILIKE $1 ESCAPE '\\'
                OR category ILIKE $1 ESCAPE '\\'
                OR colour ILIKE $1 ESCAPE '\\'
                OR COALESCE(description, '') ILIKE $1 ESCAPE '\\')`
      : "";

    const productsRes = await pool.query(
      `SELECT id, name, category, colour, description, image, price
       FROM products
       ${searchClause}
       ORDER BY id`,
      params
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

