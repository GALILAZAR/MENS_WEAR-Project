import React, { useEffect, useState } from "react";
import { Storefront } from "./pages/Storefront";
import { Bag } from "./pages/Bag";
import { Login } from "./pages/Login";
import { useBag } from "./hooks/useBag";
import catalog from "./data/products.json";
import { money, previewMode, request } from "./services/api";
import { getStoredUser, logout } from "./services/auth";

export default function App() {
  const [user, setUser] = useState(getStoredUser);   // null = not logged in
  const [showLogin, setShowLogin] = useState(false);
  const [products, setProducts] = useState(previewMode ? catalog : null);
  const [error, setError] = useState("");
  const [page, setPage] = useState("shop");
  const [receipt, setReceipt] = useState(null);
  const [notice, setNotice] = useState("");
  const { bag, change, clear } = useBag();

  async function refresh() {
    try {
      setProducts(await request("products"));
      setError("");
    } catch {
      setError(
        "The catalog could not load. Check that the API and database are running.",
      );
    }
  }
  useEffect(() => {
    refresh();
  }, []);
  useEffect(() => {
    const id = setTimeout(() => setNotice(""), 2500);
    return () => clearTimeout(id);
  }, [notice]);
  if (showLogin) {
    return (
      <Login
        onSuccess={(u) => {
          setUser(u);
          setShowLogin(false);
        }}
        onCancel={() => setShowLogin(false)}
      />
    );
  }
  function navigate(next) {
    setPage(next);
    window.scrollTo(0, 0);
  }
  function showCollection() {
    navigate("shop");
    window.setTimeout(() => {
      document.getElementById("collection")?.scrollIntoView({
        behavior: "smooth",
      });
    }, 0);
  }
  return (
    <>
      <header className="site-header">
        <button className="brand" onClick={() => navigate("shop")}>
          Loom <i>&amp;</i> Field
        </button>
        <nav className="primary-nav" aria-label="Primary navigation">
          <button
            className={page !== "bag" && page !== "receipt" ? "active" : ""}
            onClick={() => navigate("shop")}
          >
            Shop
          </button>
          <button onClick={showCollection}>Collection</button>
        </nav>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          {user ? (
            <span style={{ fontSize: "0.85rem", color: "#48574e" }}>
              Hi, {user.name}
            </span>
          ) : (
            <button className="bag-button" onClick={() => setShowLogin(true)}>
              Sign in
            </button>
          )}
          <button
            className="bag-button"
            onClick={() => navigate("bag")}
          >
            <svg
              className="bag-icon"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2.5 3.5h2l2.2 10h9.5l2-7.5H5.4" />
              <circle cx="8" cy="17" r="1" />
              <circle cx="15" cy="17" r="1" />
            </svg>
            Bag <span>({bag.reduce((n, r) => n + r.quantity, 0)})</span>
          </button>
          {user && (
            <button
              className="bag-button"
              style={{ borderColor: "#c0392b", color: "#c0392b" }}
              onClick={() => { logout(); setUser(null); clear(); }}
            >
              Sign out
            </button>
          )}
        </div>
      </header>
      <main>
        {error && (
          <p role="alert">
            {error} <button onClick={refresh}>Retry</button>
          </p>
        )}
        {page === "receipt" && receipt ? (
          <section className="receipt">
            <h1>Order confirmed.</h1>
            <p>
              Order reference <strong>{receipt.id}</strong>
            </p>
            <p>Pay {money(receipt.total)} on delivery.</p>
            <button onClick={() => navigate("shop")}>Continue shopping</button>
          </section>
        ) : !products ? (
          !error && <p role="status">Loading collection…</p>
        ) : page === "bag" ? (
          <Bag
            bag={bag}
            products={products}
            change={change}
            refresh={refresh}
            back={() => navigate("shop")}
            complete={(order) => {
              setReceipt(order);
              clear();
              navigate("receipt");
              refresh();
            }}
          />
        ) : (
          <Storefront
            products={products}
            bag={bag}
            add={(id, n, name) => {
              change(id, n);
              setNotice(name + " added to bag (" + n + ").");
            }}
          />
        )}
      </main>
      <div className={notice ? "toast" : ""} role="status">
        {notice}
      </div>
      <footer>
        Loom &amp; Field <span>Menswear collection</span>
      </footer>
    </>
  );
}
