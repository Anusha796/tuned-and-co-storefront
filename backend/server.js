// server.js
// Backend for the guitar store demo. Two jobs:
//  1. Serve the product catalog (normally this would come from a database)
//  2. Create a Stripe Checkout Session when the customer wants to pay
//
// IMPORTANT: this uses Stripe TEST MODE keys. Test mode talks to the real
// Stripe API and runs the real integration code, but no real money moves.
// Use Stripe's test card 4242 4242 4242 4242 (any future date, any CVC)
// to simulate a successful payment.

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Stripe = require('stripe');

const app = express();
app.use(cors());
app.use(express.json());

// Stripe is initialized with the SECRET key. This must NEVER be exposed
// to the frontend/browser — it only ever lives here, on the server.
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// --- Product catalog -------------------------------------------------
// In a real store this would live in a database. Prices are in the
// smallest currency unit (cents) because that's what Stripe expects.
const PRODUCTS = [
  {
    id: 'gtr-001',
    name: 'Maple Top Dreadnought',
    description: 'Solid spruce top, mahogany back and sides. Warm, balanced tone.',
    price: 84900, // $849.00
    image: 'https://images.unsplash.com/photo-1525201548942-d8732f6617a0?w=600',
  },
  {
    id: 'gtr-002',
    name: 'Single-Cut Electric',
    description: 'Mahogany body, humbucker pickups. Built for sustain.',
    price: 129900, // $1,299.00
    image: 'https://images.unsplash.com/photo-1564186763535-ebb21ef5277f?w=600',
  },
  {
    id: 'gtr-003',
    name: 'Travel Parlor Acoustic',
    description: 'Compact body, full voice. Built for life on the road.',
    price: 54900, // $549.00
    image: 'https://images.unsplash.com/photo-1556449895-a33c9dba33dd?w=600',
  },
  {
    id: 'gtr-004',
    name: 'Vintage Tube Amp 15W',
    description: 'Hand-wired, all-tube circuit. Breaks up beautifully at volume.',
    price: 64900, // $649.00
    image: 'https://images.unsplash.com/photo-1555638304-b40b8c75b8e9?w=600',
  },
];

// GET /api/products — returns the catalog
app.get('/api/products', (req, res) => {
  res.json(PRODUCTS);
});

// POST /api/create-checkout-session
// Body: { items: [{ id, quantity }, ...] }
//
// This is the core Stripe integration: we take the cart, look up real
// prices SERVER-SIDE (never trust prices sent from the browser — a
// customer could tamper with them), and ask Stripe to create a Checkout
// Session. Stripe hosts the actual payment page, so we never handle raw
// card numbers ourselves.
app.post('/api/create-checkout-session', async (req, res) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty.' });
    }

    const line_items = items.map((cartItem) => {
      const product = PRODUCTS.find((p) => p.id === cartItem.id);
      if (!product) {
        throw new Error(`Unknown product id: ${cartItem.id}`);
      }
      return {
        price_data: {
          currency: 'usd',
          product_data: {
            name: product.name,
            images: [product.image],
          },
          unit_amount: product.price, // server-trusted price, not client-trusted
        },
        quantity: cartItem.quantity || 1,
      };
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items,
      success_url: `${process.env.CLIENT_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/cart`,
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error('Checkout session error:', err.message);
    res.status(500).json({ error: 'Could not create checkout session.' });
  }
});

// GET /api/session/:id — used by the success page to confirm payment
// status and show an order summary back to the customer.
app.get('/api/session/:id', async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(req.params.id);
    res.json({
      status: session.payment_status,
      amount_total: session.amount_total,
      customer_email: session.customer_details?.email,
    });
  } catch (err) {
    res.status(404).json({ error: 'Session not found.' });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Guitar store backend running on http://localhost:${PORT}`);
});
