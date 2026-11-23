import React, { useState } from "react";
import { ProductCard } from "../components/ProductCard";
export function Storefront({ products, bag, add }) {
  const [collection, setCollection] = useState("All");
  const [brand, setBrand] = useState("All");
  const [category, setCategory] = useState("All");
  const collections = [
    "All",
    ...new Set(products.map((p) => p.collection).filter(Boolean)),
  ];
  const brands = ["All", ...new Set(products.map((p) => p.brand).filter(Boolean))];
  const categories = ["All", ...new Set(products.map((p) => p.category))];
  const filteredProducts = products.filter(
    (p) =>
      (collection === "All" || p.collection === collection) &&
      (brand === "All" || p.brand === brand) &&
      (category === "All" || p.category === category),
  );
  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">The menswear edit</span>
          <h1>
            Everyday
            <br />
            <i>essentials.</i>
          </h1>
          <p>
            Considered cuts, natural textures and layers for life in motion.
          </p>
          <a className="cta" href="#collection">
            Shop the collection
          </a>
        </div>
        <img
          src="/images/campaign.webp"
          alt="Model wearing the tobacco suede bomber in afternoon sunlight"
        />
      </section>
      <section id="collection">
        <div className="collection-top">
          <h2>The collection</h2>
          <div className="collection-filters">
            <div className="filter-row">
              <span>Collections</span>
              <nav aria-label="Collections">
                {collections.map((name) => (
                  <button
                    key={name}
                    aria-pressed={collection === name}
                    onClick={() => setCollection(name)}
                  >
                    {name}
                  </button>
                ))}
              </nav>
            </div>
            <div className="filter-row">
              <span>Premium brands</span>
              <nav aria-label="Premium brands">
                {brands.map((name) => (
                  <button
                    key={name}
                    aria-pressed={brand === name}
                    onClick={() => setBrand(name)}
                  >
                    {name}
                  </button>
                ))}
              </nav>
            </div>
            <div className="filter-row">
              <span>Categories</span>
              <nav aria-label="Product categories">
                {categories.map((name) => (
                  <button
                    key={name}
                    aria-pressed={category === name}
                    onClick={() => setCategory(name)}
                  >
                    {name}
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </div>
        <div className="grid">
          {filteredProducts.map((p) => (
            <ProductCard key={p.id} product={p} add={add} bag={bag} />
          ))}
        </div>
      </section>
    </>
  );
}
