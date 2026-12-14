'use client';
import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {useLanguage} from '@/components/Language';
import {usePathname} from 'next/navigation';
import {Pencil} from 'lucide-react';
type Row={field:string;lang:string;value:string};
type State={rows:Row[];editing:boolean;open:(field:string,value:string,lang:string)=>void};
const C=createContext<State>({rows:[],editing:false,open:()=>{}});
export function CmsProvider({children}:{children:ReactNode}){
 const pathname=usePathname();
 const protectedPage=pathname.startsWith('/admin')||pathname.startsWith('/doacao/');
 const [rows,setRows]=useState<Row[]>([]),[admin,setAdmin]=useState(false),[ready,setReady]=useState(false),[editing,setEditing]=useState(false);
 const [field,setField]=useState<{field:string;lang:string}|null>(null),[draft,setDraft]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{fetch('/api/cms/texts',{cache:'no-store'}).then(r=>r.json()).then(d=>{setRows(d.rows||[]);setAdmin(!!d.admin);setReady(!!d.ready)}).catch(()=>{});},[]);
 async function save(){if(!field||busy)return;setBusy(true);setError('');try{const r=await fetch('/api/cms/texts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...field,value:draft})});const d=await r.json();if(!r.ok)throw new Error(d.error||'Erro ao salvar');setRows(old=>[...old.filter(x=>x.field!==field.field||x.lang!==field.lang),{...field,value:draft.trim()}]);setField(null)}catch(e){setError(e instanceof Error?e.message:'Erro ao salvar')}finally{setBusy(false)}}
 return <C.Provider value={{rows,editing:editing&&!protectedPage,open:(field,value,lang)=>{setField({field,lang});setDraft(value);setError('')}}}>{children}{admin&&!protectedPage&&<div style={{position:'fixed',bottom:80,right:16,zIndex:9999,background:'#293328',color:'white',padding:12,borderRadius:8,boxShadow:'0 2px 12px #0004'}}><a href="/admin" style={{color:'white',marginRight:12}}>Administração</a><button type="button" disabled={!ready} onClick={()=>setEditing(x=>!x)} style={{color:'white',background:'transparent',border:'1px solid white',padding:8,cursor:'pointer'}}>{!ready?'CMS aguardando banco':editing?'Sair da edição':'Editar página'}</button></div>}{field&&<div role="dialog" aria-modal="true" aria-label="Editar texto" style={{position:'fixed',inset:0,zIndex:10000,background:'#0009',display:'grid',placeItems:'center',padding:16}}><div style={{background:'white',color:'#222',padding:24,width:'min(100%,600px)',borderRadius:8}}><h2>Editar texto ({field.lang})</h2><textarea autoFocus value={draft} onChange={e=>setDraft(e.target.value)} maxLength={3000} rows={6} style={{width:'100%',margin:'16px 0'}}/>{error&&<p role="alert">{error}</p>}<button type="button" disabled={busy} onClick={()=>setField(null)}>Cancelar</button> <button type="button" className="btn btn-green" disabled={busy||!draft.trim()} onClick={save}>{busy?'Salvando…':'Publicar texto'}</button></div></div>}</C.Provider>
}
export function useCmsEditing(){return useContext(C).editing;}
export function CmsText({children}:{children:string}){const {lang,t}=useLanguage();const {rows,editing,open}=useContext(C);const value=rows.find(r=>r.field===children&&r.lang===lang)?.value||t(children);return editing?<span role="button" tabIndex={0} aria-label={'Editar '+value} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();open(children,value,lang)}}} onClick={e=>{e.preventDefault();e.stopPropagation();open(children,value,lang)}} style={{outline:'1px dashed #c48a3a',cursor:'pointer'}}>{value}<Pencil size={14} style={{display:'inline',marginLeft:4,color:'#c48a3a'}}/></span>:<>{value}</>}
