import {site} from '@/lib/hosts';
export const dynamic='force-dynamic';
export default function robots(){return {rules:{userAgent:'*',allow:'/',disallow:['/api/','/studio','/s/*/cart','/s/*/manage']},sitemap:site()+'/sitemap.xml'};}
