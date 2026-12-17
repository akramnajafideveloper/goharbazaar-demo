'use client';
import {useState} from 'react';
import {Globe2,RefreshCw} from 'lucide-react';
import {MarketBoard} from './market-board';
import {digits,money,numeral,quote,rateTime,regions,tapePrice} from '@/lib/model';
const breakdown=[['طلای خام','metal'],['اجرت ساخت','work'],['سود نمونه','margin'],['مالیات نمونه','levy']];
export function Pricing({initial}){
 const [snapshot,setSnapshot]=useState(initial),[region,setRegion]=useState('tehran'),[weight,setWeight]=useState('3.8'),[karat,setKarat]=useState(18),[labor,setLabor]=useState('16'),[status,setStatus]=useState(''),[busy,setBusy]=useState(false);
 const inputs={weight:Math.min(1000,Math.max(.01,Number(weight)||.01)),karat,labor:Math.min(100,Math.max(0,Number(labor)||0))};
 const result=quote(snapshot,{...inputs,region});
 const fx=snapshot.fx[region];
 const coerce=(setter)=>event=>{const text=digits(event.target.value).replace('٫','.');if(/^\d{0,4}(\.\d{0,2})?$/.test(text))setter(text);};
 async function refresh(){
  setBusy(true);setStatus('');
  try{const response=await fetch('/api/rates?refresh=1',{cache:'no-store'});if(!response.ok)throw new Error();const data=(await response.json()).snapshot;setSnapshot(data);setStatus(data.market.mode==='live'?'نرخ دریافت شد.':'نرخ تازهٔ بازار در دسترس نیست.');}catch{setStatus('ارتباط با سرویس برقرار نشد.');}finally{setBusy(false);}
 }
 return <>
 <MarketBoard snapshot={snapshot} heading="تابلوی قیمت‌ها" full refresh={<button className="outline" onClick={refresh} disabled={busy}><RefreshCw size={16}/> {busy?'در حال دریافت…':'تازه‌سازی قیمت‌ها'}</button>}/>
 {status&&<p className="refresh-notice" role="status">{status}</p>}
 <section className="region-workspace" id="compare"><div className="section-title"><div><span className="eyebrow mint">محاسبه و مقایسه</span><h2>برآورد قیمت در سه بازار</h2></div></div>
 <div className="region-grid compare-regions">{Object.entries(regions).map(([id,info])=>{
  const row=quote(snapshot,{...inputs,region:id});return <button className={id===region?'panel region active':'panel region'} key={id} onClick={()=>setRegion(id)} aria-pressed={id===region}><span className="eyebrow gold">{info.iso} / {info.country}</span><h3>{info.name}</h3><strong>{row?money(row.total,id):'نرخ در دسترس نیست'}</strong><small>{id==='tehran'?'بر پایهٔ بازار ایران':'بر پایهٔ اونس جهانی و نرخ ارز'}</small></button>;
 })}</div>
 <div className="commerce-grid rates-grid"><section className="panel stack"><span className="eyebrow mint"><Globe2 size={17}/> ماشین‌حساب قیمت</span><h2>مشخصات قطعه</h2><div className="fields"><label>وزن به گرم<input inputMode="decimal" value={weight} onChange={coerce(setWeight)}/></label><label>عیار<select value={karat} onChange={event=>setKarat(Number(event.target.value))}>{[14,18,21,22,24].map(value=><option key={value} value={value}>{numeral(value)} عیار</option>)}</select></label><label>اجرت ساخت (%)<input inputMode="decimal" value={labor} onChange={coerce(setLabor)}/></label></div>
 {result?.basis&&<p className="hint">منبع نرخ: {result.basis.source}{result.basis.mode==='last'?' · آخرین نرخ در دسترس':''}{result.basis.at?' · '+rateTime(result.basis.at):''}{fx&&<><br/>اونس: {tapePrice({...snapshot.gold,currency:'USD'})} · تبدیل روزانه: هر دلار {numeral(fx.value,4)} {regions[region].unit} ({rateTime(fx.at)})</>}</p>}</section>
 <section className="panel quote-result"><span className="eyebrow mint">برآورد قطعه  /  {regions[region].iso}</span><h2>برآورد در {regions[region].name}</h2>{result?<><div className="quote-total" role="status">{money(result.total,region)}</div><div className="chart-strip" aria-hidden="true">{breakdown.map(([title,key])=><i key={key} style={{flexGrow:result[key]}}/>)}</div><dl>{breakdown.map(([title,key])=><div key={key}><dt><i/>{title}</dt><dd>{money(result[key],region)}</dd></div>)}</dl><p className="subtle">نرخ خام هر گرم برای عیار انتخابی: {money(result.perGram,region)}{result.basis.type==='derived'?' · تبدیل عیار':''}</p></>:<p className="empty">برای این بازار دادهٔ کافی نداریم.</p>}</section></div>
 <p className="legal-note">نرخ ایران از بازار ایران است. دبی و برلین برآورد تبدیل اونس جهانی به ارز محلی‌اند؛ نرخ اعلامی طلافروشان آن شهرها نیستند. سود و مالیات این ماشین‌حساب نمونه‌اند.</p></section>
 </>;
}
