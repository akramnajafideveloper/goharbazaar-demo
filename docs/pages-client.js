import {digits,money,quote,rateTime,regions,tapePrice} from './pricing-model.js';

const filters=document.querySelector('.filter-form');
if(filters){
 const cards=Array.from(document.querySelectorAll('.product-grid > *'));
 const results=cards[0]?.parentElement;
 const sourcePrice=(card)=>Number(digits(card.querySelector('.price-line b')?.textContent||'').replace(/[^0-9]/g,''))||0;
 const normalize=(value)=>String(value).trim().replace(/ي/g,'ی').replace(/ك/g,'ک');
 const empty=document.createElement('p');
 empty.className='empty';
 empty.textContent='قطعه‌ای با این فیلترها پیدا نشد.';
 empty.hidden=true;
 results?.after(empty);
 filters.addEventListener('submit',(event)=>{
  event.preventDefault();
  if(!results)return;
  const values=new FormData(filters);
  const order=values.get('sort');
  const sorted=cards.slice();
  if(order)sorted.sort((first,second)=>(order==='low'?1:-1)*(sourcePrice(first)-sourcePrice(second)));
  let count=0;
  for(const card of sorted){
   const matchShop=!values.get('shop')||card.querySelector('a[href*="/s/'+values.get('shop')+'/"]');
   const matchText=normalize(card.textContent).includes(normalize(values.get('q')));
   card.hidden=!matchShop||!matchText;
   if(!card.hidden)count++;
   results.append(card);
  }
  empty.hidden=Boolean(count);
 });
}

const tool=document.querySelector('[data-price-tool]');
if(tool){
 const fields=tool.querySelectorAll('.fields input,.fields select');
 const tiles=Array.from(tool.querySelectorAll('.compare-regions button'));
 const status=document.querySelector('[data-feed-status]');
 const refresh=document.querySelector('[data-refresh-gold]');
 const result=tool.querySelector('.quote-result');
 const form=tool.querySelector('.stack');
 const source=document.createElement('p');
 source.className='hint';
 form.querySelector('.hint')?.remove();
 form.append(source);
 let region='tehran';
 let snapshot;
 const parsed=(value,fallback)=>Number(digits(value).replace('٫','.'))||fallback;
 const parts=[['طلای خام','metal'],['اجرت ساخت','work'],['سود نمونه','margin'],['مالیات نمونه','levy']];
 const make=(name,value,className)=>{
  const item=document.createElement(name);
  if(className)item.className=className;
  if(value!==undefined)item.textContent=value;
  return item;
 };
 function render(){
  if(!snapshot)return;
  const inputs={weight:Math.max(.01,Math.min(1000,parsed(fields[0].value,.01))),karat:Number(fields[1].value),labor:Math.max(0,Math.min(100,parsed(fields[2].value,0)))};
  Object.keys(regions).forEach((id,index)=>{
   const total=quote(snapshot,{...inputs,region:id});
   const tile=tiles[index];
   tile.classList.toggle('active',id===region);
   tile.setAttribute('aria-pressed',String(id===region));
   tile.querySelector('strong').textContent=total?money(total.total,id):'نرخ در دسترس نیست';
  });
  const totals=quote(snapshot,{...inputs,region});
  result.replaceChildren(make('span','برآورد قطعه / '+regions[region].iso,'eyebrow mint'),make('h2','برآورد در '+regions[region].name));
  source.textContent='';
  if(!totals){
   result.append(make('p','برای این بازار دادهٔ کافی نداریم.','empty'));
   return;
  }
  const list=make('dl');
  for(const [label,key] of parts){
   const line=make('div');
   line.append(make('dt',label),make('dd',money(totals[key],region)));
   list.append(line);
  }
  result.append(make('div',money(totals.total,region),'quote-total'),list,make('p','نرخ خام هر گرم: '+money(totals.perGram,region),'subtle'));
  source.textContent='منبع: '+totals.basis.source+' · '+rateTime(totals.basis.at)+(region==='tehran'?' · ثبت‌شده':snapshot.fx[region]?.at?' · نرخ تبدیل: '+rateTime(snapshot.fx[region].at):'');
 }
 async function fetchGold(){
  if(!snapshot||!refresh)return;
  refresh.disabled=true;
  try{
   const response=await fetch('https://api.gold-api.com/price/XAU',{cache:'no-store',signal:AbortSignal.timeout(8000)});
   if(!response.ok)throw new Error('Rate feed unavailable');
   const {symbol,currency,price,updatedAt}=await response.json();
   if(symbol!=='XAU'||currency!=='USD'||!Number.isFinite(price)||price<=0||!Number.isFinite(Date.parse(updatedAt)))throw new Error('Invalid rate');
   snapshot.gold={value:price,at:updatedAt,mode:Date.now()-Date.parse(updatedAt)>1_200_000?'last':'live',source:'Gold API'};
   status.textContent='اونس جهانی از Gold API: '+tapePrice({value:price,currency:'USD'})+' · '+rateTime(updatedAt)+' تهران'+(snapshot.gold.mode==='last'?' · آخرین نرخ در دسترس':'')+' | تابلوی ایران: نرخ ثبت‌شده از طلاسنج.';
   render();
  }catch{
   status.textContent='تازه‌سازی اونس جهانی انجام نشد. آخرین نرخ ثبت‌شده، در صورت دسترسی، مبنای برآورد است.';
  }finally{refresh.disabled=false;}
 }
 fields.forEach((field)=>field.addEventListener('input',render));
 tiles.forEach((tile,index)=>tile.addEventListener('click',()=>{region=Object.keys(regions)[index];render();}));
 refresh?.addEventListener('click',fetchGold);
 const response=await fetch(new URL('./market-snapshot.json',import.meta.url));
 if(response.ok){
  snapshot=await response.json();
  snapshot.market.mode='last';
  if(snapshot.gold)snapshot.gold.mode='last';
  render();
  void fetchGold();
 }
}
