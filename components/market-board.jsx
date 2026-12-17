import {ArrowUpLeft, ChartNoAxesCombined, Radio} from 'lucide-react';
import {numeral,rateTime,tapePrice} from '@/lib/model';

const keyGroups=[
 ['شمش و طلای خام',['gram18','gram21','gram24','mazaneh','ounce','mazaneh_global']],
 ['سکه‌های بازار',['coin_full','coin_bahar','coin_half','coin_quarter','coin_gerami']],
 ['ارزهای مرجع',['usd','usdt']]
];
const leaders=['gram18','gram24','mazaneh','ounce','coin_full','usd'];
export const feedLabels={live:'بازار باز',last:'آخرین نرخ در دسترس',unavailable:'داده در دسترس نیست'};
export function MarketCredit({className=''}){return <a href="https://talasanj.info" target="_blank" rel="noreferrer" className={className}>قیمت‌ها از طلاسنج <ArrowUpLeft size={13}/></a>;}
function PriceItem({item}){
 const change=item.change??item.premium;
 return <div className="ticker-item"><span>{item.label}</span><strong>{tapePrice(item)}</strong>{change!==null&&<small className={change>=0?'rate-up':'rate-down'}>{item.change===null?'اختلاف ':''}<bdi>{change>0?'+':change<0?'−':''}{numeral(Math.abs(change),2)}٪</bdi></small>}</div>;
}
export function MarketBoard({snapshot,heading='نبض بازار طلا',compact=false,href='/rates',full=false,refresh}){
 const market=snapshot.market;
 const {items}=market;
 const chosen=leaders.filter(key=>items[key]);
 const named=keyGroups.flatMap(([,keys])=>keys);
 const groups=[...keyGroups,['سایر شاخص‌ها',Object.keys(items).filter(key=>!named.includes(key))]];
 return <section className={'ticker-board'+(compact?' ticker-compact':'')+(full?' ticker-full':'')} aria-label={heading}>
 <div className="ticker-head"><div><span className="ticker-icon"><ChartNoAxesCombined size={compact?20:24}/></span><div><h2>{heading}</h2><MarketCredit className="ticker-credit"/></div></div>
 <span className={'ticker-state '+market.mode}><Radio size={14}/>{feedLabels[market.mode]}</span></div>
 {!chosen.length?<p className="ticker-empty">نتوانستیم دادهٔ بازار را بگیریم. کمی بعد تازه‌سازی کن.</p>:full?groups.map(([title,keys])=>{
  const available=keys.filter(key=>items[key]);return available.length?<div className="ticker-group" key={title}><h3>{title}</h3><div className="ticker-grid">{available.map(key=><PriceItem item={items[key]} key={key}/>)}</div></div>:null;
 }):<div className="ticker-grid">{chosen.slice(0,compact?4:6).map(key=><PriceItem item={items[key]} key={key}/>)}</div>}
 <div className="ticker-footer"><span>{market.at?'زمان فید: '+rateTime(market.at)+' تهران':'زمان نرخ در دسترس نیست'}</span>{refresh||(href&&<a className="text-link" href={href}>همهٔ نرخ‌ها و مقایسه <ArrowUpLeft size={16}/></a>)}</div>
 </section>;
}
