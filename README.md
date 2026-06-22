# Tuned & Co. — E-commerce Storefront with Stripe Checkout

A small full-stack storefront demo built to learn and demonstrate real
Stripe payment integration: product catalog, cart, and a working
Stripe Checkout flow.

**Live demo:** _(add your deployed link here once you deploy)_

## What this project actually demonstrates

- **React frontend** (Vite + React Router) — product grid, cart state via
  Context, a sliding cart drawer.
- **Node/Express backend** — serves the product catalog and creates
  Stripe Checkout Sessions.
- **Real Stripe integration (test mode)** — the backend creates a
  [Stripe Checkout Session](https://stripe.com/docs/payments/checkout)
  server-side, the customer is redirected to Stripe's hosted payment
  page, and on success we verify the session and show order
  confirmation. The app never touches raw card numbers — that's the
  point of using Checkout rather than building a custom card form.
- **Server-trusted pricing** — prices are looked up from the backend's
  product list, not taken from whatever the browser sends, so a
  tampered request can't pay less than the real price.

## Why test mode

This uses Stripe's **test mode** keys (`sk_test_…` / `pk_test_…`).
That means it calls the real Stripe API and runs the real integration
code path, but no real money moves and no real cards are charged.
Use Stripe's test card to pay: `4242 4242 4242 4242`, any future
expiry, any CVC, any ZIP.

## Running it locally

### Backend
```
cd backend
npm install
cp .env.example .env   # then add your Stripe TEST secret key
npm start
```
Get a free Stripe test key at https://dashboard.stripe.com/test/apikeys
— no business verification needed for test mode.

### Frontend
```
cd frontend
npm install
cp .env.example .env   # point VITE_API_URL at your backend
npm run dev
```

## What I'd build next

- Webhook handling (`checkout.session.completed`) so order
  confirmation doesn't depend on the customer's browser successfully
  reaching the success page.
- A real database instead of an in-memory product array.
- Inventory/stock tracking.
