import {readdirSync} from 'node:fs';
import {join} from 'node:path';
import MissionAlbums from '@/components/MissionAlbums';

export const dynamic = 'force-static';

function photos(country:string, folder=''):string[]{
  const relative=[country,folder].filter(Boolean).join('/');
  function scan(dir:string):string[]{
    try {
      return readdirSync(join(process.cwd(),'galerias',dir),{withFileTypes:true})
        .sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}))
        .flatMap(entry=>{
          const next=dir+'/'+entry.name;
          if(entry.isDirectory()) return dir===relative && folder==='' && entry.name!=='novos-registros' ? [] : scan(next);
          return entry.isFile() && /\.(webp|jpe?g|png|avif|gif)$/i.test(entry.name)
            ? ['/galerias/'+next.split('/').map(encodeURIComponent).join('/')] : [];
        });
    } catch(error) {
      if((error as NodeJS.ErrnoException).code==='ENOENT') return [];
      throw error;
    }
  }
  return scan(relative);
}
const group=(country:string,name='Galeria geral',folder='')=>({name,photos:photos(country,folder)});
const general=(id:string,name:string,label:string)=>({id,name,label,groups:[group(id)]});
export default function Countries(){
  return <MissionAlbums regions={[
    {id:'africa',name:'Malawi',label:'Continente africano',groups:[group('africa'),group('africa','Assistência social','assistencia-social'),group('africa','Aulas para as crianças','aulas-para-as-criancas'),group('africa','Curativos','curativos'),group('africa','Idosos','idosos'),group('africa','Oficinas de costura','oficinas-de-costura')]},
    {id:'amazonas',name:'Amazonas',label:'Brasil',groups:[group('amazonas'),group('amazonas','Escola no Amazonas','escola-no-amazonas'),group('amazonas','Povo ribeirinho','povo-ribeirinho')]},
    general('bolivia','Bolívia','América do Sul'),
    {...general('republica-dominicana','República Dominicana','Caribe'),cover:'/galerias/republica-dominicana/capa.webp'},
    general('cuba','Cuba','Caribe'),
    general('estados-unidos','Estados Unidos','América do Norte'),
    general('honduras','Honduras','América Central'),
    general('mexico','México','América do Norte'),
    general('mocambique','Moçambique','Continente africano'),
    general('peru','Peru','América do Sul'),
    general('trinidad-e-tobago','Trinidad e Tobago','Caribe')
  ]}/>;
}
