'use client';
import {useEffect,useRef,useState} from 'react';
import {useLanguage} from './Language';
export default function WelcomeVideo(){
 const [open,setOpen]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null);
 const video=useRef<HTMLVideoElement>(null);
 const {lang}=useLanguage();
 const labels={pt:['Vídeo de boas-vindas','Fechar vídeo'],en:['Welcome video','Close video'],es:['Vídeo de bienvenida','Cerrar vídeo'],fr:['Vidéo de bienvenue','Fermer la vidéo']}[lang];
 useEffect(()=>{setOpen(true)},[]);
 useEffect(()=>{if(!open)return;const d=dialog.current;if(!d)return;d.showModal();const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=previous;if(d.open)d.close()}},[open]);
 useEffect(()=>{if(!open||!video.current)return;const v=video.current;v.muted=false;v.play().catch(()=>{});},[open]);
 if(!open)return null;
 return <dialog ref={dialog} className="welcome-video" aria-label={labels[0]} onCancel={e=>{e.preventDefault();setOpen(false)}} onClick={e=>{if(e.target===dialog.current)setOpen(false)}} style={{position:'fixed',inset:0,margin:'auto',padding:0,border:0,background:'transparent',overflow:'visible',maxWidth:'92vw',maxHeight:'90dvh'}}>
 <div style={{position:'relative',background:'#111',borderRadius:12,boxShadow:'0 16px 70px #0008',width:'min(860px,92vw,145dvh)',aspectRatio:'16 / 9'}}>
 <button autoFocus aria-label={labels[1]} onClick={()=>setOpen(false)} style={{position:'absolute',top:-16,right:-8,zIndex:2,width:40,height:40,borderRadius:'50%',border:'1px solid #fff8',background:'#182019',color:'white',fontSize:28,cursor:'pointer'}}>×</button>
 <video ref={video} aria-label={labels[0]} src="/video-abertura.mp4" autoPlay controls playsInline preload="auto" onError={()=>setOpen(false)} style={{display:"block",width:"100%",height:"100%",objectFit:"contain",borderRadius:12}}/>
 </div><style jsx global>{`dialog.welcome-video::backdrop{background:rgba(0,0,0,.65)}`}</style></dialog>
}
