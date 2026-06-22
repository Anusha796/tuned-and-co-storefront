import { useState } from 'react';
import { useCart } from '../CartContext';

function formatPrice(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

export default function CartDrawer({ open, onClose, apiUrl }) {
  const { items, updateQuantity, removeItem, total } = useCart();
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState(null);

  async function handleCheckout() {
    setCheckingOut(true);
    setCheckoutError(null);

    try {
      const res = await fetch(`${apiUrl}/api/create-checkout-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({ id: i.id, quantity: i.quantity })),
        }),
      });

      if (!res.ok) throw new Error('Checkout failed');

      const { url } = await res.json();
      // Stripe-hosted checkout page — we redirect the browser there.
      // We never see or touch the customer's card number ourselves.
      window.location.href = url;
    } catch (err) {
      setCheckoutError('Something went wrong starting checkout. Try again.');
      setCheckingOut(false);
    }
  }

  return (
    <>
      <div
        className={`drawer-overlay ${open ? 'drawer-overlay--visible' : ''}`}
        onClick={onClose}
      />
      <aside className={`case-drawer ${open ? 'case-drawer--open' : ''}`}>
        <div className="case-drawer__header">
          <h2>Your case</h2>
          <button className="case-drawer__close" onClick={onClose} aria-label="Close cart">
            ×
          </button>
        </div>

        {items.length === 0 ? (
          <p className="case-drawer__empty">Nothing in the case yet.</p>
        ) : (
          <ul className="case-drawer__list">
            {items.map((item) => (
              <li key={item.id} className="case-drawer__item">
                <img src={item.image} alt={item.name} />
                <div className="case-drawer__item-info">
                  <h4>{item.name}</h4>
                  <p>{formatPrice(item.price)}</p>
                  <div className="qty-control">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                  </div>
                </div>
                <button
                  className="case-drawer__remove"
                  onClick={() => removeItem(item.id)}
                  aria-label={`Remove ${item.name}`}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="case-drawer__footer">
          <div className="case-drawer__total">
            <span>Total</span>
            <strong>{formatPrice(total)}</strong>
          </div>
          {checkoutError && <p className="status status--error">{checkoutError}</p>}
          <button
            className="checkout-btn"
            disabled={items.length === 0 || checkingOut}
            onClick={handleCheckout}
          >
            {checkingOut ? 'Redirecting to checkout…' : 'Checkout with Stripe'}
          </button>
          <p className="case-drawer__note">
            Test mode — use card 4242 4242 4242 4242, any future date, any CVC.
          </p>
        </div>
      </aside>
    </>
  );
}
