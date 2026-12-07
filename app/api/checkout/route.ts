import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    if (!process.env.STRIPE_SECRET_KEY) return NextResponse.json({ error: 'Payments are not configured yet.' }, { status: 503 });
    const contentType = request.headers.get('content-type') || '';
    const input = contentType.includes('application/json') ? await request.json() : Object.fromEntries((await request.formData()).entries());
    const serviceId = typeof input.serviceId === 'string' ? input.serviceId : '';
    if (!serviceId) return NextResponse.json({ error: 'Choose a class first.' }, { status: 400 });
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    const { data: service, error } = await supabase.from('services').select('id,teacher_id,name,description,amount_cny').eq('id', serviceId).eq('active', true).single();
    if (error || !service) return NextResponse.json({ error: 'This class is not available.' }, { status: 404 });
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const origin = process.env.NEXT_PUBLIC_SITE_URL || request.headers.get('origin') || new URL(request.url).origin;
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['wechat_pay'],
      payment_method_options: { wechat_pay: { client: 'web' } },
      line_items: [{ price_data: { currency: 'cny', unit_amount: service.amount_cny * 100, product_data: { name: service.name, description: service.description || undefined } }, quantity: 1 }],
      metadata: { service_id: service.id, teacher_id: service.teacher_id },
      success_url: `${origin}/?payment=success`,
      cancel_url: `${origin}/?payment=cancelled`,
    });
    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Checkout creation failed:', error);
    return NextResponse.json({ error: 'Could not start payment. Please try again.' }, { status: 500 });
  }
}
