import Link from 'next/link';
import { CheckCircle2, Clock3, HeartHandshake } from 'lucide-react';
import { stripe, stripeConfigured } from '@/lib/stripe';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Obrigado | Instituto João 3:16', robots: { index: false, follow: false }, referrer: 'no-referrer' };

export default async function Thanks({searchParams}: {searchParams: Promise<{session_id?: string | string[]}>}) {
  const {session_id: id} = await searchParams;
  let state: 'unknown' | 'pending' | 'paid' = 'unknown';
  let amount: string | null = null;
  let test = false;
  if (typeof id === 'string' && /^cs_(test|live)_[A-Za-z0-9]+$/.test(id) && stripeConfigured()) {
    try {
      const session = await stripe.checkout.sessions.retrieve(id);
      if (session.currency === 'brl' && session.livemode === /^(sk|rk)_live_/.test(process.env.STRIPE_SECRET_KEY ?? '')) {
        test = !session.livemode;
        state = session.payment_status === 'paid' && session.status === 'complete' ? 'paid' : 'pending';
        if (state === 'paid' && session.amount_total != null) amount = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(session.amount_total / 100);
      }
    } catch { console.warn('[donation-confirmation] Session verification unavailable'); }
  }
  const Icon = state === 'paid' ? CheckCircle2 : state === 'pending' ? Clock3 : HeartHandshake;
  return <div className="page-shell">
    <section className="section closing-message" style={{minHeight:'65vh'}}>
      <div style={{maxWidth:760,margin:'0 auto'}}>
        <span className="eyebrow">INSTITUTO JOÃO 3:16</span>
        <Icon aria-hidden="true" size={64} strokeWidth={1.3} style={{margin:'24px auto 0',color:'var(--green)'}}/>
        <h2>{state === 'paid' ? <>Sua generosidade <em>transforma vidas.</em></> : <>Obrigado por <em>fazer parte.</em></>}</h2>
        <p>{state === 'paid' ? 'Sua contribuição foi confirmada. Obrigado por fazer parte dessa missão de fé, cuidado e esperança.' : state === 'pending' ? 'Seu pagamento ainda aguarda confirmação. Se você escolheu PIX, conclua o pagamento e atualize esta página.' : 'Não foi possível confirmar o pagamento neste momento. Consulte o status no provedor de pagamento antes de tentar novamente.'}</p>
        {test && <p className="eyebrow">Ambiente de teste — sem cobrança real</p>}
        {state === 'paid' && <div className="fund-card" style={{maxWidth:420,margin:'30px auto',padding:28}}>
          <span className="eyebrow">Contribuição confirmada</span>
          {amount && <h3 style={{fontSize:48,color:'var(--green)',margin:'12px 0'}}>{amount}</h3>}
          <span style={{fontSize:13,color:'var(--green)',fontWeight:600}}>Pagamento aprovado</span>
        </div>}
        {state === 'pending' && typeof id === 'string' && <Link className="btn btn-green" href={'/doacao/obrigado?session_id='+encodeURIComponent(id)}>Consultar novamente</Link>}
        <blockquote style={{fontFamily:'Cormorant Garamond, Georgia, serif',fontSize:27,color:'var(--earth)',margin:'36px 0 8px'}}>“Porque Deus amou o mundo de tal maneira...”</blockquote>
        <span className="eyebrow">João 3:16</span>
        <div style={{display:'flex',justifyContent:'center',flexWrap:'wrap',gap:16,marginTop:32}}>
          <Link className="btn btn-gold" href="/onde-estamos">Conheça nossas missões</Link>
          <Link className="btn btn-green" href="/">Voltar ao início</Link>
        </div>
      </div>
    </section>
  </div>;
}
