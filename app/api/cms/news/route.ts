import {NextResponse} from 'next/server';
import {createServerClient} from '@supabase/ssr';
import {createClient} from '@supabase/supabase-js';
import {cookies} from 'next/headers';
import {readFeed,readNewsSettings} from '@/lib/medium-news-server';import {revalidateTag} from 'next/cache';
export const dynamic='force-dynamic';
const response=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
async function context(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL, pub=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, secret=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!pub||!secret)return null;
 const jar=await cookies();
 const auth=createServerClient(url,pub,{cookies:{getAll:()=>jar.getAll(),setAll:()=>{}}});
 const db=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data}=await auth.auth.getUser();
 const admin=!!data.user&&(process.env.ADMIN_USER_IDS||'').split(',').map(x=>x.trim()).includes(data.user.id);
 return {db,admin};
}

export async function GET(req:Request){const c=await context();if(!c?.admin)return response({error:'Acesso negado'},403);const {error}=await c.db.from('cms_news_settings').select('id').limit(1);if(error)return response({error:'Execute o SQL de notícias.'},503);const fresh=new URL(req.url).searchParams.get('refresh')==='1';const feed=await readFeed(fresh);if(fresh&&feed.available)revalidateTag('medium-news');return response({...feed,settings:await readNewsSettings()})}
export async function POST(req:Request){try{if(req.headers.get('origin')!==new URL(req.url).origin)return response({error:'Origem inválida'},403);const c=await context();if(!c?.admin)return response({error:'Acesso negado'},403);const s=await req.json();if(![s.hidden,s.featured].every(v=>Array.isArray(v)&&v.length<=500&&v.every((x:unknown)=>typeof x==='string'&&x.length<=1000))||!Number.isInteger(s.homeCount)||s.homeCount<0||s.homeCount>12)return response({error:'Configuração inválida'},400);const {error}=await c.db.from('cms_news_settings').upsert({id:1,settings:{hidden:s.hidden,featured:s.featured,homeCount:s.homeCount}});return error?response({error:'Falha ao salvar'},503):response({ok:true})}catch{return response({error:'Falha ao salvar'},500)}}