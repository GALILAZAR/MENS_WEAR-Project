# Menswear Server

Express + PostgreSQL backend for the **Loom & Field** menswear storefront.

## Setup

```bash
cd server
npm install
npm run dev      # auto-restarts on file changes (Node 18+)
# or
npm start
```

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/products` | All products with live stock |
| POST | `/api/orders` | Place an order (validates & deducts stock) |
| GET | `/api/health` | Database health check |

## Environment variables (`.env`)

```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=menswear
DB_USER=postgres
DB_PASSWORD=your_password
PORT=4000
```

