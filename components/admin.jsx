'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {Box, ClipboardList, Contact, Fingerprint, LogIn, LogOut, Pencil, Plus} from 'lucide-react';
import {assetKeys,categories,digits,money,numeral,statusText} from '@/lib/model';
async function send(shop,action,body){
 const response=await fetch('/api/store/'+shop+'/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const output=await response.json();if(!response.ok)throw new Error(output.error);
 return output;
}
export function Login({shop,showcase}){
 const router=useRouter(),[message,set]=useState(''),[busy,setBusy]=useState(false);
 async function login(password,demo){
  setBusy(true);set('');
  try{await send(shop,'login',{password,demo});router.refresh();}catch(cause){set(cause.message);}finally{setBusy(false);}
 }
 return <form className="panel stack login" onSubmit={event=>{event.preventDefault();login(new FormData(event.currentTarget).get('password'),false);}}><h2>ورود مدیر فروشگاه</h2><label>رمز عبور<input name="password" type="password" autoComplete="current-password" maxLength={160} required/></label><button className="primary" disabled={busy}><LogIn size={19}/> ورود</button>{showcase&&<button className="outline" type="button" disabled={busy} onClick={()=>login(undefined,true)}>ورود به پنل ارائه</button>}{message&&<p role="alert" className="notice">{message}</p>}</form>;
}
const tabs=[['orders','سفارش‌ها',ClipboardList],['items','محصولات',Box],['clients','مشتریان',Contact],['logs','رویدادها',Fingerprint]];
const date=(value)=>new Date(value).toLocaleString('fa-IR',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Tehran'});
function ProductForm({record,save,done,busy}){
 return <form className="stack edit-form" onSubmit={event=>{
  event.preventDefault();const fields=new FormData(event.currentTarget);const data=Object.fromEntries(fields);
  for(const field of ['weight','karat','labor','stock'])data[field]=Number(digits(data[field]));
  data.visible=fields.has('visible');save(data);
 }}><div className="edit-heading"><h3>{record.slug?'ویرایش قطعه':'قطعهٔ جدید'}</h3><button type="button" className="outline" onClick={done}>بستن</button></div><div className="fields"><label>نام قطعه<input name="name" required maxLength={100} defaultValue={record.name}/></label><label>شناسهٔ انگلیسی<input name="slug" required pattern="[a-z0-9\-]{1,65}" dir="ltr" readOnly={Boolean(record.slug)} defaultValue={record.slug}/></label><label>دسته<select name="category" defaultValue={record.category}>{Object.entries(categories).map(([key,info])=><option key={key} value={key}>{info.name}</option>)}</select></label><label>تصویر<select name="image" defaultValue={record.image}>{assetKeys.map(key=><option key={key}>{key}</option>)}</select></label>
 {Object.entries({weight:['وزن (گرم)',.1,100,.01,2],karat:['عیار',8,24,1,18],labor:['اجرت (درصد)',0,100,1,15],stock:['موجودی',0,999,1,1]}).map(([field,[label,min,max,step,fallback]])=><label key={field}>{label}<input type="number" name={field} required min={min} max={max} step={step} defaultValue={record[field]??fallback}/></label>)}</div><label>توضیحات<textarea name="description" minLength={5} maxLength={600} required defaultValue={record.description}/></label><label className="check-field"><input name="visible" type="checkbox" defaultChecked={record.visible??true}/> نمایش در ویترین</label><button disabled={busy} className="primary">ذخیرهٔ قطعه</button></form>;
}
export function Admin({shop,data}){
 const router=useRouter();
 const [tab,show]=useState('orders'),[record,edit]=useState(null),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 async function doAction(action,body){
  setBusy(true);setNotice('');
  try{await send(shop,action,body);edit(null);router.refresh();}catch(cause){setNotice(cause.message);}finally{setBusy(false);}
 }
 return <><div className="metrics">{tabs.map(([id,title,Icon])=><button key={id} className={tab===id?'metric active':'metric'} onClick={()=>{show(id);edit(null);setNotice('');}}><Icon size={22}/><span>{title}<strong>{numeral(data[id].length)}</strong></span></button>)}</div>
 <section className="panel admin-panel"><div className="edit-heading"><h2>{tabs.find(entry=>entry[0]===tab)[1]}</h2><div>{tab==='items'&&<button className="primary" type="button" onClick={()=>edit({})}><Plus size={18}/> قطعهٔ جدید</button>} <button type="button" className="outline" onClick={()=>doAction('logout',{})}><LogOut size={16}/> خروج</button></div></div>
 {notice&&<p role="alert" className="notice">{notice}</p>}{record&&<ProductForm key={record.slug||'new'} record={record} busy={busy} save={body=>doAction('product',body)} done={()=>edit(null)}/>}
 {tab==='orders'&&<div className="table-wrap"><table><thead><tr><th>سفارش / مشتری</th><th>زمان</th><th>مبلغ</th><th>وضعیت</th><th>اقدام</th></tr></thead><tbody>{data.orders.map(item=><tr key={item.id}><td>{item.name}<small dir="ltr">{item.id.slice(0,8)}</small></td><td>{date(item.created_at)}</td><td>{money(item.total)}</td><td><span className={'status '+item.status}>{statusText[item.status]}</span></td><td>{item.status==='review'&&<div className="table-actions"><button className="outline" disabled={busy} onClick={()=>doAction('status',{id:item.id,status:'confirmed'})}>تأیید</button><button className="outline" disabled={busy} onClick={()=>doAction('status',{id:item.id,status:'cancelled'})}>لغو</button></div>}</td></tr>)}</tbody></table></div>}
 {tab==='items'&&<div className="table-wrap"><table><thead><tr><th>نام قطعه</th><th>دسته</th><th>وزن</th><th>موجودی</th><th>ویترین</th><th></th></tr></thead><tbody>{data.items.map(item=><tr key={item.slug}><td>{item.name}</td><td>{categories[item.category]?.name}</td><td>{numeral(item.weight,2)} گرم</td><td>{numeral(item.stock)}</td><td>{item.visible?'نمایش':'پنهان'}</td><td><button className="outline" type="button" onClick={()=>edit(item)}><Pencil size={15}/> ویرایش</button></td></tr>)}</tbody></table></div>}
 {tab==='clients'&&<div className="table-wrap"><table><thead><tr><th>نام</th><th>شماره تماس</th><th>تعداد سفارش</th></tr></thead><tbody>{data.clients.map(item=><tr key={item.id}><td>{item.name}</td><td dir="ltr">{item.phone}</td><td>{numeral(item.count)}</td></tr>)}</tbody></table></div>}
 {tab==='logs'&&<div className="table-wrap"><table><thead><tr><th>رویداد</th><th>عامل</th><th>زمان</th></tr></thead><tbody>{data.logs.map(item=><tr key={item.id}><td>{item.action}</td><td>{item.actor}</td><td>{date(item.created_at)}</td></tr>)}</tbody></table></div>}
 {!data[tab].length&&<p className="empty">هنوز چیزی در این بخش ثبت نشده.</p>}
 </section></>;
}
