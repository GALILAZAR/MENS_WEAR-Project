import React, { useState } from "react";
import { money } from "../services/api";
export function ProductCard({ product, add, bag }) {
  const [selected, setSelected] = useState("");
  const variant = product.variants.find((v) => v.id === Number(selected));
  const count = bag.find((row) => row.variantId === variant?.id)?.quantity || 0;
  return (
    <article className="product">
      <img
        loading="lazy"
        src={"/images/" + product.image + ".webp"}
        alt={product.colour + " " + product.name}
      />
      <div className="row">
        <h3>{product.name}</h3>
        <strong>{money(product.price)}</strong>
      </div>
      {product.brand && (
        <p className="product-brand">
          {product.brand}
          {product.collection ? ` · ${product.collection}` : ""}
        </p>
      )}
      <p className="colour">{product.colour}</p>
      <p>{product.description}</p>
      <form
        className="buy"
        onSubmit={(e) => {
          e.preventDefault();
          add(variant.id, count + 1, product.name);
        }}
      >
        <select
          aria-label={"Size for " + product.name}
          required
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
        >
          <option value="">Size</option>
          {product.variants.map((v) => (
            <option key={v.id} value={v.id} disabled={!v.stock}>
              {v.size}
              {v.stock ? "" : " · sold out"}
            </option>
          ))}
        </select>
        <button disabled={variant && count >= Math.min(10, variant.stock)}>
          Add to bag
        </button>
      </form>
    </article>
  );
}
