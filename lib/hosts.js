export function hostMap(){
 try {
  const raw=JSON.parse(process.env.TENANT_HOSTS||'{}');
  return Object.fromEntries(Object.entries(raw).filter(([host,shop])=>/^[a-z0-9.-]+$/.test(host)&&typeof shop==='string'&&/^[a-z0-9-]+$/.test(shop)));
 } catch {return {};}
}
export const site=()=> (process.env.SITE_URL||'http://localhost:3000').replace(/\/$/,'');
export function shopHref(slug,path=''){
 const host=Object.entries(hostMap()).find(([,shop])=>shop===slug)?.[0];
 return host?'https://'+host+path:'/s/'+slug+path;
}
export function canonical(path){return new URL(path,site()).toString();}
