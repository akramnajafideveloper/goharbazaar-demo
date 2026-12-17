export const categories = {
  rings: {name:'انگشتر', number:'01', image:'hero'},
  necklaces: {name:'گردنبند', number:'02', image:'noor'},
  earrings: {name:'گوشواره', number:'03', image:'halo'},
  bracelets: {name:'دستبند', number:'04', image:'woven'}
};
export const regions = {
  tehran:{name:'تهران', country:'ایران', iso:'IRT', unit:'تومان', scale:1, margin:7, levy:10},
  dubai:{name:'دبی', country:'امارات', iso:'AED', unit:'درهم', scale:100, margin:5, levy:5},
  berlin:{name:'برلین', country:'آلمان', iso:'EUR', unit:'یورو', scale:100, margin:8, levy:19}
};
export const statusText={review:'در انتظار بررسی', confirmed:'تأیید شده', cancelled:'لغو شده'};
export const assetKeys=['hero','noor','halo','woven','nocturne','cuff'];
export const numeral=(v,max=0)=>new Intl.NumberFormat('fa-IR',{maximumFractionDigits:max}).format(v);
export const art=(key)=>'/art/'+(assetKeys.includes(key)?key:'hero')+'.webp';
export function digits(v) {return String(v).replace(/[۰-۹٠-٩]/g,(n)=>String(n.charCodeAt(0)-(n.charCodeAt(0)>=1776?1776:1632)));}
export function quote(snapshot, {weight,karat,labor,region}) {
 const rules=regions[region];
 if(!rules)return null;
 const basis=marketBasis(snapshot,region,Number(karat));
 if(!basis)return null;
 const metal=basis.value*weight;
 const work=metal*labor/100;
 const margin=(metal+work)*rules.margin/100;
 const levy=(region==='tehran'?work+margin:metal+work+margin)*rules.levy/100;
 const rounded=(val)=>Math.round(val*rules.scale);
 return {metal:rounded(metal),work:rounded(work),margin:rounded(margin),levy:rounded(levy),total:rounded(metal+work+margin+levy),perGram:rounded(basis.value),region,basis};
}
export function marketBasis(snapshot,region,karat=18){
 if(region==='tehran'){
  const base=snapshot.market?.items?.gram18;
  if(!base)return null;
  const direct=snapshot.market.items['gram'+karat];
  const row=direct?.currency==='IRT'?direct:base;
  return {value:row===direct?row.value:row.value*karat/18,at:row.at,source:snapshot.market.source,mode:snapshot.market.mode,type:row===direct?'market':'derived'};
 }
 const fx=snapshot.fx?.[region], gold=snapshot.gold;
 if(!fx||!gold)return null;
 return {value:gold.value*fx.value/31.1034768*karat/24,at:gold.at,source:gold.source+' + '+fx.source,mode:fx.mode==='last'||gold.mode==='last'?'last':'daily',type:'converted'};
}
export function money(value,region='tehran') {const r=regions[region];return value==null?'—':numeral(Number(value)/r.scale,r.scale===1?0:2)+' '+r.unit;}
export function tapePrice(item){return item.currency==='USD'?numeral(item.value,2)+' دلار':money(item.value);}
export function rateTime(value){
 if(!value)return '';
 return new Intl.DateTimeFormat('fa-IR',{dateStyle:'short',...(value.includes('T')?{timeStyle:'medium'}:{}),timeZone:'Asia/Tehran'}).format(new Date(value));
}
