'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
const links = [['Início','/'],['Quem somos','/quem-somos'],['Projetos','/projetos'],['Agenda','/agenda'],['Conteúdos','/conteudos'],['Onde estamos','/onde-estamos'],['Participe','/participe']];
export function Header(){const [open,setOpen]=useState(false);return <header className="site-header"><div className="nav-wrap"><Link href="/" className="brand"><span className="brand-mark">✝</span><span><b>JOHN 3:16</b><small>FOUNDATION · FAITH IN ACTION</small></span></Link><button className="menu-toggle" onClick={()=>setOpen(!open)} aria-label="Abrir menu">{open?<X/>:<Menu/>}</button><nav className={open?'nav-links open':'nav-links'}>{links.map(([label,href])=><Link key={href} href={href} onClick={()=>setOpen(false)}>{label}</Link>)}<Link className="nav-donate" href="/contribua">Contribua ↗</Link></nav></div></header>}
