export const defaults=[
{label:'MALAWI · ÁFRICA',title:'Onde o amor transforma vidas.',desc:'Levando educação, acolhimento e esperança às crianças e comunidades do Malawi.',cta:'Conheça a missão no Malawi',href:'/onde-estamos#africa',image:'/banner-malawi.webp'},
{label:'AMAZONAS · BRASIL',title:'A fé que atravessa rios.',desc:'Compartilhando o Evangelho e servindo comunidades ribeirinhas no coração da Amazônia.',cta:'Conheça a missão no Amazonas',href:'/onde-estamos#amazonas',image:'/banner-amazonas.webp'},
{label:'BOLÍVIA · AMÉRICA DO SUL',title:'O amor não conhece fronteiras.',desc:'Compartilhando fé, cuidado e esperança com as comunidades bolivianas.',cta:'Conheça a missão na Bolívia',href:'/onde-estamos#bolivia',image:'/banner-bolivia.webp'}];
export type Slide={id:string;label:string;title:string;desc:string;cta:string;href:string;image:string;mobile:string;position:number;mobilePosition:number;published:boolean;sort_order:number;legacy:boolean};
export const initial:Slide[]=defaults.map((s,i)=>({...s,id:'original-'+i,mobile:'',position:50,mobilePosition:65,published:true,sort_order:i,legacy:true}));
