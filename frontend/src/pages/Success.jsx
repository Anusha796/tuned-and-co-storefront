import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useCart } from '../CartContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function Success() {
  const [params] = useSearchParams();
  const sessionId = params.get('session_id');
  const [session, setSession] = useState(null);
  const [error, setError] = useState(null);
  const { clearCart } = useCart();

  useEffect(() => {
    if (!sessionId) {
      setError('No session found.');
      return;
    }
    fetch(`${API_URL}/api/session/${sessionId}`)
      .then((res) => res.json())
      .then((data) => {
        setSession(data);
        clearCart();
      })
      .catch(() => setError('Could not confirm this order.'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  return (
    <div className="page success-page">
      <div className="success-card">
        {error && <p className="status status--error">{error}</p>}
        {!error && !session && <p className="status">Confirming your order…</p>}
        {session && (
          <>
            <span className="success-card__bug">⟁</span>
            <h1>Order confirmed</h1>
            <p>
              Payment status: <strong>{session.status}</strong>
            </p>
            <p>
              Total charged:{' '}
              <strong>${(session.amount_total / 100).toFixed(2)}</strong>
            </p>
            <p className="success-card__note">
              This was a Stripe test-mode payment — no real money moved.
            </p>
          </>
        )}
        <Link to="/" className="success-card__back">
          Back to the shop
        </Link>
      </div>
    </div>
  );
}
