import {NextResponse} from 'next/server';
import {createServerClient} from '@supabase/ssr';
import {createClient} from '@supabase/supabase-js';
import {cookies} from 'next/headers';
import {cmsFields} from '@/lib/cms-fields';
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
export async function GET(){try{const ctx=await context();if(!ctx)return response({admin:false,ready:false,rows:[]});const {data,error}=await ctx.db.from('cms_texts').select('field,lang,value');return response({admin:ctx.admin,ready:!error,rows:(data||[]).filter(r=>cmsFields.has(r.field))});}catch{return response({admin:false,ready:false,rows:[]});}}
export async function POST(req:Request){try{
 if(req.headers.get('origin')!==new URL(req.url).origin)return response({error:'Origem inválida.'},403);
 const ctx=await context();if(!ctx?.admin)return response({error:'Acesso negado.'},403);
 const {field,lang,value}=await req.json();
 if(typeof field!=='string'||!cmsFields.has(field)||!['pt','en','es','fr'].includes(lang)||typeof value!=='string'||!value.trim()||value.length>3000)return response({error:'Conteúdo inválido.'},400);
 const {error}=await ctx.db.from('cms_texts').upsert({field,lang,value:value.trim(),updated_at:new Date().toISOString()});
 return error?response({error:'Não foi possível salvar. Confira a configuração do CMS.'},503):response({ok:true});
 }catch{return response({error:'Falha ao salvar.'},500);}}
