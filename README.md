# Loom & Field

A React storefront with an Express and PostgreSQL backend.

## Structure

- `frontend/` - React and Vite application
- `backend/` - Express API and PostgreSQL access

## Local setup

Requirements: Node.js 22.12 or newer and PostgreSQL.

```powershell
npm install --prefix frontend
npm install --prefix backend
Copy-Item backend/.env.example backend/.env
```

Update `backend/.env`, then start the applications in separate terminals:

```powershell
npm run dev:backend
npm run dev:frontend
```

Frontend: `http://localhost:5173`

API: `http://localhost:4000`
