import {NextResponse} from 'next/server';
import {hostMap} from './lib/hosts';
export function proxy(request){
 const host=(request.headers.get('host')||'').split(':')[0].toLowerCase();
 const shop=hostMap()[host];
 if(!shop)return NextResponse.next();
 const route=request.nextUrl.pathname;
 if(route==='/robots.txt'){
  return new NextResponse('User-agent: *\nDisallow: /api/\nDisallow: /cart\nDisallow: /manage\nSitemap: https://'+host+'/sitemap.xml\n',{headers:{'Content-Type':'text/plain; charset=utf-8'}});
 }
 const url=request.nextUrl.clone();
 if(route==='/sitemap.xml'){
  url.pathname='/api/store/'+shop+'/sitemap';
  return NextResponse.rewrite(url);
 }
 if(route==='/'||/^\/(p\/[^/]+|cart|manage)$/.test(route)){
  url.pathname='/s/'+shop+(route==='/'?'':route);
  return NextResponse.rewrite(url);
 }
 if(route.startsWith('/api/store/')){
  return route.split('/')[3]===shop?NextResponse.next():new NextResponse(null,{status:404});
 }
 return new NextResponse(null,{status:404});
}
export const config={matcher:['/((?!_next/|art/|fonts/|icon.svg|favicon.ico).*)']};
