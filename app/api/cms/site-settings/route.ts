import {NextResponse} from 'next/server';
import {createServerClient} from '@supabase/ssr';
import {createClient} from '@supabase/supabase-js';
import {cookies} from 'next/headers';
import {siteDefaults,type SiteSettings} from '@/lib/site-settings';import {getSiteSettings} from '@/lib/site-settings-server';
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

export async function GET(){const c=await context();if(!c?.admin)return response({error:'Acesso negado'},403);const {error}=await c.db.from('cms_site_settings').select('id').limit(1);if(error)return response({error:'Execute o SQL de configurações do site.'},503);return response({settings:await getSiteSettings()})}
export async function POST(req:Request){try{if(req.headers.get('origin')!==new URL(req.url).origin)return response({error:'Origem inválida'},403);const c=await context();if(!c?.admin)return response({error:'Acesso negado'},403);const raw=await req.json();const s={...siteDefaults} as SiteSettings;for(const k of Object.keys(siteDefaults) as (keyof SiteSettings)[]){const v=raw[k];if(k==='logoWidth'||k==='footerLogoWidth'){if(!Number.isInteger(v)||v<80||v>280)return response({error:'Tamanho de logo inválido'},400);s[k]=v;continue}if(typeof v!=='string'||v.length>1000)return response({error:'Campo inválido: '+k},400);s[k]=v.trim();}if(!s.name||!s.logo||!s.seoTitle)return response({error:'Nome, logo e título SEO são obrigatórios'},400);if(s.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email))return response({error:'E-mail inválido'},400);if(s.whatsapp&&!/^\d{10,15}$/.test(s.whatsapp))return response({error:'WhatsApp: use DDI e DDD, apenas números'},400);for(const k of ['instagram','youtube','medium','tiktok','facebook'] as const){if(s[k]){try{const u=new URL(s[k]);if(u.protocol!=='https:'||u.username||u.password)throw Error()}catch{return response({error:'Link HTTPS inválido: '+k},400)}}}for(const k of ['logo','favicon','seoImage'] as const){if(!s[k]||s[k]===siteDefaults[k])continue;const {data}=await c.db.from('cms_media').select('id').eq('file_url',s[k]).neq('title','[EXCLUÍDA]').limit(1);if(!data?.length)return response({error:'Imagem não encontrada: '+k},400)}const {error}=await c.db.from('cms_site_settings').upsert({id:1,settings:s});return error?response({error:'Falha ao salvar configurações ('+error.code+')'},503):response({ok:true})}catch{return response({error:'Falha ao salvar'},500)}}