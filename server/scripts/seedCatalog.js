import "dotenv/config";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import pool from "../config/db.js";

const serverDirectory = dirname(fileURLToPath(import.meta.url));
const catalogPath = resolve(
  serverDirectory,
  "../../menswear-frontend/src/data/products.json",
);
const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
const productsToSeed = catalog.filter((product) => product.id > 6);

const client = await pool.connect();
let productsAdded = 0;
let variantsAdded = 0;

try {
  await client.query("BEGIN");

  for (const product of productsToSeed) {
    const result = await client.query(
      `INSERT INTO products (id, name, category, colour, description, image, price)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (id) DO NOTHING`,
      [
        product.id,
        product.name,
        product.category,
        product.colour,
        product.description,
        product.image,
        product.price,
      ],
    );
    productsAdded += result.rowCount;

    for (const variant of product.variants) {
      const variantResult = await client.query(
        `INSERT INTO variants (product_id, size, stock)
         VALUES ($1, $2, $3)
         ON CONFLICT (product_id, size) DO NOTHING`,
        [product.id, variant.size, variant.stock],
      );
      variantsAdded += variantResult.rowCount;
    }
  }

  await client.query("COMMIT");
  console.log(
    `Added ${productsAdded} products and ${variantsAdded} variants; existing records were unchanged.`,
  );
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
