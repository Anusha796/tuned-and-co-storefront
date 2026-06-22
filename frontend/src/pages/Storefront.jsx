import { useEffect, useState } from 'react';
import { useCart } from '../CartContext';
import CartDrawer from '../components/CartDrawer';
import ProductCard from '../components/ProductCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function Storefront() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const { count } = useCart();

  useEffect(() => {
    fetch(`${API_URL}/api/products`)
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => {
        setError('Could not reach the shop. Is the backend running?');
        setLoading(false);
      });
  }, []);

  return (
    <div className="page">
      <header className="topbar">
        <div className="topbar__mark">
          <span className="topbar__mark-bug">⟁</span>
          <span className="topbar__mark-text">Tuned&nbsp;&amp;&nbsp;Co.</span>
        </div>
        <nav className="topbar__nav">
          <span>Instruments</span>
          <span>Amps</span>
          <span>Workshop</span>
        </nav>
        <button className="cart-toggle" onClick={() => setCartOpen(true)}>
          Case ({count})
        </button>
      </header>

      <section className="hero">
        <p className="hero__eyebrow">Hand-checked, bench-ready</p>
        <h1 className="hero__title">
          Instruments worth
          <br />
          breaking in.
        </h1>
        <p className="hero__sub">
          Every piece set up and play-tested before it ships. No factory
          seconds, no guesswork.
        </p>
      </section>

      <main className="catalog">
        {loading && <p className="status">Loading the shelf…</p>}
        {error && <p className="status status--error">{error}</p>}
        <div className="catalog__grid">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </main>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} apiUrl={API_URL} />
    </div>
  );
}
