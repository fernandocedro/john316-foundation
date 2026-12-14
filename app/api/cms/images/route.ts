import {NextResponse} from 'next/server';
import {createServerClient} from '@supabase/ssr';
import {createClient} from '@supabase/supabase-js';
import {cookies} from 'next/headers';
import {imageSlots} from '@/lib/cms-image-slots';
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
export async function GET(){try{const c=await context();if(!c)return response({rows:[],ready:false});const {data,error}=await c.db.from('cms_image_slots').select('slot_key,media_id,position_x,position_y,zoom,cms_media(file_url,alt_text)');return response({rows:data||[],ready:!error})}catch{return response({rows:[],ready:false})}}
export async function POST(req:Request){try{if(req.headers.get('origin')!==new URL(req.url).origin)return response({error:'Origem inválida'},403);const c=await context();if(!c?.admin)return response({error:'Acesso negado'},403);const f=await req.json();if(!imageSlots.has(f.slot))return response({error:'Imagem inválida'},400);if(f.restore===true){const {error}=await c.db.from('cms_image_slots').delete().eq('slot_key',f.slot);return error?response({error:'Falha ao restaurar'},503):response({ok:true})}if(![f.x,f.y].every(n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=100)||typeof f.zoom!=='number'||!Number.isFinite(f.zoom)||f.zoom<100||f.zoom>200)return response({error:'Enquadramento inválido'},400);const {data:m,error}=await c.db.from('cms_media').select('id,file_url').eq('id',String(f.media)).neq('title','[EXCLUÍDA]').maybeSingle();if(error||!m)return response({error:'Imagem não encontrada'},400);const {error:e}=await c.db.from('cms_image_slots').upsert({slot_key:f.slot,media_id:m.id,position_x:f.x,position_y:f.y,zoom:f.zoom,updated_at:new Date().toISOString()});return e?response({error:'Falha ao salvar'},503):response({ok:true})}catch{return response({error:'Falha na operação'},500)}}
