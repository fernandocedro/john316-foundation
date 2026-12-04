import Link from 'next/link';
import fs from 'node:fs';
import path from 'node:path';
import RegionalGallery from '@/components/RegionalGallery';
const dirs=["","assistencia-social","aulas-para-as-criancas","curativos","idosos","oficinas-de-costura"];
const groups=()=>categories.map((name,i)=>{const url='/galerias/africa'+(dirs[i]?'/'+dirs[i]:'');const folder=path.join(process.cwd(),'public',url.slice(1));return {name,photos:fs.existsSync(folder)?fs.readdirSync(folder).filter(f=>/\.(webp|jpg|jpeg|png)$/i.test(f)).sort().map(f=>url+'/'+encodeURIComponent(f)):[]}});
const categories=["Galeria geral","Assistência social","Aulas para as crianças","Curativos","Idosos","Oficinas de costura"];
export default function Region(){return <div className="page-shell"><section className="page-hero"><span className="eyebrow light">PROJETOS MISSIONÁRIOS</span><h1>África</h1><p>Conheça os registros das atividades missionárias nesta região.</p><Link className="btn btn-gold" href="/contribua">Apoie a missão</Link></section><section className="section"><h2>Galerias por atividade</h2><RegionalGallery groups={groups()}/><Link className="under-link" href="/projetos">Voltar aos projetos</Link></section></div>}
