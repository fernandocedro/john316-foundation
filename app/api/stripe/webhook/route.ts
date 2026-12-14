import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type Stripe from 'stripe';
import { stripe, stripeConfigured } from '@/lib/stripe';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!stripeConfigured() || !secret?.startsWith('whsec_')) {
    return NextResponse.json({ error: 'Webhook não configurado.' }, { status: 503 });
  }
  const signature = req.headers.get('stripe-signature');
  if (!signature) return NextResponse.json({ error: 'Assinatura ausente.' }, { status: 400 });
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: 'Assinatura inválida.' }, { status: 400 });
  }
  if (event.livemode !== /^(sk|rk)_live_/.test(process.env.STRIPE_SECRET_KEY ?? '')) {
    return NextResponse.json({ error: 'Ambiente incompatível.' }, { status: 400 });
  }
  if (event.type !== 'checkout.session.completed' && event.type !== 'checkout.session.async_payment_succeeded') {
    return NextResponse.json({ received: true, ignored: true });
  }
  const session = event.data.object as Stripe.Checkout.Session;
  if (session.payment_status !== 'paid') return NextResponse.json({ received: true, pending: true });
  const amount = session.amount_total;
  if (!amount || amount <= 0 || session.currency !== 'brl') {
    return NextResponse.json({ error: 'Valor ou moeda incompatível.' }, { status: 422 });
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return NextResponse.json({ error: 'Banco de doações não configurado.' }, { status: 503 });
  try {
    const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { error } = await db.rpc('record_paid_donation', {
      p_event_id: event.id, p_event_type: event.type, p_session_id: session.id,
      p_name: session.metadata?.donor_name || session.customer_details?.name || 'Não informado',
      p_email: session.customer_details?.email || session.customer_email || '',
      p_amount: amount, p_frequency: session.mode === 'subscription' ? 'monthly' : 'one_time',
      p_method: session.payment_method_types.length === 1 ? session.payment_method_types[0] : 'unknown',
      p_currency: session.currency, p_livemode: event.livemode
    });
    if (error) {
      console.error('[donations] Database error code:', error.code);
      return NextResponse.json({ error: 'Falha ao registrar doação.' }, { status: 500 });
    }
    return NextResponse.json({ received: true, recorded: true });
  } catch {
    return NextResponse.json({ error: 'Falha ao registrar doação.' }, { status: 500 });
  }
}
