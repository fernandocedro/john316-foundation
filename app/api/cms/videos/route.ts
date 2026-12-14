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
function youtube(value:string){try{const u=new URL(value);if(u.protocol!=='https:'&&u.protocol!=='http:')return null;const h=u.hostname.toLowerCase();const p=u.pathname.split('/').filter(Boolean);const id=h==='youtu.be'?p[0]:['youtube.com','www.youtube.com','m.youtube.com'].includes(h)?(p[0]==='watch'?u.searchParams.get('v'):['shorts','live','embed'].includes(p[0])?p[1]:null):null;return id&&/^[A-Za-z0-9_-]{11}$/.test(id)?id:null}catch{return null}}
export async function GET(){try{const c=await context();if(!c?.admin)return response({error:'Acesso negado'},403);const [r,g,v]=await Promise.all([c.db.from('cms_regions').select('id,name,slug'),c.db.from('cms_categories').select('id,name,region_id,parent_id'),c.db.from('cms_videos').select('*').order('created_at',{ascending:false})]);if(r.error||g.error||v.error)return response({error:'Banco de vídeos indisponível. Confira o SQL de instalação.'},503);return response({regions:r.data,categories:g.data,videos:v.data})}catch{return response({error:'Falha ao consultar'},500)}}
export async function POST(req:Request){try{if(req.headers.get('origin')!==new URL(req.url).origin)return response({error:'Origem inválida'},403);const c=await context();if(!c?.admin)return response({error:'Acesso negado'},403);const f=await req.json();let result;if(f.action==='delete'){result=await c.db.from('cms_videos').delete().eq('id',String(f.id));}else if(f.action==='publish'){result=await c.db.from('cms_videos').update({published:f.published===true}).eq('id',String(f.id));}else if(f.action==='save'){const id=youtube(String(f.url||'')),title=String(f.title||'').trim(),category=String(f.category||'');if(!id||!title||title.length>200)return response({error:'Informe título e link válido do YouTube'},400);const {data:g}=await c.db.from('cms_categories').select('id').eq('id',category).maybeSingle();if(!g)return response({error:'Selecione uma categoria'},400);const row={youtube_id:id,title,category_id:category};result=f.id?await c.db.from('cms_videos').update(row).eq('id',String(f.id)):await c.db.from('cms_videos').insert({...row,published:false});}else return response({error:'Ação inválida'},400);return result.error?response({error:'Não foi possível salvar a alteração'},503):response({ok:true});}catch{return response({error:'Falha na operação'},500)}}
