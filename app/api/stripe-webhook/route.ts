import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const signature = request.headers.get('stripe-signature');
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const stripeSecret = process.env.STRIPE_SECRET_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!signature || !webhookSecret || !stripeSecret || !supabaseUrl || !serviceRoleKey) return NextResponse.json({ error: 'Webhook is not configured.' }, { status: 400 });
  const stripe = new Stripe(stripeSecret);
  let event: Stripe.Event;
  try { event = stripe.webhooks.constructEvent(await request.text(), signature, webhookSecret); }
  catch { return NextResponse.json({ error: 'Invalid signature.' }, { status: 400 }); }

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status === 'paid' || event.type === 'checkout.session.async_payment_succeeded') {
      const supabase = createClient(supabaseUrl, serviceRoleKey);
      const { error } = await supabase.from('payments').upsert({
        checkout_session_id: session.id,
        service_id: session.metadata?.service_id,
        teacher_id: session.metadata?.teacher_id,
        amount_cny: session.amount_total ? Math.round(session.amount_total / 100) : 0,
        currency: session.currency,
        status: 'paid',
      }, { onConflict: 'checkout_session_id' });
      if (error) { console.error('Could not record paid checkout:', error); return NextResponse.json({ error: 'Could not record payment.' }, { status: 500 }); }
    }
  }
  return NextResponse.json({ received: true });
}
