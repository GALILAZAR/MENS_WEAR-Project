# Menswear Server

Express + PostgreSQL backend for the **Loom & Field** menswear storefront.

## Setup

```bash
cd backend
cp .env.example .env
npm install
npm run dev      # auto-restarts on file changes (Node 18+)
# or
npm start
```

Set `DATABASE_URL` and `JWT_SECRET` in `.env` before starting the API.
Keep real credentials in `.env`; do not put them in `.env.example`.

## Seed the product catalog

The storefront catalog is maintained in `../frontend/src/data/products.json`.
To add catalog entries to PostgreSQL without changing existing products, run:

```bash
npm run seed:catalog
```

The seed is safe to rerun; existing product and variant IDs are left unchanged.
Product images are bundled under the Unsplash License; see
`../frontend/public/images/SOURCES.md`.

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/products` | All products with live stock |
| POST | `/api/orders` | Place an order (validates & deducts stock) |
| GET | `/api/orders/mine` | Authenticated user's order history |
| GET | `/api/auth/me` | Authenticated user's account details |
| GET | `/api/auth/login-history` | Authenticated user's sign-in history |
| GET | `/api/health` | Database health check |

The account and history endpoints require a valid Bearer token.

## Environment variables (`.env`)

```
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/menswear
PORT=4000
JWT_SECRET=your-long-random-secret
CORS_ORIGIN=http://localhost:5173
```

