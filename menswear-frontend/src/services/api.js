import products from "../data/products.json";
export const previewMode = import.meta.env.VITE_USE_API !== "true";
// Step 4. React requests JSON from Express. Vite forwards /api during development.
export async function request(path, options) {
  // Use the bundled catalog while developing without the Express server.
  if (previewMode) {
    if (path === "products") return products;
    throw new Error("Connect the Express API to place an order.");
  }
  const token = localStorage.getItem("token");
  const headers = {
    ...(options?.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  const response = await fetch("/api/" + path, { ...options, headers });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed.");
  return data;
}
export const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
