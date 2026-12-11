import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Painel administrativo | Instituto João 3:16', robots: { index: false, follow: false } };

async function authClient(writable = false) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const jar = await cookies();
  return createServerClient(url, key, { cookies: { getAll: () => jar.getAll(), setAll: (values: {name: string; value: string; options: CookieOptions}[]) => { try { values.forEach(({name,value,options}) => jar.set(name,value,options)); } catch { if (writable) throw new Error('Session cookie write failed'); } } } });
}
function allowed(id: string) { return (process.env.ADMIN_USER_IDS || '').split(',').map(x=>x.trim()).includes(id); }
async function login(form: FormData) {
  'use server';
  const client = await authClient(true);
  if (!client) redirect('/admin?error=config');
  const {data,error} = await client.auth.signInWithPassword({email:String(form.get('email') || ''),password:String(form.get('password') || '')});
  if (error || !data.user || !allowed(data.user.id)) { await client.auth.signOut(); redirect('/admin?error=1'); }
  redirect('/admin?login=1');
}
async function logout() {
  'use server';
  const client = await authClient();
  await client?.auth.signOut();
  redirect('/admin');
}
const money = (n:number) => new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n/100);
export default async function Admin({searchParams}:{searchParams:Promise<{error?:string;mode?:string;login?:string}>}) {
  const params = await searchParams;
  const client = await authClient();
  const user = client ? (await client.auth.getUser()).data.user : null;
  if (!user || !allowed(user.id)) return <div className="admin-shell"><div className="donate-form" style={{maxWidth:480,margin:'auto',background:'white'}}>
    <span className="eyebrow">Área restrita • Instituto João 3:16</span><h2>Acesso administrativo</h2>
    <p>Entre com sua conta autorizada.</p>
    {!client && <p className="admin-warning">Autenticação indisponível.</p>}
    {params.login && <p role="alert">A sessão não foi reconhecida após o login. Verifique se os cookies estão habilitados e se esta é a URL de testes.</p>}
    {params.error && <p role="alert">Não foi possível entrar. Confira suas credenciais e permissões.</p>}
    <form action={login} style={{display:'grid',gap:14}}><label htmlFor="email">E-mail</label><input id="email" name="email" type="email" autoComplete="username" required/><label htmlFor="password">Senha</label><input id="password" name="password" type="password" autoComplete="current-password" required/><button className="btn btn-green" type="submit">Entrar</button></form>
    {user && <form action={logout}><button className="btn" type="submit">Sair da conta atual</button></form>}
  </div></div>;
  const live = params.mode === 'live';
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return <div className="admin-shell"><p>Banco indisponível.</p><form action={logout}><button className="btn btn-green">Sair</button></form></div>;
  const db = createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data,error,count} = await db.from('donations').select('id,donor_name,amount_cents,status,frequency,payment_method,created_at',{count:'exact'}).eq('livemode',live).order('created_at',{ascending:false}).limit(100);
  const rows: {id:string; donor_name:string; amount_cents:number; status:string; frequency:string; payment_method:string|null; created_at:string}[] = data || [];
  const paid = rows.filter(r=>r.status==='paid');
  const total = paid.reduce((sum,r)=>sum+r.amount_cents,0);
  return <div className="admin-shell">
    <span className="eyebrow">Área da equipe • Instituto João 3:16</span>
    <h1 style={{fontSize:'clamp(40px,6vw,64px)'}}>Painel administrativo</h1>
    <div style={{display:'flex',gap:12,flexWrap:'wrap',marginBottom:28}}><a className={'btn '+(!live?'btn-green':'')} href="/admin">Teste</a><a className={'btn '+(live?'btn-green':'')} href="/admin?mode=live">Real</a><form action={logout}><button className="btn btn-gold">Sair</button></form></div>
    <p className="eyebrow">{live?'Doações reais':'Ambiente de teste — sem cobrança real'}</p>
    {error ? <p role="alert">Não foi possível consultar as doações.</p> : <>
    <p style={{margin:'16px 0'}}>Indicadores dos últimos {rows.length} registros ({count ?? rows.length} no total).</p>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:16,margin:'24px 0'}}>
      {[['Total pago',money(total)],['Doações pagas',String(paid.length)],['Ticket médio',money(paid.length?total/paid.length:0)]].map(([label,value])=><div className="fund-card" key={label}><span className="eyebrow">{label}</span><h3 style={{color:'var(--green)',marginTop:12}}>{value}</h3></div>)}
    </div>
    <h2 style={{fontSize:36,margin:'32px 0 16px'}}>Doações recentes</h2>
    <div style={{overflowX:'auto',background:'white'}}><table style={{width:'100%',minWidth:650,textAlign:'left',fontSize:13}}><thead><tr>{['Data','Doador','Valor','Forma','Frequência','Status'].map(x=><th key={x} style={{padding:16,borderBottom:'1px solid #ddd'}}>{x}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.id}>{[new Date(r.created_at).toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'}),r.donor_name,money(r.amount_cents),r.payment_method==='card'?'Cartão':r.payment_method || '—',r.frequency==='monthly'?'Mensal':'Única',r.status==='paid'?'Pago':r.status].map((v,i)=><td key={i} style={{padding:16,borderBottom:'1px solid #eee'}}>{v}</td>)}</tr>)}</tbody></table>{!rows.length && <p style={{padding:24}}>Nenhuma doação neste ambiente.</p>}</div></>}
  </div>;
}
