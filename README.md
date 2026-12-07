# WeChatPAyble

A small English-class storefront with teacher-managed CNY prices, Stripe Checkout, and scannable WeChat Pay QR codes.

## What is included

- Public class storefront with 1v1, 1v2, group, or any teacher-defined offering.
- Supabase email/password sign-in and row-level access control for teacher-owned classes.
- Teachers can add offerings and choose whole-number prices in CNY. Suggested starting prices: 1v2 ¥115 and 1v1 ¥230; set the group price with the teacher.
- Each QR code opens a Stripe Checkout session using WeChat Pay. It is a one-time checkout link, not a permanent reusable QR; create a fresh QR/session when needed.
- Stripe webhook records successful payments in Supabase for the owning teacher.

**Subscriptions:** Stripe WeChat Pay is a one-time payment method, not recurring subscription billing. This MVP deliberately does not create subscription checkout sessions. Sell lessons or lesson packages as one-time purchases; another payment method/provider would be needed for recurring billing.

## Run locally

1. Install Node.js 20 or newer and run `npm install`.
2. Create a Supabase project. In **Authentication → Providers**, enable email/password sign-in. Create teacher users from the Supabase dashboard; public self-registration is not provided.
3. Run `supabase/schema.sql` in the Supabase SQL Editor.
4. Copy `.env.example` to `.env.local` and fill in the Supabase URL, anon key, service-role key, Stripe test secret key, and site URL. Never expose the Supabase service-role key or Stripe secret in browser code.
5. In Stripe Dashboard, verify WeChat Pay is enabled for the Spain account. Test mode first.
6. Configure a Stripe webhook to `https://YOUR_SITE/api/stripe-webhook`, listening for `checkout.session.completed` and `checkout.session.async_payment_succeeded`, and copy its signing secret to `STRIPE_WEBHOOK_SECRET`.
7. Run `npm run dev`, open `http://localhost:3000`, then sign in at `/teacher`.

## Notes before launch

- Test a CNY charge and QR scan end-to-end in Stripe test mode; ensure Stripe accepts the account/currency combination for your Spain-based account.
- The example is a starter, not a substitute for production review. Add legal pages, privacy/cookie notices, class scheduling/fulfillment, refund terms, support contact, and account recovery before taking live payments.
- Supabase RLS allows users with accounts to manage only their own offerings. Create teacher accounts yourself in Supabase Auth and disable open signups.
- A Checkout QR expires with its Stripe session; teachers can generate a fresh one. QR creation does not itself mean a payment succeeded. Use the webhook/dashboard as the source of truth.
- The supplied prices are guidance only; each teacher creates their own listings and prices. Set group-class pricing with the teachers.
