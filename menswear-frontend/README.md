# Loom & Field frontend
Open this folder in VS Code. Use Node.js 22.12 or newer.

~~~powershell
# Step 1. Install React and Vite.
npm install
# Step 2. Launch the storefront and open the Local URL printed in the terminal.
npm run dev
~~~

Start reading at src/App.jsx. The pages folder contains the catalog and bag screens, components contains the product card, hooks manages the saved bag, and services chooses the data source. Product photos are in public/images.

The default preview uses twenty bundled clothing products across four collections and three fictional premium labels. Filter by collection, brand, or category, pick a size, add items to your bag, and change quantities. Checkout becomes available when the backend is connected.

The bundled catalog is for preview mode. When `VITE_USE_API=true`, product and stock data come from PostgreSQL instead.

To use the full project's Express server later, run it on port 4000, create a .env.local file beside package.json with VITE_USE_API=true, then restart Vite. PostgreSQL credentials belong only in the backend configuration.
