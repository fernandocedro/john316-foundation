import AccountAdmin from '@/components/AccountAdmin';
import {owner,permissions} from '@/lib/access-server';import type {Permission} from '@/lib/access';import TeamAdmin from '@/components/TeamAdmin';import {ShieldCheck} from 'lucide-react';
import NewsAdmin from '@/components/NewsAdmin';import {Newspaper} from 'lucide-react';
import {LayoutDashboard,HeartHandshake,Users,Repeat,FileBarChart,Settings,Pencil,Images,Video,Image,Files,Menu,Globe,ChevronDown,Wallet,FolderOpen} from 'lucide-react';
import SiteSettingsAdmin from '@/components/SiteSettingsAdmin';
import PagesAdmin from '@/components/PagesAdmin';
import BannerAdmin from '@/components/BannerAdmin';
import VideoAdmin from '@/components/VideoAdmin';
import MediaAdmin from '@/components/MediaAdmin';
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
async function allowed(id:string){return (await owner(id))||(await permissions(id)).length>0}
async function login(form: FormData) {
  'use server';
  const client = await authClient(true);
  if (!client) redirect('/admin?error=config');
  const {data,error} = await client.auth.signInWithPassword({email:String(form.get('email') || ''),password:String(form.get('password') || '')});
  if(error||!data.user){await client.auth.signOut({scope:'local'});redirect('/admin?error=credentials');}
  if(!(await allowed(data.user.id))){await client.auth.signOut({scope:'local'});redirect('/admin?error=permission');}
  redirect('/admin?login=1');
}
async function logout() {
  'use server';
  const client = await authClient();
  await client?.auth.signOut();
  redirect('/admin');
}
const money = (n:number) => new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n/100);
export default async function Admin({searchParams}:{searchParams:Promise<{error?:string;mode?:string;login?:string;section?:string;from?:string;to?:string;q?:string;method?:string}>}) {
  const params = await searchParams;
  const client = await authClient();
  const user = client ? (await client.auth.getUser()).data.user : null;
  if (!user || !(await allowed(user.id))) return <div className="admin-shell"><div className="donate-form" style={{maxWidth:480,margin:'auto',background:'white'}}>
    <span className="eyebrow">Área restrita • Instituto João 3:16</span><h2>Acesso administrativo</h2>
    <p>Entre com sua conta autorizada.</p>
    {!client && <p className="admin-warning">Autenticação indisponível.</p>}
    {params.login && <p role="alert">A sessão não foi reconhecida após o login. Verifique se os cookies estão habilitados e se está utilizando o endereço correto.</p>}
    {params.error && <p role="alert">{params.error==='permission'?'Credenciais aceitas, mas o acesso administrativo não está autorizado. Solicite ao responsável a revisão das permissões.':params.error==='credentials'?'Não foi possível autenticar. Confira e-mail e senha.':'Não foi possível entrar. Confira suas credenciais e permissões.'}</p>}
    <form action={login} style={{display:'grid',gap:14}}><label htmlFor="email">E-mail</label><input id="email" name="email" type="email" autoComplete="username" required/><label htmlFor="password">Senha</label><input id="password" name="password" type="password" autoComplete="current-password" required/><button className="btn btn-green" type="submit">Entrar</button></form>
    {user && <form action={logout}><button className="btn" type="submit">Sair da conta atual</button></form>}
  </div></div>;
  const grants=await permissions(user.id);const superadmin=await owner(user.id);const access=(id:string)=>id==='team'?superadmin:['overview','donations','donors','recurring','reports','settings'].includes(id)?grants.includes('finance'):grants.includes(id as Permission);const choices=['overview','donations','donors','recurring','reports','settings','editor','media','videos','banners','pages','menus','news','site-settings','team'];const selected=params.section||(access('overview')?'overview':'workspace');if(selected!=='workspace'&&selected!=='account'&&(!choices.includes(selected)||!access(selected)))return <div className="admin-shell"><p>Acesso não autorizado.</p><a href="/admin">Voltar ao painel</a><form action={logout}><button>Sair</button></form></div>;
  const live = params.mode === 'live' || (params.mode !== 'test' && process.env.VERCEL_ENV === 'production');
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return <div className="admin-shell"><p>Banco indisponível.</p><form action={logout}><button className="btn btn-green">Sair</button></form></div>;
  const db = createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
  type Donation = {id:string; donor_name:string|null; donor_email:string|null; amount_cents:number; status:string; frequency:string; payment_method:string|null; created_at:string};
  const rows: Donation[] = [];
  let failed = false;
  for(let offset=0;grants.includes('finance')&&['overview','donations','donors','recurring','reports'].includes(selected);offset+=500){
    const {data,error} = await db.from('donations').select('id,donor_name,donor_email,amount_cents,status,frequency,payment_method,created_at').eq('livemode',live).order('created_at',{ascending:false}).order('id').range(offset,offset+499);
    if(error){failed=true;break;}
    rows.push(...(data || []));
    if(!data || data.length<500)break;
  }
  const day=(d:string)=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(d));
  const sections=[['overview','Visão geral'],['donations','Doações'],['donors','Doadores'],['recurring','Recorrências'],['reports','Relatórios'],['settings','Configurações']];
  const section=selected;
  const filtered=rows.filter(r=>(!params.from||day(r.created_at)>=params.from)&&(!params.to||day(r.created_at)<=params.to)&&(!params.method||r.payment_method===params.method)&&(!params.q||((r.donor_name||'')+' '+(r.donor_email||'')).toLowerCase().includes(params.q.toLowerCase())));
  const paid=filtered.filter(r=>r.status==='paid');
  const total=paid.reduce((s,r)=>s+r.amount_cents,0);
  const donors=new Map<string,{name:string;email:string;count:number;total:number}>();
  const daily=new Map<string,number>();
  const methods=new Map<string,number>();
  for(const r of paid){
    const email=(r.donor_email||'').trim().toLowerCase();
    if(email){const d=donors.get(email)||{name:r.donor_name||'—',email,count:0,total:0};d.count++;d.total+=r.amount_cents;donors.set(email,d);}
    const date=day(r.created_at);daily.set(date,(daily.get(date)||0)+r.amount_cents);
    const method=r.payment_method||'outro';methods.set(method,(methods.get(method)||0)+r.amount_cents);
  }
  const days=Array.from(daily.entries()).sort((a,b)=>a[0].localeCompare(b[0])).slice(-30);
  const max=Math.max(1,...days.map(d=>d[1]));
  const href=(s:string,m=live?'live':'test')=>'/admin?'+new URLSearchParams({section:s,mode:m,...(params.from?{from:params.from}:{}),...(params.to?{to:params.to}:{}),...(params.q?{q:params.q}:{}),...(params.method?{method:params.method}:{})}).toString();
  const methodName=(m:string|null)=>m==='card'?'Cartão':m==='pix'?'PIX':m||'—';
  const shown=section==='recurring'?filtered.filter(r=>r.frequency==='monthly'):filtered;
  const cell={padding:12,borderBottom:'1px solid #e6e5df'};
  const csvCell=(v:unknown)=>'"'+String(v??'').replace(/^[\s\uFEFF]*[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"';
  const csv='\uFEFF'+[['Data','Doador','E-mail','Valor BRL','Forma','Frequência','Status'],...filtered.map(r=>[day(r.created_at),r.donor_name,r.donor_email,(r.amount_cents/100).toFixed(2).replace('.',','),methodName(r.payment_method),r.frequency,r.status])].map(row=>row.map(csvCell).join(';')).join('\r\n');
  return <div className="admin-shell" style={{padding:'clamp(112px,10vw,144px) clamp(16px,3vw,48px) 32px'}}>
    <div style={{display:'flex',flexWrap:'wrap',gap:24,alignItems:'flex-start'}}>
      <aside style={{background:'#293328',color:'#fff',padding:24,flex:'1 1 220px',maxWidth:280}}>
        <span className="eyebrow" style={{color:'#d4a05a'}}>Instituto João 3:16</span><h3 style={{color:'white',margin:'12px 0 24px'}}>Painel administrativo</h3>
        <nav aria-label="Administração" className="admin-accordion"><style>{'.admin-accordion{display:grid;gap:12px}.admin-accordion details{border-bottom:1px solid #ffffff20;padding-bottom:8px}.admin-accordion summary{display:flex;align-items:center;gap:10px;cursor:pointer;padding:12px 4px;color:#d4a05a;font-weight:600;list-style:none}.admin-accordion summary::-webkit-details-marker{display:none}.admin-accordion summary .chevron{margin-left:auto;transition:transform .2s}.admin-accordion details[open] summary .chevron{transform:rotate(180deg)}.admin-accordion a{display:flex;align-items:center;gap:10px;padding:11px 10px;color:white;text-decoration:none;border-radius:5px;font-size:14px}.admin-accordion a:hover,.admin-accordion a[aria-current=page]{background:#4a5743}.admin-accordion a svg{flex-shrink:0}.admin-accordion summary:focus-visible,.admin-accordion a:focus-visible{outline:2px solid #d4a05a;outline-offset:2px}'}</style><a href={href('workspace')} aria-current={section==='workspace'?'page':undefined}><LayoutDashboard size={18}/>Meu painel</a>{(access('overview')||superadmin)&&<details name="admin-navigation"><summary><Wallet size={19}/>Gestão administrativa<ChevronDown className="chevron" size={16}/></summary>{[{id:'overview',label:'Visão geral',Icon:LayoutDashboard},{id:'donations',label:'Doações',Icon:HeartHandshake},{id:'donors',label:'Doadores',Icon:Users},{id:'recurring',label:'Recorrências',Icon:Repeat},{id:'reports',label:'Relatórios',Icon:FileBarChart},{id:'settings',label:'Configurações',Icon:Settings},{id:'team',label:'Usuários e permissões',Icon:ShieldCheck}].filter(({id})=>access(id)).map(({id,label,Icon})=><a key={id} href={href(id)} aria-current={section===id?'page':undefined}><Icon size={18}/>{label}</a>)}</details>}{['editor','media','videos','banners','pages','menus','site-settings'].some(access)&&<details name="admin-navigation"><summary><FolderOpen size={19}/>Conteúdo do site<ChevronDown className="chevron" size={16}/></summary>{[{id:'editor',label:'Editor visual de páginas',Icon:Pencil},{id:'media',label:'Biblioteca de mídias',Icon:Images},{id:'videos',label:'Vídeos',Icon:Video},{id:'banners',label:'Banners e carrossel',Icon:Image},{id:'pages',label:'Páginas',Icon:Files},{id:'menus',label:'Menus e navegação',Icon:Menu},{id:'site-settings',label:'Configurações do site',Icon:Globe}].filter(({id})=>access(id)).map(({id,label,Icon})=><a key={id} href={href(id)} aria-current={section===id?'page':undefined}><Icon size={18}/>{label}</a>)}</details>}{access('news')&&<details name="admin-navigation"><summary><Newspaper size={19}/>Blog e publicações<ChevronDown className="chevron" size={16}/></summary>{access("news")&&<><a href="https://medium.com/new-story" target="_blank" rel="noopener noreferrer"><Pencil size={18}/>Notícias ↗</a><a href={href('news')} aria-current={section==='news'?'page':undefined}><Newspaper size={18}/>Sincronizar e gerenciar notícias</a></>}</details>}<a href={href('account')} aria-current={section==='account'?'page':undefined}><Users size={18}/>Minha conta</a></nav>
        <form action={logout}><button className="btn btn-gold" style={{marginTop:24,width:'100%'}}>Sair</button></form>
      </aside>
      <main style={{flex:'5 1 320px',minWidth:0}}>
        <span className="eyebrow">Área da equipe • Instituto João 3:16</span>
        <h1 style={{fontSize:'clamp(32px,5vw,54px)',margin:'12px 0'}}>{section==='account'?'Minha conta':section==='workspace'?'Meu painel':section==='editor'?'Editor visual de páginas':section==='team'?'Usuários e permissões':section==='news'?'Notícias e artigos':section==='site-settings'?'Configurações do site':section==='pages'?'Páginas':section==='menus'?'Menus e navegação':section==='banners'?'Banners e carrossel':section==='videos'?'Gerenciamento de vídeos':section==='media'?'Biblioteca de mídias':sections.find(s=>s[0]===section)?.[1]}</h1>
        {section==='account'?<AccountAdmin email={user.email||''} name={[user.user_metadata?.first_name,user.user_metadata?.last_name].filter(x=>typeof x==='string').join(' ')}/>:section==='workspace'?<div className="fund-card"><h3>Bem-vindo à área da equipe</h3><p>Selecione um dos módulos autorizados no menu lateral.</p><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:12}}>{[['editor','Editor visual'],['media','Biblioteca de mídias'],['videos','Vídeos'],['banners','Banners e carrossel'],['pages','Páginas'],['menus','Menus e navegação'],['news','Notícias e artigos'],['site-settings','Configurações do site'],['overview','Financeiro'],['team','Usuários e permissões']].filter(([id])=>access(id)).map(([id,label])=><a key={id} className="btn btn-green" href={href(id)}>{label}</a>)}</div></div>:section==='editor'?<div className="fund-card"><h3>Editar conteúdo do site</h3><p>Abra o site e utilize os controles de edição visual. O painel permanece disponível nesta aba.</p><a className="btn btn-green" href="/" target="_blank" rel="noopener noreferrer">Abrir editor visual</a></div>:section==='team'?<TeamAdmin/>:section==='news'?<NewsAdmin/>:section==='site-settings'?<SiteSettingsAdmin/>:section==='pages'||section==='menus'?<PagesAdmin key={section} mode={section}/>:section==='banners'?<BannerAdmin/>:section==='videos'?<VideoAdmin/>:section==='media'?<MediaAdmin/>:<><div style={{display:'flex',gap:12,flexWrap:'wrap',marginBottom:20}}><a className={'btn '+(!live?'btn-green':'')} href={href(section||'overview','test')}>Teste</a><a className={'btn '+(live?'btn-green':'')} href={href(section||'overview','live')}>Real</a></div>
        <p className="eyebrow">{live?'Doações reais':'Ambiente de teste — sem cobrança real'}</p>
        {failed?<p role="alert">Consulta incompleta. Tente novamente antes de utilizar os indicadores.</p>:<>
        {section!=='settings'&&<form className="admin-filters" method="get" action="/admin" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,150px),1fr))',gap:16,alignItems:'end',margin:'20px 0',background:'white',padding:20}}>
          <input type="hidden" name="section" value={section}/><input type="hidden" name="mode" value={live?'live':'test'}/>
          <label style={{display:'flex',flexDirection:'column',gap:8,minWidth:0,alignItems:'stretch'}}>De<input type="date" name="from" defaultValue={params.from}/></label><label style={{display:'flex',flexDirection:'column',gap:8,minWidth:0,alignItems:'stretch'}}>Até<input type="date" name="to" defaultValue={params.to}/></label>
          <label style={{display:'flex',flexDirection:'column',gap:8,minWidth:0,alignItems:'stretch'}}>Buscar<input name="q" placeholder="Nome ou e-mail" defaultValue={params.q}/></label>
          <label style={{display:'flex',flexDirection:'column',gap:8,minWidth:0,alignItems:'stretch'}}>Forma<select name="method" defaultValue={params.method||''}><option value="">Todas</option><option value="card">Cartão</option><option value="pix">PIX</option></select></label>
          <div style={{display:'flex',gap:12,alignItems:'center',flexWrap:'wrap'}}><button className="btn btn-green">Filtrar</button><a href={'/admin?section='+section+'&mode='+(live?'live':'test')}>Limpar</a></div>
        </form>}
        {section==='overview'&&<>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:16,margin:'24px 0'}}>{[['Total pago',money(total)],['Doações pagas',String(paid.length)],['Doadores identificados',String(donors.size)],['Ticket médio',money(paid.length?total/paid.length:0)]].map(([label,value])=><div className="fund-card" key={label}><span className="eyebrow">{label}</span><h3 style={{marginTop:12}}>{value}</h3></div>)}</div>
          <div className="fund-card"><h3>Arrecadação diária</h3><p>Últimos 30 dias com pagamentos no filtro.</p>{days.map(([d,n])=><div key={d} style={{display:'grid',gridTemplateColumns:'90px 1fr 100px',gap:8,alignItems:'center',margin:'10px 0'}}><small>{d}</small><div style={{height:16,background:'#e9e8df'}}><div style={{height:'100%',width:(n/max*100)+'%',background:'#68682f'}}/></div><small>{money(n)}</small></div>)}{!days.length&&<p>Sem pagamentos.</p>}</div>
          <div className="fund-card" style={{marginTop:16}}><h3>Formas de pagamento</h3>{Array.from(methods.entries()).map(([m,n])=><div key={m} style={{marginTop:12}}>{methodName(m)} — {money(n)} ({total?Math.round(n/total*100):0}%)<div style={{height:8,background:'#e9e8df'}}><div style={{height:8,background:'#c48a3a',width:(total?n/total*100:0)+'%'}}/></div></div>)}</div>
        </>}
        {section==='donors'&&<div style={{overflowX:'auto',background:'white'}}><table style={{width:'100%',textAlign:'left'}}><thead><tr>{['Nome','E-mail','Doações pagas','Total'].map(x=><th style={cell} key={x}>{x}</th>)}</tr></thead><tbody>{Array.from(donors.values()).map(d=><tr key={d.email}>{[d.name,d.email,d.count,money(d.total)].map((v,i)=><td style={cell} key={i}>{v}</td>)}</tr>)}</tbody></table><p style={{padding:12}}>Agrupamento por e-mail das doações pagas; registros sem e-mail não são agrupados.</p></div>}
        {section==='reports'&&<div className="fund-card"><h3>Relatório de contribuições</h3><p>{filtered.length} registros no filtro selecionado.</p><a className="btn btn-green" download={'doacoes-'+(live?'reais':'teste')+'.csv'} href={'data:text/csv;charset=utf-8,'+encodeURIComponent(csv)}>Exportar CSV (Excel)</a></div>}
        {section==='settings'&&<div className="fund-card"><h3>Acesso administrativo</h3><p>Conta autenticada: {user.email}</p><p>Administradores são autorizados pelo identificador Supabase na variável ADMIN_USER_IDS da Vercel. Alterações de acesso devem ser realizadas pelo responsável técnico.</p></div>}
        {['overview','donations','recurring'].includes(section||'')&&<><h2 style={{fontSize:30,margin:'24px 0 12px'}}>{section==='recurring'?'Registros de doações mensais':section==='overview'?'Doações recentes':'Histórico de doações'}</h2>{section==='recurring'&&<p>Exibe registros mensais existentes; não representa a situação atual de assinaturas Stripe.</p>}<div style={{overflowX:'auto',background:'white'}}><table style={{width:'100%',minWidth:650,textAlign:'left',fontSize:13}}><thead><tr>{['Data','Doador','Valor','Forma','Frequência','Status'].map(x=><th key={x} style={cell}>{x}</th>)}</tr></thead><tbody>{(section==='overview'?shown.slice(0,10):shown).map(r=><tr key={r.id}>{[day(r.created_at),r.donor_name||'—',money(r.amount_cents),methodName(r.payment_method),r.frequency==='monthly'?'Mensal':'Única',r.status==='paid'?'Pago':r.status].map((v,i)=><td key={i} style={cell}>{v}</td>)}</tr>)}</tbody></table>{!shown.length&&<p style={{padding:24}}>Nenhum registro neste filtro.</p>}</div></>}
        </>}
        </>}
      </main>
    </div>
  </div>;
}
