import {cp, mkdir, readFile, writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';

const {parse}=createRequire(import.meta.url)('next/dist/compiled/node-html-parser');
const origin=new URL(process.argv[2]||'http://127.0.0.1:4180').origin;
const output=new URL('../docs/',import.meta.url);
const source=(path)=>new URL('../'+path,import.meta.url);
const baseRoutes=['/','/market','/rates','/studio','/credits'];
const serveRoute=(path)=>Boolean(baseRoutes.includes(path)||/^\/market\/(rings|necklaces|earrings|bracelets)$/.test(path)||/^\/s\/[a-z0-9-]+(?:\/p\/[a-z0-9-]+)?$/.test(path));
const fetchPage=async(path)=>{
 const result=await fetch(origin+path,{signal:AbortSignal.timeout(25_000)});
 if(!result.ok)throw new Error(path+': HTTP '+result.status);
 return result;
};
const escapeHtml=(value)=>value.replace(/[&<>"']/g,(char)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const routeFile=(path)=>path==='/'?'index.html':path.slice(1)+'/index.html';
const relativePath=(from,to)=>'../'.repeat(from.split('/').filter(Boolean).length)+to;
const notice='<aside class="shell preview-note">نسخهٔ ارائه · اطلاعات بازار ایران مربوط به زمان ثبت داده است. پنل عملیاتی و خرید در نسخۀ قابل نصب فعال‌اند.</aside>';
const quoteInfo='<section class="panel preview-panel"><h2>امکانات نسخهٔ قابل نصب</h2><p>در پنل هر فروشگاه، محصولات، موجودی، مشتریان، سفارش‌ها و رویدادهای مدیریتی جداگانه نمایش داده می‌شوند. ثبت سفارش به PostgreSQL متصل است و بدون درگاه پرداخت انجام می‌شود.</p><p><a class="outline" href="https://github.com/akramnajafideveloper/goharbazaar-demo#راهاندازی">سورس و راهنمای اجرا</a></p></section>';
const capture=await (await fetchPage('/api/rates')).json();
if(!capture.snapshot?.market?.at||!capture.snapshot.market.items?.gram18)throw new Error('No verified Iranian market snapshot');
const routeQueue=[...baseRoutes];
const known=new Set(routeQueue);
await mkdir(output,{recursive:true});
for(const folder of ['art','fonts'])await cp(source('public/'+folder),new URL(folder,output),{recursive:true});
const css=(await readFile(source('app/style.css'),'utf8')).replace("url('/fonts/","url('./fonts/");
const previewCss='.preview-note{font-size:.84rem;color:var(--muted);padding-block:13px;border-bottom:1px solid var(--line)}.preview-panel{margin-block:24px}.preview-panel p{margin-top:10px}.quote-result dd{margin:0}.preview-note a{text-decoration:underline}.quote-result dt,.quote-result dd{font-size:.9rem}';
await writeFile(new URL('site.css',output),css+'\n'+previewCss);
await writeFile(new URL('.nojekyll',output),'');
await writeFile(new URL('market-snapshot.json',output),JSON.stringify(capture.snapshot)+'\n');
await writeFile(new URL('pricing-model.js',output),await readFile(source('lib/model.js')));
await cp(source('scripts/pages-client.mjs'),new URL('pages-client.js',output));
while(routeQueue.length){
 const path=routeQueue.shift();
 const html=parse(await (await fetchPage(path)).text(),{comment:false});
 const body=html.querySelector('body');
 if(!body?.querySelector('main'))throw new Error('No page body: '+path);
 const title=html.querySelector('title')?.text||'گوهربازار';
 for(const item of body.querySelectorAll('script,link,meta,title,template,div[hidden][id^="S:"]'))item.remove();
 for(const item of body.querySelectorAll('img')){
  const href=new URL(item.getAttribute('src'),origin);
  const asset=href.searchParams.get('url')||href.pathname;
  if(!/^\/art\/[a-z]+\.webp$/.test(asset))throw new Error('Unexpected image: '+asset);
  item.setAttribute('src',relativePath(path,asset.slice(1)));
  for(const attribute of Object.keys(item.rawAttributes)){
   if(/^(srcset|sizes)$/i.test(attribute))item.removeAttribute(attribute);
  }
 }
 for(const item of body.querySelectorAll('a[href]')){
  const href=new URL(item.getAttribute('href'),origin+path);
  if(href.origin!==origin&&!['localhost','127.0.0.1'].includes(href.hostname))continue;
  const target=/^\/s\/[a-z0-9-]+\/(cart|manage)$/.test(href.pathname)?'/studio':href.pathname;
  if(!serveRoute(target))throw new Error('Unexpected link: '+href.href);
  if(!known.has(target)){known.add(target);routeQueue.push(target);}
  item.setAttribute('href',relativePath(path,routeFile(target))+href.hash);
 }
 for(const item of body.querySelectorAll('.ticker-state'))item.set_content('نرخ ثبت‌شده');
 for(const item of body.querySelectorAll('.cart-actions'))item.remove();
 for(const item of body.querySelectorAll('form')){
  if(!item.classList.contains('filter-form')){item.remove();continue;}
  item.removeAttribute('action');
 }
 if(path==='/rates'){
  const button=body.querySelector('.ticker-footer button');
  if(button){button.setAttribute('data-refresh-gold','');button.set_content('تازه‌سازی اونس جهانی');}
  body.querySelector('.region-workspace')?.setAttribute('data-price-tool','');
  body.querySelector('.ticker-footer')?.insertAdjacentHTML('afterend','<p class="hint" data-feed-status aria-live="polite">تابلوی ایران: تصویر ثبت‌شده از API طلاسنج. اونس جهانی در محاسبهٔ دبی و برلین از Gold API به‌روزرسانی می‌شود.</p>');
 }
 if(path==='/studio'){
  body.querySelector('main')?.insertAdjacentHTML('beforeend',quoteInfo);
  for(const item of body.querySelectorAll('.studio-link'))item.remove();
 }
 body.querySelector('header')?.insertAdjacentHTML('afterend',notice);
 const file=routeFile(path);
 if(path!=='/')await mkdir(new URL(file.slice(0,file.lastIndexOf('/')+1),output),{recursive:true});
 await writeFile(new URL(file,output),'<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>'+escapeHtml(title)+'</title><link rel="stylesheet" href="'+relativePath(path,'site.css')+'"><script type="module" src="'+relativePath(path,'pages-client.js')+'"></script></head><body>'+body.innerHTML+'</body></html>\n');
}
console.log('Exported '+known.size+' pages; Iranian feed timestamp: '+capture.snapshot.market.at);
