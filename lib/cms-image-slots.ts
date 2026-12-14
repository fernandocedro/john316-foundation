import {projects} from '@/lib/projects';
export const imageSlots=new Set(['home-malawi','home-protection','malawi-hero',...projects.map(p=>'project-'+p.slug)]);
