import { NextResponse } from 'next/server';
import { stripe, stripeConfigured } from '@/lib/stripe';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!stripeConfigured() || !secret || !secret.startsWith('whsec_')) {
    return NextResponse.json({ error: 'Webhook não configurado.' }, { status: 503 });
  }
  const signature = req.headers.get('stripe-signature');
  if (!signature) {
    return NextResponse.json({ error: 'Assinatura ausente.' }, { status: 400 });
  }
  try {
    const event = stripe.webhooks.constructEvent(await req.text(), signature, secret);
    return NextResponse.json({ received: true, event: event.type });
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    const reason = /timestamp outside/i.test(message) ? 'timestamp_outside_tolerance'
      : /no signatures found matching/i.test(message) ? 'signature_mismatch'
      : /unable to extract|no signatures found with expected scheme/i.test(message) ? 'signature_header_invalid'
      : 'verification_error';
    console.warn('[stripe-webhook] Verification failed:', reason);
    return NextResponse.json({ error: 'Assinatura inválida.', ...(process.env.VERCEL_ENV === 'preview' ? { diagnostic: reason } : {}) }, { status: 400 });
  }
}
