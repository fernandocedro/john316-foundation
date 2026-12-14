import {NextResponse} from 'next/server';
import {createServerClient} from '@supabase/ssr';
import {createClient} from '@supabase/supabase-js';
import {cookies} from 'next/headers';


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
import {initial, type Slide} from '@/lib/cms-banners';
export async function GET(){try{const c=await context();if(!c?.admin)return response({error:'Acesso negado'},403);const [b,m]=await Promise.all([c.db.from('cms_banners').select('*').eq('id',1).maybeSingle(),c.db.from('cms_media').select('id,title,file_url').neq('title','[EXCLUÍDA]').order('created_at',{ascending:false}).limit(1000)]);if(b.error||m.error)return response({error:'Confira o SQL de instalação dos banners'},503);return response({slides:b.data?.slides??initial,seconds:b.data?.seconds??8,autoplay:b.data?.autoplay??true,media:m.data})}catch{return response({error:'Falha ao consultar'},500)}}
export async function POST(req:Request){try{if(req.headers.get('origin')!==new URL(req.url).origin)return response({error:'Origem inválida'},403);const c=await context();if(!c?.admin)return response({error:'Acesso negado'},403);const f=await req.json();if(!Array.isArray(f.slides)||f.slides.length>20||!Number.isInteger(f.seconds)||f.seconds<3||f.seconds>30)return response({error:'Configuração inválida'},400);const {data:m,error}=await c.db.from('cms_media').select('file_url').neq('title','[EXCLUÍDA]').order('created_at',{ascending:false}).limit(1000);if(error)return response({error:'Biblioteca indisponível'},503);const allowed=new Set([...initial.map(s=>s.image),...(m||[]).map(x=>x.file_url)]);const slides:Slide[]=[];for(const x of f.slides){if(!x||typeof x.id!=='string'||!['label','title','desc','cta','href','image','mobile'].every(k=>typeof x[k]==='string'&&x[k].length<=1000)||(x.published===true&&(!x.title.trim()||!x.image))||(x.image&&!allowed.has(x.image))||(x.mobile&&!allowed.has(x.mobile))||(x.href&&!/^\/(?![\/\\])[^\s\\]*$/.test(x.href))||![x.position,x.mobilePosition].every(n=>Number.isFinite(n)&&n>=0&&n<=100))return response({error:'Confira textos, imagens e link interno'},400);slides.push({id:x.id,label:x.label,title:x.title,desc:x.desc,cta:x.cta,href:x.href,image:x.image,mobile:x.mobile,position:x.position,mobilePosition:x.mobilePosition,published:x.published===true,sort_order:slides.length,legacy:x.id==='original-0'&&x.image===initial[0].image});}if(!slides.some(s=>s.published)||new Set(slides.map(s=>s.id)).size!==slides.length)return response({error:'Mantenha pelo menos um slide publicado e sem duplicatas'},400);const {error:e}=await c.db.from('cms_banners').upsert({id:1,slides,seconds:f.seconds,autoplay:f.autoplay===true});return e?response({error:'Falha ao salvar'},503):response({ok:true})}catch{return response({error:'Falha na operação'},500)}}
