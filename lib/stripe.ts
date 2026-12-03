import Stripe from 'stripe';
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? 'sk_test_placeholder', { appInfo: { name: 'John 3:16 Foundation', version: '1.0.0' } });
export function stripeConfigured(){return Boolean(process.env.STRIPE_SECRET_KEY?.startsWith('sk_') && process.env.STRIPE_SECRET_KEY!=='sk_test_placeholder');}
