const TALASANJ='https://talasanj.info';
const CACHE_MS=45_000;
const validPrice=(value)=>typeof value==='number'&&Number.isFinite(value)&&value>0;
const validTime=(value)=>typeof value==='string'&&Number.isFinite(Date.parse(value))&&Date.parse(value)<=Date.now()+120_000;
const slots={local:{},fx:{},world:{}};

async function request(url,headers={}){
 const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(3500),headers:{Accept:'application/json',...headers}});
 if(!response.ok)throw new Error('Feed unavailable');
 return response.json();
}
async function refresh(slot,load,force=false){
 const now=Date.now();
 if(!slot.pending&&now>=(slot.nextAllowed??0)&&(force||now>=(slot.nextRefresh??0))){
  slot.pending=load().then(value=>{slot.value=value;slot.failed=false;slot.nextRefresh=Date.now()+CACHE_MS;})
   .catch(()=>{slot.failed=true;slot.nextRefresh=Date.now()+15_000;})
   .finally(()=>{slot.nextAllowed=Date.now()+10_000;slot.pending=null;});
 }
 if(slot.pending)await slot.pending;
 return {value:slot.value||null,failed:Boolean(slot.failed)};
}
function isOld(at,minutes){return Date.now()-Date.parse(at)>minutes*60_000;}
async function readLocal(){
 const data=await request(TALASANJ+'/api/v1/prices?unit=toman',{'X-Client-Name':'GoharBazaar'});
 if(data.unit!=='toman'||!validTime(data.updated_at)||!data.prices||!validPrice(data.prices.gram18?.price)) throw new Error('Invalid Iranian market feed');
 const entries=Object.entries(data.prices).flatMap(([id,row])=>{
  if(!row||!validPrice(row.price)||typeof row.name_fa!=='string'||row.name_fa.length>160||(row.unit&&row.unit!=='usd'&&row.unit!=='toman'))return [];
  return [[id,{label:row.name_fa,value:row.price,currency:row.unit==='usd'?'USD':'IRT',at:validTime(row.updated_at)?row.updated_at:data.updated_at,
   change:Number.isFinite(row.change_pct)?row.change_pct:null,
   premium:Number.isFinite(row.premium_pct)?row.premium_pct:null}]];
 });
 return {items:Object.fromEntries(entries),at:data.updated_at,open:typeof data.market_open==='boolean'?data.market_open:null};
}
async function readWorld(){
 const data=await request('https://api.gold-api.com/price/XAU');
 if(data.symbol!=='XAU'||data.currency!=='USD'||!validPrice(data.price)||!validTime(data.updatedAt))throw new Error('Invalid XAU feed');
 return {value:data.price,at:data.updatedAt,source:'Gold API'};
}
async function readFx(){
 const data=await request('https://api.frankfurter.dev/v2/rates?base=USD&quotes=EUR,AED');
 if(!Array.isArray(data))throw new Error('Invalid currency feed');
 const result={};
 for(const currency of ['EUR','AED']){
  const row=data.find(item=>item.quote===currency&&item.base==='USD'&&validPrice(item.rate)&&/^\d{4}-\d{2}-\d{2}$/.test(item.date)&&validTime(item.date));
  if(row)result[currency]={value:row.rate,at:row.date,source:'Frankfurter'};
 }
 if(!Object.keys(result).length)throw new Error('Missing rates');
 return result;
}
export async function rates({force=false}={}){
 const [local,fx]=await Promise.all([refresh(slots.local,readLocal,force),refresh(slots.fx,readFx,force)]);
 const tape=local.value;
 const items=tape?.items||{};
 const market={...tape,items,mode:!tape?'unavailable':local.failed||isOld(tape.at,20)||tape.open===false?'last':'live',source:'طلاسنج',url:TALASANJ};
 const ounce=items.ounce?.currency==='USD'?items.ounce:null;
 let gold=ounce?{...ounce,source:'طلاسنج',mode:local.failed||isOld(ounce.at,20)?'last':'live'}:null;
 if(!gold||gold.mode==='last'){
  const international=await refresh(slots.world,readWorld,force);
  if(international.value&&(!gold||Date.parse(international.value.at)>Date.parse(gold.at))){
   gold={...international.value,mode:international.failed||isOld(international.value.at,20)?'last':'live'};
  }
 }
 const exchange=(key)=>fx.value?.[key]?{...fx.value[key],mode:fx.failed||isOld(fx.value[key].at,7*24*60)?'last':'daily'}:null;
 return {market,gold,fx:{dubai:exchange('AED'),berlin:exchange('EUR')}};
}
